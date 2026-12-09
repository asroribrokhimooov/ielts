import { BadRequestException, Body, Controller, Get, InternalServerErrorException, Post, Query } from "@nestjs/common";
import { createHmac, randomInt, timingSafeEqual } from "node:crypto";
import { resolve } from "node:path";
import { exercises } from "./exercises";
import { runEngine, scoreQuestions } from "./runtime";
import { studySessionKey } from "./session-key";

const skills = ["listening", "reading", "writing", "speaking"] as const;
type Skill = typeof skills[number];
type Mode = "practice" | "timed" | "mock";
type Module = "academic" | "general";
const key = studySessionKey();
const bank = new Map(exercises.map((item) => [item.id, item]));
const studyAnalysis = resolve("engines/analysis/study.py");

function normalize(value: string) {
  return value.normalize("NFKD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim().replace(/\s+/g, " ");
}

function pairRating(value: unknown): value is number {
  return typeof value === "number" && value >= 0 && value <= 9 && Number.isInteger(value * 2);
}

function sign(payload: string) {
  return createHmac("sha256", key).update(payload).digest();
}

function select(pool: typeof exercises, count: number, previous: Set<unknown>, preferNew = false) {
  const fresh = pool.filter((item) => !previous.has(item.id));
  const orderedIds = [...previous];
  const old = pool.filter((item) => previous.has(item.id))
    .sort((a, b) => orderedIds.indexOf(b.id) - orderedIds.indexOf(a.id));
  const picked = [];
  for (let i = 0; i < count; i++) {
    const candidates = fresh.length ? fresh : old;
    const preferred = preferNew ? candidates.filter(({ id }) => id.includes("-paper-")) : [];
    const sampled = preferred.length ? preferred : candidates;
    const item = fresh.length ? sampled[randomInt(sampled.length)] : old[0];
    candidates.splice(candidates.indexOf(item), 1);
    picked.push(item);
  }
  return picked;
}

@Controller("api/study")
export class StudyController {
  @Get("catalog")
  catalog(@Query("module") module: unknown) {
    if (module !== "academic" && module !== "general") throw new BadRequestException("Invalid module");
    return exercises.filter((item) => item.module === "both" || item.module === module).map((item) => ({
      id: item.id, title: item.title, skill: item.skill, level: item.level ?? "core",
      count: item.questions.length || item.prompts?.length || 0,
      formats: [...new Set(item.questions.map(({ kind, options }) => kind ?? (options ? "multiple-choice" : "completion")))],
    }));
  }

  @Post("start")
  start(@Body() body: { module?: Module; mode?: Mode; skill?: Skill; previousIds?: unknown; reviseId?: unknown; exerciseId?: unknown } | null) {
    const { module, mode, skill = "reading", reviseId, exerciseId } = body ?? {};
    if ((module !== "academic" && module !== "general") ||
        (mode !== "practice" && mode !== "timed" && mode !== "mock") ||
        !skills.includes(skill)) throw new BadRequestException("Invalid study session");
    const pool = exercises.filter((item) => item.module === "both" || item.module === module);
    const previous = new Set(Array.isArray(body?.previousIds) ? body.previousIds.slice(0, 100) : []);
    const revision = mode === "practice" && skill === "writing" && typeof reviseId === "string"
      ? pool.find((item) => item.id === reviseId && item.skill === "writing") : undefined;
    const requested = mode !== "mock" ? pool.find((item) => item.id === exerciseId && item.skill === skill) : undefined;
    if (exerciseId !== undefined && !requested) throw new BadRequestException("Invalid exercise");
    const single = revision ?? requested;
    const selected = single ? [single] : mode === "mock"
      ? skills.flatMap((current) => {
          const subset = pool.filter((item) => item.skill === current && item.collection !== "skills");
          if (current === "listening") {
            return [0, 1, 2, 3].map((index) => select(subset.filter((item) => item.mockSlot === index), 1, previous, true)[0]);
          }
          if (current === "reading") {
            return [13, 13, 14].map((size, index) => {
              const group = subset.filter((item) => item.questions.length === size && item.mockSlot === index);
              return select(group, 1, previous, true)[0];
            });
          }
          return select(subset, 1, previous, true);
        })
      : select(pool.filter((item) => item.skill === skill), 1, previous);

    const expires = Date.now() + (mode === "practice" ? 7 * 24 : 4) * 60 * 60 * 1000;
    const payload = Buffer.from(JSON.stringify({
      ids: selected.map(({ id }) => id), module, mode, expires,
    })).toString("base64url");
    return {
      token: `${payload}.${sign(payload).toString("base64url")}`,
      module, mode, expires,
      exercises: selected.map(({ questions, transcript: _transcript, audioLines: _audioLines, ...item }) => ({
        ...item,
        questions: questions.map(({ id, prompt, options, kind }) => ({ id, prompt, options, kind })),
      })),
    };
  }

  @Post("finish")
  async finish(@Body() body: {
    token?: unknown; answers?: Record<string, unknown>; drafts?: Record<string, unknown>;
    ratings?: Partial<Record<"writing" | "speaking", unknown>>;
  } | null) {
    const { token, answers = {}, drafts = {}, ratings = {} } = body ?? {};
    if (typeof token !== "string" || token.length > 1800 || !answers || !drafts || !ratings ||
        typeof answers !== "object" || typeof drafts !== "object" || typeof ratings !== "object") throw new BadRequestException("Invalid submission");
    const [payload, proof, extra] = token.split(".");
    const supplied = Buffer.from(proof ?? "", "base64url");
    const expected = sign(payload);
    if (extra !== undefined || supplied.length !== expected.length || !timingSafeEqual(supplied, expected)) throw new BadRequestException("Invalid session");
    const session = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as { ids: string[]; module: Module; mode: Mode; expires: number };
    if (session.expires < Date.now()) throw new BadRequestException("Session expired");
    const selected = session.ids.map((id) => bank.get(id)!);
    const questions = selected.flatMap((item) => item.questions.map((question) => ({
      ...question, skill: item.skill, title: item.title, exerciseId: item.id,
    })));
    const submitted = questions.map((question) => {
      const raw = answers[question.id];
      if (raw !== undefined && (typeof raw !== "string" || raw.length > 150)) throw new BadRequestException("Invalid answer");
      return raw ?? "";
    });
    const writing = selected.filter(({ skill }) => skill === "writing").flatMap((item) => item.prompts!.map((prompt, index) => {
      const answer = drafts[`${item.id}-${index}`];
      if (answer !== undefined && (typeof answer !== "string" || answer.length > 18000)) throw new BadRequestException("Invalid draft");
      return { ...prompt, answer: answer ?? "" };
    }));
    const safeRatings = Object.fromEntries((["writing", "speaking"] as const)
      .filter((skill) => selected.some((item) => item.skill === skill))
      .flatMap((skill) => {
        const values = ratings[skill];
        if (values === undefined) return [];
        if (!Array.isArray(values) || values.length !== 4 || !values.every(pairRating)) throw new BadRequestException("Invalid rubric ratings");
        return [[skill, values]];
      }));

    try {
      const matches = submitted.map((value, index) => Number(questions[index].answers.some((answer) => normalize(answer) === normalize(value))));
      const scored = await scoreQuestions(matches, matches.map(() => 1));
      const items = questions.map((question, index) => ({
        ...question, submitted: submitted[index], matched: scored.matches[index],
      }));
      const analysis = await runEngine<Record<string, unknown>>("python3", [studyAnalysis],
        JSON.stringify({ action: "analyze", module: session.module, items, writing, ratings: safeRatings }));
      return {
        ...analysis, items, module: session.module, mode: session.mode, exerciseIds: session.ids,
        transcripts: selected.flatMap(({ title, transcript }) => transcript ? [{ title, transcript }] : []),
      };
    } catch (error) {
      console.error("Study evaluation failed", error);
      throw new InternalServerErrorException("Study evaluation unavailable");
    }
  }

  @Post("plan")
  async plan(@Body() body: { target?: number; minimum?: number; scores?: Record<string, unknown>; accuracy?: Record<string, unknown>; minutes?: unknown; daysRemaining?: unknown } | null) {
    const { target, minimum = 0, scores = {}, accuracy = {}, minutes = 25, daysRemaining } = body ?? {};
    if (!pairRating(target) || target < 4 || !pairRating(minimum) || !scores || typeof scores !== "object" || !accuracy || typeof accuracy !== "object" ||
        typeof minutes !== "number" || !Number.isInteger(minutes) || minutes < 5 || minutes > 180) {
      throw new BadRequestException("Invalid study goal");
    }
    const bands = Object.fromEntries(skills.filter((skill) => pairRating(scores[skill])).map((skill) => [skill, scores[skill]]));
    const practiceAccuracy = Object.fromEntries(skills.flatMap((skill) => {
      const value = accuracy[skill];
      return typeof value === "number" && value >= 0 && value <= 1 ? [[skill, value]] : [];
    }));
    const days = typeof daysRemaining === "number" && Number.isInteger(daysRemaining) ? daysRemaining : null;
    return runEngine("python3", [studyAnalysis], JSON.stringify({ action: "plan", target, minimum, minutes, scores: bands, accuracy: practiceAccuracy, days }));
  }
}

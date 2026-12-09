import "reflect-metadata";
import { BadRequestException, Body, Controller, Get, InternalServerErrorException, Module, Post } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { createHmac, randomBytes, randomInt, timingSafeEqual } from "node:crypto";
import { resolve } from "node:path";
import { questions } from "./questions";
import { runEngine, scoreQuestions } from "./runtime";
import { StudyController } from "./study";
import { StudioController } from "./studio";

const signingKey = randomBytes(32);
const lifetime = 2 * 60 * 60 * 1000;
const questionMap = new Map(questions.map((question) => [question.id, question]));

function signature(payload: string) {
  return createHmac("sha256", signingKey).update(payload).digest();
}

function shuffled<T>(items: T[]) {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index--) {
    const other = randomInt(index + 1);
    [result[index], result[other]] = [result[other], result[index]];
  }
  return result;
}

function readAttempt(token: unknown) {
  if (typeof token !== "string" || token.length > 1024) throw new BadRequestException("Invalid attempt");
  const [payload, proof, extra] = token.split(".");
  const received = Buffer.from(proof ?? "", "base64url");
  const expected = signature(payload);
  if (extra !== undefined || received.length !== expected.length || !timingSafeEqual(received, expected)) {
    throw new BadRequestException("Invalid attempt");
  }
  const attempt = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as { ids: string[]; expires: number };
  if (attempt.expires < Date.now()) throw new BadRequestException("Attempt expired");
  return attempt.ids.map((id) => questionMap.get(id)!);
}

@Controller("api")
class AssessmentController {
  @Get("health")
  health() {
    return { status: "ok" };
  }

  @Post("assessment/start")
  start(@Body() body: { previousIds?: unknown } | null) {
    const previous = new Set(Array.isArray(body?.previousIds) ? body.previousIds.slice(0, 30) : []);
    const topics = [...new Set(questions.map(({ topic }) => topic))];
    const selected = shuffled(topics.flatMap((topic) => {
      const pool = questions.filter((question) => question.topic === topic);
      return shuffled(pool.filter(({ id }) => !previous.has(id)))
        .concat(shuffled(pool.filter(({ id }) => previous.has(id))))
        .slice(0, 2);
    }));
    const payload = Buffer.from(JSON.stringify({
      ids: selected.map(({ id }) => id),
      expires: Date.now() + lifetime,
    })).toString("base64url");
    return {
      token: `${payload}.${signature(payload).toString("base64url")}`,
      questions: selected.map(({ id, prompt, options }) => ({ id, prompt, options })),
    };
  }

  @Post("assessment/finish")
  async finish(@Body() body: { token?: unknown; answers?: unknown } | null) {
    const selected = readAttempt(body?.token);
    const answers = body?.answers;
    if (!Array.isArray(answers) || answers.length !== selected.length ||
        answers.some((answer) => !Number.isInteger(answer) || answer < 0 || answer > 3)) {
      throw new BadRequestException("Ten valid answers are required");
    }

    try {
      const { correct, matches } = await scoreQuestions(answers, selected.map(({ answer }) => answer));
      const items = selected.map((question, index) => ({
        ...question, chosen: answers[index] as number, matched: matches[index],
      }));
      const analysis = await runEngine<Record<string, unknown>>("python3", [resolve("engines/analysis/analyze.py")],
        JSON.stringify({ correct, items: items.map(({ topic, matched }) => ({ topic, matched })) }));
      return { correct, total: items.length, items, ...analysis };
    } catch (error) {
      console.error("Assessment engine failed", error);
      throw new InternalServerErrorException("Assessment unavailable");
    }
  }
}

@Module({ controllers: [AssessmentController, StudyController, StudioController] })
class AppModule {}

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  await app.listen(Number(process.env.API_PORT ?? 3101), "127.0.0.1");
}

void bootstrap();

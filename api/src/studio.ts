import { BadRequestException, Body, Controller, Get, Post, Query } from "@nestjs/common";
import { resolve } from "node:path";
import { exercises } from "./exercises";
import { runEngine } from "./runtime";

type WritingTask = "academic-1" | "general-1" | "task-2";

export const topics = [
  { id: "work", label: "Ish va ta’lim", topic: "work and learning" },
  { id: "city", label: "Shahar hayoti", topic: "city life" },
  { id: "technology", label: "Texnologiya", topic: "technology" },
  { id: "environment", label: "Atrof-muhit", topic: "the environment" },
  { id: "culture", label: "Madaniyat", topic: "culture and traditions" },
  { id: "travel", label: "Sayohat", topic: "travel" },
];

const enginePath = resolve("engines/analysis/studio.py");

@Controller("api/studio")
export class StudioController {
  @Get("prompts")
  prompts(@Query("task") task: WritingTask) {
    if (!["academic-1", "general-1", "task-2"].includes(task)) throw new BadRequestException("Invalid writing task");
    const entries = exercises.filter((item) => item.skill === "writing" && item.module === (task === "general-1" ? "general" : "academic"));
    return { prompts: entries.flatMap(({ id, title, prompts }) => {
      const prompt = prompts?.[task === "task-2" ? 1 : 0];
      return prompt ? [{ id, title, text: prompt.text }] : [];
    }) };
  }

  @Post("essay")
  essay(@Body() body: { task?: WritingTask; prompt?: unknown; answer?: unknown } | null) {
    const { task, prompt, answer } = body ?? {};
    if (!task || !["academic-1", "general-1", "task-2"].includes(task) ||
        typeof prompt !== "string" || prompt.trim().length < 12 || prompt.length > 3500 ||
        typeof answer !== "string" || answer.trim().length < 25 || answer.length > 18000) {
      throw new BadRequestException("Invalid essay");
    }
    return runEngine("python3", [enginePath], JSON.stringify({ action: "essay", task, prompt, answer }));
  }

  @Get("topics")
  listTopics() {
    return { topics };
  }

  @Post("speaking")
  speaking(@Body() body: { topic?: unknown; part?: unknown; round?: unknown; answer?: unknown } | null) {
    const { topic, part, round = 0, answer = "" } = body ?? {};
    if (typeof topic !== "string" || !topics.some(({ id }) => id === topic) ||
        (part !== 1 && part !== 2 && part !== 3) ||
        typeof round !== "number" || !Number.isInteger(round) || round < 0 || round > 8 ||
        typeof answer !== "string" || answer.length > 6500 || (round > 0 && answer.trim().length < 2)) {
      throw new BadRequestException("Invalid conversation turn");
    }
    return runEngine("python3", [enginePath], JSON.stringify({ action: "speaking", topic, part, round, answer }));
  }
}

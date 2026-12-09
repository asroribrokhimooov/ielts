"use client";

import { Download, Upload } from "lucide-react";
import { useRef, useState, type ChangeEvent } from "react";
import { dayKey, skills, type History } from "./model";

function object(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function texts(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((entry) => typeof entry === "string");
}

function score(value: unknown) {
  return typeof value === "number" && value >= 0 && value <= 9 && Number.isInteger(value * 2);
}

function moduleValid(value: unknown) {
  return value === "academic" || value === "general";
}

function validDate(value: unknown) {
  return typeof value === "string" && Number.isFinite(Date.parse(value));
}

function validBands(value: unknown) {
  return object(value) && Object.entries(value).every(([key, value]) => skills.includes(key as typeof skills[number]) && score(value));
}

function validGoal(value: unknown) {
  return value === null || (object(value) && typeof value.name === "string" && value.name.length <= 50 &&
    moduleValid(value.module) && score(value.target) && Number(value.target) >= 4 && score(value.minimum) &&
    typeof value.examDate === "string" && (value.examDate === "" || validDate(value.examDate)) &&
    typeof value.minutes === "number" && value.minutes >= 5 && value.minutes <= 180 && validBands(value.baseline));
}

function validResult(value: unknown) {
  return object(value) && typeof value.id === "string" && validDate(value.date) && moduleValid(value.module) &&
    ["practice", "timed", "mock"].includes(String(value.mode)) && texts(value.exerciseIds) &&
    texts(value.skills) && value.skills.every((skill) => skills.includes(skill as typeof skills[number])) &&
    value.skills.length > 0 && validBands(value.bands) && (value.overall === null || score(value.overall)) &&
    (value.flags === undefined || texts(value.flags)) && (value.recordingId === undefined || typeof value.recordingId === "string") &&
    object(value.ratings) && Object.values(value.ratings).every((rating) => Array.isArray(rating) && rating.length === 4 && rating.every(score)) &&
    object(value.breakdown) && Object.values(value.breakdown).every((entry) => object(entry) &&
      typeof entry.correct === "number" && typeof entry.total === "number" && entry.total > 0 &&
      entry.correct >= 0 && entry.correct <= entry.total) &&
    Array.isArray(value.items) && value.items.every((item) => object(item) &&
      [item.id, item.title, item.prompt, item.exerciseId, item.explanation, item.submitted].every((field) => typeof field === "string") &&
      typeof item.matched === "boolean" && typeof item.skill === "string" && skills.includes(item.skill as typeof skills[number]) &&
      texts(item.answers) && item.answers.length > 0 && (item.options === undefined || texts(item.options))) &&
    Array.isArray(value.writing) && value.writing.every((item) => object(item) &&
      [item.title, item.note, item.answer].every((field) => typeof field === "string") && typeof item.words === "number" && typeof item.target === "number" &&
      (item.evidence === undefined || typeof item.evidence === "string") && (item.revision === undefined || typeof item.revision === "string") &&
      (item.signals === undefined || texts(item.signals)) && (item.checklist === undefined || texts(item.checklist))) &&
    Array.isArray(value.transcripts) && value.transcripts.every((item) => object(item) &&
      typeof item.title === "string" && typeof item.transcript === "string");
}

function decodeBackup(text: string) {
  const parsed: unknown = JSON.parse(text);
  if (!object(parsed) || parsed.format !== "edvex-history-v1") throw new Error("Invalid backup");
  const data = parsed.data;
  if (!object(data) || !validGoal(data.goal) || !texts(data.activity) || !texts(data.reviewed) ||
      !Array.isArray(data.results) || data.results.length > 100 || !data.results.every(validResult)) throw new Error("Invalid backup");
  if (data.studio !== undefined && (!Array.isArray(data.studio) || !data.studio.every((item) => object(item) &&
      typeof item.id === "string" && (item.type === "essay" || item.type === "speaking") && typeof item.detail === "string" && validDate(item.date)))) throw new Error("Invalid studio history");
  return data as History;
}

export default function Backup({ history, onImport }: { history: History; onImport: (value: History) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState("");

  function download() {
    const file = new Blob([JSON.stringify({ format: "edvex-history-v1", data: history }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = `edvex-${dayKey(new Date())}.json`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function upload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      if (file.size > 4_000_000) throw new Error("Backup too large");
      const backup = decodeBackup(await file.text());
      const results = Array.from(new Map([...backup.results, ...history.results].map((item) => [item.id, item])).values())
        .sort((a, b) => b.date.localeCompare(a.date)).slice(0, 30);
      const schedule = { ...history.schedule };
      for (const [id, entry] of Object.entries(backup.schedule ?? {})) {
        if (object(entry) && Number.isInteger(entry.stage) && entry.stage >= 0 && entry.stage <= 4 &&
            validDate(entry.due) && !Object.hasOwn(schedule, id)) Object.defineProperty(schedule, id, { value: entry, enumerable: true, configurable: true, writable: true });
      }
      onImport({
        goal: history.goal ?? backup.goal, results, schedule,
        studio: Array.from(new Map([...(backup.studio ?? []), ...(history.studio ?? [])].map((entry) => [entry.id, entry])).values()).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 30),
        activity: [...new Set([...backup.activity, ...history.activity])].sort().slice(-366),
        reviewed: [...new Set([...backup.reviewed, ...history.reviewed])],
      });
      setStatus("Nusxadagi natijalar tarixga qo‘shildi.");
    } catch {
      setStatus("Faylni yuklab bo‘lmadi. Edvex’dan olingan JSON nusxani tanlang.");
    } finally {
      event.target.value = "";
    }
  }

  return <div className="backup-tools">
    <input type="file" accept=".json,application/json" ref={input} hidden onChange={upload} />
    <button type="button" className="secondary" onClick={download}><Download size={17} /> Nusxani yuklab olish</button>
    <button type="button" className="secondary" onClick={() => input.current?.click()}><Upload size={17} /> Nusxadan tiklash</button>
    {status && <p role="status">{status}</p>}
  </div>;
}

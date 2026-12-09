import { BookOpen, Headphones, Mic, PenLine } from "lucide-react";

export const skills = ["listening", "reading", "writing", "speaking"] as const;
export type Skill = typeof skills[number];
export type Module = "academic" | "general";
export type Mode = "practice" | "timed" | "mock";
export const skillInfo = {
  listening: { name: "Listening", icon: Headphones, description: "Audio, asosiy fikr va tafsilotlar.", tone: "blue" },
  reading: { name: "Reading", icon: BookOpen, description: "Matndan dalil va parafraz topish.", tone: "green" },
  writing: { name: "Writing", icon: PenLine, description: "Task 1 va Task 2 bo‘yicha yozma mashq.", tone: "orange" },
  speaking: { name: "Speaking", icon: Mic, description: "Uch qismli ovozli javob mashqi.", tone: "purple" },
};
export const modeName = { practice: "Oddiy mashq", timed: "Vaqtli mashq", mock: "To‘liq mock" };
export const moduleName = { academic: "Academic", general: "General Training" };
export const rubricLabels = {
  writing: ["Vazifani bajarish", "Mantiqiy bog‘lanish", "Lug‘at boyligi", "Grammatika"],
  speaking: ["Ravonlik va izchillik", "Lug‘at boyligi", "Grammatika", "Talaffuz"],
};
export const formatName = {
  completion: "Bo‘sh joyni to‘ldirish", "multiple-choice": "Variant tanlash", "true-false": "True / False / Not Given", headings: "Sarlavha moslash", "yes-no": "Yes / No / Not Given", matching: "Moslashtirish", map: "Xarita yoki reja",
};
export type Format = keyof typeof formatName;
export type CatalogItem = { id: string; title: string; skill: Skill; level: "core" | "advanced"; count: number; formats: Format[] };
export type Bands = Partial<Record<Skill, number>>;
export type Goal = { name: string; module: Module; target: number; minimum: number; examDate: string; minutes: number; weeklyDays?: number; baseline: Bands };
export type PlanItem = { skill: Skill; title: string; detail: string; minutes: number };
export type PublicQuestion = { id: string; prompt: string; options?: string[]; kind?: Format };
export type Prompt = { title: string; text: string; minutes?: number; words?: number };
export type Exercise = { id: string; title: string; skill: Skill; source?: string; audio?: string; questions: PublicQuestion[]; prompts?: Prompt[] };
export type Session = { token: string; module: Module; mode: Mode; expires: number; exercises: Exercise[] };
export type Review = PublicQuestion & { skill: Skill; title: string; exerciseId: string; answers: string[]; explanation: string; submitted: string; matched: boolean };
export type StudyResult = {
  id: string; date: string; module: Module; mode: Mode; exerciseIds: string[]; skills: Skill[];
  items: Review[]; bands: Bands; overall: number | null; ratings: Partial<Record<Skill, number[]>>;
  breakdown: Partial<Record<Skill, { correct: number; total: number }>>;
  writing: { title: string; words: number; target: number; paragraphs: number; note: string; evidence?: string; revision?: string; signals?: string[]; checklist?: string[]; answer: string }[];
  transcripts: { title: string; transcript: string }[];
  duration?: number;
  recordingId?: string;
  flags?: string[];
};
export type ReviewSchedule = { stage: number; due: string };
export type StudioResult = { id: string; type: "essay" | "speaking"; detail: string; date: string };
export type History = { goal: Goal | null; results: StudyResult[]; reviewed: string[]; activity: string[]; schedule?: Record<string, ReviewSchedule>; studio?: StudioResult[] };
export const initial: History = { goal: null, results: [], reviewed: [], activity: [] };
export const storage = "edvex.study.v1";
export const legacyStorage = "ascent.study.v1";
export const defaultGoal: Goal = { name: "", module: "academic", target: 8, minimum: 0, examDate: "", minutes: 25, weeklyDays: 5, baseline: {} };

export const defaultPlan: PlanItem[] = [
  { skill: "reading", title: "Matndan dalil topish", detail: "Asosiy g‘oya va javob dalillarini topishni mashq qiling.", minutes: 15 },
  { skill: "writing", title: "Dalilni rivojlantirish", detail: "Task 2 javobini yozing, so‘ng tahrir qiling.", minutes: 25 },
  { skill: "listening", title: "Diqqat bilan tinglash", detail: "Audio eshiting va javoblarni transkriptda tekshiring.", minutes: 15 },
  { skill: "speaking", title: "Javobni kengaytirish", detail: "Sabab va misollar bilan ovozli javob bering.", minutes: 15 },
];

export async function studyPost<T>(action: string, value: object): Promise<T> {
  const response = await fetch(`/api/study/${action}`, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(value),
  });
  if (!response.ok) throw new Error(String(response.status));
  return response.json() as Promise<T>;
}

export function dayKey(date: Date) {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
}

export function daysTo(date: string, now = new Date()) {
  if (!date) return null;
  const difference = (Date.parse(date) - Date.parse(dayKey(now))) / 86_400_000;
  return Number.isInteger(difference) ? difference : null;
}

export function streakCount(active: string[], now = new Date()) {
  const days = new Set(active);
  const cursor = new Date(now);
  if (!days.has(dayKey(cursor))) cursor.setDate(cursor.getDate() - 1);
  let count = 0;
  while (days.has(dayKey(cursor))) {
    count++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return count;
}

export function currentBands(history: History): Bands {
  const module = history.goal?.module ?? defaultGoal.module;
  return history.results.filter((entry) => entry.module === module).reduceRight(
    (bands, entry) => ({ ...bands, ...entry.bands }), { ...history.goal?.baseline },
  );
}

export function shortDate(date: string) {
  return new Intl.DateTimeFormat("uz-UZ", { day: "numeric", month: "numeric", year: "numeric" }).format(new Date(date));
}

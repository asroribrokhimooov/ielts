import { dayKey, type History, type ReviewSchedule, type Session } from "./model";

export type Playback = { position: number; finished: boolean };
export type Resume = {
  session: Session;
  index: number;
  answers: Record<string, string>;
  drafts: Record<string, string>;
  ratings: Partial<Record<"writing" | "speaking", string[]>>;
  flags: string[];
  audio: Record<string, Playback>;
  deadline: number | null;
  startedAt: number;
  speakingPart?: number;
};
export const resumeKey = "edvex.resume.v1";
const reviewIntervals = [1, 3, 7, 14];

export function getResume() {
  try {
    const value = localStorage.getItem(resumeKey);
    if (!value) return null;
    const entry = JSON.parse(value) as Resume;
    if (entry.session.expires > Date.now() && entry.session.exercises[entry.index]) return entry;
    localStorage.removeItem(resumeKey);
  } catch {
    return null;
  }
  return null;
}

export function scheduleReview(previous: ReviewSchedule | undefined, correct: boolean, now = new Date()): ReviewSchedule {
  const stage = correct ? Math.min((previous?.stage ?? 0) + 1, reviewIntervals.length) : 0;
  const next = new Date(now);
  next.setDate(next.getDate() + (stage ? reviewIntervals[stage - 1] : 0));
  return { stage, due: dayKey(next) };
}

export function isReviewDue(history: History, id: string, today: string) {
  const entry = history.schedule?.[id];
  return entry ? entry.due <= today : !history.reviewed.includes(id);
}

export function countWeek(activity: string[], now = new Date()) {
  const first = new Date(now);
  first.setDate(first.getDate() - ((first.getDay() + 6) % 7));
  const today = dayKey(now);
  const start = dayKey(first);
  return new Set(activity.filter((day) => day >= start && day <= today)).size;
}

export function normalizeAnswer(text: string) {
  return text.normalize("NFKD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim().replace(/\s+/g, " ");
}

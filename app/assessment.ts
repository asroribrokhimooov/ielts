export type Profile = { name: string; year: string; experience: string };
export type Question = { id: string; prompt: string; options: string[] };
export type Attempt = { token: string; questions: Question[] };
export type Topic = { topic: string; label: string; correct: number; total: number; suggestion: string };
export type GradedQuestion = Question & { topic: string; answer: number; explanation: string; chosen: number; matched: boolean };
export type Result = {
  correct: number;
  total: number;
  level: string;
  levelReason: string;
  summary: string;
  topics: Topic[];
  focus: Topic | null;
  items: GradedQuestion[];
};
export type SavedAssessment = { profile: Profile; result: Result; completedAt: string };
export const storageKey = "edvex.assessment.v1";

export function readAssessment(): SavedAssessment | null {
  try {
    const entry = localStorage.getItem(storageKey) ?? localStorage.getItem("ascent.assessment.v1");
    return entry ? JSON.parse(entry) as SavedAssessment : null;
  } catch {
    return null;
  }
}

export async function postAssessment<T>(action: "start" | "finish", body: object): Promise<T> {
  const response = await fetch(`/api/assessment/${action}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!response.ok) throw new Error(String(response.status));
  return response.json() as Promise<T>;
}

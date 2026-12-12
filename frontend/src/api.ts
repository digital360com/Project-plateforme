export type Question = { id: string; skill: string; text: string; choices: string[] | null };
export type Skill = { label: string; prereqs: string[]; mastery: number | null; confidence: string; status: string; errors: string[] };
export type StudyStep = { skill: string; title: string; step: number; priority: string; reason: string; duration_minutes: number; objective: string; success_criteria: string; prerequisites: string[]; activity_sequence: string[] };\nexport type Result = { score: number; total: number; skills: Record<string, Skill>; roots: string[]; path: string[]; study_plan: StudyStep[]; estimated_minutes: number; completion_message: string };
export type Exercise = { skill: string; level: number; explanation: string; alternative: string; example: string; question: string };
export type Check = { correct: boolean; next_level: number; completed: boolean };

let token = "";
export const setToken = (t: string) => { token = t; };

export async function api<T>(url: string, body?: unknown): Promise<T> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (token) headers.Authorization = "Bearer " + token;
  const r = await fetch("/api" + url, { method: body ? "POST" : "GET", headers, body: body ? JSON.stringify(body) : undefined });
  if (!r.ok) throw new Error((await r.json().catch(() => null))?.detail?.toString() ?? "Erreur serveur " + r.status);
  return r.json();
}

export async function upload<T>(url: string, form: FormData): Promise<T> {
  const r = await fetch("/api" + url, { method: "POST", headers: { Authorization: "Bearer " + token }, body: form });
  if (!r.ok) throw new Error((await r.json().catch(() => null))?.detail ?? "Erreur serveur " + r.status);
  return r.json();
}

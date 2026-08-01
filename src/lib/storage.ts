import type { BaseResume, GeminiKey } from "../types";

const RESUME_KEY = "resumint.base-resumes.v1";
const GEMINI_KEY = "resumint.gemini-keys.v1";

function readList<T>(storage: Storage, key: string): T[] {
  try {
    const value = storage.getItem(key);
    if (!value) return [];
    const parsed: unknown = JSON.parse(value);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

export function loadResumes(): BaseResume[] {
  if (typeof window === "undefined") return [];
  return readList<BaseResume>(window.localStorage, RESUME_KEY).filter(
    (resume) =>
      typeof resume.id === "string" &&
      typeof resume.name === "string" &&
      typeof resume.latex === "string",
  );
}

export function saveResumes(resumes: BaseResume[]): void {
  window.localStorage.setItem(RESUME_KEY, JSON.stringify(resumes));
}

export function loadGeminiKeys(): GeminiKey[] {
  if (typeof window === "undefined") return [];
  return readList<GeminiKey>(window.sessionStorage, GEMINI_KEY).filter(
    (key) =>
      typeof key.id === "string" &&
      typeof key.label === "string" &&
      typeof key.value === "string",
  );
}

export function saveGeminiKeys(keys: GeminiKey[]): void {
  window.sessionStorage.setItem(GEMINI_KEY, JSON.stringify(keys));
}

export function maskKey(value: string): string {
  if (value.length < 8) return "••••••••";
  return `••••••••${value.slice(-4)}`;
}

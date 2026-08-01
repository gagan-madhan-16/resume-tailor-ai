import type { ClarifyingQuestion, QuestionResponse } from "../types";

interface BaseAiRequest {
  apiKey: string;
  baseLatex: string;
  jobDescription: string;
}

async function post<T>(path: string, body: unknown): Promise<T> {
  const response = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    cache: "no-store",
  });
  const data = (await response.json()) as { error?: string } & T;
  if (!response.ok) throw new Error(data.error || "The request could not be completed.");
  return data;
}

export function requestQuestions(input: BaseAiRequest): Promise<QuestionResponse> {
  return post<QuestionResponse>("/api/questions", input);
}

export function requestTailoredResume(
  input: BaseAiRequest & { questions: ClarifyingQuestion[]; answers: Record<string, string> },
): Promise<{ latex: string }> {
  return post<{ latex: string }>("/api/tailor", input);
}

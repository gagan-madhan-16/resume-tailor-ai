import { GoogleGenAI } from "@google/genai";
import { enforceSafeTailoredLatex } from "./latexGuard";
import {
  QUESTION_SYSTEM_INSTRUCTION,
  TAILOR_SYSTEM_INSTRUCTION,
  questionInput,
  tailorInput,
} from "./prompts";
import { questionResponseSchema, type QuestionResponse, type TailorRequest } from "./schemas";

export const DEFAULT_GEMINI_MODEL = "gemini-3.6-flash";

const questionJsonSchema = {
  type: "object",
  properties: {
    summary: {
      type: "string",
      description: "A short factual summary of how well the base resume covers the job requirements.",
    },
    questions: {
      type: "array",
      description: "Zero to six high-value questions for genuinely missing evidence.",
      items: {
        type: "object",
        properties: {
          id: { type: "string", description: "A short stable snake_case identifier." },
          question: { type: "string" },
          reason: { type: "string", description: "Why this fact would matter for this job." },
          optional: { type: "boolean" },
        },
        required: ["id", "question", "reason", "optional"],
      },
    },
  },
  required: ["summary", "questions"],
} as const;

function outputText(interaction: { output_text?: string | null }): string {
  if (!interaction.output_text) throw new Error("Gemini returned no text output.");
  return interaction.output_text;
}

export async function findMissingEvidence(
  apiKey: string,
  baseLatex: string,
  jobDescription: string,
  model = DEFAULT_GEMINI_MODEL,
): Promise<QuestionResponse> {
  const client = new GoogleGenAI({ apiKey });
  const interaction = await client.interactions.create({
    model,
    store: false,
    system_instruction: QUESTION_SYSTEM_INSTRUCTION,
    input: questionInput(baseLatex, jobDescription),
    response_format: {
      type: "text",
      mime_type: "application/json",
      schema: questionJsonSchema,
    },
  });
  return questionResponseSchema.parse(JSON.parse(outputText(interaction)));
}

export async function tailorResume(input: TailorRequest, model = DEFAULT_GEMINI_MODEL): Promise<string> {
  const client = new GoogleGenAI({ apiKey: input.apiKey });
  const interaction = await client.interactions.create({
    model,
    store: false,
    system_instruction: TAILOR_SYSTEM_INSTRUCTION,
    input: tailorInput(input),
    response_format: { type: "text", mime_type: "text/plain" },
  });
  return enforceSafeTailoredLatex(input.baseLatex, outputText(interaction));
}

export function publicGeminiError(error: unknown): { status: number; message: string } {
  const candidate = error as { status?: number; code?: number; message?: string };
  const status = candidate.status ?? candidate.code;
  if (status === 400) return { status: 400, message: "Gemini rejected the request. Check that the selected key and resume are valid." };
  if (status === 401 || status === 403) return { status: 401, message: "The selected Gemini key is invalid, blocked, or not authorized for this model." };
  if (status === 429) return { status: 429, message: "This Gemini key has reached its current rate or quota limit. Select another key and retry." };
  if (status && status >= 500) return { status: 502, message: "Gemini is temporarily unavailable. Try again shortly." };
  if (error instanceof SyntaxError) return { status: 502, message: "Gemini returned an unreadable response. Retry the request." };
  if (error instanceof Error && error.message.startsWith("Gemini returned")) return { status: 502, message: error.message };
  return { status: 500, message: "The AI request could not be completed." };
}

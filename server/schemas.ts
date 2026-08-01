import { z } from "zod";

export const baseAiRequestSchema = z.object({
  apiKey: z.string().trim().min(20).max(512),
  baseLatex: z.string().min(80).max(250_000),
  jobDescription: z.string().trim().min(80).max(100_000),
});

export const questionSchema = z.object({
  id: z.string().min(1).max(80),
  question: z.string().min(5).max(600),
  reason: z.string().min(3).max(600),
  optional: z.boolean(),
});

export const questionResponseSchema = z.object({
  summary: z.string().min(3).max(1_200),
  questions: z.array(questionSchema).max(6),
});

export const tailorRequestSchema = baseAiRequestSchema.extend({
  questions: z.array(questionSchema).max(6),
  answers: z.record(z.string().max(80), z.string().max(4_000)),
});

export type QuestionResponse = z.infer<typeof questionResponseSchema>;
export type TailorRequest = z.infer<typeof tailorRequestSchema>;

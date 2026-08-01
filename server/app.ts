import express, { type ErrorRequestHandler, type Router } from "express";
import helmet from "helmet";
import { ZodError } from "zod";
import { DEFAULT_GEMINI_MODEL, findMissingEvidence, publicGeminiError, tailorResume } from "./gemini";
import { assertBaseLatex } from "./latexGuard";
import { baseAiRequestSchema, tailorRequestSchema } from "./schemas";

export function createApiRouter(): Router {
  const router = express.Router();
  const model = process.env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL;

  router.use(helmet({ contentSecurityPolicy: false }));
  router.use((_request, response, next) => {
    response.setHeader("Cache-Control", "no-store, max-age=0");
    response.setHeader("Pragma", "no-cache");
    response.setHeader("X-Content-Type-Options", "nosniff");
    next();
  });
  router.use(express.json({ limit: "500kb", strict: true }));

  router.get("/health", (_request, response) => response.json({ ok: true }));

  router.post("/questions", async (request, response, next) => {
    try {
      const input = baseAiRequestSchema.parse(request.body);
      assertBaseLatex(input.baseLatex);
      const result = await findMissingEvidence(input.apiKey, input.baseLatex, input.jobDescription, model);
      response.json(result);
    } catch (error) {
      next(error);
    }
  });

  router.post("/tailor", async (request, response, next) => {
    try {
      const input = tailorRequestSchema.parse(request.body);
      assertBaseLatex(input.baseLatex);
      const latex = await tailorResume(input, model);
      response.json({ latex });
    } catch (error) {
      next(error);
    }
  });

  const errorHandler: ErrorRequestHandler = (error, _request, response, next) => {
    void next;
    if (error instanceof ZodError) {
      response.status(400).json({ error: "The request is missing required resume, job, or key information." });
      return;
    }
    if (error instanceof Error && (error.message.startsWith("The base resume") || error.message.includes("LaTeX command") || error.message.includes("resume body") || error.message.includes("size limit"))) {
      response.status(422).json({ error: error.message });
      return;
    }
    const safe = publicGeminiError(error);
    response.status(safe.status).json({ error: safe.message });
  };
  router.use(errorHandler);

  return router;
}

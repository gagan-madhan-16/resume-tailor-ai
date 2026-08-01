import { ZodError } from "zod";
import { DEFAULT_GEMINI_MODEL, findMissingEvidence, publicGeminiError, tailorResume } from "./gemini";
import { assertBaseLatex } from "./latexGuard";
import { baseAiRequestSchema, tailorRequestSchema } from "./schemas";

interface AssetFetcher {
  fetch(request: Request): Promise<Response>;
}

interface WorkerEnvironment {
  ASSETS?: AssetFetcher;
  GEMINI_MODEL?: string;
}

interface ExecutionContext {
  passThroughOnException(): void;
  waitUntil(promise: Promise<unknown>): void;
}

class ApiRequestError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiRequestError";
    this.status = status;
  }
}

const bodyLimitBytes = 512 * 1024;

function jsonResponse(value: unknown, status = 200): Response {
  return new Response(JSON.stringify(value), {
    status,
    headers: {
      "Cache-Control": "no-store, max-age=0",
      "Content-Type": "application/json; charset=utf-8",
      "Pragma": "no-cache",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

async function requestBody(request: Request): Promise<unknown> {
  const declaredLength = Number(request.headers.get("content-length") || 0);
  if (declaredLength > bodyLimitBytes) throw new ApiRequestError(413, "The request is too large.");

  const text = await request.text();
  if (new TextEncoder().encode(text).byteLength > bodyLimitBytes) {
    throw new ApiRequestError(413, "The request is too large.");
  }

  try {
    return JSON.parse(text);
  } catch {
    throw new ApiRequestError(400, "The request body must be valid JSON.");
  }
}

function errorResponse(error: unknown): Response {
  if (error instanceof ApiRequestError) return jsonResponse({ error: error.message }, error.status);
  if (error instanceof ZodError) {
    return jsonResponse({ error: "The request is missing required resume, job, or key information." }, 400);
  }
  if (error instanceof Error && (
    error.message.startsWith("The base resume") ||
    error.message.includes("LaTeX command") ||
    error.message.includes("resume body") ||
    error.message.includes("size limit")
  )) {
    return jsonResponse({ error: error.message }, 422);
  }

  const safe = publicGeminiError(error);
  return jsonResponse({ error: safe.message }, safe.status);
}

async function apiResponse(request: Request, environment: WorkerEnvironment): Promise<Response> {
  const url = new URL(request.url);
  const model = environment.GEMINI_MODEL || DEFAULT_GEMINI_MODEL;

  if (request.method === "GET" && url.pathname === "/api/health") return jsonResponse({ ok: true });
  if (request.method !== "POST") return jsonResponse({ error: "Not found." }, 404);

  try {
    const body = await requestBody(request);

    if (url.pathname === "/api/questions") {
      const input = baseAiRequestSchema.parse(body);
      assertBaseLatex(input.baseLatex);
      return jsonResponse(await findMissingEvidence(input.apiKey, input.baseLatex, input.jobDescription, model));
    }

    if (url.pathname === "/api/tailor") {
      const input = tailorRequestSchema.parse(body);
      assertBaseLatex(input.baseLatex);
      return jsonResponse({ latex: await tailorResume(input, model) });
    }

    return jsonResponse({ error: "Not found." }, 404);
  } catch (error) {
    return errorResponse(error);
  }
}

function secured(response: Response): Response {
  const headers = new Headers(response.headers);
  headers.set("Content-Security-Policy", "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; font-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'");
  headers.set("Referrer-Policy", "no-referrer");
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("X-Frame-Options", "DENY");
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}

async function assetResponse(request: Request, environment: WorkerEnvironment): Promise<Response> {
  if (!environment.ASSETS) return new Response("Static assets are unavailable.", { status: 503 });

  let response = await environment.ASSETS.fetch(request);
  const url = new URL(request.url);
  const acceptsHtml = request.headers.get("accept")?.includes("text/html");

  if (response.status === 404 && (request.method === "GET" || request.method === "HEAD") && acceptsHtml) {
    response = await environment.ASSETS.fetch(new Request(new URL("/", url), {
      method: request.method,
      headers: request.headers,
    }));
  }

  if (response.headers.get("content-type")?.includes("text/html")) {
    const headers = new Headers(response.headers);
    headers.set("Cache-Control", "no-store");
    response = new Response(response.body, { status: response.status, statusText: response.statusText, headers });
  }

  return secured(response);
}

const worker = {
  async fetch(request: Request, environment: WorkerEnvironment, context: ExecutionContext): Promise<Response> {
    void context;
    if (new URL(request.url).pathname.startsWith("/api/")) return apiResponse(request, environment);
    return assetResponse(request, environment);
  },
};

export default worker;

import { describe, expect, it, vi } from "vitest";
import worker from "./worker";

const context = {
  passThroughOnException: vi.fn(),
  waitUntil: vi.fn(),
};

describe("Sites worker adapter", () => {
  it("serves the health endpoint without caching", async () => {
    const response = await worker.fetch(new Request("https://example.test/api/health"), {}, context);

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
    expect(response.headers.get("cache-control")).toContain("no-store");
  });

  it("serves browser assets with security headers", async () => {
    const assets = {
      fetch: vi.fn(async () => new Response("<!doctype html><title>Resumint</title>", {
        headers: { "Content-Type": "text/html; charset=utf-8" },
      })),
    };
    const response = await worker.fetch(new Request("https://example.test/", {
      headers: { Accept: "text/html" },
    }), { ASSETS: assets }, context);

    expect(response.status).toBe(200);
    expect(response.headers.get("content-security-policy")).toContain("frame-ancestors 'none'");
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(await response.text()).toContain("Resumint");
  });

  it("rejects malformed API requests before calling Gemini", async () => {
    const response = await worker.fetch(new Request("https://example.test/api/questions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "not-json",
    }), {}, context);

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error: "The request body must be valid JSON." });
  });
});

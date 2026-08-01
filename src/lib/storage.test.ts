import { beforeEach, describe, expect, it } from "vitest";
import { loadGeminiKeys, loadResumes, saveGeminiKeys, saveResumes } from "./storage";

describe("privacy-scoped storage", () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  it("stores base resumes in localStorage", () => {
    saveResumes([{ id: "1", name: "General", latex: "\\documentclass{article}", createdAt: "now", updatedAt: "now" }]);
    expect(loadResumes()).toHaveLength(1);
    expect(sessionStorage.length).toBe(0);
  });

  it("stores Gemini keys in sessionStorage only", () => {
    saveGeminiKeys([{ id: "1", label: "Personal", value: "a-secure-looking-session-key" }]);
    expect(loadGeminiKeys()[0].label).toBe("Personal");
    expect(localStorage.length).toBe(0);
  });
});

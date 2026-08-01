import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ create: vi.fn() }));

vi.mock("@google/genai", () => ({
  GoogleGenAI: class {
    interactions = { create: mocks.create };
  },
}));

import { findMissingEvidence, tailorResume } from "./gemini";

const base = `\\documentclass{article}
\\usepackage{hyperref}
\\begin{document}
TypeScript developer
\\end{document}`;

describe("stateless Gemini calls", () => {
  beforeEach(() => mocks.create.mockReset());

  it("requests structured clarification without Gemini storage", async () => {
    mocks.create.mockResolvedValue({
      output_text: JSON.stringify({
        summary: "The resume covers TypeScript but lacks explicit testing evidence.",
        questions: [{ id: "testing", question: "What automated testing experience do you have?", reason: "The role emphasizes tests.", optional: true }],
      }),
    });
    const result = await findMissingEvidence("a-valid-looking-test-api-key", base, "A role requiring TypeScript, Express, API design, and extensive automated tests across services.");
    expect(result.questions).toHaveLength(1);
    expect(mocks.create).toHaveBeenCalledWith(expect.objectContaining({ store: false }));
    expect(mocks.create.mock.calls[0][0].response_format.mime_type).toBe("application/json");
  });

  it("returns a guarded LaTeX document without Gemini storage", async () => {
    mocks.create.mockResolvedValue({ output_text: `\\documentclass{report}\n\\begin{document}\nTypeScript developer\n\\end{document}` });
    const result = await tailorResume({
      apiKey: "a-valid-looking-test-api-key",
      baseLatex: base,
      jobDescription: "A role requiring TypeScript, Express, API design, and extensive automated tests across services.",
      questions: [],
      answers: {},
    });
    expect(result).toContain("\\documentclass{article}");
    expect(result).not.toContain("\\documentclass{report}");
    expect(mocks.create).toHaveBeenCalledWith(expect.objectContaining({ store: false }));
  });
});

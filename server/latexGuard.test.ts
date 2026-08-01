import { describe, expect, it } from "vitest";
import { enforceSafeTailoredLatex, stripMarkdownFence } from "./latexGuard";

const base = `\\documentclass{article}
\\usepackage{hyperref}
\\newcommand{\\entry}[1]{\\textbf{#1}}
\\begin{document}
Original facts
\\end{document}`;

describe("tailored LaTeX guard", () => {
  it("restores the exact base preamble", () => {
    const candidate = `\\documentclass{report}
\\usepackage{shellesc}
\\begin{document}
Tailored facts
\\end{document}`;
    const result = enforceSafeTailoredLatex(base, candidate);
    expect(result).toContain("\\documentclass{article}");
    expect(result).toContain("\\newcommand{\\entry}");
    expect(result).not.toContain("shellesc");
    expect(result).toContain("Tailored facts");
  });

  it("rejects file and shell commands in the generated body", () => {
    const candidate = `\\documentclass{article}
\\begin{document}
\\input{/etc/passwd}
\\end{document}`;
    expect(() => enforceSafeTailoredLatex(base, candidate)).toThrow("not allowed");
  });

  it("removes a single accidental markdown fence", () => {
    expect(stripMarkdownFence("```latex\n\\documentclass{article}\n```"))
      .toBe("\\documentclass{article}");
  });
});

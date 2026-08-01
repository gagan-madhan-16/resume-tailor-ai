const beginDocument = "\\begin{document}";
const endDocument = "\\end{document}";

const forbiddenBodyCommands = [
  /\\write18\b/i,
  /\\openout\b/i,
  /\\read\b/i,
  /\\input\s*\{/i,
  /\\include\s*\{/i,
  /\\usepackage\b/i,
  /\\documentclass\b/i,
  /\\begin\s*\{filecontents\*?\}/i,
  /\\catcode\b/i,
];

export function assertBaseLatex(value: string): void {
  if (value.includes("\0")) throw new Error("The base resume contains an invalid null character.");
  const begin = value.indexOf(beginDocument);
  const end = value.lastIndexOf(endDocument);
  if (!value.includes("\\documentclass") || begin < 0 || end <= begin) {
    throw new Error("The base resume is not a complete LaTeX document.");
  }
}

export function stripMarkdownFence(value: string): string {
  const trimmed = value.trim();
  const match = trimmed.match(/^```(?:latex|tex)?\s*\n([\s\S]*?)\n```$/i);
  return (match?.[1] ?? trimmed).trim();
}

export function enforceSafeTailoredLatex(baseLatex: string, modelOutput: string): string {
  assertBaseLatex(baseLatex);
  const candidate = stripMarkdownFence(modelOutput);
  assertBaseLatex(candidate);

  const baseBegin = baseLatex.indexOf(beginDocument);
  const candidateBegin = candidate.indexOf(beginDocument);
  const candidateEnd = candidate.lastIndexOf(endDocument);
  const body = candidate.slice(candidateBegin + beginDocument.length, candidateEnd).trim();

  if (!body) throw new Error("Gemini returned an empty resume body.");
  if (forbiddenBodyCommands.some((pattern) => pattern.test(body))) {
    throw new Error("Gemini returned a LaTeX command that is not allowed in a resume body.");
  }

  const preamble = baseLatex.slice(0, baseBegin).trimEnd();
  const safe = `${preamble}\n\n${beginDocument}\n${body}\n${endDocument}\n`;
  if (safe.length > 250_000) throw new Error("The tailored LaTeX exceeds the size limit.");
  return safe;
}

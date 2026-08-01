interface ParsedGroup {
  end: number;
  value: string;
}

interface MacroDefinition {
  arguments: number;
  body: string;
}

export interface LatexPreviewResult {
  html: string;
  source: string;
  srcDoc: string;
}

export class LatexPreviewError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "LatexPreviewError";
  }
}

function skipWhitespace(source: string, index: number): number {
  while (index < source.length && /\s/.test(source[index])) index += 1;
  return index;
}

function readDelimited(source: string, start: number, open: string, close: string): ParsedGroup | null {
  if (source[start] !== open) return null;

  let depth = 0;
  let value = "";

  for (let index = start; index < source.length; index += 1) {
    const character = source[index];

    if (character === "\\") {
      value += character;
      if (index + 1 < source.length) {
        index += 1;
        value += source[index];
      }
      continue;
    }

    if (character === open) {
      depth += 1;
      if (depth > 1) value += character;
      continue;
    }

    if (character === close) {
      depth -= 1;
      if (depth === 0) return { value, end: index + 1 };
      value += character;
      continue;
    }

    value += character;
  }

  return null;
}

function commandNameAt(source: string, start: number): { end: number; name: string } | null {
  if (source[start] !== "\\") return null;
  const match = source.slice(start + 1).match(/^[A-Za-z@]+/);
  if (!match) return null;
  return { name: match[0], end: start + 1 + match[0].length };
}

function macroDefinitions(preamble: string): Map<string, MacroDefinition> {
  const definitions = new Map<string, MacroDefinition>();
  const definitionPattern = /\\(?:newcommand|renewcommand)\*?/g;

  for (const match of preamble.matchAll(definitionPattern)) {
    let cursor = skipWhitespace(preamble, (match.index ?? 0) + match[0].length);
    let name = "";

    if (preamble[cursor] === "{") {
      const nameGroup = readDelimited(preamble, cursor, "{", "}");
      if (!nameGroup) continue;
      const command = commandNameAt(nameGroup.value.trim(), 0);
      if (!command || command.end !== nameGroup.value.trim().length) continue;
      name = command.name;
      cursor = nameGroup.end;
    } else {
      const command = commandNameAt(preamble, cursor);
      if (!command) continue;
      name = command.name;
      cursor = command.end;
    }

    cursor = skipWhitespace(preamble, cursor);
    let argumentCount = 0;
    if (preamble[cursor] === "[") {
      const countGroup = readDelimited(preamble, cursor, "[", "]");
      if (!countGroup || !/^\d+$/.test(countGroup.value.trim())) continue;
      argumentCount = Number(countGroup.value.trim());
      cursor = skipWhitespace(preamble, countGroup.end);
    }

    const bodyGroup = readDelimited(preamble, cursor, "{", "}");
    if (!bodyGroup || argumentCount > 9) continue;
    definitions.set(name, { arguments: argumentCount, body: bodyGroup.value });
  }

  return definitions;
}

function expandMacros(source: string, definitions: Map<string, MacroDefinition>): string {
  let current = source;

  for (let pass = 0; pass < 12; pass += 1) {
    let output = "";
    let changed = false;

    for (let index = 0; index < current.length;) {
      const command = commandNameAt(current, index);
      const definition = command && definitions.get(command.name);

      if (!command || !definition) {
        output += current[index];
        index += 1;
        continue;
      }

      let cursor = skipWhitespace(current, command.end);
      const values: string[] = [];
      let complete = true;

      for (let argument = 0; argument < definition.arguments; argument += 1) {
        const group = readDelimited(current, cursor, "{", "}");
        if (!group) {
          complete = false;
          break;
        }
        values.push(group.value);
        cursor = skipWhitespace(current, group.end);
      }

      if (!complete) {
        output += current[index];
        index += 1;
        continue;
      }

      output += definition.body.replace(/#([1-9])/g, (_placeholder, number: string) => values[Number(number) - 1] ?? "");
      index = cursor;
      changed = true;
    }

    current = output;
    if (!changed) break;
  }

  return current;
}

function replaceCommand(source: string, name: string, argumentCount: number, keptArgument: number | null): string {
  let output = "";

  for (let index = 0; index < source.length;) {
    const command = commandNameAt(source, index);
    if (!command || command.name !== name) {
      output += source[index];
      index += 1;
      continue;
    }

    let cursor = skipWhitespace(source, command.end);
    if (source[cursor] === "[") {
      const optional = readDelimited(source, cursor, "[", "]");
      if (optional) cursor = skipWhitespace(source, optional.end);
    }

    const values: string[] = [];
    let complete = true;
    for (let argument = 0; argument < argumentCount; argument += 1) {
      const group = readDelimited(source, cursor, "{", "}");
      if (!group) {
        complete = false;
        break;
      }
      values.push(group.value);
      cursor = skipWhitespace(source, group.end);
    }

    if (!complete) {
      output += source[index];
      index += 1;
      continue;
    }

    if (keptArgument !== null) output += values[keptArgument] ?? "";
    index = cursor;
  }

  return output;
}

function extractDocument(source: string): { body: string; preamble: string } {
  const begin = "\\begin{document}";
  const end = "\\end{document}";
  const beginIndex = source.indexOf(begin);
  const endIndex = source.lastIndexOf(end);

  if (beginIndex < 0 || endIndex < beginIndex) {
    throw new LatexPreviewError("This source must contain a complete \\begin{document} … \\end{document} block.");
  }

  return {
    preamble: source.slice(0, beginIndex),
    body: source.slice(beginIndex + begin.length, endIndex),
  };
}

export function prepareLatexForPreview(source: string): string {
  const { body, preamble } = extractDocument(source);
  let compatibleBody = expandMacros(body, macroDefinitions(preamble));

  compatibleBody = replaceCommand(compatibleBody, "href", 2, 1);
  compatibleBody = replaceCommand(compatibleBody, "url", 1, 0);
  compatibleBody = replaceCommand(compatibleBody, "detokenize", 1, 0);
  compatibleBody = replaceCommand(compatibleBody, "texorpdfstring", 2, 0);
  compatibleBody = replaceCommand(compatibleBody, "colorbox", 2, 1);
  compatibleBody = replaceCommand(compatibleBody, "fcolorbox", 3, 2);
  compatibleBody = replaceCommand(compatibleBody, "includegraphics", 1, null);
  compatibleBody = compatibleBody.replace(/\\hfill\b/g, "\\qquad ");

  return `\\documentclass{article}\n\\begin{document}\n${compatibleBody.trim()}\n\\end{document}`;
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;",
    "'": "&#39;",
  })[character] ?? character);
}

export function pdfFileName(name: string): string {
  const safe = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return `${safe || "tailored-resume"}.pdf`;
}

export function buildPrintableDocument(content: string, name: string): string {
  const title = escapeHtml(pdfFileName(name).replace(/\.pdf$/, ""));
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; form-action 'none'; base-uri 'none'">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${title}</title>
    <style>
      @page { size: A4; margin: 0.65in; }
      * { box-sizing: border-box; }
      html { color: #17231c; background: #d9d5cc; font-family: Georgia, "Times New Roman", serif; }
      body { margin: 0; font-size: 10pt; line-height: 1.28; }
      .resume-paper { width: 210mm; min-height: 297mm; margin: 18px auto; padding: 0.65in; background: #fff; box-shadow: 0 8px 30px rgba(30, 37, 33, 0.14); }
      .body p { margin: 0 0 0.35em; }
      .body h2 { margin: 0.75em 0 0.32em; padding-bottom: 0.13em; border-bottom: 1px solid currentColor; font-size: 1.22em; line-height: 1.15; }
      .body .list.center { text-align: center; }
      .body .LARGE { font-size: 1.72em; }
      .body .large { font-size: 1.2em; }
      .body .bf { font-weight: 700; }
      .body .it { font-style: italic; }
      .body .breakspace { display: block; }
      .body ul.list, .body ol.list { margin: 0.18em 0 0.42em; padding-left: 1.35em; }
      .body li { margin: 0 0 0.15em; padding-left: 0.08em; }
      .body .itemlabel, .body .hbox.llap { display: none; }
      .body a { color: inherit; text-decoration: none; }
      @media (max-width: 850px) {
        .resume-paper { width: 100%; min-height: 0; margin: 0; padding: 28px; box-shadow: none; }
      }
      @media print {
        html, body { background: #fff; }
        .resume-paper { width: auto; min-height: 0; margin: 0; padding: 0; box-shadow: none; }
      }
    </style>
  </head>
  <body><main class="resume-paper">${content}</main></body>
</html>`;
}

export async function renderLatexPreview(source: string, name: string): Promise<LatexPreviewResult> {
  const compatibleSource = prepareLatexForPreview(source);

  try {
    const { HtmlGenerator, parse } = await import("latex.js");
    const generator = new HtmlGenerator({ hyphenate: false });
    const output = parse(compatibleSource, { generator });
    const container = document.createElement("div");
    container.appendChild(output.domFragment());
    const html = container.innerHTML;
    return { html, source: compatibleSource, srcDoc: buildPrintableDocument(html, name) };
  } catch (caught) {
    if (caught instanceof LatexPreviewError) throw caught;
    const detail = caught instanceof Error ? caught.message : "The LaTeX parser rejected this document.";
    throw new LatexPreviewError(`This template uses LaTeX that the local preview cannot render. ${detail}`);
  }
}

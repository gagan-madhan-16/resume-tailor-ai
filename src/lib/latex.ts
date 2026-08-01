import type { ResumeDetails } from "../types";

const replacements: Record<string, string> = {
  "\\": "\\textbackslash{}",
  "&": "\\&",
  "%": "\\%",
  "$": "\\$",
  "#": "\\#",
  "_": "\\_",
  "{": "\\{",
  "}": "\\}",
  "~": "\\textasciitilde{}",
  "^": "\\textasciicircum{}",
};

export function escapeLatex(value: string): string {
  return value.replace(/[\\&%$#_{}~^]/g, (character) => replacements[character]);
}

function lines(value: string): string[] {
  return value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

function itemList(value: string): string {
  const items = lines(value);
  if (!items.length) return "";
  return `\\begin{itemize}\n${items.map((item) => `  \\item ${escapeLatex(item)}`).join("\n")}\n\\end{itemize}`;
}

function dateRange(start: string, end: string): string {
  return [start, end].filter(Boolean).join(" -- ");
}

function link(label: string, url: string): string {
  if (!url.trim()) return "";
  const safeUrl = url.trim().replace(/[{}]/g, (character) => encodeURIComponent(character));
  return `\\href{\\detokenize{${safeUrl}}}{${escapeLatex(label)}}`;
}

export function generateResumeLatex(details: ResumeDetails): string {
  const { personal } = details;
  const contacts = [
    personal.email && link(personal.email, `mailto:${personal.email}`),
    personal.phone && escapeLatex(personal.phone),
    personal.location && escapeLatex(personal.location),
    personal.linkedin && link("LinkedIn", personal.linkedin),
    personal.github && link("GitHub", personal.github),
    personal.portfolio && link("Portfolio", personal.portfolio),
  ].filter(Boolean);

  const education = details.education
    .filter((item) => item.institution || item.degree)
    .map((item) => {
      const meta = [item.location, dateRange(item.startDate, item.endDate)]
        .filter(Boolean)
        .map(escapeLatex)
        .join(" \\textbar{} ");
      const extra = [item.grade, item.details].filter(Boolean).map(escapeLatex).join(" \\textbar{} ");
      return `\\resumeEntry{${escapeLatex(item.institution)}}{${escapeLatex(item.degree)}}{${meta}}${extra ? `\n${extra}` : ""}`;
    })
    .join("\n\n");

  const experience = details.experience
    .filter((item) => item.company || item.role)
    .map((item) => {
      const meta = [item.location, dateRange(item.startDate, item.endDate)]
        .filter(Boolean)
        .map(escapeLatex)
        .join(" \\textbar{} ");
      return `\\resumeEntry{${escapeLatex(item.company)}}{${escapeLatex(item.role)}}{${meta}}\n${itemList(item.bullets)}`;
    })
    .join("\n\n");

  const projects = details.projects
    .filter((item) => item.name)
    .map((item) => {
      const projectName = item.link ? link(item.name, item.link) : escapeLatex(item.name);
      const subtitle = [item.technologies, dateRange(item.startDate, item.endDate)]
        .filter(Boolean)
        .map(escapeLatex)
        .join(" \\textbar{} ");
      return `\\resumeEntry{${projectName}}{${subtitle}}{}\n${itemList(item.bullets)}`;
    })
    .join("\n\n");

  const skills = details.skills
    .filter((item) => item.category || item.items)
    .map((item) => `\\textbf{${escapeLatex(item.category)}}: ${escapeLatex(item.items)}\\\\`)
    .join("\n");

  const sections = [
    personal.summary && `\\section*{Summary}\n${escapeLatex(personal.summary)}`,
    experience && `\\section*{Experience}\n${experience}`,
    projects && `\\section*{Projects}\n${projects}`,
    education && `\\section*{Education}\n${education}`,
    skills && `\\section*{Skills}\n${skills}`,
    lines(details.achievements).length && `\\section*{Achievements}\n${itemList(details.achievements)}`,
    lines(details.certifications).length && `\\section*{Certifications}\n${itemList(details.certifications)}`,
  ].filter(Boolean);

  return `\\documentclass[10pt,a4paper]{article}
\\usepackage[margin=0.65in]{geometry}
\\usepackage[hidelinks]{hyperref}
\\usepackage{enumitem}
\\usepackage{titlesec}
\\usepackage{xcolor}
\\pagestyle{empty}
\\setlength{\\parindent}{0pt}
\\setlist[itemize]{leftmargin=*,nosep}
\\titleformat{\\section}{\\large\\bfseries}{}{0pt}{}[\\titlerule]
\\titlespacing*{\\section}{0pt}{8pt}{4pt}
\\newcommand{\\resumeEntry}[3]{\\textbf{#1} \\hfill #3\\\\\\textit{#2}}

\\begin{document}
\\begin{center}
  {\\LARGE \\textbf{${escapeLatex(personal.fullName)}}}\\\\[3pt]
  ${contacts.join(" \\textbar{} ")}
\\end{center}

${sections.join("\n\n")}
\\end{document}
`;
}

export function isCompleteLatex(value: string): boolean {
  return (
    value.length >= 80 &&
    value.includes("\\documentclass") &&
    value.includes("\\begin{document}") &&
    value.includes("\\end{document}") &&
    !value.includes("\0")
  );
}

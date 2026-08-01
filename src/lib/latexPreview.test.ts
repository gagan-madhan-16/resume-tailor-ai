import { describe, expect, it } from "vitest";
import type { ResumeDetails } from "../types";
import { generateResumeLatex } from "./latex";
import {
  buildPrintableDocument,
  LatexPreviewError,
  pdfFileName,
  prepareLatexForPreview,
  renderLatexPreview,
} from "./latexPreview";

const details: ResumeDetails = {
  personal: {
    fullName: "Asha Rao",
    email: "asha@example.com",
    phone: "+91 90000 00000",
    location: "Pune",
    linkedin: "",
    github: "",
    portfolio: "",
    summary: "Backend engineer focused on reliable systems.",
  },
  education: [],
  experience: [{
    company: "Acme",
    role: "Software Engineer",
    location: "Pune",
    startDate: "2023",
    endDate: "Present",
    bullets: "Reduced API latency by 30%.",
  }],
  projects: [],
  skills: [{ category: "Languages", items: "TypeScript, Go" }],
  achievements: "",
  certifications: "",
};

describe("local LaTeX preview", () => {
  it("expands built-in resume macros and removes network-capable links", () => {
    const prepared = prepareLatexForPreview(generateResumeLatex(details));

    expect(prepared).toContain("\\textbf{Acme}");
    expect(prepared).toContain("Software Engineer");
    expect(prepared).not.toContain("\\resumeEntry");
    expect(prepared).not.toContain("\\href");
    expect(prepared).not.toContain("\\hfill");
  });

  it("renders the built-in template to print-ready HTML", async () => {
    const result = await renderLatexPreview(generateResumeLatex(details), "Asha Rao");

    expect(result.html).toContain("Asha Rao");
    expect(result.html).toContain("Software Engineer");
    expect(result.srcDoc).toContain("@page { size: A4");
    expect(result.srcDoc).toContain("Content-Security-Policy");
    expect(result.srcDoc).not.toContain("\\documentclass");
  });

  it("rejects incomplete documents with a useful error", () => {
    expect(() => prepareLatexForPreview("Just a fragment")).toThrowError(LatexPreviewError);
  });

  it("creates a safe PDF filename and escaped printable title", () => {
    expect(pdfFileName("Backend / Platform Resume")).toBe("backend-platform-resume.pdf");
    expect(pdfFileName("---")).toBe("tailored-resume.pdf");
    expect(buildPrintableDocument("<p>Safe</p>", "A&B <Resume>")).toContain("<title>a-b-resume</title>");
  });
});

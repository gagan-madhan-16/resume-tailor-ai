import { describe, expect, it } from "vitest";
import { escapeLatex, generateResumeLatex, isCompleteLatex } from "./latex";
import type { ResumeDetails } from "../types";

const details: ResumeDetails = {
  personal: {
    fullName: "Asha Rao",
    email: "asha_rao@example.com",
    phone: "+91 90000 00000",
    location: "Pune, India",
    linkedin: "https://linkedin.com/in/asha-rao",
    github: "https://github.com/asha-rao",
    portfolio: "",
    summary: "Backend engineer focused on reliable APIs & developer tooling.",
  },
  education: [{ institution: "Example University", degree: "B.Tech in Computer Science", location: "Pune", startDate: "2022", endDate: "2026", grade: "8.5/10", details: "" }],
  experience: [{ company: "Example Labs", role: "Software Engineering Intern", location: "Remote", startDate: "May 2025", endDate: "Jul 2025", bullets: "Built a typed API\nReduced test runtime by 20%" }],
  projects: [{ name: "Queue Monitor", link: "https://github.com/asha-rao/queue_monitor", technologies: "TypeScript, Express", startDate: "2025", endDate: "2026", bullets: "Designed worker health checks" }],
  skills: [{ category: "Languages", items: "TypeScript, Java, C++" }],
  achievements: "Won a university hackathon",
  certifications: "",
};

describe("LaTeX builder", () => {
  it("escapes user text", () => {
    expect(escapeLatex("A&B_50% #1")).toBe("A\\&B\\_50\\% \\#1");
  });

  it("generates a complete document from provided facts", () => {
    const latex = generateResumeLatex(details);
    expect(isCompleteLatex(latex)).toBe(true);
    expect(latex).toContain("Asha Rao");
    expect(latex).toContain("APIs \\& developer tooling");
    expect(latex).toContain("Reduced test runtime by 20\\%");
    expect(latex).toContain("queue_monitor");
    expect(latex).not.toContain("undefined");
  });
});

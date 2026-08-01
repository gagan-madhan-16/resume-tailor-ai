import type { ResumeDetails } from "../types";

export const emptyDetails = (): ResumeDetails => ({
  personal: {
    fullName: "",
    email: "",
    phone: "",
    location: "",
    linkedin: "",
    github: "",
    portfolio: "",
    summary: "",
  },
  education: [],
  experience: [],
  projects: [],
  skills: [{ category: "Languages", items: "" }],
  achievements: "",
  certifications: "",
});

export interface BaseResume {
  id: string;
  name: string;
  latex: string;
  createdAt: string;
  updatedAt: string;
}

export interface GeminiKey {
  id: string;
  label: string;
  value: string;
}

export interface ClarifyingQuestion {
  id: string;
  question: string;
  reason: string;
  optional: boolean;
}

export interface QuestionResponse {
  summary: string;
  questions: ClarifyingQuestion[];
}

export interface PersonalDetails {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  github: string;
  portfolio: string;
  summary: string;
}

export interface EducationItem {
  institution: string;
  degree: string;
  location: string;
  startDate: string;
  endDate: string;
  grade: string;
  details: string;
}

export interface ExperienceItem {
  company: string;
  role: string;
  location: string;
  startDate: string;
  endDate: string;
  bullets: string;
}

export interface ProjectItem {
  name: string;
  link: string;
  technologies: string;
  startDate: string;
  endDate: string;
  bullets: string;
}

export interface SkillItem {
  category: string;
  items: string;
}

export interface ResumeDetails {
  personal: PersonalDetails;
  education: EducationItem[];
  experience: ExperienceItem[];
  projects: ProjectItem[];
  skills: SkillItem[];
  achievements: string;
  certifications: string;
}

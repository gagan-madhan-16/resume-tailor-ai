import type {
  EducationItem,
  ExperienceItem,
  ProjectItem,
  ResumeDetails,
  SkillItem,
} from "../types";
import { Icon } from "./Icon";

const emptyEducation = (): EducationItem => ({ institution: "", degree: "", location: "", startDate: "", endDate: "", grade: "", details: "" });
const emptyExperience = (): ExperienceItem => ({ company: "", role: "", location: "", startDate: "", endDate: "", bullets: "" });
const emptyProject = (): ProjectItem => ({ name: "", link: "", technologies: "", startDate: "", endDate: "", bullets: "" });
const emptySkill = (): SkillItem => ({ category: "", items: "" });

interface FieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  type?: string;
}

function Field({ label, value, onChange, placeholder, required, type = "text" }: FieldProps) {
  return (
    <label className="field">
      <span>{label}{required && <em>Required</em>}</span>
      <input type={type} value={value} required={required} placeholder={placeholder} onChange={(event) => onChange(event.target.value)} />
    </label>
  );
}

function Area({ label, value, onChange, placeholder, rows = 4 }: FieldProps & { rows?: number }) {
  return (
    <label className="field field-wide">
      <span>{label}</span>
      <textarea value={value} rows={rows} placeholder={placeholder} onChange={(event) => onChange(event.target.value)} />
    </label>
  );
}

function RemoveButton({ label, onClick }: { label: string; onClick: () => void }) {
  return <button type="button" className="remove-button" onClick={onClick}><Icon name="trash" size={16} /> Remove {label}</button>;
}

interface ResumeBuilderProps {
  details: ResumeDetails;
  onChange: (details: ResumeDetails) => void;
}

export function ResumeBuilder({ details, onChange }: ResumeBuilderProps) {
  const setPersonal = (field: keyof ResumeDetails["personal"], value: string) =>
    onChange({ ...details, personal: { ...details.personal, [field]: value } });

  function updateItem<T>(key: "education" | "experience" | "projects" | "skills", index: number, field: keyof T, value: string) {
    const list = [...(details[key] as T[])];
    list[index] = { ...list[index], [field]: value };
    onChange({ ...details, [key]: list });
  }

  function removeItem(key: "education" | "experience" | "projects" | "skills", index: number) {
    onChange({ ...details, [key]: details[key].filter((_, itemIndex) => itemIndex !== index) });
  }

  return (
    <div className="builder">
      <section className="builder-section">
        <div className="section-heading"><div><span>01</span><h3>Contact and summary</h3></div><p>Only include details you want printed.</p></div>
        <div className="field-grid">
          <Field label="Full name" value={details.personal.fullName} required onChange={(value) => setPersonal("fullName", value)} placeholder="Your full name" />
          <Field label="Email" value={details.personal.email} type="email" onChange={(value) => setPersonal("email", value)} placeholder="you@example.com" />
          <Field label="Phone" value={details.personal.phone} onChange={(value) => setPersonal("phone", value)} placeholder="+91 ..." />
          <Field label="Location" value={details.personal.location} onChange={(value) => setPersonal("location", value)} placeholder="City, Country" />
          <Field label="LinkedIn URL" value={details.personal.linkedin} onChange={(value) => setPersonal("linkedin", value)} placeholder="https://linkedin.com/in/..." />
          <Field label="GitHub URL" value={details.personal.github} onChange={(value) => setPersonal("github", value)} placeholder="https://github.com/..." />
          <Field label="Portfolio URL" value={details.personal.portfolio} onChange={(value) => setPersonal("portfolio", value)} placeholder="https://..." />
          <Area label="Professional summary" value={details.personal.summary} onChange={(value) => setPersonal("summary", value)} placeholder="A concise factual summary. Leave blank if you do not use one." />
        </div>
      </section>

      <section className="builder-section">
        <div className="section-heading"><div><span>02</span><h3>Experience</h3></div><button type="button" className="text-button" onClick={() => onChange({ ...details, experience: [...details.experience, emptyExperience()] })}><Icon name="plus" size={16} /> Add role</button></div>
        {details.experience.length === 0 && <p className="empty-copy">No experience added. Add internships, employment, freelance work, or leave this section empty.</p>}
        {details.experience.map((item, index) => (
          <div className="repeat-card" key={index}>
            <div className="field-grid">
              <Field label="Company" value={item.company} onChange={(value) => updateItem<ExperienceItem>("experience", index, "company", value)} />
              <Field label="Role" value={item.role} onChange={(value) => updateItem<ExperienceItem>("experience", index, "role", value)} />
              <Field label="Location" value={item.location} onChange={(value) => updateItem<ExperienceItem>("experience", index, "location", value)} />
              <Field label="Start" value={item.startDate} onChange={(value) => updateItem<ExperienceItem>("experience", index, "startDate", value)} placeholder="Jan 2025" />
              <Field label="End" value={item.endDate} onChange={(value) => updateItem<ExperienceItem>("experience", index, "endDate", value)} placeholder="Present" />
              <Area label="Bullet points — one per line" value={item.bullets} onChange={(value) => updateItem<ExperienceItem>("experience", index, "bullets", value)} placeholder="Built...\nReduced...\nCollaborated..." />
            </div>
            <RemoveButton label="role" onClick={() => removeItem("experience", index)} />
          </div>
        ))}
      </section>

      <section className="builder-section">
        <div className="section-heading"><div><span>03</span><h3>Projects</h3></div><button type="button" className="text-button" onClick={() => onChange({ ...details, projects: [...details.projects, emptyProject()] })}><Icon name="plus" size={16} /> Add project</button></div>
        {details.projects.length === 0 && <p className="empty-copy">Add projects that demonstrate your work. Claims and metrics should be factual.</p>}
        {details.projects.map((item, index) => (
          <div className="repeat-card" key={index}>
            <div className="field-grid">
              <Field label="Project name" value={item.name} onChange={(value) => updateItem<ProjectItem>("projects", index, "name", value)} />
              <Field label="Project URL" value={item.link} onChange={(value) => updateItem<ProjectItem>("projects", index, "link", value)} />
              <Field label="Technologies" value={item.technologies} onChange={(value) => updateItem<ProjectItem>("projects", index, "technologies", value)} placeholder="React, Express, PostgreSQL" />
              <Field label="Start" value={item.startDate} onChange={(value) => updateItem<ProjectItem>("projects", index, "startDate", value)} />
              <Field label="End" value={item.endDate} onChange={(value) => updateItem<ProjectItem>("projects", index, "endDate", value)} />
              <Area label="Bullet points — one per line" value={item.bullets} onChange={(value) => updateItem<ProjectItem>("projects", index, "bullets", value)} placeholder="Designed...\nImplemented..." />
            </div>
            <RemoveButton label="project" onClick={() => removeItem("projects", index)} />
          </div>
        ))}
      </section>

      <section className="builder-section">
        <div className="section-heading"><div><span>04</span><h3>Education</h3></div><button type="button" className="text-button" onClick={() => onChange({ ...details, education: [...details.education, emptyEducation()] })}><Icon name="plus" size={16} /> Add education</button></div>
        {details.education.map((item, index) => (
          <div className="repeat-card" key={index}>
            <div className="field-grid">
              <Field label="Institution" value={item.institution} onChange={(value) => updateItem<EducationItem>("education", index, "institution", value)} />
              <Field label="Degree and field" value={item.degree} onChange={(value) => updateItem<EducationItem>("education", index, "degree", value)} />
              <Field label="Location" value={item.location} onChange={(value) => updateItem<EducationItem>("education", index, "location", value)} />
              <Field label="Start" value={item.startDate} onChange={(value) => updateItem<EducationItem>("education", index, "startDate", value)} />
              <Field label="End" value={item.endDate} onChange={(value) => updateItem<EducationItem>("education", index, "endDate", value)} />
              <Field label="Grade / CGPA" value={item.grade} onChange={(value) => updateItem<EducationItem>("education", index, "grade", value)} />
              <Area label="Relevant details" value={item.details} onChange={(value) => updateItem<EducationItem>("education", index, "details", value)} placeholder="Coursework, distinction, or other factual context" />
            </div>
            <RemoveButton label="education" onClick={() => removeItem("education", index)} />
          </div>
        ))}
      </section>

      <section className="builder-section">
        <div className="section-heading"><div><span>05</span><h3>Skills and recognition</h3></div><button type="button" className="text-button" onClick={() => onChange({ ...details, skills: [...details.skills, emptySkill()] })}><Icon name="plus" size={16} /> Add skill group</button></div>
        {details.skills.map((item, index) => (
          <div className="skill-row" key={index}>
            <Field label="Category" value={item.category} onChange={(value) => updateItem<SkillItem>("skills", index, "category", value)} placeholder="Frameworks" />
            <Field label="Skills" value={item.items} onChange={(value) => updateItem<SkillItem>("skills", index, "items", value)} placeholder="React, Express, Spring Boot" />
            <button type="button" className="icon-button danger" onClick={() => removeItem("skills", index)} aria-label="Remove skill group"><Icon name="trash" size={17} /></button>
          </div>
        ))}
        <div className="field-grid">
          <Area label="Achievements — one per line" value={details.achievements} onChange={(value) => onChange({ ...details, achievements: value })} placeholder="Award, rank, scholarship, competition result..." />
          <Area label="Certifications — one per line" value={details.certifications} onChange={(value) => onChange({ ...details, certifications: value })} placeholder="Certification name — issuer, year" />
        </div>
      </section>
    </div>
  );
}

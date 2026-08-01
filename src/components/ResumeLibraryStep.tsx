import type { BaseResume } from "../types";
import { Icon } from "./Icon";

interface ResumeLibraryStepProps {
  resumes: BaseResume[];
  selectedId: string;
  onSelect: (id: string) => void;
  onAdd: (mode: "upload" | "builder") => void;
  onEdit: (resume: BaseResume) => void;
  onPreview: (resume: BaseResume) => void;
  onDelete: (resume: BaseResume) => void;
  onContinue: () => void;
}

function dateLabel(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Recently updated"
    : `Updated ${new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", year: "numeric" }).format(date)}`;
}

export function ResumeLibraryStep({ resumes, selectedId, onSelect, onAdd, onEdit, onPreview, onDelete, onContinue }: ResumeLibraryStepProps) {
  return (
    <section className="workspace-card resume-library" aria-labelledby="base-title">
      <div className="card-heading">
        <div><p className="eyebrow">Your local library</p><h1 id="base-title">Choose a base resume</h1><p>Store many versions, then select one factual source for this tailoring run.</p></div>
      </div>

      {resumes.length > 0 ? (
        <div className="resume-grid">
          {resumes.map((resume) => {
            const selected = resume.id === selectedId;
            return (
              <article className={`resume-card ${selected ? "selected" : ""}`} key={resume.id}>
                <button className="resume-select" onClick={() => onSelect(resume.id)} aria-pressed={selected}>
                  <span className="selection-mark">{selected && <Icon name="check" size={18} />}</span>
                  <span className="resume-meta"><strong>{resume.name}</strong><small>{dateLabel(resume.updatedAt)} · LaTeX</small></span>
                  <span className="paper-preview" aria-hidden="true"><i /><i /><i /><i /><i /></span>
                </button>
                <div className="resume-actions">
                  <button className="text-button" onClick={() => onPreview(resume)}><Icon name="laptop" size={15} /> Preview</button>
                  <button className="text-button" onClick={() => onEdit(resume)}><Icon name="edit" size={15} /> Edit</button>
                  <button className="text-button danger" onClick={() => onDelete(resume)}><Icon name="trash" size={15} /> Delete</button>
                </div>
              </article>
            );
          })}
          <button className="add-resume-card" onClick={() => onAdd("upload")}><Icon name="plus" size={28} /><strong>Add resume</strong><small>Upload or paste LaTeX</small></button>
        </div>
      ) : (
        <div className="empty-library">
          <span className="empty-paper" aria-hidden="true"><i /><i /><i /><i /></span>
          <div><h2>Start with facts you control</h2><p>Add a complete LaTeX resume, or answer the standard fields to create one locally from the built-in template.</p></div>
          <div className="empty-actions">
            <button className="button secondary" onClick={() => onAdd("upload")}><Icon name="upload" /> Upload or paste .tex</button>
            <button className="button secondary" onClick={() => onAdd("builder")}><Icon name="spark" /> Build from my details</button>
          </div>
        </div>
      )}

      <div className="card-footer">
        <p><Icon name="lock" size={16} /> Saved as LaTeX in this browser only.</p>
        <button className="button primary" disabled={!selectedId} onClick={onContinue}>Continue to job details <Icon name="arrow" /></button>
      </div>
    </section>
  );
}

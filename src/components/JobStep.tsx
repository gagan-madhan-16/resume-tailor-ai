import type { BaseResume, GeminiKey } from "../types";
import { maskKey } from "../lib/storage";
import { Icon } from "./Icon";

interface JobStepProps {
  resume: BaseResume;
  jobDescription: string;
  onJobDescriptionChange: (value: string) => void;
  selectedKey?: GeminiKey;
  onManageKeys: () => void;
  onBack: () => void;
  onAnalyze: () => void;
  loading: boolean;
  error: string;
}

export function JobStep({ resume, jobDescription, onJobDescriptionChange, selectedKey, onManageKeys, onBack, onAnalyze, loading, error }: JobStepProps) {
  const ready = Boolean(selectedKey) && jobDescription.trim().length >= 80 && !loading;
  return (
    <section className="workspace-card job-step" aria-labelledby="job-title">
      <div className="card-heading split-heading">
        <div><p className="eyebrow">Role context</p><h1 id="job-title">Add the job description</h1><p>Gemini first compares this role with <strong>{resume.name}</strong> and asks only for useful missing facts.</p></div>
        <button className={`key-chip ${selectedKey ? "ready" : ""}`} onClick={onManageKeys}>
          <Icon name="key" size={18} />
          <span>{selectedKey ? selectedKey.label : "Add Gemini key"}<small>{selectedKey ? maskKey(selectedKey.value) : "Required to tailor"}</small></span>
        </button>
      </div>

      <label className="field jd-field">
        <span>Job description <em>{jobDescription.length.toLocaleString()} characters</em></span>
        <textarea
          autoFocus
          rows={18}
          value={jobDescription}
          onChange={(event) => onJobDescriptionChange(event.target.value)}
          placeholder="Paste the complete job description here..."
        />
      </label>

      {!selectedKey && <div className="notice"><Icon name="key" /><p><strong>Customization is locked.</strong> Add one or more Gemini keys and select a key for this request. Base-resume creation still works without one.</p><button className="text-button" onClick={onManageKeys}>Manage keys</button></div>}
      {jobDescription.length > 0 && jobDescription.trim().length < 80 && <p className="form-hint">Paste enough of the job description to identify its real requirements.</p>}
      {error && <p className="form-error" role="alert">{error}</p>}

      <div className="card-footer">
        <button className="button ghost" onClick={onBack}>Back</button>
        <div className="footer-action"><span>Step 1 of AI parsing: identify missing evidence</span><button className="button primary" disabled={!ready} onClick={onAnalyze}>{loading ? <><span className="spinner" /> Reading resume</> : <>Check for missing information <Icon name="arrow" /></>}</button></div>
      </div>
    </section>
  );
}

import { useMemo, useState } from "react";
import type { BaseResume, ResumeDetails } from "../types";
import { generateResumeLatex, isCompleteLatex } from "../lib/latex";
import { emptyDetails } from "../lib/resumeDetails";
import { Icon } from "./Icon";
import { ResumeBuilder } from "./ResumeBuilder";

type DialogMode = "paste" | "upload" | "builder";

interface ResumeDialogProps {
  initial?: BaseResume;
  initialMode?: DialogMode;
  onSave: (name: string, latex: string) => void;
  onClose: () => void;
}

export function ResumeDialog({ initial, initialMode = "upload", onSave, onClose }: ResumeDialogProps) {
  const [mode, setMode] = useState<DialogMode>(initial ? "paste" : initialMode);
  const [name, setName] = useState(initial?.name ?? "");
  const [latex, setLatex] = useState(initial?.latex ?? "");
  const [details, setDetails] = useState<ResumeDetails>(emptyDetails);
  const [fileName, setFileName] = useState("");
  const [error, setError] = useState("");
  const generatedLatex = useMemo(() => generateResumeLatex(details), [details]);

  async function readFile(file?: File) {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith(".tex")) {
      setError("Upload a .tex file.");
      return;
    }
    if (file.size > 250_000) {
      setError("The LaTeX file must be smaller than 250 KB.");
      return;
    }
    setLatex(await file.text());
    setFileName(file.name);
    if (!name) setName(file.name.replace(/\.tex$/i, ""));
    setError("");
  }

  function save() {
    const output = mode === "builder" ? generatedLatex : latex;
    if (!name.trim()) {
      setError("Give this base resume a name.");
      return;
    }
    if (mode === "builder" && !details.personal.fullName.trim()) {
      setError("Full name is required to build the resume.");
      return;
    }
    if (!isCompleteLatex(output)) {
      setError("A complete LaTeX document must include documentclass, begin{document}, and end{document}.");
      return;
    }
    onSave(name.trim(), output.trim());
  }

  return (
    <div className="dialog-backdrop" role="presentation">
      <section className={`dialog resume-dialog ${mode === "builder" ? "wide" : ""}`} role="dialog" aria-modal="true" aria-labelledby="resume-dialog-title">
        <div className="dialog-header sticky">
          <div><p className="eyebrow">Base resume</p><h2 id="resume-dialog-title">{initial ? "Edit resume" : "Add a resume"}</h2></div>
          <button className="icon-button" onClick={onClose} aria-label="Close resume editor"><Icon name="x" /></button>
        </div>

        {!initial && (
          <div className="tabs" role="tablist" aria-label="Resume input method">
            <button type="button" role="tab" aria-selected={mode === "upload"} className={mode === "upload" ? "active" : ""} onClick={() => { setMode("upload"); setError(""); }}><Icon name="upload" size={17} /> Upload .tex</button>
            <button type="button" role="tab" aria-selected={mode === "paste"} className={mode === "paste" ? "active" : ""} onClick={() => { setMode("paste"); setError(""); }}><Icon name="edit" size={17} /> Paste LaTeX</button>
            <button type="button" role="tab" aria-selected={mode === "builder"} className={mode === "builder" ? "active" : ""} onClick={() => { setMode("builder"); setError(""); }}><Icon name="spark" size={17} /> Build from details</button>
          </div>
        )}

        <div className="dialog-body">
          <label className="field"><span>Resume name <em>Required</em></span><input value={name} onChange={(event) => setName(event.target.value)} placeholder="Software Engineer — General" /></label>

          {mode === "upload" && (
            <label className={`file-drop ${fileName ? "has-file" : ""}`}>
              <input type="file" accept=".tex,text/x-tex" onChange={(event) => void readFile(event.target.files?.[0])} />
              <span className="drop-icon"><Icon name={fileName ? "check" : "upload"} size={26} /></span>
              <strong>{fileName || "Choose a LaTeX file"}</strong>
              <small>{fileName ? "Ready to save locally" : "Complete .tex document, up to 250 KB"}</small>
            </label>
          )}

          {mode === "paste" && (
            <label className="field code-field"><span>Complete LaTeX document</span><textarea rows={18} value={latex} spellCheck={false} onChange={(event) => setLatex(event.target.value)} placeholder="\\documentclass{article}\n..." /></label>
          )}

          {mode === "builder" && <ResumeBuilder details={details} onChange={setDetails} />}
          {error && <p className="form-error" role="alert">{error}</p>}
        </div>

        <div className="dialog-actions sticky-bottom">
          <button type="button" className="button ghost" onClick={onClose}>Cancel</button>
          <button type="button" className="button primary" onClick={save}>Save base resume <Icon name="arrow" /></button>
        </div>
      </section>
    </div>
  );
}

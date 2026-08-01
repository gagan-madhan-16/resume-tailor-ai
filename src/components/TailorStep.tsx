import type { BaseResume, ClarifyingQuestion, GeminiKey, QuestionResponse } from "../types";
import { Icon } from "./Icon";
import { PdfPreview } from "./PdfPreview";

interface TailorStepProps {
  resume: BaseResume;
  selectedKey: GeminiKey;
  response: QuestionResponse;
  answers: Record<string, string>;
  onAnswer: (id: string, value: string) => void;
  output: string;
  onBack: () => void;
  onGenerate: () => void;
  onRestart: () => void;
  loading: boolean;
  error: string;
}

function downloadLatex(name: string, latex: string) {
  const blob = new Blob([latex], { type: "application/x-tex;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `${name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "tailored-resume"}.tex`;
  anchor.click();
  URL.revokeObjectURL(url);
}

export function TailorStep({ resume, selectedKey, response, answers, onAnswer, output, onBack, onGenerate, onRestart, loading, error }: TailorStepProps) {
  async function copyOutput() {
    await navigator.clipboard.writeText(output);
  }

  if (output) {
    return (
      <section className="workspace-card result-step" aria-labelledby="result-title">
        <div className="card-heading split-heading">
          <div><p className="eyebrow">Generated in memory only</p><h1 id="result-title">Your tailored LaTeX is ready</h1><p>This output was not added to browser storage. Download or copy it before closing this page.</p></div>
          <span className="success-seal"><Icon name="check" size={22} /> Complete</span>
        </div>
        <div className="notice truth-notice"><Icon name="shield" /><p><strong>Final truth check is yours.</strong> Review every claim, number, date, and technology before applying. The prompt forbids invented facts, but model output still requires human review.</p></div>
        <PdfPreview key={output} name={resume.name} latex={output} />
        <div className="code-output">
          <div className="code-toolbar"><span>{resume.name} · tailored.tex</span><div><button className="text-button" onClick={() => void copyOutput()}><Icon name="copy" size={16} /> Copy</button><button className="text-button" onClick={() => downloadLatex(resume.name, output)}><Icon name="download" size={16} /> Download .tex</button></div></div>
          <textarea readOnly value={output} spellCheck={false} aria-label="Tailored LaTeX output" />
        </div>
        <div className="card-footer"><button className="button ghost" onClick={onRestart}>Start another run</button><button className="button secondary" onClick={() => downloadLatex(resume.name, output)}><Icon name="download" /> Download LaTeX</button></div>
      </section>
    );
  }

  return (
    <section className="workspace-card questions-step" aria-labelledby="questions-title">
      <div className="card-heading">
        <p className="eyebrow">Evidence check</p>
        <h1 id="questions-title">{response.questions.length ? "A few facts could improve the match" : "No missing facts are required"}</h1>
        <p>{response.summary}</p>
      </div>

      {response.questions.length > 0 ? (
        <div className="question-list">
          {response.questions.map((question: ClarifyingQuestion, index: number) => (
            <label className="question-card" key={question.id}>
              <span className="question-number">{String(index + 1).padStart(2, "0")}</span>
              <span className="question-content"><strong>{question.question}</strong><small>{question.reason}{question.optional ? " · Optional" : ""}</small><textarea rows={3} value={answers[question.id] ?? ""} onChange={(event) => onAnswer(question.id, event.target.value)} placeholder="Answer with facts only, or state that you do not have this experience." /><button type="button" className="text-button" onClick={() => onAnswer(question.id, "I do not have this experience or evidence.")}>I don’t have this</button></span>
            </label>
          ))}
        </div>
      ) : (
        <div className="ready-panel"><Icon name="check" size={28} /><div><strong>The base resume has enough evidence to tailor safely.</strong><p>Gemini will reorder, condense, and conservatively rephrase only the supplied information.</p></div></div>
      )}

      <div className="truth-contract"><div><Icon name="lock" /><strong>Truth contract</strong></div><ul><li>No new claims, metrics, skills, employers, dates, or credentials.</li><li>Unknown information is omitted—not guessed.</li><li>The original LaTeX preamble is preserved by the server.</li></ul></div>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="card-footer"><button className="button ghost" onClick={onBack}>Back to job details</button><div className="footer-action"><span>Using {selectedKey.label} for this request</span><button className="button primary" disabled={loading} onClick={onGenerate}>{loading ? <><span className="spinner" /> Tailoring</> : <>Generate tailored LaTeX <Icon name="spark" /></>}</button></div></div>
    </section>
  );
}

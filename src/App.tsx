import { useMemo, useState } from "react";
import { requestQuestions, requestTailoredResume } from "./lib/api";
import { createId } from "./lib/id";
import { loadGeminiKeys, loadResumes, saveGeminiKeys, saveResumes } from "./lib/storage";
import type { BaseResume, GeminiKey, QuestionResponse } from "./types";
import { Icon } from "./components/Icon";
import { JobStep } from "./components/JobStep";
import { KeyManager } from "./components/KeyManager";
import { PdfPreviewDialog } from "./components/PdfPreviewDialog";
import { PrivacyPanel } from "./components/PrivacyPanel";
import { Progress } from "./components/Progress";
import { ResumeDialog } from "./components/ResumeDialog";
import { ResumeLibraryStep } from "./components/ResumeLibraryStep";
import { TailorStep } from "./components/TailorStep";

type ResumeDialogState = { mode: "upload" | "builder"; resume?: BaseResume } | null;

export function App() {
  const [resumes, setResumes] = useState<BaseResume[]>(loadResumes);
  const [keys, setKeys] = useState<GeminiKey[]>(loadGeminiKeys);
  const [selectedResumeId, setSelectedResumeId] = useState(() => loadResumes()[0]?.id ?? "");
  const [selectedKeyId, setSelectedKeyId] = useState(() => loadGeminiKeys()[0]?.id ?? "");
  const [step, setStep] = useState(1);
  const [jobDescription, setJobDescription] = useState("");
  const [questionResponse, setQuestionResponse] = useState<QuestionResponse | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [output, setOutput] = useState("");
  const [resumeDialog, setResumeDialog] = useState<ResumeDialogState>(null);
  const [previewResume, setPreviewResume] = useState<BaseResume | null>(null);
  const [showKeys, setShowKeys] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const selectedResume = useMemo(() => resumes.find((resume) => resume.id === selectedResumeId), [resumes, selectedResumeId]);
  const selectedKey = useMemo(() => keys.find((key) => key.id === selectedKeyId), [keys, selectedKeyId]);

  function updateResumes(next: BaseResume[]) {
    setResumes(next);
    saveResumes(next);
  }

  function saveResume(name: string, latex: string) {
    const now = new Date().toISOString();
    if (resumeDialog?.resume) {
      updateResumes(resumes.map((resume) => resume.id === resumeDialog.resume!.id ? { ...resume, name, latex, updatedAt: now } : resume));
    } else {
      const resume: BaseResume = { id: createId(), name, latex, createdAt: now, updatedAt: now };
      updateResumes([...resumes, resume]);
      setSelectedResumeId(resume.id);
    }
    setResumeDialog(null);
  }

  function deleteResume(resume: BaseResume) {
    if (!window.confirm(`Delete “${resume.name}” from this browser?`)) return;
    const next = resumes.filter((item) => item.id !== resume.id);
    updateResumes(next);
    if (selectedResumeId === resume.id) setSelectedResumeId(next[0]?.id ?? "");
  }

  function updateKeys(next: GeminiKey[], nextSelectedId: string) {
    setKeys(next);
    setSelectedKeyId(nextSelectedId);
    saveGeminiKeys(next);
  }

  async function analyze() {
    if (!selectedResume || !selectedKey) return;
    setLoading(true);
    setError("");
    try {
      const response = await requestQuestions({ apiKey: selectedKey.value, baseLatex: selectedResume.latex, jobDescription });
      setQuestionResponse(response);
      setAnswers({});
      setOutput("");
      setStep(3);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Gemini could not analyze this resume.");
    } finally {
      setLoading(false);
    }
  }

  async function tailor() {
    if (!selectedResume || !selectedKey || !questionResponse) return;
    setLoading(true);
    setError("");
    try {
      const result = await requestTailoredResume({ apiKey: selectedKey.value, baseLatex: selectedResume.latex, jobDescription, questions: questionResponse.questions, answers });
      setOutput(result.latex);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Gemini could not tailor this resume.");
    } finally {
      setLoading(false);
    }
  }

  function restart() {
    setStep(1);
    setJobDescription("");
    setQuestionResponse(null);
    setAnswers({});
    setOutput("");
    setError("");
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <button className="wordmark" onClick={restart} aria-label="Resumint home">Resumint<span>.</span></button>
        <div className="topbar-actions">
          <span className="privacy-badge"><Icon name="lock" size={16} /> Privacy by design</span>
          <button className={`key-top-button ${selectedKey ? "ready" : ""}`} onClick={() => setShowKeys(true)}><Icon name="key" size={17} /> {selectedKey ? selectedKey.label : "Add Gemini key"}</button>
        </div>
      </header>
      <main>
        <Progress current={step} />
        <div className={`content-grid ${step === 1 ? "with-privacy" : "single"}`}>
          {step === 1 && (
            <>
              <ResumeLibraryStep resumes={resumes} selectedId={selectedResumeId} onSelect={setSelectedResumeId} onAdd={(mode) => setResumeDialog({ mode })} onEdit={(resume) => setResumeDialog({ mode: "upload", resume })} onPreview={setPreviewResume} onDelete={deleteResume} onContinue={() => selectedResume && setStep(2)} />
              <PrivacyPanel hasKey={Boolean(selectedKey)} />
            </>
          )}
          {step === 2 && selectedResume && <JobStep resume={selectedResume} jobDescription={jobDescription} onJobDescriptionChange={setJobDescription} selectedKey={selectedKey} onManageKeys={() => setShowKeys(true)} onBack={() => setStep(1)} onAnalyze={() => void analyze()} loading={loading} error={error} />}
          {step === 3 && selectedResume && selectedKey && questionResponse && <TailorStep resume={selectedResume} selectedKey={selectedKey} response={questionResponse} answers={answers} onAnswer={(id, value) => setAnswers((current) => ({ ...current, [id]: value }))} output={output} onBack={() => { setStep(2); setError(""); }} onGenerate={() => void tailor()} onRestart={restart} loading={loading} error={error} />}
        </div>
      </main>
      <footer><span>Resumint never stores tailored output.</span><span>Built for factual, ATS-ready LaTeX.</span></footer>

      {resumeDialog && <ResumeDialog initial={resumeDialog.resume} initialMode={resumeDialog.mode} onSave={saveResume} onClose={() => setResumeDialog(null)} />}
      {previewResume && <PdfPreviewDialog resume={previewResume} onClose={() => setPreviewResume(null)} />}
      {showKeys && <KeyManager keys={keys} selectedId={selectedKeyId} onChange={updateKeys} onClose={() => setShowKeys(false)} />}
    </div>
  );
}

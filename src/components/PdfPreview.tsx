import { useRef, useState } from "react";
import { LatexPreviewError, renderLatexPreview } from "../lib/latexPreview";
import { Icon } from "./Icon";

interface PdfPreviewProps {
  latex: string;
  name: string;
}

type PreviewState = "idle" | "rendering" | "ready" | "error";

export function PdfPreview({ latex, name }: PdfPreviewProps) {
  const [state, setState] = useState<PreviewState>("idle");
  const [srcDoc, setSrcDoc] = useState("");
  const [error, setError] = useState("");
  const frame = useRef<HTMLIFrameElement>(null);

  async function renderPreview() {
    setState("rendering");
    setError("");
    setSrcDoc("");

    try {
      const result = await renderLatexPreview(latex, name);
      setSrcDoc(result.srcDoc);
      setState("ready");
    } catch (caught) {
      setError(caught instanceof LatexPreviewError ? caught.message : "The preview could not be rendered in this browser.");
      setState("error");
    }
  }

  function printPreview() {
    frame.current?.contentWindow?.focus();
    frame.current?.contentWindow?.print();
  }

  return (
    <section className="pdf-preview" aria-labelledby="pdf-preview-title">
      <div className="pdf-preview-header">
        <div>
          <p className="eyebrow">Local PDF preview</p>
          <h2 id="pdf-preview-title">Render the LaTeX in this browser</h2>
          <p>LaTeX.js creates a temporary on-device preview. Use your browser&rsquo;s print dialog to save it as a PDF; Resumint never uploads or stores either version.</p>
        </div>
        {state !== "ready" && (
          <button className="button secondary" disabled={state === "rendering"} onClick={() => void renderPreview()}>
            {state === "rendering" ? <><span className="spinner dark" /> Rendering preview</> : <><Icon name="laptop" /> Render preview</>}
          </button>
        )}
      </div>

      {state === "idle" && (
        <div className="pdf-placeholder">
          <Icon name="laptop" size={30} />
          <div><strong>No preview exists yet.</strong><p>The renderer loads only when requested and keeps the result in this page&rsquo;s memory.</p></div>
        </div>
      )}

      {state === "rendering" && (
        <div className="pdf-placeholder active" role="status">
          <span className="compiler-pulse" />
          <div><strong>Formatting your resume locally…</strong><p>Preparing a print-ready A4 preview without sending the LaTeX anywhere.</p></div>
        </div>
      )}

      {state === "error" && (
        <div className="pdf-error" role="alert">
          <div><strong>Preview rendering failed</strong><p>{error}</p><p>Your LaTeX is unchanged and can still be copied or downloaded.</p></div>
          <button className="button ghost" onClick={() => void renderPreview()}>Try again</button>
        </div>
      )}

      {state === "ready" && srcDoc && (
        <>
          <div className="pdf-toolbar">
            <span><Icon name="check" size={16} /> LaTeX.js preview ready</span>
            <div>
              <button className="text-button" onClick={printPreview}><Icon name="download" size={16} /> Print / Save PDF</button>
              <button className="text-button" onClick={() => void renderPreview()}><Icon name="spark" size={16} /> Re-render</button>
            </div>
          </div>
          <iframe
            ref={frame}
            className="pdf-frame"
            sandbox="allow-modals allow-same-origin"
            srcDoc={srcDoc}
            title={`Print preview of ${name}`}
          />
        </>
      )}
    </section>
  );
}

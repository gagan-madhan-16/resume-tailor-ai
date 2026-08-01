import type { BaseResume } from "../types";
import { Icon } from "./Icon";
import { PdfPreview } from "./PdfPreview";

interface PdfPreviewDialogProps {
  resume: BaseResume;
  onClose: () => void;
}

export function PdfPreviewDialog({ resume, onClose }: PdfPreviewDialogProps) {
  return (
    <div className="dialog-backdrop" role="presentation">
      <section className="dialog wide pdf-dialog" role="dialog" aria-modal="true" aria-labelledby="base-pdf-title">
        <div className="dialog-header sticky">
          <div><p className="eyebrow">Base resume preview</p><h2 id="base-pdf-title">{resume.name}</h2></div>
          <button className="icon-button" onClick={onClose} aria-label="Close PDF preview"><Icon name="x" /></button>
        </div>
        <div className="dialog-body">
          <PdfPreview latex={resume.latex} name={resume.name} />
        </div>
      </section>
    </div>
  );
}

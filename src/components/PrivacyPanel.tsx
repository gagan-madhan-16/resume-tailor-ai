import { Icon } from "./Icon";

export function PrivacyPanel({ hasKey }: { hasKey: boolean }) {
  return (
    <aside className="privacy-panel">
      <div>
        <p className="eyebrow">Private by default</p>
        <h2>Your resume stays yours</h2>
      </div>
      <div className="privacy-list">
        <div className="privacy-item">
          <span className="privacy-icon"><Icon name="laptop" size={24} /></span>
          <div><strong>Stored locally</strong><p>Only base-resume LaTeX stays on this device.</p></div>
        </div>
        <div className="privacy-item">
          <span className="privacy-icon"><Icon name="shield" size={24} /></span>
          <div><strong>Never retained</strong><p>Tailored output exists only in this open page.</p></div>
        </div>
        <div className="privacy-item">
          <span className="privacy-icon"><Icon name="key" size={24} /></span>
          <div><strong>Your Gemini key</strong><p>{hasKey ? "A session key is ready." : "Required only when you choose to tailor."}</p></div>
        </div>
      </div>
      <p className="privacy-note">
        AI requests are stateless. The server disables Gemini interaction storage and does not log request bodies.
      </p>
    </aside>
  );
}

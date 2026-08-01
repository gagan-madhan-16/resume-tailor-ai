import { useState } from "react";
import type { GeminiKey } from "../types";
import { createId } from "../lib/id";
import { maskKey } from "../lib/storage";
import { Icon } from "./Icon";

interface KeyManagerProps {
  keys: GeminiKey[];
  selectedId: string;
  onChange: (keys: GeminiKey[], selectedId: string) => void;
  onClose: () => void;
}

export function KeyManager({ keys, selectedId, onChange, onClose }: KeyManagerProps) {
  const [label, setLabel] = useState("");
  const [value, setValue] = useState("");
  const [error, setError] = useState("");

  function addKey(event: React.FormEvent) {
    event.preventDefault();
    const cleanValue = value.trim();
    if (cleanValue.length < 20) {
      setError("Enter a complete Gemini API key.");
      return;
    }
    const key: GeminiKey = {
      id: createId(),
      label: label.trim() || `Gemini key ${keys.length + 1}`,
      value: cleanValue,
    };
    onChange([...keys, key], key.id);
    setLabel("");
    setValue("");
    setError("");
  }

  function removeKey(id: string) {
    const next = keys.filter((key) => key.id !== id);
    onChange(next, selectedId === id ? (next[0]?.id ?? "") : selectedId);
  }

  return (
    <div className="dialog-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="dialog key-dialog" role="dialog" aria-modal="true" aria-labelledby="key-title">
        <div className="dialog-header">
          <div><p className="eyebrow">Session only</p><h2 id="key-title">Gemini API keys</h2></div>
          <button className="icon-button" onClick={onClose} aria-label="Close key manager"><Icon name="x" /></button>
        </div>
        <p className="dialog-intro">
          Add multiple keys and choose one for each request. Keys use session storage, disappear when the browser session ends, and are never written to the server.
        </p>

        {keys.length > 0 && (
          <div className="key-list" aria-label="Saved session keys">
            {keys.map((key) => (
              <label className={`key-row ${selectedId === key.id ? "selected" : ""}`} key={key.id}>
                <input
                  type="radio"
                  name="gemini-key"
                  checked={selectedId === key.id}
                  onChange={() => onChange(keys, key.id)}
                />
                <span><strong>{key.label}</strong><small>{maskKey(key.value)}</small></span>
                <button type="button" className="icon-button danger" onClick={(event) => { event.preventDefault(); removeKey(key.id); }} aria-label={`Remove ${key.label}`}>
                  <Icon name="trash" size={18} />
                </button>
              </label>
            ))}
          </div>
        )}

        <form onSubmit={addKey} className="key-form">
          <label>Key label<input value={label} onChange={(event) => setLabel(event.target.value)} placeholder="Personal free-tier key" /></label>
          <label>Gemini API key<input value={value} onChange={(event) => setValue(event.target.value)} type="password" autoComplete="off" placeholder="Paste key" /></label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="button secondary" type="submit"><Icon name="plus" /> Add session key</button>
        </form>
        <div className="notice compact"><Icon name="lock" /><p>For new keys, use a Gemini authorization key restricted to the Gemini API.</p></div>
      </section>
    </div>
  );
}

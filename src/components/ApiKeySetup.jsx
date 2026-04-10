import { useState } from 'react';

function ApiKeySetup({ currentKey, onSave, onClose, onDemo, canClose }) {
  const [keyInput, setKeyInput] = useState(currentKey || '');
  const [visible, setVisible] = useState(false);

  const handleSave = () => {
    const trimmed = keyInput.trim();
    if (!trimmed) return;
    onSave(trimmed);
  };

  return (
    <div className="modal-overlay">
      <div className="modal-box">
        <div className="modal-header">
          <h2>Get Started</h2>
          {canClose && <button className="modal-close" onClick={onClose}>&times;</button>}
        </div>

        <div className="modal-section">
          <h3 className="modal-section-title">Option 1 — Claude API Key</h3>
          <p className="modal-desc">Real AI-powered optimization. Key stored only in your browser.</p>
          <div className="key-input-row">
            <input
              type={visible ? 'text' : 'password'}
              className="text-input"
              placeholder="sk-ant-..."
              value={keyInput}
              onChange={(e) => setKeyInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSave()}
            />
            <button className="btn-ghost btn-small" onClick={() => setVisible((v) => !v)}>
              {visible ? 'Hide' : 'Show'}
            </button>
          </div>
          <div className="modal-actions">
            <button className="btn-primary" onClick={handleSave} disabled={!keyInput.trim()}>
              Save &amp; Connect
            </button>
          </div>
        </div>

        <div className="modal-divider"><span>or</span></div>

        <div className="modal-section">
          <h3 className="modal-section-title">Option 2 — Demo Mode</h3>
          <p className="modal-desc">No API key needed. Smart rule-based optimization — perfect for demos.</p>
          <button className="btn-outline btn-full" onClick={onDemo}>Try Demo Mode</button>
        </div>
      </div>
    </div>
  );
}

export default ApiKeySetup;

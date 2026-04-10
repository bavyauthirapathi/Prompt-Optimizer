const EXAMPLES = [
  'Write an email',
  'Summarize this document for me',
  'Fix my code',
  'Explain machine learning',
  'Help me with workspace booking issue at GoFloaters',
];

function PromptInput({ prompt, onChange, onSubmit, loading, isReady, demoMode }) {
  const canSubmit = prompt.trim().length > 3 && isReady && !loading;

  return (
    <section className="input-section">
      <div className="section-heading">
        <h2>Your Prompt</h2>
        <span className="char-count">{prompt.length} chars</span>
      </div>

      <textarea
        className="prompt-textarea"
        placeholder="Paste your rough or weak prompt here...&#10;&#10;Example: &quot;write an email&quot; or &quot;explain AI&quot;"
        value={prompt}
        onChange={(e) => onChange(e.target.value)}
        rows={5}
        disabled={loading}
      />

      <div className="example-chips">
        <span className="chips-label">Try:</span>
        {EXAMPLES.map((ex) => (
          <button key={ex} className="chip" onClick={() => onChange(ex)} disabled={loading}>
            {ex}
          </button>
        ))}
      </div>

      {!isReady && (
        <p className="hint-text">Choose "Connect API" or "Try Demo Mode" above to get started.</p>
      )}

      <div className="input-actions">
        <button className="btn-primary btn-large" onClick={onSubmit} disabled={!canSubmit}>
          {loading ? 'Optimizing...' : demoMode ? '⚡ Optimize (Demo)' : '⚡ Optimize Prompt'}
        </button>
      </div>
    </section>
  );
}

export default PromptInput;

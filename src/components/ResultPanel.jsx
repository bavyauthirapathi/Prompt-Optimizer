function ScoreBar({ label, score, color }) {
  return (
    <div className="score-row">
      <span className="score-label">{label}</span>
      <div className="score-bar-track">
        <div className="score-bar-fill" style={{ width: `${score}%`, background: color }} />
      </div>
      <span className="score-number" style={{ color }}>{score}</span>
    </div>
  );
}

function ResultPanel({ result, demoMode, onCopy, copied }) {
  return (
    <section className="result-section">
      <div className="result-heading-row">
        <h2 className="result-heading">Optimized Prompt</h2>
        {demoMode && <span className="demo-result-badge">Demo</span>}
      </div>

      <div className="result-grid">

        {/* Score card */}
        <div className="result-card">
          <h3 className="card-label">Quality Score</h3>
          <ScoreBar label="Before" score={result.score_before} color="#EF4444" />
          <ScoreBar label="After" score={result.score_after} color="#00B5A4" />
          <p className="score-improvement">
            +{result.score_after - result.score_before} points improvement
          </p>
        </div>

        {/* Issues */}
        <div className="result-card">
          <h3 className="card-label">Issues Found</h3>
          <ul className="tag-list">
            {(result.issues || []).map((issue, i) => (
              <li key={i} className="tag-issue">{issue}</li>
            ))}
          </ul>
        </div>

        {/* Fixes applied */}
        <div className="result-card">
          <h3 className="card-label">Improvements Made</h3>
          <ul className="tag-list">
            {(result.fixes || []).map((fix, i) => (
              <li key={i} className="tag-fix">{fix}</li>
            ))}
          </ul>
        </div>

        {/* Pro tip */}
        <div className="result-card tip-card">
          <h3 className="card-label">Pro Tip</h3>
          <p className="tip-text">💡 {result.tip}</p>
        </div>

        {/* Before / After */}
        <div className="result-card result-card-wide">
          <h3 className="card-label">Before vs After</h3>
          <div className="compare-grid">
            <div className="compare-box compare-before">
              <span className="compare-label">Original</span>
              <p className="compare-text">{result.original}</p>
            </div>
            <div className="compare-arrow">→</div>
            <div className="compare-box compare-after">
              <span className="compare-label">Optimized</span>
              <p className="compare-text">{result.optimized}</p>
            </div>
          </div>
          <div className="copy-row">
            <button className="btn-primary" onClick={onCopy}>
              {copied ? '✓ Copied!' : 'Copy Optimized Prompt'}
            </button>
          </div>
        </div>

      </div>
    </section>
  );
}

export default ResultPanel;

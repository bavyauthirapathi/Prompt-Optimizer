import { useState, useEffect } from 'react';
import PromptInput from './components/PromptInput';
import ResultPanel from './components/ResultPanel';
import ApiKeySetup from './components/ApiKeySetup';

const STORAGE_KEY = 'gofloaters_claude_api_key';

// ── Demo Mode: rule-based prompt optimizer ───────────────────────────────────
function optimizePromptDemo(raw) {
  const t = raw.trim();
  const words = t.split(/\s+/).length;

  const issues = [];
  const fixes = [];

  if (words < 8) issues.push('Too short — lacks context');
  if (!/please|kindly|could you|can you|help|write|create|generate|explain|summarize|list|give/i.test(t))
    issues.push('Missing clear instruction verb (write, create, explain, list...)');
  if (!/\b(for|to|as a|in the context of|about)\b/i.test(t))
    issues.push('No target audience or purpose defined');
  if (!/format|bullet|paragraph|table|step|list|short|long|detailed/i.test(t))
    issues.push('No output format specified');
  if (t === t.toUpperCase() && words > 2) issues.push('Avoid writing in ALL CAPS');

  // Build optimized version
  let optimized = t;

  // Capitalize first letter
  optimized = optimized.charAt(0).toUpperCase() + optimized.slice(1);

  // Add role context if missing
  if (!/you are|act as|as a|role/i.test(optimized)) {
    optimized = `You are a helpful AI assistant. ${optimized}`;
    fixes.push('Added role context to frame the AI\'s perspective');
  }

  // Add format instruction if missing
  if (!/format|bullet|list|step|paragraph|table/i.test(optimized)) {
    optimized += ' Provide the response in clear bullet points.';
    fixes.push('Added output format instruction (bullet points)');
  }

  // Add specificity nudge if very short
  if (words < 8) {
    optimized += ' Be specific, concise, and practical.';
    fixes.push('Added specificity instruction for better output quality');
  }

  // Add GoFloaters context if workspace-related
  if (/workspace|space|office|cowork|meeting|book|member/i.test(optimized)) {
    optimized = optimized.replace(
      'You are a helpful AI assistant.',
      'You are an expert in workspace management and coworking solutions for GoFloaters.'
    );
    fixes.push('Applied GoFloaters domain context for workspace-related prompts');
  }

  if (fixes.length === 0) fixes.push('Prompt structure looks good — minor clarity improvements applied');

  const scoreRaw = Math.max(30, 100 - issues.length * 18);
  const scoreOptimized = Math.min(98, scoreRaw + fixes.length * 15);

  return {
    original: raw.trim(),
    optimized,
    issues: issues.length > 0 ? issues : ['Prompt is reasonably well formed'],
    fixes,
    score_before: scoreRaw,
    score_after: scoreOptimized,
    tip: getTip(raw),
  };
}

function getTip(text) {
  if (/email|mail|write/i.test(text)) return 'For writing tasks: specify tone (formal/casual), length, and recipient.';
  if (/summar|summ/i.test(text)) return 'For summaries: mention desired length and key points to focus on.';
  if (/code|function|script|program/i.test(text)) return 'For code: mention language, expected input/output, and edge cases.';
  if (/explain|what is|how does/i.test(text)) return 'For explanations: specify your knowledge level (beginner/expert) for better depth.';
  return 'Pro tip: Always include Role + Task + Format + Constraints for best results.';
}
// ─────────────────────────────────────────────────────────────────────────────

function App() {
  const [apiKey, setApiKey] = useState('');
  const [demoMode, setDemoMode] = useState(false);
  const [showSetup, setShowSetup] = useState(false);
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) setApiKey(stored);
  }, []);

  const handleSaveApiKey = (key) => {
    localStorage.setItem(STORAGE_KEY, key);
    setApiKey(key);
    setDemoMode(false);
    setShowSetup(false);
  };

  const handleEnableDemo = () => {
    setDemoMode(true);
    setShowSetup(false);
  };

  const handleOptimize = async () => {
    if (!prompt.trim()) return;

    setLoading(true);
    setError(null);
    setResult(null);
    setCopied(false);

    if (demoMode || !apiKey) {
      await new Promise((r) => setTimeout(r, 800));
      setResult(optimizePromptDemo(prompt));
      setLoading(false);
      return;
    }

    const systemPrompt = `You are an expert prompt engineer. Analyze the user's raw prompt and return a JSON object with exactly these fields:
- "original": the original prompt as-is
- "optimized": a significantly improved version of the prompt using best practices (role, task, format, constraints)
- "issues": array of 2-4 strings describing what was weak or missing in the original
- "fixes": array of 2-4 strings describing specific improvements made
- "score_before": integer 0-100 rating the original prompt quality
- "score_after": integer 0-100 rating the optimized prompt quality (always higher)
- "tip": one actionable pro tip string for this type of prompt

Return ONLY valid JSON. No markdown, no explanation.`;

    try {
      const response = await fetch('/api/anthropic/v1/messages', {
        method: 'POST',
        headers: {
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
          'content-type': 'application/json',
        },
        body: JSON.stringify({
          model: 'claude-sonnet-4-6',
          max_tokens: 1024,
          system: systemPrompt,
          messages: [{ role: 'user', content: `Optimize this prompt:\n\n${prompt}` }],
        }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData?.error?.message || `API error: ${response.status}`);
      }

      const data = await response.json();
      const rawText = data.content?.[0]?.text;
      if (!rawText) throw new Error('Empty response from Claude.');
      setResult(JSON.parse(rawText));
    } catch (err) {
      setError(err instanceof SyntaxError ? 'Invalid response format. Try again.' : err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (result?.optimized) {
      navigator.clipboard.writeText(result.optimized);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const isReady = demoMode || !!apiKey;

  return (
    <div className="app-wrapper">
      <header className="app-header">
        <div className="header-inner">
          <div className="header-brand">
            <span className="brand-logo">GF</span>
            <span className="brand-name">GoFloaters</span>
          </div>
          <div className="header-title">Prompt Optimizer</div>
          <div className="header-actions">
            {demoMode && <span className="demo-badge">Demo</span>}
            <button className="btn-ghost" onClick={() => setShowSetup(true)}>
              {apiKey ? 'API Settings' : 'Connect API'}
            </button>
          </div>
        </div>
      </header>

      <main className="app-main">
        {showSetup && (
          <ApiKeySetup
            currentKey={apiKey}
            onSave={handleSaveApiKey}
            onClose={() => setShowSetup(false)}
            onDemo={handleEnableDemo}
            canClose={!!(apiKey || demoMode)}
          />
        )}

        {!isReady && !showSetup && (
          <div className="mode-banner">
            <div className="mode-banner-icon">✨</div>
            <p>Turn weak prompts into powerful ones instantly</p>
            <div className="mode-banner-actions">
              <button className="btn-primary" onClick={() => setShowSetup(true)}>Connect Claude API</button>
              <button className="btn-outline" onClick={handleEnableDemo}>Try Demo Mode</button>
            </div>
          </div>
        )}

        <PromptInput
          prompt={prompt}
          onChange={setPrompt}
          onSubmit={handleOptimize}
          loading={loading}
          isReady={isReady}
          demoMode={demoMode}
        />

        {loading && (
          <div className="loading-state">
            <div className="spinner" />
            <p>{demoMode ? 'Analyzing your prompt...' : 'Optimizing with Claude AI...'}</p>
          </div>
        )}

        {error && (
          <div className="error-state"><strong>Error:</strong> {error}</div>
        )}

        {result && !loading && (
          <ResultPanel result={result} demoMode={demoMode} onCopy={handleCopy} copied={copied} />
        )}
      </main>

      <footer className="app-footer">
        <p>{demoMode ? 'Demo Mode — connect Claude API for AI-powered optimization' : 'Powered by Claude Sonnet — GoFloaters Internal Tool'}</p>
      </footer>
    </div>
  );
}

export default App;

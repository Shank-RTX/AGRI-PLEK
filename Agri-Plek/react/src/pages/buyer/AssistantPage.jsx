import React, { useMemo, useState } from 'react';
import RecommendationCard from '../../components/RecommendationCard.jsx';
import { problemInsights, problemResults } from '../../marketplace.js';
import { ASSISTANT_SUGGESTIONS, SA_LANGUAGES, normalizeLanguage } from '../../phase8.js';

export default function AssistantPage({
  active, liveProducts, cardProps, productStats, prefs, setPrefs,
  pushToast, onOpenFinder, assistantLog, setAssistantLog, trackReferral, onEvent
}) {
  const [query, setQuery] = useState('');
  const [asked, setAsked] = useState('');
  const [language, setLanguage] = useState(normalizeLanguage(prefs?.language));
  const suggestions = ASSISTANT_SUGGESTIONS;

  const matches = useMemo(
    () => asked ? problemResults(liveProducts, { query: asked, topic: 'all', stats: productStats }).slice(0, 5) : [],
    [asked, liveProducts, productStats]
  );
  const insights = useMemo(() => asked ? problemInsights(asked) : [], [asked]);

  function record(clean) {
    const found = problemResults(liveProducts, { query: clean, topic: 'all', stats: productStats }).slice(0, 5).length;
    onEvent?.('assistant.answered', { matches: found, language });
  }

  function submit(e) {
    e.preventDefault();
    const clean = query.trim();
    if (!clean) return;
    setAsked(clean);
    setAssistantLog?.((prev) => [{ q: clean, language, at: new Date().toISOString() }, ...prev].slice(0, 50));
    record(clean);
    setQuery('');
  }

  function ask(text) {
    setQuery(text);
    setAsked(text);
    setAssistantLog?.((prev) => [{ q: text, language, at: new Date().toISOString() }, ...prev].slice(0, 50));
    record(text);
  }

  function openMatch(product) {
    trackReferral?.(product.id, 'assistant', 'assistant');
    cardProps?.onOpen?.(product.id);
  }

  return (
    <section className={'view assistant-page' + (active ? ' active' : '')}>
      <div className="view-head">
        <h1>AI Tool Assistant</h1>
        <p>Describe your farm problem in everyday language. The assistant uses the same on-device matcher as the problem desk, so it never invents a tool.</p>
      </div>

      <div className="tool-note">
        This assistant is a local, rule-based discovery helper. It reads crops, livestock, symptoms and constraints from the listing catalogue. It does not send your words to a cloud model and it never presents sponsored tools as organic answers.
      </div>

      <div className="assistant-shell panel">
        <div className="assistant-toolbar">
          <div>
            <strong>Reply language</strong>
            <small>The assistant will answer in the language you choose where labels are available.</small>
          </div>
          <select value={language} onChange={(e) => { setLanguage(e.target.value); setPrefs?.((p) => ({ ...p, language: e.target.value })); }} aria-label="Assistant language">
            {SA_LANGUAGES.map((lang) => <option key={lang.code} value={lang.code}>{lang.label}</option>)}
          </select>
        </div>

        <form className="assistant-form" onSubmit={submit}>
          <label htmlFor="assistant-query">What do you need help with?</label>
          <textarea
            id="assistant-query" value={query} onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g. I need a cheap offline way to track maize pests, or Which tools help with cattle records?"
          />
          <div className="assistant-actions">
            <small>Try Afrikaans, isiZulu or Sesotho farm words — they are matched against the catalogue too.</small>
            <button type="submit" className="btn-primary">Ask the assistant</button>
          </div>
        </form>

        <div className="assistant-suggestions">
          <span>Try a question:</span>
          {suggestions.map((text) => <button type="button" key={text} className="chip small" onClick={() => ask(text)}>{text}</button>)}
        </div>
      </div>

      {asked && (
        <div className="assistant-answer">
          <div className="assistant-bubble">
            <span className="kicker">Assistant reading</span>
            <h2>{matches.length ? 'I found ' + matches.length + ' tools that may fit' : 'I could not find a direct fit'}</h2>
            <p>You said: “{asked}”.</p>
            {insights.length > 0 && <div className="match-reasons">{insights.map((i) => <em key={i}>{i}</em>)}</div>}
            <p className="muted">
              {matches.length
                ? 'These are ranked by the words you used, the crops and livestock in each listing, offline needs and budget signals. Sponsored tools are labelled separately and do not displace organic answers.'
                : 'Try naming the crop, animal or symptom. You can also open the problem desk for a wider search.'}
            </p>
            <div className="action-row">
              <button className="btn-small btn-primary" type="button" onClick={() => onOpenFinder?.(asked)}>Open the Tool Finder</button>
              <button className="btn-small btn-ghost" type="button" onClick={() => { setAsked(''); setQuery(''); }}>Ask another question</button>
            </div>
          </div>

          <div className="match-list">
            {matches.map((match, index) => (
              <div key={match.product.id} className="assistant-match">
                <RecommendationCard match={match} rank={index + 1} {...cardProps} />
                <button className="link-btn" type="button" onClick={() => openMatch(match.product)}>Open {match.product.name} →</button>
              </div>
            ))}
          </div>
        </div>
      )}

      {assistantLog?.length > 0 && (
        <section className="panel console-panel" style={{ marginTop: 18 }}>
          <div className="panel-head"><div><h2>Recent questions</h2><p>Only stored on this device</p></div><button className="mini-btn" onClick={() => setAssistantLog?.([])}>Clear</button></div>
          <div className="rank-list">
            {assistantLog.slice(0, 6).map((entry, i) => (
              <div className="rank-row" key={entry.at + i}>
                <div className="rank-info"><strong>{entry.q}</strong><small>{entry.language || 'en'} · {new Date(entry.at).toLocaleString()}</small></div>
                <button className="mini-btn" onClick={() => ask(entry.q)}>Ask again</button>
              </div>
            ))}
          </div>
        </section>
      )}
    </section>
  );
}

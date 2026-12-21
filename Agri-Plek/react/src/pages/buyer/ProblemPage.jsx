import React, { useEffect, useMemo, useState } from 'react';
import RecommendationCard from '../../components/RecommendationCard.jsx';
import { PROBLEM_TOPICS, problemInsights, problemResults } from '../../marketplace.js';

const EXAMPLES = [
  'My maize leaves are turning yellow',
  'I keep losing water from the irrigation line',
  'I need a buyer for my harvest',
  'Cattle records and breeding dates',
  'Frost is damaging my seedlings',
  'Spare parts for an old tractor'
];

export default function ProblemPage({
  active, liveProducts, cardProps, productStats, initialQuery, onOpenFinder
}) {
  const [query, setQuery] = useState(initialQuery?.query || '');
  const [topic, setTopic] = useState(initialQuery?.topic || 'all');
  const [searched, setSearched] = useState(!!(initialQuery?.query || initialQuery?.topic));

  useEffect(() => {
    if (!initialQuery) return;
    setQuery(initialQuery.query || '');
    setTopic(initialQuery.topic || 'all');
    setSearched(!!(initialQuery.query || initialQuery.topic));
  }, [initialQuery?.ts]);

  const results = useMemo(
    () => problemResults(liveProducts, { query, topic, stats: productStats }),
    [liveProducts, query, topic, productStats]
  );
  const signals = useMemo(() => problemInsights(query), [query]);
  const trimmed = String(query || '').trim();

  function submit(e) {
    e.preventDefault();
    setSearched(true);
  }

  function chooseExample(value) {
    setQuery(value);
    setTopic('all');
    setSearched(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function chooseTopic(id) {
    setTopic((current) => current === id ? 'all' : id);
    setSearched(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  const activeTopic = PROBLEM_TOPICS.find((entry) => entry.id === topic);
  const showResults = searched && (String(query).trim() || topic !== 'all');

  return (
    <section className={'view problem-page' + (active ? ' active' : '')}>
      <div className="view-head">
        <h1>Start with the problem</h1>
        <p>Describe what is happening on the farm · find tools that actually address it</p>
      </div>

      <div className="problem-hero panel">
        <form className="problem-form" onSubmit={submit} role="search">
          <label htmlFor="problem-query">What is happening on your farm?</label>
          <textarea
            id="problem-query" value={query} onChange={(e) => setQuery(e.target.value)}
            placeholder="For example: my maize leaves are turning yellow after the rain, or I keep losing water from the pump."
          />
          <div className="problem-form-foot">
            <small>Plain words are fine. Matching happens on this device against crops, livestock, problem tags, categories and descriptions.</small>
            <button type="submit" className="btn-primary">Find matching tools</button>
          </div>
          {signals.length > 0 && (
            <div className="problem-reading" aria-live="polite">
              <span>Reading this as</span>
              {signals.map((signal) => <em key={signal}>{signal}</em>)}
            </div>
          )}
        </form>
        <div className="problem-examples">
          <span>Try:</span>
          {EXAMPLES.map((example) => (
            <button key={example} className="chip small" onClick={() => chooseExample(example)}>{example}</button>
          ))}
        </div>
      </div>

      <div className="section-head">
        <div><h2>Or start with a problem area</h2><p>Eleven practical groups drawn from the listings</p></div>
        <button className="link-btn" onClick={() => onOpenFinder(query || '')}>Open the Tool Finder →</button>
      </div>
      <div className="problem-topics">
        {PROBLEM_TOPICS.map((entry) => (
          <button key={entry.id} className={'problem-topic' + (topic === entry.id ? ' active' : '')} onClick={() => chooseTopic(entry.id)}>
            <span>{entry.emoji}</span>
            <strong>{entry.label}</strong>
            <small>{entry.blurb}</small>
          </button>
        ))}
      </div>

      {searched && !trimmed && topic === 'all' && (
        <div className="problem-note panel">
          <strong>Describe the problem first</strong>
          <p>Write a sentence such as “yellow maize leaves after the rain” or choose one of the problem areas below. You do not need to know a product name.</p>
        </div>
      )}

      {showResults && (
        <>
          <div className="section-head">
            <div>
              <h2>{results.length ? results.length + ' tools for this problem' : 'No direct matches yet'}</h2>
              <p>
                {query ? 'Search: “' + query + '”' : 'Problem area: ' + (activeTopic?.label || '')}
                {topic !== 'all' && query ? ' · ' + (activeTopic?.label || '') : ''}
              </p>
            </div>
            <button className="btn-ghost btn-small" onClick={() => onOpenFinder(query || activeTopic?.label || '')}>Use the Tool Finder</button>
          </div>

          {results.length ? (
            <div className="match-list">
              {results.slice(0, 8).map((match, index) => (
                <RecommendationCard key={match.product.id} match={match} rank={index + 1} {...cardProps} />
              ))}
            </div>
          ) : (
            <div className="empty-directory panel">
              <strong>Nothing in the directory matches that wording.</strong>
              <p>Try a shorter phrase such as “yellow leaves”, “water leak” or “cattle records”. You can also start from one of these problem areas.</p>
              <div className="problem-suggest">
                {PROBLEM_TOPICS.slice(0, 6).map((entry) => (
                  <button key={entry.id} className="chip small" onClick={() => chooseTopic(entry.id)}>{entry.emoji} {entry.label}</button>
                ))}
              </div>
              <button className="btn-primary btn-small" onClick={() => onOpenFinder(query || '')}>Open the Tool Finder</button>
            </div>
          )}
        </>
      )}

      {!showResults && (
        <div className="problem-note panel">
          <strong>Why problems first?</strong>
          <p>Most farmers know the problem, not the product name. This desk searches the same tags, crop lists and descriptions that power the Explore filters — then shows why each tool matched.</p>
        </div>
      )}
    </section>
  );
}

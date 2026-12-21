import React, { useEffect, useMemo, useState } from 'react';
import RecommendationCard from '../../components/RecommendationCard.jsx';
import {
  BUDGET_OPTIONS, CONNECTIVITY_OPTIONS, FARM_TYPES, LIVESTOCK_OPTIONS,
  PROBLEM_TOPICS, cropChoices, recommendTools, uniqueSorted
} from '../../marketplace.js';

const STEPS = ['Type', 'Crops', 'Problem', 'Internet', 'Language', 'Budget'];

function baseCriteria(seed = {}) {
  return {
    farmType: seed.farmType || '',
    crops: seed.crops || [],
    livestock: seed.livestock || [],
    problems: seed.problems || [],
    problemText: seed.problemText || '',
    connectivity: seed.connectivity || 'any',
    language: seed.language || 'any',
    budget: seed.budget || 'any',
    region: seed.region || 'any',
    device: seed.device || 'any',
    interests: seed.interests || []
  };
}

export default function FinderPage({
  active, liveProducts, cardProps, productStats, preset, profileCriteria, accountName
}) {
  const [criteria, setCriteria] = useState(() => baseCriteria(profileCriteria || {}));
  const [step, setStep] = useState(0);
  const [showResults, setShowResults] = useState(false);

  const crops = useMemo(() => cropChoices(liveProducts), [liveProducts]);
  const languages = useMemo(() => uniqueSorted(liveProducts.flatMap((p) => p.languages || [])), [liveProducts]);

  useEffect(() => {
    if (!preset?.ts) return;
    setCriteria((prev) => ({ ...prev, problemText: preset.query || prev.problemText, problems: preset.problems || prev.problems }));
    setStep(preset.query ? 2 : 0);
    setShowResults(false);
  }, [preset?.ts]);

  const results = useMemo(
    () => recommendTools(liveProducts, criteria, { limit: 8, stats: productStats }),
    [liveProducts, criteria, productStats]
  );

  function patch(change) {
    setCriteria((prev) => ({ ...prev, ...change }));
  }

  function toggleList(key, value) {
    setCriteria((prev) => {
      const list = prev[key] || [];
      return { ...prev, [key]: list.includes(value) ? list.filter((item) => item !== value) : [...list, value] };
    });
  }

  function applyProfile() {
    if (!profileCriteria) return;
    setCriteria((prev) => ({ ...baseCriteria(profileCriteria), problemText: prev.problemText, problems: prev.problems }));
    setStep(2);
    setShowResults(false);
  }

  function reset() {
    setCriteria(baseCriteria(profileCriteria || {}));
    setStep(0);
    setShowResults(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function finish() {
    setShowResults(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  const summary = [];
  if (criteria.farmType) summary.push(criteria.farmType);
  if (criteria.crops.length) summary.push(criteria.crops.join(', '));
  if (criteria.livestock.length) summary.push(criteria.livestock.join(', ').toLowerCase());
  if (criteria.problems.length) summary.push(criteria.problems.map((id) => PROBLEM_TOPICS.find((t) => t.id === id)?.label).filter(Boolean).join(', '));
  if (criteria.problemText) summary.push('“' + criteria.problemText + '”');
  if (criteria.connectivity !== 'any') summary.push(CONNECTIVITY_OPTIONS.find(([id]) => id === criteria.connectivity)?.[1] || '');
  if (criteria.language !== 'any') summary.push(criteria.language);
  if (criteria.budget !== 'any') summary.push(BUDGET_OPTIONS.find(([id]) => id === criteria.budget)?.[1] || '');

  return (
    <section className={'view finder-page' + (active ? ' active' : '')}>
      <div className="view-head">
        <h1>The Agricultural Tool Finder</h1>
        <p>Six questions · a shortlist built from real listing metadata</p>
      </div>

      <div className="finder-shell panel">
        <div className="finder-intro">
          <div>
            <span className="kicker">Guided match</span>
            <p>Answer what you farm, what you need to solve and how you work. The finder only recommends tools whose directory records fit your answers.</p>
          </div>
          {profileCriteria && accountName && (
            <button className="btn-ghost btn-small" onClick={applyProfile}>Use {accountName}’s farm profile</button>
          )}
        </div>

        <div className="stepper" aria-label="Tool Finder progress">
          {STEPS.map((label, index) => (
            <span key={label} className={showResults ? 'done' : index === step ? 'active' : index < step ? 'done' : ''}>{index + 1}. {label}</span>
          ))}
        </div>

        {!showResults && (
          <div className="finder-step">
            {step === 0 && (
              <>
                <h2>What kind of farming do you do?</h2>
                <p className="finder-hint">Choose the closest type, or continue without a preference.</p>
                <div className="finder-choices type-grid">
                  <button className={'finder-choice' + (!criteria.farmType ? ' active' : '')} onClick={() => patch({ farmType: '' })}>
                    <strong>No preference</strong><small>Show tools for any farm type</small>
                  </button>
                  {FARM_TYPES.map((type) => (
                    <button key={type} className={'finder-choice' + (criteria.farmType === type ? ' active' : '')} onClick={() => patch({ farmType: type })}>
                      <strong>{type}</strong><small>Tools listed for {type.toLowerCase()}</small>
                    </button>
                  ))}
                </div>
              </>
            )}

            {step === 1 && (
              <>
                <h2>What do you grow or keep?</h2>
                <p className="finder-hint">Pick any crops and livestock that apply. Skip if you want the widest shortlist.</p>
                <h3 className="finder-group">Crops</h3>
                <div className="finder-chips">
                  {crops.map((crop) => (
                    <button key={crop} className={'chip small' + (criteria.crops.includes(crop) ? ' active' : '')} onClick={() => toggleList('crops', crop)}>{crop}</button>
                  ))}
                </div>
                <h3 className="finder-group">Livestock</h3>
                <div className="finder-chips">
                  {LIVESTOCK_OPTIONS.map((animal) => (
                    <button key={animal} className={'chip small' + (criteria.livestock.includes(animal) ? ' active' : '')} onClick={() => toggleList('livestock', animal)}>{animal}</button>
                  ))}
                </div>
              </>
            )}

            {step === 2 && (
              <>
                <h2>What needs solving?</h2>
                <p className="finder-hint">Choose problem areas and add your own words if the list does not cover it.</p>
                <div className="finder-chips">
                  {PROBLEM_TOPICS.map((topic) => (
                    <button key={topic.id} className={'chip small' + (criteria.problems.includes(topic.id) ? ' active' : '')} onClick={() => toggleList('problems', topic.id)}>
                      {topic.emoji} {topic.label}
                    </button>
                  ))}
                </div>
                <label className="finder-textarea">In your own words
                  <textarea value={criteria.problemText} onChange={(e) => patch({ problemText: e.target.value })} placeholder="My maize leaves are turning yellow after the rain…" />
                </label>
              </>
            )}

            {step === 3 && (
              <>
                <h2>How reliable is your internet?</h2>
                <p className="finder-hint">This changes how strongly offline capability is weighted.</p>
                <div className="finder-choices">
                  {CONNECTIVITY_OPTIONS.map(([id, label, blurb]) => (
                    <button key={id} className={'finder-choice' + (criteria.connectivity === id ? ' active' : '')} onClick={() => patch({ connectivity: id })}>
                      <strong>{label}</strong><small>{blurb}</small>
                    </button>
                  ))}
                </div>
              </>
            )}

            {step === 4 && (
              <>
                <h2>Which language do you work in?</h2>
                <p className="finder-hint">Only tools that list the chosen language will appear.</p>
                <div className="finder-chips">
                  <button className={'chip small' + (criteria.language === 'any' ? ' active' : '')} onClick={() => patch({ language: 'any' })}>No preference</button>
                  {languages.map((language) => (
                    <button key={language} className={'chip small' + (criteria.language === language ? ' active' : '')} onClick={() => patch({ language })}>{language}</button>
                  ))}
                </div>
              </>
            )}

            {step === 5 && (
              <>
                <h2>What is your budget?</h2>
                <p className="finder-hint">Free plans and freemium tiers count as free to use.</p>
                <div className="finder-choices">
                  {BUDGET_OPTIONS.map(([id, label]) => (
                    <button key={id} className={'finder-choice' + (criteria.budget === id ? ' active' : '')} onClick={() => patch({ budget: id })}>
                      <strong>{label}</strong>
                      <small>{id === 'free' ? 'Free or free-plan tools only' : id === 'under50' ? 'From-prices below $50, including free tiers' : id === 'under250' ? 'From-prices up to $250' : 'No price limit'}</small>
                    </button>
                  ))}
                </div>
              </>
            )}

            <div className="finder-actions">
              <button className="btn-ghost" onClick={() => setStep((value) => Math.max(0, value - 1))} disabled={step === 0}>Back</button>
              {step < STEPS.length - 1
                ? <button className="btn-primary" onClick={() => setStep((value) => Math.min(STEPS.length - 1, value + 1))}>Next question</button>
                : <button className="btn-primary" onClick={finish}>Show my shortlist</button>}
            </div>
            <p className="finder-skip"><button className="link-btn" onClick={finish}>Skip to the shortlist with these answers</button></p>
          </div>
        )}

        {showResults && (
          <div className="finder-results">
            <div className="finder-result-head">
              <div>
                <span className="kicker">Your shortlist</span>
                <h2>{results.length ? results.length + ' tools fit your answers' : 'No tools fit every answer yet'}</h2>
                <p>{summary.length ? summary.join(' · ') : 'No answers selected — showing highly rated tools from the directory.'}</p>
              </div>
              <div className="finder-result-actions">
                <button className="btn-ghost btn-small" onClick={() => setShowResults(false)}>Change answers</button>
                <button className="btn-ghost btn-small" onClick={reset}>Start again</button>
              </div>
            </div>

            {results.length ? (
              <div className="match-list">
                {results.map((match, index) => (
                  <RecommendationCard key={match.product.id} match={match} rank={index + 1} {...cardProps} />
                ))}
              </div>
            ) : (
              <div className="empty-directory panel">
                <strong>Your answers are too narrow for the current directory.</strong>
                <p>Try a different language, a larger budget, or clear one of the crop or livestock choices. Every suggestion is limited to real listing records.</p>
                <button className="btn-primary btn-small" onClick={() => setShowResults(false)}>Change answers</button>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

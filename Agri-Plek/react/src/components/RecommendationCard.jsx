import React from 'react';
import { Price, money } from '../ui.jsx';
import { devicesFor, offlineLevelFor } from '../marketplace.js';

const OFFLINE_LABEL = { full: 'Works fully offline', partial: 'Partly offline', none: 'Online only' };

export default function RecommendationCard({
  match, currency = 'USD', saved = new Set(), compare = new Set(),
  onOpen, onAdd, onSave, onCompare, rank, sponsored
}) {
  const p = match.product;
  const score = Math.min(99, Math.round(match.fit ?? match.score ?? 0));
  const reasons = match.reasons || [];
  const cautions = match.cautions || [];
  const devices = devicesFor(p);
  return (
    <article className="panel match-card">
      <div className="match-score" title="Match score from the listing metadata">
        <strong>{score}</strong><small>match</small>
      </div>
      <div className="match-body">
        <div className="match-head">
          <div>
            <span className="p-cat">{rank ? '#' + rank + ' · ' : ''}{p.cat}{p.sub ? ' · ' + p.sub : ''}</span>
            {sponsored && sponsored[p.id] && <span className="p-sponsored inline">Sponsored</span>}
            <h3><button className="link-name" onClick={() => onOpen(p.id)}>{p.name}</button></h3>
            <span className="p-seller">by {p.seller} · ★ {p.rating} ({p.reviews})</span>
          </div>
          <div className="match-price"><Price p={p} currency={currency} /></div>
        </div>
        <div className="match-facts">
          <span>{OFFLINE_LABEL[offlineLevelFor(p)]}</span>
          {devices.length > 0 && <span>{devices.join(' · ')}</span>}
          <span>{(p.languages || []).slice(0, 3).join(' · ')}</span>
        </div>
        {reasons.length > 0 && (
          <div className="match-reasons">
            {reasons.map((reason) => <em key={reason}>{reason}</em>)}
          </div>
        )}
        {cautions.length > 0 && (
          <div className="match-cautions">
            {cautions.map((caution) => <span key={caution}>{caution}</span>)}
          </div>
        )}
        <div className="match-actions">
          <button className="btn-primary btn-small" onClick={() => onOpen(p.id)}>View tool</button>
          {onAdd && <button className="btn-ghost btn-small" onClick={() => onAdd(p)}>{p.type === 'software' ? 'Try free' : 'Add'}</button>}
          {onSave && <button className="btn-ghost btn-small" onClick={() => onSave(p.id)}>{saved.has(p.id) ? '♥ Saved' : '♡ Save'}</button>}
          {onCompare && (
            <button className={'btn-ghost btn-small' + (compare.has(p.id) ? ' active' : '')} onClick={() => onCompare(p.id)}>
              {compare.has(p.id) ? '✓ Comparing' : '+ Compare'}
            </button>
          )}
          <small className="match-budget">{p.pricingModel === 'Free' ? 'Free' : p.pricingModel === 'Freemium' ? 'Free plan · from ' + money(p.price, currency) : money(p.price, currency) + (p.pricingModel === 'Subscription' ? '/mo' : '')}</small>
        </div>
      </div>
    </article>
  );
}

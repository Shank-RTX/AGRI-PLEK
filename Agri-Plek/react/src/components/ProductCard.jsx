import React from 'react';
import { Price, money, ReviewBadge } from '../ui.jsx';
import { availabilityTone } from '../phase4.js';

export function ProductCard({ p, saved, currency, onOpen, onAdd, onSave, review, onReview, compare, onCompare, availability, sponsored }) {
  const isCompared = compare && (typeof compare.has === 'function' ? compare.has(p.id) : !!compare);
  const availabilityStatus = availability && typeof availability === 'object'
    ? (availability[p.id] || 'Active')
    : (availability || 'Active');
  const canBuy = availabilityStatus === 'Active';
  return (
    <article className="panel product-card" onClick={() => onOpen(p.id)}>
      <div className="p-image">
        {p.emoji}
        {sponsored && sponsored[p.id] && <span className="p-sponsored">Sponsored</span>}
        {p.badge && <span className="p-badge">{p.badge}</span>}
        <button
          className={'p-save' + (saved ? ' on' : '')}
          title="Save to wishlist"
          onClick={(e) => { e.stopPropagation(); onSave(p.id); }}
        >{saved ? '♥' : '♡'}</button>
        {onCompare && (
          <button
            className={'p-compare' + (isCompared ? ' on' : '')}
            title={isCompared ? 'Remove from comparison' : 'Add to comparison'}
            onClick={(e) => { e.stopPropagation(); onCompare(p.id); }}
          >{isCompared ? '✓' : '⇄'}</button>
        )}
      </div>
      <div className="p-body">
        <span className="p-cat">{p.cat}{p.sub ? ' · ' + p.sub : ''}</span>
        <h3>{p.name}</h3>
        <span className="p-seller">by {p.seller}</span>
        {availabilityStatus !== 'Active' && <span className={'p-availability ' + availabilityTone(availabilityStatus)}>{availabilityStatus}</span>}
        <div className="p-meta"><span className="stars">★★★★★</span> {p.rating} <span className="muted">({p.reviews})</span></div>
        <div className="p-foot">
          <span className="p-price"><Price p={p} currency={currency} /></span>
          <div className="p-actions">
            {review
              ? <ReviewBadge status={review.status} />
              : onReview && <button className="p-review" onClick={(e) => { e.stopPropagation(); onReview(p.id); }}>Review</button>}
            <button className="p-add" disabled={!canBuy} title={canBuy ? undefined : availabilityStatus} onClick={(e) => { e.stopPropagation(); if (canBuy) onAdd(p); }}>
              {canBuy ? (p.type === 'software' ? 'Try free' : 'Add') : availabilityStatus === 'Under Maintenance' ? 'Maintenance' : 'Unavailable'}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

export function CategoryTile({ c, onClick }) {
  return (
    <article className="panel cat-tile" onClick={() => onClick(c.name)}>
      <span>{c.emoji}</span><strong>{c.name}</strong><small>{c.count} tools</small>
    </article>
  );
}

export function RankRow({ p, i, currency, onOpen }) {
  return (
    <div className="rank-row" onClick={() => onOpen(p.id)}>
      <span className="rank-num">#{i + 1}</span><span className="rank-emoji">{p.emoji}</span>
      <div className="rank-info">
        <strong>{p.name}</strong>
        <small>{p.sub || p.cat} · by {p.seller} · ★ {p.rating}</small>
      </div>
      <span className="rank-price"><Price p={p} currency={currency} /></span>
    </div>
  );
}

export default ProductCard;

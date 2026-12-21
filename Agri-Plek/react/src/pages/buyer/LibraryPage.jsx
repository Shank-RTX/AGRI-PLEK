import React from 'react';
import { ProductCard } from '../../components/ProductCard.jsx';
import { ReviewBadge } from '../../ui.jsx';
import { availabilityFor, availabilityTone, availabilitySentence } from '../../phase4.js';

export default function LibraryPage({ active, libraryProducts, go, cardProps, liveProducts, myReviews, onReview }) {
  return (
      <section className={'view' + (active ? ' active' : '')}>
        <div className="view-head"><h1>My Library</h1><p>Tools you own — open them in your farm workspace</p></div>
        <div className="lib-grid">
          {libraryProducts.map((p) => {
            const trial = p.id === 'dripiq';
            const target = p.id === 'rootsense' ? 'fields' : p.id === 'dripiq' ? 'devices' : 'analytics';
            const status = availabilityFor(cardProps?.availability, p.id);
            return (
              <article className="panel lib-card" key={p.id}>
                <span className="lib-icon">{p.emoji}</span><h3>{p.name}</h3>
                <p className="muted">{trial ? 'Free trial · 12 days remaining' : 'Purchased from ' + p.seller + ' · 2026'}</p>
                {status !== 'Active' && (
                  <p className="lib-availability"><span className={'badge ' + availabilityTone(status)}>{status}</span> {availabilitySentence(status, p.name)}</p>
                )}
                <div className="lib-foot">
                  <span className={'badge' + (trial ? ' warn' : status !== 'Active' ? ' ' + availabilityTone(status) : '')}>{trial ? 'Trial' : status === 'Active' ? 'Active' : status}</span>
                  <div className="action-row">
                    {myReviews[p.id]
                      ? <ReviewBadge status={myReviews[p.id].status} />
                      : <button className="btn-small btn-ghost" onClick={() => onReview(p.id)}>Review</button>}
                    <button className={'btn-small ' + (trial ? 'btn-ghost' : 'btn-primary')} onClick={() => go(target)}>{trial ? 'Set up device' : 'Open dashboard'}</button>
                  </div>
                </div>
              </article>
            );
          })}
          {!libraryProducts.length && <div className="panel lib-card"><h3>No tools yet</h3><p className="muted">Buy a tool to unlock its farm workspace.</p><button className="btn-primary btn-small" onClick={() => go('tools')}>Browse tools</button></div>}
        </div>
        <div className="section-head"><div><h2>You may also need</h2><p>Recommended from the directory</p></div><a href="#" onClick={(e) => { e.preventDefault(); go('tools'); }}>Browse all →</a></div>
        <div className="product-grid">{liveProducts.slice(1, 5).map((p) => <ProductCard key={p.id} p={p} {...cardProps} />)}</div>
      </section>
  );
}

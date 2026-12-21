import React from 'react';
import { ProductCard } from '../../components/ProductCard.jsx';

export default function SavedPage({ active, savedIds, liveProducts, saved, cardProps, go, myReviews, onReview }) {
  return (
      <section className={'view' + (active ? ' active' : '')}>
        <div className="view-head"><h1>Saved tools</h1><p>Bookmarked from the directory</p></div>
        <div className="product-grid">
          {savedIds.length
            ? liveProducts.filter((p) => saved.has(p.id)).map((p) => (
                <ProductCard key={p.id} p={p} {...cardProps} review={myReviews[p.id]} onReview={onReview} />
              ))
            : <div className="panel" style={{ padding: 24, gridColumn: '1/-1' }}>
                <p className="muted">Nothing saved yet. Tap the heart on any tool.</p>
                <p><button className="btn-primary" onClick={() => go('tools')}>Browse tools</button></p>
              </div>}
        </div>
      </section>
  );
}

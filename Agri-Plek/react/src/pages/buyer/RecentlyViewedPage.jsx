import React from 'react';
import { ProductCard } from '../../components/ProductCard.jsx';

export default function RecentlyViewedPage({ active, recentProducts, go, cardProps, onClear }) {
  return (
    <section className={'view' + (active ? ' active' : '')}>
      <div className="view-head"><h1>Recently viewed</h1><p>Tools you opened on this device</p></div>
      {recentProducts.length ? (
        <>
          <div className="recent-toolbar">
            <span>{recentProducts.length} {recentProducts.length === 1 ? 'tool' : 'tools'} · newest first</span>
            <button className="link-btn" onClick={onClear}>Clear history</button>
          </div>
          <div className="product-grid">
            {recentProducts.map((p) => <ProductCard key={p.id} p={p} {...cardProps} />)}
          </div>
        </>
      ) : (
        <div className="panel empty-directory">
          <strong>Nothing viewed yet.</strong>
          <p>Open any tool and its passport will appear here so you can compare it with the next one.</p>
          <button className="btn-primary btn-small" onClick={() => go('tools')}>Browse the directory</button>
        </div>
      )}
    </section>
  );
}

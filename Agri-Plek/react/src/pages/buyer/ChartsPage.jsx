import React from 'react';
import ProductCard from '../../components/ProductCard.jsx';
import { money } from '../../ui.jsx';

export default function ChartsPage({ active, popularTools, recentTools, productStats, currency, openProduct, cardProps, popularityLabel }) {
  return (
      <section className={'view' + (active ? ' active' : '')}>
        <div className="view-head">
          <h1>Top tools</h1>
          <p>Popular tools ranked by genuine marketplace usage</p>
        </div>
        <div className="tool-note">{popularityLabel || 'Ranked by views, saves, carts and completed orders.'}</div>

        <div className="rank-list popularity-list">
          {popularTools.map((p, i) => {
            const stats = productStats[p.id] || {};
            return (
              <div className="rank-row popularity-row" key={p.id} onClick={() => openProduct(p.id)}>
                <span className="rank-num">#{i + 1}</span>
                <span className="rank-emoji">{p.emoji}</span>
                <div className="rank-info">
                  <strong>{p.name}</strong>
                  <small>{p.cat} · by {p.seller} · ★ {p.rating} ({p.reviews})</small>
                  <small className="usage-line">
                    {Number(stats.views || 0).toLocaleString('en-US')} views · {stats.saves || 0} saves · {stats.carts || 0} carts · {stats.orders || 0} orders
                  </small>
                </div>
                <span className="rank-price">{money(p.price, currency)}</span>
              </div>
            );
          })}
        </div>

        <div className="section-head"><div><h2>Recently added</h2><p>Freshly approved listings in the directory</p></div></div>
        <div className="product-grid">{recentTools.map((p) => <ProductCard key={p.id} p={p} {...cardProps} />)}</div>
      </section>
  );
}

import React from 'react';
import { money, ReviewBadge } from '../../ui.jsx';

export default function OrdersPage({ active, buyerOrders, currency, catalog, myReviews, onReview }) {
  const productsById = new Map(catalog.map((p) => [p.id, p]));
  return (
      <section className={'view' + (active ? ' active' : '')}>
        <div className="view-head"><h1>My orders</h1><p>Purchases made from this device</p></div>
        <div className="panel table-wrap"><table>
          <thead><tr><th>Order</th><th>Items</th><th>Total</th><th>Status</th><th>Date</th><th>Review</th></tr></thead>
          <tbody>{buyerOrders.map((o) => (
            <tr key={o.id}>
              <td>{o.id}</td>
              <td>{o.items.map((id) => productsById.get(id)?.name || id).join(', ')}</td>
              <td>{money(o.total, currency)}</td>
              <td><span className="badge">{o.status}</span></td>
              <td>{o.date}</td>
              <td className="action-row">{o.items.map((id) => {
                const product = productsById.get(id);
                if (!product) return null;
                return myReviews[id]
                  ? <ReviewBadge key={id} status={myReviews[id].status} />
                  : <button key={id} className="mini-btn" onClick={() => onReview(id)}>Review {product.name}</button>;
              })}</td>
            </tr>
          ))}{!buyerOrders.length && <tr><td colSpan="6" className="muted">No orders yet. Checkout will add them here and in the owner console.</td></tr>}</tbody>
        </table></div>
      </section>
  );
}

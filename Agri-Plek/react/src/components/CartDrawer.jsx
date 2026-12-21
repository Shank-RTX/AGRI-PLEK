import React from 'react';
import { money } from '../ui.jsx';

export function CartDrawer({ open, setOpen, cart, setCart, currency, checkout, go }) {
  return (
    <>
      <div className={'drawer-overlay' + (open ? '' : ' hidden')} onClick={() => setOpen(false)} />
      <aside className={'cart-drawer' + (open ? '' : ' hidden')}>
        <div className="drawer-head"><h2>Your Cart</h2><button className="close-btn" onClick={() => setOpen(false)}>×</button></div>
        <div>
          {cart.length ? cart.map((p, i) => (
            <div className="cart-item" key={p.id + '-' + i}>
              <span className="emoji">{p.emoji}</span>
              <div className="info"><strong>{p.name}</strong><small>{p.cat} · by {p.seller}</small></div>
              <span>{money(p.price, currency)}</span>
              <button className="remove" onClick={() => setCart((c) => c.filter((_, j) => j !== i))}>Remove</button>
            </div>
          )) : <div className="empty-cart">Your cart is empty.<br /><br /><button className="btn-ghost" onClick={() => go('tools')}>Browse tools</button></div>}
        </div>
        <div className="cart-total"><span>Total</span><span>{money(cart.reduce((sum, p) => sum + p.price, 0), currency)}</span></div>
        <button className="btn-primary" style={{ width: '100%' }} onClick={checkout}>Proceed to checkout</button>
        <p style={{ fontSize: '.7rem', textAlign: 'center', color: 'var(--brown)' }}>Demonstration checkout — no payment is taken</p>
      </aside>
    </>
  );
}

export function Toasts({ toasts }) {
  return (
    <div className="toasts" role="status" aria-live="polite" aria-atomic="false">
      {toasts.map((t) => <div key={t.id} className={'toast' + (t.type ? ' ' + t.type : '')}>{t.message}</div>)}
    </div>
  );
}

export function Footer({ publication }) {
  return (
    <footer>
      <p>{publication} · Digital Tools Marketplace · © 2026 · All listings and readings shown are sample data</p>
      <p>Photography: Emmanuel Ssekaggo, Kuza Kilimo, Munu-Muti &amp; Gerry Lewis via Wikimedia Commons (CC BY-SA). Used with attribution.</p>
    </footer>
  );
}

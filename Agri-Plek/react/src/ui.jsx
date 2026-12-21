import React from 'react';

export const CURRENCIES = {
  USD: { symbol: '$', rate: 1 },
  ZAR: { symbol: 'R', rate: 18.6 },
  EUR: { symbol: '€', rate: 0.92 }
};

export const AVATAR_COLORS = ['#526B3D', '#75563D', '#A83A2C', '#D5A52D', '#25251F'];

export function initialsOf(name) {
  return String(name || '?').trim().split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('') || '?';
}

export function money(amount, currency = 'USD') {
  const c = CURRENCIES[currency] || CURRENCIES.USD;
  return c.symbol + Math.round((Number(amount) || 0) * c.rate).toLocaleString('en-US');
}

export function Price({ p, currency = 'USD' }) {
  const model = p.pricingModel || (p.type === 'software' ? 'Subscription' : 'Paid');
  if (model === 'Free') return <span className="price-free">Free</span>;
  if (model === 'Freemium') {
    return <><span className="price-free">Free</span><small> · from {money(p.price, currency)}/mo</small></>;
  }
  return <>{money(p.price, currency)}{model === 'Subscription' && <small>/mo</small>}</>;
}

export function StatusPill({ status }) {
  const s = String(status || '').toLowerCase();
  let cls = '';
  if (['pending', 'review', 'trial', 'warn'].includes(s)) cls = ' warn';
  if (['archived', 'rejected', 'suspended', 'offline', 'refunded'].includes(s)) cls = ' off';
  return <span className={'badge' + cls}>{status}</span>;
}

export function ReviewBadge({ status }) {
  const label = status === 'approved' ? 'Reviewed' : status === 'pending' ? 'Review pending' : status === 'rejected' ? 'Review removed' : 'Review';
  const cls = status === 'pending' ? ' warn' : status === 'rejected' ? ' off' : '';
  return <span className={'badge' + cls}>{label}</span>;
}

export function Field({ label, hint, children }) {
  return (
    <label className="console-field">
      <span>{label}</span>
      {children}
      {hint && <small>{hint}</small>}
    </label>
  );
}

export function Toggle({ label, hint, checked, onChange }) {
  return (
    <div className="setting-row">
      <div><strong>{label}</strong>{hint && <small>{hint}</small>}</div>
      <input type="checkbox" checked={!!checked} onChange={(e) => onChange(e.target.checked)} />
    </div>
  );
}

export function Metric({ label, value, note }) {
  return (
    <div className="panel metric">
      <span>{label}</span>
      <strong>{value}</strong>
      {note && <small>{note}</small>}
    </div>
  );
}

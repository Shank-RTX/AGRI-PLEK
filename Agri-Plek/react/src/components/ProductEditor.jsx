import React, { useEffect, useState } from 'react';
import { Field } from '../ui.jsx';
import { slugify } from '../utils/consoleUtils.js';

/* ---------- Listing editor used by seller and owner ---------- */
export function ProductEditor({ product, extra = {}, categories, onSave, onClose }) {
  const blank = {
    id: '', name: '', cat: categories[0]?.name || 'Software', price: 0, rating: 0, reviews: 0,
    seller: '', emoji: '📦', badge: '', type: 'hardware', desc: '', highlights: [], status: 'pending'
  };
  const [draft, setDraft] = useState(() => ({
    ...blank, ...(product || {}),
    highlights: Array.isArray(product?.highlights) ? product.highlights.join('\n') : ''
  }));
  const [detail, setDetail] = useState(() => ({ provider: '', compat: '', offline: '', site: '', ...(extra || {}) }));

  useEffect(() => {
    setDraft({
      ...blank, ...(product || {}),
      highlights: Array.isArray(product?.highlights) ? product.highlights.join('\n') : ''
    });
    setDetail({ provider: '', compat: '', offline: '', site: '', ...(extra || {}) });
  }, [product, extra, categories]);

  const set = (key, value) => setDraft((d) => ({ ...d, [key]: value }));
  const setD = (key, value) => setDetail((d) => ({ ...d, [key]: value }));

  function submit(e) {
    e.preventDefault();
    const id = draft.id.trim() || slugify(draft.name) + '-' + Date.now().toString().slice(-4);
    const clean = {
      ...draft,
      id,
      name: draft.name.trim() || 'Untitled tool',
      price: Number(draft.price) || 0,
      rating: Number(draft.rating) || 0,
      reviews: Number(draft.reviews) || 0,
      highlights: String(draft.highlights).split('\n').map((h) => h.trim()).filter(Boolean)
    };
    onSave(clean, { ...detail, provider: detail.provider || clean.seller });
  }

  return (
    <div className="editor-overlay" onClick={onClose}>
      <section className="editor-panel" onClick={(e) => e.stopPropagation()} aria-label="Listing editor">
        <div className="drawer-head">
          <h2>{product ? 'Edit listing' : 'New listing'}</h2>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>
        <form className="console-form" onSubmit={submit}>
          <div className="editor-grid">
            <Field label="Tool name"><input required type="text" value={draft.name} onChange={(e) => set('name', e.target.value)} /></Field>
            <Field label="Category"><select value={draft.cat} onChange={(e) => set('cat', e.target.value)}>{categories.map((c) => <option key={c.name}>{c.name}</option>)}</select></Field>
            <Field label="Price (USD)"><input type="number" min="0" value={draft.price} onChange={(e) => set('price', e.target.value)} /></Field>
            <Field label="Provider / seller"><input type="text" value={draft.seller} onChange={(e) => set('seller', e.target.value)} /></Field>
            <Field label="Emoji"><input type="text" value={draft.emoji} onChange={(e) => set('emoji', e.target.value)} /></Field>
            <Field label="Badge"><input type="text" placeholder="Bestseller, New…" value={draft.badge} onChange={(e) => set('badge', e.target.value)} /></Field>
            <Field label="Type"><select value={draft.type} onChange={(e) => set('type', e.target.value)}><option value="hardware">Hardware</option><option value="software">Software</option></select></Field>
            <Field label="Status"><select value={draft.status} onChange={(e) => set('status', e.target.value)}><option value="live">Live</option><option value="pending">Pending review</option><option value="archived">Archived</option></select></Field>
            <Field label="Rating"><input type="number" min="0" max="5" step="0.1" value={draft.rating} onChange={(e) => set('rating', e.target.value)} /></Field>
            <Field label="Review count"><input type="number" min="0" value={draft.reviews} onChange={(e) => set('reviews', e.target.value)} /></Field>
          </div>

          <Field label="Description"><textarea value={draft.desc} onChange={(e) => set('desc', e.target.value)} /></Field>
          <Field label="Highlights (one per line)"><textarea value={draft.highlights} onChange={(e) => set('highlights', e.target.value)} /></Field>

          <h3>Provider details</h3>
          <div className="editor-grid">
            <Field label="Provider"><input type="text" value={detail.provider} onChange={(e) => setD('provider', e.target.value)} /></Field>
            <Field label="Compatibility"><input type="text" value={detail.compat} onChange={(e) => setD('compat', e.target.value)} /></Field>
            <Field label="Offline availability"><input type="text" value={detail.offline} onChange={(e) => setD('offline', e.target.value)} /></Field>
            <Field label="External site"><input type="text" placeholder="provider.example/tool" value={detail.site} onChange={(e) => setD('site', e.target.value)} /></Field>
          </div>

          <div className="editor-actions">
            <button type="button" className="btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn-primary">Save listing</button>
          </div>
        </form>
      </section>
    </div>
  );
}

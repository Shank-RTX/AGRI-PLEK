import React from 'react';
import { money } from '../../ui.jsx';

export default function SellPage({ active, sellDraft, setSellDraft, submitSellForm, categoryList, currency, switchRole }) {
  return (
      <section className={'view' + (active ? ' active' : '')}>
        <div className="view-head"><h1>List a Tool</h1><p>For developers, cooperatives and agricultural organisations</p></div>
        <div className="sell-form">
          <section className="panel">
            <h2>Listing details</h2>
            <form onSubmit={submitSellForm}>
              <label>Tool name</label><input type="text" required value={sellDraft.name} onChange={(e) => setSellDraft((d) => ({ ...d, name: e.target.value }))} placeholder="e.g. FieldNotes Pro" />
              <label>Category</label><select value={sellDraft.cat} onChange={(e) => setSellDraft((d) => ({ ...d, cat: e.target.value }))}>{categoryList.map((c) => <option key={c.name}>{c.name}</option>)}</select>
              <label>Price (USD)</label><input type="number" min="0" value={sellDraft.price} onChange={(e) => setSellDraft((d) => ({ ...d, price: e.target.value }))} placeholder="99" />
              <label>Description</label><textarea value={sellDraft.desc} onChange={(e) => setSellDraft((d) => ({ ...d, desc: e.target.value }))} placeholder="What does your tool do, and who is it for?" />
              <p style={{ marginTop: 14 }}><button type="submit" className="btn-primary">Submit for review</button></p>
            </form>
          </section>
          <section className="panel">
            <h2>Preview</h2>
            <div className="product-grid" style={{ gridTemplateColumns: '1fr' }}>
              <div className="panel product-card" style={{ cursor: 'default' }}>
                <div className="p-image"><div className="mono">📦</div><span className="p-badge">Your listing</span></div>
                <div className="p-body"><span className="p-cat">{sellDraft.cat}</span><h3>{sellDraft.name || 'New tool listing'}</h3><p className="muted">{sellDraft.desc || 'Complete the form to preview your listing.'}</p><div className="p-foot"><span className="p-price">{sellDraft.price ? money(sellDraft.price, currency) : '$—'}</span></div></div>
              </div>
            </div>
            <p className="muted" style={{ fontSize: '.74rem' }}>Submitted drafts go to the owner review queue. Open the JD menu → Owner to approve them.</p>
            <button className="btn-ghost" onClick={() => switchRole('seller')}>Open seller desk</button>
          </section>
        </div>
      </section>
  );
}

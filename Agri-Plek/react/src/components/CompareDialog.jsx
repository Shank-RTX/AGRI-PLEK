import React from 'react';
import { Price, money } from '../ui.jsx';
import { devicesFor, offlineLevelFor } from '../marketplace.js';

const OFFLINE_LABEL = { full: 'Works fully offline', partial: 'Partly offline', none: 'Online only' };

export default function CompareDialog({ tools = [], currency = 'USD', onClose, onOpen, onRemove, onClear }) {
  if (!tools.length) return null;
  return (
    <div className="compare-overlay" onClick={onClose}>
      <div className="compare-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Compare selected tools">
        <div className="compare-head">
          <div>
            <span className="kicker">Side by side</span>
            <h2>Compare {tools.length} {tools.length === 1 ? 'tool' : 'tools'}</h2>
            <p>Specs, pricing, connectivity and fit — drawn from each listing record.</p>
          </div>
          <button className="close-btn" onClick={onClose} aria-label="Close comparison">×</button>
        </div>

        <div className="compare-scroll">
          <table className="compare-table">
            <thead>
              <tr>
                <th className="compare-spec-col">Specification</th>
                {tools.map((p) => (
                  <th key={p.id}>
                    <div className="compare-tool-head">
                      <button className="compare-remove" onClick={() => onRemove(p.id)} title="Remove from comparison">×</button>
                      <span className="compare-emoji">{p.emoji}</span>
                      <strong>{p.name}</strong>
                      <small>by {p.seller}</small>
                      <button className="link-btn" onClick={() => onOpen(p.id)}>Open tool →</button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr><th>Category</th>{tools.map((p) => <td key={p.id}>{p.cat}<small>{p.sub}</small></td>)}</tr>
              <tr><th>Price</th>{tools.map((p) => <td key={p.id}><Price p={p} currency={currency} /><small>{p.pricingModel || 'Paid'}</small></td>)}</tr>
              <tr><th>Rating</th>{tools.map((p) => <td key={p.id}>★ {p.rating}<small>{p.reviews} reviews</small></td>)}</tr>
              <tr><th>Connectivity</th>{tools.map((p) => <td key={p.id} className={'offline-' + offlineLevelFor(p)}>{OFFLINE_LABEL[offlineLevelFor(p)]}</td>)}</tr>
              <tr><th>Devices</th>{tools.map((p) => <td key={p.id}>{devicesFor(p).join(' · ') || 'See provider'}</td>)}</tr>
              <tr><th>Languages</th>{tools.map((p) => <td key={p.id}>{(p.languages || []).join(', ') || 'English'}</td>)}</tr>
              <tr><th>Regions</th>{tools.map((p) => <td key={p.id}>{(p.regions || []).join(', ') || 'Global'}</td>)}</tr>
              <tr><th>Crops</th>{tools.map((p) => <td key={p.id}>{(p.crops || []).filter((c) => c !== 'Any crop').join(', ') || 'Any crop'}</td>)}</tr>
              <tr><th>Livestock</th>{tools.map((p) => <td key={p.id}>{(p.livestock || []).join(', ') || '—'}</td>)}</tr>
              <tr><th>Best for</th>{tools.map((p) => <td key={p.id}>{p.bestFor || (p.problems || []).slice(0, 3).join(', ') || '—'}</td>)}</tr>
              <tr><th>Not for</th>{tools.map((p) => <td key={p.id} className="compare-caution">{p.notFor || '—'}</td>)}</tr>
              <tr><th>Farming type</th>{tools.map((p) => <td key={p.id}>{(p.farming || []).join(', ') || 'Any'}</td>)}</tr>
            </tbody>
          </table>
        </div>

        <div className="compare-foot">
          <small>{tools.length >= 4 ? 'Four tools is the maximum for one comparison.' : 'Add up to four tools from any card or result list.'}</small>
          <div>
            <button className="btn-ghost btn-small" onClick={onClear}>Clear all</button>
            <button className="btn-primary btn-small" onClick={onClose}>Done</button>
          </div>
        </div>
      </div>
    </div>
  );
}

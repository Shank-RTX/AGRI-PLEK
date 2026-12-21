import React, { useMemo, useState } from 'react';
import { Metric, StatusPill } from '../../ui.jsx';
import {
  AGRONOMIC_STATUSES, AVAILABILITY_STATUSES, TECHNICAL_STATUSES,
  applyVerificationStatus, availabilityTone, todayISO, verificationFor
} from '../../phase4.js';

function recordFor(verification, product) {
  return verification[product.id] || {
    productId: product.id,
    ...verificationFor(product.id, 'Not verified', 'Not reviewed')
  };
}

export function AdminTrustView({
  active, catalog, verification = {}, setVerification, availability = {}, setAvailability,
  updates = {}, setUpdates, toolReports = [], setToolReports,
  reviewReports = [], setReviewReports, reviews = [], setReviews,
  providers = [], setProviders, openProduct, go, pushToast
}) {
  const [reportFilter, setReportFilter] = useState('open');
  const [updateDraft, setUpdateDraft] = useState(() => ({
    productId: catalog[0]?.id || '', version: '', title: '', notes: ''
  }));

  const tools = useMemo(() => catalog.filter((p) => p.status !== 'archived'), [catalog]);
  const openToolReports = toolReports.filter((r) => r.status === 'open');
  const openReviewReports = reviewReports.filter((r) => r.status === 'open');
  const technicalVerified = tools.filter((p) => recordFor(verification, p).technical?.status === 'Verified').length;
  const agroReviewed = tools.filter((p) => recordFor(verification, p).agronomic?.status === 'Expert reviewed').length;
  const shownReports = toolReports.filter((r) => reportFilter === 'all' || r.status === reportFilter);

  function setToolAvailability(product, status) {
    setAvailability((prev) => ({ ...prev, [product.id]: status }));
    pushToast(product.name + ' availability set to ' + status, status === 'Active' ? '' : 'warn');
  }

  function setCheck(product, kind, status) {
    setVerification((prev) => ({
      ...prev,
      [product.id]: applyVerificationStatus(
        prev[product.id] || { productId: product.id },
        kind,
        status
      )
    }));
    pushToast(product.name + ' · ' + (kind === 'technical' ? 'technical check' : 'agronomic review') + ' set to ' + status);
  }

  function closeToolReport(report, status) {
    setToolReports((prev) => prev.map((r) => r.id === report.id
      ? { ...r, status, resolvedAt: todayISO(), resolution: status === 'resolved' ? 'Checked and closed by the owner.' : 'Dismissed after review.' }
      : r));
    pushToast(status === 'resolved' ? '✓ Tool report resolved' : 'Report dismissed');
  }

  function resolveReviewReport(report, action) {
    if (action === 'remove') {
      setReviews((prev) => prev.map((r) => r.id === report.reviewId ? { ...r, status: 'rejected' } : r));
      setReviewReports((prev) => prev.map((r) => r.reviewId === report.reviewId ? { ...r, status: 'resolved' } : r));
      pushToast('Review removed from public view');
      return;
    }
    setReviews((prev) => prev.map((r) => r.id === report.reviewId ? { ...r, status: 'approved' } : r));
    setReviewReports((prev) => prev.map((r) => r.id === report.id ? { ...r, status: 'resolved' } : r));
    pushToast('Review kept · report dismissed');
  }

  function addUpdate(e) {
    e.preventDefault();
    const product = tools.find((p) => p.id === updateDraft.productId);
    if (!product) {
      pushToast('Choose a tool first', 'warn');
      return;
    }
    if (!updateDraft.version.trim() || !updateDraft.title.trim()) {
      pushToast('Add a version number and a short title', 'warn');
      return;
    }
    const changes = updateDraft.notes.split('\n').map((line) => line.trim()).filter(Boolean);
    setUpdates((prev) => ({
      ...prev,
      [product.id]: [{
        version: updateDraft.version.trim().replace(/^v/i, ''),
        date: todayISO(),
        title: updateDraft.title.trim(),
        changes: changes.length ? changes : ['Release recorded by the owner console.']
      }, ...(prev[product.id] || [])]
    }));
    setUpdateDraft({ productId: product.id, version: '', title: '', notes: '' });
    pushToast('✓ Update history published for ' + product.name);
  }

  function toggleProvider(provider) {
    const next = provider.status === 'Verified' ? 'Suspended' : 'Verified';
    setProviders((prev) => prev.map((x) => x.name === provider.name
      ? { ...x, status: next, verifiedAt: next === 'Verified' ? todayISO() : x.verifiedAt }
      : x));
    pushToast(provider.name + ' identity check set to ' + next);
  }

  return (
    <section className={'view' + (active ? ' active' : '')}>
      <div className="view-head"><h1>Trust &amp; reports</h1><p>Tool passports, separate technical and agronomic checks, provider identity and issue moderation</p></div>
      <div className="tool-note">
        Provider identity verification answers “who is this?”. It never substitutes for an expert agronomic review. Keep the two checks separate in every decision.
      </div>

      <div className="metrics">
        <Metric label="Technical checks" value={technicalVerified + '/' + tools.length} note="Tools verified for function and access" />
        <Metric label="Expert agronomic reviews" value={agroReviewed} note="Tools with a completed content review" />
        <Metric label="Provider identities" value={providers.filter((p) => p.status === 'Verified').length} note={`${providers.length} provider records`} />
        <Metric label="Open reports" value={openToolReports.length + openReviewReports.length} note={`${openToolReports.length} tools · ${openReviewReports.length} reviews`} />
      </div>

      <section className="panel console-panel">
        <div className="panel-head">
          <div><h2>Tool passport checks</h2><p>Availability and the two verification tracks are controlled here</p></div>
          <div className="console-toolbar">
            <span className="badge">Technical</span>
            <span className="badge warn">Agronomic</span>
          </div>
        </div>
        <div className="table-wrap"><table className="trust-table">
          <thead><tr><th>Tool</th><th>Availability</th><th>Technical check</th><th>Agronomic review</th><th>Provider identity</th><th>Updated</th><th></th></tr></thead>
          <tbody>{tools.map((p) => {
            const record = recordFor(verification, p);
            const provider = providers.find((x) => x.name === p.seller);
            const history = updates[p.id] || [];
            return (
              <tr key={p.id}>
                <td className="catalog-tool"><strong>{p.emoji} {p.name}</strong><br /><small className="muted">{p.seller}</small></td>
                <td data-label="Availability">
                  <select className={'tiny-select tone-' + availabilityTone((availability || {})[p.id] || 'Active')} value={(availability || {})[p.id] || 'Active'} onChange={(e) => setToolAvailability(p, e.target.value)} aria-label={'Availability for ' + p.name}>
                    {AVAILABILITY_STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
                  </select>
                </td>
                <td data-label="Technical check">
                  <select className="tiny-select" value={record.technical?.status || 'Not verified'} onChange={(e) => setCheck(p, 'technical', e.target.value)} aria-label={'Technical check for ' + p.name}>
                    {TECHNICAL_STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
                  </select>
                </td>
                <td data-label="Agronomic review">
                  <select className="tiny-select" value={record.agronomic?.status || 'Not reviewed'} onChange={(e) => setCheck(p, 'agronomic', e.target.value)} aria-label={'Agronomic review for ' + p.name}>
                    {AGRONOMIC_STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
                  </select>
                </td>
                <td data-label="Provider identity"><StatusPill status={provider?.status === 'Verified' ? 'Verified' : provider?.status || 'Review'} /></td>
                <td data-label="Updated">{history[0]?.date || p.addedAt || '—'}</td>
                <td className="action-row">
                  <button className="mini-btn" onClick={() => openProduct(p.id)}>View</button>
                </td>
              </tr>
            );
          })}</tbody>
        </table></div>
      </section>

      <div className="console-grid" style={{ marginTop: 18 }}>
        <section className="panel console-panel">
          <div className="panel-head"><div><h2>Tool reports</h2><p>Broken links, misleading claims and availability problems</p></div>
            <select className="tiny-select" value={reportFilter} onChange={(e) => setReportFilter(e.target.value)} aria-label="Report filter">
              <option value="open">Open</option><option value="resolved">Resolved</option><option value="dismissed">Dismissed</option><option value="all">All</option>
            </select>
          </div>
          <div className="report-list">
            {shownReports.length ? shownReports.map((report) => {
              const product = catalog.find((p) => p.id === report.productId);
              return (
                <article className="report-item" key={report.id} data-report-id={report.id}>
                  <div className="report-item-head">
                    <span className="badge warn">{report.reason}</span>
                    <StatusPill status={report.status === 'open' ? 'Review' : report.status} />
                  </div>
                  <strong>{product ? product.emoji + ' ' + product.name : report.productId}</strong>
                  <small>{report.reporter || 'Reader'} · {report.date}</small>
                  <p>{report.details}</p>
                  {report.status === 'open' && (
                    <div className="action-row">
                      <button className="mini-btn" onClick={() => closeToolReport(report, 'resolved')}>Resolve</button>
                      <button className="mini-btn" onClick={() => closeToolReport(report, 'dismissed')}>Dismiss</button>
                      {product && <button className="mini-btn" onClick={() => openProduct(product.id)}>Open tool</button>}
                    </div>
                  )}
                </article>
              );
            }) : <p className="muted">No reports match this filter.</p>}
          </div>
        </section>

        <section className="panel console-panel">
          <div className="panel-head"><div><h2>Reported reviews</h2><p>Keep a fair review or remove it from public view</p></div></div>
          <div className="report-list">
            {openReviewReports.length ? openReviewReports.map((report) => {
              const review = reviews.find((r) => r.id === report.reviewId);
              const product = catalog.find((p) => p.id === report.productId);
              return (
                <article className="report-item reported-review" key={report.id} data-review-report-id={report.id}>
                  <div className="report-item-head">
                    <span className="badge warn">{report.reason}</span>
                    <StatusPill status="Review" />
                  </div>
                  <strong>{product ? product.name : report.productId} · {review?.author || 'Reviewer'}</strong>
                  <small>{report.reporter || 'Reader'} reported this on {report.date}</small>
                  <p>“{review?.text || 'Review no longer available.'}”</p>
                  <p className="report-detail">Report note: {report.details}</p>
                  <div className="action-row">
                    <button className="mini-btn" onClick={() => resolveReviewReport(report, 'keep')}>Keep review</button>
                    <button className="mini-btn" onClick={() => resolveReviewReport(report, 'remove')}>Remove review</button>
                  </div>
                </article>
              );
            }) : <p className="muted">No open review reports. Pending reviews remain in the review queue.</p>}
          </div>
        </section>
      </div>

      <div className="console-grid" style={{ marginTop: 18 }}>
        <section className="panel console-panel">
          <div className="panel-head"><div><h2>Provider identity checks</h2><p>Verification of the organisation, not its farming advice</p></div></div>
          <div className="table-wrap"><table>
            <thead><tr><th>Provider</th><th>Evidence</th><th>Identity</th><th></th></tr></thead>
            <tbody>{providers.map((p) => (
              <tr key={p.name}>
                <td><strong>{p.name}</strong><br /><small className="muted">{p.contact || 'No contact'}</small></td>
                <td className="muted">Trading name, support contact and listing history checked.</td>
                <td><StatusPill status={p.status} /></td>
                <td><button className="mini-btn" onClick={() => toggleProvider(p)}>{p.status === 'Verified' ? 'Suspend' : 'Verify identity'}</button></td>
              </tr>
            ))}</tbody>
          </table></div>
          <p className="trust-rule compact">Identity verification is not a scientific validation of the provider's agronomic recommendations.</p>
        </section>

        <section className="panel console-panel">
          <h2>Publish a release note</h2>
          <p className="muted" style={{ fontSize: '.78rem', marginTop: 0 }}>New entries appear immediately in the buyer's Tool Passport update history.</p>
          <form className="console-form" onSubmit={addUpdate}>
            <label className="console-field"><span>Tool</span>
              <select value={updateDraft.productId} onChange={(e) => setUpdateDraft((d) => ({ ...d, productId: e.target.value }))}>
                {tools.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </label>
            <div className="editor-grid">
              <label className="console-field"><span>Version</span>
                <input value={updateDraft.version} onChange={(e) => setUpdateDraft((d) => ({ ...d, version: e.target.value }))} placeholder="2.5.0" />
              </label>
              <label className="console-field"><span>Release title</span>
                <input value={updateDraft.title} onChange={(e) => setUpdateDraft((d) => ({ ...d, title: e.target.value }))} placeholder="What changed?" />
              </label>
            </div>
            <label className="console-field"><span>Release notes (one change per line)</span>
              <textarea value={updateDraft.notes} onChange={(e) => setUpdateDraft((d) => ({ ...d, notes: e.target.value }))} placeholder={'Fixed a broken download link\nClarified offline limits'} />
            </label>
            <button type="submit" className="btn-primary">Publish update</button>
          </form>
          <button className="btn-ghost" onClick={() => go('admin-home')} style={{ marginTop: 12 }}>Back to console</button>
        </section>
      </div>
    </section>
  );
}

export default AdminTrustView;

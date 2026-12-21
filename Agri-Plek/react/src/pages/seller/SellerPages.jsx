import React, { useEffect, useMemo, useState } from 'react';
import { Field, Metric, StatusPill, money } from '../../ui.jsx';
import { AccountView } from '../account/ProfilePage.jsx';
import { ProviderGrowthView } from './GrowthPage.jsx';
import { SettingsView } from '../account/SettingsPage.jsx';
import {
  DOC_TYPES, ORG_SIZES, PROVIDER_TYPES, SUBMISSION_STEPS,
  draftFromProduct, emptySubmissionDraft, splitLines
} from '../../phase5.js';

function parseList(value) { return splitLines(value); }

function StepBar({ step, setStep }) {
  return (
    <div className="wizard-steps" aria-label="Submission steps">
      {SUBMISSION_STEPS.map((s, i) => (
        <button type="button" key={s.id} className={'wizard-step' + (i === step ? ' active' : i < step ? ' done' : '')} onClick={() => setStep(i)}>
          <span className="wizard-num">{i + 1}</span>
          <span><strong>{s.label}</strong><small>{s.note}</small></span>
        </button>
      ))}
    </div>
  );
}

function SubmissionForm({ draft, setDraft, categories, onSaveDraft, onSubmit, onCancel }) {
  const [step, setStep] = useState(draft.step || 0);
  useEffect(() => { setStep(draft.step || 0); }, [draft.id]);
  const set = (key, value) => setDraft((d) => ({ ...d, [key]: value, updatedAt: new Date().toISOString() }));
  const next = () => setStep((s) => { const n = Math.min(SUBMISSION_STEPS.length - 1, s + 1); setDraft((d) => ({ ...d, step: n })); return n; });
  const back = () => setStep((s) => { const n = Math.max(0, s - 1); setDraft((d) => ({ ...d, step: n })); return n; });

  return (
    <section className="panel console-panel">
      <div className="panel-head">
        <div><h2>{draft.productId ? 'Update tool submission' : 'Submit a tool'}</h2><p>Multi-step wizard · save a draft any time</p></div>
        {onCancel && <button className="mini-btn" type="button" onClick={onCancel}>Close</button>}
      </div>
      <StepBar step={step} setStep={(i) => { setStep(i); setDraft((d) => ({ ...d, step: i })); }} />
      <div className="wizard-body">
        {step === 0 && (
          <div className="editor-grid">
            <Field label="Tool name"><input value={draft.name} onChange={(e) => set('name', e.target.value)} placeholder="e.g. FieldNotes Pro" /></Field>
            <Field label="Category"><select value={draft.cat} onChange={(e) => set('cat', e.target.value)}>{categories.map((c) => <option key={c.name}>{c.name}</option>)}</select></Field>
            <Field label="Subcategory"><input value={draft.sub} onChange={(e) => set('sub', e.target.value)} placeholder="e.g. Soil sensors" /></Field>
            <Field label="Tool type"><select value={draft.type} onChange={(e) => set('type', e.target.value)}><option value="software">Software</option><option value="hardware">Hardware</option></select></Field>
            <Field label="Emoji / icon"><input value={draft.emoji} onChange={(e) => set('emoji', e.target.value)} /></Field>
            <Field label="Version"><input value={draft.version} onChange={(e) => set('version', e.target.value)} placeholder="1.0.0" /></Field>
            <label className="editor-field editor-span-2"><span>Description</span><textarea value={draft.desc} onChange={(e) => set('desc', e.target.value)} placeholder="What does the tool do, who is it for, and what problem does it solve?" /></label>
            <label className="editor-field editor-span-2"><span>Highlights (one per line)</span><textarea value={draft.highlights} onChange={(e) => set('highlights', e.target.value)} placeholder="Fast setup&#10;Works offline&#10;Clear reports" /></label>
          </div>
        )}
        {step === 1 && (
          <div className="editor-grid">
            <Field label="Target crops (comma or new line)"><input value={draft.crops} onChange={(e) => set('crops', e.target.value)} placeholder="Maize, Wheat" /></Field>
            <Field label="Regions"><input value={draft.regions} onChange={(e) => set('regions', e.target.value)} placeholder="Africa, Global" /></Field>
            <Field label="Languages"><input value={draft.languages} onChange={(e) => set('languages', e.target.value)} placeholder="English, French" /></Field>
            <Field label="Platforms / devices"><input value={draft.platforms} onChange={(e) => set('platforms', e.target.value)} placeholder="Android, Web, Hardware" /></Field>
            <Field label="Compatibility"><input value={draft.compat} onChange={(e) => set('compat', e.target.value)} placeholder="Android 8+, LoRa gateway" /></Field>
            <Field label="Offline availability"><input value={draft.offline} onChange={(e) => set('offline', e.target.value)} placeholder="Full offline / sync later" /></Field>
            <label className="editor-field editor-span-2"><span>Problems this solves (comma or new line)</span><textarea value={draft.problems} onChange={(e) => set('problems', e.target.value)} placeholder="dry soil, irrigation timing, pest scouting" /></label>
          </div>
        )}
        {step === 2 && (
          <div className="editor-grid">
            <label className="editor-field editor-span-2"><span>Image URLs or file names (one per line)</span><textarea value={draft.images} onChange={(e) => set('images', e.target.value)} placeholder="https://.../screenshot-1.png" /></label>
            <Field label="Video / demo URL"><input value={draft.video} onChange={(e) => set('video', e.target.value)} placeholder="https://..." /></Field>
            <Field label="Documents (one per line)"><input value={draft.documents} onChange={(e) => set('documents', e.target.value)} placeholder="Manual PDF URL" /></Field>
            <div className="tool-note editor-span-2">Media is stored as links/names in this offline demo. The owner can review them before publishing.</div>
          </div>
        )}
        {step === 3 && (
          <div className="editor-grid">
            <Field label="Pricing model"><select value={draft.pricingModel} onChange={(e) => set('pricingModel', e.target.value)}><option>Free</option><option>Freemium</option><option>Paid</option><option>Subscription</option></select></Field>
            <Field label="Base price (USD)"><input type="number" min="0" value={draft.price} onChange={(e) => set('price', e.target.value)} /></Field>
            <Field label="Plan name"><input value={draft.planName} onChange={(e) => set('planName', e.target.value)} /></Field>
            <Field label="Plan price (USD)"><input type="number" min="0" value={draft.planPrice} onChange={(e) => set('planPrice', e.target.value)} /></Field>
            <Field label="Plan period"><select value={draft.planPeriod} onChange={(e) => set('planPeriod', e.target.value)}><option value="once">once</option><option value="month">month</option><option value="year">year</option></select></Field>
            <Field label="Website / access link"><input value={draft.site} onChange={(e) => set('site', e.target.value)} placeholder="https://..." /></Field>
            <Field label="Demo link"><input value={draft.demo} onChange={(e) => set('demo', e.target.value)} /></Field>
            <Field label="Docs link"><input value={draft.docs} onChange={(e) => set('docs', e.target.value)} /></Field>
            <Field label="Support contact"><input value={draft.support} onChange={(e) => set('support', e.target.value)} /></Field>
            <label className="editor-field editor-span-2"><span>Plan features (one per line)</span><textarea value={draft.planFeatures} onChange={(e) => set('planFeatures', e.target.value)} /></label>
          </div>
        )}
        {step === 4 && (
          <div className="submission-review">
            <div className="review-grid">
              <div className="review-fact"><span>Name</span><strong>{draft.name || '—'}</strong></div>
              <div className="review-fact"><span>Category</span><strong>{draft.cat}</strong></div>
              <div className="review-fact"><span>Type</span><strong>{draft.type}</strong></div>
              <div className="review-fact"><span>Pricing</span><strong>{draft.pricingModel} {Number(draft.price) ? '· $' + draft.price : ''}</strong></div>
              <div className="review-fact"><span>Regions</span><strong>{draft.regions || '—'}</strong></div>
              <div className="review-fact"><span>Platforms</span><strong>{draft.platforms || '—'}</strong></div>
            </div>
            <p className="muted">{draft.desc || 'No description yet.'}</p>
            <div className="tool-note">Submitting sends this listing into the Chronicle review queue. You can keep it as a draft and return later.</div>
            <label className="editor-field"><span>Release / changelog note for this version</span><textarea value={draft.changelog} onChange={(e) => set('changelog', e.target.value)} placeholder="What changed in this version?" /></label>
          </div>
        )}
      </div>
      <div className="wizard-actions">
        <button type="button" className="btn-ghost" onClick={back} disabled={step === 0}>Back</button>
        <div className="action-row">
          <button type="button" className="btn-ghost" onClick={() => onSaveDraft({ ...draft, step })}>Save draft</button>
          {step < SUBMISSION_STEPS.length - 1
            ? <button type="button" className="btn-primary" onClick={next}>Next</button>
            : <button type="button" className="btn-primary" onClick={() => onSubmit({ ...draft, step })}>Submit for review</button>}
        </div>
      </div>
    </section>
  );
}

export function SellerViews({
  view, catalog, orders, reviews, productStats, sellerProfile, setSellerProfile, categories, prefs,
  go, openProduct, onEdit, onCreate, pushToast, settings, accountProps,
  currentAccount, submissions, setSubmissions, providerOrg, setProviderOrg,
  verificationDocs, setVerificationDocs, supportTickets, setSupportTickets,
  providerVersions, setProviderVersions, onSubmitDraft, onSaveSubmissionDraft,
  plans = {}, setPlans, sponsorships = {}, setSponsorships, referrals = [],
  partnerKeys = [], setPartnerKeys, integrations = [], setIntegrations,
  distributions = [], setDistributions, toolkits = [], needs = [],
}) {
  const [draft, setDraft] = useState(() => emptySubmissionDraft(currentAccount?.id, sellerProfile.name));
  const [replyDrafts, setReplyDrafts] = useState({});

  const myProducts = useMemo(() => catalog.filter((p) => p.seller === sellerProfile.name && p.status !== 'archived'), [catalog, sellerProfile.name]);
  const ids = useMemo(() => new Set(myProducts.map((p) => p.id)), [myProducts]);
  const myOrders = useMemo(() => orders.filter((o) => o.items.some((id) => ids.has(id))), [orders, ids]);
  const myReviews = useMemo(() => reviews.filter((r) => ids.has(r.productId)), [reviews, ids]);
  const mySubmissions = useMemo(() => submissions.filter((s) => s.accountId === currentAccount?.id || s.provider === sellerProfile.name), [submissions, currentAccount?.id, sellerProfile.name]);
  const pending = myProducts.filter((p) => p.status === 'pending');
  const revenue = myOrders.reduce((sum, o) => sum + (o.status === 'Refunded' ? 0 : o.total), 0);
  const views = myProducts.reduce((sum, p) => sum + (productStats[p.id]?.views || 0), 0);
  const clicks = myProducts.reduce((sum, p) => sum + (productStats[p.id]?.saves || 0) + (productStats[p.id]?.carts || 0), 0);

  function startNewSubmission() {
    setDraft(emptySubmissionDraft(currentAccount?.id, sellerProfile.name));
    go('seller-submit');
  }
  function editSubmission(sub) {
    setDraft({ ...sub });
    go('seller-submit');
  }
  function manageProduct(p) {
    const extra = extras[p.id] || {};
    setDraft({ ...draftFromProduct(p, extra, currentAccount?.id), id: 'manage-' + p.id, productId: p.id, provider: sellerProfile.name, status: 'draft' });
    go('seller-submit');
  }

  function saveOrg(e) {
    e.preventDefault();
    setProviderOrg((o) => ({ ...o, updatedAt: new Date().toISOString() }));
    if (providerOrg.name && providerOrg.name !== sellerProfile.name) {
      setSellerProfile((s) => ({ ...s, name: providerOrg.name, contact: providerOrg.contactEmail || s.contact }));
    }
    pushToast('✓ Organisation profile saved');
  }

  function addDoc(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const name = (form.elements.namedItem('docName')?.value || '').trim();
    if (!name) return;
    const type = form.elements.namedItem('docType')?.value || 'Other';
    setVerificationDocs((prev) => [{ id: 'vdoc-' + Date.now().toString(36), name, type, status: 'pending', date: new Date().toISOString().slice(0, 10), note: 'Awaiting owner review.' }, ...prev]);
    form.reset();
    pushToast('✓ Verification document submitted');
  }

  function addTicket(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const subject = (form.elements.namedItem('subject')?.value || '').trim();
    const message = (form.elements.namedItem('message')?.value || '').trim();
    if (!subject || !message) return;
    setSupportTickets((prev) => [{ id: 'sup-' + Date.now().toString(36), subject, status: 'open', date: new Date().toISOString().slice(0, 10), message, reply: '' }, ...prev]);
    form.reset();
    pushToast('✓ Support request sent to platform administrators');
  }

  function saveVersion(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const productId = form.elements.namedItem('productId')?.value || '';
    const version = (form.elements.namedItem('version')?.value || '').trim();
    const notes = (form.elements.namedItem('notes')?.value || '').trim();
    if (!productId || !version) return;
    const entry = { id: 'ver-' + Date.now().toString(36), productId, version, date: new Date().toISOString().slice(0, 10), notes: notes || 'Update published.', status: 'live' };
    setProviderVersions((prev) => [entry, ...prev]);
    setDraft((d) => ({ ...d, version, changelog: notes }));
    pushToast('✓ Version recorded');
    form.reset();
  }

  function replyToReview(reviewId) {
    const text = String(replyDrafts[reviewId] || '').trim();
    if (!text) return;
    // local provider response stored in replyDrafts map rendered as saved marker
    setReplyDrafts((prev) => ({ ...prev, ['sent-' + reviewId]: text, [reviewId]: '' }));
    pushToast('✓ Response saved (visible in your provider desk)');
  }

  return (
    <>
      <section className={'view' + (view === 'seller-home' ? ' active' : '')}>
        <div className="view-head"><h1>Provider dashboard</h1><p>{sellerProfile.name} · {providerOrg.type || 'Provider'}</p></div>
        <div className="tool-note">Submit tools through the wizard, track review status, and maintain listings after approval. Identity verification is separate from agronomic review.</div>
        <div className="metrics">
          <Metric label="Live listings" value={myProducts.filter((p) => p.status === 'live').length} note="Visible to buyers" />
          <Metric label="Submissions" value={mySubmissions.length} note={`${mySubmissions.filter((s) => s.status === 'draft').length} drafts`} />
          <Metric label="Views" value={views} note="Across your tools" />
          <Metric label="Revenue" value={money(revenue, prefs.currency)} note={`${myOrders.length} orders`} />
        </div>
        <div className="console-grid">
          <section className="panel console-panel">
            <div className="panel-head"><div><h2>Quick actions</h2><p>Common provider tasks</p></div></div>
            <div className="action-row wrap">
              <button className="btn-primary btn-small" onClick={startNewSubmission}>Submit a tool</button>
              <button className="btn-ghost btn-small" onClick={() => go('seller-org')}>Organisation profile</button>
              <button className="btn-ghost btn-small" onClick={() => go('seller-verification')}>Verification centre</button>
              <button className="btn-ghost btn-small" onClick={() => go('seller-docs')}>Developer docs</button>
              <button className="btn-ghost btn-small" onClick={() => go('seller-growth')}>Growth &amp; monetisation</button>
            </div>
            <div className="rank-list" style={{ marginTop: 12 }}>
              {mySubmissions.slice(0, 4).map((s) => (
                <div className="rank-row" key={s.id}>
                  <div className="rank-info"><strong>{s.name || 'Untitled draft'}</strong><small>{s.status} · updated {new Date(s.updatedAt).toLocaleDateString()}</small></div>
                  <button className="mini-btn" onClick={() => editSubmission(s)}>Open</button>
                </div>
              ))}{!mySubmissions.length && <div className="rank-row muted">No submissions yet. Start with “Submit a tool”.</div>}
            </div>
          </section>
          <section className="panel console-panel">
            <div className="panel-head"><div><h2>Recent orders</h2><p>From Chronicle buyers</p></div><button className="mini-btn" onClick={() => go('seller-orders')}>All orders</button></div>
            <div className="rank-list">{myOrders.slice(0, 5).map((o) => (
              <div className="rank-row" key={o.id}><div className="rank-info"><strong>{o.id}</strong><small>{o.buyer} · {o.date}</small></div><span className="rank-price">{money(o.total, prefs.currency)}</span></div>
            ))}{!myOrders.length && <div className="rank-row muted">No orders yet.</div>}</div>
          </section>
        </div>
      </section>

      <section className={'view' + (view === 'seller-org' ? ' active' : '')}>
        <div className="view-head"><h1>Organisation</h1><p>Company, university or NGO profile shown to buyers</p></div>
        <form className="panel console-panel console-form" onSubmit={saveOrg}>
          <div className="editor-grid">
            <Field label="Organisation name"><input value={providerOrg.name} onChange={(e) => setProviderOrg({ ...providerOrg, name: e.target.value })} /></Field>
            <Field label="Type"><select value={providerOrg.type} onChange={(e) => setProviderOrg({ ...providerOrg, type: e.target.value })}>{PROVIDER_TYPES.map((t) => <option key={t}>{t}</option>)}</select></Field>
            <Field label="Size"><select value={providerOrg.size} onChange={(e) => setProviderOrg({ ...providerOrg, size: e.target.value })}>{ORG_SIZES.map((t) => <option key={t}>{t}</option>)}</select></Field>
            <Field label="Registration number"><input value={providerOrg.regNumber} onChange={(e) => setProviderOrg({ ...providerOrg, regNumber: e.target.value })} /></Field>
            <Field label="Website"><input value={providerOrg.website} onChange={(e) => setProviderOrg({ ...providerOrg, website: e.target.value })} /></Field>
            <Field label="Location"><input value={providerOrg.location} onChange={(e) => setProviderOrg({ ...providerOrg, location: e.target.value })} /></Field>
            <Field label="Contact name"><input value={providerOrg.contactName} onChange={(e) => setProviderOrg({ ...providerOrg, contactName: e.target.value })} /></Field>
            <Field label="Contact email"><input value={providerOrg.contactEmail} onChange={(e) => setProviderOrg({ ...providerOrg, contactEmail: e.target.value })} /></Field>
            <Field label="Phone"><input value={providerOrg.phone} onChange={(e) => setProviderOrg({ ...providerOrg, phone: e.target.value })} /></Field>
            <Field label="Support hours"><input value={providerOrg.supportHours} onChange={(e) => setProviderOrg({ ...providerOrg, supportHours: e.target.value })} /></Field>
            <Field label="Focus crops"><input value={providerOrg.focusCrops} onChange={(e) => setProviderOrg({ ...providerOrg, focusCrops: e.target.value })} /></Field>
            <Field label="Focus regions"><input value={providerOrg.focusRegions} onChange={(e) => setProviderOrg({ ...providerOrg, focusRegions: e.target.value })} /></Field>
            <label className="editor-field editor-span-2"><span>Description</span><textarea value={providerOrg.description} onChange={(e) => setProviderOrg({ ...providerOrg, description: e.target.value })} placeholder="What your organisation builds and who it serves." /></label>
          </div>
          <button type="submit" className="btn-primary">Save organisation profile</button>
        </form>
      </section>

      <section className={'view' + (view === 'seller-submit' ? ' active' : '')}>
        <div className="view-head"><h1>Submit a tool</h1><p>Step-by-step submission with draft saving</p></div>
        <SubmissionForm
          draft={draft} setDraft={setDraft} categories={categories}
          onSaveDraft={(d) => onSaveSubmissionDraft(d, { silent: false })}
          onSubmit={(d) => onSubmitDraft(d)}
          onCancel={() => { setDraft(emptySubmissionDraft(currentAccount?.id, sellerProfile.name)); go('seller-submissions'); }}
        />
      </section>

      <section className={'view' + (view === 'seller-submissions' ? ' active' : '')}>
        <div className="view-head"><h1>My submissions</h1><p>Track drafts, pending reviews and decisions</p></div>
        <div className="panel console-panel">
          <div className="panel-head"><div><h2>Submissions</h2><p>{mySubmissions.length} total</p></div><button className="btn-primary btn-small" onClick={startNewSubmission}>New submission</button></div>
          <div className="table-wrap"><table>
            <thead><tr><th>Tool</th><th>Status</th><th>Updated</th><th>Note</th><th></th></tr></thead>
            <tbody>{mySubmissions.map((s) => (
              <tr key={s.id}>
                <td>{s.emoji} {s.name || 'Untitled draft'}</td>
                <td><StatusPill status={s.status === 'submitted' ? 'pending' : s.status} /></td>
                <td>{new Date(s.updatedAt).toLocaleDateString()}</td>
                <td className="muted">{s.adminNote || (s.status === 'draft' ? 'Not submitted yet.' : 'Waiting for review.')}</td>
                <td className="action-row"><button className="mini-btn" onClick={() => editSubmission(s)}>{s.status === 'draft' ? 'Continue' : 'Edit'}</button></td>
              </tr>
            ))}{!mySubmissions.length && <tr><td colSpan="5" className="muted">No submissions yet.</td></tr>}</tbody>
          </table></div>
        </div>
      </section>

      <section className={'view' + (view === 'seller-listings' ? ' active' : '')}>
        <div className="view-head"><h1>Tool management</h1><p>Create, edit, archive and update your listings</p></div>
        <div className="console-grid">
          <section className="panel console-panel">
            <div className="panel-head"><div><h2>Your tools</h2><p>{myProducts.length} listings</p></div><button className="btn-primary btn-small" onClick={startNewSubmission}>New tool</button></div>
            <div className="table-wrap"><table>
              <thead><tr><th>Tool</th><th>Status</th><th>Version</th><th>Price</th><th></th></tr></thead>
              <tbody>{myProducts.map((p) => {
                const ver = providerVersions.find((v) => v.productId === p.id);
                return (
                  <tr key={p.id}>
                    <td>{p.emoji} {p.name}</td><td><StatusPill status={p.status} /></td><td>{ver?.version || '1.0.0'}</td><td>{money(p.price, prefs.currency)}</td>
                    <td className="action-row">
                      <button className="mini-btn" onClick={() => manageProduct(p)}>Manage</button>
                      {p.status === 'live' && <button className="mini-btn" onClick={() => openProduct(p.id)}>View</button>}
                    </td>
                  </tr>
                );
              })}{!myProducts.length && <tr><td colSpan="5" className="muted">No listings yet.</td></tr>}</tbody>
            </table></div>
          </section>
          <section className="panel console-panel">
            <div className="panel-head"><div><h2>Version / changelog</h2><p>Record releases for your tools</p></div></div>
            <form className="console-form" onSubmit={saveVersion}>
              <Field label="Tool"><select name="productId" disabled={!myProducts.length}>{myProducts.length ? myProducts.map((p) => <option key={p.id} value={p.id}>{p.name}</option>) : <option value="">No tools yet</option>}</select></Field>
              <Field label="Version"><input name="version" placeholder="1.1.0" /></Field>
              <label className="editor-field"><span>Changelog notes</span><textarea name="notes" placeholder="What changed?" /></label>
              <button type="submit" className="btn-primary btn-small">Publish version note</button>
            </form>
            <div className="rank-list" style={{ marginTop: 12 }}>
              {providerVersions.filter((v) => ids.has(v.productId)).slice(0, 5).map((v) => (
                <div className="rank-row" key={v.id}><div className="rank-info"><strong>{catalog.find((p) => p.id === v.productId)?.name || v.productId} · v{v.version}</strong><small>{v.date} · {v.notes}</small></div></div>
              ))}
            </div>
          </section>
        </div>
      </section>

      <section className={'view' + (view === 'seller-analytics' ? ' active' : '')}>
        <div className="view-head"><h1>Provider analytics</h1><p>Views, saves, carts, orders and engagement</p></div>
        <div className="metrics">
          <Metric label="Views" value={views} note="Product page opens" />
          <Metric label="Saves / carts" value={clicks} note="Buyer intent signals" />
          <Metric label="Orders" value={myOrders.length} note="Completed checkouts" />
          <Metric label="Revenue" value={money(revenue, prefs.currency)} note="Before refunds" />
        </div>
        <div className="panel table-wrap">
          <table>
            <thead><tr><th>Tool</th><th>Views</th><th>Saves</th><th>Cart adds</th><th>Orders</th><th>Reviews</th></tr></thead>
            <tbody>{myProducts.map((p) => {
              const s = productStats[p.id] || {};
              const count = myReviews.filter((r) => r.productId === p.id && r.status === 'approved').length;
              return <tr key={p.id}><td>{p.name}</td><td>{s.views || 0}</td><td>{s.saves || 0}</td><td>{s.carts || 0}</td><td>{s.orders || 0}</td><td>{count}</td></tr>;
            })}{!myProducts.length && <tr><td colSpan="6" className="muted">No listings yet.</td></tr>}</tbody>
          </table>
        </div>
      </section>

      <section className={'view' + (view === 'seller-reviews' ? ' active' : '')}>
        <div className="view-head"><h1>Review management</h1><p>Read and respond to buyer feedback</p></div>
        <div className="panel console-panel">
          <div className="rank-list">
            {myReviews.map((r) => {
              const product = catalog.find((p) => p.id === r.productId);
              const sent = replyDrafts['sent-' + r.id];
              return (
                <div className="rank-row review-manage-row" key={r.id}>
                  <div className="rank-info">
                    <strong>{product?.name || r.productId} · {'★'.repeat(r.rating)}</strong>
                    <small>{r.author} · <StatusPill status={r.status} /> · {r.date}</small>
                    <p className="muted" style={{ margin: '6px 0' }}>{r.text}</p>
                    {sent && <p className="provider-reply"><strong>Provider response:</strong> {sent}</p>}
                    {!sent && (
                      <div className="reply-box">
                        <textarea aria-label={'Reply to ' + r.author} value={replyDrafts[r.id] || ''} onChange={(e) => setReplyDrafts((prev) => ({ ...prev, [r.id]: e.target.value }))} placeholder="Write a helpful, factual response..." />
                        <button className="mini-btn" type="button" onClick={() => replyToReview(r.id)}>Save response</button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
            {!myReviews.length && <div className="rank-row muted">No reviews for your tools yet.</div>}
          </div>
        </div>
      </section>

      <section className={'view' + (view === 'seller-verification' ? ' active' : '')}>
        <div className="view-head"><h1>Verification centre</h1><p>Submit documents for provider identity verification</p></div>
        <div className="console-grid">
          <section className="panel console-panel">
            <div className="panel-head"><div><h2>Documents</h2><p>Identity/business verification only — not agronomic review</p></div></div>
            <div className="rank-list">
              {verificationDocs.map((d) => (
                <div className="rank-row" key={d.id}><div className="rank-info"><strong>{d.name}</strong><small>{d.type} · {d.date}</small><small>{d.note}</small></div><StatusPill status={d.status === 'accepted' ? 'Verified' : d.status} /></div>
              ))}
            </div>
          </section>
          <section className="panel console-panel">
            <div className="panel-head"><div><h2>Upload a document</h2><p>Metadata is stored in this demo</p></div></div>
            <form className="console-form" onSubmit={addDoc}>
              <Field label="Document name"><input name="docName" placeholder="Business registration certificate" /></Field>
              <Field label="Type"><select name="docType">{DOC_TYPES.map((t) => <option key={t}>{t}</option>)}</select></Field>
              <button type="submit" className="btn-primary btn-small">Submit document</button>
            </form>
          </section>
        </div>
      </section>

      <section className={'view' + (view === 'seller-support' ? ' active' : '')}>
        <div className="view-head"><h1>Provider support</h1><p>Contact platform administrators</p></div>
        <div className="console-grid">
          <section className="panel console-panel">
            <div className="panel-head"><div><h2>Your requests</h2></div></div>
            <div className="rank-list">{supportTickets.map((t) => (
              <div className="rank-row" key={t.id}><div className="rank-info"><strong>{t.subject}</strong><small>{t.date} · <StatusPill status={t.status} /></small><p className="muted" style={{ margin: '6px 0' }}>{t.message}</p>{t.reply && <p className="provider-reply"><strong>Admin:</strong> {t.reply}</p>}</div></div>
            ))}{!supportTickets.length && <div className="rank-row muted">No support requests yet.</div>}</div>
          </section>
          <section className="panel console-panel">
            <div className="panel-head"><div><h2>New request</h2></div></div>
            <form className="console-form" onSubmit={addTicket}>
              <Field label="Subject"><input name="subject" placeholder="How do I update pricing?" /></Field>
              <label className="editor-field"><span>Message</span><textarea name="message" placeholder="Describe the issue..." /></label>
              <button type="submit" className="btn-primary btn-small">Send request</button>
            </form>
          </section>
        </div>
      </section>

      <section className={'view' + (view === 'seller-docs' ? ' active' : '')}>
        <div className="view-head"><h1>Developer documentation</h1><p>Submission standards and integration guidance</p></div>
        <div className="panel console-panel docs-panel">
          <h2>Submission standards</h2>
          <ul className="doc-list">
            <li><strong>Clear identity:</strong> organisation name, support contact and working website/access link.</li>
            <li><strong>Honest capability:</strong> only claim crops, regions, offline behaviour and languages you support.</li>
            <li><strong>Evidence:</strong> screenshots, demos, manuals or documents that help the owner review the tool.</li>
            <li><strong>Pricing transparency:</strong> state free/paid/subscription clearly; explain plan limits.</li>
            <li><strong>Updates:</strong> publish version notes when functionality, pricing or access changes.</li>
          </ul>
          <h2>Review outcomes</h2>
          <ul className="doc-list">
            <li><strong>Approved:</strong> listing becomes publicly discoverable.</li>
            <li><strong>Pending:</strong> owner is reviewing the submission.</li>
            <li><strong>Returned/corrections:</strong> update your draft and resubmit.</li>
            <li><strong>Rejected:</strong> listing is not published; see admin note.</li>
          </ul>
          <h2>Trust &amp; verification</h2>
          <p className="muted">Provider identity verification confirms who you are. Technical review checks links/access/claims. Agronomic review is separate and only applies when an expert has assessed farming advice. Identity verification never implies scientific validation.</p>
          <h2>Integration guidance</h2>
          <ul className="doc-list">
            <li>Provide stable access links (web, app store, download, demo, docs).</li>
            <li>State device/OS requirements and offline limits precisely.</li>
            <li>Use plain language farmers can understand; avoid unsupported yield or treatment claims.</li>
            <li>Keep support contact current so buyers can reach you.</li>
          </ul>
        </div>
      </section>

      <section className={'view' + (view === 'seller-orders' ? ' active' : '')}>
        <div className="view-head"><h1>Seller orders</h1><p>Orders containing your tools</p></div>
        <div className="panel table-wrap">
          <table>
            <thead><tr><th>Order</th><th>Buyer</th><th>Items</th><th>Total</th><th>Status</th><th>Date</th></tr></thead>
            <tbody>{myOrders.map((o) => (
              <tr key={o.id}><td>{o.id}</td><td>{o.buyer}</td><td>{o.items.join(', ')}</td><td>{money(o.total, prefs.currency)}</td><td><StatusPill status={o.status} /></td><td>{o.date}</td></tr>
            ))}{!myOrders.length && <tr><td colSpan="6" className="muted">No orders yet.</td></tr>}</tbody>
          </table>
        </div>
      </section>

      <ProviderGrowthView
        active={view === 'seller-growth'} currentAccount={currentAccount}
        providerOrg={providerOrg} products={myProducts} productStats={productStats}
        referrals={referrals} plans={plans} setPlans={setPlans}
        sponsorships={sponsorships} setSponsorships={setSponsorships}
        partnerKeys={partnerKeys} setPartnerKeys={setPartnerKeys}
        integrations={integrations} setIntegrations={setIntegrations}
        distributions={distributions} setDistributions={setDistributions}
        toolkits={toolkits} needs={needs} prefs={prefs} go={go} pushToast={pushToast}
      />

      <AccountView {...accountProps} active={view === 'seller-account'} role="seller" />
      <SettingsView {...settings} active={view === 'seller-settings'} role="seller" />
    </>
  );
}

import React, { useEffect, useMemo, useState } from 'react';
import { Field, Metric, StatusPill, Toggle, money } from '../../ui.jsx';
import { downloadCSV } from '../../utils/consoleUtils.js';
import { AccountView } from '../account/ProfilePage.jsx';
import { AdminAccountsView } from './AccountsPage.jsx';
import { AdminTrustView } from './TrustPage.jsx';
import { AdminGrowthView } from './GrowthPage.jsx';
import { AdminInfrastructureView } from './InfrastructurePage.jsx';
import { PERMISSION_MATRIX } from '../../phase7.js';

/* ---------- Owner console ---------- */
function AdminSettings({ active, marketConfig, setMarketConfig, onReset, onGo, pushToast }) {
  const set = (key, value) => setMarketConfig((c) => ({ ...c, [key]: value }));
  return (
    <section className={'view' + (active ? ' active' : '')}>
      <div className="view-head"><h1>Console settings</h1><p>Marketplace identity and owner controls</p></div>
      <div className="settings-grid">
        <section className="panel">
          <h2>Publication</h2>
          <Field label="Publication name"><input type="text" value={marketConfig.publication} onChange={(e) => set('publication', e.target.value)} /></Field>
          <Field label="Front-page tagline" hint="Use a full stop to split the two headline lines"><input type="text" value={marketConfig.tagline} onChange={(e) => set('tagline', e.target.value)} /></Field>
          <Field label="Front-page blurb"><textarea value={marketConfig.blurb} onChange={(e) => set('blurb', e.target.value)} /></Field>
          <Field label="Support email"><input type="email" value={marketConfig.support} onChange={(e) => set('support', e.target.value)} /></Field>
          <p style={{ marginTop: 14 }}><button className="btn-primary" onClick={() => pushToast('✓ Marketplace settings saved')}>Save changes</button></p>
        </section>
        <section className="panel">
          <h2>Owner account</h2>
          <p className="muted" style={{ fontSize: '.78rem', marginTop: 0 }}>Change your display name, email and avatar.</p>
          <button className="btn-small btn-primary" onClick={() => onGo('admin-account')}>Edit my profile</button>
        </section>
        <section className="panel">
          <h2>Operations</h2>
          <Field label="Commission rate (%)"><input type="number" min="0" max="50" value={marketConfig.commission} onChange={(e) => set('commission', e.target.value)} /></Field>
          <Toggle label="Auto-approve seller listings" hint="Off means every new draft lands in your review queue" checked={marketConfig.autoApprove} onChange={(v) => set('autoApprove', v)} />
          <div className="setting-row"><div><strong>Buyer preferences</strong><small>Currency, units and notifications</small></div><button className="mini-btn" onClick={() => onGo('admin-settings')}>In this console</button></div>
          <p className="muted" style={{ fontSize: '.74rem' }}>Buyer-facing settings are managed by the buyer in Settings. Owner identity and approval rules live here.</p>
        </section>
        <section className="panel">
          <h2>Danger zone</h2>
          <p className="muted" style={{ fontSize: '.78rem' }}>Restore the shipped demo catalog, placements, reviews and orders. The edition theme is kept.</p>
          <button className="btn-ghost" onClick={onReset}>Reset all demo data</button>
        </section>
        <section className="panel">
          <h2>Where changes appear</h2>
          <ul className="highlight-list">
            <li>Tagline and blurb → buyer front page</li>
            <li>Auto-approval → seller draft status</li>
            <li>Catalog edits → directory and product detail</li>
            <li>Placements → Recommended, Trending and Top tools</li>
          </ul>
          <button className="btn-ghost" onClick={() => onGo('admin-home')}>Back to console</button>
        </section>
      </div>
    </section>
  );
}

export function AdminViews({
  view, catalog, extras, categories, placements, orders, reviews, providers,
  productStats, marketConfig, prefs, searchTerm, go, openProduct, onEdit,
  pushToast, setCatalog, setExtras, setCategories, setPlacements, setOrders,
  setReviews, setProviders, setMarketConfig, onReset, accountProps,
  accounts = [], currentAccount, onVerifyAccount, onSetAccountRole,
  onToggleAccountStatus, onProvisionOwner,
  toolVerification = {}, setToolVerification, toolAvailability = {}, setToolAvailability,
  toolUpdates = {}, setToolUpdates, toolReports = [], setToolReports,
  reviewReports = [], setReviewReports,
  submissions = [], setSubmissions,
  needs = [], setNeeds,
  auditLogs = [], complaints = [], setComplaints, announcements = [], setAnnouncements,
  learningArticles = [], setLearningArticles, learningTutorials = [], setLearningTutorials,
  learningToolkits = [], setLearningToolkits, discussions = [], setDiscussions,
  logAudit = () => {}, broadcastAnnouncement = () => {},
  sponsorships = {}, setSponsorships, plans = {}, setPlans, referrals = [],
  partnerKeys = [], setPartnerKeys, integrations = [], setIntegrations,
  institutions = [], distributions = [],
  analyticsEvents = [], setAnalyticsEvents, notificationOutbox = [], setNotificationOutbox,
  offlinePack = null
}) {
  const [catalogFilter, setCatalogFilter] = useState('all');
  const [submissionNote, setSubmissionNote] = useState({});
  const [catalogSearch, setCatalogSearch] = useState('');
  const [newCategory, setNewCategory] = useState({ name: '', emoji: '🌱', count: 0 });
  const [newProvider, setNewProvider] = useState('');
  const [placementChoice, setPlacementChoice] = useState({});
  const [complaintForm, setComplaintForm] = useState({ subject: '', from: '', type: 'Tool issue', detail: '' });
  const [announcementForm, setAnnouncementForm] = useState({ title: '', audience: 'all', body: '' });
  const [articleForm, setArticleForm] = useState({ title: '', tag: 'Guide', author: 'Chronicle Editorial', body: '' });

  useEffect(() => { if (searchTerm) setCatalogSearch(searchTerm); }, [searchTerm]);

  const live = useMemo(() => catalog.filter((p) => p.status === 'live'), [catalog]);
  const pendingProducts = useMemo(() => catalog.filter((p) => p.status === 'pending'), [catalog]);
  const pendingReviews = useMemo(() => reviews.filter((r) => r.status === 'pending'), [reviews]);
  const pendingSubmissions = useMemo(() => submissions.filter((s) => s.status === 'submitted' || s.status === 'returned'), [submissions]);
  const openReports = toolReports.filter((r) => r.status === 'open').length + reviewReports.filter((r) => r.status === 'open').length;
  const revenue = orders.reduce((sum, o) => sum + (o.status === 'Refunded' ? 0 : o.total), 0);

  const shownCatalog = catalog.filter((p) => {
    const statusMatch = catalogFilter === 'all' || p.status === catalogFilter;
    const term = catalogSearch.trim().toLowerCase();
    const searchMatch = !term || (p.name + ' ' + p.cat + ' ' + p.seller).toLowerCase().includes(term);
    return statusMatch && searchMatch;
  });

  const topTools = [...live].sort((a, b) => (productStats[b.id]?.orders || 0) - (productStats[a.id]?.orders || 0)).slice(0, 5);
  const maxOrders = Math.max(1, ...topTools.map((p) => productStats[p.id]?.orders || 0));

  function setStatus(id, status) {
    const tool = catalog.find((p) => p.id === id);
    setCatalog((prev) => prev.map((p) => p.id === id ? { ...p, status } : p));
    logAudit(status === 'live' ? 'Listing approved' : 'Listing archived', tool?.name || id, tool?.seller || '');
    pushToast(status === 'live' ? '✓ Listing published to buyers' : 'Listing archived — no longer buyer-visible');
  }

  function decideSubmission(sub, status) {
    const note = (submissionNote[sub.id] || '').trim() || (status === 'approved' ? 'Approved by the Chronicle team.' : status === 'returned' ? 'Please correct the highlighted details and resubmit.' : 'This listing does not meet the current submission standards.');
    setSubmissions((prev) => prev.map((s) => s.id === sub.id ? { ...s, status, adminNote: note, updatedAt: new Date().toISOString() } : s));
    if (sub.productId) {
      setCatalog((prev) => prev.map((p) => p.id === sub.productId ? { ...p, status: status === 'approved' ? 'live' : 'archived' } : p));
    }
    logAudit('Provider submission ' + status, sub.name || sub.id, note);
    pushToast(status === 'approved' ? '✓ Submission approved and published' : status === 'returned' ? 'Submission returned for corrections' : 'Submission rejected');
  }

  function approveReview(id, status) {
    const review = reviews.find((r) => r.id === id);
    setReviews((prev) => prev.map((r) => r.id === id ? { ...r, status } : r));
    logAudit(status === 'approved' ? 'Review approved' : 'Review rejected', review?.author || id, review?.productId || '');
    pushToast(status === 'approved' ? '✓ Review published' : 'Review removed');
  }

  function addCategory(e) {
    e.preventDefault();
    const name = newCategory.name.trim();
    if (!name || categories.some((c) => c.name === name)) return;
    setCategories((prev) => [...prev, { ...newCategory, name, count: Number(newCategory.count) || 0 }]);
    setNewCategory({ name: '', emoji: '🌱', count: 0 });
    logAudit('Category added', name);
    pushToast('✓ Category added to the directory');
  }

  function addProvider(e) {
    e.preventDefault();
    const name = newProvider.trim();
    if (!name || providers.some((p) => p.name === name)) return;
    setProviders((prev) => [...prev, { name, contact: '', status: 'Review', joined: new Date().toISOString().slice(0, 10) }]);
    setNewProvider('');
    logAudit('Provider added', name, 'Awaiting verification');
    pushToast('✓ Provider added for review');
  }

  function movePlacement(key, index, direction) {
    const target = index + direction;
    if (target < 0 || target >= placements[key].length) return;
    setPlacements((prev) => {
      const arr = [...prev[key]];
      [arr[index], arr[target]] = [arr[target], arr[index]];
      return { ...prev, [key]: arr };
    });
  }

  function addPlacement(key) {
    const id = placementChoice[key];
    if (!id || placements[key].includes(id)) return;
    setPlacements((prev) => ({ ...prev, [key]: [...prev[key], id] }));
    setPlacementChoice((prev) => ({ ...prev, [key]: '' }));
    pushToast('✓ Placement updated — check the buyer view');
  }

  const slotLabels = {
    recommended: 'Home · Recommended',
    trending: 'Home · Trending now',
    bestSellers: 'Top tools · Best sellers',
    newArrivals: 'Top tools · New arrivals'
  };

  return (
    <>
      <section className={'view' + (view === 'admin-home' ? ' active' : '')}>
        <div className="view-head"><h1>Owner console</h1><p>{marketConfig.publication} · marketplace operations</p></div>
        <div className="tool-note">This is the back office buyers never see. Changes here update the storefront, catalog and orders on this device.</div>
        <div className="metrics">
          <Metric label="Marketplace revenue" value={money(revenue, prefs.currency)} note="All paid orders" />
          <Metric label="Live listings" value={live.length} note={`${catalog.length} total records`} />
          <Metric label="Needs approval" value={pendingProducts.length + pendingReviews.length} note={`${pendingProducts.length} tools · ${pendingReviews.length} reviews`} />
          <Metric label="Providers" value={providers.length} note={`${providers.filter((p) => p.status === 'Verified').length} verified`} />
          <Metric label="Trust reports" value={openReports} note="Open tool and review issues" />
        </div>

        <div className="quick-grid">
          <button onClick={() => go('admin-catalog')}><strong>Maintain catalog</strong><span>Edit, archive and price tools →</span></button>
          <button onClick={() => go('admin-queue')}><strong>Review queue</strong><span>Approve tools and reviews →</span></button>
          <button onClick={() => go('admin-orders')}><strong>Orders &amp; payouts</strong><span>Track revenue and fulfilment →</span></button>
          <button onClick={() => go('admin-placement')}><strong>Editorial placements</strong><span>Control front-page charts →</span></button>
          <button onClick={() => go('admin-growth')}><strong>Monetisation &amp; partnerships</strong><span>Plans, sponsored labels and API keys →</span></button>
          <button onClick={() => go('admin-infrastructure')}><strong>Infrastructure &amp; quality</strong><span>Schema, API, security, backups and health →</span></button>
          <button onClick={() => go('admin-users')}><strong>Providers</strong><span>Verify or suspend sellers →</span></button>
          <button onClick={() => go('admin-accounts')}><strong>Accounts &amp; access</strong><span>Roles, verification and staff →</span></button>
          <button onClick={() => go('admin-trust')}><strong>Trust &amp; reports</strong><span>Passports, checks and issue moderation →</span></button>
          <button onClick={() => go('admin-settings')}><strong>Console settings</strong><span>Publication and approval rules →</span></button>
        </div>

        <div className="console-grid">
          <section className="panel console-panel">
            <div className="panel-head"><div><h2>Best sellers by orders</h2><p>Live catalogue performance</p></div><button className="mini-btn" onClick={() => go('admin-catalog')}>Open catalog</button></div>
            <div className="chart">{topTools.map((p) => {
              const ordersCount = productStats[p.id]?.orders || 0;
              return <div className="bar" key={p.id} style={{ '--h': Math.round((ordersCount / maxOrders) * 100) + '%' }}><i /><span>{p.name.split(' ')[0]}</span></div>;
            })}</div>
          </section>
          <section className="panel console-panel">
            <div className="panel-head"><div><h2>Waiting for you</h2><p>Approvals and recent orders</p></div><button className="mini-btn" onClick={() => go('admin-queue')}>Review all</button></div>
            <div className="rank-list">
              {pendingProducts.map((p) => <div className="rank-row" key={p.id}><span className="rank-emoji">{p.emoji}</span><div className="rank-info"><strong>{p.name}</strong><small>New listing · {p.seller}</small></div><StatusPill status="Pending" /></div>)}
              {pendingReviews.slice(0, 3).map((r) => <div className="rank-row" key={r.id}><span className="rank-emoji">★</span><div className="rank-info"><strong>{r.author}</strong><small>Review for {catalog.find((p) => p.id === r.productId)?.name || r.productId} · {r.date}</small></div><StatusPill status="Review" /></div>)}
              {!pendingProducts.length && !pendingReviews.length && <div className="rank-row muted">Queue is clear.</div>}
            </div>
          </section>
        </div>

        <section className="panel console-panel" style={{ marginTop: 18 }}>
          <div className="panel-head"><div><h2>Latest orders</h2><p>Most recent marketplace activity</p></div><button className="mini-btn" onClick={() => go('admin-orders')}>All orders</button></div>
          <div className="table-wrap"><table>
            <thead><tr><th>Order</th><th>Buyer</th><th>Items</th><th>Total</th><th>Status</th><th>Payout</th></tr></thead>
            <tbody>{orders.slice(0, 6).map((o) => <tr key={o.id}><td>{o.id}</td><td>{o.buyer}</td><td>{o.items.join(', ')}</td><td>{money(o.total, prefs.currency)}</td><td><StatusPill status={o.status} /></td><td>{o.payout}</td></tr>)}</tbody>
          </table></div>
        </section>
      </section>

      <section className={'view' + (view === 'admin-catalog' ? ' active' : '')}>
        <div className="view-head"><h1>Catalog</h1><p>Every listing, including drafts and archived tools</p></div>
        <section className="panel console-panel">
          <div className="panel-head">
            <div><h2>All listings</h2><p>{shownCatalog.length} shown</p></div>
            <div className="console-toolbar">
              <input type="text" value={catalogSearch} onChange={(e) => setCatalogSearch(e.target.value)} placeholder="Search catalog..." />
              <select value={catalogFilter} onChange={(e) => setCatalogFilter(e.target.value)}><option value="all">All statuses</option><option value="live">Live</option><option value="pending">Pending</option><option value="archived">Archived</option></select>
              <button className="btn-small btn-primary" onClick={() => onEdit(null)}>New listing</button>
              <button className="btn-small btn-ghost" onClick={() => downloadCSV(shownCatalog.map((p) => ({ id: p.id, name: p.name, category: p.cat, price: p.price, status: p.status, seller: p.seller })), 'chronicle-catalog.csv', pushToast)}>Export CSV</button>
            </div>
          </div>
          <div className="table-wrap"><table className="catalog-table">
            <thead><tr><th>Tool</th><th>Status</th><th>Price</th><th>Views</th><th>Saves</th><th>Carts</th><th>Orders</th><th>Actions</th></tr></thead>
            <tbody>{shownCatalog.map((p) => (
              <tr key={p.id}>
                <td className="catalog-tool"><strong>{p.emoji} {p.name}</strong><br /><small className="muted">{p.cat} · {p.seller}</small></td>
                <td data-label="Status"><StatusPill status={p.status} /></td>
                <td data-label="Price">{money(p.price, prefs.currency)}</td>
                <td data-label="Views">{productStats[p.id]?.views || 0}</td>
                <td data-label="Saves">{productStats[p.id]?.saves || 0}</td>
                <td data-label="Carts">{productStats[p.id]?.carts || 0}</td>
                <td data-label="Orders">{productStats[p.id]?.orders || 0}</td>
                <td className="action-row">
                  <button className="mini-btn" onClick={() => onEdit(p)}>Edit</button>
                  {p.status === 'live' && <button className="mini-btn" onClick={() => openProduct(p.id)}>View</button>}
                  <button className="mini-btn" onClick={() => setStatus(p.id, p.status === 'archived' ? 'live' : 'archived')}>{p.status === 'archived' ? 'Restore' : 'Archive'}</button>
                </td>
              </tr>
            ))}{!shownCatalog.length && <tr><td colSpan="8" className="muted">No listings match this filter.</td></tr>}</tbody>
          </table></div>
        </section>

        <div className="console-grid" style={{ marginTop: 18 }}>
          <section className="panel console-panel">
            <div className="panel-head"><div><h2>Categories</h2><p>Shown in the directory filter</p></div></div>
            <div className="table-wrap"><table>
              <thead><tr><th>Emoji</th><th>Name</th><th>Count</th><th></th></tr></thead>
              <tbody>{categories.map((c) => (
                <tr key={c.name}>
                  <td><input className="tiny-input" type="text" value={c.emoji} onChange={(e) => setCategories((prev) => prev.map((x) => x.name === c.name ? { ...x, emoji: e.target.value } : x))} /></td>
                  <td>{c.name}</td>
                  <td><input className="tiny-input" type="number" min="0" value={c.count} onChange={(e) => setCategories((prev) => prev.map((x) => x.name === c.name ? { ...x, count: Number(e.target.value) || 0 } : x))} /></td>
                  <td><button className="mini-btn" onClick={() => {
                    if (catalog.some((p) => p.cat === c.name && p.status !== 'archived')) { pushToast('Move or archive its tools first', 'warn'); return; }
                    setCategories((prev) => prev.filter((x) => x.name !== c.name));
                    pushToast('Category removed');
                  }}>Remove</button></td>
                </tr>
              ))}</tbody>
            </table></div>
            <form className="inline-form" onSubmit={addCategory}>
              <input type="text" value={newCategory.emoji} onChange={(e) => setNewCategory((c) => ({ ...c, emoji: e.target.value }))} placeholder="🌱" aria-label="Category emoji" />
              <input type="text" value={newCategory.name} onChange={(e) => setNewCategory((c) => ({ ...c, name: e.target.value }))} placeholder="New category" aria-label="Category name" />
              <input type="number" value={newCategory.count} onChange={(e) => setNewCategory((c) => ({ ...c, count: e.target.value }))} placeholder="0" aria-label="Category count" />
              <button type="submit" className="btn-small btn-primary">Add</button>
            </form>
          </section>
          <section className="panel console-panel">
            <div className="panel-head"><div><h2>Provider metadata</h2><p>Compatibility, offline mode and site links</p></div></div>
            <div className="table-wrap"><table>
              <thead><tr><th>Tool</th><th>Provider</th><th>External site</th><th></th></tr></thead>
              <tbody>{live.map((p) => (
                <tr key={p.id}>
                  <td>{p.name}</td>
                  <td>{extras[p.id]?.provider || p.seller}</td>
                  <td>{extras[p.id]?.site || '—'}</td>
                  <td><button className="mini-btn" onClick={() => onEdit(p)}>Edit</button></td>
                </tr>
              ))}</tbody>
            </table></div>
          </section>
        </div>
      </section>

      <section className={'view' + (view === 'admin-queue' ? ' active' : '')}>
        <div className="view-head"><h1>Review queue</h1><p>Approve new tools and moderate reader reviews</p></div>
        <div className="tool-note">Auto-approval is currently <strong>{marketConfig.autoApprove ? 'on' : 'off'}</strong>. {marketConfig.autoApprove ? 'New seller drafts publish immediately.' : 'New seller drafts wait here for your decision.'}</div>
        <section className="panel console-panel">
          <div className="panel-head"><div><h2>Provider submissions</h2><p>{pendingSubmissions.length} waiting · review, return for corrections or reject</p></div></div>
          <div className="table-wrap"><table>
            <thead><tr><th>Tool</th><th>Provider</th><th>Category</th><th>Pricing</th><th>Reviewer note</th><th>Actions</th></tr></thead>
            <tbody>{pendingSubmissions.map((s) => (
              <tr key={s.id}>
                <td>{s.emoji} {s.name || 'Untitled draft'}</td><td>{s.provider}</td><td>{s.cat}</td><td>{s.pricingModel}</td>
                <td><input className="tiny-input" value={submissionNote[s.id] || ''} onChange={(e) => setSubmissionNote((prev) => ({ ...prev, [s.id]: e.target.value }))} placeholder="Optional note to provider" /></td>
                <td className="action-row">
                  <button className="mini-btn" onClick={() => decideSubmission(s, 'approved')}>Approve</button>
                  <button className="mini-btn" onClick={() => decideSubmission(s, 'returned')}>Return</button>
                  <button className="mini-btn" onClick={() => decideSubmission(s, 'rejected')}>Reject</button>
                </td>
              </tr>
            ))}{!pendingSubmissions.length && <tr><td colSpan="6" className="muted">No provider submissions waiting.</td></tr>}</tbody>
          </table></div>
        </section>
        <section className="panel console-panel">
          <div className="panel-head"><div><h2>Unmet needs moderation</h2><p>Hide spam or unsafe requests</p></div></div>
          <div className="table-wrap"><table>
            <thead><tr><th>Need</th><th>Author</th><th>Votes</th><th>Status</th><th></th></tr></thead>
            <tbody>{needs.map((n) => (
              <tr key={n.id}><td>{n.title}</td><td>{n.author}</td><td>{n.votes || 0}</td><td><StatusPill status={n.status || 'open'} /></td>
              <td className="action-row"><button className="mini-btn" onClick={() => { const next = n.status === 'hidden' ? 'open' : 'hidden'; setNeeds((prev) => prev.map((x) => x.id === n.id ? { ...x, status: next } : x)); logAudit(next === 'hidden' ? 'Need hidden' : 'Need restored', n.title, n.author); }}>{n.status === 'hidden' ? 'Restore' : 'Hide'}</button>
                <button className="mini-btn" onClick={() => { setNeeds((prev) => prev.map((x) => x.id === n.id ? { ...x, status: 'open' } : x)); logAudit('Need marked reviewed', n.title, n.author); }}>Mark reviewed</button></td></tr>
            ))}{!needs.length && <tr><td colSpan="5" className="muted">No needs posted yet.</td></tr>}</tbody>
          </table></div>
        </section>
        <div className="console-grid">
          <section className="panel console-panel">
            <div className="panel-head"><div><h2>Pending listings</h2><p>{pendingProducts.length} waiting</p></div></div>
            <div className="table-wrap"><table>
              <thead><tr><th>Tool</th><th>Seller</th><th>Price</th><th>Actions</th></tr></thead>
              <tbody>{pendingProducts.map((p) => (
                <tr key={p.id}>
                  <td>{p.emoji} {p.name}</td><td>{p.seller}</td><td>{money(p.price, prefs.currency)}</td>
                  <td className="action-row">
                    <button className="mini-btn" onClick={() => setStatus(p.id, 'live')}>Approve</button>
                    <button className="mini-btn" onClick={() => setStatus(p.id, 'archived')}>Reject</button>
                    <button className="mini-btn" onClick={() => onEdit(p)}>Edit</button>
                  </td>
                </tr>
              ))}{!pendingProducts.length && <tr><td colSpan="4" className="muted">No pending listings.</td></tr>}</tbody>
            </table></div>
          </section>
          <section className="panel console-panel">
            <div className="panel-head"><div><h2>Pending reviews</h2><p>{pendingReviews.length} waiting</p></div></div>
            <div className="rank-list">{pendingReviews.map((r) => (
              <div className="rank-row" key={r.id}>
                <div className="rank-info"><strong>{'★'.repeat(r.rating)} {r.author}</strong><small>{catalog.find((p) => p.id === r.productId)?.name || r.productId} · {r.date}<br />“{r.text}”</small></div>
                <div className="action-row">
                  <button className="mini-btn" onClick={() => approveReview(r.id, 'approved')}>Approve</button>
                  <button className="mini-btn" onClick={() => approveReview(r.id, 'rejected')}>Remove</button>
                </div>
              </div>
            ))}{!pendingReviews.length && <div className="rank-row muted">No pending reviews.</div>}</div>
          </section>
        </div>
      </section>

      <section className={'view' + (view === 'admin-orders' ? ' active' : '')}>
        <div className="view-head"><h1>Orders &amp; payouts</h1><p>Every purchase made through the marketplace</p></div>
        <div className="metrics">
          <Metric label="Gross revenue" value={money(revenue, prefs.currency)} note="Excludes refunded orders" />
          <Metric label="Orders" value={orders.length} note="All time" />
          <Metric label="Awaiting payout" value={orders.filter((o) => o.payout === 'Pending').length} note="Mark cleared when paid" />
          <Metric label="Commission" value={marketConfig.commission + '%'} note={`${money(Math.round(revenue * Number(marketConfig.commission || 0) / 100), prefs.currency)} platform share`} />
        </div>
        <section className="panel console-panel">
          <div className="panel-head"><div><h2>Order ledger</h2><p>Update status and payout from here</p></div><button className="btn-small btn-ghost" onClick={() => downloadCSV(orders, 'chronicle-orders.csv', pushToast)}>Export CSV</button></div>
          <div className="table-wrap"><table>
            <thead><tr><th>Order</th><th>Buyer</th><th>Items</th><th>Total</th><th>Status</th><th>Payout</th><th>Date</th></tr></thead>
            <tbody>{orders.map((o) => (
              <tr key={o.id}>
                <td>{o.id}</td><td>{o.buyer}</td><td>{o.items.join(', ')}</td><td>{money(o.total, prefs.currency)}</td>
                <td><select className="tiny-select" value={o.status} onChange={(e) => setOrders((prev) => prev.map((x) => x.id === o.id ? { ...x, status: e.target.value } : x))}><option>Paid</option><option>Fulfilled</option><option>Refunded</option></select></td>
                <td><select className="tiny-select" value={o.payout} onChange={(e) => setOrders((prev) => prev.map((x) => x.id === o.id ? { ...x, payout: e.target.value } : x))}><option>Pending</option><option>Cleared</option><option>Hold</option></select></td>
                <td>{o.date}</td>
              </tr>
            ))}</tbody>
          </table></div>
        </section>
      </section>

      <section className={'view' + (view === 'admin-users' ? ' active' : '')}>
        <div className="view-head"><h1>Providers</h1><p>Sellers and organisations listing tools</p></div>
        <div className="console-grid">
          <section className="panel console-panel">
            <div className="panel-head"><div><h2>Provider accounts</h2><p>{providers.length} registered</p></div></div>
            <div className="table-wrap"><table>
              <thead><tr><th>Provider</th><th>Contact</th><th>Listings</th><th>Status</th><th></th></tr></thead>
              <tbody>{providers.map((p) => (
                <tr key={p.name}>
                  <td><strong>{p.name}</strong><br /><small className="muted">Joined {p.joined}</small></td>
                  <td>{p.contact || '—'}</td>
                  <td>{catalog.filter((x) => x.seller === p.name && x.status !== 'archived').length}</td>
                  <td><StatusPill status={p.status} /></td>
                  <td><button className="mini-btn" onClick={() => {
                    const next = p.status === 'Verified' ? 'Suspended' : 'Verified';
                    setProviders((prev) => prev.map((x) => x.name === p.name ? { ...x, status: next } : x));
                    pushToast(p.name + ' set to ' + next);
                  }}>{p.status === 'Verified' ? 'Suspend' : 'Verify'}</button></td>
                </tr>
              ))}</tbody>
            </table></div>
            <form className="inline-form" onSubmit={addProvider}>
              <input type="text" value={newProvider} onChange={(e) => setNewProvider(e.target.value)} placeholder="New provider name" aria-label="Provider name" />
              <button type="submit" className="btn-small btn-primary">Add provider</button>
            </form>
          </section>
          <section className="panel console-panel">
            <h2>Verification notes</h2>
            <ul className="highlight-list">
              <li>Verified providers can list tools in the directory.</li>
              <li>Suspended providers remain in records but cannot publish.</li>
              <li>Provider name must match the seller field on a listing.</li>
            </ul>
            <button className="btn-ghost" onClick={() => go('admin-home')}>Back to console</button>
          </section>
        </div>
      </section>

      <section className={'view' + (view === 'admin-placement' ? ' active' : '')}>
        <div className="view-head"><h1>Editorial placements</h1><p>Choose what buyers see in Recommended, Trending and Top tools</p></div>
        <div className="tool-note">Order matters: the first tool appears first in that buyer-facing section. Changes are visible immediately in the buyer app.</div>
        <div className="placement-grid">
          {Object.entries(placements).map(([key, ids]) => (
            <section className="panel console-panel" key={key}>
              <div className="panel-head"><div><h2>{slotLabels[key] || key}</h2><p>{ids.length} tools in this slot</p></div></div>
              <div className="placement-slot">
                {ids.map((id, i) => {
                  const p = live.find((x) => x.id === id);
                  return (
                    <div className="placement-item" key={id}>
                      <span className="rank-num">#{i + 1}</span>
                      <span>{p ? p.emoji + ' ' + p.name : '⚠ ' + id}</span>
                      <div className="action-row">
                        <button className="mini-btn" onClick={() => movePlacement(key, i, -1)}>↑</button>
                        <button className="mini-btn" onClick={() => movePlacement(key, i, 1)}>↓</button>
                        <button className="mini-btn" onClick={() => setPlacements((prev) => ({ ...prev, [key]: prev[key].filter((x) => x !== id) }))}>Remove</button>
                      </div>
                    </div>
                  );
                })}
                {!ids.length && <p className="muted">Empty — buyers will see an automatic fallback.</p>}
              </div>
              <div className="inline-form">
                <select value={placementChoice[key] || ''} onChange={(e) => setPlacementChoice((prev) => ({ ...prev, [key]: e.target.value }))} aria-label={'Add tool to ' + key}>
                  <option value="">Choose a live tool…</option>
                  {live.filter((p) => !ids.includes(p.id)).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
                <button className="btn-small btn-primary" onClick={() => addPlacement(key)}>Add</button>
              </div>
            </section>
          ))}
        </div>
      </section>

      <section className={'view' + (view === 'admin-content' ? ' active' : '')}>
        <div className="view-head"><h1>Content management</h1><p>Articles, tutorials, toolkits and learning resources</p></div>
        <div className="tool-note">Content edits appear immediately in the buyer Learning centre. Only administrators can publish or remove learning resources.</div>
        <div className="console-grid">
          <section className="panel console-panel">
            <div className="panel-head"><div><h2>Articles</h2><p>{learningArticles.length} resources</p></div></div>
            <form className="console-form" onSubmit={(e) => {
              e.preventDefault();
              if (!articleForm.title.trim() || !articleForm.body.trim()) return;
              const article = { id: 'art-' + Date.now().toString(36), title: articleForm.title.trim(), tag: articleForm.tag, author: articleForm.author, body: articleForm.body.trim(), minutes: Math.max(1, Math.round(articleForm.body.split(/\s+/).length / 180)), date: new Date().toISOString().slice(0, 10), status: 'published' };
              setLearningArticles((prev) => [article, ...prev]);
              setArticleForm({ title: '', tag: 'Guide', author: 'Chronicle Editorial', body: '' });
              logAudit('Article published', article.title, article.tag);
              pushToast('✓ Article published to the Learning centre');
            }}>
              <Field label="Title"><input value={articleForm.title} onChange={(e) => setArticleForm({ ...articleForm, title: e.target.value })} placeholder="Article headline" /></Field>
              <div className="editor-grid">
                <Field label="Tag"><input value={articleForm.tag} onChange={(e) => setArticleForm({ ...articleForm, tag: e.target.value })} /></Field>
                <Field label="Author"><input value={articleForm.author} onChange={(e) => setArticleForm({ ...articleForm, author: e.target.value })} /></Field>
              </div>
              <label className="editor-field"><span>Body</span><textarea value={articleForm.body} onChange={(e) => setArticleForm({ ...articleForm, body: e.target.value })} placeholder="Write the article..." /></label>
              <button className="btn-small btn-primary" type="submit">Publish article</button>
            </form>
            <div className="rank-list" style={{ marginTop: 14 }}>
              {learningArticles.map((a) => (
                <div className="rank-row" key={a.id}>
                  <div className="rank-info"><strong>{a.title}</strong><small>{a.tag} · {a.author} · {a.date} · <StatusPill status={a.status || 'published'} /></small></div>
                  <div className="action-row">
                    <button className="mini-btn" onClick={() => { const next = (a.status || 'published') === 'published' ? 'hidden' : 'published'; setLearningArticles((prev) => prev.map((x) => x.id === a.id ? { ...x, status: next } : x)); logAudit(next === 'hidden' ? 'Article hidden' : 'Article published', a.title); }}>{(a.status || 'published') === 'published' ? 'Hide' : 'Publish'}</button>
                    <button className="mini-btn" onClick={() => { setLearningArticles((prev) => prev.filter((x) => x.id !== a.id)); logAudit('Article removed', a.title); }}>Delete</button>
                  </div>
                </div>
              ))}
              {!learningArticles.length && <p className="muted">No articles yet.</p>}
            </div>
          </section>

          <section className="panel console-panel">
            <div className="panel-head"><div><h2>Tutorials & toolkits</h2><p>Step-by-step guides and curated collections</p></div></div>
            <div className="rank-list">
              {learningTutorials.map((t) => (
                <div className="rank-row" key={t.id}>
                  <div className="rank-info"><strong>{t.title}</strong><small>{t.level} · {t.minutes} min · {t.steps.length} steps</small></div>
                  <button className="mini-btn" onClick={() => { setLearningTutorials((prev) => prev.filter((x) => x.id !== t.id)); logAudit('Tutorial removed', t.title); }}>Remove</button>
                </div>
              ))}
              {!learningTutorials.length && <p className="muted">No tutorials yet.</p>}
            </div>
            <div className="panel-head" style={{ marginTop: 18 }}><div><h2>Collections</h2><p>{learningToolkits.length} toolkits</p></div></div>
            <div className="rank-list">
              {learningToolkits.map((k) => (
                <div className="rank-row" key={k.id}>
                  <div className="rank-info"><strong>{k.name}</strong><small>{k.audience} · {k.toolIds.length} tools · {k.curatedBy}</small></div>
                  <button className="mini-btn" onClick={() => { setLearningToolkits((prev) => prev.filter((x) => x.id !== k.id)); logAudit('Toolkit removed', k.name); }}>Remove</button>
                </div>
              ))}
              {!learningToolkits.length && <p className="muted">No collections yet.</p>}
            </div>
          </section>
        </div>
      </section>

      <section className={'view' + (view === 'admin-complaints' ? ' active' : '')}>
        <div className="view-head"><h1>Complaints & disputes</h1><p>Traceable handling of marketplace complaints and appeals</p></div>
        <div className="tool-note">Every status change is recorded in the audit log so decisions can be reviewed later.</div>
        <div className="console-grid">
          <section className="panel console-panel">
            <div className="panel-head"><div><h2>Log a complaint</h2><p>Record a buyer, provider or public complaint</p></div></div>
            <form className="console-form" onSubmit={(e) => {
              e.preventDefault();
              if (!complaintForm.subject.trim() || !complaintForm.detail.trim()) return;
              const item = { id: 'cmp-' + Date.now().toString(36), subject: complaintForm.subject.trim(), from: complaintForm.from.trim() || 'Anonymous', type: complaintForm.type, status: 'open', date: new Date().toISOString().slice(0, 10), detail: complaintForm.detail.trim(), resolution: '' };
              setComplaints((prev) => [item, ...prev]);
              setComplaintForm({ subject: '', from: '', type: 'Tool issue', detail: '' });
              logAudit('Complaint logged', item.subject, item.type);
              pushToast('✓ Complaint recorded');
            }}>
              <Field label="Subject"><input value={complaintForm.subject} onChange={(e) => setComplaintForm({ ...complaintForm, subject: e.target.value })} /></Field>
              <div className="editor-grid">
                <Field label="From"><input value={complaintForm.from} onChange={(e) => setComplaintForm({ ...complaintForm, from: e.target.value })} placeholder="email or name" /></Field>
                <Field label="Type"><select value={complaintForm.type} onChange={(e) => setComplaintForm({ ...complaintForm, type: e.target.value })}><option>Tool issue</option><option>Listing accuracy</option><option>Billing</option><option>Review dispute</option><option>Account access</option></select></Field>
              </div>
              <label className="editor-field"><span>Detail</span><textarea value={complaintForm.detail} onChange={(e) => setComplaintForm({ ...complaintForm, detail: e.target.value })} /></label>
              <button className="btn-small btn-primary" type="submit">Record complaint</button>
            </form>
          </section>
          <section className="panel console-panel">
            <div className="panel-head"><div><h2>Open cases</h2><p>{complaints.filter((c) => c.status !== 'resolved').length} unresolved</p></div></div>
            <div className="rank-list">
              {complaints.map((c) => (
                <div className="rank-row" key={c.id}>
                  <div className="rank-info" style={{ width: '100%' }}>
                    <strong>{c.subject}</strong>
                    <small>{c.from} · {c.type} · {c.date} · <StatusPill status={c.status} /></small>
                    <p className="muted" style={{ margin: '6px 0' }}>{c.detail}</p>
                    {c.resolution && <p className="provider-reply"><strong>Resolution:</strong> {c.resolution}</p>}
                    <div className="action-row">
                      <button className="mini-btn" onClick={() => { setComplaints((prev) => prev.map((x) => x.id === c.id ? { ...x, status: 'investigating' } : x)); logAudit('Complaint investigating', c.subject, c.from); }}>Investigate</button>
                      <button className="mini-btn" onClick={() => { const resolution = window.prompt('Resolution note', c.resolution || '') ?? ''; if (!resolution.trim()) return; setComplaints((prev) => prev.map((x) => x.id === c.id ? { ...x, status: 'resolved', resolution: resolution.trim() } : x)); logAudit('Complaint resolved', c.subject, resolution.trim()); }}>Resolve</button>
                      <button className="mini-btn" onClick={() => { setComplaints((prev) => prev.map((x) => x.id === c.id ? { ...x, status: 'open' } : x)); logAudit('Complaint reopened', c.subject, c.from); }}>Reopen</button>
                    </div>
                  </div>
                </div>
              ))}
              {!complaints.length && <p className="muted">No complaints recorded.</p>}
            </div>
          </section>
        </div>
      </section>

      <section className={'view' + (view === 'admin-reports' ? ' active' : '')}>
        <div className="view-head"><h1>Reports & analytics</h1><p>Usage, adoption and engagement across the marketplace</p></div>
        <div className="metrics">
          <Metric label="Total views" value={Object.values(productStats).reduce((n, s) => n + (s.views || 0), 0)} note="All listings" />
          <Metric label="Orders" value={orders.length} note={money(revenue, prefs.currency) + ' recorded'} />
          <Metric label="Live tools" value={live.length} note={`${catalog.length} catalog records`} />
          <Metric label="Community needs" value={needs.length} note={`${needs.reduce((n, x) => n + (x.votes || 0), 0)} votes cast`} />
          <Metric label="Discussions" value={discussions.length} note={`${discussions.reduce((n, d) => n + (d.replies || []).length, 0)} replies`} />
          <Metric label="Audit events" value={auditLogs.length} note="Administrative actions" />
        </div>
        <div className="console-grid" style={{ marginTop: 18 }}>
          <section className="panel console-panel">
            <div className="panel-head"><div><h2>Category adoption</h2><p>Listings and views by category</p></div>
              <button className="mini-btn" onClick={() => downloadCSV(categories.map((c) => ({ category: c.name, tools: catalog.filter((p) => p.cat === c.name).length, views: catalog.filter((p) => p.cat === c.name).reduce((n, p) => n + (productStats[p.id]?.views || 0), 0), orders: catalog.filter((p) => p.cat === c.name).reduce((n, p) => n + (productStats[p.id]?.orders || 0), 0) })), 'chronicle-categories.csv', pushToast)}>Export CSV</button>
            </div>
            <div className="table-wrap"><table>
              <thead><tr><th>Category</th><th>Tools</th><th>Views</th><th>Orders</th></tr></thead>
              <tbody>{categories.map((c) => {
                const tools = catalog.filter((p) => p.cat === c.name);
                return <tr key={c.name}><td>{c.emoji} {c.name}</td><td>{tools.length}</td><td>{tools.reduce((n, p) => n + (productStats[p.id]?.views || 0), 0)}</td><td>{tools.reduce((n, p) => n + (productStats[p.id]?.orders || 0), 0)}</td></tr>;
              })}</tbody>
            </table></div>
          </section>
          <section className="panel console-panel">
            <div className="panel-head"><div><h2>Top tools by engagement</h2><p>Views, saves and orders</p></div>
              <button className="mini-btn" onClick={() => downloadCSV([...live].sort((a, b) => ((productStats[b.id]?.views || 0) + (productStats[b.id]?.orders || 0) * 5) - ((productStats[a.id]?.views || 0) + (productStats[a.id]?.orders || 0) * 5)).map((p) => ({ tool: p.name, seller: p.seller, views: productStats[p.id]?.views || 0, saves: productStats[p.id]?.saves || 0, orders: productStats[p.id]?.orders || 0 })), 'chronicle-engagement.csv', pushToast)}>Export CSV</button>
            </div>
            <div className="table-wrap"><table>
              <thead><tr><th>Tool</th><th>Views</th><th>Saves</th><th>Orders</th></tr></thead>
              <tbody>{[...live].sort((a, b) => (productStats[b.id]?.orders || 0) - (productStats[a.id]?.orders || 0)).slice(0, 8).map((p) => <tr key={p.id}><td>{p.emoji} {p.name}</td><td>{productStats[p.id]?.views || 0}</td><td>{productStats[p.id]?.saves || 0}</td><td>{productStats[p.id]?.orders || 0}</td></tr>)}</tbody>
            </table></div>
          </section>
        </div>
      </section>

      <section className={'view' + (view === 'admin-audit' ? ' active' : '')}>
        <div className="view-head"><h1>Audit logs</h1><p>Traceable record of approvals, rejections and sensitive actions</p></div>
        <div className="tool-note">The {auditLogs.length} most recent administrative actions are kept on this device. Export a copy for a review or appeal.</div>
        <section className="panel console-panel">
          <div className="panel-head"><div><h2>Action history</h2><p>{auditLogs.length} events</p></div>
            <button className="mini-btn" onClick={() => downloadCSV(auditLogs.map((l) => ({ at: l.at, actor: l.actor, action: l.action, target: l.target, detail: l.detail })), 'chronicle-audit.csv', pushToast)}>Export CSV</button>
          </div>
          <div className="table-wrap"><table>
            <thead><tr><th>When</th><th>Actor</th><th>Action</th><th>Target</th><th>Detail</th></tr></thead>
            <tbody>{auditLogs.map((l) => <tr key={l.id}><td>{new Date(l.at).toLocaleString()}</td><td>{l.actor}</td><td>{l.action}</td><td>{l.target}</td><td>{l.detail}</td></tr>)}
            {!auditLogs.length && <tr><td colSpan="5" className="muted">No actions recorded yet. Approve a listing or change a role to start the log.</td></tr>}</tbody>
          </table></div>
        </section>
      </section>

      <section className={'view' + (view === 'admin-announcements' ? ' active' : '')}>
        <div className="view-head"><h1>Notifications & announcements</h1><p>Platform-wide messages for marketplace users</p></div>
        <div className="console-grid">
          <section className="panel console-panel">
            <div className="panel-head"><div><h2>New announcement</h2><p>Draft now, send when ready</p></div></div>
            <form className="console-form" onSubmit={(e) => {
              e.preventDefault();
              if (!announcementForm.title.trim() || !announcementForm.body.trim()) return;
              const item = { id: 'ann-' + Date.now().toString(36), title: announcementForm.title.trim(), audience: announcementForm.audience, status: 'draft', date: new Date().toISOString().slice(0, 10), body: announcementForm.body.trim() };
              setAnnouncements((prev) => [item, ...prev]);
              setAnnouncementForm({ title: '', audience: 'all', body: '' });
              logAudit('Announcement drafted', item.title, item.audience);
              pushToast('✓ Announcement saved as draft');
            }}>
              <Field label="Title"><input value={announcementForm.title} onChange={(e) => setAnnouncementForm({ ...announcementForm, title: e.target.value })} /></Field>
              <Field label="Audience"><select value={announcementForm.audience} onChange={(e) => setAnnouncementForm({ ...announcementForm, audience: e.target.value })}><option value="all">All users</option><option value="buyer">Farmers & buyers</option><option value="provider">Providers</option><option value="admin">Administrators</option></select></Field>
              <label className="editor-field"><span>Message</span><textarea value={announcementForm.body} onChange={(e) => setAnnouncementForm({ ...announcementForm, body: e.target.value })} /></label>
              <button className="btn-small btn-primary" type="submit">Save draft</button>
            </form>
          </section>
          <section className="panel console-panel">
            <div className="panel-head"><div><h2>Announcements</h2><p>{announcements.length} messages</p></div></div>
            <div className="rank-list">
              {announcements.map((a) => (
                <div className="rank-row" key={a.id}>
                  <div className="rank-info" style={{ width: '100%' }}>
                    <strong>{a.title}</strong>
                    <small>{a.audience} · {a.date} · <StatusPill status={a.status} /></small>
                    <p className="muted" style={{ margin: '6px 0' }}>{a.body}</p>
                    <div className="action-row">
                      {a.status !== 'sent'
                        ? <button className="mini-btn" onClick={() => { setAnnouncements((prev) => prev.map((x) => x.id === a.id ? { ...x, status: 'sent', date: new Date().toISOString().slice(0, 10) } : x)); broadcastAnnouncement?.(a); pushToast('✓ Announcement sent'); }}>Send</button>
                        : <button className="mini-btn" onClick={() => setAnnouncements((prev) => prev.map((x) => x.id === a.id ? { ...x, status: 'draft' } : x))}>Move to draft</button>}
                      <button className="mini-btn" onClick={() => { setAnnouncements((prev) => prev.filter((x) => x.id !== a.id)); logAudit('Announcement removed', a.title); }}>Delete</button>
                    </div>
                  </div>
                </div>
              ))}
              {!announcements.length && <p className="muted">No announcements yet.</p>}
            </div>
          </section>
        </div>
      </section>


      <AdminGrowthView
        active={view === 'admin-growth'} catalog={catalog} productStats={productStats}
        referrals={referrals} plans={plans} setPlans={setPlans}
        sponsorships={sponsorships} setSponsorships={setSponsorships}
        accounts={accounts} partnerKeys={partnerKeys} setPartnerKeys={setPartnerKeys}
        integrations={integrations} setIntegrations={setIntegrations}
        institutions={institutions} distributions={distributions} needs={needs}
        prefs={prefs} pushToast={pushToast} logAudit={logAudit} go={go}
      />

      <AdminInfrastructureView
        active={view === 'admin-infrastructure'} catalog={catalog} categories={categories}
        providers={providers} reviews={reviews} orders={orders} accounts={accounts}
        plans={plans} partnerKeys={partnerKeys} integrations={integrations}
        institutions={institutions} distributions={distributions} auditLogs={auditLogs}
        needs={needs} extras={extras} offlinePack={offlinePack}
        analyticsEvents={analyticsEvents} setAnalyticsEvents={setAnalyticsEvents}
        notificationOutbox={notificationOutbox} setNotificationOutbox={setNotificationOutbox}
        currentAccount={currentAccount} pushToast={pushToast} logAudit={logAudit} go={go}
      />

      <AdminTrustView
        active={view === 'admin-trust'}
        catalog={catalog}
        verification={toolVerification}
        setVerification={setToolVerification}
        availability={toolAvailability}
        setAvailability={setToolAvailability}
        updates={toolUpdates}
        setUpdates={setToolUpdates}
        toolReports={toolReports}
        setToolReports={setToolReports}
        reviewReports={reviewReports}
        setReviewReports={setReviewReports}
        reviews={reviews}
        setReviews={setReviews}
        providers={providers}
        setProviders={setProviders}
        openProduct={openProduct}
        go={go}
        pushToast={pushToast}
      />

      <AccountView {...accountProps} active={view === 'admin-account'} role="admin" />

      <AdminAccountsView
        active={view === 'admin-accounts'}
        accounts={accounts}
        currentAccount={currentAccount}
        onVerify={onVerifyAccount}
        onSetRole={onSetAccountRole}
        onToggleStatus={onToggleAccountStatus}
        onProvisionOwner={onProvisionOwner}
        onGo={go}
        pushToast={pushToast}
      />

      <section className={'view' + (view === 'admin-accounts' ? ' active' : '')}>
        <div className="view-head"><h1>Role permissions</h1><p>Administrator, provider and organisation access boundaries</p></div>
        <div className="tool-note">Administrator permissions are separate from provider and organisation permissions. Providers can only manage their own organisation, tools and reviews.</div>
        <div className="table-wrap"><table>
          <thead><tr><th>Role</th><th>Permissions</th></tr></thead>
          <tbody>{PERMISSION_MATRIX.map((row) => (
            <tr key={row.role}><td><strong>{row.role}</strong></td><td><div className="action-row wrap">{row.permissions.map((perm) => <span className="pill" key={perm}>{perm}</span>)}</div></td></tr>
          ))}</tbody>
        </table></div>
      </section>

      <AdminSettings
        active={view === 'admin-settings'}
        marketConfig={marketConfig}
        setMarketConfig={setMarketConfig}
        onReset={onReset}
        onGo={go}
        pushToast={pushToast}
      />
    </>
  );
}

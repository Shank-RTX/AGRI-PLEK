import React, { useMemo, useState } from 'react';
import { Metric, StatusPill, money } from '../../ui.jsx';
import {
  SUBSCRIPTION_PLANS, conversionFunnel, maskKey, opportunityAnalytics,
  planById, providerPlanId, referralSummary, subscriptionSummary
} from '../../phase8.js';

export function AdminGrowthView({
  active, catalog = [], productStats = {}, referrals = [], plans = {}, setPlans,
  sponsorships = {}, setSponsorships, accounts = [], partnerKeys = [], setPartnerKeys,
  integrations = [], setIntegrations, institutions = [], distributions = [], needs = [],
  prefs, pushToast, logAudit = () => {}, go
}) {
  const live = useMemo(() => catalog.filter((product) => product.status === 'live'), [catalog]);
  const funnel = useMemo(() => conversionFunnel(productStats), [productStats]);
  const referral = useMemo(() => referralSummary(referrals), [referrals]);
  const opportunity = useMemo(() => opportunityAnalytics(needs, live), [needs, live]);
  const subscriptions = useMemo(() => subscriptionSummary(plans, accounts), [plans, accounts]);
  const sponsoredTools = live.filter((product) => sponsorships[product.id]);
  const [filter, setFilter] = useState('all');

  function toggleSponsorship(product) {
    setSponsorships?.((prev) => {
      const next = { ...prev };
      if (next[product.id]) delete next[product.id];
      else next[product.id] = planById(providerPlanId(plans, product.seller)).id === 'institution' ? 'institution' : 'growth';
      return next;
    });
    logAudit(sponsorships[product.id] ? 'Sponsorship removed' : 'Sponsorship added', product.name, product.seller);
    pushToast(sponsorships[product.id] ? 'Sponsorship removed' : '✓ Sponsored label added');
  }

  function setProviderPlan(account, planId) {
    setPlans?.((prev) => ({ ...prev, [account.id]: planId }));
    logAudit('Provider plan changed', account.profile?.name || account.email || account.id, planId);
    pushToast('✓ Plan updated to ' + planById(planId).name);
  }

  function revokeKey(key) {
    setPartnerKeys?.((prev) => prev.map((entry) => entry.id === key.id ? { ...entry, status: 'revoked', lastUsed: entry.lastUsed } : entry));
    logAudit('Partner API key revoked', key.label, key.provider);
    pushToast('Key revoked');
  }

  function rotateKey(key) {
    setPartnerKeys?.((prev) => prev.map((entry) => entry.id === key.id
      ? { ...entry, key: 'chr_live_demo_' + Math.random().toString(36).slice(2, 12), status: 'active', lastUsed: 'never' }
      : entry));
    logAudit('Partner API key rotated', key.label, key.provider);
    pushToast('✓ Key rotated — old key invalid');
  }

  function toggleIntegration(entry) {
    setIntegrations?.((prev) => prev.map((item) => item.id === entry.id
      ? { ...item, status: item.status === 'connected' ? 'available' : 'connected' }
      : item));
    logAudit(entry.status === 'connected' ? 'Integration paused' : 'Integration enabled', entry.name, entry.vendor);
    pushToast(entry.status === 'connected' ? 'Integration paused' : '✓ Integration enabled (simulated)');
  }

  const providerRows = subscriptions.rows.filter((row) => filter === 'all' || providerPlanId(plans, row.account.id) === filter);

  return (
    <section className={'view growth-page' + (active ? ' active' : '')}>
      <div className="view-head">
        <h1>Monetisation &amp; partnerships</h1>
        <p>Provider plans, paid placements, referral performance and partner access</p>
      </div>

      <div className="tool-note">
        The farmer side stays free. Revenue is simulated from provider plans and paid placements. Sponsored tools always carry a label
        and never replace organic ranking. No card data is stored in this demo.
      </div>

      <div className="metrics">
        <Metric label="Simulated MRR" value={money(subscriptions.mrr, prefs?.currency || 'USD')} note={subscriptions.paying + ' paying providers'} />
        <Metric label="Discovery → usage" value={funnel.conversion + '%'} note="Platform-wide product opens to orders" />
        <Metric label="Referrals" value={referral.total} note="Tracked arrivals" />
        <Metric label="Sponsored tools" value={sponsoredTools.length} note="Clearly labelled for buyers" />
      </div>

      <div className="section-head"><div><h2>Sponsored placements</h2><p>Paid visibility is separate from editorial slots and organic ranking</p></div></div>
      <section className="panel console-panel">
        <div className="tool-note">Use this table for paid visibility. Editorial front-page slots stay under “Featured content”. Buyers see a “Sponsored” label on the listing card.</div>
        <div className="table-wrap"><table>
          <thead><tr><th>Tool</th><th>Provider</th><th>Plan</th><th>Status</th><th></th></tr></thead>
          <tbody>{live.map((product) => (
            <tr key={product.id}>
              <td>{product.emoji} {product.name}</td>
              <td>{product.seller}</td>
              <td>{sponsorships[product.id] || 'Organic'}</td>
              <td>{sponsorships[product.id] ? <StatusPill status="Sponsored" /> : <StatusPill status="Organic" />}</td>
              <td><button className="mini-btn" type="button" onClick={() => toggleSponsorship(product)}>{sponsorships[product.id] ? 'Remove sponsor' : 'Mark sponsored'}</button></td>
            </tr>
          ))}</tbody>
        </table></div>
      </section>

      <div className="section-head"><div><h2>Provider subscriptions</h2><p>Free listings remain free; paid plans add visibility and insight</p></div></div>
      <section className="panel console-panel">
        <div className="finder-chips" style={{ marginBottom: 10 }}>
          <button className={'chip small' + (filter === 'all' ? ' active' : '')} onClick={() => setFilter('all')}>All providers</button>
          {SUBSCRIPTION_PLANS.map((plan) => <button key={plan.id} className={'chip small' + (filter === plan.id ? ' active' : '')} onClick={() => setFilter(plan.id)}>{plan.name}</button>)}
        </div>
        <div className="table-wrap"><table>
          <thead><tr><th>Account</th><th>Role</th><th>Plan</th><th>Simulated price</th><th>Change plan</th></tr></thead>
          <tbody>{providerRows.map(({ account, plan }) => (
            <tr key={account.id}>
              <td><strong>{account.profile?.name || account.email}</strong><br /><small className="muted">{account.email}</small></td>
              <td>{account.role}</td>
              <td><StatusPill status={plan.name} /></td>
              <td>{plan.price ? money(plan.price, prefs?.currency || 'USD') + '/mo' : 'Free'}</td>
              <td>
                <select value={providerPlanId(plans, account.id)} onChange={(e) => setProviderPlan(account, e.target.value)} aria-label={'Plan for ' + (account.profile?.name || account.email)}>
                  {SUBSCRIPTION_PLANS.map((entry) => <option key={entry.id} value={entry.id}>{entry.name}</option>)}
                </select>
              </td>
            </tr>
          ))}{!providerRows.length && <tr><td colSpan="5" className="muted">No providers match this plan.</td></tr>}</tbody>
        </table></div>
        <p className="muted" style={{ fontSize: '.74rem' }}>Plan changes are local activations. A real deployment would route payment through a provider such as PayFast/Stripe and keep invoices server-side.</p>
      </section>

      <div className="section-head"><div><h2>Referral &amp; conversion analytics</h2><p>Discovery-to-usage across the marketplace</p></div></div>
      <div className="console-grid">
        <section className="panel console-panel">
          <div className="panel-head"><div><h2>Funnel</h2><p>Aggregate platform behaviour</p></div></div>
          <div className="funnel">
            {funnel.stages.map((stage) => {
              const max = Math.max(1, ...funnel.stages.map((entry) => entry.value));
              return (
                <div className="funnel-row" key={stage.id}>
                  <div className="funnel-label"><strong>{stage.label}</strong><small>{stage.note}</small></div>
                  <div className="funnel-bar"><span style={{ width: Math.max(4, Math.round((stage.value / max) * 100)) + '%' }} /></div>
                  <div className="funnel-value">{stage.value}</div>
                </div>
              );
            })}
          </div>
          <p className="muted" style={{ fontSize: '.74rem' }}>Save rate {funnel.saveRate}% · cart rate {funnel.cartRate}% · usage rate {funnel.usageRate}%.</p>
        </section>
        <section className="panel console-panel">
          <div className="panel-head"><div><h2>Referral sources</h2><p>{referral.total} tracked arrivals</p></div></div>
          <div className="rank-list">
            {referral.bySource.map(([source, count]) => (
              <div className="rank-row" key={source}><div className="rank-info"><strong>{source.replace(/-/g, ' ')}</strong><small>Tracked arrival</small></div><span className="rank-price">{count}</span></div>
            ))}{!referral.bySource.length && <div className="rank-row muted">No referrals tracked yet.</div>}
          </div>
          <button className="btn-ghost btn-small" type="button" onClick={() => go('admin-reports')}>Open reports &amp; CSV exports</button>
        </section>
      </div>

      <div className="section-head"><div><h2>Partner API</h2><p>Scoped read access and lead submission for institutions</p></div></div>
      <section className="panel console-panel">
        <div className="table-wrap"><table>
          <thead><tr><th>Provider</th><th>Label</th><th>Key</th><th>Scopes</th><th>Status</th><th></th></tr></thead>
          <tbody>{partnerKeys.map((key) => (
            <tr key={key.id}>
              <td>{key.provider}</td>
              <td>{key.label}</td>
              <td><code className="api-key">{maskKey(key.key)}</code></td>
              <td>{key.scopes.join(', ')}</td>
              <td><StatusPill status={key.status === 'active' ? 'Active' : 'Revoked'} /></td>
              <td className="action-row">
                <button className="mini-btn" type="button" onClick={() => rotateKey(key)}>Rotate</button>
                <button className="mini-btn" type="button" onClick={() => revokeKey(key)} disabled={key.status !== 'active'}>Revoke</button>
              </td>
            </tr>
          ))}{!partnerKeys.length && <tr><td colSpan="6" className="muted">No partner keys issued.</td></tr>}</tbody>
        </table></div>
        <p className="muted" style={{ fontSize: '.74rem' }}>The API is simulated locally. Real keys would be server-side, rate-limited and audited.</p>
      </section>

      <div className="section-head"><div><h2>External integrations</h2><p>Weather, messaging, learning and provider-hosted payments</p></div></div>
      <section className="panel console-panel">
        <div className="table-wrap"><table>
          <thead><tr><th>Integration</th><th>Vendor</th><th>Category</th><th>Status</th><th></th></tr></thead>
          <tbody>{integrations.map((entry) => (
            <tr key={entry.id}>
              <td>{entry.name}</td>
              <td>{entry.vendor}</td>
              <td>{entry.category}</td>
              <td><StatusPill status={entry.status === 'connected' ? 'Connected' : 'Available'} /></td>
              <td><button className="mini-btn" type="button" onClick={() => toggleIntegration(entry)}>{entry.status === 'connected' ? 'Pause' : 'Enable'}</button></td>
            </tr>
          ))}{!integrations.length && <tr><td colSpan="5" className="muted">No integrations configured.</td></tr>}</tbody>
        </table></div>
      </section>

      <div className="section-head"><div><h2>Institutional accounts</h2><p>Cooperatives, universities and NGOs distributing toolkits</p></div></div>
      <div className="console-grid">
        <section className="panel console-panel">
          <div className="panel-head"><div><h2>Institutions</h2><p>{institutions.length} active</p></div></div>
          <div className="table-wrap"><table>
            <thead><tr><th>Organisation</th><th>Type</th><th>Region</th><th>Seats</th><th>Distributed</th><th>Status</th></tr></thead>
            <tbody>{institutions.map((entry) => (
              <tr key={entry.id}><td><strong>{entry.name}</strong></td><td>{entry.type}</td><td>{entry.region}</td><td>{entry.seats}</td><td>{entry.toolkitsDistributed}</td><td><StatusPill status={entry.status} /></td></tr>
            ))}{!institutions.length && <tr><td colSpan="6" className="muted">No institutional accounts yet.</td></tr>}</tbody>
          </table></div>
        </section>
        <section className="panel console-panel">
          <div className="panel-head"><div><h2>Bulk distribution log</h2><p>{distributions.length} sends recorded</p></div></div>
          <div className="rank-list">
            {distributions.slice(0, 8).map((entry) => (
              <div className="rank-row" key={entry.id}>
                <div className="rank-info"><strong>{entry.toolkitName}</strong><small>{entry.channel} · {entry.audience} · {entry.at}</small></div>
                <span className="rank-price">{entry.count}</span>
              </div>
            ))}{!distributions.length && <div className="rank-row muted">No distribution activity yet.</div>}
          </div>
        </section>
      </div>

      <div className="section-head"><div><h2>Developer opportunity analytics</h2><p>Where farmer demand is strongest</p></div></div>
      <div className="console-grid">
        <section className="panel console-panel">
          <div className="panel-head"><div><h2>Top unmet needs</h2><p>{opportunity.open} open · {opportunity.votes} votes</p></div><button className="mini-btn" onClick={() => go('admin-content')}>Manage needs</button></div>
          <div className="rank-list">
            {opportunity.top.map((need) => (
              <div className="rank-row" key={need.id}><div className="rank-info"><strong>{need.title}</strong><small>{need.crop} · {need.region} · {need.votes} votes</small></div></div>
            ))}{!opportunity.top.length && <div className="rank-row muted">No unmet needs recorded.</div>}
          </div>
        </section>
        <section className="panel console-panel">
          <div className="panel-head"><div><h2>Demand clusters</h2><p>By crop and region</p></div></div>
          <div className="rank-list">
            {opportunity.byCrop.map(([crop, count]) => <div className="rank-row" key={crop}><div className="rank-info"><strong>{crop}</strong><small>{count} open needs</small></div><span className="rank-price">{count}</span></div>)}
          </div>
        </section>
      </div>
    </section>
  );
}

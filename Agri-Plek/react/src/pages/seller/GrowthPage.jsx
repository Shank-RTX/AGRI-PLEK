import React, { useMemo, useState } from 'react';
import { Field, Metric, StatusPill } from '../../ui.jsx';
import {
  PARTNER_SCOPES, SUBSCRIPTION_PLANS, commissionNote, conversionFunnel,
  makeDistribution, makePartnerKey, maskKey, opportunityAnalytics, planById,
  providerPlanId, referralSummary
} from '../../phase8.js';

function Funnel({ funnel }) {
  const max = Math.max(1, ...funnel.stages.map((stage) => stage.value));
  return (
    <div className="funnel">
      {funnel.stages.map((stage) => (
        <div className="funnel-row" key={stage.id}>
          <div className="funnel-label"><strong>{stage.label}</strong><small>{stage.note}</small></div>
          <div className="funnel-bar"><span style={{ width: Math.max(4, Math.round((stage.value / max) * 100)) + '%' }} /></div>
          <div className="funnel-value">{stage.value}</div>
        </div>
      ))}
      <p className="muted funnel-note">Discovery → usage conversion: <strong>{funnel.conversion}%</strong> of product-page opens reach checkout. Sponsored placement does not change these numbers.</p>
    </div>
  );
}

export function ProviderGrowthView({
  active, currentAccount, providerOrg, products = [], productStats = {}, referrals = [],
  plans = {}, setPlans, sponsorships = {}, setSponsorships,
  partnerKeys = [], setPartnerKeys, integrations = [], setIntegrations,
  distributions = [], setDistributions, toolkits = [], needs = [], prefs, go, pushToast
}) {
  const accountId = currentAccount?.id || '';
  const planId = providerPlanId(plans, accountId);
  const plan = planById(planId);
  const ids = useMemo(() => new Set(products.map((p) => p.id)), [products]);
  const funnel = useMemo(() => conversionFunnel(productStats, ids), [productStats, ids]);
  const referral = useMemo(() => referralSummary(referrals, ids), [referrals, ids]);
  const opportunity = useMemo(() => opportunityAnalytics(needs, products), [needs, products]);
  const myKeys = partnerKeys.filter((key) => key.accountId === accountId);
  const myIntegrations = integrations.filter((entry) => entry.accountId === accountId);
  const myDistributions = distributions.filter((entry) => entry.accountId === accountId);
  const sponsoredTools = products.filter((p) => sponsorships[p.id]);
  const institution = planId === 'institution' || /NGO|University|Cooperative|Organisation/i.test(providerOrg?.type || '');

  const [keyForm, setKeyForm] = useState({ label: 'Field integration', scopes: ['catalog.read', 'analytics.read'] });
  const [revealed, setRevealed] = useState({});
  const [distribution, setDistribution] = useState({
    toolkitId: toolkits[0]?.id || '', channel: 'WhatsApp link', audience: 'Smallholder farmers', count: 25
  });

  function choosePlan(nextId) {
    if (nextId === planId) return;
    setPlans?.((prev) => ({ ...prev, [accountId]: nextId }));
    const nextPlan = planById(nextId);
    pushToast(nextPlan.price === 0
      ? '✓ Moved to the free listing plan'
      : '✓ ' + nextPlan.name + ' activated — simulated invoice only');
  }

  function toggleScope(scope) {
    setKeyForm((prev) => ({
      ...prev,
      scopes: prev.scopes.includes(scope) ? prev.scopes.filter((s) => s !== scope) : [...prev.scopes, scope]
    }));
  }

  function createKey(e) {
    e.preventDefault();
    const label = keyForm.label.trim();
    if (!label) {
      pushToast('Give the key a label first', 'warn');
      return;
    }
    if (planId === 'free') {
      pushToast('Partner API keys are available on Growth and Institution plans', 'warn');
      return;
    }
    const key = makePartnerKey({
      accountId, provider: providerOrg?.name || currentAccount?.profile?.name || 'Provider',
      label, scopes: keyForm.scopes
    });
    setPartnerKeys?.((prev) => [key, ...prev]);
    setRevealed((prev) => ({ ...prev, [key.id]: true }));
    pushToast('✓ Partner API key generated');
  }

  function revokeKey(id) {
    setPartnerKeys?.((prev) => prev.map((key) => key.id === id ? { ...key, status: 'revoked' } : key));
    pushToast('Key revoked');
  }

  async function copyKey(key) {
    try {
      await navigator.clipboard.writeText(key);
      pushToast('✓ API key copied');
    } catch {
      pushToast('Copy failed — select the key text manually', 'warn');
    }
  }

  function toggleIntegration(entry) {
    if (planId === 'free') {
      pushToast('Integrations are available on Growth and Institution plans', 'warn');
      return;
    }
    setIntegrations?.((prev) => prev.map((item) => item.id === entry.id
      ? { ...item, status: item.status === 'connected' ? 'available' : 'connected' }
      : item));
    pushToast(entry.status === 'connected' ? 'Integration paused' : '✓ Integration connected (simulated)');
  }

  function distribute(e) {
    e.preventDefault();
    if (!institution) {
      pushToast('Bulk distribution is an Institution plan feature', 'warn');
      return;
    }
    const toolkit = toolkits.find((kit) => kit.id === distribution.toolkitId) || toolkits[0];
    if (!toolkit) {
      pushToast('No toolkit selected', 'warn');
      return;
    }
    const record = makeDistribution({
      accountId, institutionId: accountId, toolkitId: toolkit.id, toolkitName: toolkit.name,
      channel: distribution.channel, audience: distribution.audience, count: distribution.count
    });
    setDistributions?.((prev) => [record, ...prev]);
    pushToast('✓ Distribution logged for ' + toolkit.name + ' · ' + record.count + ' recipients');
  }

  function sponsor(product) {
    if (planId === 'free') {
      pushToast('Featured placements need a Growth or Institution plan', 'warn');
      return;
    }
    setSponsorships?.((prev) => {
      const next = { ...prev };
      if (next[product.id]) delete next[product.id];
      else next[product.id] = planId;
      return next;
    });
    pushToast(sponsorships[product.id] ? 'Sponsorship removed' : '✓ Sponsored label added — organic ranking unchanged');
  }

  return (
    <section className={'view growth-page' + (active ? ' active' : '')}>
      <div className="view-head">
        <h1>Growth &amp; monetisation</h1>
        <p>Plans, placements, referrals and partner tools for providers</p>
      </div>

      <div className="tool-note">
        Farmer access stays free. Providers pay only for visibility, insight and distribution. Every paid placement is labelled
        “Sponsored” and never presented as an organic recommendation. This demo simulates invoices; it never collects card details.
      </div>

      <div className="metrics">
        <Metric label="Current plan" value={plan.name} note={plan.price ? '$' + plan.price + '/month simulated' : 'Free listing'} />
        <Metric label="Discovery → usage" value={funnel.conversion + '%'} note="Product opens to orders" />
        <Metric label="Referrals" value={referral.total} note="Tracked arrivals to your tools" />
        <Metric label="Sponsored tools" value={sponsoredTools.length} note="Always clearly labelled" />
      </div>

      <div className="section-head"><div><h2>Provider plans</h2><p>Upgrade only when the catalogue is already delivering value</p></div></div>
      <div className="plan-grid">
        {SUBSCRIPTION_PLANS.map((entry) => (
          <article className={'plan-card' + (entry.id === planId ? ' current' : '')} key={entry.id}>
            <div className="plan-top">
              <span className="kicker">{entry.id === 'free' ? 'Start here' : entry.id === 'growth' ? 'Most providers' : 'Institutions'}</span>
              <h3>{entry.name}</h3>
              <p className="plan-price">{entry.price ? <><strong>${entry.price}</strong><span>/{entry.period}</span></> : <strong>Free</strong>}</p>
              <p className="muted">{entry.note}</p>
            </div>
            <ul className="highlight-list">{entry.features.map((feature) => <li key={feature}>{feature}</li>)}</ul>
            <button type="button" className={'btn-small ' + (entry.id === planId ? 'btn-ghost' : 'btn-primary')} onClick={() => choosePlan(entry.id)}>
              {entry.id === planId ? 'Current plan' : 'Choose ' + entry.name}
            </button>
          </article>
        ))}
      </div>
      <p className="muted" style={{ fontSize: '.76rem' }}>{commissionNote(planId)} Referral commissions are recorded for reporting only; no money moves in this demo.</p>

      <div className="section-head"><div><h2>Discovery → usage analytics</h2><p>Only your own tools are counted</p></div></div>
      <div className="console-grid">
        <section className="panel console-panel">
          <div className="panel-head"><div><h2>Conversion funnel</h2><p>Views, shortlists, cart intent and orders</p></div></div>
          <Funnel funnel={funnel} />
        </section>
        <section className="panel console-panel">
          <div className="panel-head"><div><h2>Referral tracking</h2><p>Where interested buyers arrive from</p></div></div>
          <div className="rank-list">
            {referral.bySource.length ? referral.bySource.map(([source, count]) => (
              <div className="rank-row" key={source}>
                <div className="rank-info"><strong>{source.replace(/-/g, ' ')}</strong><small>Tracked referral source</small></div>
                <span className="rank-price">{count}</span>
              </div>
            )) : <div className="rank-row muted">No referrals tracked yet. Share a tool or toolkit link to start.</div>}
          </div>
          <p className="muted" style={{ fontSize: '.74rem' }}>Referral commissions are calculated as reporting only. Add a commission rate in the owner console when a commercial agreement exists.</p>
        </section>
      </div>

      <div className="section-head"><div><h2>Featured placements</h2><p>Optional visibility, never disguised as editorial choice</p></div></div>
      <section className="panel console-panel">
        <div className="table-wrap"><table>
          <thead><tr><th>Tool</th><th>Status</th><th>Placement label</th><th></th></tr></thead>
          <tbody>{products.map((product) => (
            <tr key={product.id}>
              <td>{product.emoji} {product.name}</td>
              <td>{sponsorships[product.id] ? <StatusPill status="Sponsored" /> : <StatusPill status="Organic" />}</td>
              <td>{sponsorships[product.id] ? 'Paid visibility · ' + sponsorships[product.id] : 'Normal ranking'}</td>
              <td><button className="mini-btn" type="button" onClick={() => sponsor(product)}>{sponsorships[product.id] ? 'Remove sponsorship' : 'Sponsor this tool'}</button></td>
            </tr>
          ))}{!products.length && <tr><td colSpan="4" className="muted">No live tools yet.</td></tr>}</tbody>
        </table></div>
      </section>

      <div className="section-head"><div><h2>Bulk distribution</h2><p>Institution plan — send toolkits to a farming group</p></div></div>
      <div className="console-grid">
        <section className="panel console-panel">
          <div className="panel-head"><div><h2>Distribute a toolkit</h2><p>{institution ? 'Available on your plan' : 'Institution plan feature'}</p></div></div>
          <form className="console-form" onSubmit={distribute}>
            <Field label="Toolkit">
              <select value={distribution.toolkitId} onChange={(e) => setDistribution({ ...distribution, toolkitId: e.target.value })} disabled={!toolkits.length}>
                {toolkits.length ? toolkits.map((kit) => <option key={kit.id} value={kit.id}>{kit.name}</option>) : <option value="">No toolkits available</option>}
              </select>
            </Field>
            <div className="editor-grid">
              <Field label="Channel">
                <select value={distribution.channel} onChange={(e) => setDistribution({ ...distribution, channel: e.target.value })}>
                  <option>WhatsApp link</option><option>SMS summary</option><option>USSD code</option><option>CSV / print pack</option><option>QR poster</option>
                </select>
              </Field>
              <Field label="Recipients"><input type="number" min="1" value={distribution.count} onChange={(e) => setDistribution({ ...distribution, count: e.target.value })} /></Field>
            </div>
            <Field label="Audience"><input value={distribution.audience} onChange={(e) => setDistribution({ ...distribution, audience: e.target.value })} placeholder="Smallholder farmers, Free State" /></Field>
            <button type="submit" className="btn-primary btn-small">Log distribution</button>
          </form>
        </section>
        <section className="panel console-panel">
          <div className="panel-head"><div><h2>Recent distribution</h2><p>{myDistributions.length} recorded sends</p></div></div>
          <div className="rank-list">
            {myDistributions.slice(0, 6).map((entry) => (
              <div className="rank-row" key={entry.id}>
                <div className="rank-info"><strong>{entry.toolkitName}</strong><small>{entry.channel} · {entry.audience} · {entry.at}</small></div>
                <span className="rank-price">{entry.count}</span>
              </div>
            ))}{!myDistributions.length && <div className="rank-row muted">No bulk distribution logged yet.</div>}
          </div>
        </section>
      </div>

      <div className="section-head"><div><h2>Partner API</h2><p>Read catalogue and aggregate analytics, submit needs and distribute toolkits</p></div></div>
      <section className="panel console-panel">
        <div className="tool-note">Demo keys are stored on this device only. A real deployment would issue keys server-side, scope them per organisation and rate-limit every request.</div>
        <form className="inline-form" onSubmit={createKey}>
          <input aria-label="Key label" value={keyForm.label} onChange={(e) => setKeyForm({ ...keyForm, label: e.target.value })} placeholder="Key label" />
          <button className="btn-small btn-primary" type="submit">Generate key</button>
        </form>
        <div className="finder-chips" style={{ margin: '10px 0' }}>
          {PARTNER_SCOPES.map((scope) => (
            <button key={scope.id} type="button" className={'chip small' + (keyForm.scopes.includes(scope.id) ? ' active' : '')} onClick={() => toggleScope(scope.id)}>{scope.label}</button>
          ))}
        </div>
        <div className="table-wrap"><table>
          <thead><tr><th>Key</th><th>Scopes</th><th>Created</th><th>Status</th><th></th></tr></thead>
          <tbody>{myKeys.map((entry) => (
            <tr key={entry.id}>
              <td>
                <strong>{entry.label}</strong><br />
                <code className="api-key">{revealed[entry.id] ? entry.key : maskKey(entry.key)}</code>
                <div className="action-row">
                  <button className="mini-btn" type="button" onClick={() => setRevealed((prev) => ({ ...prev, [entry.id]: !prev[entry.id] }))}>{revealed[entry.id] ? 'Hide' : 'Reveal'}</button>
                  <button className="mini-btn" type="button" onClick={() => copyKey(entry.key)}>Copy</button>
                </div>
              </td>
              <td>{entry.scopes.join(', ')}</td>
              <td>{entry.createdAt}</td>
              <td><StatusPill status={entry.status === 'active' ? 'Active' : 'Revoked'} /></td>
              <td><button className="mini-btn" type="button" onClick={() => revokeKey(entry.id)} disabled={entry.status !== 'active'}>Revoke</button></td>
            </tr>
          ))}{!myKeys.length && <tr><td colSpan="5" className="muted">No keys yet.</td></tr>}</tbody>
        </table></div>
        <details className="api-snippet">
          <summary>Example request</summary>
          <pre>{`curl https://api.agricultural-chronicle.example/v1/tools \\\n  -H "Authorization: Bearer ${myKeys.find((k) => k.status === 'active')?.key || 'chr_live_demo_…'}" \\\n  -H "X-Chronicle-Offline: demo"`}</pre>
        </details>
      </section>

      <div className="section-head"><div><h2>External integrations</h2><p>Connect services your organisation already uses</p></div></div>
      <section className="panel console-panel">
        <div className="table-wrap"><table>
          <thead><tr><th>Integration</th><th>Category</th><th>Note</th><th>Status</th><th></th></tr></thead>
          <tbody>{myIntegrations.map((entry) => (
            <tr key={entry.id}>
              <td><strong>{entry.name}</strong><br /><small className="muted">{entry.vendor}</small></td>
              <td>{entry.category}</td>
              <td className="muted">{entry.note}</td>
              <td><StatusPill status={entry.status === 'connected' ? 'Connected' : 'Available'} /></td>
              <td><button className="mini-btn" type="button" onClick={() => toggleIntegration(entry)}>{entry.status === 'connected' ? 'Pause' : 'Connect'}</button></td>
            </tr>
          ))}{!myIntegrations.length && <tr><td colSpan="5" className="muted">No integrations available on this account yet.</td></tr>}</tbody>
        </table></div>
        <p className="muted" style={{ fontSize: '.74rem' }}>Payment integrations stay provider-hosted: the Chronicle links out rather than handling card data.</p>
      </section>

      <div className="section-head"><div><h2>Developer opportunity analytics</h2><p>Farmer-posted needs that may fit your roadmap</p></div></div>
      <div className="console-grid">
        <section className="panel console-panel">
          <div className="panel-head"><div><h2>Opportunity signal</h2><p>{opportunity.open} open needs · {opportunity.votes} upvotes</p></div><button className="mini-btn" onClick={() => go('opportunities')}>Open board</button></div>
          <div className="rank-list">
            {opportunity.top.map((need) => (
              <div className="rank-row" key={need.id}>
                <div className="rank-info"><strong>{need.title}</strong><small>{need.crop} · {need.region} · {need.votes} votes</small></div>
                <button className="mini-btn" type="button" onClick={() => go('seller-submit')}>Propose</button>
              </div>
            ))}{!opportunity.top.length && <div className="rank-row muted">No open farmer needs right now.</div>}
          </div>
        </section>
        <section className="panel console-panel">
          <div className="panel-head"><div><h2>Demand by crop</h2><p>Where the unmet needs cluster</p></div></div>
          <div className="rank-list">
            {opportunity.byCrop.map(([crop, count]) => (
              <div className="rank-row" key={crop}><div className="rank-info"><strong>{crop}</strong><small>{count} open needs</small></div><span className="rank-price">{count}</span></div>
            ))}{!opportunity.byCrop.length && <div className="rank-row muted">No demand signals yet.</div>}
          </div>
        </section>
      </div>

      <p className="muted" style={{ fontSize: '.74rem', marginTop: 18 }}>
        Revenue shown in this desk is a simulation. Provider plans are activated locally so the product can be evaluated before any payment
        integration is built. Farmer access remains free.
      </p>
    </section>
  );
}

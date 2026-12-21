import React from 'react';
import { Price, money } from '../ui.jsx';
import { TRUST_RULE, availabilitySentence, availabilityTone, verificationTone } from '../phase4.js';

function Fact({ label, children }) {
  return (
    <div className="passport-fact">
      <span>{label}</span>
      <strong>{children}</strong>
    </div>
  );
}

function StatusLine({ kind, record }) {
  const tone = verificationTone(record?.status);
  return (
    <article className={'verification-card ' + tone}>
      <div className="verification-card-head">
        <span className="verification-kicker">{kind}</span>
        <span className={'passport-status ' + tone}>{record?.status || 'Not checked'}</span>
      </div>
      <p>{record?.note}</p>
      <small>
        {record?.reviewer ? record.reviewer : 'No reviewer recorded'}
        {record?.checkedAt ? ' · checked ' + record.checkedAt : ''}
      </small>
    </article>
  );
}

export default function ToolPassport({ product, extra = {}, passport, onReportTool, canReport = true, currency = 'USD' }) {
  if (!passport) return null;
  const availability = passport.availability || 'Active';
  const updates = passport.updates || [];
  const provider = passport.provider || {};
  const pricing = passport.pricingModel === 'Free'
    ? 'Free'
    : passport.pricingModel === 'Freemium'
      ? 'Freemium · free plan available'
      : passport.pricingModel === 'Subscription'
        ? 'Subscription · ' + money(passport.price, currency) + ' per month'
        : 'Paid · ' + money(passport.price, currency) + ' one-off';

  return (
    <section className="tool-passport" aria-label={product.name + ' tool passport'}>
      <div className="passport-head">
        <div>
          <span className="kicker">Tool passport</span>
          <h2>{product.name} · evidence before access</h2>
          <p>What the tool runs on, what it needs, who stands behind it and what has been checked.</p>
        </div>
        <div className="passport-stamps">
          <span className={'passport-stamp ' + availabilityTone(availability)}>
            <small>Availability</small><strong>{availability}</strong>
          </span>
          <span className={'passport-stamp ' + verificationTone(passport.verification?.technical?.status)}>
            <small>Technical check</small><strong>{passport.verification?.technical?.status || 'Not checked'}</strong>
          </span>
          <span className={'passport-stamp ' + verificationTone(passport.verification?.agronomic?.status)}>
            <small>Agronomic review</small><strong>{passport.verification?.agronomic?.status || 'Not reviewed'}</strong>
          </span>
        </div>
      </div>

      {availability !== 'Active' && (
        <div className={'availability-banner ' + availabilityTone(availability)} role="status">
          <strong>{availability}</strong>
          <span>{availabilitySentence(availability, product.name)}</span>
        </div>
      )}

      <div className="passport-grid">
        <Fact label="Supported devices">{passport.devices.join(' · ')}</Fact>
        <Fact label="Operating systems">{passport.operatingSystems.join(' · ')}</Fact>
        <Fact label="Internet requirement">{passport.internetRequirement}</Fact>
        <Fact label="Offline capability">{passport.offline}</Fact>
        <Fact label="Data consumption">{passport.dataUse}</Fact>
        <Fact label="Languages">{passport.languages.join(' · ') || 'English'}</Fact>
        <Fact label="Pricing"><Price p={product} currency={currency} /> <small>{pricing}</small></Fact>
        <Fact label="Target farming">{passport.farming.join(' · ') || 'Any farm type'}</Fact>
        <Fact label="Crops">{passport.crops.join(' · ') || 'Not crop-specific'}</Fact>
        <Fact label="Livestock">{passport.livestock.join(' · ') || 'Not livestock-specific'}</Fact>
        <Fact label="Last updated">{passport.lastUpdated || 'Date not recorded'}</Fact>
        <Fact label="Provider identity">
          <span className={'passport-status ' + (provider.status === 'Verified' ? 'ok' : provider.status === 'Suspended' ? 'off' : 'warn')}>
            {provider.identityLabel || 'Identity check in review'}
          </span>
        </Fact>
      </div>

      <div className="passport-note">
        <strong>{passport.internetRequirement}</strong>
        <span>{passport.internetDetail}</span>
      </div>

      <div className="section-head passport-section-head">
        <div><h2>What has been checked</h2><p>Technical function and agronomic advice are separate checks</p></div>
      </div>
      <div className="verification-grid">
        <StatusLine kind="Technical review" record={passport.verification?.technical} />
        <StatusLine kind="Expert agronomic review" record={passport.verification?.agronomic} />
      </div>
      <p className="trust-rule"><strong>Trust rule.</strong> {TRUST_RULE}</p>

      <div className="passport-provider">
        <div>
          <span className="kicker">Provider</span>
          <h3>{provider.name || product.seller}</h3>
          <p>
            {provider.identityLabel || 'Identity check in review'}
            {provider.joined ? ' · in the directory since ' + provider.joined : ''}
          </p>
          <small>{provider.evidence}</small>
        </div>
        <div className="provider-contact">
          <span><small>Head office</small><strong>{extra.hq || product.hq || 'On request'}</strong></span>
          <span><small>Trading since</small><strong>{extra.since || product.since || 'Not stated'}</strong></span>
          <span><small>Support</small><strong>{extra.support || product.support || 'Via provider site'}</strong></span>
        </div>
      </div>

      <div className="section-head passport-section-head">
        <div><h2>Tool update history</h2><p>Version changes and release notes supplied for this listing</p></div>
        {onReportTool && (
          <button className="btn-ghost btn-small report-tool-btn" onClick={onReportTool}>
            Report this tool
          </button>
        )}
      </div>
      <div className="update-timeline">
        {updates.length ? updates.map((entry) => (
          <article className="update-item" key={entry.version + entry.date}>
            <div className="update-version">
              <strong>v{entry.version}</strong>
              <small>{entry.date}</small>
            </div>
            <div className="update-body">
              <h3>{entry.title}</h3>
              <ul>{entry.changes.map((change) => <li key={change}>{change}</li>)}</ul>
            </div>
          </article>
        )) : <p className="muted">No update history has been recorded for this tool.</p>}
      </div>
      {!canReport && (
        <p className="muted report-hint">Sign in to report a broken link, misleading claim or availability problem.</p>
      )}
    </section>
  );
}

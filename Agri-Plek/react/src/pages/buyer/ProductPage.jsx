import React, { useEffect, useState } from 'react';
import ProductCard from '../../components/ProductCard.jsx';
import RecommendationCard from '../../components/RecommendationCard.jsx';
import ToolPassport from '../../components/ToolPassport.jsx';
import ReportDialog from '../../components/ReportDialog.jsx';
import { Price, money, ReviewBadge } from '../../ui.jsx';
import { REVIEW_REPORT_REASONS, TOOL_REPORT_REASONS, availabilityTone, availabilitySentence } from '../../phase4.js';
import { toolOfflineCapability } from '../../phase9.js';

const PREVIEW_LABELS = {
  dashboard: 'Dashboard',
  map: 'Field map',
  sensor: 'Device readings',
  report: 'Season report',
  table: 'Records',
  market: 'Marketplace',
  course: 'Lessons',
  chat: 'Advisory chat',
  diagnose: 'Diagnosis',
  api: 'API console'
};

const PREVIEW_ICONS = {
  dashboard: '▦', map: '🗺️', sensor: '📟', report: '📄', table: '▤',
  market: '🛒', course: '🎓', chat: '💬', diagnose: '🔬', api: '{ }'
};

function previewList(p) {
  return (Array.isArray(p.previews) && p.previews.length) ? p.previews : ['dashboard', 'map', 'report'];
}

function previewLinks(p) {
  if (p.links) return p.links;
  if (!p.site) return {};
  const base = 'https://' + p.site;
  return { website: base, download: base + '/download', install: base + '/install', docs: base + '/docs', demo: base + '/demo' };
}

function previewPricing(p) {
  if (p.pricing) return p.pricing;
  const price = Number(p.price) || 0;
  const model = p.pricingModel || (price > 0 ? 'Paid' : 'Free');
  return {
    model,
    from: price,
    note: 'Ask the provider for current pricing and availability.',
    plans: [{ name: 'Standard', price, period: model === 'Subscription' ? 'per month' : 'one-off', features: ['Contact the provider for full plan details'] }]
  };
}

function PreviewFrame({ p, kind }) {
  const label = PREVIEW_LABELS[kind] || 'Preview';
  const crops = (p.crops || []).filter((c) => c !== 'Any crop');
  const bars = [54, 78, 43, 88, 62, 94, 57];
  return (
    <div className={'tool-preview kind-' + kind}>
      <div className="preview-chrome">
        <span /><span /><span />
        <em>{p.seller.toLowerCase().replace(/[^a-z0-9]/g, '')}.example / {kind}</em>
      </div>
      <div className="preview-body">
        <div className="preview-topline">
          <div><strong>{p.name}</strong><small>{p.sub || p.cat}</small></div>
          <span className="preview-live">● Live</span>
        </div>

        {kind === 'dashboard' && (
          <>
            <div className="preview-metrics">
              <div><span>Rating</span><strong>{p.rating}★</strong></div>
              <div><span>Tools</span><strong>{p.reviews}</strong></div>
              <div><span>Plan</span><strong>{p.pricingModel || 'Live'}</strong></div>
            </div>
            <div className="preview-bars">
              {bars.map((h, i) => <i key={i} style={{ height: h + '%' }} />)}
            </div>
            <div className="preview-foot"><span>Weekly activity</span><span>Updated today</span></div>
          </>
        )}

        {kind === 'map' && (
          <>
            <div className="preview-map">
              {['A1', 'A2', 'B1', 'B2', 'C1', 'C2', 'D1', 'D2'].map((plot, i) => (
                <span key={plot} className={i === 2 || i === 5 ? 'warn' : i === 7 ? 'off' : ''}>
                  <b>{plot}</b><small>{crops[i % Math.max(crops.length, 1)] || 'Field'}</small>
                </span>
              ))}
            </div>
            <div className="preview-legend"><i className="ok" /> Healthy <i className="warn" /> Watch <i className="off" /> No data</div>
          </>
        )}

        {kind === 'sensor' && (
          <div className="preview-sensor">
            <div className="sensor-orb">
              <strong>{p.cat.includes('Soil') ? '41%' : p.cat.includes('Weather') ? '22°C' : 'LIVE'}</strong>
              <small>{p.sub}</small>
            </div>
            <ul>
              <li><span>Signal</span><b>−67 dBm</b></li>
              <li><span>Battery</span><b>86%</b></li>
              <li><span>Last reading</span><b>2 min ago</b></li>
            </ul>
          </div>
        )}

        {kind === 'report' && (
          <div className="preview-report">
            <div className="preview-report-head"><strong>Field summary</strong><small>{new Date(p.addedAt || Date.now()).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })}</small></div>
            {[
              ['Crop', crops[0] || 'Mixed farm'],
              ['Area', '48 ha'],
              ['Rating', p.rating + ' / 5'],
              ['Provider', p.seller],
              ['Plan', p.pricingModel || 'Live']
            ].map(([k, v]) => <div className="preview-line" key={k}><span>{k}</span><b>{v}</b></div>)}
          </div>
        )}

        {kind === 'table' && (
          <div className="preview-table">
            <div className="preview-table-row head"><span>Record</span><span>Field</span><span>Status</span></div>
            {[['Soil test', 'North plot', 'Done'], ['Spray log', 'East block', 'Done'], ['Harvest', 'River field', 'Open']].map((row) => (
              <div className="preview-table-row" key={row[0]}>{row.map((cell) => <span key={cell}>{cell}</span>)}</div>
            ))}
          </div>
        )}

        {kind === 'market' && (
          <div className="preview-market">
            {(crops.length ? crops : ['Maize', 'Beans', 'Coffee']).slice(0, 3).map((crop, i) => (
              <div className="preview-lot" key={crop}>
                <span>{['Grade A', 'Grade B', 'Grade A'][i]}</span>
                <strong>{crop}</strong>
                <b>{money([280, 190, 420][i], 'USD')} / t</b>
              </div>
            ))}
          </div>
        )}

        {kind === 'course' && (
          <div className="preview-course">
            {['Reading a soil test', 'Water budgeting', 'Pest thresholds', 'Farm business basics'].map((lesson, i) => (
              <div key={lesson}><span>{i + 1}</span><strong>{lesson}</strong><em>{i < 2 ? 'Done' : '12 min'}</em></div>
            ))}
          </div>
        )}

        {kind === 'chat' && (
          <div className="preview-chat">
            <div className="bubble them">My maize leaves are turning yellow after the rain. What should I check?</div>
            <div className="bubble me">Start with drainage and a leaf test. Send a photo and I will log it with the field.</div>
            <div className="bubble them">Photo sent — North plot, 2 hectares.</div>
          </div>
        )}

        {kind === 'diagnose' && (
          <div className="preview-diagnose">
            <div className="preview-leaf">🍃</div>
            <div>
              <strong>Likely cause: leaf blight</strong>
              <small>Confidence 87% · early stage</small>
              <p>Remove affected leaves, improve airflow and consider a approved treatment.</p>
            </div>
          </div>
        )}

        {kind === 'api' && (
          <div className="preview-api">
            <div><span>GET</span> /v1/fields</div>
            <div><span>GET</span> /v1/weather?field=A1</div>
            <div><span>POST</span> /v1/soil-readings</div>
            <pre>{'{\n  "field": "A1",\n  "crop": "maize",\n  "status": "ok"\n}'}</pre>
          </div>
        )}

        <div className="preview-label">{label} · illustrative product preview</div>
      </div>
    </div>
  );
}

export default function ProductPage({
  active, detail, extra, thumb, setThumb, currency, addToCart, saved, toggleSave, go,
  sellerProfile, providerDetails, related, approvedReviews, cardProps, canReview, myReview, submitReview,
  alternatives = [], compare = new Set(), onCompare, providerRecord = {}, passport,
  onReportTool, onReportReview, reviewReports = [], accountId = '', canReport = true
}) {
  const [reviewOpen, setReviewOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [text, setText] = useState('');
  const [demoOpen, setDemoOpen] = useState(false);
  const [demoFrame, setDemoFrame] = useState(0);
  const [demoPlaying, setDemoPlaying] = useState(true);
  const [toolReportOpen, setToolReportOpen] = useState(false);
  const [reviewReportTarget, setReviewReportTarget] = useState(null);
  const shots = previewList(detail);
  const detailSite = String(extra.site || detail.site || '').replace(/^https?:\/\//, '');
  const links = detailSite
    ? (() => {
      const base = 'https://' + detailSite;
      return { website: base, download: base + '/download', install: base + '/install', docs: base + '/docs', demo: base + '/demo' };
    })()
    : previewLinks(detail);
  const pricing = previewPricing(detail);
  const activeShot = shots[thumb % shots.length] || shots[0];
  const availabilityStatus = passport?.availability || 'Active';
  const canBuy = availabilityStatus === 'Active';
  const offlineCapability = toolOfflineCapability({ ...detail, offline: extra.offline || detail.offline });

  useEffect(() => {
    setReviewOpen(false);
    setRating(5);
    setText('');
    setDemoOpen(false);
    setDemoFrame(0);
    setToolReportOpen(false);
    setReviewReportTarget(null);
  }, [detail.id]);

  useEffect(() => {
    if (!demoOpen || !demoPlaying) return undefined;
    const timer = setInterval(() => setDemoFrame((frame) => (frame + 1) % shots.length), 4200);
    return () => clearInterval(timer);
  }, [demoOpen, demoPlaying, shots.length]);

  function handleReview(e) {
    e.preventDefault();
    if (submitReview(detail.id, rating, text)) {
      setText('');
      setRating(5);
      setReviewOpen(false);
    }
  }

  function openDemo(index = 0) {
    setDemoFrame(index);
    setDemoPlaying(true);
    setDemoOpen(true);
  }

  const website = links.website;
  const accessItems = [
    ['Website', website, 'Provider site'],
    ['Download', links.download, detail.type === 'software' ? 'App and installer' : 'App and firmware'],
    ['Installation', links.install, 'Setup guide'],
    ['Documentation', links.docs, 'Manuals and API'],
    ['Demo video', links.demo, 'Provider demo']
  ].filter(([, url]) => !!url);

  return (
      <section className={'view' + (active ? ' active' : '')}>
        <div className="tool-note">← <a href="#" onClick={(e) => { e.preventDefault(); go('tools'); }}>Back to the directory</a></div>
        {availabilityStatus !== 'Active' && (
          <div className={'availability-banner ' + availabilityTone(availabilityStatus)} role="status">
            <strong>{availabilityStatus}</strong>
            <span>{availabilitySentence(availabilityStatus, detail.name)}</span>
          </div>
        )}
        <div className="detail-layout">
          <div className="gallery">
            <button className="gallery-main preview-main" onClick={() => openDemo(thumb)} title="Open the demo preview">
              <PreviewFrame p={detail} kind={activeShot} />
              <span className="preview-play">▶</span>
            </button>
            <div className="thumbs preview-thumbs">
              {shots.map((kind, i) => (
                <button key={kind + i} className={thumb % shots.length === i ? 'active' : ''} onClick={() => setThumb(i)} title={PREVIEW_LABELS[kind] || kind}>
                  <span>{PREVIEW_ICONS[kind] || '▦'}</span><small>{PREVIEW_LABELS[kind] || kind}</small>
                </button>
              ))}
            </div>
            <div className="gallery-caption">
              <span>{PREVIEW_LABELS[activeShot] || 'Preview'}</span>
              <button className="link-btn" onClick={() => openDemo(thumb)}>▶ Watch demo reel</button>
            </div>
          </div>

          <div className="detail-info">
            <span className="p-cat">{detail.cat} · {detail.sub || 'Directory'}</span>
            <h1>{detail.name}</h1>
            <div className="detail-meta">
              <span className="stars">{'★'.repeat(Math.round(detail.rating || 0))}{'☆'.repeat(5 - Math.round(detail.rating || 0))}</span>
              <span>{detail.rating} · {detail.reviews} reviews</span>
              <span className={'pricing-chip ' + String(detail.pricingModel || '').toLowerCase()}>{detail.pricingModel || 'Paid'}</span>
            </div>
            <div className="price-big"><Price p={detail} currency={currency} /><small>{pricing.note}</small></div>
            <p>{detail.desc}</p>

            {(detail.problems || []).length > 0 && (
              <div className="problem-tags">
                <span>Best for</span>
                {(detail.problems || []).slice(0, 5).map((problem) => <em key={problem}>{problem}</em>)}
              </div>
            )}

            {(detail.bestFor || detail.notFor) && (
              <div className="fit-notes">
                {detail.bestFor && <p><span>Good fit</span>{detail.bestFor}</p>}
                {detail.notFor && <p><span>Not ideal</span>{detail.notFor}</p>}
              </div>
            )}

            <ul className="highlight-list">{(detail.highlights || []).map((h) => <li key={h}>{h}</li>)}</ul>

            <div className={'offline-split product-offline ' + offlineCapability.level}>
              <div className="offline-split-card marketplace">
                <span className="offline-kicker">This listing</span>
                <strong>{saved.has(detail.id) ? 'Saved on this device' : 'Cacheable on this device'}</strong>
                <p>Caching the listing keeps the text, price and Passport readable. It does not install or run {detail.name}.</p>
              </div>
              <div className="offline-split-card tool">
                <span className="offline-kicker">The tool itself</span>
                <strong>{offlineCapability.label}</strong>
                <p>{detail.offline || extra.offline || offlineCapability.detail}</p>
              </div>
            </div>

            <div className="buy-box">
              <button className="btn-primary buy-primary" disabled={!canBuy} onClick={() => addToCart(detail)}>
                {canBuy
                  ? (detail.pricingModel === 'Free' ? 'Get it free' : detail.type === 'software' ? 'Start free trial' : 'Add to cart')
                  : availabilityStatus === 'Under Maintenance' ? 'Under maintenance' : availabilityStatus === 'Discontinued' ? 'Discontinued' : 'Currently unavailable'}
              </button>
              <button className="btn-ghost" onClick={() => toggleSave(detail.id)}>{saved.has(detail.id) ? '♥ Saved' : '♡ Save'}</button>
              {onCompare && <button className={'btn-ghost' + (compare.has(detail.id) ? ' active' : '')} onClick={() => onCompare(detail.id)}>{compare.has(detail.id) ? '✓ Comparing' : '⇄ Compare'}</button>}
              <button className="btn-ghost" onClick={() => openDemo(0)}>▶ Watch demo</button>
            </div>
            {!canBuy && <p className="buy-paused">Buying and new installations are paused while the tool is marked {availabilityStatus.toLowerCase()}. The passport and update history remain available.</p>}

            <div className="quick-access">
              {website && <a href={website} target="_blank" rel="noopener noreferrer">Provider website ↗</a>}
              {links.download && <a href={links.download} target="_blank" rel="noopener noreferrer">Download ↗</a>}
              {links.install && <a href={links.install} target="_blank" rel="noopener noreferrer">Installation guide ↗</a>}
            </div>

            <div className="seller-card">
              <div className="seller-logo">{detail.seller.slice(0, 1)}</div>
              <div>
                <strong>
                  {extra.provider || detail.seller}
                  <span className={'verified ' + (providerRecord.status === 'Verified' ? '' : 'pending')}>
                    {providerRecord.status === 'Verified' ? '✓ Identity verified' : providerRecord.status === 'Suspended' ? 'Provider suspended' : 'Identity check in review'}
                  </span>
                </strong>
                <small>{extra.hq || detail.hq || 'Location on request'} · trading since {extra.since || detail.since || 'recently'} · {sellerProfile.reply || 'Reply within 1 day'}</small>
                <small className="identity-note">Identity check only — it is not an agronomic review of the tool's advice.</small>
              </div>
            </div>
          </div>
        </div>

        <ToolPassport
          product={detail}
          extra={extra}
          passport={passport}
          currency={currency}
          onReportTool={() => setToolReportOpen(true)}
          canReport={canReport}
        />

        <div className="section-head"><div><h2>Pricing and plans</h2><p>Free, freemium, paid and subscription options</p></div></div>
        <div className="pricing-grid">
          {pricing.plans.map((plan, i) => (
            <article className={'panel pricing-card' + (i === 0 ? ' featured-plan' : '')} key={plan.name}>
              <div className="pricing-head"><strong>{plan.name}</strong>{i === 0 && <span className="badge">Entry</span>}</div>
              <div className="plan-price">{plan.price ? money(plan.price, currency) : 'Free'}<small>{plan.period}</small></div>
              <ul>{plan.features.map((feature) => <li key={feature}>{feature}</li>)}</ul>
              <button className={i === 0 ? 'btn-primary btn-small' : 'btn-ghost btn-small'} disabled={!canBuy} onClick={() => addToCart(detail)}>
                {!canBuy ? 'Unavailable' : plan.price ? 'Choose ' + plan.name : 'Start free'}
              </button>
            </article>
          ))}
        </div>
        <p className="pricing-note">{pricing.note} · Prices shown in {currency}. Provider terms apply.</p>

        <div className="detail-columns">
          <section className="panel detail-panel">
            <div className="panel-head"><div><h2>Full tool details</h2><p>Crops, regions, languages and compatibility</p></div></div>
            <table className="spec-table"><tbody>
              <tr><th>Category</th><td>{detail.cat}</td></tr>
              <tr><th>Subcategory</th><td>{detail.sub || 'General'}</td></tr>
              <tr><th>Farming type</th><td>{(detail.farming || []).join(', ') || 'Any farm type'}</td></tr>
              <tr><th>Crops</th><td>{(detail.crops || []).join(', ') || 'Mixed farm'}</td></tr>
              <tr><th>Livestock</th><td>{(detail.livestock || []).join(', ') || 'Not livestock-specific'}</td></tr>
              <tr><th>Locations</th><td>{(detail.regions || []).join(', ') || 'Global'}</td></tr>
              <tr><th>Languages</th><td>{(detail.languages || []).join(', ') || 'English'}</td></tr>
              <tr><th>Compatibility</th><td>{extra.compat || (detail.platforms || []).join(' · ') || 'See provider'}</td></tr>
              <tr><th>Tool offline capability</th><td>{extra.offline || detail.offline || 'Not specified'}<small className="infra-key">A cached listing does not make the external tool work offline.</small></td></tr>
              <tr><th>Pricing model</th><td>{detail.pricingModel || 'Paid'}</td></tr>
              <tr><th>Added to directory</th><td>{detail.addedAt || 'Date not recorded'}</td></tr>
            </tbody></table>
          </section>

          <section className="panel detail-panel">
            <div className="panel-head"><div><h2>Access links</h2><p>Website, download, installation and external links</p></div></div>
            <div className="access-links">
              {accessItems.length ? accessItems.map(([label, url, note]) => (
                <a key={label} href={url} target="_blank" rel="noopener noreferrer">
                  <span>{label}<small>{note}</small></span><b>↗</b>
                </a>
              )) : <p className="muted">The provider has not supplied external links for this listing.</p>}
            </div>
            <div className="provider-box">
              <div className="panel-head"><div><h2>Provider details</h2><p>Who stands behind the tool</p></div></div>
              <table className="spec-table"><tbody>
                <tr><th>Provider</th><td>{extra.provider || detail.seller}</td></tr>
                <tr><th>Head office</th><td>{extra.hq || detail.hq || 'On request'}</td></tr>
                <tr><th>Trading since</th><td>{extra.since || detail.since || 'Not stated'}</td></tr>
                <tr><th>Support</th><td>{extra.support || detail.support || sellerProfile.contact || 'Via provider site'}</td></tr>
                <tr><th>Response time</th><td>{sellerProfile.reply || 'Within 1 day'}</td></tr>
              </tbody></table>
            </div>
          </section>
        </div>

        <div className="section-head"><div><h2>Compare similar tools</h2><p>Practical differences at a glance</p></div></div>
        <div className="table-wrap panel"><table>
          <thead><tr><th>Tool</th><th>Price</th><th>Pricing</th><th>Rating</th><th>Compatibility</th><th>Purpose</th></tr></thead>
          <tbody>{[detail, ...related].slice(0, 3).map((p) => (
            <tr key={p.id}>
              <td>{p.name}</td>
              <td>{p.pricingModel === 'Free' ? 'Free' : money(p.price, currency)}</td>
              <td>{p.pricingModel || 'Paid'}</td>
              <td>★ {p.rating}</td>
              <td>{(providerDetails[p.id] || {}).compat || (p.platforms || []).join(' · ') || 'See provider'}</td>
              <td>{p.sub || p.cat}</td>
            </tr>
          ))}</tbody>
        </table></div>

        <div className="section-head"><div><h2>If this is not quite right</h2><p>Alternatives chosen from shared category, crops, livestock and problem tags</p></div></div>
        {alternatives.length ? (
          <div className="match-list alt-list">
            {alternatives.map((match) => (
              <RecommendationCard key={match.product.id} match={match} {...cardProps} compare={compare} onCompare={onCompare} />
            ))}
          </div>
        ) : (
          <div className="empty-directory panel"><strong>No close alternatives in the directory yet.</strong><p>Use the Tool Finder to widen the search by farm type, problem and connectivity.</p></div>
        )}

        <div className="section-head"><div><h2>Reader reviews</h2><p>From verified buyers</p></div></div>

        <div className="review-panel panel">
          {myReview ? (
            <div className="review-mine">
              <div className="review-panel-head">
                <strong>Your review</strong>
                <ReviewBadge status={myReview.status} />
              </div>
              <div className="stars">{'★'.repeat(myReview.rating)}{'☆'.repeat(5 - myReview.rating)}</div>
              <p>“{myReview.text}”</p>
              <small className="muted">Submitted {myReview.date}{myReview.status === 'pending' ? ' · waiting for owner approval' : ''}</small>
            </div>
          ) : canReview ? (
            <>
              <div className="review-panel-head">
                <div><strong>Ready to review this tool?</strong><small className="muted">It is in your saved list, orders or library.</small></div>
                <button className="btn-ghost btn-small" onClick={() => setReviewOpen((open) => !open)}>{reviewOpen ? 'Cancel' : 'Write a review'}</button>
              </div>
              {reviewOpen && (
                <form className="review-form" onSubmit={handleReview}>
                  <label>Rating
                    <select value={rating} onChange={(e) => setRating(Number(e.target.value))}>
                      {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{'★'.repeat(n)} ({n})</option>)}
                    </select>
                  </label>
                  <label>Your review
                    <textarea value={text} onChange={(e) => setText(e.target.value)} maxLength={600} required placeholder="What worked well? What should another buyer know?" />
                  </label>
                  <button type="submit" className="btn-primary">Submit for approval</button>
                </form>
              )}
            </>
          ) : (
            <p className="muted">Save this tool, buy it, or add it to My tools to write a review.</p>
          )}
        </div>

        <div className="rank-list public-review-list">
          {approvedReviews.length ? approvedReviews.map((r) => {
            const openReport = reviewReports.find((x) => x.reviewId === r.id && x.status === 'open');
            const mine = accountId && r.accountId === accountId;
            return (
              <div className={'rank-row public-review-row' + (openReport ? ' reported' : '')} key={r.id} data-review-id={r.id}>
                <div className="stars">{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</div>
                <div className="rank-info">
                  <strong>{r.author} · Verified buyer</strong>
                  <small>“{r.text}” · {r.date}</small>
                  {openReport && <small className="review-reported">Reported · waiting for moderation</small>}
                </div>
                {!mine && !openReport && onReportReview && (
                  <button className="mini-btn review-report-btn" onClick={() => setReviewReportTarget(r)}>Report</button>
                )}
              </div>
            );
          }) : <div className="rank-row muted">No verified reviews yet for this tool.</div>}
        </div>

        <div className="section-head"><div><h2>Next in this section</h2><p>Related listings</p></div></div>
        <div className="product-grid">{related.map((p) => <ProductCard key={p.id} p={p} {...cardProps} />)}</div>

        {toolReportOpen && (
          <ReportDialog
            kind="tool"
            title={'Report ' + detail.name}
            targetName={detail.cat + ' · ' + detail.seller}
            reasons={TOOL_REPORT_REASONS}
            onSubmit={(payload) => onReportTool && onReportTool(detail.id, payload)}
            onClose={() => setToolReportOpen(false)}
          />
        )}

        {reviewReportTarget && (
          <ReportDialog
            kind="review"
            title={'Report a review of ' + detail.name}
            targetName={reviewReportTarget.author + ' · ' + reviewReportTarget.date}
            reasons={REVIEW_REPORT_REASONS}
            onSubmit={(payload) => onReportReview && onReportReview(reviewReportTarget.id, payload)}
            onClose={() => setReviewReportTarget(null)}
          />
        )}

        {demoOpen && (
          <div className="demo-overlay" onClick={() => setDemoOpen(false)}>
            <div className="demo-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-label={detail.name + ' demo preview'}>
              <div className="demo-head">
                <div><span className="kicker">Product demo</span><h3>{detail.name} · guided preview</h3></div>
                <button className="close-btn" onClick={() => setDemoOpen(false)} aria-label="Close demo">×</button>
              </div>
              <div className="demo-screen"><PreviewFrame p={detail} kind={shots[demoFrame]} /></div>
              <div className="demo-progress"><span style={{ width: ((demoFrame + 1) / shots.length) * 100 + '%' }} /></div>
              <div className="demo-controls">
                <button className="btn-ghost btn-small" onClick={() => setDemoPlaying((playing) => !playing)}>{demoPlaying ? 'Pause' : 'Play'}</button>
                <button className="btn-ghost btn-small" onClick={() => setDemoFrame((frame) => (frame - 1 + shots.length) % shots.length)}>Previous</button>
                <button className="btn-ghost btn-small" onClick={() => setDemoFrame((frame) => (frame + 1) % shots.length)}>Next</button>
                <span>{PREVIEW_LABELS[shots[demoFrame]]} · frame {demoFrame + 1} of {shots.length}</span>
                {links.demo && <a href={links.demo} target="_blank" rel="noopener noreferrer">Full demo ↗</a>}
              </div>
              <div className="demo-chapters">
                {shots.map((kind, i) => (
                  <button key={kind + i} className={i === demoFrame ? 'active' : ''} onClick={() => { setDemoFrame(i); setDemoPlaying(false); }}>
                    {i + 1}. {PREVIEW_LABELS[kind]}
                  </button>
                ))}
              </div>
              <p className="muted demo-note">Offline storyboard preview. The provider's full demonstration video, installer and manuals are linked in the access panel below.</p>
            </div>
          </div>
        )}
      </section>
  );
}

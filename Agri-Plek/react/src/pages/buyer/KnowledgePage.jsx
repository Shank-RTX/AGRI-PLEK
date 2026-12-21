import React, { useMemo, useState } from 'react';
import { Field } from '../../ui.jsx';
import { ProductCard } from '../../components/ProductCard.jsx';
import { LEARNING_TABS, makeDiscussion, makeNeed, shareText } from '../../phase6.js';

function ShareButtons({ title, path, pushToast }) {
  const url = window.location.origin + window.location.pathname + '#' + path;
  async function copy() {
    const text = shareText(title, url);
    try { await navigator.clipboard?.writeText(text); pushToast('✓ Copied to share'); }
    catch { window.prompt('Copy this share text', text); }
  }
  return <button className="mini-btn" type="button" onClick={copy}>Share</button>;
}

export default function KnowledgePage({
  active, view, go, pushToast, liveProducts, cardProps,
  tutorials, articles, expertRecommendations, toolkits,
  discussions, setDiscussions, needs, setNeeds,
  currentAccount, openProduct
}) {
  const [tab, setTab] = useState(view === 'learn' ? 'learn' : view === 'toolkits' ? 'toolkits' : view === 'community' ? 'community' : view === 'needs' ? 'needs' : view === 'opportunities' ? 'needs' : view === 'extension' ? 'extension' : 'learn');
  const [selectedToolkit, setSelectedToolkit] = useState(toolkits[0]?.id || '');
  const [needForm, setNeedForm] = useState({ title: '', problem: '', crop: '', region: '' });
  const [discussionForm, setDiscussionForm] = useState({ title: '', body: '' });
  const [replyDrafts, setReplyDrafts] = useState({});
  const [articleId, setArticleId] = useState(articles[0]?.id || '');
  const [extensionPick, setExtensionPick] = useState([]);

  React.useEffect(() => {
    if (view === 'learn') setTab('learn');
    if (view === 'toolkits') setTab('toolkits');
    if (view === 'community') setTab('community');
    if (view === 'needs' || view === 'opportunities') setTab('needs');
    if (view === 'extension') setTab('extension');
  }, [view]);

  const activeArticle = articles.find((a) => a.id === articleId) || articles[0];
  const activeToolkit = toolkits.find((t) => t.id === selectedToolkit) || toolkits[0];
  const toolkitProducts = (activeToolkit?.toolIds || []).map((id) => liveProducts.find((p) => p.id === id)).filter(Boolean);
  const opportunityNeeds = useMemo(() => needs.filter((n) => n.status !== 'hidden').sort((a, b) => (b.votes || 0) - (a.votes || 0)), [needs]);
  const extensionProducts = extensionPick.map((id) => liveProducts.find((p) => p.id === id)).filter(Boolean);

  function voteNeed(id) {
    const voter = currentAccount?.id || 'guest-device';
    setNeeds((prev) => prev.map((n) => {
      if (n.id !== id) return n;
      const voters = n.voters || [];
      if (voters.includes(voter)) return { ...n, votes: Math.max(0, (n.votes || 1) - 1), voters: voters.filter((v) => v !== voter) };
      return { ...n, votes: (n.votes || 0) + 1, voters: [...voters, voter] };
    }));
  }

  function submitNeed(e) {
    e.preventDefault();
    if (!needForm.title.trim() || !needForm.problem.trim()) return;
    setNeeds((prev) => [makeNeed({ ...needForm, author: currentAccount?.profile?.name || 'Farmer' }), ...prev]);
    setNeedForm({ title: '', problem: '', crop: '', region: '' });
    pushToast('✓ Need posted for the community');
  }

  function submitDiscussion(e) {
    e.preventDefault();
    if (!discussionForm.title.trim() || !discussionForm.body.trim()) return;
    setDiscussions((prev) => [makeDiscussion({ ...discussionForm, author: currentAccount?.profile?.name || 'Community member', role: currentAccount?.role || 'Farmer' }), ...prev]);
    setDiscussionForm({ title: '', body: '' });
    pushToast('✓ Discussion posted');
  }

  function replyDiscussion(id) {
    const text = String(replyDrafts[id] || '').trim();
    if (!text) return;
    setDiscussions((prev) => prev.map((d) => d.id === id ? { ...d, replies: [...(d.replies || []), { id: 'rep-' + Date.now().toString(36), author: currentAccount?.profile?.name || 'Community member', role: currentAccount?.role || 'Member', date: new Date().toISOString().slice(0, 10), body: text }] } : d));
    setReplyDrafts((prev) => ({ ...prev, [id]: '' }));
  }

  function toggleExtension(id) {
    setExtensionPick((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);
  }

  async function shareToolkit() {
    const kit = activeToolkit;
    if (!kit) return;
    const url = window.location.origin + window.location.pathname + '#/toolkits';
    const text = shareText(kit.name + ' — ' + kit.desc, url);
    try { await navigator.clipboard?.writeText(text); pushToast('✓ Toolkit share text copied'); }
    catch { window.prompt('Copy this share text', text); }
  }

  async function shareExtensionPack() {
    const names = extensionProducts.map((p) => p.name).join(', ') || 'No tools selected yet';
    const url = window.location.origin + window.location.pathname + '#/extension';
    const text = shareText('Extension toolkit: ' + names, url);
    try { await navigator.clipboard?.writeText(text); pushToast('✓ Extension toolkit copied'); }
    catch { window.prompt('Copy this share text', text); }
  }

  return (
    <section className={'view' + (active ? ' active' : '')}>
      <div className="view-head">
        <h1>{tab === 'learn' ? 'Learning centre' : tab === 'toolkits' ? 'Toolkits & collections' : tab === 'community' ? 'Community discussions' : tab === 'extension' ? 'Extension officer mode' : (view === 'opportunities' ? 'Developer opportunity board' : 'Unmet needs board')}</h1>
        <p>Practical knowledge, curated collections and real farmer problems.</p>
      </div>

      <div className="learn-tabs">
        {LEARNING_TABS.map((t) => (
          <button key={t.id} className={'learn-tab' + (tab === t.id ? ' active' : '')} onClick={() => { setTab(t.id); go(t.id === 'needs' && view === 'opportunities' ? 'opportunities' : t.id); }}>{t.label}</button>
        ))}
      </div>

      {tab === 'learn' && (
        <div className="knowledge-grid">
          <section className="panel console-panel">
            <div className="panel-head"><div><h2>Tutorials & guides</h2><p>Step-by-step help for common tools</p></div></div>
            <div className="article-list">
              {tutorials.map((t) => {
                const tool = liveProducts.find((p) => p.id === t.toolId);
                return (
                  <article className="knowledge-card" key={t.id}>
                    <div className="knowledge-meta"><span>{t.level}</span><span>{t.minutes} min</span>{tool && <button className="link-btn" onClick={() => openProduct(tool.id)}>{tool.name}</button>}</div>
                    <h3>{t.title}</h3>
                    <p className="muted">{t.guide}</p>
                    <ol className="doc-list">{t.steps.map((s) => <li key={s}>{s}</li>)}</ol>
                    <div className="action-row"><a className="mini-btn" href={t.video} target="_blank" rel="noreferrer">Watch demo video</a><ShareButtons title={t.title} path="/learn" pushToast={pushToast} /></div>
                  </article>
                );
              })}
            </div>
          </section>
          <section className="panel console-panel">
            <div className="panel-head"><div><h2>Agricultural articles</h2><p>Technology and farming practice</p></div></div>
            <div className="rank-list">
              {articles.map((a) => (
                <button key={a.id} className={'rank-row article-pick' + (activeArticle?.id === a.id ? ' active' : '')} onClick={() => setArticleId(a.id)}>
                  <div className="rank-info"><strong>{a.title}</strong><small>{a.tag} · {a.minutes} min read · {a.date}</small></div>
                </button>
              ))}
            </div>
            {activeArticle && (
              <article className="article-body">
                <p className="knowledge-meta"><span>{activeArticle.tag}</span><span>{activeArticle.author}</span></p>
                <h3>{activeArticle.title}</h3>
                <p>{activeArticle.body}</p>
                <ShareButtons title={activeArticle.title} path="/learn" pushToast={pushToast} />
              </article>
            )}
            <div className="panel-head" style={{ marginTop: 18 }}><div><h2>Expert recommendations</h2><p>Curated by qualified practitioners</p></div></div>
            <div className="rank-list">
              {expertRecommendations.map((r) => (
                <div className="rank-row" key={r.id}>
                  <div className="rank-info">
                    <strong>{r.expert}</strong><small>{r.role} · {r.area} · {r.date}</small>
                    <p className="muted" style={{ margin: '6px 0' }}>{r.recommendation}</p>
                    <div className="action-row wrap">{r.toolIds.map((id) => { const p = liveProducts.find((x) => x.id === id); return p ? <button key={id} className="mini-btn" onClick={() => openProduct(p.id)}>{p.name}</button> : null; })}</div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {tab === 'toolkits' && (
        <div className="console-grid">
          <section className="panel console-panel">
            <div className="panel-head"><div><h2>Collections</h2><p>Groups of tools that work well together</p></div><button className="mini-btn" onClick={shareToolkit}>Share toolkit</button></div>
            <div className="rank-list">
              {toolkits.map((kit) => (
                <button key={kit.id} className={'rank-row article-pick' + (activeToolkit?.id === kit.id ? ' active' : '')} onClick={() => setSelectedToolkit(kit.id)}>
                  <div className="rank-info"><strong>{kit.name}</strong><small>{kit.audience} · {kit.toolIds.length} tools</small></div>
                </button>
              ))}
            </div>
          </section>
          <section className="panel console-panel">
            <div className="panel-head"><div><h2>{activeToolkit?.name}</h2><p>{activeToolkit?.desc}</p></div></div>
            <p className="muted">Curated by {activeToolkit?.curatedBy}. Share this collection with a farmer group or extension team.</p>
            <div className="product-grid">
              {toolkitProducts.map((p) => <ProductCard key={p.id} p={p} {...cardProps} />)}
            </div>
          </section>
        </div>
      )}

      {tab === 'community' && (
        <div className="console-grid">
          <section className="panel console-panel">
            <div className="panel-head"><div><h2>Farmer discussions</h2><p>Questions, field experience and practical answers</p></div></div>
            <form className="console-form" onSubmit={submitDiscussion}>
              <Field label="Question title"><input value={discussionForm.title} onChange={(e) => setDiscussionForm({ ...discussionForm, title: e.target.value })} placeholder="How do you..." /></Field>
              <label className="editor-field"><span>Details</span><textarea value={discussionForm.body} onChange={(e) => setDiscussionForm({ ...discussionForm, body: e.target.value })} placeholder="Describe your situation..." /></label>
              <button type="submit" className="btn-primary btn-small">Post discussion</button>
            </form>
          </section>
          <section className="panel console-panel">
            <div className="rank-list">
              {discussions.map((d) => (
                <div className="rank-row" key={d.id}>
                  <div className="rank-info" style={{ width: '100%' }}>
                    <strong>{d.title}</strong><small>{d.author} · {d.role} · {d.date}</small>
                    <p className="muted" style={{ margin: '6px 0' }}>{d.body}</p>
                    {(d.replies || []).map((r) => <p key={r.id} className="provider-reply"><strong>{r.author} ({r.role}):</strong> {r.body}</p>)}
                    <div className="reply-box">
                      <textarea value={replyDrafts[d.id] || ''} onChange={(e) => setReplyDrafts((prev) => ({ ...prev, [d.id]: e.target.value }))} placeholder="Add a helpful reply..." />
                      <div className="action-row"><button className="mini-btn" type="button" onClick={() => replyDiscussion(d.id)}>Reply</button><ShareButtons title={d.title} path="/community" pushToast={pushToast} /></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {tab === 'needs' && (
        <div className="console-grid">
          <section className="panel console-panel">
            <div className="panel-head"><div><h2>{view === 'opportunities' ? 'Developer opportunity board' : 'Unmet needs board'}</h2><p>{view === 'opportunities' ? 'Real farm problems looking for solutions' : 'Post a farm problem that needs a digital solution'}</p></div></div>
            {view !== 'opportunities' && (
              <form className="console-form" onSubmit={submitNeed}>
                <Field label="Need title"><input value={needForm.title} onChange={(e) => setNeedForm({ ...needForm, title: e.target.value })} placeholder="A simple app for..." /></Field>
                <label className="editor-field"><span>Problem</span><textarea value={needForm.problem} onChange={(e) => setNeedForm({ ...needForm, problem: e.target.value })} placeholder="What is missing today?" /></label>
                <div className="editor-grid">
                  <Field label="Crop / livestock"><input value={needForm.crop} onChange={(e) => setNeedForm({ ...needForm, crop: e.target.value })} /></Field>
                  <Field label="Region"><input value={needForm.region} onChange={(e) => setNeedForm({ ...needForm, region: e.target.value })} /></Field>
                </div>
                <button type="submit" className="btn-primary btn-small">Post need</button>
              </form>
            )}
            {view === 'opportunities' && <p className="tool-note">Developers, universities and organisations can browse these farmer-posted needs, then build or propose a tool through the provider submission workflow.</p>}
          </section>
          <section className="panel console-panel">
            <div className="rank-list">
              {opportunityNeeds.map((n) => (
                <div className="rank-row" key={n.id}>
                  <div className="rank-info" style={{ width: '100%' }}>
                    <strong>{n.title}</strong>
                    <small>{n.crop || 'General'} · {n.region || 'Any region'} · {n.author} · {n.date}</small>
                    <p className="muted" style={{ margin: '6px 0' }}>{n.problem}</p>
                    {(n.replies || []).map((r, i) => <p key={i} className="provider-reply"><strong>{r.author} ({r.role}):</strong> {r.text}</p>)}
                    <div className="action-row">
                      <button className="mini-btn" type="button" onClick={() => voteNeed(n.id)}>Upvote ({n.votes || 0})</button>
                      <ShareButtons title={n.title} path={view === 'opportunities' ? '/opportunities' : '/needs'} pushToast={pushToast} />
                      {view === 'opportunities' && <button className="mini-btn" type="button" onClick={() => go('seller-submit')}>Propose a solution</button>}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {tab === 'extension' && (
        <div className="console-grid">
          <section className="panel console-panel">
            <div className="panel-head"><div><h2>Extension officer mode</h2><p>Build a practical toolkit for a farming group</p></div></div>
            <p className="muted">Select tools to recommend. Share the list with a group. No personal farmer data is collected in this mode.</p>
            <div className="rank-list">
              {liveProducts.slice(0, 12).map((p) => (
                <label key={p.id} className="rank-row extension-pick-row">
                  <input type="checkbox" checked={extensionPick.includes(p.id)} onChange={() => toggleExtension(p.id)} />
                  <div className="rank-info"><strong>{p.name}</strong><small>{p.cat} · {p.offline}</small></div>
                </label>
              ))}
            </div>
            <div className="action-row" style={{ marginTop: 12 }}>
              <button className="btn-primary btn-small" type="button" onClick={shareExtensionPack}>Share extension toolkit</button>
              <button className="btn-ghost btn-small" type="button" onClick={() => setExtensionPick([])}>Clear</button>
            </div>
          </section>
          <section className="panel console-panel">
            <div className="panel-head"><div><h2>Recommended toolkit</h2><p>{extensionProducts.length} tools selected</p></div></div>
            <div className="product-grid">
              {extensionProducts.map((p) => <ProductCard key={p.id} p={p} {...cardProps} />)}
            </div>
            {!extensionProducts.length && <p className="muted">Choose tools on the left to build a shareable extension pack.</p>}
            <div className="tool-note" style={{ marginTop: 14 }}>Privacy note: this mode shares tool recommendations only. It does not track individual farmer resource usage.</div>
          </section>
        </div>
      )}
    </section>
  );
}

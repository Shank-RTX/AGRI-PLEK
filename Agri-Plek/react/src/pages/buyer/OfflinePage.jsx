import React, { useEffect, useMemo, useState } from 'react';
import { Metric } from '../../ui.jsx';
import { OFFLINE_DISTINCTION, toolOfflineCapability } from '../../phase9.js';

function readStandalone() {
  if (typeof window === 'undefined') return false;
  try {
    return window.matchMedia('(display-mode: standalone)').matches
      || window.navigator.standalone === true;
  } catch {
    return false;
  }
}

export default function OfflinePage({
  active, prefs, savedCount = 0, libraryCount = 0, catalogCount = 0,
  offlinePack, onPrepare, onClear, pushToast, tools = []
}) {
  const [online, setOnline] = useState(() => (typeof navigator === 'undefined' ? true : navigator.onLine));
  const [standalone, setStandalone] = useState(readStandalone);
  const [installPrompt, setInstallPrompt] = useState(null);

  useEffect(() => {
    function update() { setOnline(navigator.onLine); }
    function capture(event) { event.preventDefault(); setInstallPrompt(event); }
    function installed() { setStandalone(true); setInstallPrompt(null); }
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    window.addEventListener('beforeinstallprompt', capture);
    window.addEventListener('appinstalled', installed);
    return () => {
      window.removeEventListener('online', update);
      window.removeEventListener('offline', update);
      window.removeEventListener('beforeinstallprompt', capture);
      window.removeEventListener('appinstalled', installed);
    };
  }, []);

  const pack = useMemo(() => offlinePack || null, [offlinePack]);
  const levels = useMemo(() => tools.reduce((result, tool) => {
    const level = toolOfflineCapability(tool).level;
    result[level] = (result[level] || 0) + 1;
    return result;
  }, { full: 0, partial: 0, none: 0 }), [tools]);

  async function install() {
    if (!installPrompt) {
      pushToast?.('Use your browser menu → “Add to Home screen” to install the Chronicle.', 'warn');
      return;
    }
    installPrompt.prompt();
    const choice = await installPrompt.userChoice;
    if (choice?.outcome === 'accepted') {
      setStandalone(true);
      pushToast?.('✓ Chronicle installed for offline use');
    }
    setInstallPrompt(null);
  }

  return (
    <section className={'view offline-page' + (active ? ' active' : '')}>
      <div className="view-head">
        <h1>Chronicle offline</h1>
        <p>A field-ready reading pack, install guidance and honest network status.</p>
      </div>

      <div className={'network-banner ' + (online ? 'online' : 'offline')}>
        <span className="network-dot" />
        <div>
          <strong>{online ? 'Connected — the Chronicle is up to date' : 'Offline — saved reading stays available'}</strong>
          <small>{online
            ? 'New catalogue changes will be saved on this device as you browse.'
            : 'You can still read saved tools, toolkits and the last offline pack.'}</small>
        </div>
      </div>

      <div className="metrics">
        <Metric label="Catalogue tools" value={catalogCount} note="Listing text cached on this device" />
        <Metric label="Saved tools" value={savedCount} note="Shortlist stored on device" />
        <Metric label="My tools" value={libraryCount} note="Field library on device" />
        <Metric label="Offline pack" value={pack ? 'Ready' : 'Not built'} note={pack ? 'Built ' + new Date(pack.createdAt).toLocaleDateString() : 'Build one below'} />
      </div>

      <div className="console-grid">
        <section className="panel console-panel">
          <div className="panel-head"><div><h2>Install the app</h2><p>Add the Chronicle to your home screen</p></div></div>
          <p className="muted">
            The Chronicle is a single-file app. Once installed it keeps the edition styling and your local marketplace data on this device.
            It does not need an account to read the catalogue.
          </p>
          <div className="action-row wrap">
            <button className="btn-primary btn-small" type="button" onClick={install}>
              {standalone ? '✓ Installed' : installPrompt ? 'Install the Chronicle' : 'How to install'}
            </button>
            <span className="pill">{standalone ? 'Standalone mode' : 'Browser mode'}</span>
          </div>
          <div className="doc-list" style={{ marginTop: 12 }}>
            <li><strong>Android / Chrome:</strong> menu ⋮ → Add to Home screen.</li>
            <li><strong>iPhone / Safari:</strong> Share → Add to Home Screen.</li>
            <li><strong>Desktop:</strong> install icon in the address bar.</li>
          </div>
        </section>

        <section className="panel console-panel">
          <div className="panel-head"><div><h2>Offline pack</h2><p>Snapshot the catalogue and your shortlist</p></div></div>
          <p className="muted">
            Build a local snapshot before heading to the field. It stores the catalogue summary, saved tools and your library
            in this browser. It caches the listing — not the external tool itself.
            No farmer data leaves the device.
          </p>
          {pack ? (
            <div className="offline-pack">
              <div><strong>{pack.tools} tools</strong><small>{pack.saved} saved · {pack.library} in library</small></div>
              <small className="muted">Pack built {new Date(pack.createdAt).toLocaleString()}</small>
              <div className="action-row">
                <button className="btn-primary btn-small" type="button" onClick={onPrepare}>Rebuild pack</button>
                <button className="btn-ghost btn-small" type="button" onClick={onClear}>Clear pack</button>
              </div>
            </div>
          ) : (
            <button className="btn-primary" type="button" onClick={onPrepare}>Build offline pack</button>
          )}
          <p className="muted" style={{ fontSize: '.74rem', marginTop: 12 }}>
            Language preference: <strong>{prefs?.language || 'en'}</strong>. The pack does not download external videos or provider websites.
          </p>
        </section>
      </div>

      <section className="panel console-panel" style={{ marginTop: 18 }}>
        <div className="panel-head"><div><h2>Offline is two different things</h2><p>Marketplace access vs the external tool’s own capability</p></div></div>
        <div className="offline-split">
          <div className="offline-split-card marketplace">
            <span className="offline-kicker">This site</span>
            <strong>{OFFLINE_DISTINCTION.marketplace.title}</strong>
            <p>{OFFLINE_DISTINCTION.marketplace.summary}</p>
            <ul>{OFFLINE_DISTINCTION.marketplace.can.map((item) => <li key={item}>{item}</li>)}</ul>
            <small>Not covered: {OFFLINE_DISTINCTION.marketplace.cannot.join(' ')}</small>
          </div>
          <div className="offline-split-card tool">
            <span className="offline-kicker">External tool</span>
            <strong>{OFFLINE_DISTINCTION.tool.title}</strong>
            <p>{OFFLINE_DISTINCTION.tool.summary}</p>
            <ul>{OFFLINE_DISTINCTION.tool.levels.map((level) => (
              <li key={level.level}><b>{level.label}</b> — {level.detail}</li>
            ))}</ul>
            <small>{levels.full} tools claim full offline use · {levels.partial} partial · {levels.none} online only. Provider claims, not Chronicle guarantees.</small>
          </div>
        </div>
        <div className="infra-warning" role="note">{OFFLINE_DISTINCTION.warning}</div>
      </section>

      <section className="panel console-panel" style={{ marginTop: 18 }}>
        <div className="panel-head"><div><h2>What works without signal</h2><p>Designed for weak coverage and expensive data</p></div></div>
        <div className="offline-grid">
          <div><strong>Catalogue &amp; tool passports</strong><span>Prices, capabilities, offline notes and trust records stay readable.</span></div>
          <div><strong>Problem desk &amp; assistant</strong><span>The local matcher runs on device — no cloud model is called.</span></div>
          <div><strong>Toolkits &amp; learning</strong><span>Guides and curated collections remain available after first load.</span></div>
          <div><strong>Provider websites</strong><span>External links need a connection and are opened normally when online.</span></div>
        </div>
      </section>
    </section>
  );
}

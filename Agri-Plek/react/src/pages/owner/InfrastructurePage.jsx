import React, { useMemo, useState } from 'react';
import { Field, Metric } from '../../ui.jsx';
import { usePersistentState } from '../../usePersistentState.js';
import { PERMISSION_MATRIX } from '../../phase7.js';
import {
  STORAGE_TABLES, RELATIONSHIPS, API_ENDPOINTS, API_BASE, buildApiResponse,
  FILE_BUCKETS, fileRecordsFor, RESOURCE_ACCESS,
  SEARCH_FIELDS, buildSearchIndex, searchIndexed,
  ANALYTICS_EVENT_TYPES, summarizeEvents,
  NOTIFICATION_TEMPLATES, makeOutboxItem, deliverOutboxItem,
  RATE_LIMITS, SECURITY_HEADERS, accountSecuritySummary,
  collectBackupData, saveBackup, listBackups, verifyBackup, restoreBackup, downloadBackup,
  QUALITY_SUITES, ACCESSIBILITY_CHECKLIST, PERFORMANCE_BUDGET, performanceSnapshot,
  readMonitorLog, clearMonitorLog, DEPLOYMENT_TARGETS, ENVIRONMENT_CONFIG,
  runDataChecks, OFFLINE_DISTINCTION, toolOfflineCapability, PLATFORM_VERSION
} from '../../phase9.js';

const TABS = [
  ['health', 'Health & deployment'],
  ['data', 'Data, API & files'],
  ['security', 'Access & security'],
  ['analytics', 'Analytics & search'],
  ['backup', 'Backup & recovery'],
  ['quality', 'Quality & offline']
];

function formatBytes(value) {
  const bytes = Number(value) || 0;
  if (bytes > 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  if (bytes > 1024) return Math.round(bytes / 1024) + ' KB';
  return bytes + ' B';
}

function rowCount(key) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return 0;
    const value = JSON.parse(raw);
    if (Array.isArray(value)) return value.length;
    if (value && typeof value === 'object') return Object.keys(value).length;
    return 1;
  } catch {
    return 0;
  }
}

function statusClass(status) {
  if (['pass', 'sent', 'verified', 'ready', 'ok'].includes(status)) return '';
  if (['warn', 'queued', 'quarantined'].includes(status)) return ' warn';
  return ' off';
}

export function AdminInfrastructureView({
  active, catalog = [], categories = [], providers = [], reviews = [], orders = [],
  accounts = [], plans = {}, partnerKeys = [], integrations = [], institutions = [],
  distributions = [], auditLogs = [], needs = [], extras = {}, offlinePack = null,
  analyticsEvents = [], setAnalyticsEvents, notificationOutbox = [], setNotificationOutbox,
  currentAccount, pushToast, logAudit = () => {}, go
}) {
  const [tab, setTab] = useState('health');
  const [endpointPath, setEndpointPath] = useState(API_ENDPOINTS[0].path);
  const [apiResult, setApiResult] = useState(null);
  const [apiCalls, setApiCalls] = usePersistentState('chronicle-api-calls', []);
  const [searchIndexRecord, setSearchIndexRecord] = usePersistentState('chronicle-search-index', null);
  const [selfCheck, setSelfCheck] = usePersistentState('chronicle-self-check', null);
  const [indexQuery, setIndexQuery] = useState('');
  const [noteTemplate, setNoteTemplate] = useState(NOTIFICATION_TEMPLATES[0].id);
  const [noteRecipient, setNoteRecipient] = useState(currentAccount?.email || 'owner@chronicle.example');
  const [backupTick, setBackupTick] = useState(0);
  const [backupNotice, setBackupNotice] = useState('');
  const [importText, setImportText] = useState('');
  const [monitorTick, setMonitorTick] = useState(0);

  const monitor = useMemo(() => readMonitorLog(), [monitorTick]);
  const backups = useMemo(() => listBackups(), [backupTick]);
  const performance = performanceSnapshot();
  const security = accountSecuritySummary(accounts);
  const events = summarizeEvents(analyticsEvents);
  const index = useMemo(() => buildSearchIndex(catalog, extras), [catalog, extras]);
  const indexed = searchIndexRecord || index.stats;
  const searchMatches = useMemo(() => (indexQuery.trim() ? searchIndexed(index, indexQuery).slice(0, 8) : []), [index, indexQuery]);
  const files = useMemo(() => fileRecordsFor(catalog, [], extras), [catalog, extras]);
  const selectedEndpoint = API_ENDPOINTS.find((endpoint) => endpoint.path === endpointPath) || API_ENDPOINTS[0];
  const queuedCount = notificationOutbox.filter((item) => item.status === 'queued').length;
  const offlineLevels = useMemo(() => catalog.reduce((result, tool) => {
    const level = toolOfflineCapability(tool).level;
    result[level] = (result[level] || 0) + 1;
    return result;
  }, { full: 0, partial: 0, none: 0 }), [catalog]);

  function sendDemoRequest() {
    const result = buildApiResponse(selectedEndpoint, {
      catalog, categories, reviews, orders, providers, accounts, analyticsEvents,
      outbox: notificationOutbox, partnerKeys, backupCount: backups.length,
      indexRecord: indexed, auditLogs
    });
    setApiResult({ endpoint: selectedEndpoint.method + ' ' + API_BASE + selectedEndpoint.path, ...result });
    setApiCalls((previous) => [{
      id: 'call-' + Date.now().toString(36),
      method: selectedEndpoint.method,
      path: API_BASE + selectedEndpoint.path,
      status: result.status,
      latencyMs: result.latencyMs,
      at: new Date().toISOString()
    }, ...previous].slice(0, 25));
  }

  function rebuildIndex() {
    const built = buildSearchIndex(catalog, extras);
    setSearchIndexRecord({ ...built.stats, builtAt: new Date().toISOString() });
    logAudit('Search index rebuilt', built.stats.docs + ' tools · ' + built.stats.terms + ' terms');
    pushToast?.('✓ Search index rebuilt for ' + built.stats.docs + ' tools');
  }

  function queueNotification() {
    const item = makeOutboxItem(noteTemplate, noteRecipient, {
      orderId: 'CH-1042', name: 'Farm reader', items: 2, total: '$98',
      tool: 'RootSense Pro', plan: 'Growth', time: new Date().toLocaleString(),
      checksum: 'demo1a2b', device: 'Android · Chrome', count: 6, needs: 3, region: 'Free State'
    });
    setNotificationOutbox?.((previous) => [item, ...previous].slice(0, 100));
    logAudit('Test notification queued', item.template + ' → ' + item.to);
    pushToast?.('✓ ' + item.channel + ' notification queued');
  }

  function deliverQueued() {
    setNotificationOutbox?.((previous) => previous.map((item) => item.status === 'queued' ? deliverOutboxItem(item) : item));
    pushToast?.('✓ Queued notifications marked as sent');
  }

  function retryFailed() {
    setNotificationOutbox?.((previous) => previous.map((item) => item.status === 'failed' ? { ...item, status: 'queued' } : item));
    pushToast?.('Failed messages returned to the queue');
  }

  function createBackup() {
    const snapshot = collectBackupData();
    const history = saveBackup(snapshot);
    setBackupTick((value) => value + 1);
    setBackupNotice('Verified snapshot with ' + snapshot.keys + ' keys · checksum ' + snapshot.checksum);
    logAudit('Backup created', snapshot.keys + ' keys · ' + snapshot.checksum);
    pushToast?.('✓ Backup created and checksum verified');
    return history;
  }

  function downloadLatest() {
    const snapshot = backups[0] || collectBackupData();
    const ok = downloadBackup(snapshot);
    pushToast?.(ok ? '✓ Backup download started' : 'Download unavailable — use the local snapshot history', ok ? '' : 'warn');
  }

  function applySnapshot(snapshot, label) {
    const result = restoreBackup(snapshot);
    if (!result.ok) {
      setBackupNotice(result.error);
      pushToast?.(result.error, 'warn');
      return;
    }
    setBackupTick((value) => value + 1);
    setBackupNotice('Restored ' + result.keys + ' keys from ' + label + '. Reload the app to apply every screen.');
    logAudit('Backup restored', label + ' · ' + result.keys + ' keys');
    pushToast?.('✓ Backup restored — reload to apply');
  }

  function restoreLatest() {
    if (!backups.length) {
      setBackupNotice('No snapshot yet. Create a backup first.');
      pushToast?.('Create a backup before restoring', 'warn');
      return;
    }
    applySnapshot(backups[0], 'latest snapshot');
  }

  function importBackup() {
    let parsed;
    try {
      parsed = JSON.parse(importText);
    } catch {
      setBackupNotice('That text is not valid JSON.');
      pushToast?.('Backup JSON could not be read', 'warn');
      return;
    }
    const verdict = verifyBackup(parsed);
    if (!verdict.ok) {
      setBackupNotice(verdict.error);
      pushToast?.(verdict.error, 'warn');
      return;
    }
    applySnapshot(parsed, 'imported file');
  }

  function runChecks() {
    const result = runDataChecks({ catalog, categories, reviews, orders, accounts, providers, partnerKeys, plans, offlinePack, backups });
    setSelfCheck(result);
    logAudit('Data integrity self-check', result.passed + ' passed · ' + result.warned + ' warnings · ' + result.failed + ' failed');
    pushToast?.(result.failed ? result.failed + ' checks failed' : '✓ ' + result.passed + ' checks passed', result.failed ? 'warn' : '');
  }

  return (
    <section className={'view' + (active ? ' active' : '')}>
      <div className="view-head">
        <h1>Infrastructure &amp; quality</h1>
        <p>Schema, API contracts, security, analytics, backups, performance and the honest limits of the offline demo.</p>
      </div>

      <div className="tool-note">
        This is a local, inspectable simulation of the production stack for version {PLATFORM_VERSION}. No server is called:
        the API console, notification outbox, monitoring and backups operate on this device so the behaviour can be tested offline.
      </div>

      <div className="infra-tabs" role="tablist" aria-label="Infrastructure sections">
        {TABS.map(([id, label]) => (
          <button key={id} id={'infra-tab-' + id} role="tab" aria-selected={tab === id}
            aria-controls={'infra-panel-' + id} className={tab === id ? 'active' : ''}
            onClick={() => setTab(id)}>{label}</button>
        ))}
      </div>

      {tab === 'health' && (
        <div id="infra-panel-health" role="tabpanel" aria-labelledby="infra-tab-health">
          <div className="metrics">
            <Metric label="Platform status" value={performance.online ? 'Operational' : 'Offline mode'} note={performance.online ? 'Local marketplace ready' : 'Cached reading still works'} />
            <Metric label="Storage footprint" value={formatBytes(performance.storageBytes)} note="On-device marketplace data" />
            <Metric label="Boot time" value={performance.bootMs ? performance.bootMs + ' ms' : 'Not measured'} note="First screen on this device" />
            <Metric label="Monitor events" value={monitor.length} note="Client errors captured locally" />
          </div>

          <div className="console-grid">
            <section className="panel console-panel">
              <div className="panel-head"><div><h2>Application health</h2><p>Checks that run without a server</p></div></div>
              <div className="infra-list">
                {[
                  ['Local storage', typeof localStorage !== 'undefined' ? 'Read/write available' : 'Unavailable', typeof localStorage !== 'undefined'],
                  ['Network', performance.online ? 'Connected' : 'Offline — cached reading only', performance.online],
                  ['Installable manifest', document.querySelector('link[rel="manifest"]') ? 'Runtime manifest present' : 'Not injected in this environment', !!document.querySelector('link[rel="manifest"]')],
                  ['API contract', API_ENDPOINTS.length + ' endpoints documented', true],
                  ['Backup history', backups.length ? backups.length + ' verified snapshot(s)' : 'No snapshot yet', backups.length > 0],
                  ['Search index', indexed && indexed.builtAt ? 'Built ' + new Date(indexed.builtAt).toLocaleString() : 'Using live index', true]
                ].map(([name, detail, ok]) => (
                  <div className="infra-check" key={name}>
                    <span className={'infra-dot ' + (ok ? 'ok' : 'warn')} />
                    <div><strong>{name}</strong><small>{detail}</small></div>
                  </div>
                ))}
              </div>
            </section>

            <section className="panel console-panel">
              <div className="panel-head"><div><h2>Performance budget</h2><p>Low-end phones and slow connections</p></div></div>
              <div className="table-wrap"><table>
                <thead><tr><th>Metric</th><th>Budget</th><th>Measured</th></tr></thead>
                <tbody>
                  <tr><td>Single-file HTML</td><td>{PERFORMANCE_BUDGET[0].budget}</td><td>{formatBytes(performance.htmlBytes)}</td></tr>
                  <tr><td>Estimated gzip</td><td>{PERFORMANCE_BUDGET[1].budget}</td><td>{formatBytes(performance.gzipBytes)}</td></tr>
                  <tr><td>Boot to first screen</td><td>{PERFORMANCE_BUDGET[2].budget}</td><td>{performance.bootMs ? performance.bootMs + ' ms' : 'Not measured'}</td></tr>
                  <tr><td>DOM nodes</td><td>{PERFORMANCE_BUDGET[3].budget}</td><td>{performance.domNodes.toLocaleString()}</td></tr>
                  <tr><td>Local storage</td><td>{PERFORMANCE_BUDGET[4].budget}</td><td>{formatBytes(performance.storageBytes)}</td></tr>
                  <tr><td>Device memory</td><td>Graceful fallback</td><td>{performance.deviceMemory ? performance.deviceMemory + ' GB' : 'Not exposed'}</td></tr>
                  <tr><td>CPU cores</td><td>Single-core usable</td><td>{performance.cores || 'Not exposed'}</td></tr>
                </tbody>
              </table></div>
              <p className="muted" style={{ fontSize: '.74rem' }}>Images lazy-load, long lists stay local, and the bundle is one cached file. Boot time is measured on this device, not a lab average.</p>
            </section>
          </div>

          <section className="panel console-panel" style={{ marginTop: 18 }}>
            <div className="panel-head"><div><h2>Monitoring</h2><p>Error tracking and uptime signals</p></div><button className="mini-btn" onClick={() => { clearMonitorLog(); setMonitorTick((value) => value + 1); pushToast?.('Monitor log cleared'); }}>Clear log</button></div>
            <p className="muted">Unhandled client errors and rejected promises are captured by the runtime and stored only on this device. Production would forward the same events to an error collector.</p>
            {monitor.length ? (
              <div className="table-wrap"><table>
                <thead><tr><th>Time</th><th>Type</th><th>Message</th></tr></thead>
                <tbody>{monitor.slice(0, 10).map((entry) => (
                  <tr key={entry.id}><td>{new Date(entry.at).toLocaleString()}</td><td><span className="badge warn">{entry.type}</span></td><td>{entry.message}</td></tr>
                ))}</tbody>
              </table></div>
            ) : <p className="muted">No client errors recorded. Health checks are shown above.</p>}
          </section>

          <div className="console-grid" style={{ marginTop: 18 }}>
            <section className="panel console-panel">
              <div className="panel-head"><div><h2>Deployment</h2><p>Production hosting and release rules</p></div></div>
              <div className="table-wrap"><table>
                <thead><tr><th>Item</th><th>Configuration</th><th>Status</th></tr></thead>
                <tbody>{DEPLOYMENT_TARGETS.map((row) => (
                  <tr key={row.item}><td><strong>{row.item}</strong></td><td>{row.value}</td><td><span className="badge">{row.status}</span></td></tr>
                ))}</tbody>
              </table></div>
            </section>

            <section className="panel console-panel">
              <div className="panel-head"><div><h2>Environment configuration</h2><p>Secrets never enter the client bundle</p></div></div>
              <div className="table-wrap"><table>
                <thead><tr><th>Variable</th><th>Required</th><th>Purpose</th></tr></thead>
                <tbody>{ENVIRONMENT_CONFIG.map((row) => (
                  <tr key={row.key}><td><code>{row.key}</code></td><td>{row.required ? 'Yes' : 'Optional'}</td><td>{row.note}</td></tr>
                ))}</tbody>
              </table></div>
            </section>
          </div>
        </div>
      )}

      {tab === 'data' && (
        <div id="infra-panel-data" role="tabpanel" aria-labelledby="infra-tab-data">
          <div className="section-head"><div><h2>Database schema</h2><p>Entities, keys, sensitivity and retention</p></div><span className="pill">{STORAGE_TABLES.length} tables</span></div>
          <div className="table-wrap panel"><table>
            <thead><tr><th>Table</th><th>Domain</th><th>Rows</th><th>Purpose</th><th>Sensitivity / retention</th></tr></thead>
            <tbody>{STORAGE_TABLES.map((table) => (
              <tr key={table.key}>
                <td><strong>{table.table}</strong><small className="infra-key">{table.key}</small></td>
                <td>{table.domain}</td>
                <td>{rowCount(table.key)}</td>
                <td>{table.purpose}<small className="infra-key">{table.relations}</small></td>
                <td>{table.sensitivity}<small className="infra-key">{table.retention}</small></td>
              </tr>
            ))}</tbody>
          </table></div>

          <div className="console-grid" style={{ marginTop: 18 }}>
            <section className="panel console-panel">
              <div className="panel-head"><div><h2>Relationships</h2><p>How records resolve across the marketplace</p></div></div>
              <div className="table-wrap"><table>
                <thead><tr><th>Relation</th><th>Type</th><th>Rule</th></tr></thead>
                <tbody>{RELATIONSHIPS.map(([from, to, type, rule]) => (
                  <tr key={from + to}><td><strong>{from} → {to}</strong></td><td>{type}</td><td>{rule}</td></tr>
                ))}</tbody>
              </table></div>
            </section>

            <section className="panel console-panel">
              <div className="panel-head"><div><h2>File storage</h2><p>Buckets, validation and visibility</p></div></div>
              <div className="table-wrap"><table>
                <thead><tr><th>Bucket</th><th>Types / limit</th><th>Visibility</th><th>Validation</th></tr></thead>
                <tbody>{FILE_BUCKETS.map((bucket) => (
                  <tr key={bucket.id}><td><strong>{bucket.label}</strong><small className="infra-key">{bucket.purpose}</small></td><td>{bucket.mime}<small className="infra-key">Max {bucket.maxMB} MB</small></td><td>{bucket.visibility}</td><td>{bucket.validation}</td></tr>
                ))}</tbody>
              </table></div>
              <div className="table-wrap" style={{ marginTop: 12 }}><table>
                <thead><tr><th>Stored file</th><th>Bucket</th><th>Owner</th><th>Size</th><th>Status</th></tr></thead>
                <tbody>{files.slice(0, 6).map((file) => (
                  <tr key={file.id}><td>{file.name}</td><td>{file.bucket}</td><td>{file.owner}</td><td>{file.sizeKB > 1024 ? (file.sizeKB / 1024).toFixed(1) + ' MB' : file.sizeKB + ' KB'}</td><td><span className={'badge' + statusClass(file.status)}>{file.status}</span></td></tr>
                ))}</tbody>
              </table></div>
            </section>
          </div>

          <section className="panel console-panel" style={{ marginTop: 18 }}>
            <div className="panel-head"><div><h2>Backend API</h2><p>Marketplace operations with auth and scope</p></div><span className="pill">{API_ENDPOINTS.length} endpoints</span></div>
            <div className="table-wrap"><table>
              <thead><tr><th>Method</th><th>Endpoint</th><th>Auth</th><th>Scope</th><th>Operation</th></tr></thead>
              <tbody>{API_ENDPOINTS.map((endpoint) => (
                <tr key={endpoint.method + endpoint.path}>
                  <td><span className={'method ' + endpoint.method.toLowerCase()}>{endpoint.method}</span></td>
                  <td><code>{API_BASE + endpoint.path}</code></td>
                  <td>{endpoint.auth}</td>
                  <td><code>{endpoint.scope}</code></td>
                  <td>{endpoint.description}</td>
                </tr>
              ))}</tbody>
            </table></div>
          </section>

          <div className="console-grid" style={{ marginTop: 18 }}>
            <section className="panel console-panel">
              <div className="panel-head"><div><h2>API console</h2><p>Simulated request against local data</p></div></div>
              <Field label="Endpoint">
                <select aria-label="API endpoint" value={endpointPath} onChange={(event) => setEndpointPath(event.target.value)}>
                  {API_ENDPOINTS.map((endpoint) => <option key={endpoint.method + endpoint.path} value={endpoint.path}>{endpoint.method} {endpoint.path}</option>)}
                </select>
              </Field>
              <div className="action-row wrap" style={{ marginTop: 10 }}>
                <button className="btn-primary btn-small" onClick={sendDemoRequest}>Send demo request</button>
                <span className="pill">{selectedEndpoint.auth} · {selectedEndpoint.scope}</span>
              </div>
              {apiResult && (
                <pre className="api-response" aria-live="polite">{JSON.stringify(apiResult, null, 2)}</pre>
              )}
              <p className="muted" style={{ fontSize: '.74rem' }}>No network request is made. Responses are derived from the same localStorage records the buyer and provider screens use.</p>
            </section>

            <section className="panel console-panel">
              <div className="panel-head"><div><h2>Request log</h2><p>Recent simulated API calls</p></div></div>
              {apiCalls.length ? (
                <div className="table-wrap"><table>
                  <thead><tr><th>Method</th><th>Path</th><th>Status</th><th>Latency</th></tr></thead>
                  <tbody>{apiCalls.slice(0, 8).map((call) => (
                    <tr key={call.id}><td>{call.method}</td><td><code>{call.path}</code></td><td><span className="badge">{call.status}</span></td><td>{call.latencyMs} ms</td></tr>
                  ))}</tbody>
                </table></div>
              ) : <p className="muted">Send a demo request to populate the local call log.</p>}
            </section>
          </div>
        </div>
      )}

      {tab === 'security' && (
        <div id="infra-panel-security" role="tabpanel" aria-labelledby="infra-tab-security">
          <div className="metrics">
            <Metric label="Accounts" value={security.total} note={security.verified + ' email-verified'} />
            <Metric label="Owners" value={security.admins} note="Administrator access is provisioned only" />
            <Metric label="Locked now" value={security.locked} note="5 attempts / 15 minutes" />
            <Metric label="Partner keys" value={partnerKeys.filter((key) => !key.revokedAt).length} note="Scoped, revocable" />
          </div>

          <div className="console-grid">
            <section className="panel console-panel">
              <div className="panel-head"><div><h2>Access control</h2><p>Protected resources by role</p></div></div>
              <div className="table-wrap"><table>
                <thead><tr><th>Resource</th><th>Buyer</th><th>Provider</th><th>Organisation</th><th>Owner</th></tr></thead>
                <tbody>{RESOURCE_ACCESS.map((row) => (
                  <tr key={row.resource}><td><strong>{row.resource}</strong></td><td>{row.buyer}</td><td>{row.provider}</td><td>{row.organisation}</td><td>{row.owner}</td></tr>
                ))}</tbody>
              </table></div>
              <div className="table-wrap" style={{ marginTop: 12 }}><table>
                <thead><tr><th>Role</th><th>Permissions</th></tr></thead>
                <tbody>{PERMISSION_MATRIX.map((row) => (
                  <tr key={row.role}><td><strong>{row.role}</strong></td><td><div className="action-row wrap">{row.permissions.map((permission) => <span className="pill" key={permission}>{permission}</span>)}</div></td></tr>
                ))}</tbody>
              </table></div>
            </section>

            <section className="panel console-panel">
              <div className="panel-head"><div><h2>Authentication posture</h2><p>What is enforced in this build</p></div></div>
              <div className="infra-list">
                {[
                  ['Salted password hashes', 'Passwords are hashed with a per-account salt; plain text is never stored.'],
                  ['Login throttling', 'Five failed attempts lock the account for 15 minutes.'],
                  ['Email verification', 'Unverified accounts must verify before their first session.'],
                  ['Role boundaries', 'Public signup offers farmer, provider and organisation only.'],
                  ['Session expiry', 'Sessions carry an explicit expiry and are revalidated on load.'],
                  ['Secret handling', 'Partner keys are shown once and stored as demo prefixes; no card data is captured.']
                ].map(([title, detail]) => (
                  <div className="infra-check" key={title}>
                    <span className="infra-dot ok" />
                    <div><strong>{title}</strong><small>{detail}</small></div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <div className="console-grid" style={{ marginTop: 18 }}>
            <section className="panel console-panel">
              <div className="panel-head"><div><h2>Rate limiting</h2><p>Abuse controls for sensitive actions</p></div></div>
              <div className="table-wrap"><table>
                <thead><tr><th>Scope</th><th>Limit</th><th>Window</th><th>Behaviour</th></tr></thead>
                <tbody>{RATE_LIMITS.map((row) => (
                  <tr key={row.scope}><td><strong>{row.scope}</strong></td><td>{row.limit}</td><td>{row.window}</td><td>{row.behaviour}</td></tr>
                ))}</tbody>
              </table></div>
            </section>

            <section className="panel console-panel">
              <div className="panel-head"><div><h2>Security headers</h2><p>Production response policy</p></div></div>
              <div className="table-wrap"><table>
                <thead><tr><th>Header</th><th>Value</th><th>Purpose</th></tr></thead>
                <tbody>{SECURITY_HEADERS.map((row) => (
                  <tr key={row.header}><td><code>{row.header}</code></td><td><code>{row.value}</code></td><td>{row.note}</td></tr>
                ))}</tbody>
              </table></div>
            </section>
          </div>
        </div>
      )}

      {tab === 'analytics' && (
        <div id="infra-panel-analytics" role="tabpanel" aria-labelledby="infra-tab-analytics">
          <div className="metrics">
            <Metric label="Tracked events" value={events.total} note="Meaningful marketplace actions" />
            <Metric label="Last 24 hours" value={events.last24h} note="Rolling local window" />
            <Metric label="Event types" value={events.names} note="Schema below" />
            <Metric label="Outbox queue" value={queuedCount} note="Email, SMS and in-app" />
          </div>

          <div className="console-grid">
            <section className="panel console-panel">
              <div className="panel-head"><div><h2>Analytics infrastructure</h2><p>Events that drive discovery-to-usage reporting</p></div></div>
              <div className="table-wrap"><table>
                <thead><tr><th>Event</th><th>Category</th><th>Properties</th><th>Meaning</th></tr></thead>
                <tbody>{ANALYTICS_EVENT_TYPES.map((event) => (
                  <tr key={event.name}><td><code>{event.name}</code></td><td>{event.category}</td><td><code>{event.props}</code></td><td>{event.description}</td></tr>
                ))}</tbody>
              </table></div>
              <div className="action-row wrap" style={{ marginTop: 10 }}>
                <button className="mini-btn" onClick={() => {
                  setAnalyticsEvents?.((previous) => [{ id: 'evt-demo-' + Date.now().toString(36), name: 'search.performed', at: new Date().toISOString(), role: 'admin', props: { words: 3, route: 'problem', source: 'owner-demo' } }, ...previous].slice(0, 500));
                  pushToast?.('✓ Demo analytics event recorded');
                }}>Record demo event</button>
                <span className="pill">{auditLogs.length} audit entries</span>
              </div>
            </section>

            <section className="panel console-panel">
              <div className="panel-head"><div><h2>Recent events</h2><p>Newest first, stored on this device</p></div></div>
              {analyticsEvents.length ? (
                <div className="table-wrap"><table>
                  <thead><tr><th>Event</th><th>Role</th><th>Properties</th><th>Time</th></tr></thead>
                  <tbody>{analyticsEvents.slice(0, 12).map((event) => (
                    <tr key={event.id}><td><code>{event.name}</code></td><td>{event.role || 'buyer'}</td><td><code>{JSON.stringify(event.props || {})}</code></td><td>{new Date(event.at).toLocaleTimeString()}</td></tr>
                  ))}</tbody>
                </table></div>
              ) : <p className="muted">No events recorded yet.</p>}
            </section>
          </div>

          <div className="console-grid" style={{ marginTop: 18 }}>
            <section className="panel console-panel">
              <div className="panel-head"><div><h2>Search infrastructure</h2><p>Local inverted index with weighted fields</p></div><button className="mini-btn" onClick={rebuildIndex}>Rebuild index</button></div>
              <div className="metrics infra-metrics">
                <Metric label="Documents" value={indexed.docs || 0} note="Catalogue tools" />
                <Metric label="Terms" value={indexed.terms || 0} note="Unique tokens" />
                <Metric label="Avg tokens" value={indexed.avgTokens || 0} note="Per tool" />
                <Metric label="Missing fields" value={indexed.missingFields || 0} note="Name, category or description" />
              </div>
              <div className="chip-row" style={{ margin: '10px 0' }}>
                {SEARCH_FIELDS.map(([field, weight]) => <span className="chip small" key={field}>{field} ×{weight}</span>)}
              </div>
              <p className="muted" style={{ fontSize: '.74rem' }}>Index built {indexed.builtAt ? new Date(indexed.builtAt).toLocaleString() : 'live'} · {indexed.engine || 'local inverted index'} · {indexed.duplicateIds || 0} duplicate ids.</p>
              <div className="assistant-form" style={{ marginTop: 8 }}>
                <label htmlFor="infraIndexQuery">Test the index</label>
                <input id="infraIndexQuery" type="text" value={indexQuery} onChange={(event) => setIndexQuery(event.target.value)} placeholder="e.g. maize pest offline" />
              </div>
              {indexQuery.trim() && (
                <div className="rank-list" style={{ marginTop: 10 }}>
                  {searchMatches.length ? searchMatches.map((match) => (
                    <div className="rank-row" key={match.id}>
                      <div className="rank-info"><strong>{match.name}</strong><small>{match.cat} · {match.seller}</small></div>
                      <span className="pill">score {match.score}</span>
                    </div>
                  )) : <p className="muted">No indexed match. Try a crop, symptom or tool name.</p>}
                </div>
              )}
            </section>

            <section className="panel console-panel">
              <div className="panel-head"><div><h2>Notification infrastructure</h2><p>Email, SMS and in-app templates</p></div><span className="pill">{notificationOutbox.length} messages</span></div>
              <div className="table-wrap"><table>
                <thead><tr><th>Template</th><th>Channel</th><th>Subject</th></tr></thead>
                <tbody>{NOTIFICATION_TEMPLATES.map((template) => (
                  <tr key={template.id}><td><strong>{template.label}</strong></td><td>{template.channel}</td><td>{template.subject}</td></tr>
                ))}</tbody>
              </table></div>
              <div className="infra-form">
                <Field label="Template">
                  <select aria-label="Notification template" value={noteTemplate} onChange={(event) => setNoteTemplate(event.target.value)}>
                    {NOTIFICATION_TEMPLATES.map((template) => <option key={template.id} value={template.id}>{template.label} · {template.channel}</option>)}
                  </select>
                </Field>
                <Field label="Recipient">
                  <input aria-label="Notification recipient" type="text" value={noteRecipient} onChange={(event) => setNoteRecipient(event.target.value)} />
                </Field>
                <button className="btn-primary btn-small" onClick={queueNotification}>Queue notification</button>
              </div>
            </section>
          </div>

          <section className="panel console-panel" style={{ marginTop: 18 }}>
            <div className="panel-head"><div><h2>Delivery outbox</h2><p>Retry failures or send the current queue</p></div>
              <div className="action-row"><button className="mini-btn" onClick={retryFailed}>Retry failed</button><button className="mini-btn" onClick={deliverQueued}>Send queued</button></div>
            </div>
            {notificationOutbox.length ? (
              <div className="table-wrap"><table>
                <thead><tr><th>Message</th><th>Channel</th><th>Recipient</th><th>Status</th><th>Attempts</th><th>Created</th></tr></thead>
                <tbody>{notificationOutbox.slice(0, 12).map((item) => (
                  <tr key={item.id}><td><strong>{item.template}</strong><small className="infra-key">{item.subject}</small></td><td>{item.channel}</td><td>{item.to}</td><td><span className={'badge' + statusClass(item.status)}>{item.status}</span></td><td>{item.attempts}</td><td>{new Date(item.createdAt).toLocaleString()}</td></tr>
                ))}</tbody>
              </table></div>
            ) : <p className="muted">No notifications in the outbox.</p>}
          </section>
        </div>
      )}

      {tab === 'backup' && (
        <div id="infra-panel-backup" role="tabpanel" aria-labelledby="infra-tab-backup">
          <div className="metrics">
            <Metric label="Snapshots" value={backups.length} note="Latest five kept" />
            <Metric label="Latest" value={backups[0] ? new Date(backups[0].createdAt).toLocaleDateString() : 'None'} note={backups[0] ? backups[0].keys + ' keys' : 'Create one below'} />
            <Metric label="Checksum" value={backups[0]?.checksum || '—'} note="Verified before restore" />
            <Metric label="Storage mode" value="On-device" note="No farmer data leaves the phone" />
          </div>

          <section className="panel console-panel">
            <div className="panel-head"><div><h2>Backup &amp; recovery</h2><p>Create, download and restore a verified snapshot</p></div></div>
            <div className="action-row wrap">
              <button className="btn-primary btn-small" onClick={createBackup}>Create backup</button>
              <button className="btn-ghost btn-small" onClick={downloadLatest}>Download latest</button>
              <button className="btn-ghost btn-small" onClick={restoreLatest}>Restore latest</button>
              <button className="btn-ghost btn-small" onClick={() => go?.('offline')}>Buyer offline page</button>
            </div>
            {backupNotice && <div className="tool-note" role="status" style={{ marginTop: 12 }}>{backupNotice}</div>}
            <div className="table-wrap" style={{ marginTop: 12 }}><table>
              <thead><tr><th>Snapshot</th><th>Created</th><th>Keys</th><th>Checksum</th><th>Status</th><th>Action</th></tr></thead>
              <tbody>{backups.length ? backups.map((backup) => (
                <tr key={backup.id || backup.createdAt}>
                  <td><strong>{backup.id || 'snapshot'}</strong></td>
                  <td>{new Date(backup.createdAt).toLocaleString()}</td>
                  <td>{backup.keys}</td>
                  <td><code>{backup.checksum}</code></td>
                  <td><span className={'badge' + (verifyBackup(backup).ok ? '' : ' off')}>{verifyBackup(backup).ok ? 'verified' : 'invalid'}</span></td>
                  <td><button className="mini-btn" onClick={() => applySnapshot(backup, backup.id || 'snapshot')}>Restore</button></td>
                </tr>
              )) : <tr><td colSpan="6" className="muted">No snapshots yet. Create the first verified backup above.</td></tr>}</tbody>
            </table></div>
          </section>

          <div className="console-grid" style={{ marginTop: 18 }}>
            <section className="panel console-panel">
              <div className="panel-head"><div><h2>Import a backup</h2><p>Paste a Chronicle JSON snapshot</p></div></div>
              <textarea className="infra-import" aria-label="Backup JSON" rows="7" value={importText} onChange={(event) => setImportText(event.target.value)} placeholder='{"format":"chronicle-backup", ...}' />
              <div className="action-row" style={{ marginTop: 8 }}>
                <button className="btn-primary btn-small" onClick={importBackup}>Verify &amp; restore</button>
                <button className="btn-ghost btn-small" onClick={() => setImportText('')}>Clear</button>
              </div>
              <p className="muted" style={{ fontSize: '.74rem' }}>Restore checks the format and checksum before writing. A fresh reload is needed for every screen to re-read the restored records.</p>
            </section>

            <section className="panel console-panel">
              <div className="panel-head"><div><h2>Recovery runbook</h2><p>What happens when data is lost or corrupt</p></div></div>
              <ol className="infra-steps">
                <li><strong>Detect</strong> — the self-check on the Quality tab flags broken references and checksum failures.</li>
                <li><strong>Isolate</strong> — stop provider edits and keep the current device snapshot.</li>
                <li><strong>Restore</strong> — choose the latest verified snapshot or import the owner’s download.</li>
                <li><strong>Verify</strong> — rerun the data self-check and open a buyer listing, order and provider plan.</li>
                <li><strong>Record</strong> — the restore writes an audit entry with the checksum and key count.</li>
              </ol>
              <p className="muted" style={{ fontSize: '.74rem' }}>Production would encrypt snapshots at rest, copy them off-device daily and test a restore monthly. This demo keeps the same shape but never claims an off-device copy exists.</p>
            </section>
          </div>
        </div>
      )}

      {tab === 'quality' && (
        <div id="infra-panel-quality" role="tabpanel" aria-labelledby="infra-tab-quality">
          <div className="console-grid">
            <section className="panel console-panel">
              <div className="panel-head"><div><h2>Testing</h2><p>Unit, integration and end-to-end coverage</p></div><span className="pill">{QUALITY_SUITES.length} suites</span></div>
              <div className="table-wrap"><table>
                <thead><tr><th>Suite</th><th>Layer</th><th>Covers</th><th>Status</th></tr></thead>
                <tbody>{QUALITY_SUITES.map((suite) => (
                  <tr key={suite.suite}><td><code>{suite.suite}</code></td><td>{suite.layer}</td><td>{suite.covers}</td><td><span className="badge">covered</span></td></tr>
                ))}</tbody>
              </table></div>
              <p className="muted" style={{ fontSize: '.74rem' }}>Suites run against the built single-file bundle with jsdom. The self-check below verifies the live data on this device.</p>
            </section>

            <section className="panel console-panel">
              <div className="panel-head"><div><h2>Accessibility</h2><p>Keyboard, readable text and screen readers</p></div></div>
              <div className="table-wrap"><table>
                <thead><tr><th>Control</th><th>Status</th></tr></thead>
                <tbody>{ACCESSIBILITY_CHECKLIST.map((row) => (
                  <tr key={row.item}><td>{row.item}</td><td><span className={row.status.startsWith('Implemented') ? 'badge' : 'badge warn'}>{row.status}</span></td></tr>
                ))}</tbody>
              </table></div>
            </section>
          </div>

          <section className="panel console-panel" style={{ marginTop: 18 }}>
            <div className="panel-head"><div><h2>Data integrity self-check</h2><p>Referential checks against the current device records</p></div><button className="btn-primary btn-small" onClick={runChecks}>Run self-check</button></div>
            {selfCheck ? (
              <>
                <div className="action-row wrap" style={{ marginBottom: 10 }}>
                  <span className="pill">{selfCheck.passed} passed</span>
                  <span className="pill">{selfCheck.warned} warnings</span>
                  <span className={'badge' + (selfCheck.failed ? ' off' : '')}>{selfCheck.failed} failed</span>
                  <small className="muted">Run {new Date(selfCheck.at).toLocaleString()}</small>
                </div>
                <div className="table-wrap"><table>
                  <thead><tr><th>Check</th><th>Status</th><th>Detail</th></tr></thead>
                  <tbody>{selfCheck.checks.map((check) => (
                    <tr key={check.name}><td>{check.name}</td><td><span className={'badge' + statusClass(check.status)}>{check.status}</span></td><td>{check.detail}</td></tr>
                  ))}</tbody>
                </table></div>
              </>
            ) : <p className="muted">Run the checks after a restore, a provider import or a schema change.</p>}
          </section>

          <section className="panel console-panel" style={{ marginTop: 18 }}>
            <div className="panel-head"><div><h2>Offline experience distinction</h2><p>Marketplace caching is not the external tool’s offline mode</p></div></div>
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
                <ul>{OFFLINE_DISTINCTION.tool.levels.map((level) => <li key={level.level}><b>{level.label}</b> — {level.detail}</li>)}</ul>
                <small>{offlineLevels.full} tools claim full offline use · {offlineLevels.partial} partial · {offlineLevels.none} online only.</small>
              </div>
            </div>
            <div className="infra-warning" role="note">{OFFLINE_DISTINCTION.warning}</div>
          </section>

          <section className="panel console-panel" style={{ marginTop: 18 }}>
            <div className="panel-head"><div><h2>Demo boundaries</h2><p>What is real here and what is simulated</p></div></div>
            <div className="offline-grid">
              <div><strong>Real on this device</strong><span>Schema-backed localStorage records, referential checks, hashed demo passwords, backups with checksums, keyboard navigation.</span></div>
              <div><strong>Deliberately simulated</strong><span>HTTP API responses, email/SMS delivery, provider payment links, partner keys, monitoring transport and CDN deployment.</span></div>
              <div><strong>Not claimed</strong><span>No live server, no real card processing, no cloud AI model and no off-device backup copy.</span></div>
              <div><strong>Production path</strong><span>Replace the local adapters with the documented endpoints, keep the same event names and backup format.</span></div>
            </div>
          </section>
        </div>
      )}
    </section>
  );
}

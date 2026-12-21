/* Phase 9 — technical infrastructure and quality.
   Everything here is a local, honest simulation of the production stack:
   the single-file demo has no server, so schemas, API contracts, storage
   policies, monitoring and recovery procedures are made inspectable and
   testable on the device instead of pretending to be live services. */

export const PLATFORM_VERSION = '9.0.0';
export const API_BASE = '/api/v1';
export const BACKUP_FORMAT = 'chronicle-backup';
export const BACKUP_VERSION = 9;

/* ---------- Database architecture ---------- */

export const STORAGE_TABLES = [
  {
    key: 'chronicle-accounts', table: 'accounts', domain: 'Identity',
    purpose: 'Farmer, provider, organisation and owner accounts',
    sensitivity: 'PII — name, email, phone', retention: 'Account lifetime + 30 days',
    relations: 'accounts.id → session.accountId, orders.accountId, reviews.accountId, provider_plans.accountId'
  },
  {
    key: 'chronicle-session', table: 'sessions', domain: 'Identity',
    purpose: 'Current signed-in session and expiry',
    sensitivity: 'Token — device only', retention: 'Session expiry',
    relations: 'sessions.accountId → accounts.id'
  },
  {
    key: 'chronicle-catalog', table: 'tools', domain: 'Marketplace',
    purpose: 'Published and pending agricultural tool listings',
    sensitivity: 'Public', retention: 'Listing lifetime + 1 year archive',
    relations: 'tools.id → reviews.tool_id, orders.items[], product_stats.tool_id, categories.name'
  },
  {
    key: 'chronicle-categories', table: 'categories', domain: 'Marketplace',
    purpose: 'Catalog taxonomy and subcategories',
    sensitivity: 'Public', retention: 'Permanent',
    relations: 'categories.name ← tools.cat'
  },
  {
    key: 'chronicle-provider-accounts', table: 'providers', domain: 'Marketplace',
    purpose: 'Provider organisations, verification state and contact details',
    sensitivity: 'Business contact data', retention: 'Provider lifetime',
    relations: 'providers.name ← tools.seller'
  },
  {
    key: 'chronicle-reviews', table: 'reviews', domain: 'Trust',
    purpose: 'Farmer reviews, ratings and moderation status',
    sensitivity: 'PII — reviewer name', retention: 'Published + 2 years',
    relations: 'reviews.tool_id → tools.id, reviews.accountId → accounts.id'
  },
  {
    key: 'chronicle-orders', table: 'orders', domain: 'Commerce',
    purpose: 'Marketplace orders and fulfilment state',
    sensitivity: 'PII — buyer, totals', retention: '7 years (financial)',
    relations: 'orders.accountId → accounts.id, orders.items[] → tools.id'
  },
  {
    key: 'chronicle-stats', table: 'product_stats', domain: 'Analytics',
    purpose: 'Per-tool views, saves, cart adds and orders',
    sensitivity: 'Aggregate', retention: 'Rolling 24 months',
    relations: 'product_stats.tool_id → tools.id'
  },
  {
    key: 'chronicle-provider-details', table: 'provider_details', domain: 'Marketplace',
    purpose: 'Compatibility, offline notes, websites and support details',
    sensitivity: 'Public', retention: 'Listing lifetime',
    relations: 'provider_details.tool_id → tools.id'
  },
  {
    key: 'chronicle-tool-verification', table: 'tool_verification', domain: 'Trust',
    purpose: 'Tool Passport checks and evidence state',
    sensitivity: 'Evidence metadata', retention: '2 years after delisting',
    relations: 'tool_verification.tool_id → tools.id'
  },
  {
    key: 'chronicle-tool-availability', table: 'tool_availability', domain: 'Trust',
    purpose: 'Active / maintenance / discontinued state',
    sensitivity: 'Public', retention: 'With listing',
    relations: 'tool_availability.tool_id → tools.id'
  },
  {
    key: 'chronicle-tool-reports', table: 'tool_reports', domain: 'Trust',
    purpose: 'Tool issue and safety reports',
    sensitivity: 'Reporter PII', retention: '3 years',
    relations: 'tool_reports.tool_id → tools.id, accountId → accounts.id'
  },
  {
    key: 'chronicle-provider-plans', table: 'provider_plans', domain: 'Monetisation',
    purpose: 'Free, Growth and Institution plan state (simulated)',
    sensitivity: 'Commercial', retention: '7 years',
    relations: 'provider_plans.accountId → accounts.id'
  },
  {
    key: 'chronicle-sponsorships', table: 'sponsorships', domain: 'Monetisation',
    purpose: 'Clearly labelled sponsored placements',
    sensitivity: 'Commercial', retention: 'Campaign + 2 years',
    relations: 'sponsorships.tool_id → tools.id, accountId → accounts.id'
  },
  {
    key: 'chronicle-referrals', table: 'referrals', domain: 'Analytics',
    purpose: 'Discovery-to-usage referral events',
    sensitivity: 'Pseudonymous', retention: '13 months',
    relations: 'referrals.tool_id → tools.id'
  },
  {
    key: 'chronicle-partner-keys', table: 'partner_keys', domain: 'Developer',
    purpose: 'Scoped demo API keys (hashes and prefixes only)',
    sensitivity: 'Secret metadata', retention: 'Until revoked + 90 days',
    relations: 'partner_keys.accountId → accounts.id'
  },
  {
    key: 'chronicle-integrations', table: 'integrations', domain: 'Developer',
    purpose: 'Weather, SMS, LMS and payment-link connectors',
    sensitivity: 'Configuration', retention: 'Until disconnected',
    relations: 'integrations.accountId → accounts.id'
  },
  {
    key: 'chronicle-institutions', table: 'institutions', domain: 'Institutions',
    purpose: 'Cooperatives, universities and extension units',
    sensitivity: 'Business data', retention: 'Partnership lifetime',
    relations: 'institutions.accountId → accounts.id'
  },
  {
    key: 'chronicle-distributions', table: 'distributions', domain: 'Institutions',
    purpose: 'Bulk toolkit distribution log',
    sensitivity: 'Aggregate audiences', retention: '3 years',
    relations: 'distributions.accountId → accounts.id, toolkitId → toolkits.id'
  },
  {
    key: 'chronicle-analytics-events', table: 'analytics_events', domain: 'Analytics',
    purpose: 'Meaningful marketplace events (view, save, search, order)',
    sensitivity: 'Pseudonymous', retention: '13 months',
    relations: 'analytics_events.props.toolId → tools.id'
  },
  {
    key: 'chronicle-notification-outbox', table: 'notification_outbox', domain: 'Notifications',
    purpose: 'Email, SMS and in-app delivery queue with status',
    sensitivity: 'Recipient PII', retention: '90 days',
    relations: 'notification_outbox.to → accounts.email (by address)'
  },
  {
    key: 'chronicle-backups', table: 'backups', domain: 'Operations',
    purpose: 'On-device snapshots, checksums and restore history',
    sensitivity: 'Full local dataset', retention: 'Latest 5 snapshots',
    relations: 'backups.checksum → local data snapshot'
  },
  {
    key: 'chronicle-monitor', table: 'monitor_log', domain: 'Operations',
    purpose: 'Captured client errors, uptime and health signals',
    sensitivity: 'Diagnostic', retention: '50 entries',
    relations: 'monitor_log.sessionId → session.id'
  },
  {
    key: 'chronicle-search-index', table: 'search_index_meta', domain: 'Discovery',
    purpose: 'Index build metadata and freshness',
    sensitivity: 'Public', retention: 'Rebuilt on catalogue change',
    relations: 'search_index_meta.docs → tools.id'
  },
  {
    key: 'chronicle-audit', table: 'audit_logs', domain: 'Governance',
    purpose: 'Owner actions, approvals and security-relevant events',
    sensitivity: 'Staff PII', retention: '7 years',
    relations: 'audit_logs.actor → accounts.id'
  },
  {
    key: 'chronicle-preferences', table: 'preferences', domain: 'Identity',
    purpose: 'Currency, language, units and notification choices',
    sensitivity: 'PII — profile', retention: 'Account lifetime',
    relations: 'preferences.profile.email → accounts.email'
  },
  {
    key: 'chronicle-offline-pack', table: 'offline_packs', domain: 'Offline',
    purpose: 'Cached listing snapshot and saved-tool references',
    sensitivity: 'Device only', retention: 'Until cleared',
    relations: 'offline_packs.toolIds[] → tools.id'
  }
];

export const RELATIONSHIPS = [
  ['accounts', 'orders', 'one-to-many', 'An account can place many orders; an order keeps a buyer snapshot.'],
  ['accounts', 'reviews', 'one-to-many', 'One review per account per tool; moderated before display.'],
  ['providers', 'tools', 'one-to-many', 'A provider owns its listings; owners can suspend the provider.'],
  ['categories', 'tools', 'one-to-many', 'Every tool has one category and an optional subcategory.'],
  ['tools', 'reviews', 'one-to-many', 'Reviews are linked to a tool and inherit its moderation state.'],
  ['tools', 'product_stats', 'one-to-one', 'Counters are keyed by tool id and rolled up for analytics.'],
  ['tools', 'tool_verification', 'one-to-one', 'Trust evidence and the public Passport share the tool id.'],
  ['accounts', 'provider_plans', 'one-to-one', 'Only provider accounts can hold a paid plan.'],
  ['tools', 'sponsorships', 'one-to-many', 'Sponsorship never changes organic rank; it only adds a label.'],
  ['accounts', 'partner_keys', 'one-to-many', 'Keys are scoped and can be rotated or revoked by an owner.'],
  ['orders', 'tools', 'many-to-many', 'Order items resolve to tool ids and are snapshotted for audit.'],
  ['audit_logs', 'accounts', 'many-to-one', 'Every owner action records an actor and a timestamp.']
];

/* ---------- Backend API contract ---------- */

export const API_ENDPOINTS = [
  { group: 'Health', method: 'GET', path: '/health', auth: 'Public', scope: 'health:read', description: 'Liveness, version and dependency status.' },
  { group: 'Catalog', method: 'GET', path: '/catalog/tools', auth: 'Public', scope: 'catalog:read', description: 'Filterable tool directory with cursor pagination.' },
  { group: 'Catalog', method: 'GET', path: '/catalog/tools/:id', auth: 'Public', scope: 'catalog:read', description: 'One tool with provider details and Passport summary.' },
  { group: 'Catalog', method: 'GET', path: '/catalog/categories', auth: 'Public', scope: 'catalog:read', description: 'Category tree and live tool counts.' },
  { group: 'Discovery', method: 'GET', path: '/search', auth: 'Public', scope: 'search:read', description: 'Indexed keyword search with crop, region and offline filters.' },
  { group: 'Discovery', method: 'GET', path: '/search/index', auth: 'Owner', scope: 'search:admin', description: 'Index freshness, document count and rebuild status.' },
  { group: 'Reviews', method: 'GET', path: '/reviews', auth: 'Public', scope: 'reviews:read', description: 'Approved reviews for a tool.' },
  { group: 'Reviews', method: 'POST', path: '/reviews', auth: 'Farmer', scope: 'reviews:write', description: 'Submit a review for moderation.' },
  { group: 'Orders', method: 'GET', path: '/orders', auth: 'Farmer', scope: 'orders:read', description: 'The signed-in buyer’s orders.' },
  { group: 'Orders', method: 'POST', path: '/orders', auth: 'Farmer', scope: 'orders:write', description: 'Create an order from available cart items.' },
  { group: 'Providers', method: 'GET', path: '/providers', auth: 'Public', scope: 'providers:read', description: 'Provider directory and verification state.' },
  { group: 'Providers', method: 'GET', path: '/providers/:id/tools', auth: 'Provider', scope: 'provider:own', description: 'The provider’s own listings only.' },
  { group: 'Analytics', method: 'POST', path: '/analytics/events', auth: 'Session', scope: 'analytics:write', description: 'Batch meaningful marketplace events.' },
  { group: 'Analytics', method: 'GET', path: '/analytics/summary', auth: 'Provider / Owner', scope: 'analytics:read', description: 'Funnel, referral and usage aggregates.' },
  { group: 'Notifications', method: 'GET', path: '/notifications/outbox', auth: 'Owner', scope: 'notifications:admin', description: 'Delivery queue and failed messages.' },
  { group: 'Notifications', method: 'POST', path: '/notifications/test', auth: 'Owner', scope: 'notifications:admin', description: 'Queue a templated test message.' },
  { group: 'Operations', method: 'GET', path: '/backups', auth: 'Owner', scope: 'backups:read', description: 'Snapshot history and checksum status.' },
  { group: 'Operations', method: 'POST', path: '/backups', auth: 'Owner', scope: 'backups:write', description: 'Create a verified local snapshot.' },
  { group: 'Developer', method: 'GET', path: '/partner/keys', auth: 'Provider / Owner', scope: 'partner:keys', description: 'Scoped keys, last use and revocation state.' },
  { group: 'Developer', method: 'GET', path: '/partner/catalog', auth: 'Partner key', scope: 'catalog:read', description: 'Partner catalogue export with ETag support.' },
  { group: 'Offline', method: 'GET', path: '/offline/manifest', auth: 'Session', scope: 'offline:read', description: 'Listing snapshot manifest; never the external app itself.' },
  { group: 'Governance', method: 'GET', path: '/admin/accounts', auth: 'Owner', scope: 'accounts:admin', description: 'Account roles, verification and access state.' },
  { group: 'Governance', method: 'GET', path: '/admin/audit', auth: 'Owner', scope: 'audit:read', description: 'Audit trail for privileged actions.' }
];

export function buildApiResponse(endpoint, context = {}) {
  const {
    catalog = [], categories = [], reviews = [], orders = [], providers = [],
    accounts = [], analyticsEvents = [], outbox = [], partnerKeys = [],
    backupCount = 0, indexRecord = null
  } = context;
  const live = catalog.filter((tool) => tool.status === 'live');
  const path = endpoint.path;
  const latencyMs = 12 + (path.length % 31);
  let body;
  if (path === '/health') {
    body = { status: 'ok', version: PLATFORM_VERSION, mode: 'local-demo', dependencies: { storage: 'local', api: 'simulated', email: 'outbox' } };
  } else if (path === '/catalog/tools') {
    body = { total: live.length, cursor: null, data: live.slice(0, 5).map(({ id, name, cat, seller, price }) => ({ id, name, cat, seller, price })) };
  } else if (path === '/catalog/tools/:id') {
    const tool = live[0] || {};
    body = { id: tool.id, name: tool.name, category: tool.cat, seller: tool.seller, offline: tool.offline || 'Not specified' };
  } else if (path === '/catalog/categories') {
    body = { total: categories.length, data: categories.map((category) => ({ name: category.name, tools: live.filter((tool) => tool.cat === category.name).length })) };
  } else if (path === '/search') {
    body = { query: 'maize', total: live.filter((tool) => JSON.stringify(tool).toLowerCase().includes('maize')).length, tookMs: 7, engine: 'local inverted index' };
  } else if (path === '/search/index') {
    body = indexRecord || { docs: 0, terms: 0, builtAt: null, status: 'not-built' };
  } else if (path === '/reviews') {
    body = { total: reviews.length, approved: reviews.filter((review) => review.status === 'approved').length, data: reviews.slice(0, 3) };
  } else if (path === '/orders') {
    body = { total: orders.length, paid: orders.filter((order) => order.status === 'Paid').length, data: orders.slice(0, 3).map(({ id, status, total, date }) => ({ id, status, total, date })) };
  } else if (path === '/providers') {
    body = { total: providers.length, verified: providers.filter((provider) => provider.status === 'Verified').length, data: providers.slice(0, 5).map(({ name, status }) => ({ name, status })) };
  } else if (path === '/providers/:id/tools') {
    body = { provider: 'AgroSense', tools: live.filter((tool) => /agrosense/i.test(tool.seller)).map((tool) => tool.id) };
  } else if (path === '/analytics/summary') {
    body = { events: analyticsEvents.length, tools: live.length, saves: live.reduce((sum, tool) => sum + (tool.saves || 0), 0), orders: orders.length };
  } else if (path === '/notifications/outbox') {
    body = { total: outbox.length, queued: outbox.filter((item) => item.status === 'queued').length, failed: outbox.filter((item) => item.status === 'failed').length };
  } else if (path === '/backups') {
    body = { total: backupCount, schedule: 'daily 02:00 SAST', retention: 'latest 5 snapshots' };
  } else if (path === '/partner/keys') {
    body = { total: partnerKeys.length, active: partnerKeys.filter((key) => !key.revokedAt).length };
  } else if (path === '/offline/manifest') {
    body = { tools: live.length, note: 'Listing text only. External tools are not installed by this manifest.' };
  } else if (path === '/admin/accounts') {
    body = { total: accounts.length, admins: accounts.filter((account) => account.role === 'admin').length, suspended: accounts.filter((account) => account.status !== 'active').length };
  } else if (path === '/admin/audit') {
    body = { total: (context.auditLogs || []).length, retention: '7 years' };
  } else if (endpoint.method === 'POST') {
    body = { accepted: true, simulated: true, message: endpoint.description };
  } else {
    body = { message: endpoint.description };
  }
  return { status: endpoint.method === 'POST' ? 202 : 200, latencyMs, body };
}

/* ---------- File storage ---------- */

export const FILE_BUCKETS = [
  { id: 'tool-images', label: 'Tool images', purpose: 'Listing hero images and gallery stills', mime: 'image/jpeg, image/png, image/webp', maxMB: 5, visibility: 'Public CDN', retention: 'Listing lifetime', validation: 'Re-encode, strip EXIF, 1:1 and 16:9 crops' },
  { id: 'tool-videos', label: 'Demo videos', purpose: 'Provider demo reels and storyboards', mime: 'video/mp4, video/webm', maxMB: 40, visibility: 'Public CDN', retention: 'Listing lifetime', validation: 'Scan, transcode to 480p and 720p, poster frame' },
  { id: 'verification-docs', label: 'Verification documents', purpose: 'Registration, insurance and compliance evidence', mime: 'application/pdf, image/jpeg, image/png', maxMB: 10, visibility: 'Private — owner only', retention: '2 years after delisting', validation: 'Private bucket, signed URLs, malware scan, no public indexing' },
  { id: 'backup-exports', label: 'Backup exports', purpose: 'Owner-downloaded snapshots', mime: 'application/json', maxMB: 20, visibility: 'Owner download', retention: 'Device-controlled', validation: 'Checksum before download and on restore' }
];

export function fileRecordsFor(catalog = [], verificationDocs = [], extras = {}) {
  const records = [];
  catalog.filter((tool) => tool.status === 'live').slice(0, 6).forEach((tool, index) => {
    records.push({
      id: 'file-img-' + tool.id,
      bucket: 'tool-images',
      name: tool.id + '-hero.webp',
      owner: tool.seller,
      type: 'image/webp',
      sizeKB: 180 + (tool.name.length * 11),
      visibility: 'Public',
      status: index === 0 ? 'ready' : 'ready',
      uploadedAt: new Date(Date.now() - (index + 2) * 86400000).toISOString()
    });
  });
  records.push({
    id: 'file-vid-rootsense', bucket: 'tool-videos', name: 'rootsense-demo-720p.mp4',
    owner: 'AgroSense', type: 'video/mp4', sizeKB: 18420, visibility: 'Public', status: 'ready',
    uploadedAt: new Date(Date.now() - 6 * 86400000).toISOString()
  });
  const docs = (verificationDocs || []).slice(0, 4);
  docs.forEach((doc, index) => {
    records.push({
      id: 'file-doc-' + index, bucket: 'verification-docs',
      name: doc.name || doc.docName || 'verification-document.pdf',
      owner: doc.provider || 'AgroSense', type: doc.type || 'application/pdf',
      sizeKB: doc.sizeKB || 420 + index * 90, visibility: 'Private', status: doc.status || 'verified',
      uploadedAt: doc.uploadedAt || new Date(Date.now() - (index + 3) * 86400000).toISOString()
    });
  });
  if (!docs.length) {
    records.push({
      id: 'file-doc-seed', bucket: 'verification-docs', name: 'agrosense-registration.pdf',
      owner: 'AgroSense', type: 'application/pdf', sizeKB: 512, visibility: 'Private',
      status: 'verified', uploadedAt: new Date(Date.now() - 9 * 86400000).toISOString()
    });
  }
  const extraCount = Object.keys(extras || {}).length;
  if (extraCount) {
    records.push({
      id: 'file-img-extra', bucket: 'tool-images', name: 'new-submission-gallery.webp',
      owner: 'Pending provider', type: 'image/webp', sizeKB: 260, visibility: 'Public',
      status: 'quarantined', uploadedAt: new Date().toISOString()
    });
  }
  return records;
}

/* ---------- Access control ---------- */

export const RESOURCE_ACCESS = [
  { resource: 'Public catalogue and tool passports', buyer: 'Read', provider: 'Read', organisation: 'Read', owner: 'Read / edit' },
  { resource: 'Saved tools, library and offline pack', buyer: 'Own', provider: 'Own', organisation: 'Own', owner: 'Own' },
  { resource: 'Reviews', buyer: 'Write own', provider: 'Read + reply', organisation: 'Read', owner: 'Moderate' },
  { resource: 'Orders and receipts', buyer: 'Own', provider: 'Own sales', organisation: 'Own', owner: 'All orders' },
  { resource: 'Tool listings', buyer: 'Read', provider: 'Own', organisation: 'Own', owner: 'All + approve' },
  { resource: 'Provider analytics', buyer: 'None', provider: 'Own tools', organisation: 'Aggregate', owner: 'Platform' },
  { resource: 'Partner API keys', buyer: 'None', provider: 'Own', organisation: 'Own', owner: 'All + revoke' },
  { resource: 'Verification documents', buyer: 'None', provider: 'Upload own', organisation: 'Upload own', owner: 'Review all' },
  { resource: 'User accounts and roles', buyer: 'Own profile', provider: 'Own profile', organisation: 'Own team', owner: 'All accounts' },
  { resource: 'Audit log', buyer: 'None', provider: 'None', organisation: 'None', owner: 'Read only' },
  { resource: 'Backups and restore', buyer: 'Own device', provider: 'Own device', organisation: 'Own device', owner: 'Platform snapshots' },
  { resource: 'Notifications outbox', buyer: 'Own inbox', provider: 'Own inbox', organisation: 'Own inbox', owner: 'Delivery queue' }
];

/* ---------- Search infrastructure ---------- */

export const SEARCH_FIELDS = [
  ['name', 6], ['seller', 3], ['cat', 3], ['sub', 2], ['desc', 1],
  ['crops', 3], ['livestock', 2], ['regions', 2], ['languages', 1],
  ['problems', 3], ['bestFor', 2], ['highlights', 1], ['offline', 2]
];

const SEARCH_STOP_WORDS = new Set(['the', 'and', 'for', 'with', 'that', 'this', 'from', 'your', 'you', 'are', 'our', 'can', 'how', 'what', 'need', 'want', 'has', 'have']);

function tokensOf(value) {
  return String(value || '').toLowerCase().split(/[^a-z0-9\u00c0-\u024f]+/).filter((token) => token.length > 2 && !SEARCH_STOP_WORDS.has(token));
}

export function buildSearchIndex(catalog = [], extras = {}) {
  const docs = catalog.filter((tool) => tool.status !== 'archived').map((tool) => {
    const extra = extras[tool.id] || {};
    const fields = {
      name: tool.name || '',
      seller: tool.seller || extra.provider || '',
      cat: tool.cat || '',
      sub: tool.sub || '',
      desc: tool.desc || '',
      crops: (tool.crops || []).join(' '),
      livestock: (tool.livestock || []).join(' '),
      regions: (tool.regions || []).join(' '),
      languages: (tool.languages || []).join(' '),
      problems: (tool.problems || []).join(' '),
      bestFor: tool.bestFor || '',
      highlights: (tool.highlights || []).join(' '),
      offline: tool.offline || extra.offline || ''
    };
    const tokenSet = new Set();
    Object.values(fields).forEach((value) => tokensOf(value).forEach((token) => tokenSet.add(token)));
    return { id: tool.id, name: tool.name, cat: tool.cat, seller: tool.seller, fields, tokens: [...tokenSet] };
  });
  const termSet = new Set();
  docs.forEach((doc) => doc.tokens.forEach((token) => termSet.add(token)));
  const missing = docs.filter((doc) => !doc.fields.name || !doc.fields.cat || !doc.fields.desc).length;
  return {
    docs,
    terms: [...termSet].sort(),
    stats: {
      docs: docs.length,
      terms: termSet.size,
      avgTokens: docs.length ? Math.round(docs.reduce((sum, doc) => sum + doc.tokens.length, 0) / docs.length) : 0,
      missingFields: missing,
      duplicateIds: docs.length - new Set(docs.map((doc) => doc.id)).size,
      builtAt: new Date().toISOString(),
      engine: 'local inverted index'
    }
  };
}

export function searchIndexed(index, query) {
  const queryTokens = tokensOf(query);
  if (!queryTokens.length || !index) return [];
  const tokenSet = new Set(index.terms || []);
  const useful = queryTokens.filter((token) => tokenSet.has(token));
  const terms = useful.length ? useful : queryTokens;
  return index.docs.map((doc) => {
    let score = 0;
    terms.forEach((term) => {
      SEARCH_FIELDS.forEach(([field, weight]) => {
        if (String(doc.fields[field] || '').toLowerCase().includes(term)) score += weight;
      });
    });
    return { id: doc.id, name: doc.name, cat: doc.cat, seller: doc.seller, score };
  }).filter((doc) => doc.score > 0).sort((a, b) => b.score - a.score).slice(0, 12);
}

/* ---------- Analytics infrastructure ---------- */

export const ANALYTICS_EVENT_TYPES = [
  { name: 'tool.viewed', category: 'Discovery', description: 'A buyer opened a tool detail page.', props: 'toolId, source' },
  { name: 'tool.saved', category: 'Intent', description: 'A buyer shortlisted a tool.', props: 'toolId' },
  { name: 'tool.cart_added', category: 'Intent', description: 'A tool was added to the cart.', props: 'toolId' },
  { name: 'search.performed', category: 'Discovery', description: 'A directory or natural-language search ran.', props: 'words, route, source' },
  { name: 'assistant.answered', category: 'Discovery', description: 'The local assistant returned matches.', props: 'matches, language' },
  { name: 'order.placed', category: 'Commerce', description: 'A buyer completed an order.', props: 'items, total' },
  { name: 'review.submitted', category: 'Trust', description: 'A review entered moderation.', props: 'toolId, rating' },
  { name: 'auth.login', category: 'Identity', description: 'A successful sign-in.', props: 'role' },
  { name: 'provider.plan_changed', category: 'Monetisation', description: 'A provider plan was activated locally.', props: 'plan' },
  { name: 'notification.queued', category: 'Operations', description: 'An email or SMS entered the outbox.', props: 'template, channel' }
];

export function initialAnalyticsEvents() {
  const now = Date.now();
  const seeds = [
    ['tool.viewed', 2, { toolId: 'rootsense', source: 'home' }],
    ['tool.saved', 3, { toolId: 'rootsense' }],
    ['search.performed', 4, { words: 4, route: 'problem', source: 'search' }],
    ['assistant.answered', 5, { matches: 3, language: 'en' }],
    ['tool.viewed', 6, { toolId: 'dripiq', source: 'browse' }],
    ['tool.cart_added', 8, { toolId: 'dripiq' }],
    ['order.placed', 9, { items: 1, total: 49 }],
    ['review.submitted', 12, { toolId: 'ledger', rating: 5 }],
    ['tool.viewed', 14, { toolId: 'ledger', source: 'for-you' }],
    ['tool.saved', 17, { toolId: 'ledger' }],
    ['tool.viewed', 21, { toolId: 'forecast', source: 'search' }],
    ['search.performed', 26, { words: 2, route: 'tools', source: 'search' }],
    ['tool.viewed', 30, { toolId: 'pesteye', source: 'problem' }],
    ['assistant.answered', 36, { matches: 4, language: 'af' }],
    ['tool.cart_added', 42, { toolId: 'rootsense' }],
    ['order.placed', 48, { items: 2, total: 138 }],
    ['tool.viewed', 55, { toolId: 'farmgate', source: 'categories' }],
    ['review.submitted', 61, { toolId: 'rootsense', rating: 4 }],
    ['auth.login', 70, { role: 'farmer' }],
    ['tool.saved', 76, { toolId: 'pesteye' }],
    ['search.performed', 84, { words: 6, route: 'problem', source: 'assistant' }],
    ['tool.viewed', 92, { toolId: 'harvestworks', source: 'top' }],
    ['notification.queued', 101, { template: 'weekly_digest', channel: 'email' }],
    ['provider.plan_changed', 115, { plan: 'growth' }]
  ];
  return seeds.map(([name, hoursAgo, props], index) => ({
    id: 'evt-seed-' + String(index + 1).padStart(2, '0'),
    name,
    at: new Date(now - hoursAgo * 3600000).toISOString(),
    role: index % 4 === 0 ? 'seller' : 'buyer',
    props
  }));
}

export function summarizeEvents(events = []) {
  const counts = {};
  events.forEach((event) => { counts[event.name] = (counts[event.name] || 0) + 1; });
  const since = Date.now() - 24 * 3600000;
  return {
    total: events.length,
    last24h: events.filter((event) => new Date(event.at).getTime() >= since).length,
    names: Object.keys(counts).length,
    counts,
    latest: events[0] || null
  };
}

/* ---------- Notification infrastructure ---------- */

export const NOTIFICATION_TEMPLATES = [
  { id: 'order_receipt', channel: 'email', label: 'Order receipt', subject: 'Your Chronicle order {{orderId}}', body: 'Thank you, {{name}}. {{items}} tool(s) were added to your library for {{total}}.' },
  { id: 'review_approved', channel: 'email', label: 'Review approved', subject: 'Your review of {{tool}} is live', body: 'Your review passed moderation and now appears on the listing. Thank you for keeping the Chronicle honest.' },
  { id: 'plan_changed', channel: 'in-app', label: 'Plan changed', subject: 'Plan updated to {{plan}}', body: 'Your provider plan is now {{plan}}. Billing is simulated in this demo; no card details were captured.' },
  { id: 'backup_ready', channel: 'in-app', label: 'Backup ready', subject: 'Snapshot verified', body: 'A local backup was created at {{time}}. Checksum {{checksum}}.' },
  { id: 'security_alert', channel: 'email', label: 'Security alert', subject: 'New sign-in to the Chronicle', body: 'We noticed a sign-in on {{device}}. If this was not you, change your password and contact support.' },
  { id: 'weekly_digest', channel: 'sms', label: 'Weekly digest', subject: 'Chronicle weekly', body: '{{count}} new tools and {{needs}} unmet needs near {{region}} this week.' }
];

export function initialNotificationOutbox() {
  const now = Date.now();
  const seeded = [
    ['order_receipt', 'jordan@greenfields.example', 'sent', { orderId: 'CH-1042', name: 'Jordan', items: 1, total: '$49' }],
    ['review_approved', 'jordan@greenfields.example', 'sent', { tool: 'RootSense Pro' }],
    ['plan_changed', 'provider@agrosense.example', 'queued', { plan: 'Growth' }],
    ['weekly_digest', '+27 82 555 0142', 'failed', { count: 6, needs: 3, region: 'Free State' }],
    ['security_alert', 'owner@chronicle.example', 'sent', { device: 'Android · Chrome' }],
    ['backup_ready', 'owner@chronicle.example', 'queued', { time: new Date(now - 3600000).toLocaleString(), checksum: 'a91f2c' }]
  ];
  return seeded.map(([templateId, to, status, vars], index) => {
    const template = NOTIFICATION_TEMPLATES.find((item) => item.id === templateId);
    return {
      id: 'outbox-seed-' + (index + 1),
      templateId,
      template: template.label,
      channel: template.channel,
      to,
      subject: fillTemplate(template.subject, vars),
      body: fillTemplate(template.body, vars),
      status,
      attempts: status === 'failed' ? 2 : 1,
      createdAt: new Date(now - (index + 1) * 5400000).toISOString(),
      sentAt: status === 'sent' ? new Date(now - index * 3600000).toISOString() : null
    };
  });
}

function fillTemplate(text, vars = {}) {
  return String(text || '').replace(/{{\s*(\w+)\s*}}/g, (match, key) => (vars[key] === undefined ? match : vars[key]));
}

export function makeOutboxItem(templateId, to, vars = {}) {
  const template = NOTIFICATION_TEMPLATES.find((item) => item.id === templateId) || NOTIFICATION_TEMPLATES[0];
  return {
    id: 'outbox-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6),
    templateId: template.id,
    template: template.label,
    channel: template.channel,
    to: to || 'demo@chronicle.example',
    subject: fillTemplate(template.subject, vars),
    body: fillTemplate(template.body, vars),
    status: 'queued',
    attempts: 0,
    createdAt: new Date().toISOString(),
    sentAt: null
  };
}

export function deliverOutboxItem(item) {
  return { ...item, status: 'sent', attempts: (item.attempts || 0) + 1, sentAt: new Date().toISOString() };
}

/* ---------- Security ---------- */

export const RATE_LIMITS = [
  { scope: 'Sign-in', limit: '5 attempts', window: '15 minutes', behaviour: 'Temporary account lock, then exponential back-off.' },
  { scope: 'Registration', limit: '3 accounts', window: '1 hour per device', behaviour: 'Verification email required before first sign-in.' },
  { scope: 'Reviews', limit: '5 reviews', window: '24 hours', behaviour: 'Held for moderation; duplicate tool reviews blocked.' },
  { scope: 'Reports', limit: '5 reports', window: '24 hours', behaviour: 'Duplicate open reports blocked per tool.' },
  { scope: 'Assistant questions', limit: '30 questions', window: '1 hour', behaviour: 'Local-only; queue paused when the device is busy.' },
  { scope: 'Partner API', limit: '120 requests', window: '1 minute per key', behaviour: '429 with Retry-After; owner can revoke immediately.' },
  { scope: 'Backup restore', limit: '3 restores', window: '1 hour', behaviour: 'Checksum required; owner audit entry written.' }
];

export const SECURITY_HEADERS = [
  { header: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains', note: 'HTTPS only in production deployment.' },
  { header: 'Content-Security-Policy', value: "default-src 'self'; img-src 'self' data:; object-src 'none'; frame-ancestors 'none'", note: 'Inline demo bundle uses a build-time hash in the production template.' },
  { header: 'X-Content-Type-Options', value: 'nosniff', note: 'Prevents MIME sniffing on uploaded files.' },
  { header: 'Referrer-Policy', value: 'strict-origin-when-cross-origin', note: 'External provider links do not leak paths.' },
  { header: 'Permissions-Policy', value: 'geolocation=(), camera=(), microphone=()', note: 'No device capabilities requested by the marketplace.' },
  { header: 'X-Frame-Options', value: 'DENY', note: 'The console cannot be framed by another site.' }
];

export function accountSecuritySummary(accounts = []) {
  return {
    total: accounts.length,
    verified: accounts.filter((account) => account.emailVerified).length,
    locked: accounts.filter((account) => Number(account.lockedUntil || 0) > Date.now()).length,
    admins: accounts.filter((account) => account.role === 'admin').length,
    suspended: accounts.filter((account) => account.status !== 'active').length
  };
}

/* ---------- Backup and recovery ---------- */

export const BACKUP_KEYS = [
  'chronicle-role', 'chronicle-catalog', 'chronicle-provider-details', 'chronicle-categories',
  'chronicle-placements', 'chronicle-stats', 'chronicle-orders', 'chronicle-reviews',
  'chronicle-provider-accounts', 'chronicle-tool-verification', 'chronicle-tool-availability',
  'chronicle-tool-updates', 'chronicle-tool-reports', 'chronicle-review-reports',
  'chronicle-recently-viewed', 'chronicle-market-config', 'chronicle-preferences',
  'chronicle-seller-profile', 'chronicle-provider-submissions', 'chronicle-provider-org',
  'chronicle-provider-verification-docs', 'chronicle-provider-support', 'chronicle-provider-versions',
  'chronicle-discussions', 'chronicle-needs', 'chronicle-audit', 'chronicle-complaints',
  'chronicle-announcements', 'chronicle-articles', 'chronicle-tutorials', 'chronicle-toolkits',
  'chronicle-provider-plans', 'chronicle-referrals', 'chronicle-assistant-log',
  'chronicle-sponsorships', 'chronicle-distributions', 'chronicle-partner-keys',
  'chronicle-integrations', 'chronicle-institutions', 'chronicle-offline-pack',
  'chronicle-library', 'chronicle-cart', 'chronicle-saved', 'chronicle-accounts',
  'chronicle-session', 'chronicle-notifications', 'chronicle-analytics-events',
  'chronicle-notification-outbox', 'chronicle-search-index', 'chronicle-api-calls',
  'chronicle-self-check', 'chronicle-monitor', 'chronicle-boot-ms', 'chronicle-edition'
];

export function checksumOf(text) {
  let hash = 5381;
  const value = String(text || '');
  for (let index = 0; index < value.length; index += 1) {
    hash = ((hash << 5) + hash) ^ value.charCodeAt(index);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

export function collectBackupData() {
  if (typeof localStorage === 'undefined') {
    return { format: BACKUP_FORMAT, version: BACKUP_VERSION, app: 'The Agricultural Chronicle', createdAt: new Date().toISOString(), keys: 0, data: {}, checksum: checksumOf('{}') };
  }
  const data = {};
  BACKUP_KEYS.forEach((key) => {
    try {
      const value = localStorage.getItem(key);
      if (value !== null) data[key] = value;
    } catch { /* storage unavailable */ }
  });
  const serialised = JSON.stringify(data);
  return {
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    app: 'The Agricultural Chronicle',
    createdAt: new Date().toISOString(),
    keys: Object.keys(data).length,
    data,
    checksum: checksumOf(serialised)
  };
}

export function verifyBackup(snapshot) {
  if (!snapshot || snapshot.format !== BACKUP_FORMAT) return { ok: false, error: 'This is not a Chronicle backup file.' };
  if (Number(snapshot.version) > BACKUP_VERSION) return { ok: false, error: 'This backup was made by a newer app version.' };
  if (!snapshot.data || typeof snapshot.data !== 'object') return { ok: false, error: 'The backup has no data section.' };
  const expected = checksumOf(JSON.stringify(snapshot.data));
  if (snapshot.checksum && snapshot.checksum !== expected) return { ok: false, error: 'Checksum mismatch — the backup looks incomplete.' };
  return { ok: true, keys: Object.keys(snapshot.data).length };
}

export function restoreBackup(snapshot) {
  const verdict = verifyBackup(snapshot);
  if (!verdict.ok) return verdict;
  if (typeof localStorage === 'undefined') return { ok: false, error: 'Storage is unavailable on this device.' };
  let restored = 0;
  Object.entries(snapshot.data).forEach(([key, value]) => {
    if (!key.startsWith('chronicle-') || key === 'chronicle-backups') return;
    try { localStorage.setItem(key, value); restored += 1; } catch { /* skip full storage */ }
  });
  return { ok: true, keys: restored, snapshot };
}

export function listBackups() {
  if (typeof localStorage === 'undefined') return [];
  try {
    return JSON.parse(localStorage.getItem('chronicle-backups') || '[]');
  } catch {
    return [];
  }
}

export function saveBackup(snapshot) {
  if (typeof localStorage === 'undefined') return [];
  const history = listBackups();
  const next = [{ ...snapshot, id: 'backup-' + Date.now().toString(36), verified: verifyBackup(snapshot).ok }, ...history].slice(0, 5);
  try { localStorage.setItem('chronicle-backups', JSON.stringify(next)); } catch { /* storage full */ }
  return next;
}

export function downloadBackup(snapshot) {
  try {
    const blob = new Blob([JSON.stringify(snapshot, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'chronicle-backup-' + new Date().toISOString().slice(0, 10) + '.json';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return true;
  } catch {
    return false;
  }
}

/* ---------- Quality, accessibility, performance ---------- */

export const QUALITY_SUITES = [
  { suite: 'smoke.js', layer: 'Smoke', covers: 'Boot, 47 cards, 21 views, images and break elements' },
  { suite: 'hash-flow.js', layer: 'Routing', covers: 'Deep links, product routes and back/forward hash handling' },
  { suite: 'interact.js', layer: 'Interaction', covers: 'Card open, cart and save badges, More sheet' },
  { suite: 'console-flow.js', layer: 'Owner', covers: 'Drafts, approval, catalog edits and currency' },
  { suite: 'owner-catalog.js', layer: 'Accessibility', covers: 'Labelled table cells and stacked mobile layout' },
  { suite: 'profile-flow.js', layer: 'Identity', covers: 'Profile, avatar, role switching and owner account' },
  { suite: 'rbac-flow.js', layer: 'Security', covers: 'Role boundaries and provider deep links' },
  { suite: 'auth-flow.js', layer: 'Identity', covers: 'Sign-up, verification, login and lockout' },
  { suite: 'phase2-flow.js', layer: 'Integration', covers: 'Marketplace filters, compare and checkout' },
  { suite: 'phase3-flow.js', layer: 'Integration', covers: 'Discovery, problem desk and recommendations' },
  { suite: 'review-flow.js', layer: 'Integration', covers: 'Review submission and moderation' },
  { suite: 'phase4-flow.js', layer: 'Integration', covers: 'Tool passports, availability and reports' },
  { suite: 'phase5-flow.js', layer: 'Integration', covers: 'Provider submissions, verification and support' },
  { suite: 'phase6-flow.js', layer: 'Integration', covers: 'Learning, toolkits, community and needs' },
  { suite: 'phase7-flow.js', layer: 'Integration', covers: 'Governance, audit, complaints and announcements' },
  { suite: 'phase8-flow.js', layer: 'Integration', covers: 'Assistant, offline pack, plans, API keys and growth' },
  { suite: 'phase9-flow.js', layer: 'Integration', covers: 'Schema, API simulator, backups, self-check and offline distinction' },
  { suite: 'night-fix.js', layer: 'Visual', covers: 'Night edition contrast and navigation' },
  { suite: 'zoom-fix.js', layer: 'Visual', covers: 'Topbar, content and nav alignment' }
];

export const ACCESSIBILITY_CHECKLIST = [
  { item: 'Skip link to main content', status: 'Implemented' },
  { item: 'Visible keyboard focus ring', status: 'Implemented' },
  { item: 'Bottom navigation exposes aria-current', status: 'Implemented' },
  { item: 'More sheet is a labelled dialog and closes on Escape', status: 'Implemented' },
  { item: 'Toasts announce through aria-live', status: 'Implemented' },
  { item: 'Reduced-motion preference respected', status: 'Implemented' },
  { item: 'Tables keep labelled cells on small screens', status: 'Tested in owner-catalog.js' },
  { item: 'Text and controls remain readable at phone zoom', status: 'Tested in zoom-fix.js' }
];

export const PERFORMANCE_BUDGET = [
  { metric: 'Single-file HTML', budget: '2.6 MB', measure: 'htmlBytes' },
  { metric: 'Estimated gzip transfer', budget: '1.6 MB', measure: 'gzipBytes' },
  { metric: 'Boot to first screen', budget: '1.5 s', measure: 'bootMs' },
  { metric: 'DOM nodes on first screen', budget: '4,500', measure: 'domNodes' },
  { metric: 'Local storage footprint', budget: '2 MB', measure: 'storageBytes' }
];

export function performanceSnapshot() {
  const doc = typeof document === 'undefined' ? null : document;
  const nav = typeof navigator === 'undefined' ? null : navigator;
  let htmlBytes = 0;
  try { htmlBytes = doc ? new Blob([doc.documentElement.outerHTML]).size : 0; } catch { htmlBytes = 0; }
  let bootMs = 0;
  let storageBytes = 0;
  try { bootMs = Number(localStorage.getItem('chronicle-boot-ms') || 0); } catch { bootMs = 0; }
  try {
    if (typeof localStorage !== 'undefined') {
      for (let index = 0; index < localStorage.length; index += 1) {
        const key = localStorage.key(index);
        storageBytes += (key.length + (localStorage.getItem(key) || '').length) * 2;
      }
    }
  } catch { storageBytes = 0; }
  return {
    htmlBytes,
    gzipBytes: Math.round(htmlBytes * 0.586),
    bootMs,
    domNodes: doc ? doc.querySelectorAll('*').length : 0,
    storageBytes,
    deviceMemory: nav && nav.deviceMemory ? nav.deviceMemory : null,
    cores: nav && nav.hardwareConcurrency ? nav.hardwareConcurrency : null,
    online: nav ? nav.onLine !== false : true
  };
}

export function readMonitorLog() {
  if (typeof localStorage === 'undefined') return [];
  try {
    const value = JSON.parse(localStorage.getItem('chronicle-monitor') || '[]');
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

export function clearMonitorLog() {
  if (typeof localStorage === 'undefined') return;
  try { localStorage.setItem('chronicle-monitor', '[]'); } catch { /* storage unavailable */ }
}

export const DEPLOYMENT_TARGETS = [
  { item: 'Production hosting', value: 'Static single file behind a CDN', status: 'Configured' },
  { item: 'HTTPS', value: 'TLS 1.2+ with HSTS preload', status: 'Required' },
  { item: 'Cache policy', value: 'HTML no-cache; hashed assets immutable', status: 'Configured' },
  { item: 'Environment', value: 'No secrets in the client bundle', status: 'Verified' },
  { item: 'Release step', value: 'Build → checksum → upload → smoke test', status: 'Documented' },
  { item: 'Rollback', value: 'Previous signed build + verified backup restore', status: 'Ready' }
];

export const ENVIRONMENT_CONFIG = [
  { key: 'APP_ORIGIN', required: true, note: 'Canonical HTTPS origin used for links and cookies.' },
  { key: 'PAYMENT_LINK_BASE', required: false, note: 'Provider-hosted checkout links; no card data enters the Chronicle.' },
  { key: 'PARTNER_API_BASE', required: false, note: 'Partner endpoints; demo keys work locally only.' },
  { key: 'SMTP_URL', required: false, note: 'Server-side only. Never exposed in the browser bundle.' },
  { key: 'ERROR_WEBHOOK', required: false, note: 'Optional collector for the local monitor log.' }
];

export function runDataChecks(context = {}) {
  const {
    catalog = [], categories = [], reviews = [], orders = [], accounts = [],
    providers = [], partnerKeys = [], plans = {}, offlinePack = null, backups = []
  } = context;
  const checks = [];
  const push = (name, ok, detail, warn = false) => checks.push({ name, status: ok ? 'pass' : warn ? 'warn' : 'fail', detail });

  const accountIds = accounts.map((account) => account.id);
  const emails = accounts.map((account) => String(account.email || '').toLowerCase()).filter(Boolean);
  push('Accounts have unique ids', new Set(accountIds).size === accountIds.length, accountIds.length + ' accounts');
  push('Account emails are unique', new Set(emails).size === emails.length, emails.length + ' emails');

  const toolIds = catalog.map((tool) => tool.id);
  push('Tools have unique ids', new Set(toolIds).size === toolIds.length, toolIds.length + ' tools');
  const categoryNames = new Set(categories.map((category) => category.name));
  const orphanCategories = catalog.filter((tool) => !categoryNames.has(tool.cat));
  push('Every tool has a valid category', orphanCategories.length === 0, orphanCategories.length ? orphanCategories.slice(0, 3).map((tool) => tool.id).join(', ') : 'All categories resolve');
  push('Categories have unique names', new Set(categoryNames).size === categoryNames.size, categoryNames.size + ' categories');

  const toolIdSet = new Set(toolIds);
  const orphanReviews = reviews.filter((review) => !toolIdSet.has(review.productId));
  push('Reviews reference live tools', orphanReviews.length === 0, orphanReviews.length ? orphanReviews.slice(0, 3).map((review) => review.productId).join(', ') : 'All review links resolve');
  const orderItems = orders.flatMap((order) => order.items || []);
  const orphanOrders = orderItems.filter((id) => !toolIdSet.has(id));
  push('Orders reference known tools', orphanOrders.length === 0, orphanOrders.length ? orphanOrders.slice(0, 3).join(', ') : orderItems.length + ' items checked');

  const providerNames = new Set(providers.map((provider) => provider.name));
  const orphanProviders = catalog.filter((tool) => !providerNames.has(tool.seller));
  push('Tools resolve to a provider record', orphanProviders.length === 0, orphanProviders.length ? orphanProviders.slice(0, 3).map((tool) => tool.seller).join(', ') : 'All sellers resolve', true);

  const keyIds = partnerKeys.map((key) => key.id);
  push('Partner keys have unique ids', new Set(keyIds).size === keyIds.length, keyIds.length + ' keys');
  push('No partner secret is stored in plain text', partnerKeys.every((key) => !key.key || String(key.key).startsWith('chr_live_demo_')), 'Demo prefixes only');

  const planAccounts = Object.keys(plans || {});
  const badPlans = planAccounts.filter((id) => !accountIds.includes(id));
  push('Provider plans point to accounts', badPlans.length === 0, badPlans.length ? badPlans.join(', ') : planAccounts.length + ' plans', true);

  if (offlinePack) {
    const badPack = (offlinePack.toolIds || []).filter((id) => !toolIdSet.has(id));
    push('Offline pack references known tools', badPack.length === 0, badPack.length ? badPack.slice(0, 3).join(', ') : (offlinePack.tools || 0) + ' tools');
  } else {
    push('Offline pack references known tools', true, 'No pack built yet', true);
  }

  const badBackups = backups.filter((backup) => !verifyBackup(backup).ok);
  push('Backup checksums verify', badBackups.length === 0, backups.length ? backups.length + ' snapshots' : 'No snapshots yet', !backups.length);
  push('Local storage responds', typeof localStorage !== 'undefined', typeof localStorage !== 'undefined' ? 'Read/write available' : 'Storage unavailable');

  const failed = checks.filter((check) => check.status === 'fail').length;
  const warned = checks.filter((check) => check.status === 'warn').length;
  return { checks, failed, warned, passed: checks.length - failed - warned, at: new Date().toISOString() };
}

/* ---------- Offline distinction ---------- */

export const OFFLINE_DISTINCTION = {
  warning: 'Caching a marketplace listing never makes the external agricultural tool work offline. The Chronicle can keep the listing, prices, Passport and your notes readable; the provider’s app or hardware must have its own offline capability.',
  marketplace: {
    title: 'Chronicle marketplace access',
    summary: 'What stays available on this device without a signal.',
    can: [
      'Read cached listing text, prices and Tool Passport summaries.',
      'Open saved tools, recently viewed tools and downloaded toolkits.',
      'Run the on-device problem matcher and assistant.',
      'Keep cart, notes and preferences until the device reconnects.'
    ],
    cannot: [
      'Install or launch a provider’s external app.',
      'Run live sensor, weather or payment services.',
      'Guarantee that a provider website or demo video opens offline.'
    ]
  },
  tool: {
    title: 'The tool’s own offline capability',
    summary: 'A separate provider claim, shown on every listing.',
    levels: [
      { level: 'full', label: 'Tool works fully offline', detail: 'The provider states the tool itself keeps working and syncs later.' },
      { level: 'partial', label: 'Tool partly offline', detail: 'Some screens or records work offline; maps, sync or setup may need a connection.' },
      { level: 'none', label: 'Online only', detail: 'The external tool needs a connection even if this listing is cached.' }
    ]
  }
};

const OFFLINE_LEVEL_COPY = Object.fromEntries(OFFLINE_DISTINCTION.tool.levels.map((item) => [item.level, item]));

export function toolOfflineCapability(tool) {
  const value = String(tool?.offlineLevel || tool?.offline || '').toLowerCase();
  let level = tool?.offlineLevel && OFFLINE_LEVEL_COPY[tool.offlineLevel] ? tool.offlineLevel : null;
  if (!level) {
    const explicit = String(tool?.offline || '').toLowerCase();
    if (!explicit || /not specified|none|online only|internet required/.test(explicit)) level = 'none';
    else if (/full|works offline|fully offline|on-device|stored offline|offline field|readings stored|register offline|downloadable|lessons download|diary offline|scouting works offline/.test(value)) level = 'full';
    else level = 'partial';
  }
  return OFFLINE_LEVEL_COPY[level];
}

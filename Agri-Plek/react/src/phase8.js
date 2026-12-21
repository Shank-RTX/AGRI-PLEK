/* Phase 8 — advanced, locally simulated features. No real payments/API backend. */

export const SA_LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'af', label: 'Afrikaans' },
  { code: 'zu', label: 'isiZulu' },
  { code: 'xh', label: 'isiXhosa' },
  { code: 'nso', label: 'Sepedi' },
  { code: 'tn', label: 'Setswana' },
  { code: 'st', label: 'Sesotho' },
  { code: 'ts', label: 'Xitsonga' },
  { code: 'ss', label: 'siSwati' },
  { code: 've', label: 'Tshivenda' },
  { code: 'nr', label: 'isiNdebele' }
];

export const UI_COPY = {
  en: { home: 'Home', browse: 'Browse', top: 'Top tools', saved: 'Saved', library: 'My tools', search: 'Search tools, providers, categories...', problem: 'Describe a problem', recommend: 'Tools for your farm', assistant: 'Ask the assistant', freeAccess: 'Farmer access stays free.', sponsored: 'Sponsored', organic: 'Organic' },
  af: { home: 'Tuis', browse: 'Blaai', top: 'Top gereedskap', saved: 'Gestoor', library: 'My gereedskap', search: 'Soek gereedskap, verskaffers, kategorieë...', problem: 'Beskryf ’n probleem', recommend: 'Gereedskap vir jou plaas', assistant: 'Vra die assistent', freeAccess: 'Boeretoegang bly gratis.', sponsored: 'Geborg', organic: 'Organies' },
  zu: { home: 'Ikhaya', browse: 'Phequlula', top: 'Amathuluzi aphezulu', saved: 'Okulondoloziwe', library: 'Amathuluzi ami', search: 'Sesha amathuluzi, abahlinzeki, izigaba...', problem: 'Chaza inkinga', recommend: 'Amathuluzi epulazi lakho', assistant: 'Buza umsizi', freeAccess: 'Ukufinyelela kwabalimi kuhlala kumahhala.', sponsored: 'Kuxhasiwe', organic: 'Okungokwemvelo' },
  xh: { home: 'Ekhaya', browse: 'Khangela', top: 'Izixhobo eziphezulu', saved: 'Zigciniwe', library: 'Izixhobo zam', search: 'Khangela izixhobo, ababoneleli, iindidi...', problem: 'Chaza ingxaki', recommend: 'Izixhobo zefama yakho', assistant: 'Buza umncedisi', freeAccess: 'Ufikelelo lwamafama luhlala lusimahla.', sponsored: 'Ixhaswe', organic: 'Yendalo' },
  nso: { home: 'Gae', browse: 'Phetla', top: 'Dithulusi tša godimo', saved: 'Tše bolokilwego', library: 'Dithulusi tša ka', search: 'Nyaka dithulusi, babeeletši, magoro...', problem: 'Hlalosa bothata', recommend: 'Dithulusi tša polase ya gago', assistant: 'Botšiša mothuši', freeAccess: 'Phihlelelo ya balemi e dula e le mahala.', sponsored: 'E thekgilwego', organic: 'Ya tlhago' },
  tn: { home: 'Legae', browse: 'Batla', top: 'Didirisiwa tse di kwa godimo', saved: 'Tse di bolokilweng', library: 'Didirisiwa tsa me', search: 'Batla didirisiwa, batlamedi, dikarolo...', problem: 'Tlhalosa bothata', recommend: 'Didirisiwa tsa polase ya gago', assistant: 'Botsa mothusi', freeAccess: 'Phitlhelelo ya balemi e nna mahala.', sponsored: 'E tshegeditswe', organic: 'Ya tlholego' },
  st: { home: 'Hae', browse: 'Batla', top: 'Disebediswa tse hodimo', saved: 'Tse bolokilweng', library: 'Disebediswa tsa ka', search: 'Batla disebediswa, bafani, mekhahlelo...', problem: 'Hlalosa bothata', recommend: 'Disebediswa tsa polasi ya hao', assistant: 'Botsa mothusi', freeAccess: 'Phihlello ya balemi e dula e le mahala.', sponsored: 'E tshehetswe', organic: 'Ya tlhaho' },
  ts: { home: 'Ekaya', browse: 'Languta', top: 'Switirhisiwa swa le henhla', saved: 'Swi hlayisiwile', library: 'Switirhisiwa swa mina', search: 'Lava switirhisiwa, vaphakeri, swiyenge...', problem: 'Hlamusela xiphiqo', recommend: 'Switirhisiwa swa purasi ra wena', assistant: 'Vutisa mupfuni', freeAccess: 'Mfikelelo wa varimi wu tshama wu ri wa mahala.', sponsored: 'Swi seketeriwile', organic: 'Swa ntumbuluko' },
  ss: { home: 'Ekhaya', browse: 'Buka', top: 'Emathuluzi lasetulu', saved: 'Londvolotiwe', library: 'Emathuluzi ami', search: 'Sesha emathuluzi, baniketeli, tigaba...', problem: 'Chaza inkinga', recommend: 'Emathuluzi epulazi lakho', assistant: 'Buta umsiti', freeAccess: 'Kufinyelela kwebalimi kuhlala kumahhala.', sponsored: 'Kusekelwe', organic: 'Kwemvelo' },
  ve: { home: 'Hayani', browse: 'Sedza', top: 'Zwishumiswa zwa nṱha', saved: 'Zwo vhewaho', library: 'Zwishumiswa zwanga', search: 'Ṱoḓa zwishumiswa, vhanetshedzi, zwigwada...', problem: 'Talutshedza thaidzo', recommend: 'Zwishumiswa zwa bulasi yaṋu', assistant: 'Vhudzisani muthusi', freeAccess: 'U swikelela ha vhalimi hu dzula hu si ha mbadelo.', sponsored: 'Zwo tikedzwa', organic: 'Zwa mupo' },
  nr: { home: 'Ekhaya', browse: 'Funa', top: 'Amathulusi aphezulu', saved: 'Abulungiwe', library: 'Amathulusi wami', search: 'Funa amathulusi, abanikeli, iingaba...', problem: 'Hlathulula umraro', recommend: 'Amathulusi wepulasi yakho', assistant: 'Buza umsizi', freeAccess: 'Ukufikelela kwabalimi kuhlala kumahhala.', sponsored: 'Kusekelwe', organic: 'Kwemvelo' }
};

export function normalizeLanguage(value) {
  const raw = String(value || '').trim();
  if (!raw) return 'en';
  const lower = raw.toLowerCase();
  const match = SA_LANGUAGES.find((language) =>
    language.code === lower
    || language.label.toLowerCase() === lower
    || language.label.toLowerCase().replace(/^isi/, '') === lower
  );
  return match ? match.code : 'en';
}

export function languageLabel(value) {
  const code = normalizeLanguage(value);
  return (SA_LANGUAGES.find((language) => language.code === code) || SA_LANGUAGES[0]).label;
}

export function t(lang, key) {
  const code = normalizeLanguage(lang);
  return (UI_COPY[code] && UI_COPY[code][key]) || UI_COPY.en[key] || key;
}

export const SUBSCRIPTION_PLANS = [
  { id: 'free', name: 'Free listing', price: 0, period: 'month', note: 'Basic listing, review workflow, standard discovery.', features: ['1 active listing', 'Standard search visibility', 'Community access'], farmerFree: true },
  { id: 'growth', name: 'Growth provider', price: 19, period: 'month', note: 'For active providers who need visibility and insight.', features: ['Up to 10 listings', 'Analytics and referral tracking', '1 featured placement credit/month', 'Priority support'], farmerFree: true },
  { id: 'institution', name: 'Institution', price: 79, period: 'month', note: 'For NGOs, universities and cooperatives distributing toolkits.', features: ['Unlimited listings', 'Bulk toolkit distribution', 'Opportunity analytics', 'Institutional profile and partner exports'], farmerFree: true }
];

export const initialProviderPlans = {
  'acc-provider-agrosense': 'growth',
  'acc-org-greenfields': 'institution'
};

export const initialSponsorships = { drone: 'growth', forecast: 'growth', cropwise: 'institution' };

export const initialReferrals = [
  { id: 'ref-1', productId: 'rootsense', source: 'toolkit-smallholder', kind: 'toolkit', at: '2026-11-20T10:00:00.000Z' },
  { id: 'ref-2', productId: 'forecast', source: 'share-link', kind: 'share', at: '2026-11-21T10:00:00.000Z' },
  { id: 'ref-3', productId: 'ledger', source: 'assistant', kind: 'assistant', at: '2026-11-23T10:00:00.000Z' }
];

export function makeReferral(productId, source, kind = 'external') {
  return { id: 'ref-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6), productId, source, kind, at: new Date().toISOString() };
}

export const ASSISTANT_SUGGESTIONS = [
  'I need a cheap way to track soil moisture',
  'Which tools work offline for livestock records?',
  'What can help with maize pests?',
  'I want free weather alerts in isiZulu'
];

/* ---------- Monetisation, partnerships and analytics helpers ---------- */

export const PARTNER_SCOPES = [
  { id: 'catalog.read', label: 'Read catalog' },
  { id: 'analytics.read', label: 'Read aggregate analytics' },
  { id: 'referrals.read', label: 'Read referral performance' },
  { id: 'toolkits.read', label: 'Read public toolkits' },
  { id: 'leads.write', label: 'Submit farm needs / leads' }
];

export const initialPartnerKeys = [
  {
    id: 'key-agrosense', accountId: 'acc-provider-agrosense', provider: 'AgroSense',
    label: 'Production dashboard', key: 'chr_live_demo_agrosense_9f2c',
    scopes: ['catalog.read', 'analytics.read', 'referrals.read'],
    status: 'active', createdAt: '2026-11-01', lastUsed: '2026-12-01'
  },
  {
    id: 'key-greenfields', accountId: 'acc-org-greenfields', provider: 'Greenfields Co-op',
    label: 'Toolkit distribution', key: 'chr_live_demo_greenfields_4b71',
    scopes: ['catalog.read', 'toolkits.read', 'leads.write'],
    status: 'active', createdAt: '2026-11-10', lastUsed: '2026-12-05'
  }
];

export const initialIntegrations = [
  { id: 'int-weather', accountId: 'acc-provider-agrosense', name: 'Seasonal weather feed', vendor: 'AgriWeather API', category: 'Weather', status: 'connected', note: 'Read-only forecast overlay used inside recommendations.' },
  { id: 'int-sms', accountId: 'acc-provider-agrosense', name: 'SMS alerts', vendor: 'FarmSMS', category: 'Messaging', status: 'available', note: 'Low-data extension alerts for feature-phone users.' },
  { id: 'int-pay', accountId: 'acc-provider-agrosense', name: 'Provider payment links', vendor: 'PayFast', category: 'Payments', status: 'available', note: 'Provider-hosted checkout. The Chronicle never stores card details.' },
  { id: 'int-lms', accountId: 'acc-org-greenfields', name: 'Course export', vendor: 'Moodle', category: 'Learning', status: 'connected', note: 'Publish tutorials and toolkits into an institutional LMS.' }
];

export const initialInstitutions = [
  { id: 'inst-greenfields', name: 'Greenfields Cooperative', type: 'Cooperative', region: 'Free State, South Africa', plan: 'institution', seats: 12, toolkitsDistributed: 48, status: 'active' },
  { id: 'inst-uct', name: 'University of Cape Town — Extension Unit', type: 'University', region: 'Western Cape, South Africa', plan: 'institution', seats: 8, toolkitsDistributed: 21, status: 'active' }
];

export function planById(id) {
  return SUBSCRIPTION_PLANS.find((plan) => plan.id === id) || SUBSCRIPTION_PLANS[0];
}

export function providerPlanId(plans, accountId) {
  return (plans && plans[accountId]) || 'free';
}

export function maskKey(key) {
  const value = String(key || '');
  if (value.length <= 10) return value;
  return value.slice(0, 8) + '…' + value.slice(-4);
}

export function makePartnerKey({ accountId, provider, label, scopes = ['catalog.read'] }) {
  return {
    id: 'key-' + Date.now().toString(36),
    accountId, provider, label: String(label || 'Partner key').trim(),
    key: 'chr_live_demo_' + Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 6),
    scopes, status: 'active',
    createdAt: new Date().toISOString().slice(0, 10), lastUsed: 'never'
  };
}

export function makeDistribution({ accountId, institutionId, toolkitId, toolkitName, channel, audience, count = 25 }) {
  return {
    id: 'dist-' + Date.now().toString(36),
    accountId, institutionId, toolkitId, toolkitName,
    channel, audience: String(audience || 'Smallholder farmers').trim(),
    count: Number(count) || 0,
    at: new Date().toISOString().slice(0, 10)
  };
}

/* Aggregate discovery-to-usage funnel. `ids` limits the calculation to a
   provider's own tools, so each seller sees only their own numbers. */
export function conversionFunnel(stats = {}, ids = null) {
  const limit = ids ? new Set(ids) : null;
  const totals = { views: 0, saves: 0, carts: 0, orders: 0 };
  Object.entries(stats || {}).forEach(([id, value]) => {
    if (limit && !limit.has(id)) return;
    totals.views += Number(value?.views) || 0;
    totals.saves += Number(value?.saves) || 0;
    totals.carts += Number(value?.carts) || 0;
    totals.orders += Number(value?.orders) || 0;
  });
  const percent = (part, whole) => whole > 0 ? Math.round((part / whole) * 1000) / 10 : 0;
  return {
    ...totals,
    saveRate: percent(totals.saves, totals.views),
    cartRate: percent(totals.carts, totals.saves || totals.views),
    usageRate: percent(totals.orders, totals.carts || totals.views),
    conversion: percent(totals.orders, totals.views),
    stages: [
      { id: 'discovery', label: 'Discoveries', value: totals.views, note: 'Product pages opened' },
      { id: 'interest', label: 'Saved', value: totals.saves, note: 'Shortlisted for later' },
      { id: 'intent', label: 'Cart adds', value: totals.carts, note: 'Active purchase intent' },
      { id: 'usage', label: 'Orders', value: totals.orders, note: 'Checkout completed' }
    ]
  };
}

export function referralSummary(referrals = [], ids = null) {
  const limit = ids ? new Set(ids) : null;
  const list = (referrals || []).filter((entry) => !limit || limit.has(entry.productId));
  const byKind = {};
  const bySource = {};
  list.forEach((entry) => {
    byKind[entry.kind || 'external'] = (byKind[entry.kind || 'external'] || 0) + 1;
    bySource[entry.source || 'direct'] = (bySource[entry.source || 'direct'] || 0) + 1;
  });
  return {
    total: list.length,
    byKind: Object.entries(byKind).sort((a, b) => b[1] - a[1]),
    bySource: Object.entries(bySource).sort((a, b) => b[1] - a[1]),
    recent: list.slice(0, 8)
  };
}

export function opportunityAnalytics(needs = [], products = []) {
  const open = (needs || []).filter((need) => need.status !== 'hidden' && need.status !== 'reviewed');
  const byCrop = {};
  const byRegion = {};
  open.forEach((need) => {
    byCrop[need.crop || 'General'] = (byCrop[need.crop || 'General'] || 0) + 1;
    byRegion[need.region || 'Any region'] = (byRegion[need.region || 'Any region'] || 0) + 1;
  });
  return {
    open: open.length,
    votes: open.reduce((sum, need) => sum + (Number(need.votes) || 0), 0),
    needsWithReplies: open.filter((need) => (need.replies || []).length > 0).length,
    possibleMatches: (products || []).filter((p) => p.status === 'live').length,
    byCrop: Object.entries(byCrop).sort((a, b) => b[1] - a[1]),
    byRegion: Object.entries(byRegion).sort((a, b) => b[1] - a[1]),
    top: [...open].sort((a, b) => (Number(b.votes) || 0) - (Number(a.votes) || 0)).slice(0, 5)
  };
}

export function subscriptionSummary(plans = {}, accounts = []) {
  const rows = accounts
    .filter((account) => account && (account.role === 'provider' || account.role === 'organisation'))
    .map((account) => {
      const plan = planById(providerPlanId(plans, account.id));
      return { account, plan };
    });
  const mrr = rows.reduce((sum, row) => sum + (row.plan.price || 0), 0);
  return { rows, mrr, paying: rows.filter((row) => row.plan.price > 0).length };
}

export function commissionNote(planId) {
  const plan = planById(planId);
  if (plan.price === 0) return 'No subscription. Standard catalogue listing.';
  return '$' + plan.price + '/month simulated invoice. No card details are collected in this demo.';
}

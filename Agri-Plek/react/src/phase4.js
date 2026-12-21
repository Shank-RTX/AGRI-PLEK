/* THE AGRICULTURAL CHRONICLE — Phase 4 trust layer
   A tool passport is evidence about a listing, not advertising copy. Technical
   checks and agronomic expert review are deliberately separate. Provider
   identity verification never implies that a provider's farming advice has
   been scientifically validated. */

import { products } from './data.js';

export const TRUST_RULE = 'Provider identity verification confirms who the provider is. It is not a scientific validation of agronomic advice, and it does not guarantee results on your farm.';

export const AVAILABILITY_STATUSES = ['Active', 'Under Maintenance', 'Unavailable', 'Discontinued'];

export const TECHNICAL_STATUSES = ['Verified', 'In review', 'Not verified'];

export const AGRONOMIC_STATUSES = ['Expert reviewed', 'In review', 'Not reviewed', 'Not applicable'];

export const TOOL_REPORT_REASONS = [
  'Broken link',
  'Misleading information',
  'Unsafe or unproven advice',
  'Tool unavailable or discontinued',
  'Other'
];

export const REVIEW_REPORT_REASONS = [
  'Inappropriate language',
  'Unsafe or misleading advice',
  'Spam or advertising',
  'Not a genuine buyer',
  'Other'
];

export function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

function addDays(iso, days) {
  const base = String(iso || todayISO()).slice(0, 10);
  const date = new Date(base + 'T00:00:00Z');
  if (Number.isNaN(date.getTime())) return todayISO();
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

/* ---------- Verification ---------- */

const AGRO_LABELS = {
  'Expert reviewed': 'Independent agronomist or livestock adviser review completed.',
  'In review': 'An expert agronomic review is underway. Recommendations are not yet validated.',
  'Not reviewed': 'No expert agronomic review has been completed. Treat recommendations with caution.',
  'Not applicable': 'This tool does not make agronomic recommendations, so an agronomic review does not apply.'
};

const TECH_LABELS = {
  Verified: 'Installation, access links and the main technical claims were checked by the Chronicle technical desk.',
  'In review': 'Technical checks are underway. Treat unverified claims with caution until the check is complete.',
  'Not verified': 'The provider has not supplied enough technical evidence for a check.'
};

const verificationOverrides = {
  rootsense: { technical: 'Verified', agronomic: 'Expert reviewed' },
  dripiq: { technical: 'Verified', agronomic: 'Not reviewed' },
  drone: { technical: 'Verified', agronomic: 'In review' },
  ledger: { technical: 'Verified', agronomic: 'Not applicable' },
  forecast: { technical: 'Verified', agronomic: 'Expert reviewed' },
  bee: { technical: 'In review', agronomic: 'Not reviewed' },
  soilkit: { technical: 'Verified', agronomic: 'Expert reviewed' },
  solar: { technical: 'Verified', agronomic: 'Not applicable' },
  cropwise: { technical: 'Verified', agronomic: 'Expert reviewed' },
  harvestmate: { technical: 'Verified', agronomic: 'Not applicable' },
  herdwatch: { technical: 'Verified', agronomic: 'Expert reviewed' },
  pasturbox: { technical: 'Verified', agronomic: 'Expert reviewed' },
  aquaflow: { technical: 'Verified', agronomic: 'Not applicable' },
  climaterisk: { technical: 'Verified', agronomic: 'Expert reviewed' },
  harvestpay: { technical: 'In review', agronomic: 'Not applicable' },
  farmgate: { technical: 'Verified', agronomic: 'Not applicable' },
  agriparts: { technical: 'Verified', agronomic: 'Not applicable' },
  mechshare: { technical: 'Verified', agronomic: 'Not applicable' },
  tractorlink: { technical: 'Verified', agronomic: 'Not applicable' },
  fieldacademy: { technical: 'Verified', agronomic: 'Expert reviewed' },
  extensionline: { technical: 'Verified', agronomic: 'Expert reviewed' },
  pesteye: { technical: 'Verified', agronomic: 'Expert reviewed' },
  leafdoc: { technical: 'In review', agronomic: 'In review' },
  greenspray: { technical: 'Verified', agronomic: 'Expert reviewed' },
  varrate: { technical: 'Verified', agronomic: 'Expert reviewed' },
  yieldlab: { technical: 'Verified', agronomic: 'Not applicable' },
  farmapi: { technical: 'Verified', agronomic: 'Not applicable' }
};

const AGRO_REVIEWERS = {
  rootsense: 'Dr Naledi Mokoena · soil science',
  soilkit: 'Dr Naledi Mokoena · soil science',
  cropwise: 'Dr Samuel Achieng · agronomy',
  forecast: 'Dr Ifeoma Balogun · climate services',
  climaterisk: 'Dr Ifeoma Balogun · climate services',
  herdwatch: 'Dr Peter Wanjala · livestock health',
  pasturbox: 'Dr Peter Wanjala · livestock health',
  fieldacademy: 'Chronicle agronomy panel',
  extensionline: 'Chronicle agronomy panel',
  pesteye: 'Dr Samuel Achieng · agronomy',
  greenspray: 'Dr Samuel Achieng · agronomy',
  varrate: 'Dr Samuel Achieng · agronomy'
};

export function verificationFor(productId, technical, agronomic, date = todayISO()) {
  const product = products.find((p) => p.id === productId) || {};
  const reviewed = agronomic === 'Expert reviewed';
  return {
    technical: {
      status: technical,
      note: TECH_LABELS[technical] || TECH_LABELS['Not verified'],
      checkedAt: date,
      reviewer: 'Chronicle technical desk'
    },
    agronomic: {
      status: agronomic,
      note: AGRO_LABELS[agronomic] || AGRO_LABELS['Not reviewed'],
      checkedAt: reviewed ? date : '',
      reviewer: reviewed ? (AGRO_REVIEWERS[productId] || 'Independent agronomy panel') : ''
    }
  };
}

export function applyVerificationStatus(record, kind, status, date = todayISO()) {
  const product = products.find((p) => p.id === record?.productId) || {};
  const previous = record || {};
  if (kind === 'technical') {
    return {
      ...previous,
      technical: {
        status,
        note: TECH_LABELS[status] || TECH_LABELS['Not verified'],
        checkedAt: date,
        reviewer: 'Chronicle technical desk'
      }
    };
  }
  return {
    ...previous,
    agronomic: {
      status,
      note: AGRO_LABELS[status] || AGRO_LABELS['Not reviewed'],
      checkedAt: status === 'Expert reviewed' ? date : '',
      reviewer: status === 'Expert reviewed'
        ? (AGRO_REVIEWERS[product.id] || 'Independent agronomy panel')
        : ''
    }
  };
}

export const initialToolVerification = Object.fromEntries(products.map((p) => {
  const choice = verificationOverrides[p.id] || { technical: 'Verified', agronomic: 'Not reviewed' };
  return [p.id, {
    productId: p.id,
    ...verificationFor(p.id, choice.technical, choice.agronomic, addDays(p.addedAt, 7))
  }];
}));

/* ---------- Availability ---------- */

export const initialAvailability = {
  bee: 'Discontinued',
  solar: 'Under Maintenance',
  aquaflow: 'Unavailable'
};

export function availabilityFor(availability, productId) {
  return (availability && availability[productId]) || 'Active';
}

/* ---------- Update history ---------- */

const updateOverrides = {
  rootsense: [
    { version: '2.4.1', date: '2026-11-18', title: 'Calibration and battery reporting', changes: ['Salinity calibration now keeps a dated record', 'Battery estimate is more accurate in cold weather', 'Gateway reconnect message is clearer'] },
    { version: '2.4.0', date: '2026-09-06', title: 'Three-depth field view', changes: ['Compare 10, 30 and 60 cm readings on one chart', 'New CSV export for agronomists'] },
    { version: '2.2.0', date: '2026-04-12', title: 'Offline logging expanded', changes: ['Stores 45 days of readings on the probe', 'Sync resumes automatically after a signal loss'] }
  ],
  cropwise: [
    { version: '3.1', date: '2026-11-12', title: 'Rotation rules by field', changes: ['Cover-crop warnings before the planting window', 'Seed-rate calculator supports smaller plot sizes'] },
    { version: '3.0', date: '2026-08-21', title: 'Season planner rebuilt', changes: ['Rainfall and soil-test inputs in one screen', 'SMS reminder option for feature phones'] }
  ],
  forecast: [
    { version: '5.2', date: '2026-10-02', title: 'Frost and spray-window alerts', changes: ['Frost alert now includes estimated hours below 3 °C', 'Spray-window forecast added for the next 48 hours'] },
    { version: '5.1', date: '2026-06-18', title: 'SMS delivery improvements', changes: ['Alerts can be sent to two phone numbers', 'District names added to every SMS'] }
  ],
  leafdoc: [
    { version: '1.6', date: '2026-11-30', title: 'Confidence labels rewritten', changes: ['Confidence is now described as an estimate, not a diagnosis', 'Cases can be shared with an extension officer'] },
    { version: '1.5', date: '2026-10-08', title: 'Offline case history', changes: ['Saved cases open without a connection', 'New photo-quality guidance before diagnosis'] }
  ],
  farmgate: [
    { version: '4.3', date: '2026-11-24', title: 'Grade and price board', changes: ['Buyers can publish grade and collection terms', 'SMS offers now include the buyer district'] },
    { version: '4.2', date: '2026-09-15', title: 'Escrow status tracking', changes: ['Buyer and seller see the same payment timeline'] }
  ]
};

function fallbackUpdates(product) {
  const base = product.addedAt || '2026-01-15';
  return [
    {
      version: '1.2', date: addDays(base, 49), title: 'Maintenance and link checks',
      changes: ['Access links and provider contact details rechecked', 'Compatibility notes clarified for supported devices', 'Minor fixes to help text']
    },
    {
      version: '1.1', date: addDays(base, 21), title: 'Listing update',
      changes: ['Pricing and language coverage confirmed', 'Provider support route added']
    },
    {
      version: '1.0', date: base, title: 'Listed in the Chronicle',
      changes: ['Tool passport created', 'Provider identity recorded', 'Initial technical check opened']
    }
  ];
}

export const initialUpdateHistory = Object.fromEntries(products.map((p) => [
  p.id,
  (updateOverrides[p.id] || fallbackUpdates(p)).map((entry) => ({ ...entry }))
]));

export function lastUpdatedFor(updates, product) {
  return (updates && updates[0]?.date) || product?.addedAt || 'Date not recorded';
}

/* ---------- Passports ---------- */

const DEVICE_LABELS = {
  iOS: 'iPhone and iPad',
  Android: 'Android phone or tablet',
  Web: 'Computer browser',
  Hardware: 'Sensor or controller hardware',
  SMS: 'Any SMS-capable phone',
  Windows: 'Windows computer',
  API: 'Developer integration'
};

const OS_LABELS = {
  iOS: 'iOS 15 or newer',
  Android: 'Android 9 or newer',
  Web: 'Current Chrome, Safari, Edge or Firefox',
  Hardware: 'Provider firmware with over-the-air updates',
  SMS: 'No smartphone operating system needed',
  Windows: 'Windows 10 or newer',
  API: 'Platform independent'
};

const DATA_USE_OVERRIDES = {
  rootsense: 'Low — about 5 MB per month when syncing readings over mobile data.',
  drone: 'High — maps and imagery can use 80–150 MB per field per month.',
  forecast: 'Low — about 10 MB per month; SMS alerts use no mobile data.',
  farmapi: 'Depends on the integration — the provider publishes a usage dashboard.',
  farmgate: 'Moderate — about 30 MB per month with photo listings; offers available by SMS.',
  extensionline: 'Low — text advice and photos use about 15 MB per month.',
  fieldacademy: 'Moderate — downloaded lessons use 40–80 MB; streaming uses more.'
};

function dataUseFor(p) {
  if (DATA_USE_OVERRIDES[p.id]) return DATA_USE_OVERRIDES[p.id];
  if (p.type === 'hardware') return 'Low — readings and alerts use about 5–15 MB per month when syncing over mobile data.';
  if ((p.platforms || []).includes('SMS')) return 'Very low — SMS alerts only; app data about 10 MB per month.';
  return 'Moderate — about 20–60 MB per month with normal dashboards, records and reports.';
}

function internetFor(p) {
  if (p.offlineLevel === 'full') {
    return {
      requirement: 'Setup and sync only',
      detail: 'Core work continues without a connection and syncs when the phone or device is back online.'
    };
  }
  if (p.offlineLevel === 'none') {
    return {
      requirement: 'Connection required',
      detail: 'Live features, account access and data transfer all need an internet connection.'
    };
  }
  return {
    requirement: 'Intermittent connection',
    detail: 'Some records work offline, but live readings, maps or reports need a connection to refresh.'
  };
}

export function passportFor(product, { extra = {}, verification, updates = [], provider = {}, availability = 'Active' } = {}) {
  const platforms = product.platforms || [];
  const devices = [...new Set(platforms.map((key) => DEVICE_LABELS[key] || key))];
  const operatingSystems = [...new Set(platforms.map((key) => OS_LABELS[key] || key))];
  const internet = internetFor(product);
  return {
    availability,
    devices: devices.length ? devices : ['Ask the provider'],
    operatingSystems: operatingSystems.length ? operatingSystems : ['Ask the provider'],
    internetRequirement: internet.requirement,
    internetDetail: internet.detail,
    offline: extra.offline || product.offline || 'Not specified by the provider',
    dataUse: dataUseFor(product),
    languages: product.languages || ['English'],
    pricingModel: product.pricingModel || (product.type === 'software' ? 'Subscription' : 'Paid'),
    price: Number(product.price) || 0,
    farming: product.farming || [],
    crops: product.crops || [],
    livestock: product.livestock || [],
    provider,
    verification: verification || verificationFor(product.id, 'Not verified', 'Not reviewed'),
    lastUpdated: lastUpdatedFor(updates, product),
    updates
  };
}

/* ---------- Provider identity ---------- */

const PROVIDER_EVIDENCE = {
  Verified: 'Trading name, support contact and listing history checked against public records.',
  Review: 'Identity evidence is being checked. The listing remains visible while that check is open.',
  Suspended: 'This provider is suspended. Do not enter new contracts until the owner restores access.'
};

export function providerRecordFor(providers, name) {
  const record = (providers || []).find((p) => p.name === name);
  if (!record) {
    return {
      name, contact: '', status: 'Review', joined: '',
      evidence: PROVIDER_EVIDENCE.Review,
      identityLabel: 'Identity check in review'
    };
  }
  const status = record.status || 'Review';
  return {
    ...record,
    status,
    evidence: record.evidence || PROVIDER_EVIDENCE[status] || PROVIDER_EVIDENCE.Review,
    identityLabel: status === 'Verified'
      ? 'Identity verified'
      : status === 'Suspended'
        ? 'Provider suspended'
        : 'Identity check in review'
  };
}

/* ---------- Reports ---------- */

export const initialToolReports = [
  {
    id: 'toolrep-1', productId: 'leafdoc', reporter: 'Thandi M.', accountId: '',
    reason: 'Misleading information',
    details: 'The diagnosis screen shows a confidence percentage that could be mistaken for laboratory confirmation.',
    status: 'open', date: '2026-12-02'
  },
  {
    id: 'toolrep-2', productId: 'solar', reporter: 'Nico P.', accountId: '',
    reason: 'Tool unavailable or discontinued',
    details: 'The download link returns an error and the provider has not replied to two support emails.',
    status: 'open', date: '2026-12-03'
  },
  {
    id: 'toolrep-3', productId: 'farmgate', reporter: 'Maria K.', accountId: '',
    reason: 'Broken link',
    details: 'The grade and price board link was broken last week.',
    status: 'resolved', date: '2026-11-17', resolution: 'Provider supplied a working link.'
  }
];

export const initialReviewReports = [
  {
    id: 'revrep-1', reviewId: 'rev2', productId: 'rootsense',
    reporter: 'Maria K.', accountId: '', reason: 'Unsafe or misleading advice',
    details: 'The review says the battery is poor but does not name the firmware version or the operating conditions.',
    status: 'open', date: '2026-11-29'
  }
];

/* ---------- Labels ---------- */

export function availabilityTone(status) {
  if (status === 'Active') return 'ok';
  if (status === 'Under Maintenance') return 'warn';
  return 'off';
}

export function availabilitySentence(status, productName) {
  if (status === 'Under Maintenance') return `${productName} is under maintenance. Buying and new installations are paused while the provider updates the service.`;
  if (status === 'Unavailable') return `${productName} is currently unavailable. You can still read the passport and save the tool, but it cannot be bought.`;
  if (status === 'Discontinued') return `${productName} has been discontinued. Check the update history and alternatives before relying on it.`;
  return '';
}

export function verificationTone(status) {
  if (status === 'Verified' || status === 'Expert reviewed') return 'ok';
  if (status === 'In review') return 'warn';
  return 'off';
}

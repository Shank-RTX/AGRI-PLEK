/* Phase 5 — provider/developer ecosystem (local-only).
   Provider identity verification is distinct from agronomic review (Phase 4). */

export const SUBMISSION_STEPS = [
  { id: 'basics', label: 'Basics', note: 'Name, category and what the tool solves' },
  { id: 'details', label: 'Details', note: 'Crops, regions, language, platforms and fit' },
  { id: 'media', label: 'Media', note: 'Images, video and documents' },
  { id: 'pricing', label: 'Pricing & access', note: 'Price, plans and access links' },
  { id: 'review', label: 'Review & submit', note: 'Check the listing before it enters review' }
];

export const PROVIDER_TYPES = ['Company', 'University', 'NGO', 'Cooperative', 'Individual developer'];
export const ORG_SIZES = ['1-5 people', '6-20 people', '21-100 people', '100+ people'];
export const DOC_TYPES = ['Business registration', 'Tax / VAT certificate', 'Product certification', 'Research publication', 'Insurance document', 'Other'];

export function emptySubmissionDraft(accountId = '', sellerName = '') {
  return {
    id: '',
    accountId,
    provider: sellerName,
    status: 'draft',
    step: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    submittedAt: '',
    adminNote: '',
    productId: '',
    name: '',
    cat: 'Soil health and testing',
    sub: '',
    type: 'software',
    emoji: '📦',
    badge: 'New',
    desc: '',
    highlights: '',
    crops: '',
    regions: 'Global',
    languages: 'English',
    platforms: 'Web',
    problems: '',
    offline: 'Not specified',
    compat: '',
    pricingModel: 'Free',
    price: 0,
    planName: 'Standard',
    planPrice: '',
    planPeriod: 'month',
    planFeatures: '',
    site: '',
    demo: '',
    docs: '',
    support: '',
    hq: '',
    since: '',
    images: '',
    video: '',
    documents: '',
    changelog: '',
    version: '1.0.0'
  };
}

export function draftFromProduct(product = {}, extra = {}, accountId = '') {
  const plans = Array.isArray(extra.plans) && extra.plans.length ? extra.plans : [];
  const firstPlan = plans[0] || {};
  return {
    ...emptySubmissionDraft(accountId, product.seller || ''),
    productId: product.id || '',
    name: product.name || '',
    cat: product.cat || 'Soil health and testing',
    sub: product.sub || '',
    type: product.type || 'software',
    emoji: product.emoji || '📦',
    badge: product.badge || '',
    desc: product.desc || '',
    highlights: (product.highlights || []).join('\n'),
    crops: (product.crops || []).join(', '),
    regions: (product.regions || []).join(', '),
    languages: (product.languages || []).join(', '),
    platforms: (product.platforms || []).join(', '),
    problems: (product.problems || []).join(', '),
    offline: product.offline || 'Not specified',
    compat: extra.compat || '',
    pricingModel: product.pricingModel || (product.type === 'software' ? 'Subscription' : 'Paid'),
    price: Number(product.price) || 0,
    planName: firstPlan.name || 'Standard',
    planPrice: firstPlan.price ?? '',
    planPeriod: firstPlan.period || 'month',
    planFeatures: (firstPlan.features || []).join('\n'),
    site: product.site || extra.site || '',
    demo: extra.demo || '',
    docs: extra.docs || '',
    support: product.support || '',
    hq: product.hq || '',
    since: product.since || '',
    images: (extra.images || []).join('\n'),
    video: extra.video || '',
    documents: (extra.documents || []).join('\n'),
    changelog: '',
    version: extra.version || '1.0.0',
    status: 'draft'
  };
}

export function splitLines(value) {
  return String(value || '').split(/\n|,/).map((s) => s.trim()).filter(Boolean);
}

export function submissionToProduct(draft, existing = {}, autoApprove = false) {
  const id = existing.id || draft.productId || slug(draft.name) + '-' + Date.now().toString().slice(-4);
  const price = Number(draft.price) || 0;
  const highlights = splitLines(draft.highlights).slice(0, 6);
  return {
    id,
    name: draft.name.trim(),
    cat: draft.cat,
    sub: draft.sub || 'New listings',
    price,
    rating: Number(existing.rating) || 0,
    reviews: Number(existing.reviews) || 0,
    seller: draft.provider || existing.seller || 'Provider',
    emoji: draft.emoji || '📦',
    badge: draft.badge || (existing.status === 'live' ? '' : 'New'),
    type: draft.type || 'software',
    desc: draft.desc.trim(),
    highlights,
    pricingModel: draft.pricingModel || (price > 0 ? 'Paid' : 'Free'),
    crops: splitLines(draft.crops),
    regions: splitLines(draft.regions).length ? splitLines(draft.regions) : ['Global'],
    languages: splitLines(draft.languages).length ? splitLines(draft.languages) : ['English'],
    platforms: splitLines(draft.platforms).length ? splitLines(draft.platforms) : ['Web'],
    problems: splitLines(draft.problems),
    offline: draft.offline || 'Not specified',
    addedAt: existing.addedAt || new Date().toISOString().slice(0, 10),
    featured: !!existing.featured,
    site: draft.site || '',
    hq: draft.hq || '',
    since: draft.since || '',
    support: draft.support || '',
    previews: existing.previews || ['dashboard', 'report', 'table'],
    status: autoApprove ? 'live' : 'pending'
  };
}

export function submissionToExtra(draft, existing = {}) {
  const planFeatures = splitLines(draft.planFeatures);
  const planPrice = draft.planPrice === '' ? Number(draft.price) || 0 : Number(draft.planPrice) || 0;
  const plans = planFeatures.length || draft.planName
    ? [{ name: draft.planName || 'Standard', price: planPrice, period: draft.planPeriod || 'once', features: planFeatures.length ? planFeatures : ['Access to the tool as listed'] }]
    : (existing.plans || []);
  return {
    provider: draft.provider || existing.provider || '',
    compat: draft.compat || '',
    offline: draft.offline || 'Not specified',
    site: draft.site || '',
    demo: draft.demo || '',
    docs: draft.docs || '',
    images: splitLines(draft.images),
    video: draft.video || '',
    documents: splitLines(draft.documents),
    version: draft.version || existing.version || '1.0.0',
    plans
  };
}

export function slug(value) {
  return String(value || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 42) || 'tool';
}

export function initialProviderOrg(account) {
  return {
    name: account?.profile?.farm || account?.profile?.name || 'Provider organisation',
    type: 'Company',
    size: '1-5 people',
    regNumber: '',
    website: '',
    contactName: account?.profile?.name || '',
    contactEmail: account?.email || '',
    phone: account?.profile?.phone || '',
    location: account?.profile?.location || '',
    description: '',
    focusCrops: '',
    focusRegions: '',
    supportHours: 'Weekdays, 08:00-17:00',
    updatedAt: new Date().toISOString()
  };
}

export function initialVerificationDocs() {
  return [
    { id: 'vdoc-1', name: 'Business registration certificate', type: 'Business registration', status: 'accepted', date: '2026-10-02', note: 'Matches the provider name on the listing.' },
    { id: 'vdoc-2', name: 'Product support policy', type: 'Other', status: 'pending', date: '2026-11-20', note: 'Awaiting owner review.' }
  ];
}

export function initialSupportTickets() {
  return [
    { id: 'sup-1', subject: 'How do agronomic reviews work?', status: 'answered', date: '2026-11-10', message: 'We need clarity on the difference between technical and agronomic review.', reply: 'Technical review checks links, access and basic functionality. Agronomic review is a separate expert assessment of farming advice and is never implied by identity verification.' }
  ];
}

export function initialProviderVersions(productId) {
  return [
    { id: 'ver-' + productId + '-1', productId, version: '1.0.0', date: '2026-10-01', notes: 'Initial public listing.', status: 'live' }
  ];
}

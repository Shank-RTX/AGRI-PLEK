import React, { useEffect, useLayoutEffect, useMemo, useState } from 'react';
import {
  products, extras as initialExtras, categories as initialCategories, chartData,
  initialSensors, initialPlacements, initialProductStats, initialOrders,
  initialReviews, initialProviders, initialMarketConfig, initialPreferences,
  initialSellerProfile
} from './data.js';
import { usePersistentState } from './usePersistentState.js';
import { defaultViewForRole, readHashRoute, writeAuthHash, writeHashRoute } from './hashRouter.js';
import {
  availabilityFor, initialAvailability, initialReviewReports, initialToolReports,
  initialToolVerification, initialUpdateHistory, passportFor, providerRecordFor
} from './phase4.js';
import {
  emptySubmissionDraft, draftFromProduct, submissionToProduct, submissionToExtra,
  initialProviderOrg, initialVerificationDocs, initialSupportTickets, initialProviderVersions
} from './phase5.js';
import {
  initialTutorials, initialArticles, initialExpertRecommendations, initialToolkits,
  initialDiscussions, initialNeeds
} from './phase6.js';
import { makeAudit, initialComplaints, initialAnnouncements } from './phase7.js';
import {
  initialProviderPlans, initialSponsorships, initialReferrals, initialPartnerKeys,
  initialIntegrations, initialInstitutions, makeReferral, t
} from './phase8.js';
import { initialAnalyticsEvents, initialNotificationOutbox, makeOutboxItem } from './phase9.js';
import {
  POPULARITY_LABEL, alternativesFor, categoryCounts, criteriaFromProfile, emptyFilters,
  filterOptions, filterProducts, popularProducts, recentProducts, sortProducts
} from './marketplace.js';
import { AppBar } from './components/AppBar.jsx';
import { CartDrawer, Footer, Toasts } from './components/CartDrawer.jsx';
import { BottomNav, MoreSheet, adminTabs, buyerTabs, guestGatedViews, roleLabels, sellerTabs, viewSets } from './components/navigation.jsx';
import { ProductEditor } from './components/ProductEditor.jsx';
import { ReviewDialog } from './components/ReviewDialog.jsx';
import CompareDialog from './components/CompareDialog.jsx';
import { AccountView } from './pages/account/ProfilePage.jsx';
import { SettingsView } from './pages/account/SettingsPage.jsx';
import { AuthOverlay } from './pages/auth/AuthPages.jsx';
import { SellerViews } from './pages/seller/SellerPages.jsx';
import { ProviderGrowthView } from './pages/seller/GrowthPage.jsx';
import { AdminViews } from './pages/owner/OwnerPages.jsx';
import { AdminGrowthView } from './pages/owner/GrowthPage.jsx';
import {
  HomePage, ToolsPage, CategoriesPage, ChartsPage, ProductPage,
  ProblemPage, FinderPage, RecommendPage,
  LibraryPage, SavedPage, OrdersPage, FieldNotesPage, EquipmentPage,
  ReportsPage, SellPage, RecentlyViewedPage, KnowledgePage, AssistantPage, OfflinePage
} from './pages/buyer/index.js';
import { seedAccounts, seedNotifications } from './auth/seed.js';
import { hashPassword, randomHex, uid, verifyPassword } from './auth/crypto.js';
import {
  AUTH_ROLES, PUBLIC_SIGNUP_ROLES, allowedAppRoles,
  appRoleForAccount, authRoleLabel, canUseAppRole, checkCodeRecord,
  defaultProfilesForRole, isValidEmail, makeCodeRecord, makeSession,
  normalizeEmail, passwordProblem, sessionIsCurrent
} from './auth/logic.js';

export default function App() {
  const [role, setRole] = usePersistentState('chronicle-role', 'buyer');
  const [view, setView] = useState(() => role === 'admin' ? 'admin-home' : role === 'seller' ? 'seller-home' : 'discover');
  const [theme, setTheme] = useState(() => {
    try { return localStorage.getItem('chronicle-edition') || (document.documentElement.getAttribute('data-theme') === 'night' ? 'night' : 'paper'); }
    catch { return 'paper'; }
  });

  const [catalog, setCatalog] = usePersistentState('chronicle-catalog', products.map((p) => ({ ...p, status: 'live' })));
  const [providerDetails, setProviderDetails] = usePersistentState('chronicle-provider-details', initialExtras);
  const [categoryList, setCategoryList] = usePersistentState('chronicle-categories', initialCategories);
  const [placements, setPlacements] = usePersistentState('chronicle-placements', initialPlacements);
  const [productStats, setProductStats] = usePersistentState('chronicle-stats', initialProductStats);
  const [orders, setOrders] = usePersistentState('chronicle-orders', initialOrders.map((o) => (
    o.buyer === 'Jordan Diaz' ? { ...o, accountId: 'acc-farmer-jordan' } : o
  )));
  const [reviews, setReviews] = usePersistentState('chronicle-reviews', initialReviews);
  const [providers, setProviders] = usePersistentState('chronicle-provider-accounts', initialProviders);
  const [toolVerification, setToolVerification] = usePersistentState('chronicle-tool-verification', initialToolVerification);
  const [toolAvailability, setToolAvailability] = usePersistentState('chronicle-tool-availability', initialAvailability);
  const [toolUpdates, setToolUpdates] = usePersistentState('chronicle-tool-updates', initialUpdateHistory);
  const [toolReports, setToolReports] = usePersistentState('chronicle-tool-reports', initialToolReports);
  const [reviewReports, setReviewReports] = usePersistentState('chronicle-review-reports', initialReviewReports);
  const [recentlyViewedIds, setRecentlyViewedIds] = usePersistentState('chronicle-recently-viewed', []);
  const [marketConfig, setMarketConfig] = usePersistentState('chronicle-market-config', initialMarketConfig);
  const [prefs, setPrefs] = usePersistentState('chronicle-preferences', initialPreferences);
  const [sellerProfile, setSellerProfile] = usePersistentState('chronicle-seller-profile', initialSellerProfile);
  const [providerSubmissions, setProviderSubmissions] = usePersistentState('chronicle-provider-submissions', []);
  const [providerOrgProfile, setProviderOrgProfile] = usePersistentState('chronicle-provider-org', null);
  const [providerVerificationDocs, setProviderVerificationDocs] = usePersistentState('chronicle-provider-verification-docs', initialVerificationDocs());
  const [providerSupportTickets, setProviderSupportTickets] = usePersistentState('chronicle-provider-support', initialSupportTickets());
  const [providerVersions, setProviderVersions] = usePersistentState('chronicle-provider-versions', []);
  const [communityDiscussions, setCommunityDiscussions] = usePersistentState('chronicle-discussions', initialDiscussions);
  const [communityNeeds, setCommunityNeeds] = usePersistentState('chronicle-needs', initialNeeds);
  const [auditLogs, setAuditLogs] = usePersistentState('chronicle-audit', []);
  const [complaints, setComplaints] = usePersistentState('chronicle-complaints', initialComplaints);
  const [announcements, setAnnouncements] = usePersistentState('chronicle-announcements', initialAnnouncements);
  const [learningArticles, setLearningArticles] = usePersistentState('chronicle-articles', initialArticles);
  const [learningTutorials, setLearningTutorials] = usePersistentState('chronicle-tutorials', initialTutorials);
  const [learningToolkits, setLearningToolkits] = usePersistentState('chronicle-toolkits', initialToolkits);
  const [providerPlans, setProviderPlans] = usePersistentState('chronicle-provider-plans', initialProviderPlans);
  const [referrals, setReferrals] = usePersistentState('chronicle-referrals', initialReferrals);
  const [assistantLog, setAssistantLog] = usePersistentState('chronicle-assistant-log', []);
  const [sponsorships, setSponsorships] = usePersistentState('chronicle-sponsorships', initialSponsorships);
  const [distributions, setDistributions] = usePersistentState('chronicle-distributions', []);
  const [partnerKeys, setPartnerKeys] = usePersistentState('chronicle-partner-keys', initialPartnerKeys);
  const [integrations, setIntegrations] = usePersistentState('chronicle-integrations', initialIntegrations);
  const [institutions, setInstitutions] = usePersistentState('chronicle-institutions', initialInstitutions);
  const [offlinePack, setOfflinePack] = usePersistentState('chronicle-offline-pack', null);
  const [analyticsEvents, setAnalyticsEvents] = usePersistentState('chronicle-analytics-events', initialAnalyticsEvents());
  const [notificationOutbox, setNotificationOutbox] = usePersistentState('chronicle-notification-outbox', initialNotificationOutbox());
  const [libraryIds, setLibraryIds] = usePersistentState('chronicle-library', ['rootsense', 'dripiq', 'ledger']);
  const [cart, setCart] = usePersistentState('chronicle-cart', []);
  const [savedIds, setSavedIds] = usePersistentState('chronicle-saved', []);
  const [accounts, setAccounts] = usePersistentState('chronicle-accounts', seedAccounts);
  const [session, setSession] = usePersistentState('chronicle-session', null);
  const [notifications, setNotifications] = usePersistentState('chronicle-notifications', seedNotifications);

  const [detailId, setDetailId] = useState('rootsense');
  const [activeCat, setActiveCat] = useState(prefs.defaultCategory || 'All');
  const [filters, setFilters] = useState({ ...emptyFilters });
  const [sort, setSort] = useState('popular');
  const [query, setQuery] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [cartOpen, setCartOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [alertsOpen, setAlertsOpen] = useState(false);
  const [range, setRange] = useState('week');
  const [sensors, setSensors] = useState(initialSensors);
  const [activeField, setActiveField] = useState('f1');
  const [live, setLive] = useState({ moisture: 38, temp: 21, signal: -67, reading3: '5 min ago' });
  const [thumb, setThumb] = useState(0);
  const [editing, setEditing] = useState(null);
  const [reviewId, setReviewId] = useState(null);
  const [compareIds, setCompareIds] = useState([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const [finderPreset, setFinderPreset] = useState(null);
  const [problemRequest, setProblemRequest] = useState(null);
  const [toasts, setToasts] = useState([]);
  const [sellDraft, setSellDraft] = useState({ name: '', cat: initialCategories[0].name, price: '', desc: '' });
  const [authScreen, setAuthScreen] = useState(null);
  const [pendingAuth, setPendingAuth] = useState(null);
  const [pendingTarget, setPendingTarget] = useState(null);

  const currentAccount = useMemo(() => {
    if (!session) return null;
    const account = accounts.find((a) => a.id === session.accountId);
    return sessionIsCurrent(session, account) ? account : null;
  }, [session, accounts]);

  useEffect(() => {
    if (currentAccount && canUseAppRole(currentAccount, 'seller') && !providerOrgProfile) {
      setProviderOrgProfile(initialProviderOrg(currentAccount));
    }
  }, [currentAccount, providerOrgProfile, setProviderOrgProfile]);

  useEffect(() => {
    if (currentAccount && canUseAppRole(currentAccount, 'seller') && providerVersions.length === 0) {
      const mine = catalog.filter((p) => p.seller === (providerOrgProfile?.name || sellerProfile.name)).slice(0, 3);
      if (mine.length) setProviderVersions(mine.flatMap((p) => initialProviderVersions(p.id).slice(0, 1)));
    }
  }, [currentAccount, catalog, providerOrgProfile, sellerProfile.name, providerVersions.length, setProviderVersions]);

  const guest = !currentAccount;
  const allowedRoles = useMemo(() => currentAccount ? allowedAppRoles(currentAccount.role) : ['buyer'], [currentAccount]);
  const accountNotifications = useMemo(() => {
    if (!currentAccount) return [];
    return notifications
      .filter((n) => n.accountId === currentAccount.id || n.accountId === 'broadcast')
      .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  }, [notifications, currentAccount]);
  const unreadCount = accountNotifications.filter((n) => !n.read).length;

  /* Earlier builds stored a smaller catalogue. Merge the new Phase 2 fields
     into saved edits without overwriting names, prices or statuses the owner
     has already changed on this device. */
  useEffect(() => {
    const byId = new Map(products.map((p) => [p.id, p]));
    const legacyCats = {
      'Soil & Crop': 'Soil health and testing',
      Irrigation: 'Irrigation and water management',
      Drones: 'Precision agriculture',
      Software: 'Agricultural data and analytics',
      Weather: 'Weather and climate',
      Livestock: 'Livestock management',
      Solar: 'Farm machinery and mechanisation'
    };
    setCatalog((prev) => {
      let changed = false;
      const merged = prev.map((p) => {
        const base = byId.get(p.id);
        if (!base) return p;
        const next = { ...base, ...p };
        ['sub', 'pricingModel', 'crops', 'regions', 'languages', 'platforms', 'problems',
          'offline', 'addedAt', 'featured', 'site', 'hq', 'since', 'support', 'previews',
          'links', 'pricing'].forEach((key) => {
          if (next[key] === undefined) next[key] = base[key];
        });
        if (legacyCats[p.cat] && base.cat) next.cat = base.cat;
        if (!next.sub) next.sub = base.sub || '';
        if (JSON.stringify(next) !== JSON.stringify(p)) {
          changed = true;
          return next;
        }
        return p;
      });
      const missing = products.filter((p) => !prev.some((x) => x.id === p.id))
        .map((p) => ({ ...p, status: 'live' }));
      if (missing.length) changed = true;
      return changed ? [...merged, ...missing] : prev;
    });

    const legacyCategoryNames = new Set(Object.keys(legacyCats));
    setCategoryList((prev) => {
      const custom = prev.filter((c) => !legacyCategoryNames.has(c.name));
      const merged = initialCategories.map((fresh) => {
        const old = prev.find((c) => c.name === fresh.name);
        return old
          ? { ...fresh, ...old, subcategories: old.subcategories?.length ? old.subcategories : fresh.subcategories }
          : fresh;
      });
      const next = [...merged, ...custom.filter((c) => !merged.some((m) => m.name === c.name))];
      return JSON.stringify(next) === JSON.stringify(prev) ? prev : next;
    });

    setProviderDetails((prev) => {
      const next = { ...initialExtras, ...prev };
      return JSON.stringify(next) === JSON.stringify(prev) ? prev : next;
    });

    setProductStats((prev) => {
      const next = { ...prev };
      let changed = false;
      Object.entries(initialProductStats).forEach(([id, stats]) => {
        if (!next[id]) { next[id] = stats; changed = true; }
      });
      return changed ? next : prev;
    });

    setReviews((prev) => {
      const missing = initialReviews.filter((r) => !prev.some((x) => x.id === r.id));
      return missing.length ? [...prev, ...missing] : prev;
    });
  }, []);

  useEffect(() => {
    if (currentAccount) syncPrefsFromAccount(currentAccount);
  }, [currentAccount?.id]);

  const currency = prefs.currency || 'USD';
  const saved = useMemo(() => new Set(savedIds), [savedIds]);
  const liveProducts = useMemo(() => catalog.filter((p) => p.status === 'live'), [catalog]);
  const detail = liveProducts.find((p) => p.id === detailId) || liveProducts[0] || {
    id: '', name: 'No live tools', cat: '', price: 0, rating: 0, reviews: 0,
    seller: '', emoji: '📦', badge: '', type: 'hardware', desc: '', highlights: []
  };
  const extra = providerDetails[detail.id] || {
    provider: detail.seller,
    compat: (detail.platforms || []).join(' · ') || 'See provider for details',
    offline: detail.offline || 'Not specified',
    site: detail.site || '',
    hq: detail.hq || '',
    since: detail.since || '',
    support: detail.support || ''
  };
  const detailProvider = useMemo(
    () => providerRecordFor(providers, extra.provider || detail.seller),
    [providers, extra.provider, detail.seller]
  );
  const detailAvailability = availabilityFor(toolAvailability, detail.id);
  const detailPassport = useMemo(
    () => passportFor(detail, {
      extra,
      verification: toolVerification[detail.id],
      updates: toolUpdates[detail.id] || [],
      provider: detailProvider,
      availability: detailAvailability
    }),
    [detail, extra, toolVerification, toolUpdates, detailProvider, detailAvailability]
  );
  const recentlyViewedProducts = useMemo(
    () => recentlyViewedIds.map((id) => liveProducts.find((p) => p.id === id)).filter(Boolean).slice(0, 8),
    [recentlyViewedIds, liveProducts]
  );
  const libraryProducts = useMemo(() => libraryIds.map((id) => catalog.find((p) => p.id === id)).filter(Boolean), [libraryIds, catalog]);
  const buyerOrders = useMemo(() => {
    if (!currentAccount) return [];
    return orders.filter((o) => o.accountId
      ? o.accountId === currentAccount.id
      : o.buyer === prefs.profile.name);
  }, [orders, currentAccount, prefs.profile.name]);
  const myReviews = useMemo(() => {
    const map = {};
    if (!currentAccount) return map;
    reviews.filter((r) => r.accountId
      ? r.accountId === currentAccount.id
      : r.author === prefs.profile.name).forEach((r) => {
      if (!map[r.productId] || r.status === 'approved') map[r.productId] = r;
    });
    return map;
  }, [reviews, currentAccount, prefs.profile.name]);
  const reviewableIds = useMemo(() => {
    const ids = new Set([...libraryIds, ...savedIds]);
    buyerOrders.forEach((o) => o.items.forEach((id) => ids.add(id)));
    return ids;
  }, [libraryIds, savedIds, buyerOrders]);

  const filtered = useMemo(
    () => sortProducts(filterProducts(liveProducts, { activeCat, searchTerm, filters }), sort),
    [liveProducts, activeCat, searchTerm, filters, sort]
  );
  const filterValues = useMemo(
    () => filterOptions(liveProducts, categoryList, activeCat),
    [liveProducts, categoryList, activeCat]
  );
  const categoryTiles = useMemo(
    () => categoryCounts(liveProducts, categoryList),
    [liveProducts, categoryList]
  );
  const featuredTools = useMemo(() => {
    const placedRecommended = (placements.recommended || [])
      .map((id) => liveProducts.find((p) => p.id === id)).filter(Boolean);
    const flagged = liveProducts.filter((p) => p.featured);
    const list = placedRecommended.length ? placedRecommended : flagged;
    return (list.length ? list : popularProducts(liveProducts, productStats, 4)).slice(0, 4);
  }, [liveProducts, placements, productStats]);
  const recentTools = useMemo(() => recentProducts(liveProducts, 4), [liveProducts]);
  const popularTools = useMemo(() => popularProducts(liveProducts, productStats, 6), [liveProducts, productStats]);

  const related = useMemo(() => {
    let list = liveProducts.filter((p) => p.id !== detail.id && p.cat === detail.cat);
    if (list.length < 3) list = liveProducts.filter((p) => p.id !== detail.id).slice(0, 3);
    return list.slice(0, 3);
  }, [liveProducts, detail]);

  const compare = useMemo(() => new Set(compareIds), [compareIds]);
  const compareTools = useMemo(
    () => compareIds.map((id) => liveProducts.find((p) => p.id === id)).filter(Boolean),
    [compareIds, liveProducts]
  );
  const alternatives = useMemo(
    () => alternativesFor(liveProducts, detail, 3),
    [liveProducts, detail]
  );
  const profileCriteria = useMemo(
    () => criteriaFromProfile(currentAccount, prefs, liveProducts),
    [currentAccount, prefs, liveProducts]
  );

  const approvedReviews = reviews.filter((r) => r.status === 'approved' && r.productId === detail.id);
  const taglineParts = String(marketConfig.tagline || '').split('. ');
  const tagline1 = taglineParts[0] + (taglineParts.length > 1 ? '.' : '');
  const tagline2 = taglineParts.length > 1 ? taglineParts.slice(1).join('. ') : '';

  function pushToast(message, type = '') {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, message, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
  }

  function notifyAccount(accountId, title, body, type = 'account') {
    if (!accountId) return;
    setNotifications((prev) => [{
      id: uid('ntf'), accountId, title, body, type,
      createdAt: new Date().toISOString(), read: false
    }, ...prev]);
  }

  function notifyOwners(title, body, type = 'system') {
    const owners = accounts.filter((a) => a.role === 'admin' && a.status === 'active');
    if (!owners.length) return;
    setNotifications((prev) => [
      ...owners.map((owner) => ({
        id: uid('ntf'), accountId: owner.id, title, body, type,
        createdAt: new Date().toISOString(), read: false
      })),
      ...prev
    ]);
  }

  function logAudit(action, target, detail = '') {
    const actor = currentAccount?.profile?.name || currentAccount?.email || 'system';
    setAuditLogs((prev) => [makeAudit(actor, action, target, detail), ...prev].slice(0, 400));
  }

  function broadcastAnnouncement(item) {
    const roleMatch = (account) => item.audience === 'all'
      || account.role === item.audience
      || (item.audience === 'provider' && account.role === 'organisation');
    const recipients = accounts.filter((a) => a.status === 'active' && roleMatch(a));
    setNotifications((prev) => [
      ...recipients.map((a) => ({
        id: uid('ntf'), accountId: a.id, title: item.title, body: item.body, type: 'announcement',
        createdAt: new Date().toISOString(), read: false
      })),
      ...prev
    ]);
    logAudit('Announcement sent', item.title, item.audience + ' · ' + recipients.length + ' recipients');
  }

  function syncPrefsFromAccount(account) {
    if (!account) return;
    setPrefs((p) => ({
      ...p,
      profile: { ...p.profile, ...(account.profile || {}) },
      currency: account.settings?.currency || p.currency,
      units: account.settings?.units || p.units,
      language: account.settings?.language || p.language || 'English',
      priceDrops: account.settings?.priceDrops ?? p.priceDrops,
      newListings: account.settings?.newListings ?? p.newListings,
      providerUpdates: account.settings?.providerUpdates ?? p.providerUpdates,
      orderEmails: account.settings?.orderEmails ?? p.orderEmails
    }));
    if (account.role === 'provider' && account.providerProfile?.orgName) {
      setSellerProfile((s) => ({
        ...s,
        name: account.providerProfile.orgName,
        contact: account.providerProfile.contact || account.email,
        reply: account.providerProfile.support || s.reply
      }));
    }
  }

  function enterAccount(account, silent = false) {
    if (!account) return;
    setSession(makeSession(account.id));
    syncPrefsFromAccount(account);
    const appRole = appRoleForAccount(account);
    const target = pendingTarget && (viewSets[appRole] || []).includes(pendingTarget)
      ? pendingTarget
      : defaultViewForRole(appRole);
    setRole(appRole);
    setView(target);
    setPendingTarget(null);
    setPendingAuth(null);
    setSheetOpen(false);
    setAlertsOpen(false);
    if (account.onboardingComplete) {
      setAuthScreen(null);
      writeHashRoute(appRole, target, detailId);
      if (!silent) pushToast('Signed in as ' + (account.profile?.name || account.email));
    } else {
      setAuthScreen('onboarding');
      writeAuthHash('onboarding');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function openAuth(screen = 'login') {
    setAuthScreen(screen);
    setSheetOpen(false);
    setAlertsOpen(false);
    writeAuthHash(screen);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function closeAuth() {
    if (currentAccount && !currentAccount.onboardingComplete) {
      logout('Signed out before finishing onboarding');
      return;
    }
    setAuthScreen(null);
    setPendingAuth(null);
    setPendingTarget(null);
    writeHashRoute(role, view, detailId);
  }

  function logout(message = 'Signed out') {
    setSession(null);
    setRole('buyer');
    setView('discover');
    setAuthScreen(null);
    setPendingAuth(null);
    setPendingTarget(null);
    setSheetOpen(false);
    setAlertsOpen(false);
    writeHashRoute('buyer', 'discover');
    pushToast('✓ ' + message);
  }

  async function login(email, password) {
    const mail = normalizeEmail(email);
    if (!isValidEmail(mail)) return { error: 'Enter a valid email address.' };
    const account = accounts.find((a) => normalizeEmail(a.email) === mail);
    if (!account) return { error: 'Email or password is incorrect.' };
    if (account.status !== 'active') return { error: 'This account is suspended. Contact the Chronicle team.' };
    if (Number(account.lockedUntil || 0) > Date.now()) return { error: 'Too many attempts. Try again in a few minutes.' };
    if (!verifyPassword(password, account.passwordHash)) {
      const attempts = Number(account.loginAttempts || 0) + 1;
      const lockedUntil = attempts >= 5 ? Date.now() + 15 * 60 * 1000 : 0;
      setAccounts((prev) => prev.map((a) => a.id === account.id
        ? { ...a, loginAttempts: lockedUntil ? 0 : attempts, lockedUntil }
        : a));
      return { error: lockedUntil ? 'Too many attempts. Try again in 15 minutes.' : 'Email or password is incorrect.' };
    }
    if (!account.emailVerified) {
      const salt = account.salt || randomHex(16);
      const { code, record } = makeCodeRecord(account.email, salt);
      setAccounts((prev) => prev.map((a) => a.id === account.id
        ? { ...a, salt, verification: record, loginAttempts: 0, lockedUntil: 0 }
        : a));
      setPendingAuth({ email: account.email, code, purpose: 'verify' });
      setAuthScreen('verify');
      writeAuthHash('verify');
      return { ok: true, verify: true, code };
    }
    const updated = {
      ...account,
      loginAttempts: 0,
      lockedUntil: 0,
      lastLoginAt: new Date().toISOString()
    };
    setAccounts((prev) => prev.map((a) => a.id === account.id ? updated : a));
    enterAccount(updated);
    trackEvent('auth.login', { role: updated.role, method: 'password' });
    return { ok: true };
  }

  async function register({ name, email, password, role, terms }) {
    const cleanName = String(name || '').trim();
    const mail = normalizeEmail(email);
    if (!cleanName) return { error: 'Enter your full name.' };
    if (!isValidEmail(mail)) return { error: 'Enter a valid email address.' };
    if (!PUBLIC_SIGNUP_ROLES.includes(role)) return { error: 'Administrator access must be provisioned by an existing owner.' };
    if (!terms) return { error: 'Accept the terms of use and privacy policy to continue.' };
    if (accounts.some((a) => normalizeEmail(a.email) === mail)) return { error: 'An account with this email already exists. Sign in instead.' };
    const problem = passwordProblem(password);
    if (problem) return { error: problem };

    const salt = randomHex(16);
    const { code, record } = makeCodeRecord(mail, salt);
    const now = new Date().toISOString();
    const defaults = defaultProfilesForRole(role, cleanName, mail);
    const account = {
      id: uid('acc'),
      email: mail,
      role,
      status: 'active',
      emailVerified: false,
      onboardingComplete: false,
      passwordHash: hashPassword(password, salt),
      salt,
      termsAcceptedAt: now,
      createdAt: now,
      passwordUpdatedAt: now,
      ...defaults,
      verification: record,
      reset: { codeHash: '', expiresAt: 0, attempts: 0 },
      loginAttempts: 0,
      lockedUntil: 0
    };
    setAccounts((prev) => [...prev, account]);
    setPendingAuth({ email: mail, code, purpose: 'verify' });
    setAuthScreen('verify');
    writeAuthHash('verify');
    notifyOwners('New ' + AUTH_ROLES[role].label.toLowerCase() + ' registration', cleanName + ' (' + mail + ') created an account.', 'account');
    return { ok: true, code };
  }

  async function verifyEmail(email, code) {
    const mail = normalizeEmail(email);
    const account = accounts.find((a) => normalizeEmail(a.email) === mail);
    if (!account) return { error: 'Account not found. Sign in again.' };
    const problem = checkCodeRecord(account.verification, account.email, account.salt, code);
    if (problem) {
      setAccounts((prev) => prev.map((a) => a.id === account.id
        ? { ...a, verification: { ...(a.verification || {}), attempts: Number(a.verification?.attempts || 0) + 1 } }
        : a));
      return { error: problem };
    }
    const updated = {
      ...account,
      emailVerified: true,
      verification: { codeHash: '', expiresAt: 0, attempts: 0 },
      lastLoginAt: new Date().toISOString()
    };
    setAccounts((prev) => prev.map((a) => a.id === account.id ? updated : a));
    notifyAccount(account.id, 'Email verified', 'Your email address is confirmed. Finish onboarding to open your desk.', 'account');
    enterAccount(updated);
    return { ok: true };
  }

  async function resendVerification() {
    const mail = normalizeEmail(pendingAuth?.email);
    const account = accounts.find((a) => normalizeEmail(a.email) === mail);
    if (!account) return { error: 'There is no pending verification. Sign in again.' };
    const salt = account.salt || randomHex(16);
    const { code, record } = makeCodeRecord(account.email, salt);
    setAccounts((prev) => prev.map((a) => a.id === account.id ? { ...a, salt, verification: record } : a));
    setPendingAuth({ email: account.email, code, purpose: 'verify' });
    return { ok: true, code };
  }

  async function requestPasswordReset(email) {
    const mail = normalizeEmail(email);
    if (!isValidEmail(mail)) return { error: 'Enter a valid email address.' };
    const account = accounts.find((a) => normalizeEmail(a.email) === mail);
    if (!account) return { ok: true, sent: true };
    const salt = account.salt || randomHex(16);
    const { code, record } = makeCodeRecord(account.email, salt, 20);
    setAccounts((prev) => prev.map((a) => a.id === account.id ? { ...a, salt, reset: record } : a));
    return { ok: true, sent: true, code };
  }

  async function resetPassword(email, code, password) {
    const mail = normalizeEmail(email);
    const account = accounts.find((a) => normalizeEmail(a.email) === mail);
    if (!account) return { error: 'That reset code is not valid.' };
    const problem = checkCodeRecord(account.reset, account.email, account.salt, code);
    if (problem) {
      setAccounts((prev) => prev.map((a) => a.id === account.id
        ? { ...a, reset: { ...(a.reset || {}), attempts: Number(a.reset?.attempts || 0) + 1 } }
        : a));
      return { error: problem };
    }
    const passwordIssue = passwordProblem(password);
    if (passwordIssue) return { error: passwordIssue };
    const salt = randomHex(16);
    const updated = {
      ...account,
      salt,
      passwordHash: hashPassword(password, salt),
      passwordUpdatedAt: new Date().toISOString(),
      reset: { codeHash: '', expiresAt: 0, attempts: 0 },
      loginAttempts: 0,
      lockedUntil: 0
    };
    setAccounts((prev) => prev.map((a) => a.id === account.id ? updated : a));
    if (session?.accountId === account.id) setSession(null);
    notifyAccount(account.id, 'Password changed', 'Your password was reset from the account recovery screen.', 'security');
    setAuthScreen('login');
    writeAuthHash('login');
    setPendingAuth(null);
    return { ok: true };
  }

  async function changePassword(currentPassword, newPassword) {
    if (!currentAccount) return { error: 'Sign in again to change your password.' };
    if (!verifyPassword(currentPassword, currentAccount.passwordHash)) return { error: 'Your current password is not correct.' };
    const issue = passwordProblem(newPassword);
    if (issue) return { error: issue };
    const salt = randomHex(16);
    const updated = {
      ...currentAccount,
      salt,
      passwordHash: hashPassword(newPassword, salt),
      passwordUpdatedAt: new Date().toISOString()
    };
    setAccounts((prev) => prev.map((a) => a.id === currentAccount.id ? updated : a));
    setSession((s) => s ? { ...s, token: randomHex(32), lastActiveAt: Date.now() } : s);
    notifyAccount(currentAccount.id, 'Password changed', 'Your account password was updated from Account settings.', 'security');
    pushToast('✓ Password updated');
    return { ok: true };
  }

  async function completeOnboarding(data) {
    if (!currentAccount) return { error: 'Your session ended. Sign in again.' };
    const account = currentAccount;
    const providerProfile = { ...account.providerProfile, ...data.providerProfile, categories: data.interests || data.providerProfile?.categories || [] };
    const organisationProfile = { ...account.organisationProfile, ...data.organisationProfile, interests: data.interests || data.organisationProfile?.interests || [] };
    const farmerProfile = { ...account.farmerProfile, ...data.farmerProfile, interests: data.interests || data.farmerProfile?.interests || [] };
    if (account.role === 'provider' && !String(providerProfile.orgName || '').trim()) return { error: 'Add the organisation name buyers will see.' };
    if (account.role === 'organisation' && !String(organisationProfile.orgName || '').trim()) return { error: 'Add your organisation name.' };
    if (account.role === 'farmer' && !String(farmerProfile.farmingType || '').trim()) return { error: 'Choose your farming type.' };

    const profile = {
      ...account.profile,
      ...data.profile,
      name: account.profile?.name || data.profile?.name || 'New member',
      email: account.profile?.email || account.email,
      farm: data.profile?.farm || providerProfile.orgName || organisationProfile.orgName || account.profile?.farm || '',
      location: data.farmerProfile?.location || organisationProfile.location || account.profile?.location || ''
    };
    const updated = {
      ...account,
      profile,
      farmerProfile,
      providerProfile,
      organisationProfile,
      settings: { ...account.settings, ...data.settings, interests: data.interests || [] },
      onboardingComplete: true,
      onboardedAt: new Date().toISOString()
    };
    setAccounts((prev) => prev.map((a) => a.id === account.id ? updated : a));
    notifyAccount(account.id, 'Onboarding complete', 'Your ' + AUTH_ROLES[account.role].label.toLowerCase() + ' profile is ready. The marketplace is open.', 'account');
    enterAccount(updated, true);
    return { ok: true };
  }

  function setAccountRole(id, nextRole) {
    if (!currentAccount || currentAccount.role !== 'admin') { pushToast('Only an owner can change account roles', 'warn'); return { error: 'Not allowed' }; }
    if (id === currentAccount.id) { pushToast('You cannot change your own role here', 'warn'); return { error: 'Not allowed' }; }
    if (nextRole === 'admin') { pushToast('Provision administrators from the staff form, not role changes', 'warn'); return { error: 'Not allowed' }; }
    const target = accounts.find((a) => a.id === id);
    if (!target || !AUTH_ROLES[nextRole]) { pushToast('Role not found', 'warn'); return { error: 'Not found' }; }
    if (target.role === 'admin' && accounts.filter((a) => a.role === 'admin' && a.status === 'active').length <= 1) {
      pushToast('Keep at least one active administrator', 'warn');
      return { error: 'Last owner' };
    }
    setAccounts((prev) => prev.map((a) => a.id === id
      ? { ...a, role: nextRole, onboardingComplete: a.role === nextRole ? a.onboardingComplete : false }
      : a));
    notifyAccount(id, 'Account role updated', 'Your access changed to ' + AUTH_ROLES[nextRole].label + '. Sign in again to complete the correct onboarding.', 'account');
    logAudit('Role changed', target.profile?.name || target.email, target.role + ' → ' + nextRole);
    pushToast('✓ ' + (target.profile?.name || target.email) + ' is now a ' + AUTH_ROLES[nextRole].label.toLowerCase());
    return { ok: true };
  }

  function verifyAccountEmail(id) {
    if (!currentAccount || currentAccount.role !== 'admin') return { error: 'Not allowed' };
    const target = accounts.find((a) => a.id === id);
    if (!target) return { error: 'Account not found' };
    setAccounts((prev) => prev.map((a) => a.id === id
      ? { ...a, emailVerified: true, verification: { codeHash: '', expiresAt: 0, attempts: 0 } }
      : a));
    notifyAccount(id, 'Email verified by an owner', 'Your email address has been confirmed manually.', 'account');
    logAudit('Email verified', target.profile?.name || target.email, 'Manual owner verification');
    pushToast('✓ Email verified for ' + (target.profile?.name || target.email));
    return { ok: true };
  }

  function toggleAccountStatus(id) {
    if (!currentAccount || currentAccount.role !== 'admin') return { error: 'Not allowed' };
    if (id === currentAccount.id) { pushToast('You cannot suspend your own account', 'warn'); return { error: 'Not allowed' }; }
    const target = accounts.find((a) => a.id === id);
    if (!target) return { error: 'Account not found' };
    const next = target.status === 'active' ? 'suspended' : 'active';
    setAccounts((prev) => prev.map((a) => a.id === id ? { ...a, status: next } : a));
    if (next === 'active') notifyAccount(id, 'Account reactivated', 'An owner restored your access to the marketplace.', 'account');
    logAudit(next === 'active' ? 'Account reactivated' : 'Account suspended', target.profile?.name || target.email, 'Status: ' + next);
    pushToast(next === 'active' ? '✓ Account reactivated' : 'Account suspended');
    return { ok: true };
  }

  async function provisionOwner({ name, email, password }) {
    if (!currentAccount || currentAccount.role !== 'admin') return { error: 'Only an owner can provision administrators.' };
    const cleanName = String(name || '').trim();
    const mail = normalizeEmail(email);
    if (!cleanName) return { error: 'Enter the administrator’s name.' };
    if (!isValidEmail(mail)) return { error: 'Enter a valid staff email address.' };
    if (accounts.some((a) => normalizeEmail(a.email) === mail)) return { error: 'An account with this email already exists.' };
    const issue = passwordProblem(password);
    if (issue) return { error: issue };
    const salt = randomHex(16);
    const now = new Date().toISOString();
    const defaults = defaultProfilesForRole('admin', cleanName, mail);
    const account = {
      id: uid('acc'),
      email: mail,
      role: 'admin',
      status: 'active',
      emailVerified: true,
      onboardingComplete: true,
      passwordHash: hashPassword(password, salt),
      salt,
      termsAcceptedAt: now,
      createdAt: now,
      passwordUpdatedAt: now,
      provisionedBy: currentAccount.id,
      ...defaults,
      verification: { codeHash: '', expiresAt: 0, attempts: 0 },
      reset: { codeHash: '', expiresAt: 0, attempts: 0 },
      loginAttempts: 0,
      lockedUntil: 0
    };
    setAccounts((prev) => [...prev, account]);
    notifyAccount(currentAccount.id, 'Administrator provisioned', cleanName + ' now has owner access.', 'system');
    notifyAccount(account.id, 'Administrator access', 'Your staff account was provisioned by ' + (currentAccount.profile?.name || 'an owner') + '. Change the temporary password in Account settings.', 'security');
    logAudit('Administrator provisioned', cleanName, mail);
    return { ok: true };
  }

  function markNotificationRead(id) {
    if (!currentAccount) return;
    setNotifications((prev) => prev.map((n) => n.id === id && (n.accountId === currentAccount.id || n.accountId === 'broadcast')
      ? { ...n, read: true }
      : n));
  }

  function markAllNotificationsRead() {
    if (!currentAccount) return;
    setNotifications((prev) => prev.map((n) => (n.accountId === currentAccount.id || n.accountId === 'broadcast')
      ? { ...n, read: true }
      : n));
  }

  function updateProfileField(key, value) {
    setPrefs((p) => ({ ...p, profile: { ...p.profile, [key]: value } }));
    if (!currentAccount) return;
    setAccounts((prev) => prev.map((a) => a.id === currentAccount.id
      ? { ...a, profile: { ...a.profile, [key]: value } }
      : a));
  }

  function updatePreference(key, value) {
    setPrefs((p) => ({ ...p, [key]: value }));
    if (!currentAccount) return;
    setAccounts((prev) => prev.map((a) => a.id === currentAccount.id
      ? { ...a, settings: { ...a.settings, [key]: value } }
      : a));
  }

  function updateRoleProfile(section, key, value) {
    if (!currentAccount) return;
    setAccounts((prev) => prev.map((a) => a.id === currentAccount.id
      ? { ...a, [section]: { ...a[section], [key]: value } }
      : a));
  }

  function ensureAccount(message) {
    if (!currentAccount) {
      setPendingTarget(view);
      pushToast(message || 'Sign in to continue', 'warn');
      openAuth('login');
      return false;
    }
    if (!currentAccount.emailVerified) {
      openAuth('verify');
      return false;
    }
    if (!currentAccount.onboardingComplete) {
      openAuth('onboarding');
      return false;
    }
    return true;
  }

  function bumpStat(id, key, amount = 1) {
    if (!id) return;
    setProductStats((s) => {
      const current = s[id] || { views: 0, saves: 0, carts: 0, orders: 0 };
      return { ...s, [id]: { ...current, [key]: (current[key] || 0) + amount } };
    });
  }

  function trackEvent(name, props = {}) {
    setAnalyticsEvents((previous) => [{
      id: 'evt-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6),
      name,
      at: new Date().toISOString(),
      role,
      props
    }, ...previous].slice(0, 500));
  }

  function queueNotification(templateId, to, vars = {}) {
    const item = makeOutboxItem(templateId, to, vars);
    setNotificationOutbox((previous) => [item, ...previous].slice(0, 100));
    return item;
  }

  function go(name, nextRole = role, detailOverride = null) {
    const gatedViews = new Set(['saved', 'library', 'orders', 'account', 'settings', 'fields', 'devices', 'analytics']);
    if (guest && (gatedViews.has(name) || name === 'sell')) {
      setPendingTarget(name);
      pushToast(name === 'sell' ? 'Create an account to list a tool' : 'Sign in to open ' + name, 'warn');
      openAuth(name === 'sell' ? 'signup' : 'login');
      return;
    }
    if (name === 'sell' && currentAccount && !canUseAppRole(currentAccount, 'seller')) {
      pushToast('Listing tools needs a provider account. Ask an owner to review your access.', 'warn');
      return;
    }
    if (detailOverride) setDetailId(detailOverride);
    setView(name);
    setCartOpen(false);
    setSheetOpen(false);
    setAlertsOpen(false);
    writeHashRoute(nextRole, name, detailOverride || detailId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function switchRole(next) {
    if (!currentAccount) {
      pushToast('Sign in to open a seller or owner desk', 'warn');
      openAuth('login');
      return;
    }
    if (!allowedRoles.includes(next)) {
      pushToast('Your ' + authRoleLabel(currentAccount.role) + ' account cannot open the ' + roleLabels[next] + ' desk', 'warn');
      return;
    }
    setRole(next);
    go(defaultViewForRole(next), next);
    pushToast('Viewing ' + roleLabels[next] + ' view');
  }

  function placed(key, limit) {
    const mapped = (placements[key] || []).map((id) => liveProducts.find((p) => p.id === id)).filter(Boolean);
    return (mapped.length ? mapped : liveProducts).slice(0, limit);
  }

  function openProduct(id) {
    setThumb(0);
    bumpStat(id, 'views');
    trackEvent('tool.viewed', { toolId: id, source: view || 'browse' });
    trackReferral(id, view || 'browse', 'view');
    setRecentlyViewedIds((prev) => [id, ...prev.filter((x) => x !== id)].slice(0, 8));
    go('product', role, id);
  }

  function toggleCompare(id) {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 4) {
        pushToast('Compare up to four tools at a time', 'warn');
        return prev;
      }
      return [...prev, id];
    });
  }

  function openCompare() {
    if (compareIds.length < 2) {
      pushToast('Add at least two tools to compare', 'warn');
      return;
    }
    setCompareOpen(true);
  }

  function clearCompare() {
    setCompareIds([]);
    setCompareOpen(false);
  }

  function openFinder(query = '') {
    setFinderPreset({ query: String(query || ''), ts: Date.now() });
    go('finder');
  }

  function openProblem(query = '', topic = 'all') {
    setProblemRequest({ query: String(query || ''), topic, ts: Date.now() });
    go('problem');
  }

  function quickFilter(next = {}) {
    setActiveCat('All');
    setSearchTerm('');
    setFilters({ ...emptyFilters, ...next });
    setSort('popular');
    go('tools');
  }

  /* Review buttons on Saved, My tools and My orders open this dialog, so the
     buyer can rate and write without being dropped at the top of a detail page. */
  function openReview(id) {
    if (!ensureAccount('Sign in to review tools you have used')) return;
    const product = liveProducts.find((p) => p.id === id);
    if (!product) return;
    setReviewId(id);
    setSheetOpen(false);
  }

  function addToCart(p) {
    if (!ensureAccount('Sign in to add tools to your cart')) return;
    const status = availabilityFor(toolAvailability, p.id);
    if (status !== 'Active') {
      pushToast(p.name + ' is ' + status.toLowerCase() + ' and cannot be bought right now', 'warn');
      return;
    }
    setCart((c) => [...c, p]);
    bumpStat(p.id, 'carts');
    trackEvent('tool.cart_added', { toolId: p.id });
    pushToast('✓ ' + p.name + (p.type === 'software' ? ' trial started' : ' added to cart'));
  }

  function toggleSave(id) {
    if (!ensureAccount('Sign in to save tools to your wishlist')) return;
    const wasSaved = saved.has(id);
    setSavedIds((ids) => wasSaved ? ids.filter((x) => x !== id) : [...ids, id]);
    if (!wasSaved) bumpStat(id, 'saves');
    trackEvent(wasSaved ? 'tool.unsaved' : 'tool.saved', { toolId: id });
    pushToast(wasSaved ? 'Removed from wishlist' : '♥ Saved to wishlist');
  }

  function reportTool(productId, { reason, details }) {
    if (!ensureAccount('Sign in to report a tool')) return false;
    const product = liveProducts.find((p) => p.id === productId);
    if (!product) return false;
    if (toolReports.some((r) => r.productId === productId && r.status === 'open' && r.accountId === currentAccount?.id)) {
      pushToast('You already have an open report for this tool', 'warn');
      return false;
    }
    const report = {
      id: uid('toolrep'), productId,
      reporter: prefs.profile.name || 'Buyer',
      accountId: currentAccount?.id || '',
      reason, details,
      status: 'open', date: new Date().toISOString().slice(0, 10)
    };
    setToolReports((prev) => [report, ...prev]);
    notifyOwners('Tool report received', (prefs.profile.name || 'A buyer') + ' reported ' + product.name + ': ' + reason + '.', 'report');
    notifyAccount(currentAccount?.id, 'Report received', 'Your report for ' + product.name + ' is in the owner moderation queue.', 'report');
    pushToast('✓ Report sent to the owner console');
    return true;
  }

  function reportReview(reviewId, { reason, details }) {
    if (!ensureAccount('Sign in to report a review')) return false;
    const review = reviews.find((r) => r.id === reviewId);
    if (!review) return false;
    if (reviewReports.some((r) => r.reviewId === reviewId && r.status === 'open' && r.accountId === currentAccount?.id)) {
      pushToast('You already reported this review', 'warn');
      return false;
    }
    const product = liveProducts.find((p) => p.id === review.productId);
    setReviewReports((prev) => [{
      id: uid('revrep'), reviewId, productId: review.productId,
      reporter: prefs.profile.name || 'Buyer',
      accountId: currentAccount?.id || '',
      reason, details,
      status: 'open', date: new Date().toISOString().slice(0, 10)
    }, ...prev]);
    notifyOwners('Review reported', (prefs.profile.name || 'A buyer') + ' reported a review of ' + (product?.name || review.productId) + ': ' + reason + '.', 'review');
    notifyAccount(currentAccount?.id, 'Review report received', 'A moderator will check the reported review.', 'review');
    pushToast('✓ Review reported for moderation');
    return true;
  }

  function chooseCategory(name) {
    setActiveCat(name);
    setSearchTerm('');
    setFilters({ ...emptyFilters });
    setSort('popular');
    go('tools');
  }

  function chooseSubcategory(cat, sub) {
    setActiveCat(cat);
    setSearchTerm('');
    setFilters({ ...emptyFilters, sub });
    setSort('popular');
    go('tools');
  }

  function clearMarketplaceFilters() {
    setActiveCat('All');
    setSearchTerm('');
    setFilters({ ...emptyFilters });
    setSort('popular');
  }

  function trackReferral(productId, source, kind='external') {
    if (!productId) return;
    setReferrals((prev) => [makeReferral(productId, source, kind), ...prev].slice(0, 400));
  }

  function prepareOfflinePack() {
    const pack = {
      createdAt: new Date().toISOString(),
      tools: liveProducts.length,
      saved: savedIds.length,
      library: libraryIds.length,
      savedIds: [...savedIds],
      libraryIds: [...libraryIds],
      toolIds: liveProducts.map((p) => p.id)
    };
    setOfflinePack(pack);
    pushToast('✓ Offline pack saved on this device');
  }

  function launchSearch(term, source='search') {
    const clean = String(term || '').trim();
    if (!clean) {
      go('tools');
      return;
    }
    /* A sentence belongs on the problem desk, where the matcher understands
       crops, symptoms and constraints. One or two words stay in the directory. */
    const words = clean.split(/\s+/).filter(Boolean);
    const namedTool = liveProducts.some((p) => p.name.toLowerCase().includes(clean.toLowerCase()));
    const hasQuestion = /\?|\b(which|what|how|where|need|looking|help|i want|ngifuna|ndifuna|ke batla|ke hloka)\b/i.test(clean);
    if (!namedTool && (words.length >= 3 || hasQuestion)) {
      openProblem(clean);
      trackEvent('search.performed', { words: words.length, route: 'problem', source });
      pushToast((t(prefs.language,'assistant')) + ': reading “' + clean + '”');
      return;
    }
    setActiveCat('All');
    setSearchTerm(clean.toLowerCase());
    setFilters({ ...emptyFilters });
    setSort('popular');
    go('tools');
    trackEvent('search.performed', { words: words.length, route: 'tools', source });
    if (source === 'assistant') setAssistantLog((prev) => [{ q: clean, at: new Date().toISOString() }, ...prev].slice(0, 50));
    pushToast('Search results for “' + clean + '”');
  }

  function submitSearch(e) {
    if (e.key !== 'Enter' || !query.trim()) return;
    const term = query.trim();
    if (role === 'admin') {
      setSearchTerm(term.toLowerCase());
      go('admin-catalog');
      pushToast('Search results for “' + term + '”');
    } else if (role === 'seller') {
      setSearchTerm(term.toLowerCase());
      go('seller-listings');
      pushToast('Search results for “' + term + '”');
    } else {
      launchSearch(term);
    }
    setQuery('');
  }

  function openEditor(product) {
    setEditing({ product, extra: product ? (providerDetails[product.id] || {}) : {} });
  }

  function saveProduct(product, detailExtra) {
    if (!product || !product.id) return;
    setCatalog((prev) => prev.some((p) => p.id === product.id)
      ? prev.map((p) => p.id === product.id ? { ...p, ...product } : p)
      : [...prev, { ...product }]);
    setProviderDetails((prev) => ({
      ...prev,
      [product.id]: { provider: product.seller, compat: '', offline: '', site: '', ...(prev[product.id] || {}), ...detailExtra }
    }));
    setEditing(null);
    pushToast('✓ ' + product.name + ' saved' + (product.status === 'pending' ? ' for review' : ''));
  }

  function submitListing(draft) {
    const id = slugifyLocal(draft.name) + '-' + Date.now().toString().slice(-4);
    const price = Number(draft.price) || 0;
    const category = categoryList.find((c) => c.name === draft.cat);
    saveProduct({
      id, name: draft.name, cat: draft.cat, price,
      sub: category?.subcategories?.[0] || 'New listings',
      pricingModel: price > 0 ? (draft.type === 'software' ? 'Subscription' : 'Paid') : 'Free',
      crops: [], regions: ['Global'], languages: ['English'],
      platforms: draft.compat ? [draft.compat] : ['Web'],
      problems: [], offline: draft.offline || 'Not specified',
      addedAt: new Date().toISOString().slice(0, 10), featured: false,
      site: draft.site || '', hq: '', since: '', support: sellerProfile.contact || '',
      previews: ['dashboard', 'report', 'table'],
      rating: 0, reviews: 0, seller: sellerProfile.name, emoji: draft.emoji || '📦',
      badge: 'New', type: draft.type || 'hardware', desc: draft.desc || '',
      highlights: String(draft.desc || '').split('\n').map((x) => x.trim()).filter(Boolean).slice(0, 4),
      status: marketConfig.autoApprove ? 'live' : 'pending'
    }, { provider: sellerProfile.name, compat: draft.compat || '', offline: draft.offline || '', site: draft.site || '' });
  }

  function saveSubmissionDraft(draft, opts = {}) {
    const now = new Date().toISOString();
    const id = draft.id || 'sub-' + Date.now().toString(36);
    const record = { ...draft, id, accountId: currentAccount?.id || draft.accountId || '', provider: sellerProfile.name, updatedAt: now, createdAt: draft.createdAt || now, status: draft.status === 'submitted' ? 'draft' : (draft.status || 'draft') };
    setProviderSubmissions((prev) => prev.some((s) => s.id === id) ? prev.map((s) => s.id === id ? record : s) : [record, ...prev]);
    if (!opts.silent) pushToast('✓ Draft saved');
    return record;
  }

  function submitProviderDraft(draft) {
    if (!ensureAccount('Sign in with a provider account to submit a tool')) return;
    if (!canUseAppRole(currentAccount, 'seller')) { pushToast('Provider access is required', 'warn'); return; }
    if (!draft.name.trim()) { pushToast('Tool name is required', 'warn'); return; }
    const now = new Date().toISOString();
    const existing = catalog.find((p) => p.id === draft.productId);
    const product = submissionToProduct({ ...draft, provider: sellerProfile.name }, existing || {}, marketConfig.autoApprove);
    const extra = submissionToExtra({ ...draft, provider: sellerProfile.name }, providerDetails[product.id] || {});
    saveProduct(product, extra);
    const id = draft.id || 'sub-' + Date.now().toString(36);
    const record = {
      ...draft, id, productId: product.id, accountId: currentAccount?.id || '', provider: sellerProfile.name,
      status: marketConfig.autoApprove ? 'approved' : 'submitted', submittedAt: now, updatedAt: now,
      createdAt: draft.createdAt || now, adminNote: marketConfig.autoApprove ? 'Auto-approved by marketplace settings.' : ''
    };
    setProviderSubmissions((prev) => prev.some((s) => s.id === id) ? prev.map((s) => s.id === id ? record : s) : [record, ...prev]);
    if (draft.changelog || draft.version) {
      setProviderVersions((prev) => [{ id: 'ver-' + Date.now().toString(36), productId: product.id, version: draft.version || '1.0.0', date: now.slice(0, 10), notes: draft.changelog || 'Submission update.', status: 'live' }, ...prev]);
      setToolUpdates((prev) => ({ ...prev, [product.id]: [{ version: draft.version || '1.0.0', date: now.slice(0, 10), title: draft.changelog ? 'Provider update' : 'Version update', notes: (draft.changelog || 'Listing updated.').split(/\n/).map((x)=>x.trim()).filter(Boolean) }, ...(prev[product.id] || [])] }));
    }
    notifyOwners('Listing submitted for review', sellerProfile.name + ' submitted “' + product.name + '”.', 'review');
    pushToast(marketConfig.autoApprove ? '✓ Tool published' : '✓ Submitted for review');
    go('seller-submissions');
  }

  function submitSellForm(e) {
    e.preventDefault();
    if (!ensureAccount('Sign in with a provider account to list tools')) return;
    if (!canUseAppRole(currentAccount, 'seller')) {
      pushToast('Provider access is required to publish a listing', 'warn');
      return;
    }
    if (!sellDraft.name.trim()) return;
    submitListing({ ...sellDraft, type: 'hardware' });
    setSellDraft({ name: '', cat: categoryList[0]?.name || 'All', price: '', desc: '' });
  }

  function submitReview(productId, rating, text) {
    if (!ensureAccount('Sign in to review tools you have used')) return false;
    if (!reviewableIds.has(productId)) {
      pushToast('Save or buy this tool before reviewing it', 'warn');
      return false;
    }
    if (myReviews[productId]) {
      pushToast('You have already reviewed this tool', 'warn');
      return false;
    }
    const clean = String(text || '').trim();
    if (!clean) {
      pushToast('Write a short review first', 'warn');
      return false;
    }
    setReviews((prev) => [{
      id: 'rev-' + Date.now().toString(36),
      productId,
      accountId: currentAccount?.id || '',
      author: prefs.profile.name || 'Buyer',
      rating: Number(rating) || 5,
      text: clean,
      status: 'pending',
      date: new Date().toISOString().slice(0, 10)
    }, ...prev]);
    trackEvent('review.submitted', { toolId: productId, rating: Number(rating) || 5 });
    notifyOwners('Review awaiting moderation', (prefs.profile.name || 'A buyer') + ' submitted a review for ' + (liveProducts.find((p) => p.id === productId)?.name || productId) + '.', 'review');
    notifyAccount(currentAccount?.id, 'Review submitted', 'Your review is waiting for owner approval.', 'review');
    pushToast('✓ Review submitted for owner approval');
    return true;
  }

  function checkout() {
    if (!ensureAccount('Sign in to check out and keep your tools')) return;
    if (!cart.length) { pushToast('Your cart is empty', 'warn'); return; }
    const buyable = cart.filter((p) => availabilityFor(toolAvailability, p.id) === 'Active');
    const paused = cart.filter((p) => availabilityFor(toolAvailability, p.id) !== 'Active');
    if (!buyable.length) {
      pushToast('Every tool in your cart is currently unavailable. The passport and update history remain visible.', 'warn');
      return;
    }
    if (paused.length) {
      pushToast('Unavailable tools were left out of this order and remain in your cart', 'warn');
    }
    const order = {
      id: 'CH-' + Date.now().toString().slice(-4),
      accountId: currentAccount?.id || '',
      buyer: prefs.profile.name || 'Buyer',
      items: buyable.map((p) => p.id),
      total: buyable.reduce((sum, p) => sum + p.price, 0),
      status: 'Paid', date: new Date().toISOString().slice(0, 10), payout: 'Pending'
    };
    setOrders((prev) => [order, ...prev]);
    setLibraryIds((prev) => [...new Set([...prev, ...buyable.map((p) => p.id)])]);
    setProductStats((prev) => {
      const next = { ...prev };
      buyable.forEach((p) => {
        const current = next[p.id] || { views: 0, saves: 0, carts: 0, orders: 0 };
        next[p.id] = { ...current, orders: (current.orders || 0) + 1 };
      });
      return next;
    });
    setCart(paused);
    trackEvent('order.placed', { orderId: order.id, items: order.items.length, total: order.total });
    queueNotification('order_receipt', currentAccount?.email || prefs.profile.email, {
      orderId: order.id, name: prefs.profile.name || 'Farmer', items: order.items.length, total: order.total
    });
    notifyAccount(currentAccount?.id, 'Order placed', order.id + ' · ' + order.items.length + ' tool(s) added to your library.', 'order');
    notifyOwners('New marketplace order', order.id + ' · ' + (prefs.profile.name || 'Buyer') + ' checked out.', 'order');
    pushToast('✓ Order placed! ' + order.items.length + ' tool(s) added to your library');
    go('library');
  }

  function resetDemo() {
    try {
      Object.keys(localStorage).filter((k) => k.startsWith('chronicle-') && k !== 'chronicle-edition').forEach((k) => localStorage.removeItem(k));
    } catch { /* storage disabled */ }
    window.location.reload();
  }

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'night') root.setAttribute('data-theme', 'night');
    else root.removeAttribute('data-theme');
    try { localStorage.setItem('chronicle-edition', theme); } catch { /* storage disabled */ }
  }, [theme]);

  useLayoutEffect(() => {
    function applyHash() {
      const route = readHashRoute();
      if (!route) return;
      if (route.auth) {
        if (route.auth === 'onboarding' && !currentAccount) {
          setAuthScreen('login');
          writeAuthHash('login');
          return;
        }
        setAuthScreen(route.auth);
        return;
      }
      setAuthScreen(null);
      if (!currentAccount && (route.role !== 'buyer' || guestGatedViews.includes(route.view))) {
        setPendingTarget(guestGatedViews.includes(route.view) ? route.view : null);
        setAuthScreen('login');
        writeAuthHash('login');
        return;
      }
      const nextRole = allowedRoles.includes(route.role)
        ? route.role
        : (currentAccount ? appRoleForAccount(currentAccount) : 'buyer');
      setRole(nextRole);
      const allowed = viewSets[nextRole] || viewSets.buyer;
      setView(allowed.includes(route.view) ? route.view : defaultViewForRole(nextRole));
      if (route.detailId) setDetailId(route.detailId);
    }

    applyHash();
    // Some single-file / jsdom environments expose the initial #hash slightly
    // after mount. Re-apply once so a copied deep link always opens its page.
    const retry = setTimeout(applyHash, 40);
    window.addEventListener('hashchange', applyHash);
    window.addEventListener('popstate', applyHash);
    return () => {
      clearTimeout(retry);
      window.removeEventListener('hashchange', applyHash);
      window.removeEventListener('popstate', applyHash);
    };
  }, [currentAccount, allowedRoles]);

  useEffect(() => {
    if (guest && role !== 'buyer') {
      setRole('buyer');
      setView('discover');
    }
  }, [guest, role, setRole]);

  useEffect(() => {
    const allowed = viewSets[role] || viewSets.buyer;
    if (!allowed.includes(view)) setView(allowed[0]);
  }, [role, view]);

  useEffect(() => {
    const timer = setInterval(() => {
      setLive((prev) => {
        const moisture = Math.min(58, Math.max(28, prev.moisture + (Math.random() * 4 - 2)));
        const temp = Math.min(26, Math.max(18, prev.temp + (Math.random() * 1.2 - 0.6)));
        const signal = Math.round(Math.min(-55, Math.max(-80, prev.signal + (Math.random() * 4 - 2))));
        setSensors((s) => ({
          ...s,
          f1: { ...s.f1, moisture: moisture + 3, temp, signal },
          f2: { ...s.f2, moisture: 47 + (Math.random() * 3 - 1.5), temp: 22 + (Math.random() * 1.2 - 0.6), signal: Math.round(signal - 4) },
          f3: { ...s.f3, moisture: moisture - 6, temp: temp + 2.4, signal: Math.round(signal - 12) }
        }));
        return { moisture, temp, signal, reading3: Math.floor(Math.random() * 6 + 1) + ' min ago' };
      });
    }, 3000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (role !== 'buyer') return;
    const timer = setTimeout(() => pushToast('🔥 RootSense Pro is trending this week', 'warn'), 1800);
    return () => clearTimeout(timer);
  }, [role]);

  const cardProps = { saved, currency, onOpen: openProduct, onAdd: addToCart, onSave: toggleSave, compare, onCompare: toggleCompare, availability: toolAvailability, sponsored: sponsorships };
  const currentSensor = sensors[activeField];
  const chartValues = chartData[range].values.map((v, i) => i === chartData[range].values.length - 1 ? Math.round(live.moisture) : v);
  const roleTabs = role === 'admin' ? adminTabs : role === 'seller' ? sellerTabs : buyerTabs;
  const settingsProps = {
    prefs, setPrefs, theme, setTheme, categoryList, onGo: go, onSwitchRole: switchRole,
    onReset: resetDemo, savedCount: savedIds.length, libraryCount: libraryIds.length,
    orderCount: orders.length, sellerProfile, setSellerProfile, pushToast,
    account: currentAccount, onUpdateProfile: updateProfileField,
    onUpdatePreference: updatePreference, onChangePassword: changePassword,
    onUpdateRoleProfile: updateRoleProfile, onLogout: logout
  };
  const accountProps = {
    profile: prefs.profile,
    setProfile: updateProfileField,
    onGo: go,
    onSwitchRole: switchRole,
    pushToast,
    account: currentAccount,
    onChangePassword: changePassword,
    updateRoleProfile,
    onLogout: logout,
    onOpenAuth: openAuth
  };
  const authProps = {
    screen: authScreen,
    onScreen: (screen) => { setAuthScreen(screen); writeAuthHash(screen); },
    onClose: closeAuth,
    marketConfig,
    categoryList,
    pendingAuth,
    currentAccount,
    onLogin: login,
    onRegister: register,
    onVerify: verifyEmail,
    onResend: resendVerification,
    onForgot: requestPasswordReset,
    onReset: resetPassword,
    onCompleteOnboarding: completeOnboarding,
    onLogout: () => logout('Signed out'),
    pushToast
  };

  return (
    <>
      <a className="skip-link" href="#main-content">Skip to main content</a>
      <AppBar
        role={role} query={query} setQuery={setQuery} submitSearch={submitSearch}
        savedCount={savedIds.length} cartCount={cart.length}
        onCart={() => setCartOpen(true)} onMenu={() => setSheetOpen(true)} onGo={go}
        profile={prefs.profile} guest={guest} onSignIn={() => openAuth('login')} lang={prefs.language || 'en'}
      />

      <BottomNav tabs={roleTabs} view={view} role={role} detailId={detailId} onGo={go} language={prefs.language || 'en'} />

      <MoreSheet
        role={role} detailId={detailId} open={sheetOpen} setOpen={setSheetOpen}
        prefs={prefs} theme={theme} setTheme={setTheme} pushToast={pushToast}
        notifications={accountNotifications} unreadCount={unreadCount}
        markAllNotificationsRead={markAllNotificationsRead}
        markNotificationRead={markNotificationRead}
        alertsOpen={alertsOpen} setAlertsOpen={setAlertsOpen}
        switchRole={switchRole} go={go}
        currentAccount={currentAccount} onSignIn={() => openAuth('login')}
        onLogout={() => logout('Signed out')} allowedRoles={allowedRoles}
        language={prefs.language || 'en'} onLanguage={(code) => setPrefs((p) => ({ ...p, language: code }))}
      />

      <main className="content" id="main-content" tabIndex={-1}>
        {role === 'buyer' && (
          <>
            <HomePage
              active={view === 'discover'} tagline1={tagline1} tagline2={tagline2}
              marketConfig={marketConfig} go={go} liveProducts={liveProducts}
              placed={placed} cardProps={cardProps} categoryList={categoryList}
              categoryTiles={categoryTiles} featuredTools={featuredTools}
              recentTools={recentTools} popularTools={popularTools}
              onSearch={launchSearch}
              onProblem={openProblem}
              onAssistant={() => go('assistant')}
              chooseCategory={chooseCategory} currency={currency} openProduct={openProduct}
              guest={guest} onSignIn={() => openAuth('login')} onSignUp={() => openAuth('signup')}
              recentlyViewed={recentlyViewedProducts}
            />
            <ToolsPage
              active={view === 'tools'} categoryTiles={categoryTiles} categoryList={categoryList}
              activeCat={activeCat} setActiveCat={setActiveCat}
              filters={filters} setFilters={setFilters}
              filterValues={filterValues} clearFilters={clearMarketplaceFilters}
              searchTerm={searchTerm} sort={sort} setSort={setSort}
              filtered={filtered} cardProps={cardProps}
            />
            <CategoriesPage active={view === 'categories'} categoryList={categoryTiles}
              chooseCategory={chooseCategory} chooseSubcategory={chooseSubcategory} />
            <ProblemPage
              active={view === 'problem'} liveProducts={liveProducts} cardProps={cardProps}
              productStats={productStats} initialQuery={problemRequest} onOpenFinder={openFinder}
            />
            <FinderPage
              active={view === 'finder'} liveProducts={liveProducts} cardProps={cardProps}
              productStats={productStats} preset={finderPreset}
              profileCriteria={currentAccount ? profileCriteria : null}
              accountName={currentAccount?.profile?.name || ''}
            />
            <RecommendPage
              active={view === 'recommend'} liveProducts={liveProducts} cardProps={cardProps}
              productStats={productStats} account={currentAccount} prefs={prefs}
              profileCriteria={profileCriteria} onOpenFinder={openFinder}
              onSignIn={() => openAuth('login')} onQuickFilter={quickFilter}
              recentlyViewed={recentlyViewedProducts} savedIds={savedIds}
              libraryIds={libraryIds} referrals={referrals}
            />
            <AssistantPage
              active={view === 'assistant'} liveProducts={liveProducts} cardProps={cardProps}
              productStats={productStats} prefs={prefs} setPrefs={setPrefs}
              pushToast={pushToast} onOpenFinder={(q) => openFinder(q)}
              assistantLog={assistantLog} setAssistantLog={setAssistantLog}
              trackReferral={trackReferral} onEvent={trackEvent}
            />
            <OfflinePage
              active={view === 'offline'} prefs={prefs} savedCount={savedIds.length}
              libraryCount={libraryIds.length} catalogCount={liveProducts.length}
              tools={liveProducts}
              offlinePack={offlinePack} onPrepare={prepareOfflinePack}
              onClear={() => { setOfflinePack(null); pushToast('Offline pack cleared'); }}
              pushToast={pushToast}
            />
            <ChartsPage active={view === 'charts'} placed={placed} currency={currency}
              openProduct={openProduct} cardProps={cardProps}
              popularTools={popularTools} recentTools={recentTools}
              productStats={productStats} popularityLabel={POPULARITY_LABEL} />
            <ProductPage
              active={view === 'product'} detail={detail} extra={extra} thumb={thumb}
              setThumb={setThumb} currency={currency} addToCart={addToCart}
              saved={saved} toggleSave={toggleSave} go={go} sellerProfile={sellerProfile}
              providerDetails={providerDetails} related={related}
              approvedReviews={approvedReviews} cardProps={cardProps}
              canReview={reviewableIds.has(detail.id)} myReview={myReviews[detail.id]}
              submitReview={submitReview}
              alternatives={alternatives} compare={compare} onCompare={toggleCompare}
              providerRecord={detailProvider} passport={detailPassport}
              onReportTool={reportTool} onReportReview={reportReview}
              reviewReports={reviewReports} accountId={currentAccount?.id || ''}
              canReport={!!currentAccount}
            />
            <LibraryPage active={view === 'library'} libraryProducts={libraryProducts} go={go} cardProps={cardProps} liveProducts={liveProducts} myReviews={myReviews} openProduct={openProduct} onReview={openReview} />
            <SavedPage active={view === 'saved'} savedIds={savedIds} liveProducts={liveProducts} saved={saved} cardProps={cardProps} go={go} myReviews={myReviews} openProduct={openProduct} onReview={openReview} />
            <RecentlyViewedPage
              active={view === 'recent'} recentProducts={recentlyViewedProducts} go={go}
              cardProps={cardProps}
              onClear={() => { setRecentlyViewedIds([]); pushToast('Recently viewed cleared'); }}
            />
            <OrdersPage active={view === 'orders'} buyerOrders={buyerOrders} currency={currency} catalog={catalog} myReviews={myReviews} openProduct={openProduct} onReview={openReview} />
            <FieldNotesPage
              active={view === 'fields'} sensors={sensors} activeField={activeField}
              setActiveField={setActiveField} pushToast={pushToast}
              currentSensor={currentSensor} live={live} openProduct={openProduct}
            />
            <EquipmentPage active={view === 'devices'} sensors={sensors} live={live} />
            <ReportsPage active={view === 'analytics'} live={live} range={range} setRange={setRange} pushToast={pushToast} chartValues={chartValues} />
            <SellPage
              active={view === 'sell'} sellDraft={sellDraft} setSellDraft={setSellDraft}
              submitSellForm={submitSellForm} categoryList={categoryList}
              currency={currency} switchRole={switchRole}
            />
            <KnowledgePage
              active={['learn','toolkits','community','needs','opportunities','extension'].includes(view)}
              view={view} go={go} pushToast={pushToast}
              liveProducts={liveProducts} cardProps={cardProps}
              tutorials={learningTutorials} articles={learningArticles.filter((a) => (a.status || 'published') === 'published')}
              expertRecommendations={initialExpertRecommendations} toolkits={learningToolkits}
              discussions={communityDiscussions} setDiscussions={setCommunityDiscussions}
              needs={communityNeeds} setNeeds={setCommunityNeeds}
              currentAccount={currentAccount} openProduct={openProduct}
            />
            <AccountView {...accountProps} active={view === 'account'} role="buyer" />
            <SettingsView {...settingsProps} active={view === 'settings'} role="buyer" />
          </>
        )}

        {role === 'seller' && (
          <SellerViews
            view={view} catalog={catalog} orders={orders} reviews={reviews} productStats={productStats}
            sellerProfile={sellerProfile} setSellerProfile={setSellerProfile}
            categories={categoryList} prefs={prefs}
            go={go} openProduct={openProduct} onEdit={openEditor} onCreate={submitListing}
            pushToast={pushToast} settings={settingsProps} accountProps={accountProps}
            currentAccount={currentAccount}
            submissions={providerSubmissions} setSubmissions={setProviderSubmissions}
            providerOrg={providerOrgProfile || initialProviderOrg(currentAccount)} setProviderOrg={setProviderOrgProfile}
            verificationDocs={providerVerificationDocs} setVerificationDocs={setProviderVerificationDocs}
            supportTickets={providerSupportTickets} setSupportTickets={setProviderSupportTickets}
            providerVersions={providerVersions} setProviderVersions={setProviderVersions}
            onSubmitDraft={submitProviderDraft} onSaveSubmissionDraft={saveSubmissionDraft}
            extras={providerDetails}
            plans={providerPlans} setPlans={setProviderPlans}
            sponsorships={sponsorships} setSponsorships={setSponsorships}
            referrals={referrals} partnerKeys={partnerKeys} setPartnerKeys={setPartnerKeys}
            integrations={integrations} setIntegrations={setIntegrations}
            distributions={distributions} setDistributions={setDistributions}
            toolkits={learningToolkits} needs={communityNeeds}
          />
        )}

        {role === 'admin' && (
          <AdminViews
            view={view} catalog={catalog} extras={providerDetails} categories={categoryList}
            placements={placements} orders={orders} reviews={reviews} providers={providers}
            productStats={productStats} marketConfig={marketConfig} prefs={prefs}
            searchTerm={searchTerm} go={go} openProduct={openProduct} onEdit={openEditor}
            pushToast={pushToast} setCatalog={setCatalog} setExtras={setProviderDetails}
            setCategories={setCategoryList} setPlacements={setPlacements} setOrders={setOrders}
            setReviews={setReviews} setProviders={setProviders} setMarketConfig={setMarketConfig}
            onReset={resetDemo} accountProps={accountProps}
            accounts={accounts} currentAccount={currentAccount}
            onVerifyAccount={verifyAccountEmail} onSetAccountRole={setAccountRole}
            onToggleAccountStatus={toggleAccountStatus} onProvisionOwner={provisionOwner}
            toolVerification={toolVerification} setToolVerification={setToolVerification}
            toolAvailability={toolAvailability} setToolAvailability={setToolAvailability}
            toolUpdates={toolUpdates} setToolUpdates={setToolUpdates}
            toolReports={toolReports} setToolReports={setToolReports}
            reviewReports={reviewReports} setReviewReports={setReviewReports}
            submissions={providerSubmissions} setSubmissions={setProviderSubmissions}
            needs={communityNeeds} setNeeds={setCommunityNeeds}
            auditLogs={auditLogs} complaints={complaints} setComplaints={setComplaints}
            announcements={announcements} setAnnouncements={setAnnouncements}
            learningArticles={learningArticles} setLearningArticles={setLearningArticles}
            learningTutorials={learningTutorials} setLearningTutorials={setLearningTutorials}
            learningToolkits={learningToolkits} setLearningToolkits={setLearningToolkits}
            discussions={communityDiscussions} setDiscussions={setCommunityDiscussions}
            logAudit={logAudit} broadcastAnnouncement={broadcastAnnouncement}
            sponsorships={sponsorships} setSponsorships={setSponsorships}
            plans={providerPlans} setPlans={setProviderPlans}
            referrals={referrals} partnerKeys={partnerKeys} setPartnerKeys={setPartnerKeys}
            integrations={integrations} setIntegrations={setIntegrations}
            institutions={institutions} distributions={distributions}
            analyticsEvents={analyticsEvents} setAnalyticsEvents={setAnalyticsEvents}
            notificationOutbox={notificationOutbox} setNotificationOutbox={setNotificationOutbox}
            offlinePack={offlinePack}
          />
        )}

        <Footer publication={marketConfig.publication} />
      </main>

      <CartDrawer
        open={cartOpen} setOpen={setCartOpen} cart={cart} setCart={setCart}
        currency={currency} checkout={checkout} go={go}
      />

      {editing && <ProductEditor product={editing.product} extra={editing.extra} categories={categoryList} onSave={saveProduct} onClose={() => setEditing(null)} />}

      {reviewId && (
        <ReviewDialog
          product={liveProducts.find((p) => p.id === reviewId)}
          myReview={myReviews[reviewId]}
          reviews={reviews}
          onSubmit={submitReview}
          onClose={() => setReviewId(null)}
        />
      )}

      {role === 'buyer' && compareIds.length > 0 && (
        <div className="compare-bar" role="region" aria-label="Tool comparison tray">
          <div className="compare-bar-head">
            <strong>{compareIds.length}</strong><small>{compareIds.length === 1 ? 'tool selected' : 'tools selected'}</small>
          </div>
          <div className="compare-bar-tools">
            {compareTools.map((t) => (
              <span className="compare-bar-chip" key={t.id}>
                <button className="compare-chip-open" onClick={() => openProduct(t.id)}>{t.emoji} {t.name}</button>
                <button className="compare-chip-x" onClick={() => toggleCompare(t.id)} title={'Remove ' + t.name + ' from comparison'}>×</button>
              </span>
            ))}
          </div>
          <div className="compare-bar-actions">
            <button className="link-btn" onClick={clearCompare}>Clear</button>
            <button className="btn-primary btn-small" onClick={openCompare} disabled={compareIds.length < 2}>
              {compareIds.length < 2 ? 'Pick one more' : 'Compare ' + compareIds.length}
            </button>
          </div>
        </div>
      )}

      {compareOpen && (
        <CompareDialog
          tools={compareTools} currency={currency}
          onClose={() => setCompareOpen(false)}
          onOpen={(id) => { setCompareOpen(false); openProduct(id); }}
          onRemove={toggleCompare} onClear={clearCompare}
        />
      )}

      {authScreen && <AuthOverlay {...authProps} />}

      <Toasts toasts={toasts} />
    </>
  );
}

function slugifyLocal(value) {
  return String(value || 'tool').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'tool';
}

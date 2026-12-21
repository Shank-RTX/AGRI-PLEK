// Small offline-friendly router. It uses the URL hash so the single-file build
// works from file:// and browser Back / Forward still move between app views.

const routes = {
  buyer: {
    discover: '/home',
    tools: '/browse',
    charts: '/top-tools',
    learn: '/learn',
    toolkits: '/toolkits',
    community: '/community',
    needs: '/needs',
    opportunities: '/opportunities',
    extension: '/extension',
    saved: '/saved',
    library: '/my-tools',
    recent: '/recently-viewed',
    product: '/product/:id',
    categories: '/categories',
    problem: '/problems',
    finder: '/finder',
    recommend: '/for-you',
    assistant: '/assistant',
    offline: '/offline',
    fields: '/fields',
    devices: '/equipment',
    analytics: '/reports',
    sell: '/sell',
    orders: '/orders',
    account: '/profile',
    settings: '/settings'
  },
  seller: {
    'seller-home': '/seller',
    'seller-org': '/seller/organisation',
    'seller-submit': '/seller/submit',
    'seller-submissions': '/seller/submissions',
    'seller-listings': '/seller/listings',
    'seller-analytics': '/seller/analytics',
    'seller-growth': '/seller/growth',
    'seller-reviews': '/seller/reviews',
    'seller-verification': '/seller/verification',
    'seller-support': '/seller/support',
    'seller-docs': '/seller/docs',
    'seller-orders': '/seller/orders',
    'seller-account': '/seller/profile',
    'seller-settings': '/seller/settings'
  },
  admin: {
    'admin-home': '/owner',
    'admin-catalog': '/owner/catalog',
    'admin-queue': '/owner/review',
    'admin-trust': '/owner/trust',
    'admin-orders': '/owner/orders',
    'admin-users': '/owner/providers',
    'admin-accounts': '/owner/accounts',
    'admin-placement': '/owner/placements',
    'admin-growth': '/owner/growth',
    'admin-infrastructure': '/owner/infrastructure',
    'admin-content': '/owner/content',
    'admin-complaints': '/owner/complaints',
    'admin-reports': '/owner/reports',
    'admin-audit': '/owner/audit',
    'admin-announcements': '/owner/announcements',
    'admin-account': '/owner/profile',
    'admin-settings': '/owner/settings'
  }
};

const authRoutes = {
  '/login': 'login',
  '/signup': 'signup',
  '/forgot': 'forgot',
  '/verify': 'verify',
  '/onboarding': 'onboarding'
};

const pathToRoute = new Map();
Object.entries(routes).forEach(([role, views]) => {
  Object.entries(views).forEach(([view, path]) => {
    if (path !== '/product/:id') pathToRoute.set(path, { role, view });
  });
});

export function defaultViewForRole(role) {
  if (role === 'admin') return 'admin-home';
  if (role === 'seller') return 'seller-home';
  return 'discover';
}

export function hashPathFor(role, view, detailId = 'rootsense') {
  const path = (routes[role] || routes.buyer)[view];
  if (view === 'product') return '/product/' + encodeURIComponent(detailId || 'rootsense');
  return path || '/home';
}

export function writeHashRoute(role, view, detailId) {
  const next = '#' + hashPathFor(role, view, detailId);
  if (window.location.hash !== next) window.location.hash = next;
}

export function authHashPath(screen) {
  const entry = Object.entries(authRoutes).find(([, value]) => value === screen);
  return entry ? entry[0] : '/login';
}

export function writeAuthHash(screen) {
  const next = '#' + authHashPath(screen);
  if (window.location.hash !== next) window.location.hash = next;
}

export function readHashRoute() {
  let value = String(window.location.hash || '').replace(/^#/, '');
  value = value.split('?')[0].split('#')[0].replace(/^\/+/, '').replace(/\/+$/, '');
  if (!value) return null;
  const path = '/' + value;

  if (authRoutes[path]) return { auth: authRoutes[path] };

  const product = path.match(/^\/product\/([^/]+)$/);
  if (product) {
    let id = product[1];
    try { id = decodeURIComponent(id); } catch { /* keep raw id */ }
    return { role: 'buyer', view: 'product', detailId: id };
  }

  return pathToRoute.get(path) || null;
}

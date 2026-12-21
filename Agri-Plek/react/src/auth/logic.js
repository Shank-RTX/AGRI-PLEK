import { codeDigest, randomCode, randomHex, safeEqual, uid } from './crypto.js';

export const AUTH_ROLES = {
  farmer: {
    label: 'Farmer',
    plural: 'Farmers',
    appRole: 'buyer',
    signup: true,
    blurb: 'Buy and compare tools, keep field records and review the equipment you use.'
  },
  provider: {
    label: 'Provider',
    plural: 'Providers',
    appRole: 'seller',
    signup: true,
    blurb: 'Publish tools, manage listings and reach farms looking for practical technology.'
  },
  organisation: {
    label: 'Organisation',
    plural: 'Organisations',
    appRole: 'buyer',
    signup: true,
    blurb: 'Coordinate tools and purchasing for a cooperative, agribusiness, NGO or research group.'
  },
  admin: {
    label: 'Administrator',
    plural: 'Administrators',
    appRole: 'admin',
    signup: false,
    blurb: 'Staff access to the marketplace catalog, accounts, orders and editorial placements.'
  }
};

export const PUBLIC_SIGNUP_ROLES = ['farmer', 'provider', 'organisation'];
export const DEMO_PASSWORD_HINT = 'Use at least 8 characters with a letter and a number.';

const APP_ROLES_FOR_AUTH = {
  farmer: ['buyer'],
  organisation: ['buyer'],
  provider: ['seller', 'buyer'],
  admin: ['admin', 'buyer', 'seller']
};

export const DEFAULT_ACCOUNT_SETTINGS = {
  language: 'English',
  currency: 'USD',
  units: 'metric',
  priceDrops: true,
  newListings: true,
  providerUpdates: false,
  orderEmails: true,
  inApp: true,
  profileVisible: true,
  shareActivity: false,
  marketing: false
};

export function authRoleLabel(role) {
  return AUTH_ROLES[role]?.label || 'Guest';
}

export function appRoleForAccount(account) {
  return AUTH_ROLES[account?.role]?.appRole || 'buyer';
}

export function allowedAppRoles(authRole) {
  return APP_ROLES_FOR_AUTH[authRole] || ['buyer'];
}

export function canUseAppRole(account, appRole) {
  return !!account && allowedAppRoles(account.role).includes(appRole);
}

export function normalizeEmail(value) {
  return String(value || '').trim().toLowerCase();
}

export function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(normalizeEmail(value));
}

export function passwordProblem(value) {
  const password = String(value || '');
  if (password.length < 8) return 'Use at least 8 characters.';
  if (!/[a-z]/i.test(password)) return 'Include at least one letter.';
  if (!/[0-9]/.test(password)) return 'Include at least one number.';
  return '';
}

export function passwordStrength(value) {
  const password = String(value || '');
  let score = 0;
  if (password.length >= 8) score += 1;
  if (password.length >= 12) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/[0-9]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;
  const capped = Math.min(4, score);
  return { score: capped, label: ['Too short', 'Weak', 'Fair', 'Good', 'Strong'][capped] };
}

export function defaultProfilesForRole(role, name, email) {
  const profile = {
    name: name || 'New member',
    email: email || '',
    phone: '',
    farm: '',
    location: '',
    bio: '',
    avatarColor: role === 'provider' ? '#75563D' : role === 'organisation' ? '#A83A2C' : '#526B3D',
    photo: ''
  };
  return {
    profile,
    farmerProfile: { farmingType: '', crops: '', livestock: '', farmSize: '', location: '', interests: [] },
    providerProfile: { orgName: '', description: '', contact: '', website: '', categories: [], support: 'Within 3 days' },
    organisationProfile: { orgName: '', orgType: '', description: '', contact: '', website: '', location: '', interests: [] },
    settings: { ...DEFAULT_ACCOUNT_SETTINGS }
  };
}

export function makeSession(accountId) {
  const now = Date.now();
  return {
    id: uid('ses'),
    accountId,
    token: randomHex(32),
    createdAt: now,
    lastActiveAt: now,
    expiresAt: now + 30 * 24 * 60 * 60 * 1000
  };
}

export function sessionIsCurrent(session, account) {
  if (!session || !account) return false;
  if (account.status !== 'active') return false;
  const expires = Number(session.expiresAt || 0);
  return Number.isFinite(expires) && expires > Date.now();
}

export function makeCodeRecord(email, salt, ttlMinutes = 15) {
  const code = randomCode();
  return {
    code,
    record: {
      codeHash: codeDigest(email, code, salt),
      expiresAt: Date.now() + ttlMinutes * 60 * 1000,
      attempts: 0
    }
  };
}

export function checkCodeRecord(record, email, salt, code) {
  if (!record || !record.codeHash) return 'Request a new code first.';
  if (Number(record.expiresAt || 0) < Date.now()) return 'That code has expired. Request a new one.';
  if (Number(record.attempts || 0) >= 5) return 'Too many attempts. Request a new code.';
  if (!/^\d{6}$/.test(String(code || '').trim())) return 'Enter the six-digit code.';
  if (!safeEqual(record.codeHash, codeDigest(email, String(code).trim(), salt))) return 'That code is not correct.';
  return '';
}

export function relativeTime(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value || '');
  const diff = Date.now() - date.getTime();
  if (diff < 60 * 1000) return 'Just now';
  if (diff < 60 * 60 * 1000) return Math.max(1, Math.round(diff / (60 * 1000))) + ' min ago';
  if (diff < 24 * 60 * 60 * 1000) return Math.max(1, Math.round(diff / (60 * 60 * 1000))) + ' hr ago';
  const days = Math.max(1, Math.round(diff / (24 * 60 * 60 * 1000)));
  if (days < 7) return days + ' day' + (days === 1 ? '' : 's') + ' ago';
  return date.toLocaleDateString('en-ZA', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function accountRoleDetail(account) {
  if (!account) return 'Guest reader';
  if (account.role === 'provider') return account.providerProfile?.orgName || account.profile?.farm || 'Provider';
  if (account.role === 'organisation') return account.organisationProfile?.orgName || account.profile?.farm || 'Organisation';
  if (account.role === 'admin') return 'Marketplace administrator';
  return account.farmerProfile?.farmingType || 'Farmer';
}

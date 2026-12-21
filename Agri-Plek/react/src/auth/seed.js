// Seeded local accounts. Administrator access is provisioned here only — the
// public registration screen deliberately has no administrator option.

const defaultSettings = {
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

const emptyVerification = { codeHash: '', expiresAt: 0, attempts: 0 };
const emptyReset = { codeHash: '', expiresAt: 0, attempts: 0 };

export const seedAccounts = [
  {
    id: 'acc-farmer-jordan',
    email: 'jordan@greenfields.example',
    role: 'farmer',
    status: 'active',
    emailVerified: true,
    onboardingComplete: true,
    passwordHash: 'sc1$6000$f4a7c2d91b6e8035$10cb850fce349333f6a720b54d6fe10e97b9f18b8fea29d04827a5191dbca217',
    salt: 'f4a7c2d91b6e8035',
    termsAcceptedAt: '2026-01-12T08:30:00.000Z',
    createdAt: '2026-01-12T08:30:00.000Z',
    passwordUpdatedAt: '2026-01-12T08:30:00.000Z',
    profile: {
      name: 'Jordan Diaz',
      email: 'jordan@greenfields.example',
      phone: '+27 82 555 0142',
      farm: 'Greenfields Estate',
      location: 'Free State, South Africa',
      bio: 'Crop farmer using Chronicle to compare field tools and keep farm records in one place.',
      avatarColor: '#526B3D',
      photo: ''
    },
    farmerProfile: {
      farmingType: 'Mixed farming',
      crops: 'Maize, wheat, strawberries',
      livestock: 'Cattle (42 head)',
      farmSize: '320 ha',
      location: 'Free State, South Africa',
      interests: ['Soil & Crop', 'Irrigation', 'Weather']
    },
    providerProfile: { orgName: '', description: '', contact: '', website: '', categories: [] },
    organisationProfile: { orgName: '', orgType: '', description: '', contact: '', website: '', location: '', interests: [] },
    settings: { ...defaultSettings },
    verification: { ...emptyVerification },
    reset: { ...emptyReset },
    loginAttempts: 0,
    lockedUntil: 0
  },
  {
    id: 'acc-provider-agrosense',
    email: 'provider@agrosense.example',
    role: 'provider',
    status: 'active',
    emailVerified: true,
    onboardingComplete: true,
    passwordHash: 'sc1$6000$9c1e5a72d8b04f63$7acc5affce879aeafb4027f7fb9db2bfd25db46695fcca5451685d4740177b4e',
    salt: '9c1e5a72d8b04f63',
    termsAcceptedAt: '2025-03-11T10:15:00.000Z',
    createdAt: '2025-03-11T10:15:00.000Z',
    passwordUpdatedAt: '2025-03-11T10:15:00.000Z',
    profile: {
      name: 'Sipho Mahlangu',
      email: 'provider@agrosense.example',
      phone: '+27 21 555 0120',
      farm: 'AgroSense',
      location: 'Stellenbosch, South Africa',
      bio: 'Product lead at AgroSense. We build practical field sensors for small and medium farms.',
      avatarColor: '#75563D',
      photo: ''
    },
    farmerProfile: { farmingType: '', crops: '', livestock: '', farmSize: '', location: '', interests: [] },
    providerProfile: {
      orgName: 'AgroSense',
      description: 'Soil sensing, weather stations and open farm data tools built for African conditions.',
      contact: '+27 21 555 0120',
      website: 'agrosense.example',
      categories: ['Soil & Crop', 'Irrigation', 'Weather'],
      support: 'Within 1 day'
    },
    organisationProfile: { orgName: '', orgType: '', description: '', contact: '', website: '', location: '', interests: [] },
    settings: { ...defaultSettings, providerUpdates: true },
    verification: { ...emptyVerification },
    reset: { ...emptyReset },
    loginAttempts: 0,
    lockedUntil: 0
  },
  {
    id: 'acc-org-greenfields',
    email: 'org@greenfields.example',
    role: 'organisation',
    status: 'active',
    emailVerified: true,
    onboardingComplete: true,
    passwordHash: 'sc1$6000$2b8d4f61a9c375e0$305c7bbebe0e72964650f8327ed317353398991a30a24d109d96a379cf9e9271',
    salt: '2b8d4f61a9c375e0',
    termsAcceptedAt: '2026-02-03T13:40:00.000Z',
    createdAt: '2026-02-03T13:40:00.000Z',
    passwordUpdatedAt: '2026-02-03T13:40:00.000Z',
    profile: {
      name: 'Naledi Mokoena',
      email: 'org@greenfields.example',
      phone: '+27 51 555 0188',
      farm: 'Greenfields Cooperative',
      location: 'Free State, South Africa',
      bio: 'Coordinating shared equipment and digital tools for 148 member farms.',
      avatarColor: '#A83A2C',
      photo: ''
    },
    farmerProfile: { farmingType: '', crops: '', livestock: '', farmSize: '', location: '', interests: [] },
    providerProfile: { orgName: '', description: '', contact: '', website: '', categories: [] },
    organisationProfile: {
      orgName: 'Greenfields Cooperative',
      orgType: 'Cooperative',
      description: 'A member-owned cooperative supporting mixed farms across the eastern Free State.',
      contact: '+27 51 555 0188',
      website: 'greenfields.example',
      location: 'Free State, South Africa',
      interests: ['Soil & Crop', 'Weather', 'Software']
    },
    settings: { ...defaultSettings },
    verification: { ...emptyVerification },
    reset: { ...emptyReset },
    loginAttempts: 0,
    lockedUntil: 0
  },
  {
    id: 'acc-owner-chronicle',
    email: 'owner@chronicle.example',
    role: 'admin',
    status: 'active',
    emailVerified: true,
    onboardingComplete: true,
    passwordHash: 'sc1$6000$7e3a0c58d6b912af$d1dd176488b742ee476d1390ce176a6cc8d79f6882c3eb96d6c39f4d6586dd80',
    salt: '7e3a0c58d6b912af',
    termsAcceptedAt: '2025-01-02T07:00:00.000Z',
    createdAt: '2025-01-02T07:00:00.000Z',
    passwordUpdatedAt: '2025-01-02T07:00:00.000Z',
    profile: {
      name: 'Chronicle Editor',
      email: 'owner@chronicle.example',
      phone: '+27 10 555 0100',
      farm: 'The Agricultural Chronicle',
      location: 'Johannesburg, South Africa',
      bio: 'Marketplace operations and editorial standards for The Agricultural Chronicle.',
      avatarColor: '#25251F',
      photo: ''
    },
    farmerProfile: { farmingType: '', crops: '', livestock: '', farmSize: '', location: '', interests: [] },
    providerProfile: { orgName: '', description: '', contact: '', website: '', categories: [] },
    organisationProfile: { orgName: '', orgType: '', description: '', contact: '', website: '', location: '', interests: [] },
    settings: { ...defaultSettings },
    verification: { ...emptyVerification },
    reset: { ...emptyReset },
    loginAttempts: 0,
    lockedUntil: 0
  }
];

export const seedNotifications = [
  {
    id: 'ntf-farmer-welcome',
    accountId: 'acc-farmer-jordan',
    title: 'Welcome back to the Chronicle',
    body: 'Your saved tools and field readings are ready on this device.',
    type: 'account',
    createdAt: '2026-11-30T06:30:00.000Z',
    read: true
  },
  {
    id: 'ntf-farmer-price',
    accountId: 'acc-farmer-jordan',
    title: 'Price drop on a saved tool',
    body: 'RootSense Pro is part of this week’s soil and crop feature.',
    type: 'market',
    createdAt: '2026-11-29T15:10:00.000Z',
    read: false
  },
  {
    id: 'ntf-provider-order',
    accountId: 'acc-provider-agrosense',
    title: 'New order for AgroSense',
    body: 'Order CH-2048 includes RootSense Pro. Payout is marked cleared.',
    type: 'order',
    createdAt: '2026-11-28T11:20:00.000Z',
    read: false
  },
  {
    id: 'ntf-owner-signup',
    accountId: 'acc-owner-chronicle',
    title: 'Marketplace operations',
    body: 'Three accounts are seeded for review: farmer, provider and organisation.',
    type: 'system',
    createdAt: '2026-11-27T08:00:00.000Z',
    read: false
  }
];

export const demoAccounts = [
  { role: 'farmer', label: 'Farmer', email: 'jordan@greenfields.example', password: 'farm2026', note: 'Buyer app, library and farmer onboarding' },
  { role: 'provider', label: 'Provider', email: 'provider@agrosense.example', password: 'provider2026', note: 'Seller desk and provider profile' },
  { role: 'organisation', label: 'Organisation', email: 'org@greenfields.example', password: 'org2026', note: 'Cooperative buyer account' },
  { role: 'admin', label: 'Owner', email: 'owner@chronicle.example', password: 'owner2026', note: 'Staff-only owner console demo' }
];

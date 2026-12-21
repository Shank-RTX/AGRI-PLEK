export function makeAudit(actor, action, target, detail = '') {
  return { id: 'aud-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6), at: new Date().toISOString(), actor, action, target, detail };
}

export const initialComplaints = [
  { id: 'cmp-1', subject: 'Broken download link', from: 'jordan@greenfields.example', type: 'Tool issue', status: 'open', date: '2026-11-28', detail: 'LeafDoc AI download link times out.', resolution: '' },
  { id: 'cmp-2', subject: 'Misleading offline claim', from: 'buyer@demo.example', type: 'Listing accuracy', status: 'investigating', date: '2026-11-26', detail: 'A tool marked offline required login every time.', resolution: 'Owner asked provider for evidence.' }
];

export const initialAnnouncements = [
  { id: 'ann-1', title: 'Marketplace maintenance', audience: 'all', status: 'sent', date: '2026-11-20', body: 'The Chronicle will refresh demo data this weekend.' },
  { id: 'ann-2', title: 'Verify your provider profile', audience: 'providers', status: 'draft', date: '2026-11-29', body: 'Verified providers get a visible identity badge. Submit your documents in Verification Centre.' }
];

export const PERMISSION_MATRIX = [
  { role: 'Administrator', permissions: ['Manage users and roles', 'Approve/reject listings and reviews', 'Verify providers/tools', 'Moderate content and needs', 'Manage settings, announcements, disputes', 'View audit logs'] },
  { role: 'Provider', permissions: ['Manage own organisation profile', 'Submit/edit own tools', 'Respond to own reviews', 'View own analytics/orders', 'Submit verification docs', 'Contact support'] },
  { role: 'Farmer/Buyer', permissions: ['Browse and evaluate tools', 'Save/buy/review tools', 'Report tools/reviews', 'Post needs and discussions', 'Manage own profile'] },
  { role: 'Organisation', permissions: ['Buyer capabilities', 'Can act as provider when enabled by role/access'] }
];

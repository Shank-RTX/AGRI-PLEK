import React, { useEffect } from 'react';
import { hashPathFor } from '../hashRouter.js';
import { initialsOf } from '../ui.jsx';
import { relativeTime } from '../auth/logic.js';
import { SA_LANGUAGES, normalizeLanguage, t } from '../phase8.js';

export const buyerTabs = [
  { id: 'discover', label: 'Home', icon: <path d="M3 10.8 12 3l9 7.8V21h-6v-6H9v6H3z" /> },
  { id: 'tools', label: 'Browse', icon: <><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" /></> },
  { id: 'charts', label: 'Top tools', icon: <path d="M4 20V10M10 20V4M16 20v-6M21 20V8" /> },
  { id: 'saved', label: 'Saved', icon: <path d="M6 3h12v18l-6-4-6 4z" /> },
  { id: 'library', label: 'My tools', icon: <><path d="M4 4h7v16H4zM13 4h7v16h-7z" /><path d="M5.5 8h4M14.5 8h4" /></> }
];

export const sellerTabs = [
  { id: 'seller-home', label: 'Overview', icon: <path d="M4 20V10M10 20V4M16 20v-6M21 20V8" /> },
  { id: 'seller-listings', label: 'Listings', icon: <><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /><rect x="14" y="14" width="7" height="7" /></> },
  { id: 'seller-orders', label: 'Orders', icon: <><path d="M6 3h12v18l-3-2-3 2-3-2-3 2z" /><path d="M9 8h6M9 12h6" /></> },
  { id: 'seller-settings', label: 'Settings', icon: <><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2" /></> }
];

export const adminTabs = [
  { id: 'admin-home', label: 'Console', icon: <><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /><rect x="14" y="14" width="7" height="7" /></> },
  { id: 'admin-catalog', label: 'Catalog', icon: <><path d="M3 7h18v14H3z" /><path d="M3 7l2-4h14l2 4M9 11h6" /></> },
  { id: 'admin-queue', label: 'Review', icon: <><path d="M6 3h12v18l-6-4-6 4z" /><path d="m9 11 2 2 4-4" /></> },
  { id: 'admin-trust', label: 'Trust', icon: <><path d="M12 3 4.5 6v6c0 4.5 3.2 7.4 7.5 9 4.3-1.6 7.5-4.5 7.5-9V6z" /><path d="m8.5 12 2.2 2.2 4.8-5" /></> },
  { id: 'admin-orders', label: 'Orders', icon: <><path d="M6 3h12v18l-3-2-3 2-3-2-3 2z" /><path d="M9 8h6M9 12h6" /></> },
  { id: 'admin-settings', label: 'Settings', icon: <><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2" /></> }
];

export const roleLabels = { buyer: 'Buyer', seller: 'Seller', admin: 'Owner' };

export const viewSets = {
  buyer: ['discover', 'tools', 'charts', 'learn', 'toolkits', 'community', 'needs', 'opportunities', 'extension', 'saved', 'library', 'recent', 'product', 'categories', 'problem', 'finder', 'recommend', 'assistant', 'offline', 'fields', 'devices', 'analytics', 'sell', 'orders', 'account', 'settings'],
  seller: ['seller-home', 'seller-org', 'seller-submit', 'seller-submissions', 'seller-listings', 'seller-analytics', 'seller-growth', 'seller-reviews', 'seller-verification', 'seller-support', 'seller-docs', 'seller-orders', 'seller-account', 'seller-settings'],
  admin: ['admin-home', 'admin-catalog', 'admin-queue', 'admin-trust', 'admin-orders', 'admin-users', 'admin-accounts', 'admin-placement', 'admin-growth', 'admin-infrastructure', 'admin-content', 'admin-complaints', 'admin-reports', 'admin-audit', 'admin-announcements', 'admin-account', 'admin-settings']
};

export const guestGatedViews = ['saved', 'library', 'orders', 'account', 'settings', 'fields', 'devices', 'analytics', 'sell'];

export const dispatch = [
  { title: 'Trending in Soil & Crop', body: "RootSense Pro tops this week's chart.", time: '12 minutes ago' },
  { title: 'New review', body: 'Your listing "FieldNotes" earned five stars.', time: '2 hours ago' },
  { title: 'From the editor', body: 'Field day guide: what to look for in a soil probe.', time: 'Yesterday' }
];

export function linksForRole(role) {
  if (role === 'seller') return [
    ['seller-account', 'My profile'], ['seller-home', 'Overview'], ['seller-org', 'Organisation'],
    ['seller-submit', 'Submit a tool'], ['seller-submissions', 'My submissions'], ['seller-listings', 'Tool management'],
    ['seller-analytics', 'Analytics'], ['seller-growth', 'Growth & monetisation'], ['seller-reviews', 'Review management'], ['seller-verification', 'Verification centre'],
    ['seller-support', 'Provider support'], ['seller-docs', 'Developer docs'], ['seller-orders', 'Orders'], ['seller-settings', 'Settings']
  ];
  if (role === 'admin') return [
    ['admin-account', 'My profile'], ['admin-home', 'Dashboard'], ['admin-catalog', 'Catalog'],
    ['admin-queue', 'Tool approval'], ['admin-trust', 'Trust & verification'], ['admin-orders', 'Orders'],
    ['admin-users', 'Provider management'], ['admin-accounts', 'Users & roles'], ['admin-placement', 'Featured content'], ['admin-growth', 'Monetisation & partnerships'],
    ['admin-infrastructure', 'Infrastructure & quality'],
    ['admin-content', 'Content management'], ['admin-complaints', 'Complaints & disputes'], ['admin-reports', 'Reports & analytics'],
    ['admin-audit', 'Audit logs'], ['admin-announcements', 'Notifications'], ['admin-settings', 'Platform settings']
  ];
  return [
    ['account', 'My profile'], ['categories', 'Categories'],
    ['problem', 'Problem desk'], ['finder', 'Tool Finder'], ['recommend', 'Tools for your farm'], ['assistant', 'AI Tool Assistant'],
    ['learn', 'Learning centre'], ['toolkits', 'Toolkits & collections'], ['community', 'Community discussions'],
    ['needs', 'Unmet needs board'], ['opportunities', 'Developer opportunities'], ['extension', 'Extension officer mode'],
    ['offline', 'Offline & install'], ['recent', 'Recently viewed'], ['fields', 'Field Notes'], ['devices', 'Equipment'], ['analytics', 'Reports'], ['orders', 'My orders'],
    ['sell', 'List a Tool'], ['settings', 'Settings']
  ];
}

export function accountTargetFor(role) {
  return role === 'admin' ? 'admin-account' : role === 'seller' ? 'seller-account' : 'account';
}

export function BottomNav({ tabs, view, role, detailId, onGo, language = 'en' }) {
  const navKeys = { discover: 'home', tools: 'browse', charts: 'top', saved: 'saved', library: 'library' };
  return (
    <nav className="bottom-nav" aria-label="Main navigation">
      {tabs.map((tab) => (
        <a key={tab.id} href={'#' + hashPathFor(role, tab.id, detailId)} className={view === tab.id ? 'active' : ''} title={role === 'buyer' && navKeys[tab.id] ? t(language, navKeys[tab.id]) : tab.label}
          aria-current={view === tab.id ? 'page' : undefined}
          onClick={(e) => { e.preventDefault(); onGo(tab.id); }}>
          <svg viewBox="0 0 24 24">{tab.icon}</svg><span>{role === 'buyer' && navKeys[tab.id] ? t(language, navKeys[tab.id]) : tab.label}</span>
        </a>
      ))}
    </nav>
  );
}

export function MoreSheet({
  role, detailId, open, setOpen, prefs, theme, setTheme, pushToast,
  notifications = [], unreadCount = 0, markAllNotificationsRead, markNotificationRead,
  alertsOpen, setAlertsOpen, switchRole, go, currentAccount, onSignIn, onLogout, allowedRoles = ['buyer'],
  language = 'en', onLanguage
}) {
  const profile = currentAccount?.profile || prefs.profile;
  const accountName = currentAccount?.profile?.name || 'Guest reader';
  const accountEmail = currentAccount?.email || 'Browsing without an account';
  const roleOptions = [['buyer', 'Buyer'], ['seller', 'Seller'], ['admin', 'Owner']];

  useEffect(() => {
    if (!open) return undefined;
    function onKeyDown(event) {
      if (event.key === 'Escape') setOpen(false);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, setOpen]);

  return (
    <>
      <div className={'sheet-overlay' + (open ? '' : ' hidden')} id="sheetOverlay" onClick={() => setOpen(false)} />
      <section className={'more-sheet' + (open ? '' : ' hidden')} id="moreSheet" role="dialog" aria-modal="true" aria-labelledby="moreSheetTitle">
        <div className="more-sheet-head">
          <h2 id="moreSheetTitle">{role === 'admin' ? 'Owner console' : role === 'seller' ? 'Seller desk' : 'More from the Chronicle'}</h2>
          <button className="sheet-close" type="button" onClick={() => setOpen(false)} aria-label="Close menu">×</button>
        </div>
        <div className="sheet-profile">
          <div className="account-avatar small" style={{ background: profile.avatarColor || '#526B3D' }}>{profile.photo ? <img src={profile.photo} alt="" /> : initialsOf(accountName)}</div>
          <div><strong>{accountName}</strong><small>{accountEmail}</small></div>
          {currentAccount
            ? <button className="btn-small btn-primary" onClick={() => go(accountTargetFor(role))}>Edit profile</button>
            : <button className="btn-small btn-primary" onClick={() => { setOpen(false); onSignIn(); }}>Sign in</button>}
        </div>
        <div className="role-switch" role="group" aria-label="Choose app role">
          {roleOptions.map(([id, label]) => (
            <button key={id} className={role === id ? 'active' : ''} disabled={!allowedRoles.includes(id)}
              title={allowedRoles.includes(id) ? 'View ' + label.toLowerCase() + ' app' : 'Not available for this account'}
              onClick={() => switchRole(id)}>{label}</button>
          ))}
        </div>
        <p className="role-hint">
          {currentAccount
            ? 'Signed in as ' + (currentAccount.role === 'admin' ? 'administrator' : currentAccount.role) + ' · switch between the desks your account can open.'
            : 'Browsing as a guest · sign in to save, buy, review or list a tool.'}
        </p>
        <div className="more-sheet-inner">
          {linksForRole(role).map(([id, label]) => (
            <a key={id} href={'#' + hashPathFor(role, id, detailId)} onClick={(e) => { e.preventDefault(); go(id); }}>{label}</a>
          ))}
        </div>
        <div className="sheet-language">
          <label htmlFor="sheetLang">Language <small>{t(language, 'freeAccess')}</small></label>
          <select id="sheetLang" value={normalizeLanguage(language)} onChange={(e) => onLanguage?.(e.target.value)} aria-label="Interface language">
            {SA_LANGUAGES.map((lang) => <option key={lang.code} value={lang.code}>{lang.label}</option>)}
          </select>
        </div>
        <div className="sheet-tools">
          <button className="icon-btn" title="Toggle edition" onClick={() => {
            const next = theme === 'night' ? 'paper' : 'night';
            setTheme(next);
            pushToast(next === 'night' ? 'Night edition' : 'Paper edition');
          }}><span id="themeIcon">{theme === 'night' ? '☀️' : '◐'}</span> <span>Edition</span></button>
          <div className="bell-wrap">
            <button className="icon-btn" title="Notifications" onClick={() => setAlertsOpen((o) => !o)}>
              ✉ <span>Alerts</span><span className={'bell-dot' + (unreadCount ? '' : ' hidden')} />
            </button>
            <div className={'alerts-panel' + (alertsOpen ? '' : ' hidden')} id="alertsPanel">
              <h3>Dispatches {unreadCount > 0 && <small className="muted">· {unreadCount} unread</small>}
                {unreadCount > 0 && <button className="link-btn" onClick={() => { markAllNotificationsRead?.(); pushToast('All notifications marked as read'); }}>Mark all read</button>}
              </h3>
              {currentAccount
                ? (notifications.length
                  ? notifications.slice(0, 8).map((n) => (
                    <div key={n.id} className={'alert-item' + (n.read ? ' read' : '')}
                      onClick={() => markNotificationRead?.(n.id)}>
                      <strong>{n.title}</strong>{n.body}<br /><small>{relativeTime(n.createdAt)}</small>
                    </div>
                  ))
                  : <div className="alert-item muted">No notifications yet. Account activity appears here.</div>)
                : <div className="alert-item"><strong>Sign in for dispatches</strong>Order updates, review approvals and price alerts are tied to your account.<br />
                  <button className="link-btn" onClick={() => { setOpen(false); onSignIn(); }}>Sign in</button></div>}
            </div>
          </div>
        </div>
        {currentAccount
          ? <button className="sheet-close" onClick={() => { setOpen(false); onLogout(); }}>Sign out</button>
          : <button className="sheet-close" onClick={() => { setOpen(false); onSignIn(); }}>Sign in or create an account</button>}
        {role !== 'buyer' && <button className="sheet-close" onClick={() => switchRole('buyer')}>Return to buyer app</button>}
        <button className="sheet-close" onClick={() => setOpen(false)}>Close</button>
      </section>
    </>
  );
}

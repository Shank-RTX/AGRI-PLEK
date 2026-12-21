import React, { useState } from 'react';
import { SA_LANGUAGES, normalizeLanguage } from '../../phase8.js';
import { CURRENCIES, Field, StatusPill, Toggle } from '../../ui.jsx';
import { authRoleLabel, passwordProblem } from '../../auth/logic.js';

/* ---------- Shared settings screen ---------- */
export function SettingsView({
  active, role, prefs, setPrefs, theme, setTheme, categoryList,
  onGo, onSwitchRole, onReset, savedCount, libraryCount, orderCount,
  sellerProfile, setSellerProfile, pushToast, account,
  onUpdateProfile, onUpdatePreference, onChangePassword, onUpdateRoleProfile,
  onLogout, onOpenAuth
}) {
  const [passwords, setPasswords] = useState({ current: '', next: '', confirm: '' });
  const [passwordError, setPasswordError] = useState('');
  const [busy, setBusy] = useState(false);
  const setPref = (key, value) => onUpdatePreference ? onUpdatePreference(key, value) : setPrefs((p) => ({ ...p, [key]: value }));
  const setProfile = (key, value) => onUpdateProfile ? onUpdateProfile(key, value) : setPrefs((p) => ({ ...p, profile: { ...p.profile, [key]: value } }));
  const languages = [...SA_LANGUAGES, { code: 'fr', label: 'French' }, { code: 'pt', label: 'Portuguese' }];
  const languageValue = languages.some((language) => language.code === prefs.language)
    ? prefs.language
    : normalizeLanguage(prefs.language);
  const currentRole = role === 'admin' ? 'admin' : role === 'seller' ? 'provider' : (account?.role === 'organisation' ? 'organisation' : 'farmer');

  async function submitPassword(e) {
    e.preventDefault();
    setPasswordError('');
    if (passwords.next !== passwords.confirm) { setPasswordError('The two new passwords do not match.'); return; }
    const problem = passwordProblem(passwords.next);
    if (problem) { setPasswordError(problem); return; }
    setBusy(true);
    const result = await onChangePassword?.(passwords.current, passwords.next);
    setBusy(false);
    if (result?.error) setPasswordError(result.error);
    else setPasswords({ current: '', next: '', confirm: '' });
  }

  if (!account) {
    return (
      <section className={'view' + (active ? ' active' : '')}>
        <div className="view-head"><h1>Settings</h1><p>Sign in to manage account preferences</p></div>
        <section className="panel auth-gate">
          <span className="auth-gate-mark">🔐</span>
          <h2>Account settings need a sign-in</h2>
          <p>Language, notifications, privacy and password controls belong to your Chronicle account.</p>
          <button className="btn-primary" onClick={() => onOpenAuth?.('login')}>Sign in</button>
        </section>
      </section>
    );
  }

  return (
    <section className={'view' + (active ? ' active' : '')}>
      <div className="view-head">
        <h1>Settings</h1>
        <p>{role === 'seller' ? 'Seller desk preferences' : role === 'admin' ? 'Owner account preferences' : 'Account, privacy and app preferences'}</p>
      </div>

      <div className="settings-grid">
        <section className="panel account-summary-panel">
          <div className="account-summary-row">
            <div className="account-avatar small" style={{ background: prefs.profile.avatarColor || '#526B3D' }}>
              {prefs.profile.photo ? <img src={prefs.profile.photo} alt="" /> : (prefs.profile.name || '?').slice(0, 1).toUpperCase()}
            </div>
            <div>
              <strong>{prefs.profile.name || 'Your name'}</strong>
              <small>{account.email}</small>
            </div>
          </div>
          <div className="badge-row">
            <StatusPill status={authRoleLabel(currentRole)} />
            <span className={'badge' + (account.emailVerified ? '' : ' warn')}>{account.emailVerified ? 'Verified' : 'Unverified'}</span>
          </div>
          <button className="btn-small btn-ghost" onClick={() => onGo(role === 'seller' ? 'seller-account' : role === 'admin' ? 'admin-account' : 'account')}>Edit profile</button>
        </section>

        <section className="panel">
          <h2>Profile</h2>
          <Field label="Full name">
            <input type="text" value={prefs.profile.name} onChange={(e) => setProfile('name', e.target.value)} />
          </Field>
          <Field label="Email address" hint="Contact an owner to change the verified sign-in email">
            <input type="email" value={account.email} disabled />
          </Field>
          <Field label="Farm or business name">
            <input type="text" value={prefs.profile.farm} onChange={(e) => setProfile('farm', e.target.value)} />
          </Field>
          <Field label="Language">
            <select value={languageValue} onChange={(e) => setPref('language', e.target.value)}>
              {languages.map((language) => <option key={language.code} value={language.code}>{language.label}</option>)}
            </select>
          </Field>
          <p style={{ marginTop: 14 }}>
            <button className="btn-primary" onClick={() => pushToast('✓ Profile saved on this device')}>Save changes</button>
          </p>
        </section>

        <section className="panel">
          <h2>Display &amp; market</h2>
          <Field label="Currency">
            <select value={prefs.currency} onChange={(e) => setPref('currency', e.target.value)}>
              {Object.keys(CURRENCIES).map((code) => <option key={code} value={code}>{code} · {CURRENCIES[code].symbol}</option>)}
            </select>
          </Field>
          <Field label="Units">
            <select value={prefs.units} onChange={(e) => setPref('units', e.target.value)}>
              <option value="metric">Metric · hectares, °C</option>
              <option value="imperial">Imperial · acres, °F</option>
            </select>
          </Field>
          <Field label="Default browse category">
            <select value={prefs.defaultCategory} onChange={(e) => setPref('defaultCategory', e.target.value)}>
              <option value="All">All tools</option>
              {categoryList.map((c) => <option key={c.name} value={c.name}>{c.name}</option>)}
            </select>
          </Field>
          <div className="setting-row">
            <div><strong>Edition</strong><small>Paper or night edition</small></div>
            <button className="btn-ghost btn-small" onClick={() => {
              const next = theme === 'night' ? 'paper' : 'night';
              setTheme(next);
              pushToast(next === 'night' ? 'Night edition' : 'Paper edition');
            }}>{theme === 'night' ? '☀️ Paper' : '◐ Night'}</button>
          </div>
        </section>

        <section className="panel">
          <h2>Notifications</h2>
          <Toggle label="Price-drop alerts" hint="When a saved tool is reduced" checked={prefs.priceDrops} onChange={(v) => setPref('priceDrops', v)} />
          <Toggle label="New listings digest" hint="Weekly round-up of new tools" checked={prefs.newListings} onChange={(v) => setPref('newListings', v)} />
          <Toggle label="Provider updates" hint="News from sellers you follow" checked={prefs.providerUpdates} onChange={(v) => setPref('providerUpdates', v)} />
          <Toggle label="Order emails" hint="Receipts and licence keys" checked={prefs.orderEmails} onChange={(v) => setPref('orderEmails', v)} />
          <Toggle label="In-app notifications" hint="Orders, reviews and account activity" checked={prefs.inApp ?? true} onChange={(v) => setPref('inApp', v)} />
        </section>

        <section className="panel">
          <h2>Privacy</h2>
          <Toggle label="Show my profile in the marketplace" hint="Name and bio can appear on your reviews" checked={prefs.profileVisible ?? true} onChange={(v) => setPref('profileVisible', v)} />
          <Toggle label="Share anonymous usage activity" hint="Helps improve tool recommendations" checked={prefs.shareActivity ?? false} onChange={(v) => setPref('shareActivity', v)} />
          <Toggle label="Marketing from the Chronicle" hint="Occasional editorial offers" checked={prefs.marketing ?? false} onChange={(v) => setPref('marketing', v)} />
          <p className="muted" style={{ fontSize: '.74rem' }}>Privacy choices are stored on this device. This sample build has no analytics or third-party tracking.</p>
        </section>

        <section className="panel">
          <h2>Change password</h2>
          <form onSubmit={submitPassword}>
            <Field label="Current password"><input type="password" value={passwords.current} onChange={(e) => setPasswords((p) => ({ ...p, current: e.target.value }))} autoComplete="current-password" required /></Field>
            <Field label="New password" hint="At least 8 characters, with a letter and a number"><input type="password" value={passwords.next} onChange={(e) => setPasswords((p) => ({ ...p, next: e.target.value }))} autoComplete="new-password" required /></Field>
            <Field label="Confirm new password"><input type="password" value={passwords.confirm} onChange={(e) => setPasswords((p) => ({ ...p, confirm: e.target.value }))} autoComplete="new-password" required /></Field>
            {passwordError && <div className="form-error" role="alert">{passwordError}</div>}
            <p style={{ marginTop: 14 }}><button className="btn-primary" type="submit" disabled={busy}>{busy ? 'Updating…' : 'Update password'}</button></p>
          </form>
          <p className="muted" style={{ fontSize: '.74rem' }}>Changing your password refreshes the session token on this device.</p>
        </section>

        <section className="panel">
          <h2>Your Chronicle</h2>
          <div className="shortcut-grid">
            <button className="shortcut" onClick={() => onGo('saved')}><strong>{savedCount}</strong><span>Saved tools</span></button>
            <button className="shortcut" onClick={() => onGo('library')}><strong>{libraryCount}</strong><span>In my library</span></button>
            <button className="shortcut" onClick={() => onGo(role === 'admin' ? 'admin-orders' : role === 'seller' ? 'seller-orders' : 'orders')}><strong>{orderCount}</strong><span>My orders</span></button>
          </div>
          <p className="muted" style={{ fontSize: '.74rem', marginTop: 12 }}>Preferences are stored on this device — no account server is needed for the demo.</p>
        </section>

        {role === 'seller' && sellerProfile && setSellerProfile && (
          <section className="panel">
            <h2>Provider details</h2>
            <Field label="Store name">
              <input type="text" value={sellerProfile.name} onChange={(e) => setSellerProfile((s) => ({ ...s, name: e.target.value }))} />
            </Field>
            <Field label="Contact email">
              <input type="email" value={sellerProfile.contact} onChange={(e) => setSellerProfile((s) => ({ ...s, contact: e.target.value }))} />
            </Field>
            <Field label="Payout account">
              <input type="text" value={sellerProfile.payout} onChange={(e) => setSellerProfile((s) => ({ ...s, payout: e.target.value }))} />
            </Field>
            <Field label="Reply time">
              <select value={sellerProfile.reply} onChange={(e) => setSellerProfile((s) => ({ ...s, reply: e.target.value }))}>
                <option>Within 1 day</option><option>Within 3 days</option><option>Within 1 week</option>
              </select>
            </Field>
            <p style={{ marginTop: 14 }}><button className="btn-primary" onClick={() => pushToast('✓ Provider details saved')}>Save provider</button></p>
          </section>
        )}

        {currentRole === 'organisation' && (
          <section className="panel">
            <h2>Organisation</h2>
            <Field label="Organisation name"><input type="text" value={account.organisationProfile?.orgName || ''} onChange={(e) => onUpdateRoleProfile?.('organisationProfile', 'orgName', e.target.value)} /></Field>
            <Field label="Organisation type"><input type="text" value={account.organisationProfile?.orgType || ''} onChange={(e) => onUpdateRoleProfile?.('organisationProfile', 'orgType', e.target.value)} /></Field>
            <Field label="Location"><input type="text" value={account.organisationProfile?.location || ''} onChange={(e) => onUpdateRoleProfile?.('organisationProfile', 'location', e.target.value)} /></Field>
          </section>
        )}

        <section className="panel">
          <h2>Access</h2>
          <p className="muted" style={{ fontSize: '.78rem', marginTop: 0 }}>Your account role controls which desks you can open.</p>
          <div className="role-switch">
            {[['buyer', 'Buyer'], ['seller', 'Seller'], ['admin', 'Owner']].map(([id, label]) => (
              <button key={id} className={role === id ? 'active' : ''} onClick={() => onSwitchRole(id)}>{label}</button>
            ))}
          </div>
          <p className="muted" style={{ fontSize: '.72rem' }}>The owner console manages the catalog, orders, placements and account access.</p>
        </section>

        <section className="panel">
          <h2>Session &amp; data</h2>
          <div className="setting-row">
            <div><strong>Sign out</strong><small>End this session on the device</small></div>
            <button className="btn-ghost btn-small" onClick={onLogout}>Sign out</button>
          </div>
          <div className="setting-row">
            <div><strong>Reset all demo data</strong><small>Restore catalog, orders and preferences</small></div>
            <button className="btn-ghost btn-small" onClick={onReset}>Reset</button>
          </div>
        </section>
      </div>
    </section>
  );
}

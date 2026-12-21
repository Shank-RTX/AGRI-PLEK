import React, { useEffect, useState } from 'react';
import { AVATAR_COLORS, Field, StatusPill, initialsOf } from '../../ui.jsx';
import { authRoleLabel, accountRoleDetail, passwordProblem } from '../../auth/logic.js';

/* ---------- Real account / profile screen ---------- */
export function AccountView({
  active, role, profile, setProfile, onGo, onSwitchRole, pushToast,
  account, onChangePassword, updateRoleProfile, onLogout, onOpenAuth
}) {
  const [passwords, setPasswords] = useState({ current: '', next: '', confirm: '' });
  const [passwordError, setPasswordError] = useState('');
  const [busy, setBusy] = useState(false);
  const fields = ['name', 'email', 'phone', 'farm', 'location', 'bio'];
  const filled = fields.filter((key) => String(profile[key] || '').trim()).length;
  const completion = Math.round((filled / fields.length) * 100);
  const accountTarget = role === 'admin' ? 'admin-account' : role === 'seller' ? 'seller-account' : 'account';
  const settingsTarget = role === 'admin' ? 'admin-settings' : role === 'seller' ? 'seller-settings' : 'settings';
  const ordersTarget = role === 'buyer' ? 'orders' : role === 'seller' ? 'seller-orders' : 'admin-orders';
  const authRole = account?.role || (role === 'admin' ? 'admin' : role === 'seller' ? 'provider' : 'farmer');

  useEffect(() => {
    setPasswords({ current: '', next: '', confirm: '' });
    setPasswordError('');
  }, [account?.id]);

  function pickPhoto(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 512 * 1024) { pushToast('Choose an image smaller than 512 KB', 'warn'); return; }
    const reader = new FileReader();
    reader.onload = () => { setProfile('photo', String(reader.result || '')); pushToast('✓ Profile photo updated'); };
    reader.readAsDataURL(file);
  }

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

  function roleSection() {
    if (authRole === 'farmer') return (
      <section className="panel">
        <h2>Farmer profile</h2>
        <div className="onboarding-two">
          <Field label="Farming type"><input type="text" value={account?.farmerProfile?.farmingType || ''} onChange={(e) => updateRoleProfile?.('farmerProfile', 'farmingType', e.target.value)} /></Field>
          <Field label="Farm size"><input type="text" value={account?.farmerProfile?.farmSize || ''} onChange={(e) => updateRoleProfile?.('farmerProfile', 'farmSize', e.target.value)} /></Field>
        </div>
        <Field label="Main crops"><input type="text" value={account?.farmerProfile?.crops || ''} onChange={(e) => updateRoleProfile?.('farmerProfile', 'crops', e.target.value)} placeholder="Maize, wheat, strawberries" /></Field>
        <Field label="Livestock"><input type="text" value={account?.farmerProfile?.livestock || ''} onChange={(e) => updateRoleProfile?.('farmerProfile', 'livestock', e.target.value)} placeholder="Cattle, poultry, none" /></Field>
        <Field label="Farm location"><input type="text" value={account?.farmerProfile?.location || ''} onChange={(e) => updateRoleProfile?.('farmerProfile', 'location', e.target.value)} /></Field>
        <p className="muted" style={{ fontSize: '.74rem' }}>These details help tailor tool recommendations and field notes.</p>
      </section>
    );
    if (authRole === 'provider') return (
      <section className="panel">
        <h2>Provider profile</h2>
        <Field label="Organisation name"><input type="text" value={account?.providerProfile?.orgName || ''} onChange={(e) => updateRoleProfile?.('providerProfile', 'orgName', e.target.value)} /></Field>
        <Field label="What you build"><textarea value={account?.providerProfile?.description || ''} onChange={(e) => updateRoleProfile?.('providerProfile', 'description', e.target.value)} /></Field>
        <div className="onboarding-two">
          <Field label="Contact number"><input type="tel" value={account?.providerProfile?.contact || ''} onChange={(e) => updateRoleProfile?.('providerProfile', 'contact', e.target.value)} /></Field>
          <Field label="Website"><input type="text" value={account?.providerProfile?.website || ''} onChange={(e) => updateRoleProfile?.('providerProfile', 'website', e.target.value)} /></Field>
        </div>
        <Field label="Support response time">
          <select value={account?.providerProfile?.support || 'Within 3 days'} onChange={(e) => updateRoleProfile?.('providerProfile', 'support', e.target.value)}>
            <option>Within 1 day</option><option>Within 3 days</option><option>Within 1 week</option>
          </select>
        </Field>
        <p className="muted" style={{ fontSize: '.74rem' }}>This information appears on every tool you list in the directory.</p>
      </section>
    );
    if (authRole === 'organisation') return (
      <section className="panel">
        <h2>Organisation profile</h2>
        <Field label="Organisation name"><input type="text" value={account?.organisationProfile?.orgName || ''} onChange={(e) => updateRoleProfile?.('organisationProfile', 'orgName', e.target.value)} /></Field>
        <Field label="Organisation type"><input type="text" value={account?.organisationProfile?.orgType || ''} onChange={(e) => updateRoleProfile?.('organisationProfile', 'orgType', e.target.value)} placeholder="Cooperative, NGO, agribusiness…" /></Field>
        <Field label="Description"><textarea value={account?.organisationProfile?.description || ''} onChange={(e) => updateRoleProfile?.('organisationProfile', 'description', e.target.value)} /></Field>
        <div className="onboarding-two">
          <Field label="Contact number"><input type="tel" value={account?.organisationProfile?.contact || ''} onChange={(e) => updateRoleProfile?.('organisationProfile', 'contact', e.target.value)} /></Field>
          <Field label="Website"><input type="text" value={account?.organisationProfile?.website || ''} onChange={(e) => updateRoleProfile?.('organisationProfile', 'website', e.target.value)} /></Field>
        </div>
        <Field label="Location"><input type="text" value={account?.organisationProfile?.location || ''} onChange={(e) => updateRoleProfile?.('organisationProfile', 'location', e.target.value)} /></Field>
      </section>
    );
    return null;
  }

  if (!account) {
    return (
      <section className={'view' + (active ? ' active' : '')}>
        <div className="view-head"><h1>My profile</h1><p>Account details live behind sign-in</p></div>
        <section className="panel auth-gate">
          <span className="auth-gate-mark">🔐</span>
          <h2>Sign in to view your profile</h2>
          <p>Profiles, verification and account settings are tied to a Chronicle account on this device.</p>
          <button className="btn-primary" onClick={() => onOpenAuth?.('login')}>Sign in</button>
        </section>
      </section>
    );
  }

  return (
    <section className={'view' + (active ? ' active' : '')}>
      <div className="view-head"><h1>My profile</h1><p>{authRoleLabel(authRole)} account · stored on this device</p></div>
      <div className="settings-grid">
        <section className="panel account-hero">
          <div className="account-avatar" style={{ background: profile.avatarColor || '#526B3D' }}>
            {profile.photo ? <img src={profile.photo} alt="" /> : initialsOf(profile.name)}
          </div>
          <h2>{profile.name || 'Your name'}</h2>
          <p className="muted">{account.email}</p>
          <div className="badge-row">
            <StatusPill status={authRoleLabel(authRole)} />
            <span className={'badge' + (account.emailVerified ? '' : ' warn')}>{account.emailVerified ? 'Email verified' : 'Email unverified'}</span>
          </div>
          <p className="muted" style={{ fontSize: '.76rem' }}>{accountRoleDetail(account)}</p>
          <div className="completion-label"><span>Profile complete</span><strong>{completion}%</strong></div>
          <div className="completion-track"><i style={{ width: completion + '%' }} /></div>
          <label className="photo-upload">
            <span className="btn-small btn-ghost">Upload a photo</span>
            <input type="file" accept="image/*" onChange={pickPhoto} />
          </label>
          {profile.photo && <button className="link-btn" onClick={() => setProfile('photo', '')}>Remove photo</button>}
          <p className="muted" style={{ fontSize: '.74rem' }}>The photo and avatar colour appear in the app bar and account menu.</p>
        </section>

        <section className="panel">
          <h2>Account details</h2>
          <Field label="Display name" hint="Shown in the app bar and order ledger">
            <input type="text" value={profile.name} onChange={(e) => setProfile('name', e.target.value)} placeholder="Your full name" />
          </Field>
          <Field label="Mobile number">
            <input type="tel" value={profile.phone} onChange={(e) => setProfile('phone', e.target.value)} placeholder="+27 82 000 0000" />
          </Field>
          <Field label="Account email" hint={account.emailVerified ? 'Verified on this device' : 'Verify from the sign-in screen'}>
            <input type="email" value={account.email} disabled />
          </Field>
          <p style={{ marginTop: 14 }}><button className="btn-primary" onClick={() => pushToast('✓ Profile saved on this device')}>Save profile</button></p>
        </section>

        <section className="panel">
          <h2>Choose an avatar colour</h2>
          <div className="avatar-picker">
            {AVATAR_COLORS.map((color) => (
              <button key={color} className={profile.avatarColor === color ? 'active' : ''} style={{ background: color }}
                title={color} aria-label={'Use colour ' + color} onClick={() => setProfile('avatarColor', color)}>
                {initialsOf(profile.name)}
              </button>
            ))}
          </div>
          <p className="muted" style={{ fontSize: '.74rem' }}>The initials are generated from your display name, so they update as you type.</p>
        </section>

        <section className="panel">
          <h2>Contact &amp; location</h2>
          <Field label="Farm or business"><input type="text" value={profile.farm} onChange={(e) => setProfile('farm', e.target.value)} /></Field>
          <Field label="Location"><input type="text" value={profile.location} onChange={(e) => setProfile('location', e.target.value)} /></Field>
          <Field label="Short bio"><textarea value={profile.bio} onChange={(e) => setProfile('bio', e.target.value)} placeholder="Tell the marketplace who you are" /></Field>
          <p style={{ marginTop: 14 }}><button className="btn-ghost" onClick={() => pushToast('✓ Contact details saved')}>Save details</button></p>
        </section>

        {roleSection()}

        <section className="panel">
          <h2>Change password</h2>
          <form onSubmit={submitPassword}>
            <Field label="Current password"><input type="password" value={passwords.current} onChange={(e) => setPasswords((p) => ({ ...p, current: e.target.value }))} autoComplete="current-password" required /></Field>
            <Field label="New password" hint="At least 8 characters, with a letter and a number"><input type="password" value={passwords.next} onChange={(e) => setPasswords((p) => ({ ...p, next: e.target.value }))} autoComplete="new-password" required /></Field>
            <Field label="Confirm new password"><input type="password" value={passwords.confirm} onChange={(e) => setPasswords((p) => ({ ...p, confirm: e.target.value }))} autoComplete="new-password" required /></Field>
            {passwordError && <div className="form-error" role="alert">{passwordError}</div>}
            <p style={{ marginTop: 14 }}><button className="btn-primary" type="submit" disabled={busy}>{busy ? 'Updating…' : 'Update password'}</button></p>
          </form>
          <p className="muted" style={{ fontSize: '.74rem' }}>Last changed {String(account.passwordUpdatedAt || account.createdAt || '').slice(0, 10) || 'never'}.</p>
        </section>

        <section className="panel">
          <h2>Account shortcuts</h2>
          <div className="shortcut-grid one-col">
            <button className="shortcut" onClick={() => onGo(settingsTarget)}><span>Preferences &amp; settings</span></button>
            <button className="shortcut" onClick={() => onGo(ordersTarget)}><span>{role === 'buyer' ? 'My orders' : 'Order ledger'}</span></button>
            {role === 'buyer' && <button className="shortcut" onClick={() => onGo('library')}><span>My tools</span></button>}
          </div>
          <div className="role-switch" role="group" aria-label="Switch role">
            {[['buyer', 'Buyer'], ['seller', 'Seller'], ['admin', 'Owner']].map(([id, label]) => (
              <button key={id} className={role === id ? 'active' : ''} onClick={() => onSwitchRole(id)}>{label}</button>
            ))}
          </div>
          <button className="btn-ghost" onClick={() => onGo('discover')}>Back to marketplace</button>
        </section>

        <section className="panel">
          <h2>About your account</h2>
          <ul className="highlight-list">
            <li>Role: <strong>{authRoleLabel(authRole)}</strong> · joined {String(account.createdAt || '').slice(0, 10) || 'today'}</li>
            <li>Email verification: <strong>{account.emailVerified ? 'complete' : 'pending'}</strong></li>
            <li>Passwords are salted and hashed before they are stored on this device.</li>
            <li>This is an offline sample build. A production service would move authentication to a server.</li>
          </ul>
          <button className="link-btn" onClick={() => onGo(accountTarget)}>Refresh this page</button>
        </section>
      </div>

      <section className="panel account-signout">
        <div><h2>Sign out</h2><p className="muted">End this session on the device. Your data stays in local storage.</p></div>
        <button className="btn-ghost" onClick={onLogout}>Sign out</button>
      </section>
    </section>
  );
}

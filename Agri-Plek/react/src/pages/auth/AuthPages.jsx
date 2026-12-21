import React, { useMemo, useState } from 'react';
import heroFarmer from '../../assets/hero-farmer.jpg';
import maizeField from '../../assets/maize-field.jpg';
import { Field, Toggle } from '../../ui.jsx';
import {
  AUTH_ROLES, PUBLIC_SIGNUP_ROLES, authRoleLabel, passwordProblem,
  passwordStrength
} from '../../auth/logic.js';
import { demoAccounts } from '../../auth/seed.js';

const SIGNUP_FIELDS = ['name', 'email', 'password', 'confirm', 'terms'];

function AuthAside({ screen }) {
  const intro = screen === 'onboarding'
    ? ['A working account', 'Set up your profile once and the marketplace fits the way you farm or supply tools.']
    : ['A trusted farm desk', 'Explore the directory as a guest. Sign in when you are ready to save, buy, review or list a tool.'];
  return (
    <aside className="auth-aside">
      <div className="auth-aside-photo"><img src={heroFarmer} alt="Farmer standing in a maize field" /></div>
      <div className="auth-aside-copy">
        <span className="kicker">{intro[0]}</span>
        <h2>{intro[1]}</h2>
        <ul>
          <li>Guest browsing stays open — no account wall on the directory.</li>
          <li>Email verification protects every new session.</li>
          <li>Farmers, providers and organisations each get their own onboarding.</li>
        </ul>
        <div className="auth-aside-note">
          <img src={maizeField} alt="" loading="lazy" decoding="async" />
          <p>Administrator access is provisioned internally. Public registration never offers the owner console.</p>
        </div>
      </div>
    </aside>
  );
}

function AuthHeader({ kicker, title, copy, onClose }) {
  return (
    <div className="auth-head">
      <div>
        <span className="kicker">{kicker}</span>
        <h2>{title}</h2>
        <p>{copy}</p>
      </div>
      {onClose && <button className="auth-close" onClick={onClose} aria-label="Close sign in">×</button>}
    </div>
  );
}

function ErrorNote({ children }) {
  return children ? <div className="form-error" role="alert">{children}</div> : null;
}

function PasswordInput({ id, label, value, onChange, placeholder, autoComplete }) {
  const [show, setShow] = useState(false);
  return (
    <label className="auth-field">
      <span>{label}</span>
      <div className="password-wrap">
        <input id={id} type={show ? 'text' : 'password'} value={value} onChange={onChange} placeholder={placeholder} autoComplete={autoComplete} required />
        <button type="button" className="password-toggle" onClick={() => setShow((v) => !v)}>{show ? 'Hide' : 'Show'}</button>
      </div>
    </label>
  );
}

function LoginScreen({ onLogin, onScreen, onClose, marketConfig, pushToast }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    const result = await onLogin(email, password);
    setBusy(false);
    if (result?.error) setError(result.error);
    else if (result?.verify) pushToast('Enter the code sent to ' + email, 'warn');
  }

  function useDemo(account) {
    setEmail(account.email);
    setPassword(account.password);
    setError('');
    pushToast('Demo ' + account.label.toLowerCase() + ' credentials filled');
  }

  return (
    <>
      <AuthHeader kicker="Member access" title="Sign in to the Chronicle" copy="Save tools, review what you use and open your role-specific desk." onClose={onClose} />
      <form className="auth-form" onSubmit={submit}>
        <label className="auth-field"><span>Email address</span><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" required /></label>
        <PasswordInput id="login-password" label="Password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Your password" autoComplete="current-password" />
        <div className="auth-inline">
          <button type="button" className="link-btn" onClick={() => onScreen('forgot')}>Forgot password?</button>
          <span className="muted">Sessions last 30 days</span>
        </div>
        <ErrorNote>{error}</ErrorNote>
        <button className="btn-primary auth-submit" type="submit" disabled={busy}>{busy ? 'Checking…' : 'Sign in'}</button>
      </form>

      <div className="auth-divider"><span>New to the market?</span></div>
      <div className="auth-pair">
        <button className="btn-ghost" onClick={() => onScreen('signup')}>Create an account</button>
        <button className="btn-ghost" onClick={onClose}>Continue as guest</button>
      </div>
      <p className="auth-fineprint">Guest readers can browse every tool and read approved reviews. Saving, buying, reviewing and selling need an account.</p>

      <details className="demo-accounts">
        <summary>Demo accounts for this device</summary>
        <div className="demo-grid">
          {demoAccounts.map((account) => (
            <button key={account.role} type="button" className="demo-account" onClick={() => useDemo(account)}>
              <strong>{account.label}</strong>
              <span>{account.email}</span>
              <small>{account.note}</small>
            </button>
          ))}
        </div>
        <p className="muted">Owner access is a staff demo. In production, administrators are provisioned from the owner console.</p>
      </details>
      <p className="auth-fineprint">{marketConfig?.publication || 'The Agricultural Chronicle'} · local sample authentication</p>
    </>
  );
}

function SignupScreen({ onRegister, onScreen, onClose, marketConfig, pushToast }) {
  const [role, setRole] = useState('farmer');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [terms, setTerms] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const strength = passwordStrength(password);

  async function submit(e) {
    e.preventDefault();
    setError('');
    if (password !== confirm) { setError('The two passwords do not match.'); return; }
    setBusy(true);
    const result = await onRegister({ name, email, password, role, terms });
    setBusy(false);
    if (result?.error) setError(result.error);
    else pushToast('Account created — check your email code');
  }

  return (
    <>
      <AuthHeader kicker="Registration" title="Join the marketplace" copy="Choose the account that fits your work. You can add more detail after verifying your email." onClose={onClose} />
      <div className="role-picker" role="group" aria-label="Account type">
        {PUBLIC_SIGNUP_ROLES.map((id) => (
          <button key={id} type="button" className={'role-card' + (role === id ? ' active' : '')} onClick={() => setRole(id)}>
            <span className="role-mark">{id === 'farmer' ? '🌾' : id === 'provider' ? '🛠️' : '🏛️'}</span>
            <strong>{AUTH_ROLES[id].label}</strong>
            <small>{AUTH_ROLES[id].blurb}</small>
          </button>
        ))}
      </div>
      <div className="admin-lock">🔒 Administrator accounts are provisioned by Chronicle staff. This form cannot create owner access.</div>

      <form className="auth-form" onSubmit={submit}>
        <label className="auth-field"><span>Full name</span><input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" autoComplete="name" required /></label>
        <label className="auth-field"><span>Email address</span><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" required /></label>
        <PasswordInput id="signup-password" label="Password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 8 characters" autoComplete="new-password" />
        <div className={'strength strength-' + strength.score}><i style={{ width: (strength.score / 4) * 100 + '%' }} /><span>{strength.label}</span></div>
        <PasswordInput id="signup-confirm" label="Confirm password" value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="Repeat your password" autoComplete="new-password" />
        <label className="check-row">
          <input type="checkbox" checked={terms} onChange={(e) => setTerms(e.target.checked)} />
          <span>I accept the terms of use and privacy policy. I understand this is an offline sample build.</span>
        </label>
        <ErrorNote>{error}</ErrorNote>
        <button className="btn-primary auth-submit" type="submit" disabled={busy}>{busy ? 'Creating account…' : 'Create ' + AUTH_ROLES[role].label.toLowerCase() + ' account'}</button>
      </form>
      <p className="auth-switch">Already registered? <button type="button" className="link-btn" onClick={() => onScreen('login')}>Sign in</button></p>
      <p className="auth-fineprint">{marketConfig?.publication || 'The Agricultural Chronicle'} · email delivery is simulated on this device</p>
    </>
  );
}

function VerifyScreen({ pendingAuth, onVerify, onResend, onScreen, onClose, pushToast }) {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const demoCode = pendingAuth?.code || '';

  async function submit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    const result = await onVerify(pendingAuth?.email || '', code);
    setBusy(false);
    if (result?.error) setError(result.error);
    else pushToast('✓ Email verified');
  }

  async function resend() {
    setError('');
    const result = await onResend();
    if (result?.error) setError(result.error);
    else pushToast('A new verification code was generated');
  }

  if (!pendingAuth?.email) {
    return (
      <>
        <AuthHeader kicker="Email verification" title="Verify your email" copy="Start again with the account you just created." onClose={onClose} />
        <div className="auth-empty">
          <p>There is no pending verification on this device.</p>
          <button className="btn-primary" onClick={() => onScreen('login')}>Go to sign in</button>
        </div>
      </>
    );
  }

  return (
    <>
      <AuthHeader kicker="Email verification" title="Check your inbox" copy={'We generated a six-digit code for ' + pendingAuth.email + '. Email delivery is simulated in this offline build.'} onClose={onClose} />
      {demoCode && (
        <div className="demo-code">
          <span>Demo email code</span>
          <strong>{demoCode}</strong>
          <button type="button" className="mini-btn" onClick={() => setCode(demoCode)}>Fill code</button>
        </div>
      )}
      <form className="auth-form" onSubmit={submit}>
        <label className="auth-field"><span>Verification code</span><input className="code-input" inputMode="numeric" pattern="[0-9]*" maxLength={6} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="000000" required /></label>
        <ErrorNote>{error}</ErrorNote>
        <button className="btn-primary auth-submit" type="submit" disabled={busy}>{busy ? 'Verifying…' : 'Verify email'}</button>
      </form>
      <div className="auth-pair">
        <button className="btn-ghost" onClick={resend}>Resend code</button>
        <button className="btn-ghost" onClick={() => onScreen('login')}>Use another account</button>
      </div>
      <p className="auth-fineprint">Codes expire after 15 minutes and allow five attempts.</p>
    </>
  );
}

function ForgotScreen({ onForgot, onReset, onScreen, onClose, pushToast }) {
  const [step, setStep] = useState('request');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [demoCode, setDemoCode] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [busy, setBusy] = useState(false);

  async function request(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    const result = await onForgot(email);
    setBusy(false);
    if (result?.error) { setError(result.error); return; }
    setStep('reset');
    setInfo('If that email is registered, a reset code has been generated.');
    if (result?.code) setDemoCode(result.code);
  }

  async function reset(e) {
    e.preventDefault();
    setError('');
    if (password !== confirm) { setError('The two passwords do not match.'); return; }
    setBusy(true);
    const result = await onReset(email, code, password);
    setBusy(false);
    if (result?.error) setError(result.error);
    else pushToast('✓ Password reset — sign in with the new password');
  }

  if (step === 'request') {
    return (
      <>
        <AuthHeader kicker="Account recovery" title="Reset your password" copy="Enter the email on your account. We will generate a recovery code." onClose={onClose} />
        <form className="auth-form" onSubmit={request}>
          <label className="auth-field"><span>Email address</span><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" required /></label>
          <ErrorNote>{error}</ErrorNote>
          <button className="btn-primary auth-submit" type="submit" disabled={busy}>{busy ? 'Sending…' : 'Send reset code'}</button>
        </form>
        <p className="auth-switch"><button type="button" className="link-btn" onClick={() => onScreen('login')}>← Back to sign in</button></p>
      </>
    );
  }

  return (
    <>
      <AuthHeader kicker="Account recovery" title="Choose a new password" copy={info} onClose={onClose} />
      {demoCode && (
        <div className="demo-code">
          <span>Demo reset code</span>
          <strong>{demoCode}</strong>
          <button type="button" className="mini-btn" onClick={() => setCode(demoCode)}>Fill code</button>
        </div>
      )}
      <form className="auth-form" onSubmit={reset}>
        <label className="auth-field"><span>Reset code</span><input className="code-input" inputMode="numeric" pattern="[0-9]*" maxLength={6} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="000000" required /></label>
        <PasswordInput id="reset-password" label="New password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 8 characters" autoComplete="new-password" />
        <PasswordInput id="reset-confirm" label="Confirm new password" value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="Repeat the new password" autoComplete="new-password" />
        <ErrorNote>{error}</ErrorNote>
        <button className="btn-primary auth-submit" type="submit" disabled={busy}>{busy ? 'Updating…' : 'Update password'}</button>
      </form>
      <p className="auth-switch"><button type="button" className="link-btn" onClick={() => setStep('request')}>Use a different email</button></p>
    </>
  );
}

function OnboardingWizard({ account, categoryList, onComplete, onLogout, pushToast }) {
  const [step, setStep] = useState(0);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [data, setData] = useState(() => ({
    profile: { ...(account.profile || {}) },
    farmerProfile: { ...(account.farmerProfile || {}) },
    providerProfile: { ...(account.providerProfile || {}) },
    organisationProfile: { ...(account.organisationProfile || {}) },
    settings: { ...(account.settings || {}) }
  }));

  const roleInfo = AUTH_ROLES[account.role] || AUTH_ROLES.farmer;
  const interests = data.settings.interests || (
    account.role === 'provider' ? data.providerProfile.categories : account.role === 'organisation' ? data.organisationProfile.interests : data.farmerProfile.interests
  ) || [];

  function setSection(section, key, value) {
    setData((prev) => ({ ...prev, [section]: { ...prev[section], [key]: value } }));
  }

  function setSetting(key, value) {
    setData((prev) => ({ ...prev, settings: { ...prev.settings, [key]: value } }));
  }

  function toggleInterest(name) {
    const current = interests.includes(name) ? interests.filter((x) => x !== name) : [...interests, name];
    if (account.role === 'provider') setSection('providerProfile', 'categories', current);
    else if (account.role === 'organisation') setSection('organisationProfile', 'interests', current);
    else setSection('farmerProfile', 'interests', current);
    setSetting('interests', current);
  }

  function next() {
    setError('');
    if (step === 1) {
      if (account.role === 'farmer' && !String(data.farmerProfile.farmingType || '').trim()) {
        setError('Choose your farming type to continue.');
        return;
      }
      if (account.role === 'provider' && !String(data.providerProfile.orgName || '').trim()) {
        setError('Add the organisation name buyers will see.');
        return;
      }
      if (account.role === 'organisation' && !String(data.organisationProfile.orgName || '').trim()) {
        setError('Add the organisation name.');
        return;
      }
    }
    setStep((s) => Math.min(3, s + 1));
  }

  async function finish() {
    setError('');
    setBusy(true);
    const result = await onComplete({ ...data, interests });
    setBusy(false);
    if (result?.error) setError(result.error);
    else pushToast('✓ Onboarding complete — welcome to the Chronicle');
  }

  const steps = ['Welcome', roleInfo.label + ' profile', 'Preferences', 'Finish'];

  return (
    <>
      <AuthHeader kicker={'Onboarding · ' + roleInfo.label} title={step === 0 ? 'Welcome, ' + (account.profile?.name || 'friend') : steps[step]} copy={step === 0 ? roleInfo.blurb : 'A few details make the marketplace and your desk work properly.'} />
      <div className="stepper">
        {steps.map((label, index) => (
          <span key={label} className={index === step ? 'active' : index < step ? 'done' : ''}>{index + 1}. {label}</span>
        ))}
      </div>

      {step === 0 && (
        <div className="onboarding-intro">
          <div className="onboarding-role"><span>{account.role === 'farmer' ? '🌾' : account.role === 'provider' ? '🛠️' : '🏛️'}</span><div><strong>{roleInfo.label} account</strong><small>{account.email} · email verified</small></div></div>
          <div className="onboarding-points">
            <div><strong>1. Your profile</strong><span>{account.role === 'provider' ? 'Tell buyers who you are and what you build.' : account.role === 'organisation' ? 'Describe your organisation and the farms you support.' : 'Record your farming type, crops, livestock and location.'}</span></div>
            <div><strong>2. Your preferences</strong><span>Choose currency, units, language and the updates you want.</span></div>
            <div><strong>3. Your desk</strong><span>{account.role === 'provider' ? 'Your provider details become the seller desk identity.' : 'Your buyer profile unlocks saved tools, orders, reviews and field notes.'}</span></div>
          </div>
          <button className="btn-primary auth-submit" onClick={next}>Start onboarding</button>
        </div>
      )}

      {step === 1 && account.role === 'farmer' && (
        <div className="onboarding-form">
          <Field label="Farming type">
            <select value={data.farmerProfile.farmingType} onChange={(e) => setSection('farmerProfile', 'farmingType', e.target.value)}>
              <option value="">Choose one…</option>
              <option>Crop farming</option><option>Livestock</option><option>Mixed farming</option><option>Horticulture</option><option>Agroforestry</option><option>Aquaculture</option>
            </select>
          </Field>
          <Field label="Main crops"><input type="text" value={data.farmerProfile.crops} onChange={(e) => setSection('farmerProfile', 'crops', e.target.value)} placeholder="Maize, wheat, strawberries" /></Field>
          <Field label="Livestock"><input type="text" value={data.farmerProfile.livestock} onChange={(e) => setSection('farmerProfile', 'livestock', e.target.value)} placeholder="Cattle, poultry, none" /></Field>
          <Field label="Farm size"><input type="text" value={data.farmerProfile.farmSize} onChange={(e) => setSection('farmerProfile', 'farmSize', e.target.value)} placeholder="320 ha" /></Field>
          <Field label="Location"><input type="text" value={data.farmerProfile.location} onChange={(e) => setSection('farmerProfile', 'location', e.target.value)} placeholder="Free State, South Africa" /></Field>
          <Field label="Farm or business name"><input type="text" value={data.profile.farm} onChange={(e) => setSection('profile', 'farm', e.target.value)} placeholder="Greenfields Estate" /></Field>
        </div>
      )}

      {step === 1 && account.role === 'provider' && (
        <div className="onboarding-form">
          <Field label="Organisation name"><input type="text" value={data.providerProfile.orgName} onChange={(e) => setSection('providerProfile', 'orgName', e.target.value)} placeholder="AgroSense" /></Field>
          <Field label="What do you build?" hint="This becomes your provider description"><textarea value={data.providerProfile.description} onChange={(e) => setSection('providerProfile', 'description', e.target.value)} placeholder="Soil sensors and open farm data tools..." /></Field>
          <Field label="Contact number"><input type="tel" value={data.providerProfile.contact} onChange={(e) => setSection('providerProfile', 'contact', e.target.value)} placeholder="+27 21 555 0120" /></Field>
          <Field label="Website"><input type="text" value={data.providerProfile.website} onChange={(e) => setSection('providerProfile', 'website', e.target.value)} placeholder="yourbrand.example" /></Field>
          <Field label="Support response time">
            <select value={data.providerProfile.support || 'Within 3 days'} onChange={(e) => setSection('providerProfile', 'support', e.target.value)}>
              <option>Within 1 day</option><option>Within 3 days</option><option>Within 1 week</option>
            </select>
          </Field>
          <Field label="Contact email"><input type="email" value={data.profile.email} onChange={(e) => setSection('profile', 'email', e.target.value)} /></Field>
        </div>
      )}

      {step === 1 && account.role === 'organisation' && (
        <div className="onboarding-form">
          <Field label="Organisation name"><input type="text" value={data.organisationProfile.orgName} onChange={(e) => setSection('organisationProfile', 'orgName', e.target.value)} placeholder="Greenfields Cooperative" /></Field>
          <Field label="Organisation type">
            <select value={data.organisationProfile.orgType} onChange={(e) => setSection('organisationProfile', 'orgType', e.target.value)}>
              <option value="">Choose one…</option>
              <option>Cooperative</option><option>Agribusiness</option><option>NGO</option><option>Research institution</option><option>Government programme</option>
            </select>
          </Field>
          <Field label="Description"><textarea value={data.organisationProfile.description} onChange={(e) => setSection('organisationProfile', 'description', e.target.value)} placeholder="Who do you support and what do you coordinate?" /></Field>
          <Field label="Contact number"><input type="tel" value={data.organisationProfile.contact} onChange={(e) => setSection('organisationProfile', 'contact', e.target.value)} placeholder="+27 51 555 0188" /></Field>
          <Field label="Website"><input type="text" value={data.organisationProfile.website} onChange={(e) => setSection('organisationProfile', 'website', e.target.value)} placeholder="organisation.example" /></Field>
          <Field label="Location"><input type="text" value={data.organisationProfile.location} onChange={(e) => setSection('organisationProfile', 'location', e.target.value)} placeholder="Free State, South Africa" /></Field>
        </div>
      )}

      {step === 2 && (
        <div className="onboarding-form">
          <div className="onboarding-two">
            <Field label="Currency"><select value={data.settings.currency} onChange={(e) => setSetting('currency', e.target.value)}><option value="USD">USD · $</option><option value="ZAR">ZAR · R</option><option value="EUR">EUR · €</option></select></Field>
            <Field label="Units"><select value={data.settings.units} onChange={(e) => setSetting('units', e.target.value)}><option value="metric">Metric · hectares, °C</option><option value="imperial">Imperial · acres, °F</option></select></Field>
          </div>
          <Field label="Language"><select value={data.settings.language} onChange={(e) => setSetting('language', e.target.value)}><option>English</option><option>Afrikaans</option><option>isiZulu</option><option>French</option><option>Portuguese</option></select></Field>
          <div className="interest-block">
            <span className="field-label">{account.role === 'provider' ? 'Tool categories you supply' : 'What are you most interested in?'}</span>
            <div className="interest-grid">
              {categoryList.map((category) => (
                <label key={category.name} className={'interest' + (interests.includes(category.name) ? ' active' : '')}>
                  <input type="checkbox" checked={interests.includes(category.name)} onChange={() => toggleInterest(category.name)} />
                  <span>{category.emoji} {category.name}</span>
                </label>
              ))}
            </div>
          </div>
          <div className="onboarding-toggles">
            <Toggle label="Price-drop alerts" hint="When a saved tool is reduced" checked={data.settings.priceDrops} onChange={(v) => setSetting('priceDrops', v)} />
            <Toggle label="New listings digest" hint="Weekly round-up of new tools" checked={data.settings.newListings} onChange={(v) => setSetting('newListings', v)} />
            <Toggle label="In-app notifications" hint="Orders, reviews and account activity" checked={data.settings.inApp} onChange={(v) => setSetting('inApp', v)} />
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="onboarding-finish">
          <div className="onboarding-summary">
            <div><span>Account</span><strong>{data.profile.name || account.profile?.name}</strong><small>{account.email} · {roleInfo.label}</small></div>
            <div><span>Profile</span><strong>{account.role === 'farmer' ? data.farmerProfile.farmingType || 'Farmer' : account.role === 'provider' ? data.providerProfile.orgName || 'Provider' : data.organisationProfile.orgName || 'Organisation'}</strong><small>{account.role === 'farmer' ? data.farmerProfile.location || 'Location not set' : account.role === 'provider' ? data.providerProfile.website || 'Website not set' : data.organisationProfile.location || 'Location not set'}</small></div>
            <div><span>Preferences</span><strong>{data.settings.currency} · {data.settings.units}</strong><small>{data.settings.language} · {interests.length} interest{interests.length === 1 ? '' : 's'}</small></div>
          </div>
          <p className="muted">You can change all of this later from your profile and account settings. Your email address is already verified.</p>
          <ErrorNote>{error}</ErrorNote>
          <button className="btn-primary auth-submit" onClick={finish} disabled={busy}>{busy ? 'Finishing…' : 'Finish setup and open my desk'}</button>
        </div>
      )}

      {step > 0 && step < 3 && (
        <div className="onboarding-actions">
          <button className="btn-ghost" onClick={() => setStep((s) => Math.max(0, s - 1))}>Back</button>
          <button className="btn-primary" onClick={next}>Continue</button>
        </div>
      )}
      <ErrorNote>{step < 3 ? error : ''}</ErrorNote>
      <button className="auth-signout" onClick={onLogout}>Sign out and explore as guest</button>
    </>
  );
}

export function AuthOverlay({
  screen, onScreen, onClose, marketConfig, categoryList, pendingAuth,
  currentAccount, onLogin, onRegister, onVerify, onResend, onForgot,
  onReset, onCompleteOnboarding, onLogout, pushToast
}) {
  const content = useMemo(() => {
    if (screen === 'signup') return <SignupScreen onRegister={onRegister} onScreen={onScreen} onClose={onClose} marketConfig={marketConfig} pushToast={pushToast} />;
    if (screen === 'verify') return <VerifyScreen pendingAuth={pendingAuth} onVerify={onVerify} onResend={onResend} onScreen={onScreen} onClose={onClose} pushToast={pushToast} />;
    if (screen === 'forgot') return <ForgotScreen onForgot={onForgot} onReset={onReset} onScreen={onScreen} onClose={onClose} pushToast={pushToast} />;
    if (screen === 'onboarding' && currentAccount) return <OnboardingWizard account={currentAccount} categoryList={categoryList} onComplete={onCompleteOnboarding} onLogout={onLogout} pushToast={pushToast} />;
    return <LoginScreen onLogin={onLogin} onScreen={onScreen} onClose={onClose} marketConfig={marketConfig} pushToast={pushToast} />;
  }, [screen, onScreen, onClose, marketConfig, categoryList, pendingAuth, currentAccount, onLogin, onRegister, onVerify, onResend, onForgot, onReset, onCompleteOnboarding, onLogout, pushToast]);

  return (
    <div className="auth-overlay" role="dialog" aria-modal="true" aria-label="Chronicle account access">
      <div className={'auth-shell' + (screen === 'onboarding' ? ' onboarding' : '')}>
        <AuthAside screen={screen} />
        <div className="auth-card">{content}</div>
      </div>
    </div>
  );
}

export function AuthGate({ title, message, onSignIn, onSignUp, onExplore, signUpLabel = 'Create an account', note }) {
  return (
    <section className="view active">
      <div className="auth-gate panel">
        <span className="auth-gate-mark">🔐</span>
        <span className="kicker">Account required</span>
        <h1>{title}</h1>
        <p>{message}</p>
        <div className="auth-gate-actions">
          <button className="btn-primary" onClick={onSignIn}>Sign in</button>
          <button className="btn-ghost" onClick={onSignUp}>{signUpLabel}</button>
          {onExplore && <button className="link-btn" onClick={onExplore}>Keep browsing as guest</button>}
        </div>
        {note && <p className="auth-fineprint">{note}</p>}
      </div>
    </section>
  );
}

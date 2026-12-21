import React, { useMemo, useState } from 'react';
import { Field, Metric, StatusPill } from '../../ui.jsx';
import { AUTH_ROLES, authRoleLabel } from '../../auth/logic.js';

export function AdminAccountsView({
  active, accounts, currentAccount, onVerify, onSetRole, onToggleStatus,
  onProvisionOwner, onGo, pushToast
}) {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');

  const shown = useMemo(() => accounts.filter((account) => {
    const roleMatch = filter === 'all' || account.role === filter;
    const term = search.trim().toLowerCase();
    const searchMatch = !term || (account.profile?.name + ' ' + account.email).toLowerCase().includes(term);
    return roleMatch && searchMatch;
  }), [accounts, filter, search]);

  const verified = accounts.filter((a) => a.emailVerified).length;
  const providers = accounts.filter((a) => a.role === 'provider').length;
  const owners = accounts.filter((a) => a.role === 'admin').length;

  function provision(e) {
    e.preventDefault();
    const result = onProvisionOwner(form);
    if (result?.error) {
      pushToast(result.error, 'warn');
      return;
    }
    setForm({ name: '', email: '', password: '' });
    pushToast('✓ Administrator account provisioned');
  }

  return (
    <section className={'view' + (active ? ' active' : '')}>
      <div className="view-head"><h1>Accounts &amp; access</h1><p>Role management, email verification and staff provisioning</p></div>

      <div className="metrics">
        <Metric label="Accounts" value={accounts.length} note={`${verified} email verified`} />
        <Metric label="Farmers / organisations" value={accounts.filter((a) => a.role === 'farmer' || a.role === 'organisation').length} note="Buyer-side access" />
        <Metric label="Providers" value={providers} note="Seller desk access" />
        <Metric label="Administrators" value={owners} note="Provisioned internally" />
      </div>

      <div className="tool-note">
        Public registration only offers Farmer, Provider and Organisation. Administrator accounts are created here by an existing owner, never from the sign-up screen.
      </div>

      <section className="panel console-panel">
        <div className="panel-head">
          <div><h2>Registered accounts</h2><p>{shown.length} shown</p></div>
          <div className="console-toolbar">
            <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name or email..." />
            <select value={filter} onChange={(e) => setFilter(e.target.value)}>
              <option value="all">All roles</option>
              <option value="farmer">Farmers</option>
              <option value="provider">Providers</option>
              <option value="organisation">Organisations</option>
              <option value="admin">Administrators</option>
            </select>
          </div>
        </div>
        <div className="table-wrap"><table className="catalog-table">
          <thead><tr><th>Account</th><th>Role</th><th>Email</th><th>Joined</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>{shown.map((account) => {
            const self = account.id === currentAccount?.id;
            return (
              <tr key={account.id}>
                <td className="catalog-tool">
                  <strong>{account.profile?.name || account.email}</strong><br />
                  <small className="muted">{account.role === 'provider' ? account.providerProfile?.orgName : account.role === 'organisation' ? account.organisationProfile?.orgName : account.profile?.location || '—'}</small>
                </td>
                <td data-label="Role">
                  {self ? <StatusPill status={authRoleLabel(account.role)} /> : (
                    <select className="tiny-select" value={account.role}
                      onChange={(e) => onSetRole(account.id, e.target.value)}>
                      {['farmer', 'provider', 'organisation', 'admin'].map((role) => <option key={role} value={role}>{AUTH_ROLES[role].label}</option>)}
                    </select>
                  )}
                </td>
                <td data-label="Email">{account.email}<br /><span className={'badge' + (account.emailVerified ? '' : ' warn')}>{account.emailVerified ? 'Verified' : 'Unverified'}</span></td>
                <td data-label="Joined">{String(account.createdAt || '').slice(0, 10)}</td>
                <td data-label="Status"><StatusPill status={account.status === 'active' ? 'Active' : 'Suspended'} /></td>
                <td className="action-row">
                  {!account.emailVerified && <button className="mini-btn" onClick={() => onVerify(account.id)}>Verify email</button>}
                  {!self && <button className="mini-btn" onClick={() => onToggleStatus(account.id)}>{account.status === 'active' ? 'Suspend' : 'Reactivate'}</button>}
                  {self && <span className="muted">Current session</span>}
                </td>
              </tr>
            );
          })}{!shown.length && <tr><td colSpan="6" className="muted">No accounts match this filter.</td></tr>}</tbody>
        </table></div>
      </section>

      <div className="console-grid" style={{ marginTop: 18 }}>
        <section className="panel console-panel">
          <div className="panel-head"><div><h2>Provision an administrator</h2><p>Staff-only access</p></div></div>
          <form className="console-form" onSubmit={provision}>
            <Field label="Full name"><input type="text" required value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="Chronicle staff member" /></Field>
            <Field label="Staff email"><input type="email" required value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} placeholder="name@chronicle.example" /></Field>
            <Field label="Temporary password" hint="At least 8 characters, with a letter and a number"><input type="password" required value={form.password} onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))} /></Field>
            <button type="submit" className="btn-primary">Provision owner account</button>
          </form>
          <p className="muted" style={{ fontSize: '.74rem' }}>The account is created verified. Share the temporary password through a secure channel and ask the owner to change it from Account settings.</p>
        </section>

        <section className="panel console-panel">
          <h2>Role rules</h2>
          <ul className="highlight-list">
            <li><strong>Farmer</strong> — buyer app, saved tools, orders, reviews and field workspace.</li>
            <li><strong>Provider</strong> — seller desk plus buyer preview; can publish listings.</li>
            <li><strong>Organisation</strong> — buyer app with cooperative profile and shared purchasing.</li>
            <li><strong>Administrator</strong> — owner console, account management and staff provisioning.</li>
            <li>Suspending an account ends access immediately on its next session check.</li>
          </ul>
          <button className="btn-ghost" onClick={() => onGo('admin-home')}>Back to console</button>
        </section>
      </div>
    </section>
  );
}

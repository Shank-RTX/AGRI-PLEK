import React from 'react';
import { initialsOf } from '../ui.jsx';
import { t } from '../phase8.js';

export function AppBar({ role, query, setQuery, submitSearch, savedCount, cartCount, onCart, onMenu, onGo, profile, guest, onSignIn, lang = 'en' }) {
  return (
    <div className="topbar">
      <div className="topbar-inner">
        <div className="app-title">Chronicle <em>Market</em></div>
        <input
          id="dashSearch" type="text" value={query}
          placeholder={role === 'admin' ? 'Search catalog, tools, providers...' : role === 'seller' ? 'Search your listings...' : t(lang, 'search')}
          onChange={(e) => setQuery(e.target.value)} onKeyDown={submitSearch}
        />
        <div className="top-actions">
          {role === 'buyer' ? (
            !guest ? (
              <>
                <button className="icon-btn" title="Saved tools" onClick={() => onGo('saved')}>
                  ♡<span className="wish-count">{savedCount}</span>
                </button>
                <button className="icon-btn cart-top" title="Cart" onClick={onCart}>
                  🛒 <span className="count">{cartCount}</span>
                </button>
              </>
            ) : null
          ) : (
            <button className="role-chip" onClick={onMenu}>{role === 'admin' ? 'Owner console' : 'Seller desk'} ▾</button>
          )}
          {guest
            ? <button className="btn-small btn-primary top-signin" onClick={onSignIn}>Sign in</button>
            : <button className="avatar" title="Account menu" aria-label="Account menu"
                style={{ background: profile.avatarColor || '#526B3D', borderColor: profile.avatarColor || '#526B3D' }}
                onClick={onMenu}>{profile.photo ? <img src={profile.photo} alt="" /> : initialsOf(profile.name)}</button>}
        </div>
      </div>
    </div>
  );
}

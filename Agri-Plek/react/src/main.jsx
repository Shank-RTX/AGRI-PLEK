import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles.css';

const bootStarted = typeof performance !== 'undefined' ? performance.now() : Date.now();

/* Local monitoring: capture client errors so the owner health screen has real
   signals even though this demo does not call an external collector. */
function recordMonitor(type, message) {
  try {
    const previous = JSON.parse(localStorage.getItem('chronicle-monitor') || '[]');
    const entry = {
      id: 'mon-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 5),
      type,
      message: String(message || 'Unknown error').slice(0, 240),
      at: new Date().toISOString(),
      session: JSON.parse(localStorage.getItem('chronicle-session') || 'null')?.id || null
    };
    localStorage.setItem('chronicle-monitor', JSON.stringify([entry, ...(Array.isArray(previous) ? previous : [])].slice(0, 50)));
  } catch {
    /* monitoring must never break the app */
  }
}

if (typeof window !== 'undefined') {
  window.addEventListener('error', (event) => recordMonitor('error', event?.message || event?.error?.message));
  window.addEventListener('unhandledrejection', (event) => recordMonitor('promise', event?.reason?.message || event?.reason));
}

/* A runtime manifest keeps the single-file build installable from a regular
   browser without shipping an extra network request. Icons are inline SVG so
   the app still works from file:// and offline. */
try {
  const icon = 'data:image/svg+xml,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 192 192">'
    + '<rect width="192" height="192" fill="#E9E1CD"/>'
    + '<rect x="16" y="16" width="160" height="160" fill="none" stroke="#25251F" stroke-width="6"/>'
    + '<path d="M48 138V78l48-30 48 30v60" fill="none" stroke="#526B3D" stroke-width="10"/>'
    + '<path d="M78 138v-34h36v34" fill="#C8A24A" stroke="#25251F" stroke-width="5"/>'
    + '</svg>'
  );
  const manifest = {
    name: 'The Agricultural Chronicle',
    short_name: 'Chronicle',
    description: 'Offline-first agritech marketplace and field knowledge desk.',
    start_url: '.',
    scope: '.',
    display: 'standalone',
    orientation: 'portrait-primary',
    background_color: '#E9E1CD',
    theme_color: '#526B3D',
    icons: [{ src: icon, sizes: '192x192', type: 'image/svg+xml', purpose: 'any maskable' }]
  };
  const link = document.createElement('link');
  link.rel = 'manifest';
  link.href = URL.createObjectURL(new Blob([JSON.stringify(manifest)], { type: 'application/manifest+json' }));
  document.head.appendChild(link);
  const theme = document.createElement('meta');
  theme.name = 'theme-color';
  theme.content = '#526B3D';
  document.head.appendChild(theme);
} catch {
  /* Manifest support is optional; the app still runs. */
}

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

/* First-screen timing is stored locally for the performance budget panel. */
if (typeof window !== 'undefined') {
  const finish = () => {
    try {
      const ms = Math.round((typeof performance !== 'undefined' ? performance.now() : Date.now()) - bootStarted);
      window.__chronicleBootMs = ms;
      localStorage.setItem('chronicle-boot-ms', String(ms));
    } catch { /* storage unavailable */ }
  };
  if (typeof requestAnimationFrame === 'function') requestAnimationFrame(() => requestAnimationFrame(finish));
  else setTimeout(finish, 0);
}

/* Referrer policy is also sent as a header in production. */
try {
  const referrer = document.createElement('meta');
  referrer.name = 'referrer';
  referrer.content = 'strict-origin-when-cross-origin';
  document.head.appendChild(referrer);
} catch { /* optional */ }

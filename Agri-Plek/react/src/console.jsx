// Compatibility barrel. The implementation now lives in focused files:
// - src/pages/account/ProfilePage.jsx
// - src/pages/account/SettingsPage.jsx
// - src/components/ProductEditor.jsx
// - src/pages/seller/SellerPages.jsx
// - src/pages/owner/OwnerPages.jsx
// - src/utils/consoleUtils.js

export { AccountView } from './pages/account/ProfilePage.jsx';
export { SettingsView } from './pages/account/SettingsPage.jsx';
export { ProductEditor } from './components/ProductEditor.jsx';
export { SellerViews } from './pages/seller/SellerPages.jsx';
export { AdminViews } from './pages/owner/OwnerPages.jsx';

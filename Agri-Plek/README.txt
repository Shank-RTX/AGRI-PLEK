Agri-Plek
=========

Contents
- react/         React + Vite source for The Agricultural Chronicle (Agri-Plek)
- mobile-views/  Standalone single-file HTML demos (open in a phone/desktop browser)

Run the React app (on a PC)
1. Install Node.js (LTS).
2. Open a terminal in react/
3. npm install
4. npm run dev
5. Open the local URL shown by Vite (e.g. http://localhost:5173)

Test on a real phone (same Wi-Fi)
1. Run: npm run dev
2. Find your PC local IP (e.g. 192.168.x.x)
3. On the phone browser open: http://<PC-IP>:5173

Build a standalone file
1. npm run build
2. Open react/dist/index.html (or regenerate demo files with: node scripts/make-phone-files.mjs <output-dir>)

Mobile view demo files
- AgriCloud-Chronicle-Infrastructure.html : guest/demo marketplace
- AgriCloud-Buyer-Infrastructure.html     : signed-in farmer demo (offline page)
- AgriCloud-Seller-Infrastructure.html    : signed-in provider demo (growth)
- AgriCloud-Owner-Infrastructure.html     : signed-in owner demo (infrastructure & quality console)

Notes
- The app is offline-first and stores demo data in browser localStorage.
- Demo sign-in accounts are shown on the in-app login screen.
- These standalone HTML files can be opened directly for quick mobile checks.

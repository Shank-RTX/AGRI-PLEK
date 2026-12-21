# The Agricultural Chronicle — React port

Single-page React + Vite port of the editorial agriculture tools marketplace.

## Run on Termux / mobile

```bash
cd Agritech/apps/chronicle-react
npm install
npm run dev
```

Open the printed `http://localhost:5173` address in your browser. The dev server binds to all interfaces, so you can also open it from another device using your phone's LAN IP.

## Build a standalone phone file

```bash
npm run build
```

The build is inlined into a single self-contained file:

```text
dist/index.html
```

It contains the React bundle, CSS and all four photographs, so it works offline when opened straight from shared storage.

## Phone demo files

Fresh copies are written to shared storage after each build so the browser does not reuse an older cached page:

- `AgriCloud-Chronicle-Infrastructure.html` — starts as a guest, with the directory, discovery, assistant, Tool Passports and offline pack, plus the owner infrastructure console
- `AgriCloud-Buyer-Infrastructure.html` — pre-signed-in farmer demo opening on the offline page, showing what the marketplace caches and what only the external tool can do
- `AgriCloud-Seller-Infrastructure.html` — pre-signed-in provider demo opening on Growth & monetisation, whose records feed the infrastructure checks
- `AgriCloud-Owner-Infrastructure.html` — pre-signed-in owner demo opening on Infrastructure & quality: schema, API contracts, access control, search, analytics, notifications, backups, monitoring and self-checks

The three role files add a small demo bootstrap that restores that demo account on load. The main guest file is the one to share or open when you want to walk through registration, verification and onboarding. Regenerate all four after a build with `node scripts/make-phone-files.mjs [output-dir]`.

## Marketplace discovery

Phase 2 turns Browse into the full Explore directory:

- twelve categories, each with subcategories, in a category and subcategory browser
- free-text search across tool names, categories, descriptions, crops and farm problems
- advanced filters for price band, crop, location / region, language, compatibility and pricing model
- sort by popularity, recently added, price, rating or name
- tool pages with screenshot previews, a guided demo storyboard, pricing plans, access links (website, download, installation, documentation, demo), full specifications and provider details
- free, freemium, paid and subscription pricing models shown consistently on cards, detail pages and comparisons
- featured, recently added and popular sections on the homepage; popularity uses views, saves, carts and completed orders recorded on this device
- directory links such as `#/browse`, `#/categories` and `#/product/rootsense` all work from the offline file

The catalogue starts with 27 sample tools spanning every category, with provider metadata, crop / region / language coverage, previews and access links.

## Farmer discovery

Phase 3 helps a farmer who knows the problem but not the product name:

- **Problem desk** at `#/problems` — describe yellow leaves, a water leak or a missing buyer in plain words. A local vocabulary maps farmer wording onto listing language, rare words count for more than generic ones, and no-internet or low-budget wording changes the ranking. The desk shows what it understood (“Reading this as…”) plus a reason and any caution for each tool. Long sentences typed into the home search open the problem desk automatically
- **Agricultural Tool Finder** at `#/finder` — six questions cover farm type, crops and livestock, the problem, internet reliability, language and budget; the shortlist is scored only from each listing's own metadata
- **Tools for your farm** at `#/for-you` — personalised picks from the signed-in farm profile, plus crop-based, livestock-based and location-based discovery
- offline-first ranking and two Explore filters, **Works fully offline** and **Device**, alongside the existing price, crop, region, language and pricing filters
- editable comparison tray for two to four tools, with side-by-side specs, connectivity, devices, languages, regions, best-for and cautions
- alternative suggestions on every product page, chosen from shared category, crop, livestock and problem tags with a reason for each match

The matching helpers live in `src/marketplace.js` and use real listing fields (`farming`, `livestock`, `problemTopics`, `offlineLevel`, `languages`, `regions`, platforms and price). No suggestion is invented by a language model.


## Trust, quality and tool passports

Phase 4 helps a farmer judge whether a tool is legitimate, works, fits their devices and suits their farm before buying or installing:

- **Tool Passport** on every product page — supported devices, operating systems, internet requirement, offline capability, data consumption, languages, pricing, target farming activities, crops, livestock, provider information, verification status and last update date
- **Two separate verification tracks** — a technical check covers installation, access links and technical claims; an expert agronomic review covers the farming advice. A tool can be technically verified without its recommendations having been reviewed
- **Provider identity verification** — confirms the trading name, support contact and listing history. It is deliberately shown as an identity check only; it is not a scientific validation of agronomic advice
- **Tool availability** — Active, Under Maintenance, Unavailable and Discontinued. Unavailable tools keep their passport and update history visible, but buying and new installations are paused
- **Tool update history** — version numbers, release dates and release notes on the passport, published from the owner console
- **Ratings and reviews** — approved buyer reviews stay public; readers can report an inappropriate or misleading review, and the owner can keep or remove it
- **Report a tool** — broken links, misleading information, unsafe or unproven advice, availability problems and other issues are queued for owner moderation
- **Saved tools, My tools and Recently viewed** — recently viewed tools are recorded on this device and surfaced on the home page and at `#/recently-viewed`
- **Owner Trust & reports** at `#/owner/trust` — set availability, run the technical and agronomic checks separately, verify or suspend provider identities, publish release notes, resolve tool reports and moderate reported reviews

Phase 4 state is local and persists in localStorage under `chronicle-tool-verification`, `chronicle-tool-availability`, `chronicle-tool-updates`, `chronicle-tool-reports`, `chronicle-review-reports` and `chronicle-recently-viewed`. The trust model lives in `src/phase4.js`, with buyer-facing passports in `src/components/ToolPassport.jsx` and the owner console in `src/pages/owner/TrustPage.jsx`.


## Provider and developer ecosystem

Phase 5 lets developers, companies, universities and NGOs publish and maintain their own tools:

- **Provider dashboard** at `#/seller` — listings, submissions, views, orders and quick actions in one place
- **Organisation management** at `#/seller/organisation` — company, university or NGO profile with registration number, contacts, focus crops, regions, support hours and description
- **Submit a tool** at `#/seller/submit` — a five-step wizard (basics, details, media, pricing & access, review) instead of one enormous form. Progress and drafts are saved locally, and a draft can be resumed from My submissions at any point
- **My submissions** at `#/seller/submissions` — track drafts, pending submissions, approvals, returned listings and rejected applications with the reviewer note
- **Tool management** at `#/seller/listings` — open a listing in the wizard to edit details, pricing, media and access links, record releases and archive listings
- **Version management** — version number, release date and changelog notes recorded on the listing and surfaced in the buyer update history
- **Provider analytics** at `#/seller/analytics` — views, saves, cart adds, orders and review counts per tool
- **Review management** at `#/seller/reviews` — read buyer feedback and save a factual provider response
- **Verification centre** at `#/seller/verification` — submit business registration, tax, certification or research documents. This verifies provider identity only; it never substitutes for an agronomic review
- **Provider support** at `#/seller/support` — send a request to the platform administrators and read replies
- **Developer documentation** at `#/seller/docs` — submission standards, review outcomes, trust rules and integration guidance

The submission workflow is account → organisation profile → multi-step submission → media, pricing and access links → owner review → approved, returned for corrections or rejected → public discovery → analytics and maintenance. The owner reviews provider submissions in the ordinary Review queue at `#/owner/review`, where approving publishes the tool, returning sends it back for corrections, and rejecting keeps it out of the directory.

Phase 5 state is local and persists in localStorage under `chronicle-provider-submissions`, `chronicle-provider-org`, `chronicle-provider-verification-docs`, `chronicle-provider-support` and `chronicle-provider-versions`. Submission data and transformations live in `src/phase5.js`; the provider workspace is `src/pages/seller/SellerPages.jsx`.


## Learning, community and agricultural knowledge

Phase 6 makes the Chronicle a place to learn and collaborate, not just browse listings:

- **Learning centre** at `#/learn` — tutorials, step-by-step tool guides, video demonstrations, agricultural articles and curated expert recommendations
- **Toolkits / collections** at `#/toolkits` — Smallholder Starter, Maize Farming, Livestock Management, Water Conservation and Digital Farm Management kits, each linking to real catalog tools and shareable as a collection
- **Community discussions** at `#/community` — farmers and extension officers post questions and replies
- **Unmet Needs Board** at `#/needs` — farmers post problems that lack a digital solution; the community can upvote them and developers can respond
- **Developer Opportunity Board** at `#/opportunities` — unmet needs ranked for developers/universities/organisations, with a direct path into the provider submission workflow
- **Extension officer mode** at `#/extension` — build a recommended tool list for a farming group and share it; the mode shares recommendations only and does not track individual farmer resource usage
- **Sharing** — tutorials, articles, toolkits, discussions, needs and extension packs generate copyable share text/links

Phase 6 state is local and persists in localStorage under `chronicle-discussions` and `chronicle-needs`. Seed content and helpers live in `src/phase6.js`; the buyer-facing knowledge UI is `src/pages/buyer/KnowledgePage.jsx`.



## Administration and marketplace governance

Phase 7 gives administrators a complete governance console at `#/owner`:

- **Dashboard** — revenue, live listings, pending approvals, providers and open trust reports, plus provider submissions and the review queue
- **User management** at `#/owner/accounts` — verify emails, suspend/reactivate accounts, change roles and provision administrators. Provider and organisation permissions stay separate from administrator permissions
- **Role management** — a role permission matrix documents what administrators, providers, farmers and organisations may each do
- **Provider management** at `#/owner/providers` — verify or suspend providers
- **Tool approval** at `#/owner/review` — approve provider submissions (which publishes the tool), return for corrections, reject, and moderate pending listings and reviews with an optional reviewer note
- **Category management** — add, rename, re-count and remove categories from the Catalog view
- **Review moderation** — approve or remove reviews, and resolve reported reviews in the Trust console
- **Content management** at `#/owner/content` — publish or hide articles and manage tutorials and toolkits that feed the buyer Learning centre
- **Featured content** at `#/owner/placements` — order Recommended, Trending, Best sellers and New arrivals
- **Complaints & disputes** at `#/owner/complaints` — log complaints, investigate, resolve with a note, reopen, and export
- **Reports & analytics** at `#/owner/reports` — views, orders, revenue, community engagement, category adoption and top tools, with CSV exports
- **Audit logs** at `#/owner/audit` — a traceable record of approvals, rejections, role changes, suspensions, verification, content and moderation actions, exportable as CSV
- **Platform settings** at `#/owner/settings` — publication identity, approval rules and owner controls
- **Notifications management** at `#/owner/announcements` — draft, send and remove announcements by audience; sent messages reach matching active accounts
- **Verification management** at `#/owner/trust` — technical, agronomic and identity verification, availability and trust reports
- **Unmet needs management** — hide or restore farmer requests and mark them reviewed from the Review queue

Every sensitive action writes to the audit log with actor, action, target, detail and timestamp. Approval, rejection and account decisions are therefore traceable and can be exported for a review or appeal.

Phase 7 state persists in localStorage under `chronicle-audit`, `chronicle-complaints`, `chronicle-announcements`, `chronicle-articles`, `chronicle-tutorials` and `chronicle-toolkits`. Seed data and the permission matrix live in `src/phase7.js`; the console is `src/pages/owner/OwnerPages.jsx`.


## Advanced discovery, growth and monetisation

Phase 8 adds advanced discovery, partnerships and a deliberately lightweight revenue model. Farmer access stays free: providers pay for visibility, insight and distribution only.

- **Intelligent recommendations** at `#/for-you` — the existing profile, crop, livestock, region and language scoring is joined by a “Because of your activity” section that explains picks from recently viewed, saved and library tools. Sponsored tools never replace organic picks
- **AI Tool Assistant** at `#/assistant` — describe a farm problem in everyday language. The assistant uses the same on-device, rule-based matcher as the problem desk, shows why each tool matched, answers in the chosen South African language where labels exist, and stores recent questions only on this device. It never invents a tool
- **Natural-language search** — the top search box sends sentences to the problem desk, where crops, symptoms, constraints and South African farm words such as *mielies*, *inkomo*, *amanzi* and *isomiso* are understood. Short keyword searches stay in the directory
- **Multilingual experience** — a language selector in the More sheet covers English, Afrikaans, isiZulu, isiXhosa, Sepedi, Setswana, Sesotho, Xitsonga, siSwati, Tshivenda and isiNdebele. Buyer bottom tabs, search placeholder, assistant controls and free-access messaging translate where copy is available
- **Advanced analytics** at `#/seller/growth` and `#/owner/growth` — a discovery-to-usage funnel (product opens → saves → cart adds → orders), save/cart/usage rates and referral-source reporting
- **Provider subscriptions** — Free, Growth and Institution plans. Plan changes are simulated local activations with no card data captured. A provider only upgrades when the catalogue is already delivering value
- **Featured placements** — providers can sponsor their own tools; owners can mark or remove sponsored listings. A gold “Sponsored” label is always shown on the card and sponsorship never changes organic ranking or editorial slots
- **Referral tracking** — product opens and assistant answers record local referral entries with source and kind, then roll up into provider and owner referral reports
- **Payment integration** — payment is intentionally lightweight. Provider-hosted payment links (for example PayFast) are represented as integrations; the Chronicle never stores card details, and plan activation is a local simulation until demand is validated
- **Partner API** — scoped demo keys at `#/seller/growth` with catalog, analytics, referral, toolkit and leads scopes, copy/reveal, rotate and revoke. Owners can rotate or revoke any key at `#/owner/growth`. Example `curl` requests are shown, but no real server is called
- **Bulk distribution** — Institution plan users log toolkit sends by WhatsApp, SMS, USSD, CSV or QR poster, with audience and recipient counts. The distribution log is visible to the institution and the owner
- **Offline PWA experience** at `#/offline` — install guidance, standalone-mode detection, live network status and a local offline pack that snapshots the catalogue, saved tools and library. A runtime web manifest is injected by `src/main.jsx` so the single-file build can be installed where the browser supports it
- **External integrations** — weather feeds, SMS, learning (Moodle) and provider-hosted payment links can be connected or paused in the provider desk; owners can enable or pause them platform-wide
- **Institutional accounts** — the Institution plan and organisation accounts support seats, toolkit distribution and partner exports. A sample cooperative and university extension unit appear in the owner console
- **Developer opportunity analytics** — unmet needs are analysed by open count, upvotes, replies, crop and region in both the provider and owner growth desks, with a direct path to propose a solution through the submission wizard

Phase 8 state persists in localStorage under `chronicle-provider-plans`, `chronicle-sponsorships`, `chronicle-referrals`, `chronicle-assistant-log`, `chronicle-partner-keys`, `chronicle-integrations`, `chronicle-institutions`, `chronicle-distributions` and `chronicle-offline-pack`. Seed data and analytics helpers live in `src/phase8.js`; the new surfaces are `src/pages/buyer/AssistantPage.jsx`, `src/pages/buyer/OfflinePage.jsx`, `src/pages/seller/GrowthPage.jsx` and `src/pages/owner/GrowthPage.jsx`.

## Infrastructure and quality

Phase 9 turns the single-file demo into an inspectable model of the production stack. Everything remains local: there is no server, no real email or SMS delivery, no card processing and no cloud model. The owner console at `#/owner/infrastructure` documents and exercises the same contracts a deployed backend would implement, so the behaviour can be tested offline.

- **Database architecture** — 27 local tables with purpose, sensitivity, retention and relationship rules. Each table maps to a real localStorage key, so the console can show live row counts alongside the schema
- **Marketplace API** — 23 documented endpoints across health, catalog, discovery, reviews, orders, providers, analytics, notifications, operations, developer, offline and governance. The API console builds a simulated response from the current device records and logs the status and latency
- **File storage** — four buckets for tool images, demo videos, private verification documents and backup exports, each with MIME types, size limits, visibility, retention and validation rules
- **Role-based access** — a protected-resource matrix for buyer, provider, organisation and owner, plus the Phase 7 permission matrix. Sign-in lockout, salted hashes, email verification, session expiry and secret handling are summarised honestly
- **Search infrastructure** — a real local inverted index with weighted fields (name, category, crops, problems, offline notes and more), index metadata, rebuild control and a live test box
- **Analytics events** — a typed event schema (`tool.viewed`, `tool.saved`, `tool.cart_added`, `search.performed`, `assistant.answered`, `order.placed`, `review.submitted`, `auth.login`, `provider.plan_changed`, `notification.queued`) written by the buyer and provider flows to `chronicle-analytics-events`
- **Notifications** — email, SMS and in-app templates with an outbox, retry for failures and a send-queue action. Orders queue a receipt in addition to the existing in-app notification
- **Security** — rate-limit policy for sign-in, registration, reviews, reports, assistant questions, partner API and backup restore, plus the production security headers and their purpose
- **Backup and recovery** — on-device snapshots with checksums, five-snapshot retention, download, paste-to-import, checksum verification before restore and a recovery runbook
- **Testing** — the 19 jsdom suites are listed with layer and coverage in the console. `phase9-flow.js` covers the new console, API simulator, index, analytics, outbox, backup/restore, self-check and offline distinction
- **Accessibility** — skip link, visible focus ring, `aria-current` navigation, a labelled More sheet that closes on Escape, `aria-live` toasts, labelled table cells and reduced-motion support
- **Performance** — the console measures boot time, single-file size, estimated gzip, DOM nodes, storage footprint, device memory and cores against a stated budget. Images lazy-load and the assistant stays on-device
- **Deployment and monitoring** — static hosting behind a CDN with HTTPS/HSTS, no secrets in the bundle, a documented release and rollback path, environment-variable notes, and a local monitor log for unhandled errors and rejected promises
- **Offline distinction** — the buyer offline page and every product page now separate *Chronicle marketplace offline access* (cached listing text, prices, passports, saved tools, on-device assistant) from *the external tool’s own offline capability* (full, partial or online only). Caching a listing never makes the provider’s app or hardware work offline

Phase 9 state persists in localStorage under `chronicle-analytics-events`, `chronicle-notification-outbox`, `chronicle-search-index`, `chronicle-api-calls`, `chronicle-self-check`, `chronicle-backups`, `chronicle-monitor` and `chronicle-boot-ms`. Schema, API, security, backup, quality and monitor helpers live in `src/phase9.js`; the console is `src/pages/owner/InfrastructurePage.jsx`.


- `src/App.jsx` — role-aware app shell that wires the pages together, with accounts, sessions, cart, wishlist, checkout and live field data
- `src/auth/` — offline credential hashing, seeded accounts, role rules, verification / reset codes and session helpers
- `src/components/` — shared app bar, bottom navigation, More sheet, product card, cart drawer, toasts, review dialog and listing editor
- `src/pages/auth/` — sign in, registration, email verification, password recovery and role-specific onboarding
- `src/pages/buyer/` — Home, Browse, Categories, Problem desk, Tool Finder, Tools for your farm, AI Tool Assistant, Offline & install, Top tools, Product, Library, Saved, Recently viewed, Learning/Community/Needs/Extension knowledge page, Orders, Field Notes, Equipment, Reports and Sell pages
- `src/pages/seller/` — provider dashboard, organisation profile, submission wizard, submissions, tool management, analytics, review management, verification, support, developer docs and Growth & monetisation
- `src/pages/owner/` — governance dashboard, catalog and categories, tool approval, Trust &amp; verification, orders, provider management, accounts &amp; roles, content management, featured placements, Monetisation &amp; partnerships, Infrastructure &amp; quality, complaints, reports, audit logs and announcements
- `src/pages/account/` — shared profile and settings pages with password, language, notification, privacy and logout controls
- `src/hashRouter.js` — offline-friendly hash URLs for Back / Forward navigation, including `#/assistant`, `#/offline`, `#/recently-viewed`, `#/learn`, `#/toolkits`, `#/community`, `#/needs`, `#/opportunities`, `#/extension`, `#/seller/submit`, `#/seller/growth`, `#/seller/verification`, `#/owner/growth`, `#/owner/infrastructure`, `#/owner/content`, `#/owner/complaints`, `#/owner/reports`, `#/owner/audit`, `#/owner/trust`, `#/login`, `#/signup` and `#/onboarding`
- `src/console.jsx` — compatibility barrel for the older import path
- `src/data.js` — products, categories and subcategories, Phase 3 discovery metadata (farming type, livestock, offline level, best-for / not-for), provider details, pricing plans, access links, orders, reviews, placements, usage stats, preferences and sensor data
- `src/marketplace.js` — search, filtering, sorting, popularity, problem search, recommendation scoring, crop / livestock / location discovery and comparison helpers
- `src/phase4.js` — tool passport fields, technical and agronomic verification, provider identity records, availability, update history, report reasons and trust labels
- `src/phase5.js` — submission wizard steps, draft transformations, organisation, verification documents, support tickets and provider release history
- `src/phase6.js` — tutorials, articles, expert recommendations, toolkits and community needs seed data
- `src/phase7.js` — audit entries, complaints, announcements and the role permission matrix
- `src/phase8.js` — language copy, subscription plans, sponsorships, referrals, partner API keys, integrations, institutions, funnels, opportunity analytics and distribution helpers
- `src/phase9.js` — storage schema, API catalogue and response builder, file buckets, access matrix, search index, analytics events, notification templates and outbox, rate limits, security headers, backups and checksums, monitoring, quality checklist, performance budget and the offline distinction model
- `src/components/ToolPassport.jsx`, `ReportDialog.jsx` — buyer-facing passport and tool / review reporting
- `src/usePersistentState.js` — JSON-backed localStorage persistence for marketplace edits
- `src/ui.jsx` — shared currency, pricing, status and form helpers
- `src/styles.css` — editorial newspaper / app-bar styling plus auth, onboarding, marketplace filters, product previews and back-office console styling
- `src/assets/` — documentary photographs from Wikimedia Commons (CC BY-SA, credited in the footer)
- `scripts/make-phone-files.mjs` — writes the guest and role demo HTML files from `dist/index.html`

## Accounts, roles and access

Visitors can browse the directory, categories, top tools and approved reviews without an account. Saving, buying, reviewing, opening the library, field notes and selling all require a signed-in account with a verified email.

Public registration offers three paths:

- **Farmer** — buyer app, library, orders, reviews and the farm workspace
- **Provider** — seller desk plus buyer preview; can publish listings
- **Organisation** — buyer app with cooperative / NGO / agribusiness profile fields

**Administrator** access is never offered on the public form. It is seeded for this demo and can only be provisioned by an existing owner from **Owner console → Accounts & access**.

Demo accounts on this device (also listed inside the sign-in screen):

| Role | Email | Password |
| --- | --- | --- |
| Farmer | `jordan@greenfields.example` | `farm2026` |
| Provider | `provider@agrosense.example` | `provider2026` |
| Organisation | `org@greenfields.example` | `org2026` |
| Owner | `owner@chronicle.example` | `owner2026` |

Phase 1 account features:

- sign up, sign in, sign out, forgot / reset password and email verification with a demo six-digit code
- three-step onboarding tailored to farmer, provider or organisation
- salted, stretched password hashes (pure-JS SHA-256 so the offline build works without `crypto.subtle`)
- 30-day local sessions, five-attempt login lockout and single-use verification / reset codes
- account profile with verification badge, avatar colour, photo upload and role-specific fields
- account settings for password, language, currency, units, notifications and privacy
- account-scoped notifications with unread counts and mark-as-read
- owner account management: verify email, change role, suspend / reactivate and provision administrators
- role-based navigation: farmers stay in the buyer app, providers can open the seller desk, owners can open all three

Security note: this is an offline, single-device sample. Everything lives in the browser's localStorage and email delivery is simulated. A production deployment must move credentials, sessions and code delivery to a server.


## Roles and back office

The profile avatar opens the More sheet, where the visible role switch moves between the desks your account can open:

- **Buyer** — the Play Store-style marketplace app: Home, Browse, Top tools, Saved, My tools
- **Seller** — provider desk with listings, orders, drafts, provider settings and a Growth & monetisation desk for plans, sponsored placements, referrals, partner keys and bulk distribution
- **Owner** — the hidden-in-plain-sight governance console: dashboard, catalog and categories, tool approval, Trust & verification, order ledger, provider management, users & roles, content management, featured placements, Monetisation & partnerships, complaints, reports, audit logs, announcements and platform settings

Farmers and organisations only see the Buyer desk. Providers see Buyer and Seller. Administrators can open all three. Disabled role buttons explain the restriction.

Buyers can write a review from a tool detail page when that tool is saved, bought or in My tools. The Review buttons in Saved tools, My Library and My orders open a review dialog with a star rating, a review box and the tool's approved reviews, so buyers stay on the page they started from. Reviews are submitted to the owner review queue for approval; approved reviews appear publicly on the product page.

Role and all marketplace edits persist in localStorage on the phone. Owner changes are connected to the buyer app:

- editing or archiving a listing updates the directory and product detail
- approving a seller draft publishes it for buyers
- approving a review publishes it on the product page
- approving a provider submission publishes the tool; returning it sends the draft back for corrections
- setting availability or verification on a tool updates its Tool Passport, card badge and buy button
- publishing a release note adds an entry to the buyer's update history
- resolving a tool report or removing a reported review updates the buyer-facing record
- changing Recommended / Trending / Best sellers placements changes the buyer front page
- adding a sponsorship shows a “Sponsored” label on the buyer card without changing organic rank
- changing a provider plan updates the provider desk and the owner subscription report
- rotating or revoking a partner key updates the owner API table
- editing the publication tagline changes the buyer hero
- checkout creates an order visible in My orders and the owner ledger, and unlocks the tool in My tools

## Notes

- Buyer bottom tab bar: Home, Browse, Top tools, Saved, My tools. Seller and Owner get their own bottom navigation.
- Navigation uses hash URLs such as `#/browse`, `#/problems`, `#/finder`, `#/for-you`, `#/assistant`, `#/offline`, `#/recently-viewed`, `#/product/rootsense`, `#/owner/catalog`, `#/owner/trust` and `#/seller/listings`, so Back and Forward also work from the offline HTML file. Auth screens use `#/login`, `#/signup`, `#/forgot`, `#/verify` and `#/onboarding`.
- **My profile** is available in the avatar menu for signed-in accounts. It edits display name, phone, farm/business, location, bio, avatar colour or photo, plus farmer / provider / organisation fields. The initials in the app bar update automatically.
- Settings saves language, currency, units, default category, notification preferences, privacy choices and edition, and includes password change, sign out and demo reset.
- Account sessions, credential hashes, notifications and marketplace edits persist in localStorage. Clear the site data or use **Reset all demo data** to start again.
- The main phone file opens as a guest. Use the demo accounts panel on the sign-in screen to explore the farmer, provider, organisation or owner experience.
- No backend or API is required — everything works from the single offline HTML file. Partner API, payment, weather, SMS and LMS integrations are realistic local simulations, not live services.
- Use **Reset all demo data** in Settings or Console settings to restore the shipped sample marketplace.
- Photography: Emmanuel Ssekaggo, Kuza Kilimo, Munu-Muti and Gerry Lewis via Wikimedia Commons (CC BY-SA).

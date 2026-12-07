# Feast Republic implementation status

Updated 6 December 2026. The React frontend now runs in API mode against the Django backend and Supabase PostgreSQL. The approved cream/red/charcoal/gold design and Nigerian-food hero are preserved. Public deployment and live payments remain outside the authorized work.

## Installed structure

- Frontend: `/Users/Jerry/Feast` — shared components, layouts, feature pages, services, hooks, stores and utilities.
- Backend: `/Users/Jerry/Documents/Backend Project Folders/Feast Republic Backend sys` — `config`, ten domain apps, shared `common` utilities, migrations, tests and management commands.
- Workspace: `/Users/Jerry/Documents/ChatGPT/Feast Republic` — pointers and verification screenshot. No monorepo move was performed.

## Implemented functionality

| Area | Implementation |
|---|---|
| Authentication | Registration, login/logout, HttpOnly JWT cookies, CSRF bootstrapping, refresh rotation/blacklisting, password changes/reset tokens, active-account and password-revocation checks |
| Accounts | Own profile, addresses, favourites, current-price reordering, order history/details, payment recovery and cancellation before preparation |
| Menu | Categories, reusable option groups, prices and promotions, availability/publication, historical-safe meal archive, validated Supabase image uploads and replaced-image cleanup |
| Cart | Guest local bag, authenticated merge/replacement, customization fingerprints, quantity and selection validation, authoritative server pricing |
| Checkout | Guest and account orders, delivery coverage/fees, restaurant hours and pause control, atomic discount reservations, idempotent order creation and historical snapshots |
| Payments | Paystack test initialization, authenticated/session-authorized verification, amount/currency/reference validation, signed webhooks, duplicate-event and duplicate-payment safeguards |
| Orders/delivery | Paid-only fulfilment, valid status transitions/history, kitchen/dispatch permissions, assignments and dispatch/completion timestamps, private guest ownership and restricted token tracking |
| Refunds | Review records, explicit administrator submission, provider confirmation, selected payment attempt, duplicate-payment review and guards against resubmission after ambiguous timeouts |
| Administration | Live dashboard, menu/category/options/zone/promotion CRUD, staff roles/permissions, customers, payment-attempt records, notifications, settings and audit log |
| Reports/files | Verified-payment/refund analytics, CSV reports with formula escaping, authorized paid PDF receipts and backend OpenAPI schema |
| Operations | Email outbox/retry, payment reconciliation, abandoned-order expiry, non-destructive catalogue seeding and private administrator-password commands |

The catalogue contains 16 illustrative Nigerian meals. Existing records are preserved when seeding is repeated. Supabase PostgreSQL migrations are applied. Django tables have row-level security and public API-role access revoked; anonymous Data API access to orders returned HTTP 401. Supabase Storage uses `meal-images`, not Cloudinary. Only the backend holds database, storage-server and Paystack secrets.

Development uses the Supabase transaction pooler on port 6543, disabled prepared statements/server-side cursors and connections closed after requests. This fixes the session-pool exhaustion found during concurrent browser requests.

## Verification evidence

- Backend: 20 automated tests pass. Coverage includes registration/session revocation, anonymous CSRF enforcement, guest ownership/tracking privacy, tampered totals, order idempotency, unavailable meals/zones, required/foreign customizations, cart merge and duplicate-line quantity preservation, address isolation, menu CRUD/archive/history, promotion reservations, payment amount checks/retries, signed duplicate webhooks, staff restrictions, fulfilment transitions, refunds, PDF/CSV and image rejection.
- Frontend: ESLint passes, 74 Vitest tests pass and the production build passes. Tests include demo flows/routes plus credentialed API errors/refresh, guest CSRF initialization and paginated reads with destination validation and synchronized cart-line identity.
- Django system checks pass; migration drift check reports no changes. OpenAPI validates with zero errors; minor inference warnings remain for generic action/path documentation.
- Real Supabase connection, additive migrations, catalogue seed and requested owner-account preparation succeeded.
- Browser: API-backed menu and meal details, add-to-bag, guest checkout, live delivery zones and calculated ₦1,900 total for ₦400 water plus ₦1,500 delivery; real test-operator login, live dashboard and 16-meal administration table.
- Real HTTP API reads passed for current user, dashboard, menu, orders, payment attempts, reports, settings, staff, customers, notifications and audit logs. Guest checkout validation and order creation returned HTTP 200/201.
- Paystack accepted the configured test key and created a real test authorization URL. The initial smoke request used a reserved `.invalid` test email, which Paystack rejected; retry with `test@example.com` succeeded. No card was charged and no successful external payment/webhook/refund is claimed.
- Supabase upload, public WebP delivery and image conversion passed with a generated 32×32 test image; that image was removed afterwards.
- The temporary verification operator is disabled and the identified unpaid integration order is cancelled after testing. The owner account remains separate and requires a privately chosen password.

## Remaining external acceptance and configuration

1. Set the owner password privately with `python manage.py set_admin_password your-admin-email@example.com`, then use `/admin/login`.
2. Email currently uses Django's console backend. Configure SMTP and a verified sender before expecting real password-reset, invitation or order emails.
3. Complete a Paystack test-card payment in the provider UI and verify a publicly delivered signed webhook and refund callback. Automated payment success/failure tests use mocks; initialization alone is not a completed payment.
4. A public HTTPS webhook address, deployment hosts, production routing/CORS/CSRF/cookies and a scheduler must be configured when deployment is authorized. The development server and local in-memory throttles are not a production multi-worker setup; use a shared cache/rate limiter there.
5. Restaurant contact details, operating hours, prices, delivery coverage, policies and illustrative imagery require owner approval before launch. The kitchen enforces configured hours even during local testing.

No live payments, public deployment, database reset or real email delivery was performed. See the backend README for setup, dependencies, maintenance commands and architecture explanations.

## GitHub preparation cleanup — 6 December 2026

Removed unused Vite starter assets and icon sprite, the abandoned backend JavaScript Supabase client/package files and its Node dependencies, and generated tool caches. Moved food-image provenance from public website files into `docs/assets/IMAGE_PROVENANCE.md`. Updated setup instructions and Git exclusions. Preserved migrations, seed data, tests, active imagery, local credentials, installed runtime dependencies and the local SQLite database. Frontend and backend source folders remain separate.

Cleanup verification: frontend lint, all 74 frontend tests and production build passed; all 20 backend tests, Django system checks and migration drift checks passed. Git inclusion audit found zero local-secret matches or credential patterns in candidate source files. Both private environment files are excluded and both `.env.example` templates are included. Neither source folder is initialized as a Git repository yet; no push was performed.

## Hosted frontend origin

The user supplied https://feast-republic.vercel.app as the deployed frontend. Local frontend VITE_SITE_URL and backend FRONTEND_URL now use that origin; CORS and CSRF trust include it while retaining localhost development access. Production API routing is pending the Render backend URL. Local ignored env-file changes do not update the Vercel or Render dashboards automatically. No deployment or credential rotation was performed in this update.

## UI icon consistency

Replaced decorative Unicode asterisks, arrows and testimonial stars throughout the header/brand, homepage, offers, authentication artwork and footer with the shared Lucide SVG icon component. Copyright and registered-trademark marks remain text. Source scan found no remaining emoji-style UI glyphs. Lint, all 74 frontend tests and the production build passed; desktop and 390-pixel mobile homepage rendering were visually checked using an isolated demo preview. No public deployment was performed.

## Live authentication repair — 7 December 2026

Live investigation confirmed that /api/v1/health/ on the Vercel domain returned the SPA HTML with HTTP 200. Added an external /api rewrite to the supplied Render backend ahead of the SPA fallback and disabled browser caching for API responses. The API client now rejects HTML, malformed/empty JSON and invalid collection shapes rather than treating deployment errors as successful requests. Frontend lint, 77 tests and production build passed. Render separately returned a DisallowedHost debug page; the backend now automatically accepts its trusted RENDER_EXTERNAL_HOSTNAME and forces DEBUG=False on Render, with a deployment regression test. All 21 backend tests, system checks and migration drift checks passed locally. Live deployment and authentication acceptance are recorded below after verification.

### Live repair acceptance

The fixes were pushed to the existing main branches and deployed to the existing services. Frontend functional fixes: 8cc6859 and f380f76; backend fixes: 5a9cde5 and 16f5a09. The API rewrite explicitly captures trailing slashes, which live testing showed the initial wildcard did not forward. Pagination now emits relative links so requests continue through the authenticated frontend proxy.

Verified on https://feast-republic.vercel.app: health/CSRF/menu return JSON; secure CSRF cookies; invalid login returns 401; temporary customer registration returns 201; successful login and auth/me return the same account; access/refresh cookies are Secure, HttpOnly and SameSite=Lax; customer orders, addresses, favourites, cart and notifications return 200; customer access to administrator orders returns 403; refresh rotation and logout pass. Browser sign-in reached account/orders, the saved-address page loaded, and browser logout returned to login. The temporary test account was disabled and its credential file removed.

Thirteen public page routes returned HTML 200; health, menu, categories, options, zones, offers and restaurant endpoints returned JSON 200. Paginated menu links stayed under /api/v1 and the second page returned 200 through Vercel. Missing receipts returned 404; unauthenticated administration access returned 401. The requested owner administrator was confirmed active with a usable password without reading or changing its password.

Final automated verification: 77 frontend tests, frontend lint/build, 22 backend tests, Django system checks and migration drift checks pass. Production-mode check --deploy reports only two existing OpenAPI inference/naming warnings and the optional HSTS preload enrollment warning; preload was deliberately not enabled as part of this authentication repair. Python dependency verification passed. Live payment settlement/refunds and SMTP delivery were not exercised or claimed. No real orders were placed or charged during this repair.

The public debug page was disabled on Render. Credentials previously pasted into chat should be rotated privately and the affected hosting secrets updated; disabling debug does not revoke already exposed credentials.

## Responsive layout repair — 7 December 2026

Implemented a two-column mobile food grid and corrected the reproduced admin page overflow caused by positioned accessibility text escaping wide table containers. Mobile order rows render as labelled cards; shared layout containment, viewport-sized dialogs, toolbars, headings and 16px form controls improve the remaining pages. Browser audit: 50 routes across seven widths (320, 390, 430, 768, 900, 1024, 1440), plus a narrow-phone repeat: 400 checks, zero page-overflow/render failures. Food grids below 800px consistently had two columns. Mobile dialog/sidebar and food/dashboard visuals were checked. Lint, 77 tests and production build passed. See RESPONSIVE_QA.md for exact coverage and limits.

Responsive rollout acceptance: frontend commit af6c656 deployed READY to the existing Vercel production project. Live /menu at a 390px viewport displayed two 173px food-card columns, document width exactly 390px, and 16px search text. Public menu and API health returned HTTP 200. Account/admin layouts were verified using isolated populated demo fixtures; no production accounts or orders were changed for this layout audit.


## 2026-12-07 — Tracking access and checkout settings

- Added a keyboard-accessible active-order picker; five simultaneous orders can be selected independently.
  Account and guest session ownership is enforced by Django, with no customer tokens stored in browser localStorage.
- Completed/cancelled/rejected orders leave suggestions; copied links still open historical tracking.
- Confirmation and account order details expose Copy tracking link / Copy token actions, with a selectable
  link fallback when clipboard access is unavailable.
- Fixed checkout's invalid collection error: restaurant settings are a singleton API object.
- Clarified the existing fixed delivery-area fee selector. No geographic coverage or distance pricing
  was invented; the user cancelled the proposed location-based pricing implementation.
- Verification: frontend lint, 80 Vitest tests and production build passed; backend 26 tests passed,
  Django system checks and migration drift passed. OpenAPI validation reported zero errors and two
  existing warnings (favourites parameter inference and payment operation-id collision).
- Browser verification: five-order mobile demo picker, keyboard navigation, copy-link success toast,
  and API-mode checkout backed by real database reads. The restaurant settings object and both
  delivery fees loaded without the collection error or console errors at 390px. These changes have not been published to Vercel/Render. No payments were made.

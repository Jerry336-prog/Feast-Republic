# Feast Republic development

- Read `docs/PROJECT_SPECIFICATION.md`, `docs/IMPLEMENTATION_STATUS.md` and `docs/API_CONTRACT.md` before changing the product.
- Keep the existing light cream/red/charcoal/gold palette and immersive Nigerian-food homepage. User colour choices override the master prompt palette. Keep JavaScript, not TypeScript.
- This directory is the React frontend. The current user authorized Django implementation and frontend integration. Keep the separate backend folder and do not deploy publicly without authorization.
- Reuse shared components, layouts, stores and service adapters. Customer accounts are individual website pages, never a customer dashboard. Admin and staff have a separate workspace.
- Explicitly distinguish demo actions from real authentication, payments and orders. Never persist passwords, tokens or private checkout details in localStorage. Django owns all production validation, permissions, prices, payments and data writes.
- Supabase PostgreSQL and Storage are accessed through Django. API mode uses the Vite /api proxy. Demo menu/operations are centralized in Zustand. TanStack Query caches reads and invalidates after mutations. Keep React Router paths and Vercel SPA rewrites aligned.
- Run `npm run lint`, `npm test`, `npm run build`, and relevant desktop/mobile browser checks after meaningful changes. Record actual results and remaining backend dependencies in the status document.
- Use Paystack test mode only. Do not expose secrets, reset databases, remove migrations or enable live payments.

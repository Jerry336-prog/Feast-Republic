# Feast Republic API integration

The frontend `.env.local` selects `VITE_DATA_MODE=api` and `VITE_API_BASE_URL=/api/v1`. Vite forwards `/api` to Django at `127.0.0.1:8000`. Use `http://localhost:5173` consistently. Demo mode remains an explicitly labelled offline preview and is used by isolated frontend tests.

## Browser security

`auth/csrf/` sets the readable CSRF cookie before guest or account writes. Requests send credentials and `X-CSRFToken`. Access and rotating refresh JWTs live in HttpOnly cookies; passwords and tokens are never persisted in localStorage. Refreshes are coalesced, including startup session recovery. Django enforces CSRF on unsafe anonymous and authenticated requests, ownership and operational permissions independently of frontend guards.

## Resources

All paths are relative to `/api/v1/`; JSON uses frontend camelCase names. Monetary model serializers return numeric values. Standard viewsets paginate at 100 records; `requestList` follows validated same-API page links for current client-side filters.

| Area | Endpoints |
|---|---|
| Authentication | `auth/register/`, `auth/login/`, `auth/logout/`, `auth/refresh/`, `auth/me/`, `auth/password-reset/`, `auth/password-reset/confirm/`, `auth/password-change/` |
| Public catalogue | `categories/`, `menu/`, `menu/:slug/`, `menu-options/`, `delivery-zones/`, `offers/`, `restaurant/` |
| Customer data | `addresses/`, `favourites/`, `favourites/merge/`, `orders/`, `orders/:id/`, `orders/:id/cancel/`, `notifications/` |
| Cart | `cart/`, `cart/merge/`, `cart/items/`, `cart/items/:id/` |
| Checkout/tracking | `checkout/validate/`, `orders/`, `tracking/:token/`, `receipts/:id/`, `promotions/validate/` |
| Payments | `payments/initialize/`, `payments/verify/`, `payments/webhook/` |
| Administration | `admin/menu/`, `admin/categories/`, `admin/menu-options/`, `admin/delivery-zones/`, `admin/promotions/`, `admin/orders/`, `admin/customers/`, `admin/staff/`, `admin/notifications/`, `admin/settings/`, `admin/audit-logs/` |
| Operational actions | `admin/menu/images/`, `admin/orders/:id/status/`, order PATCH for assignment/dispatch notes |
| Financial reporting | `admin/payments/`, `admin/payments/:id/`, `admin/refunds/`, `admin/refunds/:id/submit/`, `admin/dashboard/`, `admin/reports/sales/`, `admin/reports/export/` |
| Other | `contact/`, `health/`, administrator-only `schema/` and `docs/` |

## Checkout and payment

Checkout submits name/email/phone/address, `zoneId`, instructions, `promotionCode`, meal IDs, quantities, notes and option selections. A UUID `idempotencyKey` identifies one checkout; reusing it with changed contents is rejected. Display totals are ignored by Django. Orders hold historical snapshots and separate order/payment states.

`payments/initialize/` takes `{order_id}` and returns an HTTPS Paystack `authorization_url` and unique reference. The callback page posts `{reference}` to `payments/verify/`. Confirmation requires a server response with `paymentStatus: PAID` and the authorized order. Verification checks the provider response, exact reference, NGN and integer-kobo amount. An unpaid callback can retry verification or resume the same order's payment. No frontend simulator is exposed in API mode.

Guest private orders and receipts require the original signed session; account orders require their owner or an administrator. The unguessable tracking token returns a restricted representation without contacts, address or preparation notes. Receipts require verified payment. Customer cancellation is allowed only before preparation; paid cancellations enter refund review.

## Cart, favourites and images

Login merges guest bag lines idempotently using the larger existing quantity for identical customizations, then debounces full replacement writes. Favourite merging is coalesced through the shared query. Checkout loads the signed-in customer's actual saved addresses. Public catalogue data revalidates current price and option rules for reordering.

Meal image upload is multipart `image` to `admin/menu/images/`. Django validates size/type/pixels, re-encodes WebP and uploads through the backend Supabase server key. The response contains `{url,key}`; the meal stores the URL and backend-derived key. Replaced images are removed after a successful database commit. Seeded `imageTile` indices keep the local illustrative food atlas until restaurant images replace them.

## Finance, roles and operations

API-mode payment pages use actual payment attempts, not fabricated transactions derived from orders. Reports use verified payment rows less provider-confirmed refunds. Refund review accepts `{order_id,payment_id,reason}`; separate submission requires `{confirm:true}`. Ambiguous submission failures are held for reconciliation rather than retried automatically.

Administrators control settings, finance, roles and menu structure. Staff receive explicit `orders`, `kitchen`, `deliveries` and/or `availability` permissions. Backend status actions enforce the relevant permission; staff availability edits cannot change prices. Sensitive management actions produce audit records.

The backend README documents environment variables, migrations, private administrator password setup, outbox retries, reconciliation and expiry commands. Production email delivery, public webhook receipt, test-card settlement and deployment acceptance remain external checks; see IMPLEMENTATION_STATUS.md.


## Active order suggestions (2026-12-07)

`GET /orders/active/` returns the existing paginated collection shape, ordered newest first.
Each row contains `id`, `number`, `token`, `status`, `paymentStatus`, `created`, and `total` only.
Authenticated customers receive their own orders plus guest orders owned by the current browser session.
Guests receive only their current session's guest orders; a new/unknown session receives an empty list.
The endpoint does not create guest sessions on reads. Responses are private and must not be cached.
Delivered, cancelled, rejected, and expired unpaid orders are excluded. The frontend refreshes every
20 seconds while the page is active. `GET /tracking/:token/` remains available for terminal orders.
`GET /restaurant/` returns one settings object, never a collection; use `request`, not `requestList`.

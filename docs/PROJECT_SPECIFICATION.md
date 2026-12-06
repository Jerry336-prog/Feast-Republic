# Finalized project context

## Current user decisions take precedence

The user approved the existing cream (#fffdf8), red (#b83823), charcoal (#29261f) and gold (#f0c885/#e7b85f) visual identity, DM Sans/Manrope typography, and the full-width Nigerian feast hero. Preserve these instead of the proposed palette/typefaces below. The active development order is the complete frontend first, then Django.

Frontend location: /Users/Jerry/Feast
Backend starter location: /Users/Jerry/Documents/Backend Project Folders/Feast Republic Backend sys
Chat workspace: /Users/Jerry/Documents/ChatGPT/Feast Republic

The source folders are currently separate, not a monorepo. Do not move them or duplicate a database without an agreed migration. This document preserves the master requirements; implementation evidence is recorded separately.

# FEAST REPUBLIC — MASTER PROJECT CONTEXT & IMPLEMENTATION INSTRUCTIONS

## 1. Project Overview

You are working on an existing project called **Feast Republic**, a professional Nigerian fast-food restaurant and online food ordering web application.

This is also a 300-level Computer Science Group E university project under the academic title **Online Food Ordering System**.

The application must allow customers to browse Nigerian meals, customize meals, place orders, make online payments and track deliveries. It must also provide a comprehensive restaurant administration platform for managing the entire business operation.

The objective is to build a commercially presentable, fully functional application rather than a basic academic demonstration.

### Confirmed business decisions

- Brand name: Feast Republic
- Proposed tagline: Where Flavour Belongs.
- Restaurant type: Nigerian fast food
- Business model: Single-restaurant B2C
- Target market: Nigeria
- Currency: Nigerian Naira (NGN/₦)
- Theme: Light mode only
- Payment method: Online payment only
- Payment gateway: Paystack
- Fulfilment method: Delivery
- Customer registration: Optional
- Guest checkout: Supported
- Delivery tracking: Status-based, not live GPS
- Academic submission deadline: February 20, 2027

## 2. Existing Codebase Instructions

Before implementing anything, thoroughly inspect the existing project workspace, including:

- Frontend and backend folder structures.
- Installed dependencies and configurations.
- Existing pages, layouts and components.
- Routes and navigation.
- Database models and migrations.
- API endpoints and services.
- Authentication and authorization.
- Existing design system.
- Environment variables and external integrations.
- Mock data, placeholder pages and incomplete implementations.
- Existing documentation and tests.

Compare the existing implementation against this entire specification.

Classify each requirement as completed, partially implemented, missing or requiring correction.

Preserve existing working functionality and established design patterns. Do not unnecessarily recreate pages, overwrite completed implementations, duplicate components or introduce conflicting architectural patterns.

Implement all missing requirements progressively. Correct incomplete or inconsistent implementations and ensure that all pages, components, APIs and database operations are properly connected.

Do not treat a visually completed page as a completed feature if its underlying functionality has not been implemented.

## 3. Technology Stack

### Frontend

- React.js with Vite
- JavaScript, not TypeScript
- Tailwind CSS
- Framer Motion
- Lucide React
- React Router
- TanStack Query for server state
- Zustand for client-side state
- Vitest for frontend testing

### Backend

- Python 3.12
- Django 5.2 LTS
- Django REST Framework
- Django ORM
- Django authentication
- Simple JWT
- PostgreSQL
- Psycopg
- Python-dotenv
- dj-database-url
- Django CORS Headers
- Pytest and pytest-django
- drf-spectacular for OpenAPI documentation

### External services

- Supabase: Hosted PostgreSQL database
- Supabase Storage: Food image storage
- Paystack: Online payments
- ReportLab: PDF receipt generation
- Python CSV module: Report exports
- Email provider: Transactional emails
- Vercel: Frontend deployment
- Render: Python backend deployment
- GitHub: Version control

Inspect existing dependencies before installing additional packages. Reuse compatible dependencies already present in the project.

Python and Django must remain the primary backend technologies because Python is compulsory for the university assignment.

Supabase must be used primarily as the PostgreSQL database provider. Do not replace Django with Supabase Auth, Edge Functions or direct frontend database operations.

All business logic, authentication, authorization, database operations and payment verification must be handled through Django.

## 4. System Architecture

Use a modular client-server architecture:

React Frontend → Django REST API → Python Business Logic → Supabase PostgreSQL

Django must also communicate with Supabase Storage, Paystack and other external services.

The frontend must consume Django REST APIs rather than directly accessing privileged database operations.

Maintain separate frontend and backend directories within the same project repository.

Use Django models and migrations to manage database schemas. Do not independently create conflicting database schemas through the Supabase SQL editor.

## 5. Brand Identity and UI/UX

The application should look like a premium, established Nigerian fast-food restaurant.

Brand personality:

- Modern
- Bold
- Premium
- Friendly
- Energetic
- Authentic

Proposed colour palette:

- Republic Red: #B91C1C
- Golden Amber: #F59E0B
- Warm Ivory: #FFF8ED
- Pure White: #FFFFFF
- Charcoal: #24221E
- Forest Green: #166534

Proposed typography:

- Headings: Plus Jakarta Sans
- Body: Inter

Preserve the existing visual identity if a coherent Feast Republic design system has already been implemented.

Design requirements:

- Light mode only.
- Fully responsive mobile, tablet and desktop layouts.
- High-quality Nigerian food photography.
- Modern typography and generous spacing.
- Consistent buttons, forms, cards and navigation.
- Smooth, purposeful animations.
- Accessible colour contrast and keyboard navigation.
- Professional restaurant-focused appearance.
- Skeleton loaders and loading indicators.
- Empty, error, success and disabled states.
- Toast notifications.
- Confirmation dialogs for destructive actions.
- Responsive tables and mobile-friendly admin interfaces.

Avoid generic template-like designs, excessive gradients, unnecessary glassmorphism and inconsistent styling.

Every missing page must be designed using the established project design system.

## 6. User Roles and Permissions

The system must support four user types.

### Guest Customer

Guests must be able to:

- Visit the restaurant website.
- Browse food categories and meals.
- Search and filter meals.
- View meal details.
- Customize meals.
- Add items to a shopping cart.
- Modify cart items.
- Apply valid promotional codes.
- Checkout without registration.
- Provide contact and delivery information.
- Make online payments.
- Receive order confirmation.
- Track orders using secure tracking links.
- Download authorized payment receipts.
- Register or log in optionally.

Guest customers must never be forced to create an account before placing an order.

### Registered Customer

Registered customers must have access to all guest functionalities, plus:

- Manage personal profiles.
- Save and manage multiple delivery addresses.
- View order history.
- View individual order details.
- Save favourite meals.
- Reorder previous meals.
- Maintain synchronized shopping carts.
- Download previous receipts.
- Manage passwords.
- Receive relevant order notifications.

IMPORTANT: Customers must NOT have a dedicated dashboard.

Customer account functionalities must be implemented as individual website pages accessible through the main navigation or account dropdown.

### Restaurant Staff

Restaurant staff must be able to:

- View incoming paid orders.
- Confirm or process orders according to permissions.
- View customer order instructions.
- Access the kitchen preparation queue.
- Update order preparation status.
- Mark meals as ready.
- Update delivery progress.
- Mark orders as delivered.
- Update meal availability.
- View operational notifications.

Staff must not have unrestricted access to financial reports, administrative settings or staff management.

### Super Administrator

The administrator must have full access to:

- Restaurant dashboard.
- Menu and category management.
- Meal customization management.
- Customer management.
- Order management.
- Kitchen operations.
- Delivery management.
- Delivery zones and fees.
- Payment transactions.
- Refund management.
- Promotions and discounts.
- Staff accounts and permissions.
- Sales reports and analytics.
- Restaurant settings.
- Administrative audit logs.

All permissions must be enforced by the backend, not merely by hiding frontend components.

## 7. Complete Customer Website Pages

Inspect the existing frontend and implement every missing page or route.

| Page                   | Route               |
| ---------------------- | ------------------- |
| Homepage               | /                   |
| Food Menu              | /menu               |
| Meal Details           | /menu/:slug         |
| Special Offers         | /offers             |
| Shopping Cart          | /cart               |
| Checkout               | /checkout           |
| Payment Processing     | /payment/processing |
| Payment Successful     | /payment/success    |
| Payment Failed         | /payment/failed     |
| Order Confirmation     | /order/confirmation |
| Track Order            | /track-order        |
| Order Tracking Details | /track-order/:token |
| Login                  | /login              |
| Registration           | /register           |
| Forgot Password        | /forgot-password    |
| Reset Password         | /reset-password     |
| Order History          | /account/orders     |
| Order Details          | /account/orders/:id |
| Saved Addresses        | /account/addresses  |
| Customer Profile       | /account/profile    |
| Favourites             | /account/favourites |
| About Us               | /about              |
| Contact Us             | /contact            |
| FAQ                    | /faq                |
| Privacy Policy         | /privacy            |
| Terms and Conditions   | /terms              |
| 404 Page               | Catch-all route     |

These are 27 customer-facing routes. Existing equivalent routes may be preserved if they provide the required functionality and maintain consistent navigation.

## 8. Customer Page Functional Requirements

### Homepage

Include:

- Responsive navigation bar.
- Promotional announcement.
- Hero section.
- Food category previews.
- Popular meals.
- Featured meals and combinations.
- Special offers.
- How ordering works.
- Restaurant introduction.
- Customer testimonials, using clearly identified demonstration content where necessary.
- FAQ preview.
- Footer.
- Order Now and Explore Menu calls to action.

Homepage meal content should come from the backend rather than permanently hardcoded arrays.

### Food Menu

Implement:

- Dynamic food categories.
- Search.
- Category filtering.
- Price sorting.
- Meal availability.
- Promotional pricing.
- Meal cards.
- Add-to-cart functionality.
- Favourite functionality.
- Responsive meal grids.
- Pagination or progressive loading where appropriate.

### Meal Details

Display meal images, name, description, price, availability and applicable customization options.

Support:

- Portion sizes.
- Protein selections.
- Sides.
- Extras.
- Quantity selection.
- Special preparation instructions.
- Dynamic price calculation.
- Add to cart.

Customization options must be configurable by the administrator rather than hardcoded for every meal.

### Shopping Cart

Implement:

- Add, remove and update cart items.
- Modify quantities.
- Edit meal customizations.
- Display item subtotals.
- Apply promotional codes.
- Display subtotal, discount and applicable delivery fees.
- Persist guest carts locally.
- Synchronize authenticated customer carts.
- Merge guest and customer carts appropriately after login.
- Continue shopping.
- Proceed to checkout.

The backend must independently validate prices and availability before creating an order.

### Checkout

Support both guest and authenticated checkout.

Collect:

- Full name.
- Email address.
- Phone number.
- Delivery address.
- Delivery zone.
- Delivery instructions.

Registered customers should be able to select a saved address.

Display the final order summary and payable amount.

Validate restaurant opening hours, meal availability, delivery coverage, pricing and promotional codes.

Online payment is the only supported payment method.

### Payment Pages

Integrate Paystack's hosted checkout.

Implement:

- Payment initialization.
- Payment processing state.
- Server-side payment verification.
- Successful payment state.
- Failed payment state.
- Payment retries.
- Duplicate payment prevention.
- Payment webhook processing.

A frontend redirect or success page must never be treated as proof of payment.

### Order Confirmation

Display:

- Unique order number.
- Customer information.
- Ordered meals.
- Payment confirmation.
- Delivery information.
- Total amount paid.
- Tracking link.
- Receipt download.
- Continue shopping action.

### Order Tracking

Display a dynamic order timeline showing:

- Order placed and paid.
- Order confirmed.
- Preparing.
- Ready for dispatch.
- Out for delivery.
- Delivered.

Also handle cancelled and rejected orders.

Tracking must reflect actual backend order status updates.

Guest tracking must use secure, unguessable tokens. Do not expose private customer information through publicly enumerable order IDs.

### Customer Account Pages

Implement individual pages for:

- Profile management.
- Order history.
- Order details.
- Saved delivery addresses.
- Favourites.
- Password management.

Allow customers to reorder previous meals using current prices and availability.

### Informational Pages

Implement professionally designed About Us, Contact Us, FAQ, Privacy Policy and Terms and Conditions pages.

Ensure contact forms and other interactive elements have appropriate functionality and validation.

## 9. Complete Administration Platform Pages

| Page                 | Route                 |
| -------------------- | --------------------- |
| Admin Login          | /admin/login          |
| Dashboard Overview   | /admin/dashboard      |
| All Orders           | /admin/orders         |
| Order Details        | /admin/orders/:id     |
| Kitchen Queue        | /admin/kitchen        |
| Menu Management      | /admin/menu           |
| Add Meal             | /admin/menu/create    |
| Edit Meal            | /admin/menu/:id/edit  |
| Category Management  | /admin/categories     |
| Meal Options         | /admin/menu-options   |
| Delivery Management  | /admin/deliveries     |
| Delivery Zones       | /admin/delivery-zones |
| Payment Transactions | /admin/payments       |
| Transaction Details  | /admin/payments/:id   |
| Customer Management  | /admin/customers      |
| Customer Details     | /admin/customers/:id  |
| Promotions           | /admin/promotions     |
| Staff Management     | /admin/staff          |
| Sales Reports        | /admin/reports        |
| Notifications        | /admin/notifications  |
| Restaurant Settings  | /admin/settings       |
| Admin Profile        | /admin/profile        |
| Unauthorized Access  | /admin/unauthorized   |

These are 23 administrative routes.

The entire application has 50 planned customer and administrative routes, although related routes may reuse layouts, forms and components.

## 10. Administration Functional Requirements

### Dashboard

Display real database-derived information:

- Total revenue.
- Total orders.
- Pending orders.
- Active orders.
- Completed orders.
- Cancelled orders.
- Registered customers.
- Average order value.
- Best-selling meals.
- Recent orders.
- Revenue trends.
- Order status distribution.

Support appropriate date filters.

Do not leave dashboard statistics permanently connected to mock data.

### Menu Management

Implement full CRUD functionality for meals, including:

- Meal name.
- Slug.
- Description.
- Category.
- Base price.
- Promotional price.
- Images.
- Availability.
- Featured status.
- Customization options.
- Publication status.

Support Supabase Storage image uploads, image replacement and appropriate cleanup.

Archive meals associated with historical orders instead of permanently deleting important transaction records.

### Category Management

Support creating, viewing, editing, ordering, activating, deactivating and safely deleting categories.

### Meal Customization Management

Allow administrators to create reusable option groups such as:

- Portion size.
- Protein.
- Sides.
- Extras.

Each option group must support configurable selection rules, required or optional selection, minimum and maximum selections, additional pricing and availability.

### Order Management

Support:

- Search and filtering.
- Pagination.
- Order details.
- Customer information.
- Payment information.
- Ordered meals and customizations.
- Delivery information.
- Order status history.
- Order confirmation.
- Order rejection.
- Order cancellation.
- Preparation and dispatch updates.
- Refund workflow for rejected paid orders.

### Kitchen Queue

Display paid and confirmed orders requiring preparation.

Show ordered meals, quantities, selected extras and preparation instructions.

Allow authorized staff to update preparation and readiness statuses.

### Delivery Management

Support:

- Delivery assignments.
- Customer delivery details.
- Delivery instructions.
- Delivery fees.
- Dispatch information.
- Delivery status updates.
- Delivery completion timestamps.

Administrators must be able to create and manage delivery zones and associated fees.

### Payments

Display:

- Transaction references.
- Associated orders.
- Payment amounts.
- Payment methods.
- Payment status.
- Transaction timestamps.
- Verification details.
- Refund information.

Support filtering, searching and authorized refund processing.

### Customer Management

Display registered customers, account information, order history and relevant customer statistics.

Guest orders should remain accessible through the order management module.

### Promotions

Support:

- Discount codes.
- Percentage discounts.
- Fixed-amount discounts.
- Start and expiry dates.
- Minimum order amounts.
- Usage limits.
- Active and inactive states.
- Redemption tracking.

### Staff Management

Allow super administrators to create, update, activate and deactivate staff accounts and assign permissions.

### Sales Reports

Support date-range filtering and reports covering:

- Revenue.
- Sales.
- Orders.
- Meal performance.
- Payment transactions.
- Discounts.
- Refunds.

Generate downloadable CSV reports.

Revenue calculations must correctly distinguish verified payments, refunds and unpaid orders.

### Restaurant Settings

Allow authorized administrators to manage:

- Restaurant name.
- Contact information.
- Business address.
- Opening hours.
- Ordering availability.
- Delivery configuration.
- Business information.
- Relevant operational settings.

## 11. User Flows and Page Connectivity

### Guest ordering flow

Homepage → Menu → Meal Details → Customize Meal → Add to Cart → Cart → Guest Checkout → Paystack → Payment Verification → Order Confirmation → Order Tracking → Delivered.

### Registered customer flow

Homepage → Login or Register → Menu → Meal Details → Cart → Checkout → Select Saved Address → Paystack → Payment Verification → Order Confirmation → Order History → Order Details.

### Failed payment flow

Checkout → Create Unpaid Order → Initialize Payment → Failed or Abandoned Payment → Payment Failed Page → Retry Payment → Backend Verification → Order Confirmation.

Payment retries must not create duplicate fulfilment orders.

### Restaurant operational flow

Verified Paid Order → Admin Order Notification → Order Review → Confirmation → Kitchen Queue → Preparing → Ready → Delivery Dispatch → Out for Delivery → Delivered.

### Menu creation flow

Admin Dashboard → Menu Management → Add Meal → Enter Meal Information → Upload Images → Assign Category → Configure Customizations → Publish → Meal Appears on Customer Website.

### Customer account flow

Website Navigation → Account Dropdown → Profile / Orders / Addresses / Favourites.

Ensure every button, navigation item, card action, form submission and relevant link connects to its intended destination or operation.

There must be no dead links, unexplained placeholders or disconnected pages.

## 12. Order and Payment Statuses

Order statuses:

- AWAITING_PAYMENT
- PENDING
- CONFIRMED
- PREPARING
- READY
- OUT_FOR_DELIVERY
- DELIVERED
- REJECTED
- CANCELLED

Payment statuses:

- PENDING
- PAID
- FAILED
- REFUND_PENDING
- REFUNDED

Order status and payment status must remain separate.

Only verified paid orders may enter the restaurant fulfilment workflow.

Enforce valid order status transitions through backend business logic.

Record every order status change, timestamp and responsible user where applicable.

## 13. Database Architecture

Use PostgreSQL through Supabase, managed by Django ORM and migrations.

Required entities:

- Users
- Addresses
- Categories
- Menu Items
- Option Groups
- Menu Options
- Menu Item Option Groups
- Carts
- Cart Items
- Cart Item Options
- Orders
- Order Items
- Order Item Options
- Payments
- Refunds
- Deliveries
- Delivery Zones
- Order Status History
- Promotions
- Promotion Redemptions
- Favourites
- Notifications
- Restaurant Settings
- Audit Logs

Implement appropriate:

- Primary keys.
- Foreign keys.
- One-to-one relationships.
- One-to-many relationships.
- Many-to-many relationships.
- Unique constraints.
- Database indexes.
- Validation constraints.
- Creation and modification timestamps.

Orders must support nullable customer account relationships for guest checkout.

Store historical snapshots of purchased meal names, prices, customization selections and delivery addresses.

Use DecimalField for monetary values. Convert Paystack amounts to integer kobo.

Use database transactions for critical operations.

Inspect existing migrations before modifying database models. Do not delete existing migrations, reset databases or perform destructive schema changes without explicit approval.

## 14. Backend Folder Structure

Maintain a modular Django architecture similar to:

```text
backend/
├── config/
│   ├── settings.py
│   ├── urls.py
│   ├── asgi.py
│   └── wsgi.py
├── apps/
│   ├── accounts/
│   ├── menu/
│   ├── cart/
│   ├── orders/
│   ├── payments/
│   ├── deliveries/
│   ├── promotions/
│   ├── notifications/
│   ├── reports/
│   └── restaurant/
├── common/
│   ├── permissions.py
│   ├── exceptions.py
│   ├── validators.py
│   ├── pagination.py
│   └── utils.py
├── tests/
├── manage.py
├── requirements.txt
└── .env.example
```

Each Django app should contain relevant files such as:

```text
models.py
serializers.py
views.py
urls.py
services.py
permissions.py
validators.py
admin.py
apps.py
tests.py
migrations/
```

Preserve an equivalent existing structure if it is already correctly configured.

Django views and viewsets serve as backend controllers.

Use serializers for request validation and response serialization.

Use services for reusable business logic rather than placing complex business operations directly inside views.

## 15. Backend Modules, Controllers and Services

### Accounts Module

Implement:

- Registration controller.
- Login controller.
- Logout controller.
- Token refresh controller.
- Current user controller.
- Profile management controller.
- Password change controller.
- Password reset controller.
- Address CRUD controller.
- Staff management controller.
- Role and permission management.

Services:

- Authentication service.
- Account service.
- Password reset service.
- Address service.
- Staff management service.

### Menu Module

Implement:

- Public menu controller.
- Meal details controller.
- Category controller.
- Admin menu CRUD controller.
- Meal option controller.
- Option group controller.
- Availability controller.
- Featured meal controller.
- Favourite controller.

Services:

- Menu service.
- Category service.
- Meal customization service.
- Supabase Storage image service.
- Availability service.

### Cart Module

Implement:

- Cart retrieval controller.
- Add cart item controller.
- Update cart item controller.
- Remove cart item controller.
- Clear cart controller.
- Guest cart merge controller.
- Cart validation controller.

Services:

- Cart service.
- Pricing service.
- Cart synchronization service.
- Customization validation service.

### Orders Module

Implement:

- Checkout validation controller.
- Create order controller.
- Customer order history controller.
- Order details controller.
- Guest tracking controller.
- Admin order controller.
- Order status update controller.
- Order cancellation controller.
- Order rejection controller.
- Reorder controller.
- Receipt controller.

Services:

- Checkout service.
- Order creation service.
- Order pricing service.
- Order status transition service.
- Order tracking service.
- Order cancellation service.
- Receipt generation service.

### Payments Module

Implement:

- Initialize payment controller.
- Verify payment controller.
- Payment webhook controller.
- Payment retry controller.
- Admin transaction controller.
- Transaction details controller.
- Refund controller.

Services:

- Paystack integration service.
- Payment initialization service.
- Payment verification service.
- Webhook processing service.
- Refund service.
- Transaction reconciliation service.

Ensure idempotency and verify transaction reference, amount, currency and payment status.

### Deliveries Module

Implement:

- Public delivery zone controller.
- Admin delivery zone CRUD controller.
- Delivery fee controller.
- Delivery assignment controller.
- Delivery status controller.
- Delivery management controller.

Services:

- Delivery service.
- Delivery fee calculation service.
- Delivery coverage validation service.
- Dispatch service.

### Promotions Module

Implement:

- Public offers controller.
- Discount validation controller.
- Promotion CRUD controller.
- Promotion redemption controller.

Services:

- Promotion service.
- Discount calculation service.
- Redemption validation service.

### Notifications Module

Implement:

- Customer notifications controller where applicable.
- Admin notifications controller.
- Mark notification as read controller.
- Notification preferences where necessary.

Services:

- Notification service.
- Transactional email service.
- Order event notification service.

### Reports Module

Implement:

- Dashboard statistics controller.
- Revenue report controller.
- Sales report controller.
- Meal performance controller.
- Order analytics controller.
- CSV export controller.

Services:

- Analytics service.
- Revenue calculation service.
- Reporting service.
- CSV export service.

### Restaurant Module

Implement:

- Public restaurant information controller.
- Restaurant settings controller.
- Opening hours controller.
- Ordering availability controller.
- Contact form controller.
- Administrative audit log controller.

Services:

- Restaurant configuration service.
- Opening hours validation service.
- Audit logging service.

Use appropriate Django REST Framework generic views, APIViews or ViewSets. Do not create unnecessary duplicate controllers when a single well-structured ViewSet can provide related operations.

## 16. API Architecture

Version all API endpoints under `/api/v1/`.

Core endpoints must include:

```text
POST   /api/v1/auth/register/
POST   /api/v1/auth/login/
POST   /api/v1/auth/refresh/
POST   /api/v1/auth/logout/
GET    /api/v1/auth/me/

GET    /api/v1/categories/
GET    /api/v1/menu/
GET    /api/v1/menu/:slug/
GET    /api/v1/delivery-zones/

GET    /api/v1/cart/
POST   /api/v1/cart/items/
PATCH  /api/v1/cart/items/:id/
DELETE /api/v1/cart/items/:id/

POST   /api/v1/checkout/validate/
POST   /api/v1/orders/
GET    /api/v1/orders/
GET    /api/v1/orders/:id/
GET    /api/v1/tracking/:token/

POST   /api/v1/payments/initialize/
POST   /api/v1/payments/verify/
POST   /api/v1/payments/webhook/

GET    /api/v1/receipts/:id/

GET    /api/v1/admin/dashboard/
GET    /api/v1/admin/menu/
POST   /api/v1/admin/menu/
PATCH  /api/v1/admin/menu/:id/
DELETE /api/v1/admin/menu/:id/

GET    /api/v1/admin/orders/
GET    /api/v1/admin/orders/:id/
PATCH  /api/v1/admin/orders/:id/status/

GET    /api/v1/admin/payments/
POST   /api/v1/admin/refunds/

GET    /api/v1/admin/reports/sales/
GET    /api/v1/admin/reports/export/
```

Implement additional endpoints required by all previously described modules, including addresses, favourites, categories, meal options, staff, notifications, promotions, deliveries and restaurant settings.

Maintain consistent response formats, HTTP status codes, pagination, validation errors and authentication requirements.

If equivalent endpoints already exist, preserve them and align the frontend API service layer accordingly.

Generate OpenAPI documentation for the backend.

## 17. Business Rules

- Guest checkout must be supported.
- Online payment is compulsory before food preparation.
- Payment on delivery is not supported.
- Backend calculations are authoritative.
- Unavailable meals cannot be purchased.
- Meal customization selections must be validated.
- Delivery fees depend on delivery zones.
- Unsupported delivery locations must be rejected.
- Orders cannot be placed when ordering is unavailable or the restaurant is closed.
- Every order must have a unique order number.
- Every payment attempt must have a unique reference.
- Duplicate payment notifications must not duplicate orders or fulfilment operations.
- Customers must only access their own private information.
- Guest order tracking must be securely authorized.
- Historical prices must remain unchanged after menu price updates.
- Invalid or expired promotions must be rejected.
- Paid orders rejected by the restaurant must enter a refund workflow.
- Customers cannot directly cancel orders already being prepared.
- Receipts must only be generated for verified payments.
- Staff permissions must be enforced server-side.
- Sensitive administrative actions must be logged.
- Archived meals must remain associated with historical transactions.

## 18. Initial Restaurant Menu

Seed the database with realistic Nigerian food categories and sample meals.

Categories:

- Rice Meals
- Chicken and Proteins
- Local Meals
- Snacks and Pastries
- Sides and Extras
- Drinks
- Meal Combos

Sample meals and demonstration prices:

- Party Jollof Rice — ₦2,500
- Nigerian Fried Rice — ₦2,800
- Coconut Rice — ₦3,000
- Grilled Chicken — ₦3,500
- Fried Chicken — ₦3,000
- Jollof Chicken Combo — ₦5,500
- Fried Rice Chicken Combo — ₦5,800
- Egusi and Pounded Yam — ₦4,500
- Amala and Abula — ₦3,500
- Fried Plantain — ₦1,000
- Moimoi — ₦1,200
- Meat Pie — ₦1,500
- Small Chops Box — ₦3,000
- Zobo — ₦800
- Chapman — ₦1,500
- Bottled Water — ₦400

Use an idempotent Django management command or another appropriate seed mechanism.

Do not duplicate existing menu records when running the seed command multiple times.

## 19. Frontend Integration Requirements

Organize frontend code into reusable components, layouts, pages, feature modules, services, hooks, stores, utilities and route configurations.

Implement:

- Centralized API client.
- Environment-based API URLs.
- Authentication state.
- Secure token handling and refresh strategy.
- Protected customer routes.
- Protected administrative routes.
- Role-based route guards.
- Guest cart persistence.
- Customer cart synchronization.
- TanStack Query caching and invalidation.
- Form validation.
- Global error handling.
- Loading and empty states.
- Toast notifications.
- Responsive navigation.
- Consistent modal and drawer components.

Connect every frontend feature to its corresponding backend endpoint.

Remove or replace production-facing mock data once functional APIs are available.

## 20. Security Requirements

Implement:

- Django password hashing.
- JWT authentication.
- Secure token storage and refresh handling.
- Role-based authorization.
- Object-level permissions.
- Input validation.
- Rate limiting.
- Controlled CORS configuration.
- Appropriate CSRF protection.
- Paystack webhook signature verification.
- Server-side payment verification.
- Secure environment variable management.
- HTTPS production configuration.
- Database transaction protection.
- Safe image upload validation.
- Protection against unauthorized data access.
- Secure guest order tracking.
- Administrative audit logging.

Never expose database credentials, Paystack secret keys, Supabase Storage server credentials or Django secret keys to the frontend.

Never commit `.env` files, virtual environments or private credentials to GitHub.

Provide `.env.example` files with placeholder values.

Use Paystack test mode for academic development and demonstration unless live payment processing is explicitly authorized.

## 21. University Assignment Requirements

The project must demonstrate:

- Python 3.10 or newer.
- Object-oriented programming.
- Classes and objects.
- Inheritance and encapsulation where appropriate.
- Relational database integration.
- CRUD operations.
- Input validation.
- Exception handling using try/except where appropriate.
- Reusable Python functions.
- File handling.
- Functional GUI or web interface.
- Automated testing.
- Complete project documentation.

Use Django models, serializers, service classes and permission classes to demonstrate object-oriented programming.

Use PDF receipts and CSV reports to demonstrate file handling.

The final submission requires:

- Live application URL.
- Public GitHub repository.
- Complete Python source code.
- Microsoft Word project report.
- Full participating group member names, matriculation numbers and departments.

Do not invent group member information or test results.

## 22. Testing Requirements

Implement and execute appropriate tests for:

- Customer registration and login.
- Authentication and permissions.
- Menu CRUD.
- Meal availability.
- Meal customization.
- Cart calculations.
- Guest checkout.
- Registered customer checkout.
- Invalid delivery zones.
- Order creation.
- Successful payment verification.
- Failed payments.
- Payment retries.
- Duplicate webhook events.
- Invalid order status transitions.
- Unauthorized administrative access.
- Guest tracking security.
- Customer order ownership.
- Promotion validation.
- PDF receipt generation.
- CSV report generation.
- Refund handling.
- Responsive frontend behaviour.

Use actual test results when reporting implementation progress.

External payment services should be mocked appropriately in automated tests.

## 23. Implementation Priorities

### Phase 1 — Core MVP

Complete these functionalities first:

1. Backend environment and Django configuration.
2. PostgreSQL database connection and migrations.
3. Authentication and user roles.
4. Menu and category management.
5. Meal customization.
6. Customer website and navigation.
7. Shopping cart.
8. Guest and registered checkout.
9. Order creation and management.
10. Paystack payment integration.
11. Delivery management and tracking.
12. Customer order history.
13. Restaurant administration dashboard.
14. PDF receipts and CSV reports.
15. Automated testing and deployment readiness.

### Phase 2 — Additional Functionality

After the core system is functional, implement:

- Promotions and discount codes.
- Customer favourites.
- Reordering.
- Advanced analytics.
- Kitchen queue.
- Staff management.
- Transactional emails.
- Automated refund integration.
- Administrative audit logs.

Both phases form part of the complete product specification, but optional enhancements must not delay completion of the core academic requirements.

### Outside Current Scope

Do not implement:

- Dark mode.
- Payment on delivery.
- Native mobile applications.
- Multi-vendor restaurant marketplace.
- Multiple restaurant branches.
- Live GPS tracking.
- Independent delivery rider application.
- AI meal recommendations.
- Customer wallets.
- Loyalty points.
- Table reservations.

## 24. Development Instructions

I have previous experience with React, JavaScript, Supabase, MongoDB, Node.js and Express, but I am a beginner in Python and Django.

When implementing Python backend functionality:

- Explain important Django concepts in understandable terms.
- Relate unfamiliar Django concepts to Express.js where appropriate.
- Explain new dependencies and why they are necessary.
- Explain database models and migrations.
- Explain the purpose of serializers, views, services and permissions.
- Provide terminal commands when required.
- Maintain clean, readable and modular Python code.
- Add useful comments to complex business logic.
- Avoid unnecessary architectural complexity.
- Document important implementation decisions.

Do not assume that I already understand Python or Django conventions.

## 25. Immediate Execution Instructions

Begin by auditing the existing codebase against this specification.

Create and maintain a project implementation document, such as `docs/IMPLEMENTATION_STATUS.md`, containing:

- Completed functionality.
- Partially implemented functionality.
- Missing pages.
- Missing backend modules.
- Missing API endpoints.
- Database requirements.
- Integration requirements.
- Existing bugs.
- Security concerns.
- Implementation priorities.
- External credentials or configuration still required.
- Testing results.

Also maintain a persistent project context document, such as `docs/PROJECT_SPECIFICATION.md`, containing the finalized Feast Republic requirements.

Create or update the root `AGENTS.md` with concise project-specific development instructions and references to these documentation files so future Codex sessions can recover the project context.

After completing the audit, proceed with implementation in logical phases.

For every implementation phase:

1. Inspect the relevant existing code.
2. Identify missing or incomplete functionality.
3. Implement the necessary changes.
4. Connect frontend and backend functionality.
5. Run relevant tests and checks.
6. Fix discovered errors.
7. Update implementation documentation.
8. Explain important changes and remaining blockers.

Do not stop after merely generating a development plan. Proceed with actual implementation wherever the existing workspace and available configuration permit.

Do not perform destructive database operations, expose secrets, enable live payments or deploy publicly without explicit authorization.

The final objective is a complete, secure, responsive and functional Feast Republic Online Food Ordering System, with every required page connected to its corresponding functionality and every major business operation handled through the Python Django backend.

Treat this specification as the master source of project requirements going forward.

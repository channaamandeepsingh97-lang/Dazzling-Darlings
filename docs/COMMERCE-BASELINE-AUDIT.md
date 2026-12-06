# Commerce Baseline Audit

**Reviewed:** 6 December 2026  
**Status:** Preview storefront; not a live shop  
**Scope:** Discovery and safeguards only. No application code, database records, provider connections, indexing settings, DNS, or deployment were changed for this audit.

## Recovery checkpoint

A source-only recovery archive was created before this report and before any commerce implementation changes:

- `generated-artifacts/dazzling-darlings-pre-commerce-checkpoint-2026-12-06.zip`
- SHA-256: `6c46b512cd2a7c3f8cfbab72dbce94c79a52bbfb75276839e693d00dbc654701`
- ZIP integrity check passed.

It contains the current source/configuration files, not Git history, installed dependencies, build output, database contents, local task/memory files, environment secrets, or Replit App Storage object bytes. It can restore source files but is not a database or media backup.

## Existing application surface

### Storefront and authentication routes

- `/` — homepage
- `/about` — alias to `/pages/about`
- `/collections` — redirects to `/collections/all`
- `/collections/:handle` — collection listing
- `/products/:handle` — product detail
- `/journal` and `/journal/:slug` — journal listing and article
- `/pages/:slug` — informational pages, including the about, FAQ, contact, shipping, privacy, and terms content
- `/cart`, `/checkout`, `/account`, `/wishlist`
- `/sign-in/*?`, `/sign-up/*?`
- `/admin/reviews` — existing review moderation interface

Core pages include home, collections, product detail, journal, informational pages, commerce pages, and review administration. Core components include `Shell`, `ProductCard`, `ProductCarousel`, `ProductMedia`, reviews, homepage FAQs, and the campaign hero/stall sections.

### Express endpoints

- `GET /api/healthz`
- `GET /api/catalogue`
- `POST /api/newsletter`
- `POST /api/contact`
- `GET /api/reviews`, `POST /api/reviews`
- `GET /api/reviews/admin/pending`, `PATCH /api/reviews/admin/:id`
- `GET /api/media/:filename`
- `GET /robots.txt`, `GET /sitemap.xml`
- Clerk proxy: `/api/__clerk`

### Database tables

- `products`
- `collections`
- `newsletter_subscribers`
- `contact_enquiries`
- `reviews`

The product record currently has a handle, name, type, sample price, finish, description, collections, image metadata, and `is_sample`. There are no order, payment, customer, address, inventory, discount, or shipping tables yet.

## Current functionality and limits

- The development API currently returns 49 products, all marked as samples, and 22 collections. No product row was changed or copied by this audit.
- The bag and wishlist are stored in the current browser. Checkout is disabled, no orders or payments are processed, and the account page has no persistent customer account or order history.
- Reviews can be submitted as pending and moderated by an authenticated, allowlisted review admin. This is not a full merchant-admin role system.
- Newsletter and enquiry submissions are stored in PostgreSQL; transactional email is not connected.
- Replit-managed PostgreSQL is the current development database. No Hostinger production database is configured.
- Replit App Storage is used for development media. Production media requires the separately configured S3-compatible bucket and the existing media-copy task.
- Clerk is configured for the preview. Production domain/key compatibility and sign-in have not been verified.
- GitHub is the only connected integration listed for this workspace. No payment, shipping, or transactional-email provider is connected.
- The owner-confirmation document names Razorpay as a possible payment provider, but it is not integrated or tested.
- SEO is intentionally protected by `noindex`; the sitemap is unavailable until confirmed non-sample products exist. No production crawl, performance report, or Rich Results test has been run. Server-rendered SEO/ISR is not implemented.
- Hostinger build settings are prepared in `docs/hostinger-deployment.md`, but no Hostinger deployment or external service setup has occurred. Availability of Node 24 in the account's hPanel remains unverified.

## Owner and provider inputs still required

### Products

- Final GST-inclusive price, SKU, stock, availability, variants and sizes.
- Base metal, plating process/purity/thickness, water-resistance wording, hypoallergenic evidence, warranty, care, dimensions, weight, and pearl type where applicable.
- Actual supplied-item photographs and owner approval for product copy and publication.
- Authentic wear-test evidence and permission to publish genuine customer reviews.

### Merchant policies

- Legal business name, address, GST details, and customer-support contact.
- Shipping zones, real serviceability source, dispatch times/rates, free-shipping threshold, and COD rules.
- Returns/refunds eligibility, window, costs, exclusions, refund timing, and warranty terms.
- Confirmed bundle/discount terms and newsletter privacy, consent, and unsubscribe process.
- Support hours, WhatsApp number, social links, and analytics/marketing consent requirements.

### External services and launch

- Payment provider and approved merchant account; sandbox and production credentials must be configured securely.
- Shipping provider and account approval.
- Transactional-email provider, verified sending domain, and approved templates.
- Production PostgreSQL provider and final public domain.
- Production Clerk instance/domain configuration and authorized admin identities.
- Production image bucket and restricted access credentials.

Credentials must be entered through secure environment settings, not committed or pasted into project documentation.

## Existing project-task boundaries

These accepted tasks already own related work and should not be duplicated:

- **Task #3 — Make checkout ready for actual orders:** checkout and payment-provider decision; the attached prompt's Razorpay request must be reconciled with this task's provider-selection step before payment implementation.
- **Task #4 — Enable search indexing after launch details are confirmed:** indexing remains off until the owner confirms launch inputs.
- **Task #7 — Keep product photos working on Hostinger:** production media provider and image migration.
- **Task #8 — Move catalogue data to production PostgreSQL:** production database and approved catalogue migration; do not copy the current sample catalogue.
- **Task #9 — Verify Hostinger sign-in and review access:** production Clerk domain, sign-in, and review-admin access.
- **Task #10 — Smoke-test Hostinger after services are configured:** target-host checks after external services are ready.

Downstream phases **#12–#16** cover the protected admin, persistent accounts, shipping/communications, production SEO/content, and full purchase-journey validation. They build on this audit and the existing accepted work.

## Safeguards for implementation

- Preserve current design, routes, product photos, media keys, and existing database records unless a specific approved migration requires a change.
- Do not convert sample rows into sellable listings or remove them destructively; only owner-approved product records may become purchasable.
- Keep preview `noindex` until the separate launch-indexing task and owner approval are complete.
- Do not publish unsupported claims, invent policies, create real orders, send live transactional emails, charge payments, deploy to Hostinger, or modify DNS without the required owner approval and provider configuration.

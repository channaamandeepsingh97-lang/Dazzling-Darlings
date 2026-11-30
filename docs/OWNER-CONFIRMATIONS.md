# Dazzling Darlings — owner confirmations

This is a **storefront preview, not a live shop**. Prices remain illustrative. There are 13 owner-photographed designs with 21 photos, plus preserved earlier concept-only sample entries. The hero's three editorial cuts use AI campaign imagery, labelled separately. Photographs do not verify product specifications or stock. Checkout is unavailable and every route must remain noindex until launch approval.

## Product claims: TODO_CONFIRM

The single public claims configuration is `artifacts/dazzling-darlings/src/config/brand-claims.ts`.

- Base metal for each SKU, with supplier evidence.
- Plating process, purity and thickness for each applicable SKU.
- Exact water-resistance wording and limitations, with supporting evidence.
- Hypoallergenic wording and supporting evidence; do not promise universal skin compatibility.
- Warranty period, exclusions, remedy and process.
- Product-specific care instructions.
- Actual dimensions, weight, sizing, variants, inventory and final GST-inclusive prices.
- Whether pearl-inspired designs contain natural, cultured or imitation pearls.
- Photography of the actual item supplied to the customer.
- Authentic wear-test photographs, test protocol, dates and limitations.
- Real customer reviews and permission to publish their words and images.

## Store policies: TODO_CONFIRM

- Merchant legal name, address, GST details and customer support contact.
- Shipping zones, pincode serviceability source, dispatch times and rates.
- Free-shipping threshold, if offered.
- COD availability, restrictions and fee.
- Returns eligibility, return window, costs, exclusions and refund timing.
- Warranty and care policy.
- Bundle promotion terms and final discount; the displayed 10% is illustrative only.
- Newsletter consent, privacy and unsubscribe process.
- Support hours, WhatsApp number and social links.

## Connections still required

- Payment provider and merchant account approval. The brief names Razorpay; no payment integration has been connected or tested.
- Transactional email provider, sending domain verification and templates. Enquiries and newsletter signups currently save only to PostgreSQL; no emails are sent.
- Admin authentication and authorization; no public management endpoints should be enabled without them.
- Durable image storage and upload optimization.
- Analytics and marketing consent configuration.
- Final public domain.

## Current implementation limits

The first preview uses React + Vite with the shared Express API, not the requested Next.js App Router. Server-rendered SEO pages, ISR, protected admin, order processing, image uploads, feeds, redirect management and production SEO auditing are not implemented in this preview. Do not treat the master brief's acceptance checklist as passed.

# Dazzling Darlings

An editorial jewellery storefront preview for India with a mainly black-and-white theme and selective signature-red highlights. The preview is not a live shop.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm --filter @workspace/dazzling-darlings run dev` — managed storefront workflow
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/db run seed:preview` — explicit idempotent development sample catalogue seed
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `artifacts/dazzling-darlings` — storefront and original conceptual artwork.
- `artifacts/dazzling-darlings/src/config/brand-claims.ts` — single source for confirmation-gated brand claims.
- `lib/api-spec/openapi.yaml` — catalogue, newsletter and contact contracts.
- `lib/db/src/schema` — sample catalogue, collections, newsletter subscribers, customer enquiries.
- `docs` — owner confirmations, keyword map, content plan, imagery and launch requirements.

## Architecture decisions

- The source brief requests Next.js SSR/ISR. This first preview uses the provided React/Vite + Express stack. Do not describe SSR/ISR, server-rendered SEO, or the master acceptance checklist as implemented.
- Unconfirmed material, waterproofness, warranty, delivery and promotional claims must never become public product facts merely to satisfy a keyword target.
- Sample prices and artwork are for preview only. No checkout or fake payment success.

## Product

The owner positions the brand as affordable luxury for women aged 18–35 in India, mobile-first, with an editorial boutique feel. Currency is INR and visible India copy uses “jewellery”.

## User preferences

The user's latest direction is “FUNKY STREETWEAR × HIP-HOP FASHION × PREMIUM ARTIFICIAL JEWELLERY × GEN-Z.” Use black #0A0A0A, white #FFFFFF, off-white #F7F6F4 and grey #888888; signature red #C8102E is only for selective highlights/CTAs and the full Why Choose Us section. Use selected comic-inspired display headings with a clean modern body font. Campaigns show adult female models with baggy streetwear, statement earrings, layered chains, rings and bracelets. Hero transitions should be sharp diagonal wipes with autoplay, manual controls, mobile swipe and reduced-motion support.

**SEO protection is mandatory and has higher priority than visual changes.** Do not change existing titles, descriptions, metadata, H1 text, heading levels/hierarchy, SEO content, alt text, canonical URLs, internal links, routes, robots/sitemap/indexing, structured data, tracking or SEO/rendering configuration during design refinements. Do not introduce a new SEO implementation. Preserve existing product data and integrations; no rebuild. The full scope is in the owner's uploaded Design Refinement & SEO Protection brief.

Keep Why Choose Us near the bottom. Do not repeat product photographs throughout a page or create multiple products from alternate views of one piece. Preserve real product appearance, keep AI campaign imagery distinct from actual catalogue photographs, and respect reduced motion.

The current campaign images, sequence, source URLs and layout are intentional. Refine their presentation only; do not generate or substitute imagery or redesign the current site. Crop model faces outside the visible frame where jewellery remains clearly visible; if that would damage the jewellery composition, leave that image unchanged. Never hide faces with boxes, blur or artificial masks. Retain bold condensed slanted campaign type, use refined readable fashion typography for products/categories, and keep product-card arrow CTAs black with white arrows.

## Gotchas

- Every product and price is a sample. Keep preview noindex until owner approvals and the production build are complete.
- Newsletter and enquiry submissions save to PostgreSQL; email sending is not connected.
- The supplied visual reference required authentication and was not visually inspected.
- See `docs/OWNER-CONFIRMATIONS.md` for the master brief's outstanding requirements. Never claim production SEO or payment testing has passed.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details

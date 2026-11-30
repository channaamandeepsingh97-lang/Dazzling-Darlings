# Dazzling Darlings

An editorial jewellery storefront preview for India with a mainly black-and-white theme and small maroon highlights. The preview is not a live shop.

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

The user's latest direction supersedes the earlier maroon/mandala treatment: “maroon colours just for highlights main focus is black and white as theme colour.” Use a modern premium adult woman in stylish clothing wearing artificial jewellery, with three jewellery-focused editorial transition cuts in the hero and a relevant catchy line. Keep “Why Choose Us” at the bottom of the homepage. Do not repeat product photographs throughout a page or create multiple products from alternate views of one piece. Preserve real product appearance, keep AI campaign imagery distinct from actual catalogue photographs, and respect reduced motion.

## Gotchas

- Every product and price is a sample. Keep preview noindex until owner approvals and the production build are complete.
- Newsletter and enquiry submissions save to PostgreSQL; email sending is not connected.
- The supplied visual reference required authentication and was not visually inspected.
- See `docs/OWNER-CONFIRMATIONS.md` for the master brief's outstanding requirements. Never claim production SEO or payment testing has passed.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details

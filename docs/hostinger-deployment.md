# Hostinger production preparation

This is the existing pnpm workspace: React/Vite storefront, Express 5 API, and
Drizzle/PostgreSQL data access. Hostinger should run one Node.js process; that
Express process serves `/api/*`, SEO endpoints, static Vite assets, and the
client-side storefront routes from the same origin.

This guide prepares the repository only. It does not publish the app, change
DNS, migrate production records, copy image objects, or create provider
accounts.

## Hostinger settings

Connect the separate private Hostinger repository from hPanel and deploy the
repository root. Do not point this workflow at the existing public storefront
repository.

| Setting | Value |
| --- | --- |
| Project root | `/` (repository root) |
| Framework | Other / Node.js Web App |
| Package manager | pnpm `10.26.1` |
| Node.js | `24.x` (`.node-version` and `engines` both declare 24) |
| Install command | `pnpm install --frozen-lockfile` |
| Frontend build | `NODE_ENV=production BASE_PATH=/ pnpm --filter @workspace/dazzling-darlings run build` |
| Backend build | `pnpm --filter @workspace/api-server run build` |
| Combined build | `pnpm run hostinger:build` |
| Start command | `pnpm start` |
| Server entry file | `artifacts/api-server/dist/index.mjs` |
| Runtime port | Hostinger-provided `PORT`; do not hard-code it |
| Bind address | `0.0.0.0` |

Install dev dependencies during the build; Vite and esbuild are build-time
packages. The production Express bundle is started after both build steps
complete. The Vite build defaults to `BASE_PATH=/` and does not need `PORT`.
If hPanel does not offer Node 24, do not silently lower the project version;
confirm Hostinger's currently supported version and run the full verification
suite against that version first.

## External PostgreSQL

Hostinger must be given an external PostgreSQL connection. **Recommended
starting point: Neon PostgreSQL with its pooled connection URL and TLS enabled.**
Any managed PostgreSQL provider that supports standard PostgreSQL URLs, TLS,
and connection pooling should work with the existing `pg` driver.

1. Create a separate production database with the provider.
2. Copy its pooled connection URL into Hostinger's runtime secret named
   `DATABASE_URL`. The URL must include TLS, for example the provider's
   `sslmode=require` option. Do not use the Replit development URL.
3. Set `PG_POOL_MAX=5` unless the provider or hosting plan requires a lower
   limit. The API defaults to five connections and rejects values outside
   `1..20`.
4. Generate and review schema migrations with
   `pnpm --filter @workspace/db run generate`.
5. Apply the reviewed migrations to the intended production database with
   `pnpm --filter @workspace/db run migrate` while `DATABASE_URL` points to
   that database. Do this from a secure environment; do not put the URL in a
   committed file.
6. Do not use `push-force`, run the preview seed, or run DDL at app startup.
   The migration command applies checked-in Drizzle migrations; it does not
   copy product rows.

The checked-in baseline migration creates the current five tables and contains
no catalogue inserts or drop statements. It assumes a new, empty production
database. If the target already has tables or data, stop and reconcile/baseline
its schema before applying this initial migration; do not run it blindly.

The current workspace's `DATABASE_URL` is classified as Replit-managed
development PostgreSQL. It is not Hostinger's production database. The schema
contains products, collections, newsletter subscriptions, enquiries, and
reviews. The catalogue in this project is still marked as sample/preview data;
the production database must not be populated from the preview seed. The
storefront will have an empty catalogue until owner-approved production rows
are provided and loaded.

## Production image storage

The existing image URLs are allowlisted API paths such as
`/api/media/<filename>`. Those URLs and the current GCS object-key mapping are
preserved. Replit development continues to use App Storage; production reads
from a private S3-compatible bucket through the API.

**Recommended provider: Cloudflare R2**, using its S3-compatible API and the
AWS SDK for JavaScript. Other S3-compatible providers can be used by setting
their endpoint and region. Create a bucket, an access key restricted to that
bucket, and enter the values listed in `.env.example` in Hostinger's
environment-variable settings. The bucket keys must retain the existing
`public/owner-catalogue/` and `public/campaign/` prefixes.

The current image bytes are in Replit App Storage, not in this repository. The
one-time copy tool is:

```sh
pnpm --filter @workspace/api-server run media:migrate-to-s3
```

It defaults to a read-only dry run and prints a count/size summary. To copy,
run it from the Replit workspace after configuring the target bucket's
environment variables in a secure environment:

```sh
pnpm --filter @workspace/api-server run media:migrate-to-s3 -- --apply
```

The copy reads only the two allowlisted prefixes, preserves the object keys,
does not delete or modify the Replit source objects, and can be rerun. This
guide does not run that copy. Product-image delivery on Hostinger remains
untested until the bucket is provisioned and the copy has completed.

## Clerk authentication

Hostinger runtime/build settings need:

- `VITE_CLERK_PUBLISHABLE_KEY` at **frontend build time**.
- `CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY` at **API runtime**.
- `VITE_CLERK_PROXY_URL=/api/__clerk` at build time when using the included
  same-origin proxy. The proxy requires `CLERK_SECRET_KEY` at runtime.
- `REVIEW_ADMIN_EMAILS` at runtime: comma-separated verified email addresses
  allowed to moderate reviews.

Only the publishable key belongs in the browser. Never define
`CLERK_SECRET_KEY` with a `VITE_` prefix or place it in frontend code.

The current app uses Replit-managed Clerk. Replit's documentation does not
confirm whether those managed credentials can be used on a separately hosted
Hostinger domain. The Clerk dashboard check reports that personal Pro access is
required, so the Hostinger allowed domain/origin, production callback URLs,
key portability, sign-in, and review-admin authorization could not be
confirmed here. Before launch, verify that the chosen production Clerk
instance accepts the exact HTTPS Hostinger origin (`https://<production-hostname>`)
and the `/api/__clerk` proxy. Register the exact OAuth callback/redirect URL
shown by the selected Clerk production instance; do not guess it. The app's
browser routes are `/sign-in` and `/sign-up`, and the review queue is
`/admin/reviews`. If the managed instance does not support the Hostinger
domain, use a Clerk instance whose owner can configure that domain; do not
replace keys until the owner selects and configures it.

## Environment variables

`.env.example` contains safe placeholders only. Configure values in Hostinger;
never commit a filled `.env` or put secrets in the ZIP.

| Variable | Where | Required? |
| --- | --- | --- |
| `PORT` | Runtime | Hostinger supplies it |
| `NODE_ENV=production` | Runtime | Yes |
| `DATABASE_URL` | Runtime / migration command | Yes |
| `PG_POOL_MAX` | Runtime | Optional; default `5` |
| `CLERK_PUBLISHABLE_KEY` | Runtime | Required for server-side Clerk configuration |
| `CLERK_SECRET_KEY` | Runtime | Required for Clerk proxy and authenticated admin API |
| `VITE_CLERK_PUBLISHABLE_KEY` | Frontend build | Required for sign-in/sign-up |
| `VITE_CLERK_PROXY_URL` | Frontend build | Optional; use `/api/__clerk` with the included proxy |
| `REVIEW_ADMIN_EMAILS` | Runtime | Required to authorize a review admin |
| `IMAGE_STORAGE_ENDPOINT` | Runtime / media copy | Required for S3-compatible production images |
| `IMAGE_STORAGE_REGION` | Runtime / media copy | Optional; defaults to `auto` |
| `IMAGE_STORAGE_BUCKET` | Runtime / media copy | Required for production images |
| `IMAGE_STORAGE_ACCESS_KEY_ID` | Runtime / media copy | Required secret for production images |
| `IMAGE_STORAGE_SECRET_ACCESS_KEY` | Runtime / media copy | Required secret for production images |
| `IMAGE_STORAGE_FORCE_PATH_STYLE` | Runtime / media copy | Optional; defaults to `true` |
| `VITE_SEO_INDEXABLE=false` | Frontend build and API runtime | Keep `false` until launch approval |
| `VITE_PUBLIC_SITE_URL` | Frontend build and API runtime | Optional while indexing is disabled |
| `LOG_LEVEL` | Runtime | Optional; defaults to `info` |
| `BASE_PATH=/` | Frontend build | Optional; defaults to `/` |
| `DEFAULT_OBJECT_STORAGE_BUCKET_ID` | Replit development only | Do not configure on Hostinger |
| `PRIVATE_OBJECT_DIR`, `PUBLIC_OBJECT_SEARCH_PATHS` | Replit development only | Do not configure on Hostinger |

`VITE_*` values are embedded into the frontend bundle during the build.
Changing them after a build requires rebuilding the frontend.

## SEO and launch boundaries

No existing page, SEO metadata, page headings, canonical logic, sitemap logic,
or internal link was changed. The existing `/pages/about` page is also
reachable through the requested `/about` alias. The app remains `noindex`: the API adds
`X-Robots-Tag: noindex, nofollow`, `robots.txt` disallows crawling, and SEO
indexing remains disabled by default. Keep `VITE_SEO_INDEXABLE=false` until the
owner approves launch.

This is still a preview storefront. Prices and product information are sample
data; checkout and payment processing are not implemented; newsletter and
enquiry submissions are stored but email delivery is not connected. Do not
present it as ready for real orders.

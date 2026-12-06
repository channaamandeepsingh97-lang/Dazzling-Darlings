# Hostinger environment-variable setup

This guide describes the current Hostinger-ready Dazzling Darlings project. It
does not add integrations or enable search indexing. Configure values in
Hostinger's environment settings; do not commit a populated `.env` file or put
credentials in a ZIP.

Use the repository root as the project root, `pnpm run build` as the build
command, and `pnpm start` as the start command. The root build script sets
`NODE_ENV=production` and `BASE_PATH=/` for the storefront build. The start
script sets `NODE_ENV=production` and the API reads Hostinger's runtime `PORT`.

`VITE_*` values are compiled into the browser bundle. Set them before the
Hostinger build; changing them later requires another build. Set any value
needed by both the browser build and API runtime in both environments.

## App and PostgreSQL

| Exact variable | Required? | Production value or source | Can the app start without it? | Area |
| --- | --- | --- | --- | --- |
| `PORT` | Required at runtime | Use the numeric port assigned by Hostinger. Do not hard-code a port. | **No.** The API exits if `PORT` is missing or invalid. | Host/runtime |
| `NODE_ENV` | Production mode required; the supplied scripts set it | `production`. `pnpm start` sets this at runtime; the storefront build also sets it. Set it in Hostinger too if its build or start commands bypass those scripts. | With `pnpm start`, **yes**—the script supplies it. Starting the server directly without it can leave the production frontend fallback disabled. | Host/runtime |
| `DATABASE_URL` | Required | A production PostgreSQL URL from a managed provider. Use its pooled connection URL with TLS enabled (for example, provider-supported `sslmode=require`). Keep it private. | **No if omitted.** The database package throws during API startup when it is absent. If the URL is present but the database is unreachable, the process may start, while database-backed requests fail. | PostgreSQL |
| `PG_POOL_MAX` | Optional | Whole number from `1` to `20`; default is `5`. Keep `5` unless the provider or plan requires a lower connection limit. | **Yes.** | PostgreSQL |

Hostinger does not provide this project with an assumed database. Provision an
external managed PostgreSQL database, configure `DATABASE_URL`, and apply only
reviewed migrations to the intended production database. Do not run the preview
seed or a force-push schema command.

## Clerk authentication

The app can boot without Clerk settings, but sign-in, the Clerk proxy, and
review moderation will not be fully usable. The current Replit-managed Clerk
credentials have not been confirmed for a separate Hostinger domain. Use a
Clerk instance whose owner can configure the final HTTPS domain and verify its
allowed origins and redirect URLs before launch.

| Exact variable | Required? | Production value or source | Can the app start without it? | Area |
| --- | --- | --- | --- | --- |
| `CLERK_PUBLISHABLE_KEY` | Required for server-side Clerk configuration and protected review administration | The production publishable key from the selected Clerk instance. It must match that instance and its allowed domain. | **Yes**, but server-side Clerk authentication is not ready. | Clerk |
| `CLERK_SECRET_KEY` | Required for the Clerk proxy and Clerk server API calls | The matching production secret key from the selected Clerk instance. Store as a server-side secret only. Never use a `VITE_` prefix. | **Yes**, but the proxy is inactive and authenticated Clerk operations will fail. | Clerk |
| `VITE_CLERK_PUBLISHABLE_KEY` | Required at frontend build time for sign-in and sign-up | The production publishable key for the selected Clerk instance. It is public and is embedded in the frontend bundle. | The Node process can start, but browser authentication is not configured. | Clerk |
| `VITE_CLERK_PROXY_URL` | Optional; recommended for the included same-origin proxy | Use `/api/__clerk` when using the app's proxy on the Hostinger origin. The proxy also needs `CLERK_SECRET_KEY` at runtime. | **Yes.** Without it, Clerk may use its direct endpoint; whether that works depends on the selected Clerk domain configuration. | Clerk |
| `REVIEW_ADMIN_EMAILS` | Required only to authorize review administrators | Comma-separated verified email addresses permitted to moderate reviews. Add only owner-approved addresses. | **Yes.** The app starts, but review-admin requests remain unconfigured and are denied. | Clerk / review access |

Keep `CLERK_SECRET_KEY` out of frontend build variables, browser code, logs, and
the downloadable ZIP. The publishable key is not a substitute for the secret
key.

## Production image storage

These variables configure the S3-compatible bucket used by `/api/media/*`.
They are not needed for the Node process to boot, but the product-image endpoint
returns an unavailable response until the required settings are present and the
existing media objects have been copied to the bucket.

| Exact variable | Required? | Production value or source | Can the app start without it? | Area |
| --- | --- | --- | --- | --- |
| `IMAGE_STORAGE_ENDPOINT` | Required for production image delivery | S3-compatible endpoint from the provider. For Cloudflare R2, use the endpoint shown for the account/bucket. | **Yes**, but image requests fail. | Image storage |
| `IMAGE_STORAGE_REGION` | Optional | Provider's region; defaults to `auto` (the documented R2 setting). | **Yes.** | Image storage |
| `IMAGE_STORAGE_BUCKET` | Required for production image delivery | Exact bucket name created at the provider. | **Yes**, but image requests fail. | Image storage |
| `IMAGE_STORAGE_ACCESS_KEY_ID` | Required for production image delivery | Access key ID created for the target bucket. Restrict it to the needed bucket and keep it private. | **Yes**, but image requests fail. | Image storage |
| `IMAGE_STORAGE_SECRET_ACCESS_KEY` | Required for production image delivery | Secret access key paired with that access key ID. Store only as a secret. | **Yes**, but image requests fail. | Image storage |
| `IMAGE_STORAGE_FORCE_PATH_STYLE` | Optional | Defaults to `true`. Keep `true` for the documented R2 setup unless the chosen provider requires virtual-host-style requests; use `false` only when required by that provider. | **Yes.** | Image storage |

The source images are in Replit App Storage, not in the source ZIP. The
one-time media-copy command also needs `DEFAULT_OBJECT_STORAGE_BUCKET_ID` in
the **Replit source environment**. Do not set that source-bucket variable on
Hostinger. Complete and verify the copy before expecting production images to
load; the copy is not performed by the app startup command.

## SEO and logging

Keep the current noindex protection in place until the owner approves launch.
The frontend and API both default to non-indexable behavior when the index
switch is absent, but explicitly configure it as `false` in both the frontend
build environment and API runtime.

| Exact variable | Required? | Production value or source | Can the app start without it? | Area |
| --- | --- | --- | --- | --- |
| `VITE_SEO_INDEXABLE` | Optional for startup; set explicitly to preserve the current SEO state | `false` at frontend build time and API runtime. Do not set `true` without launch approval. | **Yes.** Missing is treated as non-indexable. | SEO / indexing |
| `VITE_PUBLIC_SITE_URL` | Optional while indexing is disabled and the public origin is unconfirmed | If needed, use the exact confirmed public HTTPS origin, with no path, query, or fragment. Set it at frontend build time and API runtime. Until the real production origin is confirmed, leave it unset. | **Yes.** Without it, the app omits generated canonical URLs and the SEO endpoints remain disabled. | SEO / site URL |
| `LOG_LEVEL` | Optional | Pino logging level; defaults to `info`. | **Yes.** | Server logging |

The existing `.env.example` contains `https://example.invalid` as a placeholder
for `VITE_PUBLIC_SITE_URL`. **Do not deploy that placeholder.** Leave the value
unset until the actual public HTTPS origin is confirmed. Supplying a real origin
does not itself enable indexing; keep `VITE_SEO_INDEXABLE=false`.

## Build-only and Replit-only settings

| Exact variable | Required? | Value or source | Can the Hostinger app start without it? | Area |
| --- | --- | --- | --- | --- |
| `BASE_PATH` | Optional build setting | `/` for the current root-domain deployment. The root `pnpm run build` script already sets this for the storefront build. | **Yes.** It is not a runtime requirement. | Frontend build |
| `REPL_ID` | Replit development only | Replit supplies it for development tooling and development media selection. Do not set it on Hostinger. | **Yes.** | Replit development |
| `DEFAULT_OBJECT_STORAGE_BUCKET_ID` | Replit environment only, for Replit App Storage and the one-time media migration | The source App Storage bucket identifier, available in the Replit environment. Do not copy it to Hostinger. | **Yes** for the Hostinger app; Replit media reads and the Replit-to-S3 copy command need it in their source environment. | Image storage / migration |
| `PRIVATE_OBJECT_DIR` | Not used by the Hostinger app | Replit-side storage setting; do not configure on Hostinger. | **Yes.** | Replit development |
| `PUBLIC_OBJECT_SEARCH_PATHS` | Not used by the Hostinger app | Replit-side storage setting; do not configure on Hostinger. | **Yes.** | Replit development |

`REPLIT_SIDECAR_ENDPOINT` is a code constant, not an environment variable, so
there is no Hostinger setting to enter for it.

## Payment, delivery, and email

The current project has no payment-provider, delivery/carrier, or
transactional-email environment variables. No payment or delivery provider is
configured by setting an environment value. Checkout/payment processing,
shipping integration, and email delivery remain separate implementation and
provider-setup work.

## Minimum Hostinger checklist

1. Set the Hostinger-assigned `PORT` by using the platform's runtime value; do
   not replace it with a fixed number.
2. Add a pooled TLS `DATABASE_URL` for the production PostgreSQL database.
3. Keep `VITE_SEO_INDEXABLE=false` in both build and runtime environments.
4. Add the selected production Clerk values only after the final domain and
   Clerk domain configuration are confirmed.
5. Add the complete S3-compatible image-storage set and copy the existing
   media objects before relying on product images.
6. Set `VITE_PUBLIC_SITE_URL` only to the confirmed public HTTPS origin; never
   use the `.env.example` placeholder.
7. Keep all secret values in Hostinger's environment settings, not in source,
   logs, or ZIP files.

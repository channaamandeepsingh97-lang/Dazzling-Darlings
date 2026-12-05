# Hostinger deployment

This repository is a pnpm monorepo. Hostinger's managed Node.js apps support
GitHub deployment, Node.js 24, and custom build settings. Deploy the full
repository root as one Express-backed app so the same process serves the API
and the built React storefront.

## Hostinger build settings

In hPanel, open **Websites → Add Website → Push your code, we host it**, connect
GitHub, and grant the Hostinger GitHub App access to the private
`Dazzling-Darlings-Hostinger` repository.

Use these settings:

| Setting | Value |
| --- | --- |
| Source branch | `main` |
| Root directory | `/` |
| Framework | Other |
| Node.js version | `24` |
| Package manager | `pnpm` |
| Build script | `hostinger:build` |
| Entry file | `artifacts/api-server/dist/index.mjs` |

The build compiles the Express API and creates the storefront files in
`artifacts/dazzling-darlings/dist/public`. The API process serves those files,
including client-side routes. Hostinger supplies the runtime `PORT`.

## Required setup before production traffic

1. Create an external PostgreSQL database reachable from Hostinger and migrate
   the schema and approved catalogue data. Set `DATABASE_URL` in Hostinger's
   environment variables. Do not assume the Replit development database is
   reachable from Hostinger.
2. Configure Clerk for the Hostinger domain. Set `VITE_CLERK_PUBLISHABLE_KEY`
   before the first build; set `CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY`
   for the running API. If using the included Clerk proxy, set
   `VITE_CLERK_PROXY_URL` to `/api/__clerk` before building. Never commit
   secret values.
3. Migrate catalogue photographs away from Replit App Storage or replace its
   authentication adapter. The current media client calls Replit's local
   storage sidecar, which does not run on Hostinger. Setting a bucket ID alone
   will not make that client work there.
4. Test catalogue, sign-in, newsletter, contact, robots.txt, and sitemap routes
   on the Hostinger preview before connecting the production domain.

The project remains a preview storefront: product artwork and prices are
samples, and there is no checkout or payment processing.

## Automatic updates

After the first deployment, pushes to the connected `main` branch trigger a
new Hostinger build. Hostinger must be authorized to access this private
repository through its GitHub App.

## Hostinger references

- [Create a Node.js app](https://docs.hostinger.com/node.js/creating-an-app)
- [GitHub and GitLab deployments](https://docs.hostinger.com/node.js/git-deployments)
- [Build settings](https://docs.hostinger.com/node.js/build-settings)
- [Environment variables](https://docs.hostinger.com/node.js/environment-variables)

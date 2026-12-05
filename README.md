# Dazzling Darlings

An editorial jewellery storefront preview for India. The project is a pnpm
workspace with a React/Vite storefront, an Express API, and shared PostgreSQL
packages.

## Local development

Requirements: Node.js 24 and pnpm.

```sh
pnpm install
pnpm --filter @workspace/dazzling-darlings run dev
```

The API runs separately during Replit development:

```sh
pnpm --filter @workspace/api-server run dev
```

## Hostinger

The root package includes `hostinger:build` and `start` scripts for Hostinger's
managed Node.js hosting. Follow [the Hostinger deployment guide](docs/hostinger-deployment.md)
before connecting the private GitHub repository.

The production app still requires an external PostgreSQL database, Clerk
configuration, and a replacement for Replit App Storage authentication.
Do not commit environment secrets.

## Storefront status

This is a preview storefront, not a live shop. Product artwork and prices are
samples. There is no checkout or payment processing.

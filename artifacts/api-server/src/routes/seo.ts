import { Router, type IRouter } from "express";
import { db, productsTable } from "@workspace/db";

const router: IRouter = Router();

function getPublicOrigin(): string | null {
  if (process.env.VITE_SEO_INDEXABLE !== "true") return null;
  const configured = process.env.VITE_PUBLIC_SITE_URL?.trim();
  if (!configured) return null;

  try {
    const url = new URL(configured);
    if (url.protocol !== "https:" || url.pathname !== "/" || url.search || url.hash) return null;
    return url.origin;
  } catch {
    return null;
  }
}

function xmlEscape(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}

function categoryHandle(type: string): string {
  const slug = type.toLowerCase().trim().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return slug.endsWith("s") ? slug : `${slug}s`;
}

async function getPublishedProducts() {
  const products = await db.select().from(productsTable);
  return products.filter((product) => !product.isSample);
}

router.get("/robots.txt", async (_req, res, next) => {
  try {
    const origin = getPublicOrigin();
    const products = origin ? await getPublishedProducts() : [];
    if (!origin || products.length === 0) {
      res.type("text/plain").send("User-agent: *\nDisallow: /\n");
      return;
    }

    res.setHeader("Cache-Control", "public, max-age=1800");
    res.type("text/plain").send([
      "User-agent: *",
      "Allow: /",
      "Disallow: /account",
      "Disallow: /cart",
      "Disallow: /checkout",
      "Disallow: /wishlist",
      `Sitemap: ${origin}/sitemap.xml`,
      "",
    ].join("\n"));
  } catch (error) {
    next(error);
  }
});

router.get("/sitemap.xml", async (_req, res, next) => {
  try {
    const origin = getPublicOrigin();
    if (!origin) {
      res.status(503).type("text/plain").send("Sitemap is disabled until a public site URL and indexing approval are configured.");
      return;
    }

    const products = await getPublishedProducts();
    if (products.length === 0) {
      res.status(503).type("text/plain").send("Sitemap is disabled until the catalogue contains confirmed, non-sample products.");
      return;
    }

    const locations = new Set<string>([
      `${origin}/`,
      `${origin}/collections/all`,
    ]);
    const collections = new Set(products.flatMap((product) => product.collections));
    const categories = new Set(products.map((product) => categoryHandle(product.type)));
    collections.forEach((handle) => locations.add(`${origin}/collections/${encodeURIComponent(handle)}`));
    categories.forEach((handle) => locations.add(`${origin}/collections/${encodeURIComponent(handle)}`));
    products.forEach((product) => locations.add(`${origin}/products/${encodeURIComponent(product.handle)}`));

    const xml = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      ...Array.from(locations, (location) => `  <url><loc>${xmlEscape(location)}</loc></url>`),
      "</urlset>",
      "",
    ].join("\n");

    res.setHeader("Cache-Control", "public, max-age=1800");
    res.type("application/xml").send(xml);
  } catch (error) {
    next(error);
  }
});

export default router;

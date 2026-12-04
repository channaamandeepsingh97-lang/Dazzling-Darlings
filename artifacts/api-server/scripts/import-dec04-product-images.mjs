// Safe catalogue image import. Dry-run is the default; --apply --confirm is required to write.
// Original image bytes are uploaded unchanged. Existing products and photos are never deleted.
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import pg from "pg";
import sharp from "sharp";
import { ownerMediaBucket, ownerPhotoObjects } from "../src/lib/public-media-client.ts";

const root = resolve(import.meta.dirname, "../../..");
const sourceDir = resolve(root, "attached_assets");
const args = process.argv.slice(2);
const apply = args.includes("--apply");
const confirmed = args.includes("--confirm");
const pricesArgument = args.find((arg) => arg.startsWith("--prices-file="));
const pricesPath = pricesArgument ? resolve(root, pricesArgument.slice("--prices-file=".length)) : undefined;
const knownDuplicates = [
  {
    duplicate: "IMG-20261128-WA0298_1796346448240.jpg",
    original: "IMG-20261128-WA0298(1)_1796346448098.jpg",
  },
  {
    duplicate: "IMG-20261128-WA0320_1796347938215.jpg",
    original: "IMG-20261128-WA0320(1)_1796347938179.jpg",
  },
];
const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");
const productImage = (source, id, label) => ({
  source,
  id,
  label,
  extension: source.split(".").at(-1).toLowerCase(),
});

const products = [
  {
    handle: "the-teardrop-tennis-bracelet",
    name: "The Teardrop Tennis Bracelet",
    type: "Bracelets",
    kind: "bracelet",
    collections: ["bracelets"],
    description: "A tennis-style bracelet with a teardrop-shaped centre detail and clear accents, shown in product and wrist views. Materials, dimensions and availability await confirmation.",
    photos: [
      productImage("IMG-20261128-WA0298(1)_1796346448098.jpg", "dd-20261204-tennis-product", "Product view"),
      productImage("IMG-20261128-WA0299(1)_1796346448086.jpg", "dd-20261204-tennis-wrist", "On the wrist"),
      productImage("Gemini_Generated_Image_bw7eaxbw7eaxbw7e_1796346448174.png", "dd-20261204-tennis-worn-gemini", "Wrist styling"),
      productImage("Gold_Diamond_Tennis_Bracelet_1796346448216.png", "dd-20261204-tennis-product-gold", "Alternate product view"),
    ],
  },
  {
    handle: "the-rope-chain-teardrop-necklace",
    name: "The Rope-Chain Teardrop Necklace",
    type: "Necklaces",
    kind: "necklace",
    collections: ["necklaces"],
    description: "A rope-chain necklace with a teardrop-shaped centre detail, shown in two product views. Materials, dimensions and availability await confirmation.",
    photos: [
      productImage("Gemini_Generated_Image_2x1n5r2x1n5r2x1n_1796346448113.png", "dd-20261204-rope-chain-product", "Product view"),
      productImage("IMG-20261128-WA0303_1796346448360.jpg", "dd-20261204-rope-chain-detail-wa0303", "Alternate product view"),
    ],
  },
  {
    handle: "dual-toned-hoops",
    name: "Dual Toned Hoops",
    type: "Earrings",
    kind: "hoops",
    collections: ["earrings", "hoops-huggies"],
    samplePrice: 449,
    description: "Sculpted mixed-tone hoop earrings shown in product and on-ear views. Materials, dimensions and availability await confirmation.",
    photos: [
      productImage("Gemini_Generated_Image_1czsa51czsa51czs_1796346448127.png", "dd-20261204-mixed-hoops-product", "Product view"),
      productImage("Gemini_Generated_Image_4jlfju4jlfju4jlf_1796346448150.png", "dd-20261204-mixed-hoops-worn-gemini", "On the ear"),
      productImage("IMG-20261128-WA0300_1796346448267.jpg", "dd-20261204-mixed-hoops-worn-wa0300", "Alternate ear view"),
      productImage("IMG-20261128-WA0301_1796346448282.jpg", "dd-20261204-mixed-hoops-product-wa0301", "Alternate product view"),
    ],
  },
  {
    handle: "dual-toned-heart-drops",
    name: "Dual Toned Heart Drops",
    type: "Earrings",
    kind: "studs",
    collections: ["earrings"],
    samplePrice: 699,
    description: "Layered heart-shaped drop earrings shown in product and on-ear views. Materials, dimensions and availability await confirmation.",
    photos: [
      productImage("IMG-20261128-WA0313_1796346448331.jpg", "dd-20261204-heart-drops-product-wa0313", "Product view"),
      productImage("Gemini_Generated_Image_ryuel5ryuel5ryue_1796346448192.png", "dd-20261204-heart-drops-worn-gemini", "On the ear"),
      productImage("IMG-20261128-WA0302_1796346448304.jpg", "dd-20261204-heart-drops-worn-wa0302", "Alternate ear view"),
    ],
  },
  {
    handle: "the-petite-teardrop-necklace",
    name: "The Petite Teardrop Necklace",
    type: "Necklaces",
    kind: "necklace",
    collections: ["necklaces"],
    description: "A fine-chain necklace with a teardrop-shaped centre detail, shown in a product view. Materials, dimensions and availability await confirmation.",
    photos: [
      productImage("IMG-20261128-WA0304_1796346448382.jpg", "dd-20261204-petite-teardrop-necklace", "Product view"),
    ],
  },
  {
    handle: "the-colour-block-bracelet",
    name: "The Colour-Block Bracelet",
    type: "Bracelets",
    kind: "bracelet",
    collections: ["bracelets"],
    description: "A segmented bracelet with multicolour rectangular accents, shown on the wrist. Materials, dimensions and availability await confirmation.",
    photos: [
      productImage("IMG-20261128-WA0311_1796346448415.jpg", "dd-20261204-colour-block-bracelet", "On the wrist"),
    ],
  },
  {
    handle: "the-star-panel-bangle",
    name: "The Star-Panel Bangle",
    type: "Bracelets",
    kind: "bracelet",
    collections: ["bracelets"],
    description: "A panelled bangle with contrasting star-like motifs, shown in a product view. Materials, dimensions and availability await confirmation.",
    photos: [
      productImage("IMG-20261128-WA0305_1796346448456.jpg", "dd-20261204-star-panel-bangle", "Product view"),
    ],
  },
  {
    handle: "stardrop-earrings",
    name: "Stardrop Earrings",
    type: "Earrings",
    kind: "studs",
    collections: ["earrings"],
    samplePrice: 699,
    description: "Starburst drop earrings shown in product and on-ear views. Materials, dimensions and availability await confirmation.",
    photos: [
      productImage("IMG-20261128-WA0307_1796346448509.jpg", "dd-20261204-starburst-product-wa0307", "Product view"),
      productImage("IMG-20261128-WA0306_1796346448483.jpg", "dd-20261204-starburst-worn-wa0306", "On the ear"),
      productImage("IMG-20261128-WA0308_1796346448551.jpg", "dd-20261204-starburst-worn-wa0308", "Alternate ear view"),
    ],
  },
  {
    handle: "mismatched-huggies",
    name: "Mismatched Huggies",
    type: "Earrings",
    kind: "studs",
    collections: ["earrings"],
    samplePrice: 559,
    description: "An intentionally mismatched pair of drop earrings, one with a sun motif and one cross. Materials, dimensions and availability await confirmation.",
    photos: [
      productImage("IMG-20261128-WA0318_1796347938148.jpg", "dd-20261204-sun-cross-product", "Product view"),
      productImage("IMG-20261128-WA0320(1)_1796347938179.jpg", "dd-20261204-sun-cross-sun-on-ear", "Sun earring on the ear"),
      productImage("IMG-20261128-WA0319(1)_1796347938200.jpg", "dd-20261204-sun-cross-cross-on-ear", "Cross earring on the ear"),
    ],
  },
];

function validatePlan() {
  if (args.includes("--dry-run") && apply) throw new Error("Choose either --dry-run or --apply, not both.");
  if (process.env.NODE_ENV === "production") throw new Error("This preview catalogue importer is disabled in production.");
  if (apply && !confirmed) throw new Error("Applying requires both --apply and --confirm.");

  const assignedPhotos = products.flatMap((product) => product.photos.map((photo) => ({ ...photo, product })));
  const sourceFiles = [...assignedPhotos.map((photo) => photo.source), ...knownDuplicates.map((item) => item.duplicate)];
  if (sourceFiles.length !== 24) throw new Error(`Expected 24 source files, found ${sourceFiles.length}.`);
  if (new Set(sourceFiles).size !== sourceFiles.length) throw new Error("A source filename is listed more than once.");
  if (new Set(assignedPhotos.map((photo) => photo.id)).size !== assignedPhotos.length) throw new Error("A media ID is assigned more than once.");
  if (new Set(products.map((product) => product.handle)).size !== products.length) throw new Error("A product handle is duplicated.");
  if (new Set(products.map((product) => product.name)).size !== products.length) throw new Error("A product name is duplicated.");
  return { assignedPhotos, sourceFiles };
}

async function readPrices() {
  const declaredPrices = Object.fromEntries(
    products.filter((product) => Number.isInteger(product.samplePrice))
      .map((product) => [product.handle, product.samplePrice]),
  );
  if (!pricesPath) return declaredPrices;
  const parsed = JSON.parse(await readFile(pricesPath, "utf8"));
  if (!parsed || Array.isArray(parsed) || typeof parsed !== "object") {
    throw new Error("The prices file must be a JSON object keyed by product handle.");
  }
  const expectedHandles = new Set(products.map((product) => product.handle));
  for (const handle of Object.keys(parsed)) {
    if (!expectedHandles.has(handle)) throw new Error(`Unknown product handle in prices file: ${handle}.`);
  }
  return { ...declaredPrices, ...parsed };
}

async function main() {
  const { assignedPhotos, sourceFiles } = validatePlan();
  const bytesByName = new Map();
  const hashByName = new Map();
  for (const filename of sourceFiles) {
    const bytes = await readFile(resolve(sourceDir, filename));
    bytesByName.set(filename, bytes);
    hashByName.set(filename, sha256(bytes));
  }
  for (const item of knownDuplicates) {
    if (hashByName.get(item.duplicate) !== hashByName.get(item.original)) {
      throw new Error(`The declared duplicate does not match ${item.original}; review the mapping before import.`);
    }
  }

  const hashOwners = new Map();
  for (const photo of assignedPhotos) {
    const hash = hashByName.get(photo.source);
    if (hashOwners.has(hash)) throw new Error(`Repeated image bytes: ${photo.source} and ${hashOwners.get(hash)}.`);
    hashOwners.set(hash, photo.source);
  }
  const prices = await readPrices();
  const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
  const client = await pool.connect();
  try {
    const before = (await client.query("SELECT id, handle, name, type, price, finish, description, collections, image_kind, is_sample, images FROM products ORDER BY id")).rows;
    const collectionsBefore = (await client.query("SELECT id, handle, title, subtitle FROM collections ORDER BY id")).rows;
    const collectionHandles = new Set(collectionsBefore.map((collection) => collection.handle));
    const existingHandles = new Set(before.map((product) => product.handle));
    const existingImageIds = new Set(before.flatMap((product) => (product.images ?? []).map((image) => image.id)));

    for (const product of products) {
      if (existingHandles.has(product.handle)) throw new Error(`Product already exists: ${product.handle}. Refusing to overwrite it.`);
      for (const handle of ["all", "new-in", ...product.collections]) {
        if (!collectionHandles.has(handle)) throw new Error(`Unknown collection handle: ${handle}.`);
      }
      for (const photo of product.photos) {
        if (existingImageIds.has(photo.id)) throw new Error(`Image ID already exists: ${photo.id}.`);
        const objectKey = `${photo.id}.${photo.extension}`;
        if (!ownerPhotoObjects[objectKey]) throw new Error(`Media path is not allowlisted: ${objectKey}.`);
      for (const format of ["webp", "avif"]) {
        if (!ownerPhotoObjects[`${photo.id}.${format}`]) throw new Error(`Media path is not allowlisted: ${photo.id}.${format}.`);
      }
      }
    }

    const metadata = await Promise.all(assignedPhotos.map(async (photo) => ({
      ...photo,
      dimensions: await sharp(bytesByName.get(photo.source)).metadata(),
    })));
    const dimensionsById = new Map(metadata.map((photo) => [photo.id, photo.dimensions]));
    const missingPrices = products.filter((product) => !Number.isInteger(prices[product.handle]) || prices[product.handle] <= 0);

    console.log(apply ? "APPLY PREFLIGHT — no writes have started yet." : "DRY RUN — no files or database rows were changed.");
    console.log(`Source files: ${sourceFiles.length}; unique image files to import: ${assignedPhotos.length}; exact duplicates skipped: ${knownDuplicates.length}`);
    console.log("Existing products to delete: 0");
    for (const photo of assignedPhotos) {
      console.log(`${photo.source} -> ${photo.product.name} -> ${photo.product.type} (${photo.product.collections.join(", ")}) -> ${photo.product.photos[0].id === photo.id ? "CREATE primary image" : "ADD to same product gallery"} [${dimensionsById.get(photo.id)?.width}x${dimensionsById.get(photo.id)?.height}]`);
    }
    for (const item of knownDuplicates) console.log(`${item.duplicate} -> exact duplicate of ${item.original} -> SKIP`);
    for (const product of missingPrices) console.log(`PRICE REQUIRED before apply: ${product.handle}`);
    console.log(`New product records proposed: ${products.length}; sample prices supplied: ${products.length - missingPrices.length}/${products.length}.`);

    if (!apply) return;
    if (missingPrices.length) {
      throw new Error(`Apply blocked: provide a positive integer price in rupees for each product via --prices-file=<json>.`);
    }

    const bucket = ownerMediaBucket();
    const uploadItems = await Promise.all(assignedPhotos.map(async (photo) => {
      const sourceBytes = bytesByName.get(photo.source);
      const converter = sharp(sourceBytes);
      const [webp, avif] = await Promise.all([
        converter.clone().webp({ lossless: true }).toBuffer(),
        converter.clone().avif({ lossless: true }).toBuffer(),
      ]);
      const originalContentType = photo.extension === "png" ? "image/png" : "image/jpeg";
      return [
        { key: `${photo.id}.${photo.extension}`, bytes: sourceBytes, contentType: originalContentType },
        { key: `${photo.id}.webp`, bytes: webp, contentType: "image/webp" },
        { key: `${photo.id}.avif`, bytes: avif, contentType: "image/avif" },
      ];
    }));
    const uploadItemsFlat = uploadItems.flat();
    for (const item of uploadItemsFlat) {
      const file = bucket.file(ownerPhotoObjects[item.key]);
      const [exists] = await file.exists();
      if (exists) throw new Error(`Refusing to overwrite existing media object: ${item.key}.`);
    }
    await Promise.all(uploadItemsFlat.map(async (item) => {
      await bucket.file(ownerPhotoObjects[item.key]).save(item.bytes, {
        resumable: false,
        preconditionOpts: { ifGenerationMatch: 0 },
        metadata: { contentType: item.contentType, cacheControl: "public, max-age=86400" },
      });
    }));

    await client.query("BEGIN");
    await client.query("SELECT pg_advisory_xact_lock(20261204)");
    const current = (await client.query("SELECT id, handle, name, type, price, finish, description, collections, image_kind, is_sample, images FROM products ORDER BY id FOR UPDATE")).rows;
    if (JSON.stringify(current) !== JSON.stringify(before)) throw new Error("Catalogue changed after preflight; refusing to apply.");
    for (const product of products) {
      const images = product.photos.map((photo) => {
        const dimensions = dimensionsById.get(photo.id);
        return {
          id: photo.id,
          avif: `/api/media/${photo.id}.avif`,
          webp: `/api/media/${photo.id}.webp`,
          alt: `${product.name}: ${photo.label.toLowerCase()}`,
          width: dimensions.width,
          height: dimensions.height,
          label: photo.label,
        };
      });
      await client.query(
        `INSERT INTO products (handle, name, type, price, finish, description, collections, image_kind, is_sample, images)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,true,$9::jsonb)`,
        [product.handle, product.name, product.type, prices[product.handle], "As photographed", product.description, ["all", "new-in", ...product.collections], product.kind, JSON.stringify(images)],
      );
    }
    const after = (await client.query("SELECT id, handle, name, type, price, finish, description, collections, image_kind, is_sample, images FROM products ORDER BY id")).rows;
    for (const oldProduct of before) {
      const currentProduct = after.find((product) => product.id === oldProduct.id);
      if (!currentProduct || JSON.stringify(currentProduct) !== JSON.stringify(oldProduct)) {
        throw new Error(`Existing product changed or was removed: ${oldProduct.handle}.`);
      }
    }
    const imageIds = after.flatMap((product) => (product.images ?? []).map((image) => image.id));
    if (new Set(imageIds).size !== imageIds.length) throw new Error("A photo is assigned to more than one product.");
    const collectionsAfter = (await client.query("SELECT id, handle, title, subtitle FROM collections ORDER BY id")).rows;
    if (JSON.stringify(collectionsAfter) !== JSON.stringify(collectionsBefore)) throw new Error("An existing category changed.");
    await client.query("COMMIT");
    console.log(`Applied: ${assignedPhotos.length} unchanged originals uploaded and ${products.length} new sample products added. No existing products were deleted or modified.`);
  } catch (error) {
    try { await client.query("ROLLBACK"); } catch {}
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});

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

const existingPhotoAttachments = [
  {
    productHandle: "the-oval-centre-cuff",
    productName: "The Oval Centre Cuff",
    photo: productImage("IMG-20261128-WA0138(1)_1796348480175.jpg", "dd-20261204-oval-centre-product", "Product view"),
  },
  {
    productHandle: "the-folded-studs",
    productName: "The Folded Studs",
    photo: productImage("IMG-20261128-WA0140(1)_1796348480144.jpg", "dd-20261204-folded-studs-product", "Product view"),
  },
  {
    productHandle: "the-pearl-inspired-drop-earrings",
    productName: "The Pearl-Inspired Drop Earrings",
    photo: productImage("IMG-20261128-WA0142_1796348480039.jpg", "dd-20261204-pearl-drop-product", "Product view"),
  },
  {
    productHandle: "the-eye-pendant-necklace",
    productName: "The Eye Pendant Necklace",
    photo: productImage("IMG-20261128-WA0154(1)_1796348479917.jpg", "dd-20261204-eye-necklace-worn", "On the neck"),
  },
];

function validatePlan() {
  if (args.includes("--dry-run") && apply) throw new Error("Choose either --dry-run or --apply, not both.");
  if (process.env.NODE_ENV === "production") throw new Error("This preview catalogue importer is disabled in production.");
  if (apply && !confirmed) throw new Error("Applying requires both --apply and --confirm.");

  const newProductPhotos = products.flatMap((product) => product.photos.map((photo) => ({ ...photo, product })));
  const galleryPhotos = existingPhotoAttachments.map((attachment) => ({
    ...attachment.photo,
    product: { name: attachment.productName },
    targetProductHandle: attachment.productHandle,
  }));
  const assignedPhotos = [...newProductPhotos, ...galleryPhotos];
  const sourceFiles = [...assignedPhotos.map((photo) => photo.source), ...knownDuplicates.map((item) => item.duplicate)];
  if (sourceFiles.length !== 28) throw new Error(`Expected 28 source files, found ${sourceFiles.length}.`);
  if (new Set(sourceFiles).size !== sourceFiles.length) throw new Error("A source filename is listed more than once.");
  if (new Set(assignedPhotos.map((photo) => photo.id)).size !== assignedPhotos.length) throw new Error("A media ID is assigned more than once.");
  if (new Set(products.map((product) => product.handle)).size !== products.length) throw new Error("A product handle is duplicated.");
  if (new Set(products.map((product) => product.name)).size !== products.length) throw new Error("A product name is duplicated.");
  return { assignedPhotos, newProductPhotos, galleryPhotos, sourceFiles };
}

function storedImage(photo, productName, dimensions) {
  return {
    id: photo.id,
    avif: `/api/media/${photo.id}.avif`,
    webp: `/api/media/${photo.id}.webp`,
    alt: `${productName}: ${photo.label.toLowerCase()}`,
    width: dimensions.width,
    height: dimensions.height,
    label: photo.label,
  };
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
  const { assignedPhotos, newProductPhotos, galleryPhotos, sourceFiles } = validatePlan();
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
    const existingByHandle = new Map(before.map((product) => [product.handle, product]));
    const imageOwnerById = new Map();
    for (const product of before) {
      for (const image of product.images ?? []) {
        if (imageOwnerById.has(image.id)) throw new Error(`Existing catalogue repeats image ID: ${image.id}.`);
        imageOwnerById.set(image.id, product.handle);
      }
    }
    const productsToCreate = [];
    const existingProductPhotoAdds = [];

    for (const product of products) {
      const existingProduct = existingByHandle.get(product.handle);
      if (existingProduct) {
        const expectedCollections = ["all", "new-in", ...product.collections];
        const matchesPlan = existingProduct.name === product.name
          && existingProduct.type === product.type
          && (prices[product.handle] === undefined || Number(existingProduct.price) === prices[product.handle])
          && existingProduct.finish === "As photographed"
          && existingProduct.description === product.description
          && JSON.stringify(existingProduct.collections) === JSON.stringify(expectedCollections)
          && existingProduct.image_kind === product.kind
          && existingProduct.is_sample === true;
        if (!matchesPlan) throw new Error(`Product handle already exists with different data: ${product.handle}. Refusing to overwrite it.`);
        for (const photo of product.photos) {
          const owner = imageOwnerById.get(photo.id);
          if (owner && owner !== product.handle) throw new Error(`Image ID ${photo.id} is already assigned to ${owner}.`);
          if (!owner) existingProductPhotoAdds.push({ ...photo, product, targetProductHandle: product.handle });
        }
      } else {
        productsToCreate.push(product);
        for (const photo of product.photos) {
          const owner = imageOwnerById.get(photo.id);
          if (owner) throw new Error(`Image ID ${photo.id} is already assigned to ${owner}.`);
        }
      }
      for (const handle of ["all", "new-in", ...product.collections]) {
        if (!collectionHandles.has(handle)) throw new Error(`Unknown collection handle: ${handle}.`);
      }
      for (const photo of product.photos) {
        const objectKey = `${photo.id}.${photo.extension}`;
        if (!ownerPhotoObjects[objectKey]) throw new Error(`Media path is not allowlisted: ${objectKey}.`);
        for (const format of ["webp", "avif"]) {
          if (!ownerPhotoObjects[`${photo.id}.${format}`]) throw new Error(`Media path is not allowlisted: ${photo.id}.${format}.`);
        }
      }
    }

    const existingGalleryPhotoAdds = [];
    for (const attachment of existingPhotoAttachments) {
      if (!existingByHandle.has(attachment.productHandle)) {
        throw new Error(`Existing product not found: ${attachment.productHandle}.`);
      }
      const owner = imageOwnerById.get(attachment.photo.id);
      if (owner && owner !== attachment.productHandle) {
        throw new Error(`Image ID ${attachment.photo.id} is already assigned to ${owner}.`);
      }
      if (!owner) existingGalleryPhotoAdds.push({
        ...attachment.photo,
        product: { name: attachment.productName },
        targetProductHandle: attachment.productHandle,
      });
      for (const objectKey of [
        `${attachment.photo.id}.${attachment.photo.extension}`,
        `${attachment.photo.id}.webp`,
        `${attachment.photo.id}.avif`,
      ]) {
        if (!ownerPhotoObjects[objectKey]) throw new Error(`Media path is not allowlisted: ${objectKey}.`);
      }
    }

    const photosToAddToExisting = [...existingProductPhotoAdds, ...existingGalleryPhotoAdds];
    const photosToUpload = assignedPhotos.filter((photo) => !imageOwnerById.has(photo.id));

    const metadata = await Promise.all(assignedPhotos.map(async (photo) => ({
      ...photo,
      dimensions: await sharp(bytesByName.get(photo.source)).metadata(),
    })));
    const dimensionsById = new Map(metadata.map((photo) => [photo.id, photo.dimensions]));
    const missingPrices = products.filter((product) => !Number.isInteger(prices[product.handle]) || prices[product.handle] <= 0);

    console.log(apply ? "APPLY PREFLIGHT — no writes have started yet." : "DRY RUN — no files or database rows were changed.");
    console.log(`Source files: ${sourceFiles.length}; unique planned images: ${assignedPhotos.length}; new media files to upload: ${photosToUpload.length}; exact duplicates skipped: ${knownDuplicates.length}`);
    console.log("Existing products to delete: 0");
    for (const photo of newProductPhotos) {
      const owner = imageOwnerById.get(photo.id);
      const action = owner === photo.product.handle
        ? "ALREADY ATTACHED"
        : existingByHandle.has(photo.product.handle)
          ? "ADD to existing product gallery"
          : photo.product.photos[0].id === photo.id
            ? "CREATE primary image"
            : "ADD to same product gallery";
      console.log(`${photo.source} -> ${photo.product.name} -> ${photo.product.type} (${photo.product.collections.join(", ")}) -> ${action} [${dimensionsById.get(photo.id)?.width}x${dimensionsById.get(photo.id)?.height}]`);
    }
    for (const photo of galleryPhotos) {
      const alreadyAttached = imageOwnerById.get(photo.id) === photo.targetProductHandle;
      console.log(`${photo.source} -> ${photo.product.name} -> ${alreadyAttached ? "ALREADY ATTACHED" : "ATTACH to existing product gallery"} [${dimensionsById.get(photo.id)?.width}x${dimensionsById.get(photo.id)?.height}]`);
    }
    for (const item of knownDuplicates) console.log(`${item.duplicate} -> exact duplicate of ${item.original} -> SKIP`);
    for (const product of missingPrices) console.log(`PRICE REQUIRED before apply: ${product.handle}`);
    console.log(`New product records proposed: ${productsToCreate.length}; existing product galleries to update: ${photosToAddToExisting.length}; already-present products: ${products.length - productsToCreate.length}; sample prices supplied: ${products.length - missingPrices.length}/${products.length}.`);

    if (!apply) return;
    if (missingPrices.length) {
      throw new Error(`Apply blocked: provide a positive integer price in rupees for each product via --prices-file=<json>.`);
    }

    const bucket = ownerMediaBucket();
    const uploadItems = await Promise.all(photosToUpload.map(async (photo) => {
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
    const itemsToUpload = [];
    for (const item of uploadItemsFlat) {
      const file = bucket.file(ownerPhotoObjects[item.key]);
      const [exists] = await file.exists();
      if (exists) {
        const [existingBytes] = await file.download();
        if (sha256(existingBytes) !== sha256(item.bytes)) {
          throw new Error(`Existing media object has different contents: ${item.key}. Refusing to overwrite it.`);
        }
      } else {
        itemsToUpload.push(item);
      }
    }
    await Promise.all(itemsToUpload.map(async (item) => {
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
    for (const product of productsToCreate) {
      const images = product.photos.map((photo) => storedImage(photo, product.name, dimensionsById.get(photo.id)));
      await client.query(
        `INSERT INTO products (handle, name, type, price, finish, description, collections, image_kind, is_sample, images)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,true,$9::jsonb)`,
        [product.handle, product.name, product.type, prices[product.handle], "As photographed", product.description, ["all", "new-in", ...product.collections], product.kind, JSON.stringify(images)],
      );
    }
    const galleryImagesByHandle = new Map();
    for (const photo of photosToAddToExisting) {
      const images = galleryImagesByHandle.get(photo.targetProductHandle) ?? [];
      images.push(storedImage(photo, photo.product.name, dimensionsById.get(photo.id)));
      galleryImagesByHandle.set(photo.targetProductHandle, images);
    }
    for (const [handle, newImages] of galleryImagesByHandle) {
      const originalProduct = before.find((product) => product.handle === handle);
      await client.query(
        "UPDATE products SET images = $1::jsonb WHERE handle = $2",
        [JSON.stringify([...(originalProduct.images ?? []), ...newImages]), handle],
      );
    }
    const after = (await client.query("SELECT id, handle, name, type, price, finish, description, collections, image_kind, is_sample, images FROM products ORDER BY id")).rows;
    const attachmentsByHandle = new Map();
    for (const photo of photosToAddToExisting) {
      const images = attachmentsByHandle.get(photo.targetProductHandle) ?? [];
      images.push(storedImage(photo, photo.product.name, dimensionsById.get(photo.id)));
      attachmentsByHandle.set(photo.targetProductHandle, images);
    }
    for (const oldProduct of before) {
      const currentProduct = after.find((product) => product.id === oldProduct.id);
      const expectedProduct = {
        ...oldProduct,
        images: [...(oldProduct.images ?? []), ...(attachmentsByHandle.get(oldProduct.handle) ?? [])],
      };
      if (!currentProduct || JSON.stringify(currentProduct) !== JSON.stringify(expectedProduct)) {
        throw new Error(`Existing product changed or was removed: ${oldProduct.handle}.`);
      }
    }
    const imageIds = after.flatMap((product) => (product.images ?? []).map((image) => image.id));
    if (new Set(imageIds).size !== imageIds.length) throw new Error("A photo is assigned to more than one product.");
    const collectionsAfter = (await client.query("SELECT id, handle, title, subtitle FROM collections ORDER BY id")).rows;
    if (JSON.stringify(collectionsAfter) !== JSON.stringify(collectionsBefore)) throw new Error("An existing category changed.");
    await client.query("COMMIT");
    console.log(`Applied: ${itemsToUpload.length} media objects uploaded, ${productsToCreate.length} new sample products added, and ${photosToAddToExisting.length} existing product galleries extended. No existing products were deleted.`);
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

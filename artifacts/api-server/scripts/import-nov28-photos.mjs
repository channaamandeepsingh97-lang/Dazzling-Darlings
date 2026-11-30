// Maintainer-only catalogue import. No frontend, theme, route or existing price changes.
import sharp from "sharp";
import pg from "pg";
import { createHash } from "node:crypto";
import { readdir, readFile, writeFile, mkdir } from "node:fs/promises";
import { resolve, relative } from "node:path";
import { ownerMediaBucket, ownerPhotoObjects } from "../src/lib/public-media-client.ts";

const root = resolve(import.meta.dirname, "../../..");
const sourceDir = resolve(root, "attached_assets");
const reportDir = resolve(root, ".local/catalogue-nov28");
const files = await readdir(sourceDir);
const sha = (buffer) => createHash("sha256").update(buffer).digest("hex");
const imageId = (code) => `owner-20261128-wa${String(code).padStart(4, "0")}`;
const imports = [
  { handle: "the-eye-pendant-necklace", name: "The Eye Pendant Necklace", type: "Necklaces", kind: "necklace", finish: "Gold tone", categories: ["necklaces"], photos: [[158, "Product view"], [151, "Styled product view"], [152, "On the neck"]],
    description: "An eye-shaped pendant with radiating details and a clear centre accent on a fine gold-tone chain." },
  { handle: "the-clover-pendant-necklace", name: "The Clover Pendant Necklace", type: "Necklaces", kind: "necklace", finish: "Gold tone", categories: ["necklaces"], photos: [[150, "On the neck"]],
    description: "A small four-lobed pendant with clear accents on a fine gold-tone chain." },
  { handle: "the-star-droplet-necklace", name: "The Star Droplet Necklace", type: "Necklaces", kind: "necklace", finish: "Gold tone", categories: ["necklaces"], photos: [[157, "On the neck"]],
    description: "A gold-tone teardrop pendant with a star-shaped central detail and a small clear accent." },
  { handle: "the-fine-hoop-earrings", name: "The Fine Hoop Earrings", type: "Earrings", kind: "hoops", finish: "Gold tone", categories: ["earrings", "hoops-huggies"], photos: [[63, "On the ear"]],
    description: "A fine gold-tone hoop shown on an ear. The additional small studs in the styling photograph are not a confirmed part of this listing." },
  { handle: "the-bee-studs", name: "The Bee Studs", type: "Earrings", kind: "studs", finish: "Gold tone", categories: ["earrings", "stud-earrings", "pearl-jewellery"], photos: [[70, "Product view"], [72, "On the ear"]],
    description: "Bee-shaped gold-tone earrings with textured wings and a rounded white pearl-inspired accent. The photograph does not establish pearl composition." },
  { handle: "the-crescent-huggies", name: "The Crescent Huggies", type: "Earrings", kind: "hoops", finish: "Gold tone", categories: ["earrings", "hoops-huggies"], photos: [[73, "On the ear"]],
    description: "A small gold-tone hoop with a suspended crescent-shaped charm and a pale accent." },
  { handle: "the-heart-hoops", name: "The Heart Hoops", type: "Earrings", kind: "hoops", finish: "Gold tone", categories: ["earrings", "hoops-huggies"], photos: [[103, "On the ear"]],
    description: "A gold-tone hoop with an open heart-shaped drop, shown in an on-ear photograph." },
  { handle: "the-pearl-inspired-drop-earrings", name: "The Pearl-Inspired Drop Earrings", type: "Earrings", kind: "studs", finish: "Silver tone", categories: ["earrings", "pearl-jewellery"], photos: [[145, "On the ear"]],
    description: "A slender drop earring with a line of clear accents and a white teardrop-shaped pearl-inspired drop. Other jewellery in the styling photograph is not included or separately represented by this listing." },
  { handle: "the-clover-bangle", name: "The Clover Bangle", type: "Bracelets", kind: "bracelet", finish: "Gold tone", categories: ["bracelets"], photos: [[64, "On the wrist"]],
    description: "A broad gold-tone bangle with clover-shaped motifs and spaced clear accents. Additional bracelets in the stacked styling photograph are not a confirmed set." },
  { handle: "the-red-and-green-bracelet", name: "The Red and Green Bracelet", type: "Bracelets", kind: "bracelet", finish: "Gold tone", categories: ["bracelets"], photos: [[80, "On the wrist"]],
    description: "A fine gold-tone bracelet with red and green decorative accents. The visible colours do not establish gemstone composition." },
  { handle: "the-heart-link-bracelet", name: "The Heart Link Bracelet", type: "Bracelets", kind: "bracelet", finish: "Gold tone", categories: ["bracelets"], photos: [[96, "On the wrist"]],
    description: "A line of gold-tone heart-shaped links with clear accents on selected central hearts." },
  { handle: "the-oval-centre-cuff", name: "The Oval Centre Cuff", type: "Bracelets", kind: "bracelet", finish: "Gold tone", categories: ["bracelets"], photos: [[139, "On the wrist"]],
    description: "A gold-tone cuff with parallel curved bands framing an oval clear centre accent." },
  { handle: "the-silver-tone-tennis-bracelet", name: "The Silver-Tone Tennis Bracelet", type: "Bracelets", kind: "bracelet", finish: "Silver tone", categories: ["bracelets"], photos: [[143, "Stacked wrist styling"]],
    description: "Round clear accents in silver-tone settings, shown as stacked bracelet styling. The number of pieces included is not confirmed by the photograph." },
  { handle: "the-gold-tone-tennis-bracelet", name: "The Gold-Tone Tennis Bracelet", type: "Bracelets", kind: "bracelet", finish: "Gold tone", categories: ["bracelets"], photos: [[160, "Stacked wrist styling"]],
    description: "Round clear accents in gold-tone settings, shown as stacked bracelet styling. The number of pieces included is not confirmed by the photograph." },
  { handle: "the-botanical-cuff", existing: true, photos: [[126, "Alternate product view"]] },
  { handle: "the-checker-bangle", existing: true, photos: [[132, "Hand-held product view"]] },
];

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  return (await Promise.all(entries.map(async (entry) => {
    const path = resolve(dir, entry.name);
    return entry.isDirectory() ? walk(path) : [path];
  }))).flat();
}
const frontendFiles = [
  ...await walk(resolve(root, "artifacts/dazzling-darlings/src")),
  ...await walk(resolve(root, "artifacts/dazzling-darlings/public")),
  resolve(root, "artifacts/dazzling-darlings/index.html"),
  resolve(root, "artifacts/dazzling-darlings/vite.config.ts"),
];
const frontendBefore = Object.fromEntries(await Promise.all(frontendFiles.map(async (path) => [relative(root, path), sha(await readFile(path))])));
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const client = await pool.connect();
try {
  const before = (await client.query("SELECT * FROM products ORDER BY id")).rows;
  const collectionsBefore = (await client.query("SELECT * FROM collections ORDER BY id")).rows;
  await mkdir(reportDir, { recursive: true });
  await writeFile(resolve(reportDir, "before.json"), JSON.stringify({ products: before, collections: collectionsBefore, frontend: frontendBefore }, null, 2));

  // WA0141 is byte-for-byte identical to the photo already in the folded-stud album.
  const repeatName = files.find(n => /^IMG-20261128-WA0141_1796057478\d+\.jpg$/.test(n));
  if (!repeatName) throw new Error("Missing duplicate-photo source");
  const prior = await readFile(resolve(sourceDir, "0_IMG-20261128-WA0141_1796025446997.jpg"));
  if (sha(await readFile(resolve(sourceDir, repeatName))) !== sha(prior)) throw new Error("WA0141 differs from the previously uploaded photo; review required");
  if (!before.find(p => p.handle === "the-folded-studs")?.images.some(i => i.id === "folded-gold-earrings")) throw new Error("Existing folded-stud photo is missing");
  console.log("Skipped WA0141: the identical photograph is already displayed.");

  const bucket = ownerMediaBucket();
  const allHashes = new Set();
  const albums = [];
  for (const item of imports) {
    const existing = before.find(p => p.handle === item.handle);
    if (item.existing && !existing) throw new Error(`Missing existing design ${item.handle}`);
    const productName = existing?.name ?? item.name;
    const images = [];
    for (const [code, label] of item.photos) {
      const pattern = new RegExp(`^IMG-20261128-WA${String(code).padStart(4, "0")}(?:\\(\\d+\\))?_1796057478\\d+\\.jpg$`);
      const source = files.find(name => pattern.test(name));
      if (!source) throw new Error(`Missing uniquely identified source WA${code}`);
      const bytes = await readFile(resolve(sourceDir, source));
      const hash = sha(bytes);
      if (allHashes.has(hash)) throw new Error(`Repeated photograph in import: WA${code}`);
      allHashes.add(hash);
      const id = imageId(code);
      const image = sharp(bytes).rotate().resize({ width: 1200, withoutEnlargement: true });
      const webp = await image.clone().webp({ quality: 86 }).toBuffer();
      const avif = await image.clone().avif({ quality: 62, effort: 4 }).toBuffer();
      const dimensions = await sharp(webp).metadata();
      const existingImage = before.flatMap(p => p.images).find(i => i.id === id);
      if (!existingImage) {
        await Promise.all([["webp", webp], ["avif", avif]].map(async ([format, buffer]) => {
          const object = ownerPhotoObjects[`${id}.${format}`];
          if (!object) throw new Error(`Photo is not allowlisted: ${id}`);
          await bucket.file(object).save(buffer, {
            resumable: false,
            metadata: { contentType: `image/${format}`, cacheControl: "public, max-age=86400" },
          });
        }));
      }
      images.push({
        id, avif: `/api/media/${id}.avif`, webp: `/api/media/${id}.webp`,
        alt: `${productName}: ${label.toLowerCase()}`, width: dimensions.width, height: dimensions.height, label,
      });
      console.log(`Stored WA${String(code).padStart(4, "0")} in ${item.handle}.`);
    }
    albums.push({ ...item, images });
  }
  if (allHashes.size !== 19) throw new Error("Expected 19 new photos plus one already displayed duplicate");

  await client.query("BEGIN");
  await client.query("SELECT pg_advisory_xact_lock(20261128)");
  for (const album of albums) {
    const current = (await client.query("SELECT * FROM products WHERE handle=$1 FOR UPDATE", [album.handle])).rows[0];
    if (current) {
      const merged = [...current.images];
      for (const image of album.images) if (!merged.some(i => i.id === image.id)) merged.push(image);
      await client.query("UPDATE products SET images=$1::jsonb WHERE id=$2", [JSON.stringify(merged), current.id]);
    } else {
      // This shop is a preview. Reuse its existing category sample-price convention;
      // do not invent a confirmed selling price or change any existing price.
      const sample = before.find(p => p.type === album.type && p.is_sample);
      if (!sample) throw new Error(`No existing sample-price convention for ${album.type}`);
      const description = `${album.description} Preview listing: the displayed price is an illustrative sample, not a confirmed selling price. Materials, measurements, included quantities and availability await confirmation.`;
      await client.query(
        `INSERT INTO products (handle,name,type,price,finish,description,collections,image_kind,is_sample,images)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,true,$9::jsonb)`,
        [album.handle, album.name, album.type, sample.price, album.finish, description, ["all", "new-in", ...album.categories], album.kind, JSON.stringify(album.images)],
      );
    }
  }
  const after = (await client.query("SELECT * FROM products ORDER BY id")).rows;
  const changedAlbums = new Set(imports.filter(p => p.existing).map(p => p.handle));
  for (const old of before) {
    const now = after.find(p => p.id === old.id);
    if (!now) throw new Error(`Existing product removed: ${old.handle}`);
    const { images: oldImages, ...oldFields } = old;
    const { images: newImages, ...newFields } = now;
    if (JSON.stringify(oldFields) !== JSON.stringify(newFields)) throw new Error(`Existing product fields changed: ${old.handle}`);
    if (changedAlbums.has(old.handle)) {
      if (JSON.stringify(newImages.slice(0, oldImages.length)) !== JSON.stringify(oldImages)) throw new Error(`Original photos changed: ${old.handle}`);
    } else if (JSON.stringify(oldImages) !== JSON.stringify(newImages)) throw new Error(`Unrelated gallery changed: ${old.handle}`);
  }
  const ids = after.flatMap(p => p.images.map(i => i.id));
  if (new Set(ids).size !== ids.length) throw new Error("A catalogue image was assigned more than once");
  const collectionsAfter = (await client.query("SELECT * FROM collections ORDER BY id")).rows;
  if (JSON.stringify(collectionsBefore) !== JSON.stringify(collectionsAfter)) throw new Error("Existing categories changed");
  for (const [file, hash] of Object.entries(frontendBefore)) {
    if (sha(await readFile(resolve(root, file))) !== hash) throw new Error(`Frontend file changed: ${file}`);
  }
  await client.query("COMMIT");
  await writeFile(resolve(reportDir, "result.json"), JSON.stringify({
    submittedPhotos: 20, newPhotos: 19, duplicatePhotosSkipped: 1,
    newProducts: after.length - before.length, extendedExistingGalleries: [...changedAlbums],
    totalPhotos: ids.length, uniquePhotos: new Set(ids).size,
    frontendFilesUnchanged: Object.keys(frontendBefore).length,
    existingProductFieldsPreserved: true, categoriesPreserved: true,
  }, null, 2));
  console.log(`Completed: 19 new photos, one duplicate skipped, ${after.length - before.length} new designs, two existing galleries extended. All existing product fields and frontend files preserved.`);
} catch (error) {
  try { await client.query("ROLLBACK"); } catch {}
  throw error;
} finally {
  client.release();
  await pool.end();
}

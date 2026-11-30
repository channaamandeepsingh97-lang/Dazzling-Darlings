// Maintainer-only, narrowly scoped corrections approved in the screenshot notes.
// Original files and a catalogue snapshot are retained; no other product is edited.
import sharp from "sharp";
import pg from "pg";
import { writeFile, mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { ownerMediaBucket, ownerPhotoObjects } from "../src/lib/public-media-client.ts";

const root = resolve(import.meta.dirname, "../../..");
const directory = resolve(root, ".local/screenshot-refinement");
await mkdir(directory, { recursive: true });
const cutout = resolve(root, ".local/edited-media/sculpted-silver-cuff-transparent.png");
const white = await sharp(cutout).flatten({ background: "#ffffff" }).png().toBuffer();
const dimensions = await sharp(white).metadata();
const bucket = ownerMediaBucket();
for (const format of ["webp", "avif"]) {
  const image = sharp(white);
  const buffer = await (format === "webp" ? image.webp({ quality: 90 }) : image.avif({ quality: 65, effort: 4 })).toBuffer();
  await bucket.file(ownerPhotoObjects[`owner-wa0065-clean.${format}`]).save(buffer, {
    resumable: false,
    metadata: { contentType: `image/${format}`, cacheControl: "public, max-age=86400" },
  });
}
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const client = await pool.connect();
try {
  await client.query("BEGIN");
  const before = (await client.query("SELECT * FROM products ORDER BY id FOR UPDATE")).rows;
  const backupPath = resolve(directory, "catalogue-before-merge.json");
  // Do not overwrite the first archive if the correction is run again.
  try { await writeFile(backupPath, JSON.stringify(before, null, 2), { flag: "wx" }); }
  catch (error) { if (error.code !== "EEXIST") throw error; }
  const canonicalHandle = "the-silver-tone-tennis-bracelet";
  const retiredHandle = "the-gold-tone-tennis-bracelet";
  const canonical = before.find(p => p.handle === canonicalHandle);
  const duplicate = before.find(p => p.handle === retiredHandle);
  const cuff = before.find(p => p.handle === "the-sculpted-silver-cuff");
  if (!canonical || !cuff) throw new Error("Required products were not found");
  if (duplicate && canonical.price !== duplicate.price) throw new Error("Prices differ; manual review required");
  const byId = new Map([...canonical.images, ...(duplicate?.images ?? [])].map(image => [image.id, image]));
  const required = ["owner-20261128-wa0143", "owner-20261128-wa0160"];
  const images = required.map((id, index) => {
    const image = byId.get(id);
    if (!image) throw new Error(`Missing tennis bracelet photograph ${id}`);
    return { ...image, alt: `The Clear-Accent Tennis Bracelet: wrist styling ${index + 1}`, label: index === 0 ? "Wrist styling" : "Alternate wrist styling" };
  });
  // Preserve any future additional album photos rather than discarding them.
  for (const [id, image] of byId) if (!required.includes(id)) images.push(image);
  const description = "A tennis-style bracelet with round clear accents, shown in two owner-supplied styling photographs of the same product. Stacked styling does not confirm the quantity included. Preview listing: the displayed price is an illustrative sample, not a confirmed selling price. Materials, measurements and availability await confirmation.";
  await client.query(
    "UPDATE products SET name=$1,finish=$2,description=$3,collections=$4,images=$5::jsonb WHERE id=$6",
    ["The Clear-Accent Tennis Bracelet", "As photographed", description, [...new Set([...canonical.collections, ...(duplicate?.collections ?? [])])], JSON.stringify(images), canonical.id],
  );
  if (duplicate) await client.query("DELETE FROM products WHERE id=$1", [duplicate.id]);
  const cuffImages = cuff.images.map(image => image.id !== "owner-wa0065" ? image : {
    ...image, webp: "/api/media/owner-wa0065-clean.webp", avif: "/api/media/owner-wa0065-clean.avif",
    width: dimensions.width, height: dimensions.height,
  });
  if (!cuffImages.some(i => i.id === "owner-wa0065")) throw new Error("Original cuff image identity is missing");
  await client.query("UPDATE products SET images=$1::jsonb WHERE id=$2", [JSON.stringify(cuffImages), cuff.id]);
  const after = (await client.query("SELECT * FROM products ORDER BY id")).rows;
  for (const original of before) {
    if ([canonicalHandle, retiredHandle, cuff.handle].includes(original.handle)) continue;
    const current = after.find(p => p.id === original.id);
    if (JSON.stringify(current) !== JSON.stringify(original)) throw new Error(`Unrelated product changed: ${original.handle}`);
  }
  for (const product of [canonical, cuff]) {
    if (after.find(p => p.id === product.id)?.price !== product.price) throw new Error("An existing price changed");
  }
  const oldIds = before.flatMap(p => p.images.map(i => i.id)).sort();
  const newIds = after.flatMap(p => p.images.map(i => i.id)).sort();
  if (JSON.stringify(oldIds) !== JSON.stringify(newIds)) throw new Error("A product photograph was lost or duplicated");
  if (new Set(newIds).size !== newIds.length) throw new Error("Repeated photograph assignments");
  await client.query("COMMIT");
  await writeFile(resolve(directory, "catalogue-result.json"), JSON.stringify({
    previousProducts: before.length, currentProducts: after.length,
    totalPhotographs: newIds.length, tennisPhotos: images.length, pricesPreserved: true,
    unaffectedProductsPreserved: true, cuffDimensions: { width: dimensions.width, height: dimensions.height },
  }, null, 2));
  console.log("Merged duplicate tennis bracelet; retained both photos, all other photographs and existing prices. Updated only the silver cuff image background.");
} catch (error) {
  await client.query("ROLLBACK");
  throw error;
} finally {
  client.release();
  await pool.end();
}

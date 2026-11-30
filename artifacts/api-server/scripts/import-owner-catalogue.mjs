import sharp from "sharp";
import pg from "pg";
import { readdir } from "node:fs/promises";
import { resolve } from "node:path";
import { ownerMediaBucket, ownerPhotoObjects } from "../src/lib/public-media-client.ts";
import { ownerCatalogue } from "../src/lib/owner-catalogue.ts";

const sourceDir = resolve(import.meta.dirname, "../../../attached_assets");
const sources = await readdir(sourceDir);
const bucket = ownerMediaBucket();
const albums = [];

for (const product of ownerCatalogue) {
  const images = [];
  for (const [index, number] of product.photos.entries()) {
    const code = `WA${String(number).padStart(4, "0")}`;
    const source = sources.find((name) => name.startsWith(`IMG-20261130-${code}_`) && name.endsWith(".jpg"));
    if (!source) throw new Error(`Missing uploaded photograph ${code}`);
    const image = sharp(resolve(sourceDir, source)).rotate();
    const metadata = await image.metadata();
    const id = `owner-${code.toLowerCase()}`;
    const webp = await image.clone().resize({ width: 1200, withoutEnlargement: true }).webp({ quality: 86 }).toBuffer();
    const avif = await image.clone().resize({ width: 1200, withoutEnlargement: true }).avif({ quality: 62, effort: 4 }).toBuffer();
    const dimensions = await sharp(webp).metadata();
    const modelNumbers = [63, 66, 68, 70, 73, 77];
    const label = modelNumbers.includes(number) ? "On the wrist" : number === 75 ? "Paired styling" : index === 0 ? "Product view" : "Detail view";
    const alt = `${product.name}: ${label.toLowerCase()}, ${product.finish.toLowerCase()} design`;
    await Promise.all([
      bucket.file(ownerPhotoObjects[`${id}.webp`]).save(webp, { resumable: false, metadata: { contentType: "image/webp", cacheControl: "public, max-age=86400" } }),
      bucket.file(ownerPhotoObjects[`${id}.avif`]).save(avif, { resumable: false, metadata: { contentType: "image/avif", cacheControl: "public, max-age=86400" } }),
    ]);
    images.push({
      id, avif: `/api/media/${id}.avif`, webp: `/api/media/${id}.webp`,
      alt, width: dimensions.width ?? metadata.width, height: dimensions.height ?? metadata.height, label,
    });
    process.stdout.write(`Stored ${code} for ${product.handle}.\n`);
  }
  albums.push({
    ...product,
    collections: ["all", "new-in", ...product.collections],
    description: `${product.description} This is a preview listing with an illustrative price. Base metal, plating, stone composition, measurements, availability and care instructions are not yet confirmed. Checkout is not available.`,
    images, isSample: true,
  });
}

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const client = await pool.connect();
try {
  await client.query("BEGIN");
  // Only the specifically imported catalogue handles can be inserted/updated.
  for (const item of albums) {
    await client.query(
      `INSERT INTO products (handle,name,type,price,finish,description,collections,image_kind,is_sample,images)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,true,$9::jsonb)
       ON CONFLICT(handle) DO UPDATE SET name=EXCLUDED.name,type=EXCLUDED.type,finish=EXCLUDED.finish,
       description=EXCLUDED.description,collections=EXCLUDED.collections,image_kind=EXCLUDED.image_kind,images=EXCLUDED.images`,
      [item.handle, item.name, item.type, item.price, item.finish, item.description, item.collections, item.imageKind, JSON.stringify(item.images)],
    );
  }
  await client.query("UPDATE products SET images=$1::jsonb WHERE handle=$2", [
    JSON.stringify([{
      id: "folded-gold-earrings", avif: "/api/media/folded-gold-earrings.avif", webp: "/api/media/folded-gold-earrings.webp",
      alt: "Close-up of an ear wearing a gold-tone sculptural folded stud earring",
      width: 819, height: 1024, label: "On the ear",
    }]), "the-folded-studs",
  ]);
  await client.query("COMMIT");
  process.stdout.write(`Imported ${albums.length} unique designs with 20 photographs. Existing sample products preserved.\n`);
} catch (error) {
  await client.query("ROLLBACK");
  throw error;
} finally {
  client.release();
  await pool.end();
}

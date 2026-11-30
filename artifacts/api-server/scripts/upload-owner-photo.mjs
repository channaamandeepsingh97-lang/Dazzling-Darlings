/**
 * Maintainer-only one-time import. No public upload route is exposed.
 * Converts the supplied photo to efficient formats without changing its content.
 */
import sharp from "sharp";
import { ownerMediaBucket, ownerPhotoObjects } from "../src/lib/public-media-client.ts";
import { resolve } from "node:path";

const source = resolve(import.meta.dirname, "../../../attached_assets/0_IMG-20261128-WA0141_1796025446997.jpg");
const bucket = ownerMediaBucket();
const photo = sharp(source).rotate().resize({ width: 819, height: 1024, fit: "inside", withoutEnlargement: true });
const variants = [
  ["folded-gold-earrings.webp", await photo.clone().webp({ quality: 88 }).toBuffer(), "image/webp"],
  ["folded-gold-earrings.avif", await photo.clone().avif({ quality: 65, effort: 5 }).toBuffer(), "image/avif"],
];
for (const [name, buffer, contentType] of variants) {
  await bucket.file(ownerPhotoObjects[name]).save(buffer, {
    resumable: false,
    metadata: {
      contentType,
      cacheControl: "public, max-age=86400",
      metadata: {
        source: "owner-supplied",
        category: "earrings-studs",
        alt: "Close-up of a sculptural gold-tone folded earring worn on an ear",
        width: "819",
        height: "1024",
      },
    },
  });
  process.stdout.write(`Stored ${name} (${buffer.byteLength} bytes).\n`);
}

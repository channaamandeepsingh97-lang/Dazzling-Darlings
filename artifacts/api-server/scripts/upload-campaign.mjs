import sharp from "sharp";
import { resolve } from "node:path";
import { ownerMediaBucket, ownerPhotoObjects } from "../src/lib/public-media-client.ts";

const source = resolve(import.meta.dirname, "../../../attached_assets/generated_images/noir-campaign-master.jpg");
const bucket = ownerMediaBucket();
// Distinct editorial crops from the AI campaign master, never catalogue proof.
const cuts = [
  { id: "campaign-model", width: 1200, height: 1500 },
  { id: "campaign-ear-detail", width: 900, height: 1200, crop: { left: 430, top: 140, width: 360, height: 480 } },
  { id: "campaign-wrist-detail", width: 1000, height: 1000, crop: { left: 565, top: 430, width: 340, height: 340 } },
];
for (const cut of cuts) {
  let image = sharp(source).rotate();
  if (cut.crop) image = image.extract(cut.crop);
  image = image.resize(cut.width, cut.height, { fit: "cover" });
  const outputs = [
    ["webp", await image.clone().webp({ quality: 86 }).toBuffer()],
    ["avif", await image.clone().avif({ quality: 63, effort: 4 }).toBuffer()],
  ];
  await Promise.all(outputs.map(async ([format, buffer]) => {
    await bucket.file(ownerPhotoObjects[`${cut.id}.${format}`]).save(buffer, {
      resumable: false,
      metadata: {
        contentType: `image/${format}`, cacheControl: "public, max-age=86400",
        metadata: { source: "ai-campaign-not-product-photography", width: String(cut.width), height: String(cut.height) },
      },
    });
  }));
  process.stdout.write(`Stored ${cut.id}, ${cut.width}x${cut.height}.\n`);
}

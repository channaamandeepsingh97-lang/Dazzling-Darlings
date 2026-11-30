// Maintainer-only asset import: does not modify catalogue data or expose uploads.
import sharp from "sharp";
import { resolve } from "node:path";
import { ownerMediaBucket, ownerPhotoObjects } from "../src/lib/public-media-client.ts";

const bucket = ownerMediaBucket();
const campaigns = [
  { id: "street-earrings", source: "street-campaign-earrings.jpg", width: 1200, height: 1500 },
  { id: "street-chains", source: "street-campaign-chains.jpg", width: 900, height: 1200 },
  { id: "street-hands", source: "street-campaign-hands.jpg", width: 1000, height: 1000 },
];
for (const campaign of campaigns) {
  const source = resolve(import.meta.dirname, "../../../attached_assets/generated_images", campaign.source);
  const image = sharp(source).rotate().resize(campaign.width, campaign.height, { fit: "cover", position: "centre" });
  await Promise.all(["webp", "avif"].map(async (format) => {
    const buffer = await (format === "avif" ? image.clone().avif({ quality: 65, effort: 4 }) : image.clone().webp({ quality: 88 })).toBuffer();
    await bucket.file(ownerPhotoObjects[`${campaign.id}.${format}`]).save(buffer, {
      resumable: false,
      metadata: {
        contentType: `image/${format}`,
        cacheControl: "public, max-age=86400",
        metadata: { source: "ai-campaign-not-product-photography", width: String(campaign.width), height: String(campaign.height) },
      },
    });
    console.log(`Stored ${campaign.id}.${format}: ${buffer.length} bytes`);
  }));
}

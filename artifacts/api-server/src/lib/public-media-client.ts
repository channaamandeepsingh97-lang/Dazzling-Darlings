import { Storage } from "@google-cloud/storage";

// Replit sidecar authentication, matching the App Storage service template.
const REPLIT_SIDECAR_ENDPOINT = "http://127.0.0.1:1106";
const importedOriginals = [
  ["dd-20261204-tennis-wrist", "jpg"],
  ["dd-20261204-tennis-product", "jpg"],
  ["dd-20261204-rope-chain-product", "png"],
  ["dd-20261204-mixed-hoops-product", "png"],
  ["dd-20261204-mixed-hoops-worn-gemini", "png"],
  ["dd-20261204-tennis-worn-gemini", "png"],
  ["dd-20261204-heart-drops-worn-gemini", "png"],
  ["dd-20261204-tennis-product-gold", "png"],
  ["dd-20261204-mixed-hoops-worn-wa0300", "jpg"],
  ["dd-20261204-mixed-hoops-product-wa0301", "jpg"],
  ["dd-20261204-heart-drops-worn-wa0302", "jpg"],
  ["dd-20261204-heart-drops-product-wa0313", "jpg"],
  ["dd-20261204-rope-chain-detail-wa0303", "jpg"],
  ["dd-20261204-petite-teardrop-necklace", "jpg"],
  ["dd-20261204-colour-block-bracelet", "jpg"],
  ["dd-20261204-star-panel-bangle", "jpg"],
  ["dd-20261204-starburst-worn-wa0306", "jpg"],
  ["dd-20261204-starburst-product-wa0307", "jpg"],
  ["dd-20261204-starburst-worn-wa0308", "jpg"],
  ["dd-20261204-sun-cross-product", "jpg"],
  ["dd-20261204-sun-cross-sun-on-ear", "jpg"],
  ["dd-20261204-sun-cross-cross-on-ear", "jpg"],
  ["dd-20261204-oval-centre-product", "jpg"],
  ["dd-20261204-folded-studs-product", "jpg"],
  ["dd-20261204-pearl-drop-product", "jpg"],
  ["dd-20261204-eye-necklace-worn", "jpg"],
] as const;

export const publicMediaStorage = new Storage({
  credentials: {
    audience: "replit",
    subject_token_type: "access_token",
    token_url: `${REPLIT_SIDECAR_ENDPOINT}/token`,
    type: "external_account",
    credential_source: {
      url: `${REPLIT_SIDECAR_ENDPOINT}/credential`,
      format: { type: "json", subject_token_field_name: "access_token" },
    },
    universe_domain: "googleapis.com",
  },
  projectId: "",
});

export const ownerPhotoObjects: Readonly<Record<string, string>> = {
  "folded-gold-earrings.webp": "public/owner-catalogue/sculptural-folded-earrings-v1.webp",
  "folded-gold-earrings.avif": "public/owner-catalogue/sculptural-folded-earrings-v1.avif",
  "owner-wa0065-clean.webp": "public/owner-catalogue/owner-wa0065-clean-v1.webp",
  "owner-wa0065-clean.avif": "public/owner-catalogue/owner-wa0065-clean-v1.avif",
  ...Object.fromEntries(
    Array.from({ length: 20 }, (_, i) => `owner-wa${String(i + 60).padStart(4, "0")}`)
      .flatMap((id) => ["webp", "avif"].map((format) =>
        [`${id}.${format}`, `public/owner-catalogue/${id}-v1.${format}`])),
  ),
  ...Object.fromEntries(
    [63, 64, 70, 72, 73, 80, 96, 103, 126, 132, 139, 143, 145, 150, 151, 152, 157, 158, 160]
      .map((number) => `owner-20261128-wa${String(number).padStart(4, "0")}`)
      .flatMap((id) => ["webp", "avif"].map((format) =>
        [`${id}.${format}`, `public/owner-catalogue/${id}-v1.${format}`])),
  ),
  ...Object.fromEntries(
    ["campaign-model", "campaign-ear-detail", "campaign-wrist-detail", "street-earrings", "street-chains", "street-hands"]
      .flatMap((id) => ["webp", "avif"].map((format) =>
        [`${id}.${format}`, `public/campaign/${id}-v1.${format}`])),
  ),
  ...Object.fromEntries(
    importedOriginals.flatMap(([id, extension]) => [
      [`${id}.${extension}`, `public/owner-catalogue/${id}-original.${extension}`],
      [`${id}.webp`, `public/owner-catalogue/${id}-v1.webp`],
      [`${id}.avif`, `public/owner-catalogue/${id}-v1.avif`],
    ]),
  ),
};

export function ownerMediaBucket() {
  const bucketId = process.env.DEFAULT_OBJECT_STORAGE_BUCKET_ID;
  if (!bucketId) throw new Error("App Storage must be configured before serving catalogue photographs.");
  return publicMediaStorage.bucket(bucketId);
}

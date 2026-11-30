import { Storage } from "@google-cloud/storage";

// Replit sidecar authentication, matching the App Storage service template.
const REPLIT_SIDECAR_ENDPOINT = "http://127.0.0.1:1106";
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

export const ownerPhotoObjects = {
  "folded-gold-earrings.webp": "public/owner-catalogue/sculptural-folded-earrings-v1.webp",
  "folded-gold-earrings.avif": "public/owner-catalogue/sculptural-folded-earrings-v1.avif",
} as const;

export function ownerMediaBucket() {
  const bucketId = process.env.DEFAULT_OBJECT_STORAGE_BUCKET_ID;
  if (!bucketId) throw new Error("App Storage must be configured before serving catalogue photographs.");
  return publicMediaStorage.bucket(bucketId);
}

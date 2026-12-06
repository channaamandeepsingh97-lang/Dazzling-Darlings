import type { Readable } from "node:stream";
import {
  MediaObjectNotFoundError,
  MediaStorageConfigurationError,
  type PublicMediaObject,
} from "./media-storage";

const REPLIT_SIDECAR_ENDPOINT = "http://127.0.0.1:1106";

async function getReplitMediaBucket() {
  const bucketId = process.env.DEFAULT_OBJECT_STORAGE_BUCKET_ID?.trim();
  if (!bucketId) {
    throw new MediaStorageConfigurationError(
      "Replit development image storage is not configured.",
    );
  }

  const { Storage } = await import("@google-cloud/storage");
  const storage = new Storage({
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
  return storage.bucket(bucketId);
}

export async function readReplitMediaObject(
  key: string,
): Promise<PublicMediaObject> {
  const file = (await getReplitMediaBucket()).file(key);
  const [exists] = await file.exists();
  if (!exists) throw new MediaObjectNotFoundError();

  const [metadata] = await file.getMetadata();
  return {
    body: file.createReadStream() as Readable,
    contentLength: metadata.size ? Number(metadata.size) : undefined,
  };
}

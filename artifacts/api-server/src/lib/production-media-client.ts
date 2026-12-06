import { GetObjectCommand, S3Client } from "@aws-sdk/client-s3";
import type { Readable } from "node:stream";
import {
  MediaObjectNotFoundError,
  MediaStorageConfigurationError,
  type PublicMediaObject,
} from "./media-storage";

let client: S3Client | undefined;

function requiredStorageValue(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new MediaStorageConfigurationError(
      `Production image storage requires ${name}.`,
    );
  }
  return value;
}

function getStorageClient(): S3Client {
  if (client) return client;

  const endpoint = requiredStorageValue("IMAGE_STORAGE_ENDPOINT");
  const region = process.env.IMAGE_STORAGE_REGION?.trim() || "auto";
  const accessKeyId = requiredStorageValue("IMAGE_STORAGE_ACCESS_KEY_ID");
  const secretAccessKey = requiredStorageValue("IMAGE_STORAGE_SECRET_ACCESS_KEY");
  const forcePathStyle = process.env.IMAGE_STORAGE_FORCE_PATH_STYLE !== "false";

  client = new S3Client({
    endpoint,
    region,
    forcePathStyle,
    credentials: { accessKeyId, secretAccessKey },
  });
  return client;
}

export async function readProductionMediaObject(
  key: string,
): Promise<PublicMediaObject> {
  const bucket = requiredStorageValue("IMAGE_STORAGE_BUCKET");
  try {
    const result = await getStorageClient().send(
      new GetObjectCommand({ Bucket: bucket, Key: key }),
    );
    const body = result.Body as Readable | undefined;
    if (!body || typeof body.pipe !== "function") {
      throw new Error("Object storage returned no readable body.");
    }
    return {
      body,
      contentLength: result.ContentLength,
    };
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      ("name" in error && (error.name === "NoSuchKey" || error.name === "NotFound") ||
        "$metadata" in error &&
          typeof error.$metadata === "object" &&
          error.$metadata !== null &&
          "httpStatusCode" in error.$metadata &&
          error.$metadata.httpStatusCode === 404)
    ) {
      throw new MediaObjectNotFoundError();
    }
    throw error;
  }
}

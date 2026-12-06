import type { Readable } from "node:stream";

export class MediaObjectNotFoundError extends Error {
  constructor() {
    super("Media object was not found.");
    this.name = "MediaObjectNotFoundError";
  }
}

export class MediaStorageConfigurationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "MediaStorageConfigurationError";
  }
}

export type PublicMediaObject = {
  body: Readable;
  contentLength?: number;
};

export async function readPublicMediaObject(key: string): Promise<PublicMediaObject> {
  if (process.env.NODE_ENV === "production") {
    const productionStorage = await import("./production-media-client");
    return productionStorage.readProductionMediaObject(key);
  }

  if (process.env.REPL_ID !== undefined) {
    const replitStorage = await import("./replit-media-client");
    return replitStorage.readReplitMediaObject(key);
  }

  const productionStorage = await import("./production-media-client");
  return productionStorage.readProductionMediaObject(key);
}

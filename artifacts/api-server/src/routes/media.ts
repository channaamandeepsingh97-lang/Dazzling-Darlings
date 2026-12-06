import { Router, type IRouter } from "express";
import { ownerPhotoObjects } from "../lib/public-media-client";
import {
  MediaObjectNotFoundError,
  MediaStorageConfigurationError,
  readPublicMediaObject,
} from "../lib/media-storage";

const router: IRouter = Router();

// Only these curated public assets can be read; this is not an upload endpoint
// or a path-based proxy into private storage.
router.get("/media/:filename", async (req, res): Promise<void> => {
  const filename = req.params.filename;
  if (typeof filename !== "string" || !Object.hasOwn(ownerPhotoObjects, filename)) {
    res.status(404).json({ error: "Image not found." });
    return;
  }
  const key = filename as keyof typeof ownerPhotoObjects;
  const extension = filename.split(".").at(-1)?.toLowerCase();
  const contentType = {
    avif: "image/avif",
    webp: "image/webp",
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    png: "image/png",
  }[extension ?? ""];
  if (!contentType) {
    res.status(404).json({ error: "Image not found." });
    return;
  }

  try {
    const media = await readPublicMediaObject(ownerPhotoObjects[key]);
    res.setHeader("Content-Type", contentType);
    res.setHeader("Cache-Control", "public, max-age=86400");
    if (media.contentLength !== undefined) {
      res.setHeader("Content-Length", media.contentLength);
    }
    media.body.on("error", (err) => {
      req.log.error({ err }, "Could not stream catalogue image");
      if (!res.headersSent) {
        res.status(503).json({ error: "Image temporarily unavailable." });
      } else {
        res.destroy();
      }
    });
    media.body.pipe(res);
  } catch (error) {
    if (error instanceof MediaObjectNotFoundError) {
      res.status(404).json({ error: "Image not found." });
      return;
    }
    if (error instanceof MediaStorageConfigurationError) {
      req.log.warn({ err: error }, "Production image storage is not configured");
    } else {
      req.log.error({ err: error }, "Could not read catalogue image");
    }
    res.status(503).json({ error: "Image temporarily unavailable." });
  }
});

export default router;

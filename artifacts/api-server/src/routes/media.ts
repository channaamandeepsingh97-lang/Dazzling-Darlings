import { Router, type IRouter } from "express";
import { ownerMediaBucket, ownerPhotoObjects } from "../lib/public-media-client";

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
  const file = ownerMediaBucket().file(ownerPhotoObjects[key]);
  const [exists] = await file.exists();
  if (!exists) {
    res.status(404).json({ error: "Image not found." });
    return;
  }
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
  res.setHeader("Content-Type", contentType);
  res.setHeader("Cache-Control", "public, max-age=86400");
  file.createReadStream().on("error", (err) => {
    req.log.error({ err }, "Could not read catalogue image");
    if (!res.headersSent) res.status(503).json({ error: "Image temporarily unavailable." });
    else res.destroy();
  }).pipe(res);
});

export default router;

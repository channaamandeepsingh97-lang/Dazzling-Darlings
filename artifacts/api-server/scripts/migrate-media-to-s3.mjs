import { Storage } from "@google-cloud/storage";
import {
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";

const ALLOWED_PREFIXES = [
  "public/owner-catalogue/",
  "public/campaign/",
];
const apply = process.argv.includes("--apply");

function required(name) {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`Missing required environment variable: ${name}`);
  return value;
}

async function main() {
  const sourceBucketId = required("DEFAULT_OBJECT_STORAGE_BUCKET_ID");
  const source = new Storage({
    credentials: {
      audience: "replit",
      subject_token_type: "access_token",
      token_url: "http://127.0.0.1:1106/token",
      type: "external_account",
      credential_source: {
        url: "http://127.0.0.1:1106/credential",
        format: {
          type: "json",
          subject_token_field_name: "access_token",
        },
      },
      universe_domain: "googleapis.com",
    },
    projectId: "",
  }).bucket(sourceBucketId);

  const objects = [];
  for (const prefix of ALLOWED_PREFIXES) {
    const [files] = await source.getFiles({ prefix, autoPaginate: true });
    for (const file of files) {
      if (file.name.startsWith(prefix) && !file.name.endsWith("/")) {
        objects.push(file);
      }
    }
  }

  const metadataRows = await Promise.all(
    objects.map(async (file) => {
      const [metadata] = await file.getMetadata();
      return {
        file,
        size: Number(metadata.size ?? 0),
        contentType: metadata.contentType ?? "application/octet-stream",
        cacheControl: metadata.cacheControl,
      };
    }),
  );
  const totalBytes = metadataRows.reduce((sum, item) => sum + item.size, 0);

  console.info(
    `${apply ? "Copy plan" : "Dry run"}: ${metadataRows.length} objects, ${totalBytes} bytes, no source deletions.`,
  );
  console.info(`Allowed source prefixes: ${ALLOWED_PREFIXES.join(", ")}`);

  if (!apply) {
    console.info("Nothing was written. Re-run with --apply to copy these objects.");
    return;
  }

  const endpoint = required("IMAGE_STORAGE_ENDPOINT");
  const bucket = required("IMAGE_STORAGE_BUCKET");
  const accessKeyId = required("IMAGE_STORAGE_ACCESS_KEY_ID");
  const secretAccessKey = required("IMAGE_STORAGE_SECRET_ACCESS_KEY");
  const client = new S3Client({
    endpoint,
    region: process.env.IMAGE_STORAGE_REGION?.trim() || "auto",
    forcePathStyle: process.env.IMAGE_STORAGE_FORCE_PATH_STYLE !== "false",
    credentials: { accessKeyId, secretAccessKey },
  });

  let copied = 0;
  for (const item of metadataRows) {
    await client.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: item.file.name,
        Body: item.file.createReadStream(),
        ContentLength: item.size,
        ContentType: item.contentType,
        CacheControl: item.cacheControl,
      }),
    );
    copied += 1;
    console.info(`Copied ${copied}/${metadataRows.length} objects.`);
  }

  await client.destroy();
  console.info(`Copied ${copied} objects. The Replit source bucket was not changed.`);
}

main().catch((error) => {
  const message =
    error instanceof Error ? error.message : "Unknown media migration error.";
  console.error(`Media migration stopped: ${message}`);
  process.exitCode = 1;
});

---
name: App Storage client compatibility
description: Why the storage client follows the Replit sidecar template's SDK generation
---

Keep the Cloud Storage SDK aligned with the Replit sidecar authentication template rather than upgrading it independently. Use Replit App Storage only for Replit development; production media on external hosts should use an S3-compatible object store while retaining the existing API filenames and object keys.

**Why:** The sidecar client configuration with an empty project ID worked with the v7 SDK, while v9 failed to detect a project ID despite valid provisioned storage. External hosts do not have Replit's sidecar, so a separate provider adapter is required without breaking the current media URLs.

**How to apply:** Keep the Replit storage SDK on its compatible major version and load it only in Replit development. For Hostinger, use an S3-compatible production reader and copy (never delete) the existing `public/owner-catalogue/` and `public/campaign/` objects after a dry run. Do not work around sidecar authentication failures by requesting raw service-account credentials from the user.

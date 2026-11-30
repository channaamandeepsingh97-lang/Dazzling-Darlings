---
name: App Storage client compatibility
description: Why the storage client follows the Replit sidecar template's SDK generation
---

Keep the Cloud Storage SDK aligned with the Replit sidecar authentication template rather than upgrading it independently.

**Why:** The sidecar client configuration with an empty project ID worked with the v7 SDK, while v9 failed to detect a project ID despite valid provisioned storage. A major upgrade requires validating the authentication contract, not just passing TypeScript.

**How to apply:** Before upgrading storage dependencies or replacing the sidecar credential setup, check current Replit storage guidance and confirm a real object write and read. Do not work around authentication failures by requesting raw service-account credentials from the user.

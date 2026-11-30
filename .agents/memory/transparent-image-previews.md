---
name: Transparent image previews
description: Avoid mistaking retained transparent RGB pixels for failed background removal
---

A transparent PNG preview can still appear to show the original background because hidden RGB pixels remain beneath its alpha channel.

**Why:** The background-removal result looked unchanged in the image viewer, but alpha inspection and a white-background composite confirmed a clean jewellery cutout.

**How to apply:** Inspect alpha and flatten onto the intended background before retrying removal or regenerating a product photograph. Preserve the original product pixels.

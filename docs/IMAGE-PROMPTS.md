# Image library and replacement guide

The catalogue uses 21 owner-supplied photographs across 13 unique photographed designs: the original folded-stud design, plus 20 newer photos grouped into 12 designs. Alternate product, on-wrist and detail photographs belong to the same product gallery, not duplicate product listings. The latest batch contains earrings, cuffs, bangles and chain bracelets; no necklace or ring photographs were supplied.

All catalogue photographs are served from durable App Storage in AVIF and WebP without altering the jewellery's appearance. Homepage photo IDs are allocated once across sections to avoid visual repetition.

The hero uses three distinct editorial crops of a generated adult-model campaign master: portrait, ear detail and wrist detail. It is explicitly labelled AI campaign imagery, not catalogue photography. It does not replace or verify real inventory, design accuracy, materials, price, availability or performance claims.

Other illustrations are conceptual placeholders, not photographs of confirmed stock. Replace them with owner-approved images before sales begin. Do not imply an AI-generated image proves a material or performance claim.

## Required deliverables per product

1. Hero on black, 4:5.
2. Macro on white, 1:1.
3. On-model wearing shot, 4:5.
4. Scale reference, 4:5, no misleading size manipulation.
5. Coordinated stack, 1:1.
6. Water image only after water-resistance claims are verified.
7. Optional 8–12 second collection video; avoid unnecessary mobile bandwidth.

## Reusable prompt templates

**Hero:** Monochrome editorial fashion photograph, {product} worn on {ear/neck/hand}, seamless black backdrop, hard rim light, high contrast, 85mm, shallow depth of field, true metal tone, subtle film grain, no text, no logo, 4:5, ultra-detailed, 2400px. Follow approved product reference exactly.

**Macro:** Macro product photo of {product} on pure white acrylic, soft top light, crisp reflections, true colour, 1:1. Preserve actual construction, fasteners, proportions and finish.

**On-model:** Natural-light portrait, close crop of {body part} wearing {product}, black and white clothing, neutral skin tones, 4:5. Use accurate scale.

**Water, gated:** {product} in water droplets on black stone, splash frozen mid-air, dramatic side light, 4:5. Use only for an approved water-resistance claim; decorative water is not evidence.

**Stack:** Top-down flat-lay of a curated stack of {products} on black linen, even lighting, 1:1.

**Negative:** extra fingers, distorted hands, warped jewellery, incorrect clasp, text, watermark, logos, blur, oversaturated colour.

## Aspect ratios

Product 4:5; collection 3:4 and 1:1; hero 16:9 desktop with separate 4:5 mobile crop; journal 16:9; OG 1200×630.

## Planned upload workflow

Owner uploads verified imagery → validate file signature and size → strip EXIF → optimize with sharp to AVIF/WebP at 320/640/960/1440/2400px without upscaling → store in durable object storage → record width, height, aspect ratio, blur placeholder, variants and required alt text → approve for publication.

This upload pipeline is a specification, not an implemented feature in the current preview. Never save durable uploads to a temporary local server directory.

## Accessibility and naming

Use descriptive filenames based on the real product, not unsupported material/performance keywords. Alt text describes what is visible, stays under 125 characters, and does not repeat irrelevant SEO terms. Use an empty alt for purely decorative artwork. Reserve image space to avoid layout shifts.

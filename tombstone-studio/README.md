# Tombstone Studio

A private cloud-backed application for creating consistent TAG transaction tombstones.

## Build

Install dependencies with `npm ci`, then run `npx esbuild app-source.js --bundle --minify --outfile=dist/app.js`. Static assets are in `dist/`; hosting identity is in `.openai/hosting.json`.

## Features and limits

- Searchable company selectors, per-company logo sizing and automatic white-margin trimming.
- Live portrait template, 1377 × 1827 PNG and 3.06 × 4.06 inch PDF export (original 459 × 609 border at 150 DPI).
- Company library import from XLSX or CSV. Company headers must be in the first 20 rows. Uses the Logos sheet when present, otherwise the first sheet. Matches Excel in-cell rich images through metadata relationships and floating PNG/JPEG/WebP image anchors by row. Uses Current Logo/Logo column when available. URLs, SVG/EMF and multiple-logo-column selection are not supported. Imports always show a pairing review. Missing images stay empty. Existing approved logos are preserved.
- Saved deals, duplication, local persistence, JSON workspace backup and restore. Saved deals have no application-imposed count limit and are displayed in pages of 30. Backups have no fixed file-size limit; large files remain subject to browser memory and storage availability.
- Per-deal logo/font sizes, alignment, horizontal/vertical offsets, 2-pixel nudges, section spacing, preview-only guides, reset and up to 20 reusable layout presets. Layouts survive saving, duplication and backup/restore. Company library settings stay unchanged.
- Frame overflow blocks export; possible element overlap produces a review warning.
- Cloud workspace stored in account-scoped R2 objects, with browser-local legacy migration on first open and downloadable backups. The first device with existing work initializes an empty cloud workspace; other devices load the cloud workspace. Changes from an outdated device are rejected to prevent overwrites. Browser data and cloud data are not automatically merged. Cloud storage and request limits still apply; keep independent backups. Default sample companies and footer typography are placeholders, not approved logo assets.
- The original border PNG is embedded unchanged in border-asset.js. Artwork uses its exact 459 × 609 canvas; saved content positions are mapped uniformly from the previous 480 × 600 layout coordinates without stretching logos.
- Text overflow blocks export. Browser measurement controls wrapping; uploaded logos keep proportions.

The reference screenshots guided the template. The supplied workbook was inspected locally to verify image import; its company records and logos are not embedded in the deployed source. Visual browser QA and actual image/PDF download checks remain outstanding because the execution environment has no supported browser-control tool. Workbook parsing checks verified Excel in-cell image mappings independently of image rendering. DOM interaction checks covered navigation, saving, duplication, company edits, persistence and overflow blocking.

Run layout interaction checks with `node tests/layout-controls.test.cjs` and workbook parser checks with `node --test tests/workbook-images.test.mjs`.

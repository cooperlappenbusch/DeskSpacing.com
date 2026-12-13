# Development and deployment

## Verify a change

Use Node 24.22.1 from `.nvmrc` and install dependencies with `npm ci`.

```sh
npx playwright install chromium
npm run check
```

On Linux, use `npx playwright install --with-deps chromium` when system
dependencies are missing. The check runs ESLint, Prettier, Vitest, a production
build and Playwright. The browser suite starts its own preview on port 4173
and a development test uses port 5176. Stop any manual server on those ports
before running it. Failure traces and screenshots are in `test-results/`.
Open the report with `npx playwright show-report`. Focused browser checks can
run with `npx playwright test tests/e2e/<name>.spec.js` after a build.

The verified browser baseline is desktop Chromium with software WebGL2.
Responsive tests exercise emulated views and touch. Physical mobile and tablet
devices, Safari, Firefox and assistive technology remain unverified.
The historical `drawerDesk` model is missing, so links containing it cannot
restore. The legacy Three.js npm advisory remains open. The build applies the
documented backport to both published r116 engine files.
[Third-party notices](../THIRD_PARTY_NOTICES.md)

The locked ESLint tooling also resolves to a version of minimatch with an
open advisory. [GitHub advisory GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249)

## Maintain the planner and catalog

`src/main.js` starts the planner and `src/app/createApp.js` wires its services.
The catalog, sharing codecs and state operations are independent of HTML.
Stable product IDs, authored transforms and legacy wire types are part of the
share format. `scripts/site-layout.js` maps public URLs to asset files and
retained pages for both development and production. Use `siteSourcePath()` in
Node tooling. Vite's automatic public copying is disabled to avoid duplicating
these mounts.

For a catalog addition, record rights in the notices, keep the model and its
sidecars in the appropriate category under `public/models/`, and register
their public URLs under that category in `scripts/model-mounts.js`. Keep existing
URLs when moving source files. Add the product's stable ID, position, rotation,
and URL in `src/catalog/products.js`, and its card and verified dimensions in
`src/catalog/presentation.js`. Run `npm run assets:audit` and check model appearance, placement, and
share restoration in the browser. `npm run assets:optimize` regenerates and
verifies the five optimized startup GLBs against their originals. Inspect the
result in the browser before changing which optimized copies are used.

For asset changes, compare the production build's total file bytes before and
after. Check retained page references and glTF sidecars before removing a
file. Commit only assets used by the site and the provenance they need. Use
the lockfile for dependencies and keep generated builds, reports and model
editor backups out of Git. See the [repository size audit](./REPOSITORY_SIZE.md).

Custom imports accept static glTF triangle meshes. Local glTF files must embed
their buffers and PNG or JPEG textures. Remote sources and sidecars need
credential-free CORS access. Browser-local saves store local model bytes and
remote model URLs in IndexedDB. Clearing site data or changing origins removes
access to those saves. Keep the original model files for portable backup.

### Parametric tabletops

In **Desks → Custom Desk · Tabletops**, choose a fixed size or enter a custom
width, depth and thickness. The custom draft starts at 160 × 80 cm and 30 mm
thick. The preview uses the same geometry and finishes as the workspace.
Select the desk to edit it in place. Choose **Custom size** to unlock the three
dimensions on a preset or an older desk. The Y dimension is thickness. Edits
keep the working surface at its current height by moving the centre of the slab.

- **Sizes.** Append a width/depth pair in centimetres to `tabletopPresets` in
  `src/catalog/tabletops.js`. Keep published IDs and dimensions stable. Both
  paths use `tabletopOptions` and the existing `customDesk` primitive. Geometry
  parameters and setup dimensions are inches in X, Y, Z order.
- **Finishes.** Add a stable ID to `src/catalog/materials.js`. The current wood
  entries use a colour swatch, sRGB tint, roughness, zero metalness and named
  maps for the top, side and end grain. Use a pattern in
  `src/models/woodTexture.js` or a mounted `textures/` photo. Specify tile
  size along and across the grain in inches. An optional `edgeMaterial` ID
  supplies the side and end finishes. The factory shares maps and materials
  until their last mesh or preview releases them. Follow the asset and rights
  checks above for new image files.
- **Shapes.** The current generator in `src/models/tabletopGeometry.js` joins
  clockwise outline rings and caps them with a centre fan. Another convex
  outline can supply the same points and normals. Concave shapes need cap
  triangulation. Extend validation and version the setup token for new shapes,
  retaining rectangles for older records. Test actual support triangles,
  winding and measured bounds.

Local projects store the material ID in `texture` and the remaining choices in
`tabletop`. The modern planner packs those choices into the primitive texture
field as `top1:material:preset:edge:radiusInInches:grain` for share links.
Unknown finishes fall back to natural oak. Original primitive records retain
their old texture IDs and appearance until explicitly configured. Existing GLB
products are unchanged. Use the modern planner for links with new finishes or
profiles. The retained classic pages only understand their original texture IDs.

## Build and host

```sh
npm run build
npm run preview -- --base=/DeskSpacing.com/
```

Publish only `dist/` on an HTTPS static host with support for large model files,
either at the domain root or beneath a project path. Preserve the HTML routes,
relative asset paths, case, spaces and notices. Serve missing assets with an
HTTP error so clients can report failed loads. The build emits `.nojekyll`.
CI verifies the build and uploads failure reports. It has no deployment job.

Before publication, confirm the redistribution evidence in the notices and
verify the chosen host's routing and headers on staging. CI checks the
distribution against the 1 GB published-site limit. The asset cleanup measured
approximately 873 MB. [GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)

## Profile rendering

With the production preview running under `/DeskSpacing.com/`, capture two
runs under the same conditions, using different labels.

```sh
npm run perf:profile -- baseline
npm run perf:profile -- candidate
npm run perf:compare -- baseline candidate
```

Run these commands without concurrent tests. `PROFILE_URL` overrides the preview
URL and `PROFILE_RUNS` defaults to three. Profiling, comparison, and asset audit
outputs are generated under the ignored `docs/performance/` directory.

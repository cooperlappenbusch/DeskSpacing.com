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

### Adjustable monitor arms

Search **adjustable arm** in Objects to see the matching variants. Look for
the adjustable arm hint under the selected option before adding it.
The editor keeps one catalog object per assembly. In assembly mode the existing
gizmo, snapping and placement tools move the root. **Lock base & adjust**
detaches that gizmo and blocks root transforms, including desk replacement
offsets. A loose locked clamp stays in world space when swapping static desks.
A clamp attached to a standing desk follows its tabletop. Select a screen
in the viewport or use **Adjust component** to reach a mount hidden behind
another. The badge marks its pivot. Sliders and numeric inputs show offsets
from the authored pose. Resetting adjustments keeps attached panels in place.
A duplicate starts at the same position with independent joints and mounts.

| Supported asset                                                         | Shared motion                                    | Per monitor                                                                                        |
| ----------------------------------------------------------------------- | ------------------------------------------------ | -------------------------------------------------------------------------------------------------- |
| ASUS PG27UCWM and PG32UCWM on LX, adjustable, all three screen finishes | Single pole collar and arm swing                 | Tilt and rotation about the plate                                                                  |
| Combined Ergotron HX Dual setups listed below                           | Shoulder, elbow, lift and crossbar swivel        | Wing angle, rail offset, tilt and portrait rotation                                                |
| Standalone Ergotron HX Dual Crossbar                                    | Same HX linkage                                  | Same head controls plus two replaceable VESA 100 sockets                                           |
| HFTEK single clamp, adjustable                                          | Collar and crossbar height                       | Tilt, swivel and rotation on all heads. The two sides can swing and slide inward                   |
| HFTEK MP230C-N triple                                                   | Both post collars and the crossbar move together | Fine height, swivel, tilt and rotation on all three heads. Wing angle and rail travel on the sides |
| HFTEK TIE Fighter, all four triples and the dual                        | Crossbar, collars and dock rise together         | All heads slide, swivel, tilt, rotate and adjust height. Each wing carries its laptop              |

Supported combined HX setups include the dual ASUS PG32UCWM (off and macOS),
PG32UCWM with a portrait LG 27GM950B, dual LG 27GM950B (flat and folded
variants), dual LG 32U990A-S and all three dual Pro Display XDR variants.
On the mixed setup, the right wing starts 10° inward. A +90° rotation
returns the portrait LG to landscape. Check the gap between the screens
before rotating.

On the standalone HX, pick a socket and choose an ASUS PG32UCWM (off or
code), LG 27GM950B or LG 32U990A-S panel. An **In setup** choice consumes
that loose panel and seats a fresh instance of the same model at the socket.
Undo restores the loose panel at its previous position. Choose **Remove
monitor** to empty a socket. Combined exports have integral displays. Their
screens can be adjusted but cannot be exchanged.

**LX consolidation and old setups.** Use the adjustable LX with the same
screen finish (Off, On or Code). Reset returns to the neutral landscape pose.
Links, tab reloads and local projects migrate on read. New saves use the
canonical ID and the existing arm1 field. The clamp transform is identical.

| Retired ID stem (append finish)  | Replacement by finish (Off, On, Code)                                    | Adjustment                         |
| -------------------------------- | ------------------------------------------------------------------------ | ---------------------------------- |
| `asusPg27ucwmLxGaming`           | `asusPg27ucwmLxStraight` + finish                                        | Saved tilt minus 12°, default −12° |
| `asusPg32ucwmLxGaming`           | `asusPG32UCWMLXPro`, `asusPg32ucwmLxStraightOn`, `asusPG32UCWMLXProCode` | Saved tilt minus 12°, default −12° |
| `asusPg27ucwmLxPortraitStraight` | `asusPg27ucwmLxStraight` + finish                                        | Rotation +90°                      |
| `asusPg32ucwmLxLower`            | Same three 32-inch IDs as gaming                                         | Collar −40 mm                      |

The audit counted all GLBs under `public/models`, including optimized copies.
The working tree went from 246 files (924,633,660 bytes) to 234 (915,334,276
bytes). Product records went from 234 to 222 across the same 85 cards.
The loader requests models on demand and shares instances by URL. No preload
change or runtime benchmark was needed.

Comparing transformed mesh bounds in the clamp frame gave under 0.001 mm
active-screen deviation for gaming and lower, and under 0.16 mm for upright
portrait. The old gaming head cover stayed fixed and the portrait export
scaled the enclosure differently. Expect up to 4.71 mm of local trim variation.
The tilted portrait set remains static. Its hub pivots differently and the
off/code screen is skewed. At +90° roll and −12° tilt, active-screen bounds
differ by 3.43 mm (on) or 12.14 mm (off/code).

**HFTEK consolidation and old setups.** The single-clamp option uses
`hftekTriple20Deg`. Its longer rail can place the panels at both original
angles. The shorter rail cannot reach the 20° layout. Reset restores the
authored 20° pose. The two-post MP230C-N is a separate mount.

Links, reloads and projects with `hftekTriple10Deg` migrate through the same
reader as the LX variants. Each side uses its saved slide to locate the
tilt pin relative to the elbow, then solves for wing, slide and swivel on
the longer rail. At rest the offsets are −6.456° wing and 17.651 mm inward
on both sides, with −3.544° left and +3.544° right swivel. Comparing all
144,805 display vertices in the clamp frame gave under 0.001 mm deviation.
The rails are 16 mm longer and their cable clips move by up to 12 mm.
Extreme saved swivels can reach the ±15° stop. The pin stays in place and
the screen angle can differ by up to 3.76°. The lock, base transform,
crossbar, center head, tilt and roll carry over unchanged.

HFTEK went from 8 GLBs (21,342,556 bytes) to 7 (17,692,944 bytes). Across
`public/models`, the total went from 234 GLBs (915,402,972 bytes) to 233
(911,753,360 bytes). The retired thumbnail was another 7,345 bytes.

The dual LG 27-inch inward and folded exports angle the panels on straight
rails. HX wing controls rotate the rails too, and there is no independent
head yaw. Keep distinct mounts, panel sizes, screen artwork and standalone products.

**Other static arm exports.** The toed-in dual LG 27GM950B lacks the
reviewed head frames. The mixed ASUS PG32UCWM/XG32UCWMG and dual Dell
U3225QE use baked crossbar and plate locations with no matching pivot map.
The Alienware AW3926QW, LG 39GX950B and Samsung Neo G9 57-inch HX Left
models use a different single-head VHD linkage. The LG 32U990A-S HX Single
has anonymous geometry slots. None has a verified joint definition. The
tilted portrait LX issue is described above.

**Travel and fit.** Manufacturer references are the
[LX data sheet](https://media.ergotron.com/reserved/resources/05-056-ea-orig.pdf#page=2),
[HX Dual data sheet](https://media.ergotron.com/reserved/resources/05-hxarms-ea-orig.pdf#page=3),
[HX motion and elevation drawings](https://media.ergotron.com/reserved/resources/dim-hxtopcclamp-orig.pdf),
[HFTEK MP230C-N](https://hftek.com/shop/monitorhalterung/tischhalterung/mp-series/hftek-monitorhalterung-fuer-3-bildschirme-mp230c-n/)
and [HFTEK MP230C-XXL](https://hftek.com/shop/monitorhalterung/tischhalterung/mp-series/hftek-monitorhalterung-fuer-3-bildschirme-mp230c-xxl/).

- LX uses 70° up and 5° down. Its collar range comes from the available pole in the GLB. The
  model supports a rigid swing about that pole.
- HX uses 180° shoulder travel, 360° elbow travel, 180° crossbar travel,
  40° inward and 90° outward wing travel and 70° up / 5° down tilt. Rotation
  covers portrait in either direction. A counter-rotating end linkage keeps
  both heads level. The 231–523 mm VESA center heights in the drawing give
  conservative lift angles of −30° to +26° for the modeled linkage. There is
  no independent vertical translation on this crossbar.
- HFTEK specifies 20 mm of fine height, ±15° head swivel and tilt, 360°
  rotation and 45° arm swing for the MP230C-N and MP230C-XXL. The MP230C-N
  starts with 20° wings and portrait side screens. Its **32-inch center
  exceeds the published 27-inch maximum**. Treat it as a layout study.
- The single-clamp stand uses the same angular envelope as a provisional
  limit. The rails start near 14.9° and swing around vertical elbow pins.
  The −14.5° wing offset accommodates migrated poses. The 243 mm inward
  stop leaves 66.36 mm for the 28 mm elbow radius and the carriage.
  The collar moves −90 to +21 mm. The fixed center neck and lack of separate
  vertical head sliders rule out center travel and independent fine height.
- The [TIE Fighter pack](tie-fighter/README.md) uses custom MP230C-XXL
  geometry. No standalone HFTEK or separately identified MP230C-90N is
  present. The 15° on/off pair shares the same rig. The 25° heads reach
  6.68 mm farther. Matching those panel faces on the 15° model requires
  27.51° wings, moving each laptop cradle by 9.04 mm. The bottom-aligned
  export has a fixed 96.595 mm drop beyond the 20 mm fine travel. The dual
  has one wing and a shorter post. These workstation variants stay distinct.

The pivot locations, alignment of stops with authored angles, rail travel,
HFTEK shared height and allocation of fine height around the rest pose are
provisional reconstructions from the assets. The editor checks individual
joint ranges. Check screen, desk, cable and wall clearances manually. It does
not simulate collisions, cable routing or load capacity. Pre-modeled cable
runs on the combined HX and TIE Fighter setups appear only at rest.

**Standing frames.** Select the frame and choose **Lock base & adjust height**.
Frame height is measured from the feet to the mounts. The separate working
height includes the chosen tabletop. Unlock the frame to move or rotate it
with its attached objects. For normal use keep the feet level on the floor.

| Frame IDs                                                              | Frame travel                  | Authored height | Modeled construction                |
| ---------------------------------------------------------------------- | ----------------------------- | --------------- | ----------------------------------- |
| `ergolutionsPrimusSchwerlast`, `ergolutionsPrimusSchwerlastMatteBlack` | 62–128 cm (66 cm)             | 72 cm           | Four columns with three stages each |
| `blackStandingDeskFrame`                                               | 40–75 cm (35 cm), provisional | 70 cm           | Two columns with three stages each  |

[Ergolutions](https://www.ergolutions.de/tische-tischgestelle/tischgestelle/primus-schwerlast/primus-schwerlast-tischgestell)
lists the frame separately from the top, four motors, 44 mm/s, 300 kg and
110–200 × 80–140 cm tops. The planner uses the published frame stops.
Width is fixed at the modeled setting. Check actual top fit, clearance and
load separately. Three nested tubes and equal travel per joint are modeling
assumptions based on the meshes. The two Primus exports now separate fixed
plates and fasteners from moving tubes, with concealed tube ends extended
to leave 22 mm overlap at full extension. The unbranded procedural frame has
no verified specifications. Its 35 mm overlap per joint at rest permits
25 mm extra per joint with 10 mm remaining. The lower stop leaves 11.5 mm
between the middle tube and motor housing. This model cannot reach a typical
standing height. Complete `standingDesk`, `modernDesk` and L-shaped BEKANT
exports lack independent stages and verified variant identification. They
and the legacy complete desks stay static.

Adding a single available frame and standalone top pairs them in either
order. Older setups retain their exact poses until a tabletop is chosen.
Surface placement and supported contact on a top establish membership.
Use **Move with desk** to include stacked items or exclude an accessory.
A frame's optional `arm1` field uses millimetres for absolute height and
`deck` for snapshot-local indices of the top followed by its accessories.
Live objects remain independent scene roots. Duplication stages the entire
group. Local projects retain imports, while links remain catalog-only and
tab reloads omit and reindex around imported objects.

**Adding an assembly.** Use the product registry in
`src/catalog/articulations.js`. Preserve the authored origins. The implementation uses the following contract.

1. Put all required rigid parts under the first scene root in metres. Use
   separate child nodes or subtrees for moving members. Preserve stable child
   order, distinctive named landmarks and the original transforms. If an
   export uses a different child order, `slotOrder` can map each logical slot
   to an explicit one-based source child without changing the GLB. The binder
   checks child count and landmarks before reparenting instance nodes. A
   mismatch falls back to static placement. A saved pose that no longer binds
   fails restoration before the live scene changes.
2. Assign one-based child slots to exactly one moving group each. Unassigned
   children stay fixed. List parents before children. Give each joint a stable
   ID, component, parent, local axis, pivot for rotation, default and stops in
   degrees or millimetres. An optional frame resolves a pivot and axis in an
   authored child coordinate system. Use shared ancestors for shared motion.
   Supply a marker location for a shared sliding component if its origin lies
   outside the moving part.
   For an authored pivot hierarchy, set `authoredPivots` and give each joint
   its original `node` name and parent joint ID. The binder follows that chain
   from the first GLB root and applies adjustments in each pivot's local axes.
   The LG DualUp Ergo uses this path and shares its source JSON across both
   screen variants.
3. For replaceable panels, supply a rigid VESA socket and a corresponding
   `VESA_CENTER` marker on the panel with +Y up, +Z forward and a compatible
   hole pattern. Register only reviewed panel IDs and marker slots. The
   inverse connector transform aligns both position and orientation, including
   the catalog scale. Test marker centers and off-axis points on the real GLBs.
4. Record the source for each limit and any provisional geometry assumptions.
   Add a real-asset test for the default pose, contact after rotation and
   movement, limits, restoration and reset. Recheck all slot mappings after
   re-export. Flattened parts need a new authored export. Unlisted variants
   (including the angled-inward LG pair and tilted portrait LX exports), imported models and legacy entries remain static.
   The current set has no verified independent dual-arm linkage.

The live Three.js joints are authoritative. History retains panel instances
for synchronous undo and coalesces each slider drag. Projects and the optional
`arm1:` share field carry the lock, non-default joint values, mounted
product IDs and any standing desk links. Unadjusted, unattached assemblies
keep their original wire representation. For scenes with adjustable assemblies, a same-tab reload consumes a one-use
catalog snapshot from session storage when available. Opening a fresh link
still loads the link itself. Save a local project to preserve imports or to
keep a setup across sessions.

### Parametric tabletops

In **Desks → Custom Desk · Tabletops**, choose a fixed size or enter a custom
width, depth and thickness. The custom draft starts at 160 × 80 cm and 30 mm
thick. The preview uses the same geometry and finishes as the workspace.
Select the desk to edit it in place. Choose **Custom size** to unlock the three
dimensions on a preset or an older desk. The Y dimension is thickness. A
standalone slab keeps the working surface at its current height. A mounted
slab keeps its underside on the frame and moves the attached items with the surface.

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
CI verifies the build and uploads failure reports. A separate Pages workflow
deploys on pushes to `master` or manual dispatch. Both workflows check file
bytes against the [1 GB site limit](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits).
The December 2026 cleanup measured about 754 MB before archive compression.
Confirm the redistribution evidence in the notices before publication.

Some keyboard finishes and LG and Samsung screen variants share external
geometry. Keep each GLB and its relative `.bin` URLs together when changing a
mount. The audit counts shared buffers once. The browser suite loads each
available catalog entry through the production loader under a project path.
Originals for the losslessly repacked assets are in commit `5900cda`.
The BenQ ScreenBar, Mac Studio and Pro Display XDR require the modern loader
with Meshopt and WebP support. Keep the classic planners on compatible assets.

Old links and projects can still display their procedural boxes and spheres.
The catalog no longer offers them. The book, both legacy lamps and assembled
ALEX desks are skipped during restore. Reindex standing desk attachments after
filtering because the wire format stores positions in the records array.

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

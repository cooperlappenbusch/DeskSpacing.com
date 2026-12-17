# Third-party code and asset notices

Inventory reviewed 2026-10-24. This document records evidence and gaps; it does
not grant a license or establish ownership of inherited content. No root license
for the original application was found. Do not apply a blanket MIT or Creative
Commons license to the repository without establishing the relevant rights.

| Material                                        | Evidence retained / required follow-up                                                                                                                                                                                                           |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Modern Three.js and legacy r116                 | Package LICENSE files are copied to `dist/vendor/THREE-LICENSE.txt` and `THREE-LEGACY-LICENSE.txt`; `vendor/legacy/LICENSE` remains in the checkout.                                                                                             |
| Bootstrap and Popper JS                         | Package licenses copied to `dist/vendor/BOOTSTRAP-LICENSE.txt` and `POPPER-LICENSE.txt`. Retained Bootstrap CSS includes its MIT notice.                                                                                                         |
| Meshopt decoder                                 | `dist/vendor/MESHOPT-LICENSE.txt` accompanies the bundled decoder.                                                                                                                                                                               |
| GSAP / ScrollTrigger                            | Distributed script headers and `dist/vendor/GSAP-README.md` preserve the package's license reference. Do not describe this as MIT.                                                                                                               |
| uiCookies template, demo imagery                | Existing page footers credit uiCookies and Unsplash. Preserve those credits. Generic “Under CC 3.0 License” template text does not identify exact terms or establish model rights. Original acquisition/license evidence still needs collection. |
| Open Iconic / IcoMoon fonts                     | Font binaries and existing stylesheet references remain. Exact distributions, license notices and icon-set provenance need confirmation.                                                                                                         |
| Models, textures, thumbnails and tutorial media | No complete per-asset source/author/license ledger was found. Branded product names are not evidence of redistribution permission. Confirm rights for original and optimized copies before wider publication.                                    |
| Retained classic Three.js addons                | `vendor/legacy/GLTFLoader.js` and `vendor/legacy/OrbitControls.js` retain their author headers. `vendor/legacy/LICENSE` preserves the Three.js notice. The exact derivation of the retained addon bytes still needs verification.                |

For each newly added or subsequently verified asset, record its repository path,
creator/rightsholder, original source URL, exact license and version, acquisition
or permission evidence, required credit, and modifications (including compression).
Keep any required license files alongside the asset and ensure the build copies
them. If rights cannot be established, track the asset for replacement rather than
silently claiming permission or stripping its attribution.

Original creator, template and asset credits are retained in the application.
Before public distribution, establish permission for the inherited application
code and design, the undocumented models and their optimized derivatives,
fonts and media. Verify the terms applicable to the shipped GSAP scripts.

The PNGs in `docs/screenshots/` are Chromium captures of the v1 planner. They
show the inherited starter setup and catalog, including the Apple Studio Display
and Apple Pro Display XDR thumbnails credited below.

## Legacy Three.js color-parser security backport

- Upstream: Three.js authors, `three@0.116.1`, MIT; license verified from the
  installed package's `LICENSE`. The full notice is retained at
  `dist/vendor/THREE-LEGACY-LICENSE.txt`.
- Modification: `scripts/legacy-three-security.js` adapts the whitespace parsing
  fix from [Three.js PR #21143](https://github.com/mrdoob/three.js/pull/21143)
  (including [4a582355216b620176a291ff319d740e619d583e](https://github.com/mrdoob/three.js/commit/4a582355216b620176a291ff319d740e619d583e))
  to the r116 RGB/HSL expressions, retaining their original alpha captures.
- Distribution: generated `three.min.js` and `three.module.js`, with a modification
  header, through the shared development/build pipeline. The installed package
  supplies the unmodified inputs. This notice accompanies `dist/`.
- Review date: 2026-11-08. The installed r116 package remains in the affected
  range and release-owner acceptance of the backport is pending.
  [GitHub advisory GHSA-fq6p-x6j3-cmmq](https://github.com/advisories/GHSA-fq6p-x6j3-cmmq)

## Historical desk demo

- Files: `public/models/demo/scene.gltf`, `public/models/demo/scene.bin`,
  and `public/textures/Desk_Diffuse_baseColor.png`. Both historical scene URLs
  use this same glTF and its sidecars.
- Credit in the glTF: “Desk 3D | [FREE] | Agustin Honnun” by Agustín
  Hönnun. The metadata names [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
  and the [original Sketchfab upload](https://sketchfab.com/3d-models/desk-3d-free-agustin-honnun-0dc0699cf28c4a1684bf0f9ebf58f8bf),
  which Sketchfab now reports as deleted. Confirm the sidecar provenance before
  public distribution.

## Custom-import QA fixtures

- Sources: `tests/fixtures/importModel.js` and `tests/fixtures/importTexture.js`.
- Asset provenance: glTF/GLB test data is synthesized from the explicit triangle
  coordinates in the fixture generator; PNGs are generated from solid RGBA pixels
  using Node's zlib. There is no downloaded model, texture or external source URL.
- New contributions in the Phase 3 review: indexed geometry fixture generation
  and the PNG generator, authored for this repository with Codex assistance.
  These new fixture contributions and their generated test assets are dedicated
  under CC0-1.0 (`https://creativecommons.org/publicdomain/zero/1.0/`). This is
  limited to these contributions, not a license for inherited application code,
  catalog models or other assets.
- Required credit: none for these new CC0 fixtures. The provenance above is
  retained for auditability. Tests generate larger index arrays, varied image
  dimensions and invalid variants in memory; fixtures are not deployed assets.
- User imports: optional attribution/license strings are user-supplied metadata,
  not verified rights or permission inferred from a public download URL.

## Lucide history icons

- Files: inline `undo-2` and `redo-2` SVG paths in `mainApp.html`.
- Creator: Lucide Icons and Contributors.
- Sources: https://github.com/lucide-icons/lucide/blob/main/icons/undo-2.svg
  and https://github.com/lucide-icons/lucide/blob/main/icons/redo-2.svg.
- License: ISC; verified against the upstream
  https://raw.githubusercontent.com/lucide-icons/lucide/main/LICENSE on 2026-11-03.
- Modifications: embedded inline with accessible button labels and existing
  theme-controlled size/stroke. No icon runtime dependency was added.
- Distribution: this notice is copied into `dist/` by `scripts/legacy-site.js`.

```text
ISC License

Copyright (c) 2026 Lucide Icons and Contributors

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted, provided that the above
copyright notice and this permission notice appear in all copies.
THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR
ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF
OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.
```

## Apple Pro Display XDR

- File: `public/models/monitors/apple_pro_display_xdr.glb`.
- Creator: polyman Studio (https://sketchfab.com/Polyman_3D).
- Source: https://sketchfab.com/3d-models/apple-pro-display-xdr-7e92cfb7c84d41f886c7748be6c567da.
- License: CC BY 4.0 (http://creativecommons.org/licenses/by/4.0/).
- Evidence: the file carries the creator, source and license in
  `asset.extras`. The user supplied the original on 2026-10-25.
- Credit: “Apple Pro Display XDR” by polyman Studio, licensed under CC BY 4.0.
- Modifications: the unused panel-only export was retired.
  The catalog instance converts meters to inches and offsets the stand to the
  desk surface. `public/images/Model thumbnails/apple_pro_display_xdr.jpg` is
  a render of the stand model, with the same attribution and license.

## Apple Studio Display

- File: `public/models/monitors/apple_studio_display.glb`.
- Creator: alboxer2000_ (https://sketchfab.com/alboxer2000_).
- Source: https://sketchfab.com/3d-models/apple-studio-display-f56b9892c6b941168f64bc8323c98875.
- License: CC-BY-4.0 (http://creativecommons.org/licenses/by/4.0/).
- Evidence: attribution embedded in the user-supplied GLB's `asset.extras`.
- Credit: “Apple Studio Display” by alboxer2000_, licensed under CC BY 4.0.
- Modifications: original GLB unchanged; runtime scale and placement adjusted.
  `public/images/Model thumbnails/apple_studio_display.jpg` is a rendered derivative
  of this model, with the same attribution and license.
- Revised files supplied in `new_models` on 2026-12-04:
  `public/models/monitors/apple_studio_display_fixed.glb` and
  `public/models/monitors/panel-only/apple_studio_display_fixed_no_stand.glb`.
  Their mesh names and geometry match the credited source model. They identify
  trimesh as their exporter and omit the original attribution metadata. The
  original credit is retained here. The revisions' editor and permission
  evidence are unverified. The second version removes the stand base and
  retains a visible rear tab.
- Matching Chromium renders in `public/images/Model thumbnails/` are
  `appleStudioDisplayFixed.jpg` and `appleStudioDisplayNoStand.jpg`.
  The supplied GLB bytes are intact.

## BenQ ScreenBar Halo

- File: `public/models/lighting/benq_screenbar_halo.glb`.
- Creator: Anthony.Ackermans (https://sketchfab.com/Anthony.Ackermans).
- Source: https://sketchfab.com/3d-models/benq-screenbar-halo-af29991f303748b4a49b06e6e1e07baa.
- License: CC-BY-4.0 (http://creativecommons.org/licenses/by/4.0/).
- Evidence: attribution embedded in the user-supplied GLB's `asset.extras`.
- Credit: “BenQ Screenbar Halo” by Anthony.Ackermans, licensed under CC BY 4.0.
- Modifications: original GLB unchanged; runtime scale and placement adjusted.
  `public/images/Model thumbnails/benq_screenbar_halo.jpg` is a rendered derivative
  of this model, with the same attribution and license.

## Mac Studio

- File: `public/models/computers/mac_studio.glb`.
- Creator: Ibrahim.Bhl (https://sketchfab.com/Ibrahim.Bhl).
- Source: https://sketchfab.com/3d-models/mac-studio-8ada33e4b51649b9a996e9e630caeb6e.
- License: CC-BY-4.0 (http://creativecommons.org/licenses/by/4.0/).
- Evidence: attribution embedded in the user-supplied GLB's `asset.extras`.
- Credit: “Mac Studio” by Ibrahim.Bhl, licensed under CC BY 4.0.
- Modifications: the planner adjusts scale and placement at runtime.
  `public/images/Model thumbnails/mac_studio.jpg` is a rendered derivative
  of this model, with the same attribution and license.

Mac Studio runtime width is normalized to 19.7 cm, preserving model proportions.
Dimension reference: https://support.apple.com/en-au/122211.

## DeskSpacing GLB model pack

- Source: user-supplied `deskspacing_glb_models` folder, received 2026-11-28.
  The original 18 GLBs are listed under their public `deskspacing-models/` URLs
  in [the model mounts](scripts/model-mounts.js). The supplied `README.txt` and
  `model_metadata.json` are under `public/models/provenance/`.
- The supplied README describes the two generic OLED displays, IKEA GERTON
  tabletop and generic standing desk frame as procedural approximations.
  The GLBs identify trimesh as the exporter. Creator/rightsholder, original
  source URLs and redistribution terms are unverified for all 18 models.
- Modifications: the original GLBs are intact. The planner converts metres to
  inches at runtime, and the matching catalog JPEGs under
  `public/images/Model thumbnails/` are renders of the supplied models.

## Additional desk and monitor models

- Source and acquisition: nine files from the user-supplied `new models`
  folder, added on 2026-12-01. The GLBs identify trimesh as their exporter.
- Creator/rightsholder, original source URLs, licenses, redistribution permission
  and required credits are unverified for the GLBs and their embedded screen
  artwork. Keep these assets tracked for rights verification or replacement.
- The 10° single-clamp HFTEK model and its catalog render were retired after
  checking the screen poses on the retained 20° model. Both came from the
  same batch and have the same unverified rights status.
- The retained GLBs keep their supplied bytes and filenames. The planner
  converts metres to inches at runtime. Catalog JPEGs are Chromium renders
  of the supplied models.

| GLB under `public/models/`                                                               | Render in `public/images/Model thumbnails/` |
| ---------------------------------------------------------------------------------------- | ------------------------------------------- |
| `accessories/caldigit_ts5_plus_space_black_horizontal.glb`                               | `caldigitTS5Plus.jpg`                       |
| `monitors/setups/dual_lg_27gm950b_ergotron_hx_dual_folded_side_arm_ide_agent.glb`        | `dualLG27GM950BFoldedIDEAgent.jpg`          |
| `monitors/setups/dual_pro_display_xdr_ergotron_hx_dual_folded_high_detail_ide_agent.glb` | `dualProDisplayXDRFoldedIDEAgent.jpg`       |
| `monitors/setups/dual_pro_display_xdr_ergotron_hx_dual_macos_workspace.glb`              | `dualProDisplayXDRMacOSWorkspace.jpg`       |
| `monitors/setups/hftek_mp230c_n_triple_32_2x27_20deg.glb`                                | `hftekTripleMP230CN.jpg`                    |
| `monitors/setups/hftek_triple_monitor_stand_v3_20deg.glb`                                | `hftekTriple20Deg.jpg`                      |
| `mousepads/optimum_inspired_soft_grey_deskmat.glb`                                       | `optimumSoftGreyDeskMat.jpg`                |

## Primus Schwerlast frame articulation

The project copies of `desks/ergolutions_primus_schwerlast_black_high_detail.glb`
and `desks/ergolutions_primus_schwerlast_matte_black_v2.glb` were separated into
rigid tube stages, plates, seals and fasteners. Concealed tube ends were extended
for full travel. Existing materials and catalog renders are retained. The source
and redistribution rights of the original black asset are unverified. The
matte black asset is from the following batch. Product dimensions from
[Ergolutions](https://www.ergolutions.de/tische-tischgestelle/tischgestelle/primus-schwerlast/primus-schwerlast-tischgestell)
do not establish rights to either model.

## LG UltraFine and Ergotron model additions

- Source and acquisition: nine files from the user-supplied `new_models` folder,
  added on 2026-12-04. The GLBs identify trimesh as their exporter.
- Creator/rightsholder, original source URLs, licenses, redistribution permission
  and required credits are unverified for the GLBs and embedded screen artwork.
  Keep the assets tracked for rights verification or replacement.
- Except for the Primus frame above, the GLBs retain their supplied bytes and filenames. The planner converts metres
  to inches at runtime. Catalog JPEGs are Chromium renders of the supplied models.

| GLB under `public/models/`                                                      | Render in `public/images/Model thumbnails/` |
| ------------------------------------------------------------------------------- | ------------------------------------------- |
| `monitors/setups/dual_asus_pg32ucwm_hx_dual_depth_fixed_macos_workspace.glb`    | `dualASUSPG32UCWMMacOS.jpg`                 |
| `monitors/setups/dual_asus_pg32ucwm_hx_dual_folded_black_screen.glb`            | `dualASUSPG32UCWMOff.jpg`                   |
| `monitors/setups/dual_lg_32u990a_s_ergotron_hx_dual_folded_macos_workspace.glb` | `dualLG32U990ASHXMacOS.jpg`                 |
| `desks/ergolutions_primus_schwerlast_matte_black_v2.glb`                        | `ergolutionsPrimusSchwerlastMatteBlack.jpg` |
| `monitor-mounts/ergotron_hx_dual_crossbar_black.glb`                            | `ergotronHXDualCrossbar.jpg`                |
| `monitors/lg_32u990a_s_ergotron_hx_single_off.glb`                              | `lg32U990ASHXSingleOff.jpg`                 |
| `monitors/lg_32u990a_s_ergotron_hx_single_on.glb`                               | `lg32U990ASHXSingleOn.jpg`                  |
| `monitors/panel-only/lg_32u990a_s_high_detail_panel_only.glb`                   | `lg32U990ASPanel.jpg`                       |
| `monitors/lg_32u990a_s_high_detail_with_stand.glb`                              | `lg32U990ASWithStand.jpg`                   |

## IKEA ALEX drawer units and Balolo Setup Cockpit

- Source and acquisition: eight files from the user-supplied `new_models`
  folder, added on 2026-12-04. The GLBs identify trimesh as their exporter.
- Creator/rightsholder, original source URLs, licenses, redistribution
  permission and required credits are unverified. Keep these assets tracked for
  rights verification or replacement.
- The GLBs retain their supplied bytes and filenames. The planner converts
  metres to inches at runtime. Catalog JPEGs are Chromium renders of the models.

| GLB under `public/models/`                             | Render in `public/images/Model thumbnails/` |
| ------------------------------------------------------ | ------------------------------------------- |
| `accessories/balolo_setup_cockpit_large_all_black.glb` | `baloloSetupCockpitAllBlack.jpg`            |
| `accessories/balolo_setup_cockpit_large_oak.glb`       | `baloloSetupCockpitOak.jpg`                 |
| `accessories/balolo_setup_cockpit_large_walnut.glb`    | `baloloSetupCockpitWalnut.jpg`              |
| `desks/drawer-units/ikea_alex_black_brown.glb`         | `ikeaAlexBlackBrown.jpg`                    |
| `desks/drawer-units/ikea_alex_dark_grey.glb`           | `ikeaAlexDarkGrey.jpg`                      |
| `desks/drawer-units/ikea_alex_grey_turquoise.glb`      | `ikeaAlexGreyTurquoise.jpg`                 |
| `desks/drawer-units/ikea_alex_white.glb`               | `ikeaAlexWhite.jpg`                         |
| `desks/drawer-units/ikea_alex_white_stained_oak.glb`   | `ikeaAlexWhiteStainedOak.jpg`               |

## Wallhack mousepads, stone-grey desk mats and GOK Lily

- Source: twelve GLBs from the user-supplied `new_models` batch, added on
  2026-12-04. The embedded metadata identifies trimesh as the exporter.
- Creator/rightsholder, original source URLs, licenses, redistribution
  permission and required credits are unverified.
- The GLBs retain their supplied bytes and filenames. The catalog JPEGs are
  Chromium renders of those files.

| GLB under `public/models/`                       | Render in `public/images/Model thumbnails/` |
| ------------------------------------------------ | ------------------------------------------- |
| `keyboards/gok_lily_blue_gmk_modo_light.glb`     | `gokLilyBlue.jpg`                           |
| `mousepads/stone_grey_deskmat_490x430.glb`       | `stoneGreyDeskMat490x430.jpg`               |
| `mousepads/stone_grey_deskmat_500x500.glb`       | `stoneGreyDeskMat500x500.jpg`               |
| `mousepads/stone_grey_deskmat_600x500.glb`       | `stoneGreyDeskMat600x500.jpg`               |
| `mousepads/wallhack_sp004_black.glb`             | `wallhackSP004Black.jpg`                    |
| `mousepads/wallhack_sp004_stone_grey_custom.glb` | `wallhackSP004StoneGrey.jpg`                |
| `mousepads/wallhack_sp004_white.glb`             | `wallhackSP004White.jpg`                    |
| `mousepads/wallhack_sp005_black.glb`             | `wallhackSP005Black.jpg`                    |
| `mousepads/wallhack_sp005_stone_grey_custom.glb` | `wallhackSP005StoneGrey.jpg`                |
| `mousepads/wallhack_sp005_white.glb`             | `wallhackSP005White.jpg`                    |
| `mousepads/wallhack_sy001_black.glb`             | `wallhackSY001Black.jpg`                    |
| `mousepads/wallhack_sy001_stone_grey_custom.glb` | `wallhackSY001StoneGrey.jpg`                |

## MacBook Pro and ThinkPad laptop variants

- Source: six GLBs from the user-supplied `new_models` batch. The metadata
  identifies trimesh as the exporter. Creator/rightsholder, upstream URLs,
  redistribution terms and required credits are unverified.
- The revised Space Grey vertical-stand GLB supersedes the December 1
  `macbook_pro_14_clamshell_vertical_stand.glb`. The catalog retains the original
  product ID so saved setups reopen with the revised model.
- The supplied GLBs retain their bytes and filenames, and the matching catalog
  JPEGs are Chromium renders.

| GLB in `public/models/laptops/`                           | Render in `public/images/Model thumbnails/` |
| --------------------------------------------------------- | ------------------------------------------- |
| `macbook_pro_14_space_grey_closed_logo_fixed.glb`         | `macBookPro14Closed.jpg`                    |
| `macbook_pro_14_space_grey_open_logo_fixed.glb`           | `macBookPro14Open.jpg`                      |
| `macbook_pro_14_space_grey_vertical_stand_logo_fixed.glb` | `macBookPro14Clamshell.jpg`                 |
| `lenovo_thinkpad_t14_gen6_closed.glb`                     | `thinkPadT14Gen6Closed.jpg`                 |
| `lenovo_thinkpad_t14_gen6_open.glb`                       | `thinkPadT14Gen6Open.jpg`                   |
| `lenovo_thinkpad_t14_gen6_vertical_stand.glb`             | `thinkPadT14Gen6Vertical.jpg`               |

## December 12 catalog model batch

- Source: user-supplied GLBs in `new_models`, received 2026-12-12. Original
  authorship, upstream URLs, redistribution rights and required credits are
  unverified. The GLBs retain their supplied filenames.
- Catalog JPEGs are Chromium renders. They use the GLB filename stem under
  `public/images/Model thumbnails/`. All GLBs are indexed by filename and
  category in [the model mounts](scripts/model-mounts.js).
- The four active Alienware AW3926QW and LG 39GX950B variants use their
  embedded wallpaper as emissive screen artwork at runtime.
- Both LG 39GX950B left-arm variants place the VESA plate and fasteners behind
  the screen and shorten the pivot link to fit. Their mesh and texture data
  remain intact.

## THOR ZONE NANOQ R grille adjustments

- The catalog's Moonstone Horizontal and Graphite Vertical models have aligned
  grille bars with revised end curves. The Graphite center bar retains its
  engraved texture. Both thumbnails were rendered from the revised GLBs.
- Original authorship and redistribution rights remain unverified.

## ASUS LX monitor, iPad Pro and GEON GLARE TKL batch

- Source: 17 user-supplied GLBs received in `new_models` on 2026-12-12.
  Original authorship, upstream URLs, redistribution rights and required credits
  are unverified, including for embedded screen artwork and key legends.
- The catalog uses the supplied GLBs and Chromium-rendered JPEG previews. Each
  preview uses its GLB filename stem under `public/images/Model thumbnails/`.
- The PG32UCWM straight-pose screen-off and code models replace the two older
  LX Pro assets under their existing product IDs for saved setups.
- Consolidation retained the PG27UCWM straight and PG32UCWM v4 GLBs for
  all three finishes. Their existing four rear trim nodes were grouped under
  the first root without changing mesh or image buffers. The gaming, lower
  and upright portrait variants and their previews were retired. The same
  unverified rights status applies to the retained files.

## December 13 tabletop, drawer and monitor batch

- Source: user-supplied GLBs and PNGs received in `new_models` on 2026-12-13.
  Original authorship, upstream URLs, redistribution rights and required credits
  are unverified, including for embedded screen artwork and surface textures.
- The MAGAZIN FRB Medium Grey v2 GLBs supersede the first Medium Grey pair.
  The charcoal and Medium Grey PNGs are pixel-identical to their embedded images.
- The tabletop finish faces were corrected to face up. The PG27UCWM tilted
  portrait screen-off and code variants move the display surface forward by
  0.9 mm to clear the bezel. The screen-on assembly groups all parts under a
  single root for the planner. Catalog thumbnails are Chromium renders.

## TIE Fighter workstation import pack

- The five workstation GLBs in `public/models/monitors/setups`, their graphite
  wallpapers and the supplied Blender renders were generated locally. The
  catalog thumbnails use the supplied three-quarter renders. No manufacturer
  CAD, photos or wallpaper files are included. The [source pack notes](docs/tie-fighter/README.md)
  list the dimensional references. The articulation export separates the
  generated carriages, pins and plates and regroups the existing cable runs.
  It retains the original materials, wallpapers and catalog identifiers.
- ASUS, ROG, Apple, HFTEK and CalDigit names, design details and stylized
  marks identify the reference products. No trademark permission, third-party
  design license or endorsement has been verified.

## LG DualUp 28MQ780-B with Ergo stand

- Source files supplied on 2026-12-17 include the screen-off and screen-on GLBs
  and their [articulation metadata](src/catalog/data/LG_DualUp_28MQ780_articulation.json).
  The on model includes an embedded wallpaper. Authorship, redistribution
  rights and required credits are unverified.
- The metadata records the dimensional and motion references. The planner uses
  the supplied local axes and height, tilt and roll limits. Individual swivel
  limits use provisional planner offsets. Catalog previews are Chromium renders.

## Storage optimizations

The Mac Studio, Apple Pro Display XDR and BenQ ScreenBar Halo use lossless
Meshopt encoding and lossless WebP where decoded pixels matched. Legacy
keyboard colorways, the LG 32U990A-S HX Single and both Samsung Odyssey Neo G9
57″ configurations share identical geometry in adjacent binary files. The
credits and rights status of the source models also apply to these resources.
Original files remain in commit `5900cdaf20865577f287e3cc93bd7e1bfd7216d2`.

# DeskSpacing asset cleanup, December 2026

Measurements use decimal MB and file lengths. The baseline is `5900cda` on
`feature/articulated-assemblies`. The working tree includes source and new files
and excludes Git metadata, dependencies, ignored local files and build outputs.
The rows overlap and should not be added together.

| Scope | Before | After | Saved |
| --- | ---: | ---: | ---: |
| Working tree | 980.54 MB | 753.14 MB | 227.40 MB (23.2%) |
| Static library in public | 975.53 MB | 748.14 MB | 227.38 MB (23.3%) |
| Clean production build | 981.78 MB | 754.29 MB | 227.49 MB (23.2%) |
| GLB and glTF files in public, including startup copies | 237 | 224 | 13 |
| Available catalog model paths | 221 | 215 | 6 |

Git metadata occupied 1,258 MB locally. Git history was unchanged. Committing
the new binaries will increase Git storage. The published site contains only
the build. The local uncompressed tar measured 755.28 MB.

## Changes

- Retired the box and sphere cards, complete 61, 67 and 79 inch ALEX desks,
  book, Basic Lamp and Modern Lamp. Kept the drawer units, standalone tops,
  coffee cup and ScreenBar. Historical procedural shapes still restore. The
  six retired GLB IDs are skipped and standing desk attachment indexes remapped.
- Removed the unused no-stand Apple XDR export, myDeskSETUP demo, desk0
  prototype, and four exports referenced only by a commented-out services
  planner (two standing desks, monitor and mouse). Kept the running prototype
  and both historical scene URLs, including their required texture paths.
- Removed obsolete thumbnails, four unused mockups, a placeholder portrait,
  empty ICO and unused Draco script mounts. Repacked four legacy device PNGs
  losslessly. Catalog previews were already small, at most 33 KB each.
- Shared exact geometry across 13 keyboard finishes in five groups. These
  cover 60 Keyboard 1 (minimalist 1, nightrunner), 60 Keyboard 2 (allGrey,
  allWhite, minimalist, nightRunner, obw, wgr), full size (nightRunner, wgr)
  and TKL (obw, ygb, ypGrad).
- Shared geometry across screen-on and screen-off files for the LG 32U990A-S
  HX Single and Samsung Odyssey Neo G9 57″ factory stand and HX left mount.
  Each keeps its own authored materials. The remaining static and articulated
  configurations have different hardware, artwork, geometry or unverified
  pivots. See the [articulation review](DEVELOPMENT.md) for the LX tilted
  portrait, dual LG and TIE Fighter differences.
- Repacked BenQ ScreenBar Halo, Mac Studio and Apple Pro Display XDR with
  lossless Meshopt and WebP. No simplification, quantization or texture resizing.
  The original ScreenBar contained 43.18 MB of PNGs. The coffee cup has a
  23.08 MB PNG and uses the classic loader, so it remains unchanged.

## Validation and release

Node 24.22.1, npm ci, lint, formatting, 450 unit tests, 162 Chromium tests
including corrected fixture reruns, production build, asset audit and startup
optimization verification passed. Browser checks exercised all 215 available
model paths under /DeskSpacing.com/, both classic planners, independent heads,
arms, screen states and standing desks. A separate comparison against the
originals checked all 22 repacked GLBs, including decoded geometry buffers
and 27 converted images. Chromium renders matched pixel for pixel in one
view per model. Mobile hardware, Firefox and Safari remain unverified.

The [failed master deployment](https://github.com/FreSeel/DeskSpacing.com/actions/runs/49147428507/job/151186256187)
uploaded a 530.56 MB artifact. The deploy step returned a generic error
after about 6 minutes 39 seconds. Rebuilding that commit locally yielded
989.65 MB. Neither the [1 GB site limit](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)
nor the ten-minute timeout is established as the cause. The
[artifact transport ceiling](https://github.com/actions/upload-pages-artifact)
is separate from the published site limit. The current build has 245.71 MB
of headroom against the 1,000,000,000-byte workflow guard. No deployment
was triggered.

Largest remaining files are ScreenBar Halo (37.20 MB), coffee cup (24.88 MB),
full-size ypGrad (19.54 MB), full-size obw (19.27 MB) and shared full-size
keyboard geometry (18.93 MB). Future work could reduce classic keyboard and
coffee cup transfers after verifying loader support. The historical drawerDesk
asset is absent, the legacy Three.js advisory remains open and some asset
redistribution rights still need confirmation in [the notices](../THIRD_PARTY_NOTICES.md).

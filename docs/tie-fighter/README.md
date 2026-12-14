# TIE Fighter · 32 + 27 workstation

The five assemblies are available in the Multi-Monitor Setups catalog. Each GLB has one root and contains the complete assembly, including its clamps. The catalog thumbnails use the supplied three-quarter Blender Cycles renders. No desk or studio objects are in the GLBs.

## Dimensions and placement

| GLB | Width × height × depth (mm) | Triangles | Bytes | Embedded images |
| --- | --- | ---: | ---: | ---: |
| [15°](../../public/models/monitors/setups/tie_fighter_32_27_15deg.glb) | 1438.85 × 850.61 × 421.83 | 49,978 | 2,157,864 | 3 |
| [25°](../../public/models/monitors/setups/tie_fighter_32_27_25deg.glb) | 1400.57 × 850.61 × 458.55 | 49,978 | 2,157,872 | 3 |
| [Bottom aligned · 15°](../../public/models/monitors/setups/tie_fighter_32_27_bottom_aligned.glb) | 1438.85 × 850.61 × 421.83 | 50,702 | 2,177,748 | 3 |
| [Dual · right 15°](../../public/models/monitors/setups/dual_32_27_portrait.glb) | 1076.57 × 850.61 × 421.83 | 37,320 | 1,826,196 | 2 |
| [Screens off · 15°](../../public/models/monitors/setups/tie_fighter_32_27_screens_off.glb) | 1438.85 × 850.61 × 421.83 | 49,978 | 1,789,964 | 0 |

Counts include repeated meshes at every placement. Bounds are measured over transformed vertices including the badge tabs, cable loops and lower clamp handles. One unit is one metre. +Y is up, +Z faces the seated user, +X is on their right. The origin lies midway between the two pole axes on the upper surface of the desk. A 30 mm top is assumed, with its back edge 35 mm behind the origin. Allow for the hardware projecting behind that edge.

**Catalog placement.** The planner uses the authored tabletop origin and places it 35 mm in front of the active desk’s rear edge. When loading the files through local model import instead, the importer converts metres to inches and recentres on the bounding box floor. At natural scale the top of the desk should sit 148 mm above the lowest point of the imported model. If the handles land on top of the desk, lower the assembly 14.8 cm. Align the rear jaws with the back edge. The original GLB datum is unchanged. No catalog IDs, URLs or setup codes are required.

## Dimensions used

- [ASUS XG32UCWMG guide, §3.4, page 38](https://gzhls.at/blob/ldb/7/6/c/3/d82da40e986f13ee8520ef2bd2f750649412.pdf#page=38) gives a width of 714.28 mm, rectangular height of 412.03 mm, total height of 429.93 mm including the chin and depth of 70.75 mm. The specifications table gives a conflicting 492.93 mm height. The outline controls the housing. The [ASUS product specifications](https://rog.asus.com/us/monitors/27-to-31-5-inches/rog-strix-oled-xg32ucwmg/spec/) give a 696.6 × 391.8 mm viewing area, used for the lit surface within the slightly larger panel opening.
- [ASUS XG27AQWMG guide, §2.3, page 21](https://dlcdnets.asus.com/pub/ASUS/LCD%20Monitors/XG27AQWMG/ASUS_XG27AQWMG_English.pdf#page=21) and [technical specifications](https://rog.asus.com/us/monitors/27-to-31-5-inches/rog-strix-oled-xg27aqwmg/spec/) inform the 605.22 × 367.82 × 63.40 mm landscape envelope and 590.42 × 331.88 mm aperture. The 351.14 mm rectangular height and 16.68 mm chin split are estimates from the drawing. The housings share geometry and rotate in opposite directions, putting the chins outside. Both monitor types use 100 × 100 mm VESA centres. Shroud slopes, vents, control details, connector recesses, logo inlays and exact offsets of the mounting seats are visual approximations.
- The rectangular centre lines sit 400 mm above the desk. The bottom-aligned version lowers the centre by 96.595 mm to align the frame edges, excluding its small projecting control tab. At each seam the nominal horizontal separation of the front corners is 2.6 mm. Angles are measured from the centre panel plane.
- [HFTEK MP230C-XXL](https://hftek.com/shop/monitorhalterung/tischhalterung/mp-series/hftek-monitorhalterung-fuer-3-bildschirme-mp230c-xxl/) and [manufacturer drawing](https://hftek.com/wp-content/uploads/2023/05/MP230C-XXL-2.jpg) show a 900 mm central span, two 640 mm arms, 700 mm uprights, pivoting wings and sliding heads. Full-length wings would stick out beyond this layout. The triple models use 900 mm spacing, approximately 700 mm uprights and **custom short wings** with 237 mm to the end cap. The angle comes from the wing pivot. The dual uses a 510 mm two-post beam, shorter left post, one wing, one business laptop and the dock. Its main panel is offset 195 mm left of the clamp midpoint. There is no left monitor or MacBook.
- The [14-inch M4 MacBook Pro](https://support.apple.com/en-gb/121552) uses a 312.6 × 221.2 × 15.5 mm body. The unspecified business laptop uses a nominal 315 × 223 × 17.5 mm body. The [CalDigit TS5 Plus data sheet, page 2](https://downloads.caldigit.com/TS5Plus/CalDigit_TS5Plus_Datasheet.pdf#page=2) gives 127.9 × 47 × 155 mm. It lies horizontally with its port faces at the ends. Open cradles expose most surfaces. Unplug the leads before lifting vertically. The cable runs represent display, USB-C and bundled services. They do not specify a tested signal chain, connector pinout or power topology.

## Mechanical scope

In the planner, lock the base to select a display or the shared crossbar. The crossbar carries the dock and both collars. Each wing swings from 0° to 45° with its laptop. Each head slides along its own rail, trims height by ±10 mm, swivels and tilts by ±15°, and rotates by ±180°. The bottom-aligned center retains its separate drop adapter. Baked cables disappear when a joint moves and return at the authored pose. Importing the GLB directly gives a static assembly.

The modeled 38 mm collar half-height and shorter dual post limit upward travel to 255 mm on triples and 85 mm on the dual. A 70 mm downward allowance keeps the collars above the cable clips. The 64 mm carriages stay between the extrusion ends. The central rails measure 870 mm on triples and 480 mm on the dual. The wing rails run from 15 to 237 mm from their pins, with the carriage centers initially about 123.6 mm (15°) or 151.2 mm (25°) out. These are layout limits.

The outer envelope, joints, cradles and support paths are modelled for layout review. The head carriers, short rail sections, clamp internals, cable clips, laptop and dock mounts and the extra centre drop are custom representations. No manufacturer drawing was available to establish those exact interfaces. HFTEK lists 20 mm of head height adjustment, less than the required drop. Its prose and tabulated load figures also disagree. No stock fit, fastener engagement, load capacity, ventilation performance or structural safety has been established. Closely spaced adjacent displays must be moved apart before a large rotation. Do not use the GLB as a fabrication drawing.

## Verification

[validation.json](validation.json) contains measurements, inter-node contact pairs and validator results for each file.

- All five exported files passed Khronos glTF Validator and the DeskSpacing import pipeline with a Node image decoder. The largest embedded JPEG is 1600 × 900 in landscape or 768 × 1366 in portrait. The standby model uses material-only glossy glass. There are no external URIs.
- Independent ray tests confirmed that the bolt heads and plates align with all four seats on the 100 mm VESA pattern of each display. Mesh contact checks at 0.1 mm tolerance verified paths from each monitor through its VESA head and rail to the poles, and from each accessory through its holder to a rail. There were no enclosure-to-enclosure or enclosure-to-accessory contacts. Fasteners, cable restraints, sleeve junctions and seating surfaces touch by design. This check compares mesh nodes and does not certify every internal surface of merged parts.
- Rays from 12 seated viewpoints to the vertices of each device and holder hit monitor housings first. Eye positions used the centre screen axis and ±90 mm lateral offsets, heights of 410 and 540 mm above the desk and distances of 650 and 850 mm from the centre screen. The hardware can be seen from oblique and rear views. The under-desk run is exposed in the previews because the tabletop is omitted.
- A 360 mm vertical sweep of each unplugged device body cleared the surrounding meshes, allowing 0.3 mm at sliding faces and excluding decorative relief. Individual panel shells also cleared the accessories at ±5° pitch and ±15° through ±90° roll in 15° increments. Those isolated samples exclude neighbouring displays, moving cables and joint limits. They do not establish continuous travel for the entire assembly.

## Rebuild

For a rebuild, copy `generate.mjs`, `verify.mjs`, and `render.py` to `new_models/tie_fighter_pack/` as a staging directory. Use Node 24.22.1 and run `npm ci` at the repository root. Generation uses the pinned Three.js, glTF Transform and sharp packages. The generator writes the five named GLBs into the staging directory.

```sh
node new_models/tie_fighter_pack/generate.mjs
checks=$(mktemp -d)
npm install --prefix "$checks" --no-audit --ignore-scripts gltf-validator@2.0.0-dev.3.10 three-mesh-bvh@0.9.8
NODE_PATH="$checks/node_modules" node new_models/tie_fighter_pack/verify.mjs
```

For the renders, run `render.py` with Blender 4.5 in background mode or Python 3.11 with `bpy==4.5.4` and NumPy 1.26.4. The preview script reads the GLBs from its own directory. Geometry and wallpaper are procedural. The pack contains no downloaded product imagery or manufacturer CAD. Names and stylized product marks identify their respective owners. Third-party design and trademark permissions are unverified.


# DeskSpacing

DeskSpacing is a browser-based 3D planner for designing a desk setup. Try desks,
monitors, keyboards, and accessories together and check how much room they need.

## Original Fork

Cooper Lappenbusch programmed the original DeskSpacing, with 3D models by
Travers Sorenson. They built it to let people try desk layouts and see how
equipment would fit before buying it.
[Original DeskSpacing repository](https://github.com/cooperlappenbusch/DeskSpacing.com)

## This Project

The [FreSeel fork](https://github.com/FreSeel/DeskSpacing.com) modernizes the
planner while preserving existing catalog setups and share links. V1 adds a
searchable catalog, a responsive editor with light and dark themes, precise
position and spacing controls, snapping, and undo and redo. It also adds
custom glTF imports and browser-local projects. Vite builds and automated tests
support ongoing maintenance.

## How It Works

1. Open **Create**, choose a desk, and add items from **Objects**.
2. Orbit the scene to inspect the layout. Select an item to move or rotate it,
   check its dimensions, or set its position and clearance numerically.
3. Search **adjustable arm** in Objects to find
   [supported configurations](docs/DEVELOPMENT.md#adjustable-monitor-arms).
   After placing the arm, choose **Lock base & adjust** and click a monitor
   or select a component. Move the shared arm or crossbar to adjust all
   attached screens together. On the standalone HX
   Dual, choose a VESA panel for each mount. **Unlock base** restores movement
   of the entire assembly and keeps the adjustments.
4. Use **Share / Save** to copy a link for a catalog-only setup. Use **Projects**
   to save and reopen a setup in the same browser, including imported models.
   **Objects → Import** accepts a local `.glb`, self-contained `.gltf`, or a
   direct model URL with CORS enabled.

![DeskSpacing editor with the object catalog and a rendered desk setup](docs/screenshots/planner.png)

![Dark-mode DeskSpacing editor with an object selected and its dimensions and spacing controls visible](docs/screenshots/precision.png)

## Tech Stack

Vanilla JavaScript, HTML and CSS, with Three.js for WebGL rendering,
Bootstrap and Popper for UI components, and GSAP for animation on retained
marketing pages. Vite builds the static site, Vitest and Playwright run the
tests, and ESLint and Prettier check the source.

## How to Run

Use Node.js **24.22.1** from `.nvmrc` and a browser with WebGL2.

```sh
npm ci
npm run dev
```

Open <http://127.0.0.1:5173/> and choose **Create**.

```sh
npm run build
```

The production build is written to `dist/`. See the
[development guide](docs/DEVELOPMENT.md) for verification and hosting, and
[third-party notices](THIRD_PARTY_NOTICES.md) for credits and asset provenance.

// Run with Node 24 from DeskSpacing. Design space is mm, export is metres.
// Local axes: +Z toward the viewer, Y up. All pivots below are in parent space.
import * as T from 'three';
import {
  mergeGeometries,
  mergeVertices,
} from 'three/addons/utils/BufferGeometryUtils.js';
import { Document, NodeIO } from '@gltf-transform/core';
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';
import { writeFile } from 'node:fs/promises';
const out = fileURLToPath(new URL('.', import.meta.url));
const { sin, cos, PI } = Math,
  rad = PI / 180,
  pair = [-1, 1];
const v = (a) => new T.Vector3(...a),
  metres = (a) => a.map((x) => x * 0.001);
const wide = {
  w: 714.28,
  h: 412.03,
  d: 70.75,
  skin: 5.9,
  tab: 17.9,
  aw: 696.6,
  ah: 391.8,
};
const small = {
  w: 605.22,
  h: 351.14,
  d: 63.4,
  skin: 5.38,
  tab: 16.68,
  aw: 590.42,
  ah: 331.88,
};
const variants = [
  ['tie_fighter_32_27_15deg', 15],
  ['tie_fighter_32_27_25deg', 25],
  ['tie_fighter_32_27_bottom_aligned', 15, 'bottom'],
  ['dual_32_27_portrait', 15, 'dual'],
  ['tie_fighter_32_27_screens_off', 15, 'off'],
];
const finishes = {
  steel: ['Powder coat', 0x27292d, 0.51, 0.48],
  edge: ['Satin graphite', 0x40434a, 0.64, 0.34],
  dark: ['Black oxide', 0x131518, 0.45, 0.44],
  rubber: ['Silicone', 0x17181a, 0.04, 0.79],
  abs: ['Carbon ABS', 0x25262a, 0.12, 0.53],
  wing: ['Moulded graphite', 0x333439, 0.23, 0.47],
  vent: ['Recess', 0x0b0c0f, 0.05, 0.79],
  mark: ['Smoke inlay', 0x57595f, 0.48, 0.34],
  trim: ['Machined edge', 0x74777d, 0.78, 0.26],
  silver: ['Blasted aluminium', 0xc4c6c9, 0.63, 0.36],
  hinge: ['Brushed titanium', 0x868991, 0.83, 0.3],
  black: ['Soft touch', 0x1b1d21, 0.11, 0.58],
  cable: ['Braided jacket', 0x1a1b1e, 0.04, 0.73],
  glass: ['Black glass', 0x08090c, 0.15, 0.13],
  off: ['OLED | standby', 0x07080b, 0.12, 0.105],
  dock: ['Space black', 0x36383e, 0.68, 0.39],
  gold: ['Contact', 0xc9a773, 0.78, 0.32],
};
// Original continuous monochrome wallpaper. Sample in unfolded display space
// so the horizontal contours continue through the bezels and bottom offset.
async function wallpaper(side, drop) {
  const width = side ? 768 : 1600,
    height = side ? 1366 : 900,
    data = Buffer.alloc(width * height * 3);
  let seed = 127;
  for (let j = 0, k = 0; j < height; j++)
    for (let i = 0; i < width; i++) {
      const x =
        ((i + 0.5) / width - 0.5) * (side ? 331.88 : 696.6) + side * 525;
      const y = (0.5 - (j + 0.5) / height) * (side ? 590.42 : 391.8) + drop;
      const t = x / 235;
      let a =
        11 + 24 * Math.exp(-((x + 180) ** 2 / 230000 + (y - 35) ** 2 / 42000));
      for (let b = 0; b < 6; b++) {
        const f =
          90 -
          b * 45 +
          60 * sin(t * 1.12 + b * 0.5) +
          24 * sin(1.55 * t - 0.65 * b) -
          x * 0.05;
        const d = f - y;
        if (d >= 0) {
          const lum = 34 + 90 * (0.5 + 0.5 * cos(t * 1.5 - b * 1.55));
          a =
            7 +
            (lum - 9) * Math.exp(-d / (24 + 10 * b)) +
            13 * Math.exp(-d / 1.5) +
            3 * cos(0.14 * d + 0.04 * t) * Math.exp(-d / 24);
        } else a += 6 * Math.exp(d / 10);
      }
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      a += (seed / 4294967296 - 0.5) * 3;
      data[k++] = Math.round(a * 0.961);
      data[k++] = Math.round(a * 0.988);
      data[k++] = Math.round(a * 1.04);
    }
  return sharp(data, { raw: { width, height, channels: 3 } })
    .jpeg({ quality: 94, chromaSubsampling: '4:4:4' })
    .toBuffer();
}
let doc, buf, root, mats, bins, shared;
function group(parent, name, xyz = [0, 0, 0], yaw = 0, roll = 0) {
  const n = doc
    .createNode(name)
    .setTranslation(metres(xyz))
    .setRotation(
      new T.Quaternion()
        .setFromEuler(new T.Euler(0, yaw, roll, 'YXZ'))
        .toArray(),
    );
  parent.addChild(n);
  return n;
}
function add(n, m, g, p = [0, 0, 0], r = [0, 0, 0]) {
  g.applyMatrix4(
    new T.Matrix4().makeRotationFromEuler(new T.Euler(...r)),
  ).translate(...p);
  if (!m.startsWith('lit')) g.deleteAttribute('uv');
  g.deleteAttribute('uv1');
  if (!bins.has(n)) bins.set(n, new Map());
  const bin = bins.get(n);
  if (!bin.has(m)) bin.set(m, []);
  bin.get(m).push(g.index ? g.toNonIndexed() : g);
}
function acc(type, a) {
  return doc.createAccessor().setType(type).setArray(a).setBuffer(buf);
}
function bake() {
  for (const [n, b] of bins) {
    const mesh = doc.createMesh(n.getName());
    for (const [m, gs] of b) {
      const g = mergeVertices(mergeGeometries(gs), 0.00001);
      g.scale(0.001, 0.001, 0.001);
      g.normalizeNormals();
      const pr = doc
        .createPrimitive()
        .setMaterial(mats[m])
        .setIndices(acc('SCALAR', g.index.array));
      for (const [k, t] of [
        ['position', 'POSITION'],
        ['normal', 'NORMAL'],
        ['uv', 'TEXCOORD_0'],
      ]) {
        if (g.attributes[k])
          pr.setAttribute(
            t,
            acc(k === 'uv' ? 'VEC2' : 'VEC3', g.attributes[k].array),
          );
      }
      mesh.addPrimitive(pr);
    }
    n.setMesh(mesh);
  }
  // Repeated components share actual glTF meshes, not just material indices.
  for (const [n, original] of shared) n.setMesh(original.getMesh());
}
function repeat(source, parent, name, p, yaw = 0, roll = 0) {
  const n = group(parent, name, p, yaw, roll);
  shared.push([n, source]);
  return n;
}
// Loft convex sections front to back. Rings run CCW as seen from the user.
function rect(w, h, r = 0, q = 3) {
  if (!r)
    return [
      [w / 2, h / 2],
      [-w / 2, h / 2],
      [-w / 2, -h / 2],
      [w / 2, -h / 2],
    ];
  const pts = [];
  for (let k = 0; k < 4; k++)
    for (let j = 0; j <= q; j++) {
      const a = ((k + j / q) * PI) / 2;
      pts.push([
        (k === 0 || k === 3 ? 1 : -1) * (w / 2 - r) + cos(a) * r,
        (k < 2 ? 1 : -1) * (h / 2 - r) + sin(a) * r,
      ]);
    }
  return pts;
}
function loft(n, m, rings, p = [0, 0, 0], rot = [0, 0, 0]) {
  const a = [],
    N = rings[0][1].length;
  const vertex = (k, i) => [...rings[k][1][i % N], rings[k][0]];
  const last = rings.length - 1;
  for (let j = 1; j < N - 1; j++)
    a.push(
      ...vertex(0, 0),
      ...vertex(0, j),
      ...vertex(0, j + 1),
      ...vertex(last, 0),
      ...vertex(last, j + 1),
      ...vertex(last, j),
    );
  for (let k = 0; k < last; k++)
    for (let i = 0; i < N; i++) {
      const A = vertex(k, i),
        B = vertex(k + 1, i),
        C = vertex(k + 1, i + 1),
        D = vertex(k, i + 1);
      a.push(...A, ...B, ...C, ...A, ...C, ...D);
    }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(a, 3));
  g.computeVertexNormals();
  add(n, m, g, p, rot);
}
function box(n, m, p, d, r = 0, bevel = 0, rot = [0, 0, 0]) {
  const [w, h, z] = d;
  if (!r && !bevel) return add(n, m, new T.BoxGeometry(w, h, z), p, rot);
  const b = Math.min(bevel, z * 0.45, w * 0.22, h * 0.22);
  const rim = rect(w, h, r, r > 5 ? 5 : 2),
    face = rect(
      w - 2 * b,
      h - 2 * b,
      r ? Math.max(0.08, r - b) : 0,
      r > 5 ? 5 : 2,
    );
  loft(
    n,
    m,
    b
      ? [
          [z / 2, face],
          [z / 2 - b, rim],
          [-z / 2 + b, rim],
          [-z / 2, face],
        ]
      : [
          [z / 2, rim],
          [-z / 2, rim],
        ],
    p,
    rot,
  );
}
function cyl(n, m, p, r, h, axis = 'y', seg = 20, r2 = r) {
  add(
    n,
    m,
    new T.CylinderGeometry(r, r2, h, seg),
    p,
    axis === 'z' ? [PI / 2, 0, 0] : axis === 'x' ? [0, 0, -PI / 2] : [0, 0, 0],
  );
}
function stamp(n, m, pts, z, d = 0.3, rot = [0, 0, 0], p = [0, 0, 0]) {
  const s = new T.Shape(pts.map(([x, y]) => new T.Vector2(x, y)));
  const g = new T.ExtrudeGeometry(s, {
    depth: d,
    bevelEnabled: false,
  }).translate(0, 0, z);
  add(n, m, g, p, rot);
}
function bolt(n, x, y, z, s = 1, r = 4) {
  cyl(n, 'dark', [x, y, z + s * 0.85], r + 1, 1.7, 'z', 16);
  cyl(n, 'hinge', [x, y, z + s * 2.7], r, 2, 'z', 12);
  cyl(n, 'vent', [x, y, z + s * 3.8], r * 0.53, 0.22, 'z', 6);
}
function tube(n, pts, r = 2.35, m = 'cable', bend = 17) {
  const path = new T.CurvePath();
  let last = v(pts[0]);
  for (let i = 1; i < pts.length; i++) {
    const b = v(pts[i]);
    let end = b,
      c;
    if (i < pts.length - 1) {
      const a = v(pts[i - 1]),
        d = v(pts[i + 1]),
        len = Math.min(bend, b.distanceTo(a) * 0.47, b.distanceTo(d) * 0.47);
      end = b.clone().lerp(a, len / b.distanceTo(a));
      c = b.clone().lerp(d, len / b.distanceTo(d));
    }
    path.add(new T.LineCurve3(last, end));
    if (c) path.add(new T.QuadraticBezierCurve3(end, b, c));
    last = c || b;
  }
  // Each bend gets its own subdivisions even on long straight cable runs.
  const ps = [];
  for (const c of path.curves)
    ps.push(...c.getPoints(c.isLineCurve3 ? 1 : 7).slice(0, -1));
  ps.push(last);

  // Use chord-length-independent samples to keep the curve tight at each elbow.
  const curve = new T.CatmullRomCurve3(ps);
  curve.getPointAt = curve.getPoint;
  curve.getTangentAt = curve.getTangent;
  add(n, m, new T.TubeGeometry(curve, ps.length - 1, r, 8));
}

// Subtle unlit angular eye inlay, built from local polygons, no vendor decals.
function eye(n, x, y, z, k, face = -1, m = 'mark') {
  const strokes = [
    [
      [-48, 5],
      [-31, -5],
      [2, 14],
      [20, 20],
      [45, 22],
      [27, 16],
      [7, 7],
      [-28, -11],
    ],
    [
      [-22, -12],
      [4, 2],
      [36, 13],
      [25, -7],
      [17, -13],
      [9, -15],
      [-13, -11],
      [8, -10],
      [17, -6],
      [24, 4],
    ],
    [
      [-57, 1],
      [-45, -8],
      [-34, -10],
      [-26, -17],
      [-43, -12],
    ],
  ];
  for (const a of strokes)
    stamp(
      n,
      m,
      a.map(([u, t]) => [x + u * k * face, y + t * k]),
      z - (face < 0 ? 0.25 : 0),
      0.26,
    );
}
function housing(n, d) {
  const { w, h, skin, tab } = d,
    deep = d.d,
    hh = h / 2;
  box(n, 'edge', [0, 0, -(skin + 0.66) / 2], [w, h, skin - 0.66], 3.7, 0.58);
  box(n, 'glass', [0, 0, -0.39], [w - 1.6, h - 1.6, 0.54], 3, 0.23);
  const badge = [
    [-34, -hh],
    [34, -hh],
    [23, -hh - tab + 2],
    [18, -hh - tab],
    [-18, -hh - tab],
    [-23, -hh - tab + 2],
  ];
  stamp(n, 'abs', badge, -17, 15);
  eye(n, 0, -hh - tab * 0.48, -2, 0.235, 1, 'trim');
  box(n, 'dark', [0, -hh - tab * 0.52, -18], [21, 12, 2], 3, 0.4);
  cyl(n, 'edge', [0, -hh - tab * 0.52, -20], 4, 2, 'z');
  // Pressed heat spreader under the moulded shroud
  box(n, 'dark', [0, 0, -skin - 0.68], [w * 0.733, h * 0.74, 1.36], 5, 0.5);
  const W = w * 0.36,
    H = h * 0.406;
  function cham(a, b, c = 18) {
    return [
      [a, b - c],
      [a - c, b],
      [-a + c, b],
      [-a, b - c],
      [-a, -b + c],
      [-a + c, -b],
      [a - c, -b],
      [a, -b + c],
    ];
  }
  loft(n, 'abs', [
    [-skin - 1.36, cham(W - 6, H - 7)],
    [-skin - 12, cham(W, H)],
    [-deep + 20, cham(W - 5, H - 11, 32)],
    [-deep + 12, cham(W - 18, H - 22, 27)],
  ]);
  // Faceted rear cover, flared top shoulders, separate bottom IO sill
  const A = W - 18,
    B = H - 22;

  // Concave shoulder details are applied outside the flat panel.
  loft(
    n,
    'wing',
    [
      [-deep + 12, rect(A * 2, B * 2 - 36, 15)],
      [-deep + 8, rect(A * 2 - 5, B * 2 - 41, 13)],
      [-deep + 4, rect(A * 2 - 13, B * 2 - 47, 10)],
    ],
    [0, 9, 0],
  );
  const z = -deep + 4;
  for (const s of pair) {
    stamp(
      n,
      'abs',
      [
        [s * (A - 11), B - 19],
        [s * (A * 0.8), B - 18],
        [s * (A - 39), B - 30],
        [s * (A - 11), B - 40],
      ],
      z - 0.42,
      0.43,
    );
    for (let i = 0; i < 30; i++)
      box(
        n,
        'vent',
        [s * (25 + (i * (A - 80)) / 30), B - 24, z - 0.21],
        [3.1, 11, 0.42],
        0,
        0,
        [0, 0, s * 0.6],
      );
    for (let i = 0; i < 14; i++)
      box(
        n,
        'vent',
        [s * (A - 85 + i * 4.3), -B + 12, -deep + 11.7],
        [2.25, 10, 0.64],
        0,
        0,
        [0, 0, s * 0.49],
      );
    const x = s * (A * 0.62);
    box(n, 'dark', [x, -B + 44, z - 0.32], [A * 0.59, 17, 0.64], 2);
    for (let i = -2; i <= 2; i++) {
      const xx = x + i * 22;
      box(n, 'trim', [xx, -B + 44, z - 0.92], [i === 0 ? 10 : 16, 7, 1.2], 1.3);
      box(
        n,
        'vent',
        [xx, -B + 44, z - 1.62],
        [i === 0 ? 8 : 14, 5.4, 0.28],
        0.75,
      );
      box(n, 'edge', [xx, -B + 43, z - 1.86], [i === 0 ? 6 : 11, 1, 0.32]);
    }
  }
  // Split diagonal surface and rear emblem
  const line = [
    [A * 0.71, B - 32],
    [A * 0.71 - 3, B - 32],
    [-A * 0.75, -B + 55],
    [-A * 0.75 + 3, -B + 55],
  ];
  stamp(n, 'abs', line, z - 0.19, 0.2);
  eye(n, -A * 0.555, B * 0.29, z - 0.15, A / 133);
  for (let i = 0; i < 35; i++)
    box(n, 'dark', [(i - 17) * 7, -B + 23, -deep + 11.7], [4, 7, 0.66]);
  // Raised VESA seats on the deepest face
  cyl(n, 'dark', [0, 0, z - 1.5], 51, 3, 'z', 48);
  cyl(n, 'edge', [0, 0, z - 3.5], 44, 1, 'z', 40);
  for (const x of pair)
    for (const y of pair)
      cyl(n, 'steel', [50 * x, 50 * y, z - 2], 7.5, 4, 'z', 16);
}
function monitor(n, d, s, original, off) {
  if (original)
    repeat(original, n, 'XG27AQWMG enclosure R', [0, 0, 0], 0, (s * PI) / 2);
  else {
    original = group(
      n,
      s
        ? 'XG27AQWMG enclosure ' + (s === 1 ? 'R' : 'L')
        : 'XG32UCWMG enclosure',
      [0, 0, 0],
      0,
      (s * PI) / 2,
    );
    housing(original, d);
  }
  const screen = group(n, 'OLED ' + (s < 0 ? 'left' : s ? 'right' : 'centre'));
  // UV orientation is independent of the rotated housing.
  const g = new T.PlaneGeometry(s ? d.ah : d.aw, s ? d.aw : d.ah);
  const uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - uv.getY(i));
  add(screen, off ? 'off' : 'lit' + s, g, [-s * 1.8, s ? 0 : 1.75, 0]);
  return original;
}
function foot(n, top) {
  // Table edge at Z = -35. Lower pressure pad at Y = -30.
  const outline = [
    [-36, 37],
    [36, 37],
    [74, -47],
    [72, -56],
    [54, -65],
    [44, -63],
    [28, -43],
    [15, -37],
    [-15, -37],
    [-28, -43],
    [-44, -63],
    [-54, -65],
    [-72, -56],
    [-74, -47],
  ];
  stamp(n, 'rubber', outline, 0, 2, [-PI / 2, 0, 0]);
  stamp(n, 'steel', outline, 2, 8, [-PI / 2, 0, 0]);
  box(n, 'steel', [0, -53, -40], [72, 125, 10], 6, 1.2);
  box(n, 'steel', [0, -104, 1], [72, 84, 8], 7, 1, [-PI / 2, 0, 0]);
  box(n, 'rubber', [0, -31, 9], [60, 33, 2], 13, 0.5, [-PI / 2, 0, 0]);
  box(n, 'edge', [0, -35, 9], [61, 34, 6], 12, 1, [-PI / 2, 0, 0]);
  cyl(n, 'hinge', [0, -69, 9], 6, 62);
  for (let i = 0; i < 20; i++)
    cyl(n, 'dark', [0, -42 - i * 2.9, 9], 6.35, 0.85, 'y', 12);
  cyl(n, 'dark', [0, -122, 9], 7, 28);
  cyl(n, 'edge', [0, -112, 9], 11, 8, 'y', 6);
  cyl(n, 'abs', [0, -142, 9], 14, 12);
  for (let i = 0; i < 3; i++) {
    let t = (2 * PI * i) / 3;
    box(n, 'abs', [16 * cos(t), -142, 9 - 16 * sin(t)], [32, 11, 15], 4, 1, [
      0,
      t,
      0,
    ]);
  }
  cyl(n, 'steel', [0, 15, 0], 25, 10, 'y', 32, 30);
  cyl(n, 'edge', [0, 22, 0], 23, 4, 'y', 32);
  cyl(n, 'steel', [0, (top + 24) / 2, 0], 19.5, top - 24, 'y', 36);
  cyl(n, 'dark', [0, top + 2, 0], 19.7, 4, 'y', 36);
  cyl(n, 'edge', [0, top + 4.5, 0], 17, 1, 'y', 36);
  for (const h of [61, 163, 275]) {
    cyl(n, 'dark', [0, h, 0], 21.5, 10, 'y', 24);
    box(n, 'dark', [0, h, -25], [18, 10, 14], 3, 1);
  }
}
function rail(n, x, len) {
  box(n, 'steel', [x, 0, 0], [len, 49, 26], 2, 1.5);
  for (const s of pair) {
    box(n, 'dark', [x, 0, s * 13.4], [len, 11, 0.8]);
    for (const j of pair) {
      box(n, 'edge', [x, j * 20, s * 14], [len, 6, 2], 1, 0.6);
      box(n, 'dark', [x, j * 15, s * 13.3], [len, 1.6, 0.6]);
    }
  }
}
function knuckle(n, s) {
  cyl(n, 'dark', [0, 0, -48], 24, 76, 'y', 32);
  for (const y of pair) cyl(n, 'edge', [0, 35 * y, -48], 24.6, 4, 'y', 32);
  box(n, 'steel', [0, 0, -23], [32, 58, 27], 3, 1);
  cyl(n, 'steel', [0, 0, 0], 17, 56, 'y', 24);
  for (const y of pair) {
    cyl(n, 'dark', [0, y * 30, 0], 18, 4);
    cyl(n, 'hinge', [0, y * 33, 0], 7, 2, 'y', 6);
  }
  cyl(n, 'dark', [-s * 25, -11, -48], 8, 10, 'x');
  box(n, 'dark', [-s * 31, -29, -48], [7, 45, 11], 3, 0.8, [0, 0, -s * 0.2]);
}
// Bake moving parts in the tabletop frame used by the planner. Keep the
// authored local frames of rigid subtrees (including laptop cradles).
function reparent(node, parent) {
  const local = new T.Matrix4()
    .fromArray(parent.getWorldMatrix())
    .invert()
    .multiply(new T.Matrix4().fromArray(node.getWorldMatrix()));
  parent.addChild(node);
  return node.setMatrix(local.toArray());
}

function vesa(rail, label, offset, reach, drop) {
  const n = reparent(group(rail, 'Carriage | ' + label, [offset, 0, 0]), root);
  // Local Z starts on the extrusion centre line. The final plate meets the seats.
  box(n, 'dark', [0, 0, 18], [64, 75, 6], 4, 1);
  for (const j of pair) {
    box(n, 'steel', [0, 28 * j, 3], [64, 7, 24], 1, 1);
    box(n, 'edge', [j * 27, 0, 23], [6, 72, 5], 1, 0.5);
    bolt(n, j * 18, 29, 21);
    bolt(n, j * 18, -29, 21);
  }
  cyl(n, 'dark', [0, 42, 19], 9, 10, 'y', 16);
  const back = reach - 4;
  if (drop) {
    box(n, 'steel', [0, -drop / 2, 29], [46, drop + 64, 16], 5, 1.2);
    for (const s of pair) {
      box(n, 'dark', [s * 13, -drop / 2, 37.4], [7, drop + 45, 0.8], 3);
      bolt(n, s * 13, 0, 38);
      bolt(n, s * 13, -drop, 38);
    }
  }
  const from = drop ? 37 : 21,
    axis = (from + back - 10) / 2;
  // The pin origin supplies both head axes, even on the dropped centre.
  const pin = reparent(group(n, 'Pin | ' + label, [0, -drop, axis]), root);
  box(pin, 'steel', [0, 0, 0], [31, 34, back - 10 - from], 4, 1.4);
  cyl(pin, 'edge', [0, 0, 0], 16, 44, 'x', 24);
  for (const j of pair) cyl(pin, 'hinge', [j * 24, 0, 0], 7, 4, 'x', 6);
  const plate = reparent(group(n, 'VESA 100 | ' + label), root);
  cyl(plate, 'dark', [0, -drop, back - 6], 32, 12, 'z', 32);
  cyl(plate, 'edge', [0, -drop, back - 2], 36, 4, 'z', 36);
  const pts = [];
  for (let i = 0; i < 4; i++)
    for (const [x, y] of [
      [37, 21],
      [59, 44],
      [59, 54],
      [54, 59],
      [44, 59],
      [21, 37],
    ]) {
      const a = (i * PI) / 2;
      pts.push([x * cos(a) - y * sin(a), x * sin(a) + y * cos(a) - drop]);
    }
  stamp(plate, 'steel', pts, back, 4);
  for (const i of pair)
    for (const j of pair) {
      bolt(plate, i * 50, j * 50 - drop, back, -1, 3.8);
      cyl(
        plate,
        'vent',
        [i * 37.5, j * 37.5 - drop, back - 0.16],
        2.65,
        0.32,
        'z',
        10,
      );
    }
}

function laptop(wing, s, theta) {
  const mac = s < 0,
    w = mac ? 221.2 : 223,
    h = mac ? 312.6 : 315,
    t = mac ? 15.5 : 17.5;
  const x = s * 161,
    z = -129,
    b = -h / 2,
    skew = 60 * rad;
  const carrier = group(
    wing,
    mac ? 'Left cassette' : 'Right cassette',
    [x, -42, z],
    -s * skew,
  );
  const n = group(
    carrier,
    mac ? 'MacBook Pro 14 | Silver' : 'Business notebook 14 | Graphite',
    [0, 0, 0],
  );
  const shell = mac ? 'silver' : 'black';
  box(n, shell, [0, 0, 2.4], [w, h, t - 4.8], 13, 2.5);
  box(n, 'dark', [0, 0, 4.35 - t / 2], [w - 0.65, h - 0.65, 0.9], 12.9, 0.26);
  box(n, shell, [0, 0, 1.95 - t / 2], [w, h, 3.9], 13, 1.3);
  box(n, 'dark', [s * (w / 2 - 0.6), 0, 1], [1.5, h - 52, 5], 0.7, 0.3);
  if (mac) {
    // Inset polished lid symbol. Lid hinge is vertical in the carrier.
    const shape = new T.Shape();
    shape.moveTo(0, 12);
    shape.bezierCurveTo(-14, 20, -21, 4, -11, -12);
    shape.bezierCurveTo(-6, -20, -4, -14, 0, -14);
    shape.bezierCurveTo(6, -14, 8, -21, 15, -5);
    shape.bezierCurveTo(7, -2, 8, 7, 13, 9);
    shape.bezierCurveTo(9, 16, 6, 14, 0, 12);
    const g = new T.ExtrudeGeometry(shape, {
      depth: 0.15,
      bevelEnabled: false,
      curveSegments: 6,
    });
    add(n, 'dark', g, [0, 0, -t / 2 - 0.14], [0, 0, PI / 2]);
    stamp(
      n,
      'dark',
      [
        [-14, 0],
        [-19, 1],
        [-23, 7],
        [-18, 6],
        [-15, 3],
      ],
      -t / 2 - 0.14,
      0.15,
    );
  } else {
    box(n, 'edge', [-78, 112, -t / 2 - 0.16], [12, 48, 0.35], 1, 0.15);
    for (let j = 0; j < 20; j++)
      box(n, 'vent', [w / 2 - 0.22, 5 * j - 48, 2], [0.6, 2.3, 5]);
    for (const j of pair)
      cyl(n, 'dark', [w / 2 - 3, j * 110, 0], 4, 42, 'y', 14);
  }
  for (const i of [-69, -49, -29, 70]) {
    box(
      n,
      'dark',
      [i, h / 2 + 0.1, 1],
      [i === 70 ? 15 : 10, 3.7, 0.26],
      1.7,
      0.05,
      [-PI / 2, 0, 0],
    );
  }
  // Paired padded J cradles with an open centre and clear top extraction.
  const holder = group(
    carrier,
    'Vertical cradle ' + (mac ? 'L' : 'R'),
    [0, 0, 0],
  );
  for (const i of pair) {
    const a = i * 65;
    // Rail-backed saddle stays in wing space. Two returns meet the padded uprights.
    const ux = x + a * cos(skew) - s * 14 * sin(skew),
      uz = z + s * a * sin(skew) + 14 * cos(skew);
    const bridge = group(wing, 'Cradle return ' + s + ' ' + i, [ux, 0, 0]);
    const slope = s * Math.tan(skew);
    stamp(
      bridge,
      'steel',
      [
        [-5.7, uz - 5.7 * slope],
        [5.7, uz + 5.7 * slope],
        [5.7, -19],
        [-5.7, -19],
      ],
      -16,
      32,
      [PI / 2, 0, 0],
    );
    box(bridge, 'dark', [0, 27, -15], [23, 6, 9], 2, 0.5);
    box(bridge, 'edge', [0, 0, -17], [23, 49, 6], 2, 0.5);
    bolt(bridge, 0, 20, -20, -1, 2.4);
    box(holder, 'steel', [a, 23, 13], [25, 67, 6], 3, 0.7);
    box(holder, 'dark', [a, (b + 26) / 2, 13], [25, 26 - b, 6], 3, 0.75);
    box(
      holder,
      'rubber',
      [a, (b + 19) / 2, (10 + t / 2) / 2],
      [21, 19 - b, 10 - t / 2],
      1.7,
    );
    box(holder, 'steel', [a, b - 5, 0], [25, 6, 32], 2, 0.7);
    box(holder, 'rubber', [a, b - 1, 0], [22, 2, 19], 0.6);
    box(holder, 'steel', [a, b + 28, -13], [25, 60, 6], 3, 1);
    box(
      holder,
      'rubber',
      [a, b + 28, -(10 + t / 2) / 2],
      [22, 56, 10 - t / 2],
      2,
    );
    bolt(holder, a, b + 9, -16, -1, 3);
  }
  const usb = group(wing, 'USB-C service loop ' + (mac ? 'L' : 'R'));
  const xx = -49;
  const fromCarrier = (a, y, b) => [
    x + a * cos(skew) - s * b * sin(skew),
    y - 42,
    z + s * a * sin(skew) + b * cos(skew),
  ];
  box(usb, 'dark', fromCarrier(xx, h / 2 + 9, 1), [11, 18, 6], 2, 0.5, [
    0,
    -s * skew,
    0,
  ]);
  tube(
    usb,
    [
      fromCarrier(xx, h / 2 + 18, 1),
      fromCarrier(xx, h / 2 + 48, 1),
      fromCarrier(xx, h / 2 + 48, 37),
      fromCarrier(xx, 85, 37),
      [s * 54, 43, -97],
      [s * 54, 3, -97],
      [-s * 84 * sin(theta), 3, -84 * cos(theta)],
      [-s * 84 * sin(theta), -45, -84 * cos(theta)],
      [-s * 75 * sin(theta), -52, -75 * cos(theta)],
    ],
    2.25,
    'cable',
    19,
  );
  return usb;
}
function dock(parent, dx) {
  // 155 across X, 47 high, 127.9 deep. IO ends at +/- X.
  const n = group(parent, 'CalDigit TS5 Plus', [dx, 0, -48]);
  const h = 47,
    d = 127.9;
  box(n, 'dock', [0, 0, 0], [d, h, 152], 6, 1, [0, PI / 2, 0]);
  for (const i of pair) {
    box(n, 'dark', [i * 76.75, 0, 0], [d - 2, h - 2, 1.5], 5, 0.5, [
      0,
      PI / 2,
      0,
    ]);
    for (let j = -4; j <= 4; j++)
      box(n, 'vent', [0, j * 4.12, 63.96 * i], [145, 2.15, 0.42], 1);
    for (let j = 0; j < 6; j++)
      box(n, 'dark', [0, i * 23.52, (j - 2.5) * 18], [143, 0.1, 1.6]);
  }
  function socket(side, y, z, w, h) {
    box(
      n,
      'hinge',
      [side * 77.63, y, z],
      [w, h, 0.32],
      Math.min(h * 0.4, 1.45),
      0,
      [0, PI / 2, 0],
    );
    box(
      n,
      'vent',
      [side * 77.87, y, z],
      [w - 0.85, h - 0.85, 0.22],
      Math.min(h * 0.33, 1.15),
      0,
      [0, PI / 2, 0],
    );
    box(n, 'edge', [side * 78.04, y - 0.6, z], [w - 2, 0.87, 0.16], 0, 0, [
      0,
      PI / 2,
      0,
    ]);
  }
  for (const y of pair) {
    for (const z of [-35, -17]) socket(1, y * 8, z, 14, 6.6);
    for (const z of [1, 16, 31]) socket(1, y * 8, z, 10, 4.7);
    cyl(n, 'vent', [78, y * 7, 48], 3.2, 1, 'x');
  }
  socket(1, 0, -52, 14, 12);
  socket(-1, 6, -6, 26, 3.6);
  socket(-1, -5, -6, 13, 2.8);
  socket(-1, -8, 39, 14, 7);
  socket(-1, 8, 39, 10, 4.6);
  socket(-1, 8, 24, 10, 4.6);
  cyl(n, 'vent', [-78, -8, 24], 3, 1, 'x');
  // Geometric small wordmark on the reader end
  const logo = [
    '01110100100100011000111011100111011100',
    '10000101000100010100010010000010001000',
    '10000111000100010100010010110010001000',
    '01110101000111011000111001100111001000',
  ];
  logo.forEach((row, j) =>
    [...row].forEach((a, i) => {
      if (a === '1')
        box(n, 'trim', [-77.6, 2 - j, -53 + i * 0.63], [0.24, 0.94, 0.62]);
    }),
  );
  const cradle = group(parent, 'Dock | open saddle', [dx, 0, -48]);
  for (const i of pair) {
    const x = i * 55;
    box(cradle, 'steel', [x, 0, 73.75], [14, 57, 17.5], 2, 0.6);
    box(cradle, 'rubber', [x, 0, 64.48], [12, 39, 1.04], 1);
    box(cradle, 'steel', [x, -27, 0], [15, 5, 135], 1, 0.6);
    box(cradle, 'rubber', [x, -24, 0], [14, 1, 122]);
    box(cradle, 'steel', [x, -7, -66.5], [15, 35, 5], 2, 0.65);
    bolt(cradle, x, -19, -69, -1, 2.8);
  }
  const c = group(parent, 'Thunderbolt and dock power', [dx, 0, -48]);
  for (const y of pair) {
    const z = y < 0 ? 16 : 31;
    box(c, 'dark', [87, y * 8, z], [18, 6, 11], 1, 0.5);
    tube(
      c,
      [
        [96, y * 8, z],
        [136 + y * 9, y * 8, z],
        [136 + y * 9, -45, 60],
        [167, -45, 77],
      ],
      2.5,
    );
  }
  return c;
}
function harness(n, s, pole, inner) {
  // Sleeves stay behind both posts and pass around the back of a 30 mm top.
  const c = group(n, 'Loom ' + (s < 0 ? 'L' : 'R'));
  const x = s * pole;
  tube(
    c,
    [
      [x - s * inner - s * 6, -45, 29],
      [x - s * 37, -45, 29],
      [x - s * 37, -45, -27],
      [x, -45, -27],
      [x, 50 - railY, -27],
      [x, 26 - railY, -57],
      [x, -45 - railY, -57],
      [x - s * 75, -45 - railY, -57],
      [x - s * 75, -45 - railY, 21],
      [0, -45 - railY, 21],
    ],
    5.5,
    'cable',
    28,
  );
  for (let j = 70; j < inner - 18; j += 90)
    box(c, 'dark', [x - s * j, -34, 29], [10, 23, 14], 2, 1);
  box(c, 'dark', [x, -40, -26], [19, 28, 16], 3, 1);
  // Adhesive cable clips touch the underside at -30 mm, inside the desk footprint.
  for (let j = 112; j < pole - 48; j += 167) {
    box(c, 'dark', [x - s * j, -32 - railY, 21], [19, 4, 27], 1, 0.6);
    box(c, 'rubber', [x - s * j, -42.8 - railY, 21], [11, 18, 16], 3, 0.7);
  }
  if (s === 1) cyl(c, 'dark', [0, -45 - railY, 21], 9, 50, 'x');
}
let railY = 400;
async function build([name, degrees, mode]) {
  const bottom = mode === 'bottom',
    dual = mode === 'dual',
    off = mode === 'off';
  const theta = degrees * rad,
    drop = bottom ? (small.w - wide.h) / 2 : 0;
  const pole = dual ? 255 : 450,
    mid = dual ? pole - 450 : 0,
    wingLen = 237;
  const gap = 2.6,
    Z = 184,
    hingeZ = 48;
  doc = new Document();
  buf = doc.createBuffer();
  bins = new Map();
  shared = [];
  mats = {};
  const scene = doc.createScene(name);
  doc.getRoot().setDefaultScene(scene);
  root = group(scene, 'Workstation | tabletop datum');
  for (const [key, [title, color, metal, rough]] of Object.entries(finishes)) {
    mats[key] = doc
      .createMaterial(title)
      .setBaseColorFactor([...new T.Color(color).toArray(), 1])
      .setMetallicFactor(metal)
      .setRoughnessFactor(rough);
  }
  if (!off)
    for (const i of dual ? [0, 1] : [-1, 0, 1]) {
      const texture = doc
        .createTexture('Fold ' + i)
        .setImage(await wallpaper(i, i ? drop + 1.75 : 0))
        .setMimeType('image/jpeg');
      mats['lit' + i] = doc
        .createMaterial('OLED | graphite ' + i)
        .setBaseColorFactor([0.002, 0.002, 0.003, 1])
        .setEmissiveFactor([0.91, 0.91, 0.91])
        .setEmissiveTexture(texture)
        .setMetallicFactor(0.12)
        .setRoughnessFactor(0.175);
    }
  const rig = group(root, 'Mount | ' + (dual ? 'double' : 'triple'));
  const beam = group(root, 'Crossbar', [0, railY, hingeZ]);
  rail(beam, 0, pole * 2 - 30);
  const centre = group(root, 'Centre | XG32UCWMG', [mid, railY - drop, Z]);
  monitor(centre, wide, 0, null, off);
  vesa(beam, 'centre', mid, Z - hingeZ - wide.d, drop);
  const hub = group(root, 'Dock system', [0, railY, 0]);
  // Keep the baked cable runs together so the planner can hide them in motion.
  const wiring = group(root, 'Cable management', [0, railY, 0]);
  reparent(dock(hub, 0), wiring);
  const cp = group(wiring, 'Centre display lead');
  const xx = mid + (dual ? 1 : -1) * 0.62 * (wide.w * 0.36 - 18),
    yy = -(wide.h * 0.406 - 22) + 44 - drop;
  box(cp, 'dark', [xx, yy, 107], [12, 7, 17], 1, 0.5);
  tube(
    cp,
    [
      [xx, yy, 99],
      [xx, yy, 77],
      [dual ? -114 : -127, yy, 77],
      [dual ? -114 : -127, -45, 77],
      [-157, -45, 77],
      [-157, -45, 29],
    ],
    2.5,
  );
  let footNode, caseNode;
  for (const s of pair) {
    const label = s < 0 ? 'L' : 'R',
      top = dual && s < 0 ? 523 : 694;
    if (s === 1 && !dual)
      repeat(footNode, rig, 'Pole R and C clamp', [pole, 0, 0]);
    else {
      footNode = group(rig, 'Pole ' + label + ' and C clamp', [s * pole, 0, 0]);
      foot(footNode, top);
    }
    const pivot = group(beam, 'Collar ' + label, [s * pole, 0, 0]);
    knuckle(pivot, s);
    harness(wiring, s, pole, pole - 157);
    if (dual && s < 0) continue;
    const a = -s * theta;
    const side = group(root, 'Wing ' + label, [s * pole, railY, hingeZ], a);
    rail(side, (s * (wingLen + 15)) / 2, wingLen - 15);
    box(side, 'dark', [s * (wingLen + 3), 0, 0], [6, 50, 31], 2, 1);
    // Project the requested panel edge onto the local rail and head axes.
    const X = mid + s * (wide.w / 2 + gap + (small.h / 2) * cos(theta)),
      F = Z + (small.h / 2) * sin(theta);
    const u = (X - s * pole) * cos(a) - (F - hingeZ) * sin(a),
      normal = (X - s * pole) * sin(a) + (F - hingeZ) * cos(a);
    const screen = group(
      root,
      'Portrait ' + label + ' | XG27AQWMG',
      [X, railY, F],
      a,
    );
    caseNode = monitor(screen, small, s, caseNode, off);
    vesa(side, label, u, normal - small.d, 0);
    reparent(laptop(side, s, theta), wiring);
    const c = group(side, 'Portrait display lead ' + label);
    const px = u + s * (small.h * 0.406 - 22 - 44),
      py = -(small.w * 0.36 - 18) * 0.62,
      pz = normal - small.d;
    box(c, 'dark', [px, py, pz - 6], [7, 12, 17], 1, 0.45);
    tube(
      c,
      [
        [px, py, pz - 14],
        [px, py, 27],
        [px, -45, 27],
        [s * 45, -45, 27],
        [s * 35, -45, -1],
        [s * 32, -45, -75],
        [-s * 75 * sin(theta), -45, -75 * cos(theta)],
      ],
      2.4,
    );
    box(c, 'dark', [s * 79, -35, 21], [9, 24, 17], 2, 1);
    reparent(c, wiring);
  }
  bake();
  for (const m of Object.values(mats))
    if (m.listParents().length === 1) m.dispose();
  const bytes = await new NodeIO().writeBinary(doc);
  await writeFile(out + name + '.glb', bytes);
  console.log(name, bytes.length);
}
for (const variant of variants) await build(variant);

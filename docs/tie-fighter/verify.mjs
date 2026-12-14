import { NodeIO } from '@gltf-transform/core';
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { readGltf, validateGltf } from '../../src/models/gltfValidation.js';
import sharp from 'sharp';
import {
  createImportLoader,
  importLimits,
} from '../../src/models/importLoader.js';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
const folder = fileURLToPath(new URL('.', import.meta.url));
const require = createRequire(import.meta.url);
const { MeshBVH } = require('three-mesh-bvh');
const validator = require('gltf-validator');
const results = [];
const identity = new T.Matrix4(),
  vec = () => new T.Vector3(),
  mm = (a) => a.toArray().map((x) => +(x * 1000).toFixed(3));
for (const file of (await readdir(folder)).filter((f) => f.endsWith('.glb'))) {
  const bytes = await readFile(folder + file);
  const { json } = readGltf(
    bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength),
    'glb',
  );
  validateGltf(json, importLimits);
  assert.equal(json.scenes[0].nodes.length, 1);
  const { issues, info } = await validator.validateBytes(bytes);
  assert(
    !issues.numErrors && !issues.numWarnings,
    JSON.stringify(issues.messages.slice(0, 4)),
  );
  assert(
    info.resources.every(
      (r) =>
        r.storage === 'glb' ||
        (r.storage === 'buffer-view' &&
          Math.max(r.image.width, r.image.height) <= 2048),
    ),
  );
  const load = createImportLoader({
    decodeImage: async (blob) => {
      const a = await sharp(new Uint8Array(await blob.arrayBuffer()))
        .raw()
        .toBuffer({ resolveWithObject: true });
      return { ...a.info, data: a.data, close() {} };
    },
  });
  const model = await load(
    { kind: 'local', format: 'glb' },
    new Blob([bytes]),
    new AbortController().signal,
  );
  const imported = new T.Box3().setFromObject(model.root, true);
  model.dispose();
  const doc = await new NodeIO().readBinary(bytes);
  const nodes = [],
    bounds = new T.Box3();
  let triangles = 0;
  for (const n of doc.getRoot().listNodes()) {
    const mesh = n.getMesh();
    if (!mesh) continue;
    const g = mergeGeometries(
      mesh.listPrimitives().map((p) => {
        const g = new T.BufferGeometry();
        g.setAttribute(
          'position',
          new T.BufferAttribute(
            p.getAttribute('POSITION').getArray().slice(),
            3,
          ),
        );
        g.setIndex(new T.BufferAttribute(p.getIndices().getArray().slice(), 1));
        return g;
      }),
    );
    triangles += g.index.count / 3;
    const local = new T.Box3().setFromBufferAttribute(g.attributes.position);
    g.applyMatrix4(new T.Matrix4().fromArray(n.getWorldMatrix()));
    g.computeBoundingBox();
    bounds.union(g.boundingBox);
    nodes.push({
      n,
      name: n.getName(),
      local,
      g,
      b: g.boundingBox,
      tree: (g.boundsTree = new MeshBVH(g)),
    });
  }
  assert(imported.getSize(vec()).distanceTo(bounds.getSize(vec())) < 0.00001);
  const contacts = [];
  for (const a of nodes)
    for (const b of nodes) {
      if (a === b) break;
      if (a.b.clone().expandByScalar(0.0001).intersectsBox(b.b)) {
        let p = {};
        if (
          a.tree.closestPointToGeometry(
            b.g,
            identity,
            p,
            {},
            0.00001,
            0.0001,
          ) &&
          p.distance < 0.0001
        ) {
          contacts.push([a.name, b.name]);
        }
      }
    }
  const panels = nodes.filter((a) => a.name.includes('enclosure'));
  const screens = nodes.filter((a) => a.name.startsWith('OLED '));
  const dual = file.startsWith('dual'),
    bottom = file.includes('bottom');
  const angle = file.includes('25deg') ? 25 : 15;
  const near = (a, b, tol = 0.03) =>
    assert(Math.abs(a - b) < tol, [file, a, b].join(' '));
  const centre = panels[0].b.getCenter(vec());
  for (const [i, p] of panels.entries()) {
    const sizes = mm(p.local.getSize(vec()));
    const dims = i ? [605.22, 367.82, 63.28] : [714.28, 429.93, 70.63];
    sizes.forEach((v, j) => near(v, dims[j]));
    const screen = screens[i],
      s = i ? (dual || i === 2 ? 1 : -1) : 0;
    const active = mm(screen.local.getSize(vec()));
    near(active[0], i ? 331.88 : 696.6);
    near(active[1], i ? 590.42 : 391.8);
    const f = vec()
      .set(0, 0, 1)
      .transformDirection(new T.Matrix4().fromArray(screen.n.getWorldMatrix()));
    near((Math.atan2(f.x, f.z) * 180) / Math.PI, -s * angle);
    // Test the front surface of the X-plate, independently of the bolt heads.
    const head = nodes.find(
      (h) =>
        h.name === 'VESA 100 | ' + (s === 0 ? 'centre' : s < 0 ? 'L' : 'R'),
    );
    const pose = new T.Matrix4().fromArray(screen.n.getWorldMatrix());
    for (const x of [-0.05, 0.05])
      for (const y of [-0.05, 0.05]) {
        const ray = new T.Ray(
          new T.Vector3(x, y, 0).applyMatrix4(pose),
          f.clone().negate(),
        );
        const plate = head.tree.raycastFirst(ray, T.DoubleSide);
        const seat = p.tree.raycastFirst(
          new T.Ray(ray.at(0.11, vec()), f),
          T.DoubleSide,
        );
        near(1000 * plate.distance, i ? 63.4 : 70.75);
        near(1000 * (plate.distance + seat.distance), 110);
        const boltHead = head.tree.raycastFirst(
          new T.Ray(ray.at(0.11, vec()), f),
          T.DoubleSide,
        );
        near(110 - 1000 * (plate.distance + boltHead.distance), 7.91);
      }
    const pos = mm(vec().fromArray(screen.n.getWorldTranslation())),
      cy = bottom && !i ? 303.405 : 400;
    near(pos[1], cy);
    if (i) {
      near(
        pos[0],
        centre.x * 1000 +
          s * (357.14 + 2.6 + 175.57 * Math.cos((angle * Math.PI) / 180)),
      );
      near(pos[2], 184 + 175.57 * Math.sin((angle * Math.PI) / 180));
    }
  }
  // Cast rays to vertices of each device and holder, including fasteners.
  const hidden = nodes.filter((a) =>
    /MacBook|Business notebook|CalDigit|Vertical cradle|Dock \||Cradle return/.test(
      a.name,
    ),
  );
  const issuesByEye = {};
  // Probe clearance to the accessories in isolation. Adjacent displays would
  // have to be moved apart before rolling a screen in actual use.
  for (const [i, p] of panels.entries()) {
    const pivot = new T.Matrix4()
      .fromArray(screens[i].n.getWorldMatrix())
      .multiply(new T.Matrix4().makeTranslation(0, 0, i ? -0.0634 : -0.07075));
    for (const [pitch, roll] of [
      [-5, 0],
      [5, 0],
      ...[15, 30, 45, 60, 75, 90].flatMap((r) => [
        [0, r],
        [0, -r],
      ]),
    ]) {
      const transform = pivot
        .clone()
        .multiply(new T.Matrix4().makeRotationX((pitch * Math.PI) / 180))
        .multiply(new T.Matrix4().makeRotationZ((roll * Math.PI) / 180))
        .multiply(pivot.clone().invert());
      for (const h of hidden)
        assert(
          !h.tree.intersectsGeometry(p.g, transform),
          [file, p.name, h.name, pitch, roll].join(' '),
        );
    }
  }
  for (const dx of [-0.09, 0, 0.09])
    for (const height of [0.41, 0.54])
      for (const distance of [0.65, 0.85]) {
        const eye = new T.Vector3(centre.x + dx, height, 0.184 + distance);
        for (const a of hidden) {
          const p = a.g.attributes.position;
          for (let j = 0; j < p.count; j++) {
            const ray = new T.Ray(
              eye,
              vec().fromBufferAttribute(p, j).sub(eye).normalize(),
            );
            if (
              !panels.some((panel) =>
                panel.tree.raycastFirst(
                  ray,
                  T.DoubleSide,
                  0,
                  eye.distanceTo(vec().fromBufferAttribute(p, j)),
                ),
              )
            ) {
              const key = a.name;
              if (process.env.EYE && !issuesByEye[key])
                console.log(
                  'miss',
                  key,
                  mm(eye),
                  mm(vec().fromBufferAttribute(p, j)),
                );
              issuesByEye[key] = (issuesByEye[key] || 0) + 1;
            }
          }
        }
      }
  // Additional mechanical checks
  // Require a continuous chain of external contacts back to a desk clamp.
  const touch = (a, b) => contacts.some((c) => c.includes(a) && c.includes(b));
  const link = (a, b) =>
    assert(touch(a, b), file + ' missing contact ' + a + ' / ' + b);
  link('Dock | open saddle', 'Crossbar');
  link('Dock | open saddle', 'CalDigit TS5 Plus');
  function headLinks(label, rail) {
    link(rail, 'Carriage | ' + label);
    link('Carriage | ' + label, 'Pin | ' + label);
    link('Pin | ' + label, 'VESA 100 | ' + label);
  }
  headLinks('centre', 'Crossbar');
  link('VESA 100 | centre', panels[0].name);
  for (const side of ['L', 'R']) {
    link('Collar ' + side, 'Crossbar');
    link('Collar ' + side, 'Pole ' + side + ' and C clamp');
    if (side === 'L' && dual) continue;
    link('Wing ' + side, 'Collar ' + side);
    headLinks(side, 'Wing ' + side);
    link('XG27AQWMG enclosure ' + side, 'VESA 100 | ' + side);
    link(
      'Vertical cradle ' + side,
      side === 'L'
        ? 'MacBook Pro 14 | Silver'
        : 'Business notebook 14 | Graphite',
    );
    for (const k of [-1, 1]) {
      const r = 'Cradle return ' + (side === 'L' ? -1 : 1) + ' ' + k;
      link(r, 'Vertical cradle ' + side);
      link(r, 'Wing ' + side);
    }
  }
  assert(!Object.keys(issuesByEye).length);
  for (const a of panels) {
    for (const b of [...hidden, ...panels])
      if (a !== b) assert(!touch(a.name, b.name));
  }
  // Sweep the main body straight up in its own frame, without the plugs.
  // Trim the decorative relief and 0.3 mm at sliding contact surfaces.
  const extraction = [];
  for (const a of hidden.filter((h) =>
    /MacBook|Business notebook|CalDigit/.test(h.name),
  )) {
    const inv = new T.Matrix4().fromArray(a.n.getWorldMatrix()).invert();
    const half = a.name.includes('CalDigit')
      ? [77.2, 23.2, 63.65]
      : a.name.includes('MacBook')
        ? [110.3, 156, 7.45]
        : [111.2, 157.2, 8.45];
    const box = new T.Box3(
      vec().fromArray(half).multiplyScalar(-0.001),
      vec().fromArray(half).multiplyScalar(0.001),
    );
    box.max.y += 0.36;
    const tri = new T.Triangle();
    for (const b of nodes) {
      if (a === b || /service loop|Thunderbolt/.test(b.name)) continue;
      const attr = b.g.attributes.position.clone().applyMatrix4(inv),
        idx = b.g.index.array;
      for (let j = 0; j < idx.length; j += 3) {
        tri.setFromAttributeAndIndices(attr, idx[j], idx[j + 1], idx[j + 2]);
        if (box.intersectsTriangle(tri)) {
          extraction.push([a.name, b.name]);
          break;
        }
      }
    }
  }
  assert.deepEqual(extraction, []);

  const row = {
    file,
    extractionObstructions: extraction,
    bytes: bytes.length,
    triangles,
    dimensions_mm: mm(bounds.getSize(vec())),
    min_mm: mm(bounds.min),
    max_mm: mm(bounds.max),
    images: json.images.length,
    primitives: info.drawCallCount,
    errors: issues.numErrors,
    warnings: issues.numWarnings,
    unmaskedSamples: issuesByEye,
    contacts,
  };
  console.log(file, triangles, row.dimensions_mm, issuesByEye);
  if (process.env.DETAIL && file.includes(process.env.DETAIL))
    console.log(contacts.map((c) => c.join(' / ')).join('\n'));
  results.push(row);
}
await writeFile(
  folder + 'validation.json',
  JSON.stringify(results, null, 2) + '\n',
);

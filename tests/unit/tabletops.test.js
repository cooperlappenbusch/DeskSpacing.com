import { expect, it, vi } from 'vitest';
import { materials } from '../../src/catalog/materials.js';
import {
  tabletopOptions,
  tabletopPresets,
} from '../../src/catalog/tabletops.js';
import { createRecord } from '../../src/catalog/configuration.js';
import { decodeSetup, encodeSetup } from '../../src/sharing/legacyCodec.js';

import * as THREE from 'three';
import { createTabletopGeometry } from '../../src/models/tabletopGeometry.js';
import { createObjectFactory } from '../../src/models/objectFactory.js';
import { createObjectStore } from '../../src/state/objectStore.js';
import { createActions } from '../../src/state/actions.js';
import { objectToRecord } from '../../src/sharing/sceneRecords.js';
import { createSurfaceGeometry } from '../../src/snapping/surfaceGeometry.js';

const record = (options = {}) =>
  createRecord('customDesk', tabletopOptions({ preset: '160x80', ...options }));

it('shares fixed sizes and physical configuration through both setup markers', () => {
  expect(new Set(materials.map((m) => m.id)).size).toBe(materials.length);
  expect(tabletopPresets.map((p) => p.id)).toEqual([
    '100x60',
    '120x60',
    '120x80',
    '140x70',
    '140x80',
    '160x80',
    '180x80',
    '180x90',
    '200x80',
    '200x90',
    '220x90',
  ]);
  for (const { id: preset } of tabletopPresets) {
    for (const { id: material } of materials) {
      const desk = record({
        preset,
        material,
        edge: 'bevel',
        radius: 0.65,
        grain: 'depth',
      });
      expect(desk.texture).toBe(material);
      expect(desk.dimensions[1] * 25.4).toBeCloseTo(30);
      for (const marker of ['^', '*'])
        expect(decodeSetup(encodeSetup([desk], marker))).toEqual([desk]);
    }
  }
});

it('falls back for retired materials without accepting malformed configuration', () => {
  const text = encodeSetup([record()]);
  expect(decodeSetup(text.replace('natural-oak', 'retired'))[0].texture).toBe(
    'natural-oak',
  );
  for (const options of [
    { preset: 'missing' },
    { radius: -1 },
    { radius: 16 },
    { edge: 'other' },
    { grain: 'diagonal' },
    { radius: NaN },
    { dimensions: [60, 1, 20] },
  ])
    expect(() => record(options)).toThrow('Invalid setup');
  expect(() => decodeSetup(text.replace(':0:', ':NaN:'))).toThrow(
    'Invalid setup',
  );
  expect(() => decodeSetup(text.replace('customDesk', 'referenceBox'))).toThrow(
    'Invalid setup',
  );
});

it('builds a closed, outward-facing slab with accurate bounds even at the radius limit', () => {
  for (const radius of [0, 0.5, 10])
    for (const edge of ['square', 'bevel']) {
      const geometry = createTabletopGeometry([40, 1.25, 20], {
        radius,
        edge,
        grain: 'width',
      });
      geometry.computeBoundingBox();
      expect(geometry.boundingBox.min.toArray()).toEqual([-20, -0.625, -10]);
      expect(geometry.boundingBox.max.toArray()).toEqual([20, 0.625, 10]);
      const edges = new Map();
      const { position, normal } = geometry.attributes;
      for (let i = 0; i < geometry.index.count; i += 3) {
        const ids = [0, 1, 2].map((j) => geometry.index.getX(i + j));
        const points = ids.map((id) =>
          new THREE.Vector3().fromBufferAttribute(position, id),
        );
        const face = new THREE.Triangle(...points).getNormal(
          new THREE.Vector3(),
        );
        for (const [j, id] of ids.entries()) {
          const n = new THREE.Vector3().fromBufferAttribute(normal, id);
          expect(n.length()).toBeCloseTo(1);
          expect(face.dot(n)).toBeGreaterThan(0.97);
          const key = [points[j], points[(j + 1) % 3]]
            .map((p) => p.toArray().join(','))
            .sort()
            .join('|');
          edges.set(key, (edges.get(key) || 0) + 1);
        }
      }
      expect(new Set(edges.values())).toEqual(new Set([2]));
      geometry.dispose();
    }
});

it('keeps one UV unit per inch and rotates top grain independently of the footprint', () => {
  for (const width of [40, 80])
    for (const grain of ['width', 'depth']) {
      const g = createTabletopGeometry([width, 1, 20], {
        radius: 0,
        edge: 'square',
        grain,
      });
      expect(g.attributes.uv.getX(1)).toBe(grain === 'width' ? width / 2 : 10);
      expect(g.attributes.uv.getY(1)).toBe(grain === 'width' ? -10 : width / 2);
      g.dispose();
    }
});

it('shares finishes, releases each last reference and cancels staged edits safely', async () => {
  const factory = createObjectFactory({ THREE });
  const first = await factory.create(record()),
    second = await factory.create(record());
  const mesh = first.children[0],
    material = mesh.material[0];
  expect(material).toBe(second.children[0].material[0]);
  expect(material.map.colorSpace).toBe(THREE.SRGBColorSpace);
  expect(material.metalness).toBe(0);
  expect(mesh.material[2].map).not.toBe(material.map);
  const texture = vi.spyOn(material.map, 'dispose'),
    finish = vi.spyOn(material, 'dispose');
  const geometry = vi.spyOn(mesh.geometry, 'dispose');
  const state = createObjectStore({
    scene: new THREE.Scene(),
    disposeObject: factory.dispose,
  });
  state.add(first, record());
  const staged = factory.preparePrimitiveResize(
    first,
    [10, 1, 20],
    tabletopOptions({ dimensions: [10, 1, 20], material: 'ash' }),
  );
  staged.cancel();
  expect(mesh.material[0]).toBe(material);
  expect(geometry).not.toHaveBeenCalled();
  state.remove(first);
  expect(geometry).toHaveBeenCalledOnce();
  expect(texture).not.toHaveBeenCalled();
  expect(finish).not.toHaveBeenCalled();
  factory.dispose(second);
  factory.dispose(second);
  expect(texture).toHaveBeenCalledOnce();
  expect(finish).toHaveBeenCalledOnce();
  factory.disposeAll();
});

it('edits in place, keeps support height and reverses finish and thickness through history', async () => {
  const factory = createObjectFactory({ THREE });
  const state = createObjectStore({
    scene: new THREE.Scene(),
    disposeObject: factory.dispose,
  });
  const selection = { pick() {}, unselectPickedObject() {} };
  const actions = createActions({ state, selection, factory });
  const desk = await actions.add(
    'customDesk',
    tabletopOptions({ preset: '160x80' }),
  );
  const mesh = desk.children[0],
    geometry = mesh.geometry;
  const surface = createSurfaceGeometry();
  const original = objectToRecord(desk);
  expect(surface.target(desk).height).toBeCloseTo(30.7);
  expect(() => actions.transforms.setDimensions(desk, { width: 45 })).toThrow();
  actions.configureTabletop(
    desk,
    tabletopOptions({ dimensions: original.dimensions, material: 'birch' }),
  );
  expect(mesh.geometry).toBe(geometry);
  const material = mesh.material;
  actions.transforms.setDimensions(desk, { height: 2, width: 65 });
  expect(mesh.material).toBe(material);
  expect(mesh.geometry).not.toBe(geometry);
  expect(surface.target(desk).height).toBeCloseTo(30.7);
  expect(surface.target(desk).bounds.maxX).toBeCloseTo(32.5);
  const edited = objectToRecord(desk);
  actions.history.undo();
  expect(objectToRecord(desk).dimensions).toEqual(original.dimensions);
  actions.history.undo();
  expect(objectToRecord(desk)).toEqual(original);
  actions.history.redo();
  actions.history.redo();
  expect(objectToRecord(desk)).toEqual(edited);
  expect(await actions.restore([edited])).toBe(false);
  expect(
    await actions.restore([
      { ...edited, tabletop: { ...edited.tabletop, grain: 'depth' } },
    ]),
  ).toBe(true);
  actions.dispose();
  factory.disposeAll();
});

it('preserves classic box finishes through edits and undo, including exact legacy text', async () => {
  const text =
    '[ ^FurniturePrimitiveBoxDeskNoSelect|customDesk|0,30.2,-53,|0,0,0,|50,1,20,|null|^ ]';
  const factory = createObjectFactory({ THREE });
  const state = createObjectStore({
    scene: new THREE.Scene(),
    disposeObject: factory.dispose,
  });
  const selection = { pick() {}, unselectPickedObject() {} };
  const actions = createActions({ state, selection, factory });
  await actions.restore(decodeSetup(text));
  const [desk] = state.objects;
  const original = desk.children[0].material;
  const disposed = vi.spyOn(original, 'dispose');
  actions.configureTabletop(
    desk,
    tabletopOptions({ preset: '120x60', material: 'ash' }),
  );
  expect(encodeSetup([objectToRecord(desk)])).toContain('top1:ash:120x60');
  actions.history.undo();
  expect(desk.children[0].material).toBe(original);
  expect(encodeSetup([objectToRecord(desk)])).toBe(text);
  actions.history.redo();
  actions.remove(desk);
  expect(disposed).not.toHaveBeenCalled();
  actions.history.clear();
  expect(disposed).toHaveBeenCalledOnce();
  actions.dispose();
  factory.disposeAll();
});

it('ignores a stale photo and releases it once even when the finish is requested again', async () => {
  const pending = [];
  class TextureLoader {
    load(path, onLoad) {
      const texture = new THREE.Texture();
      pending.push({ path, texture, onLoad });
      return texture;
    }
  }
  const invalidateScene = vi.fn();
  const factory = createObjectFactory({
    THREE: { ...THREE, TextureLoader },
    invalidateScene,
  });
  const first = await factory.create(record({ material: 'italianOak' }));
  const release = vi.spyOn(pending[0].texture, 'dispose');
  factory.dispose(first);
  const second = await factory.create(record({ material: 'italianOak' }));
  const current = second.children[0].material[0];
  pending[0].onLoad();
  expect(invalidateScene).not.toHaveBeenCalled();
  expect(current.map).toBeNull();
  pending[1].onLoad();
  expect(invalidateScene).toHaveBeenCalledOnce();
  expect(current.map).toBe(pending[1].texture);
  expect(release).toHaveBeenCalledOnce();
  factory.dispose(second);
  factory.disposeAll();
});

it('uses natural oak for missing material IDs in local projects', async () => {
  const factory = createObjectFactory({ THREE });
  const desk = record();
  delete desk.texture;
  const object = await factory.create(desk);
  expect(object.children[0].material[0].name).toBe('natural-oak');
  expect(decodeSetup(encodeSetup([desk]))[0].texture).toBe('natural-oak');
  factory.dispose(object);
  factory.disposeAll();
});

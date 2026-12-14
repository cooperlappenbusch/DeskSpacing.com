import { createSharing } from '../../src/sharing/createSharing.js';
import { objectToRecord } from '../../src/sharing/sceneRecords.js';
import { bindReloadSetup } from '../../src/sharing/reloadSetup.js';
import { decodeSetup, encodeSetup } from '../../src/sharing/legacyCodec.js';
import { createLocalProjects } from '../../src/projects/localProjects.js';
import { readFileSync } from 'node:fs';
import { afterEach, expect, it, vi } from 'vitest';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { siteSourcePath } from '../../scripts/site-layout.js';
import { createObjectFactory } from '../../src/models/objectFactory.js';
import { createActions } from '../../src/state/actions.js';
import { createObjectStore } from '../../src/state/objectStore.js';
import { createSelection } from '../../src/interactions/selection.js';
import {
  articulationOf,
  hitComponent,
  readPose,
} from '../../src/models/articulation.js';
import { assemblies } from '../../src/catalog/articulations.js';

// Read actual scene nodes, matrices and vertex buffers without a browser's
// image decoder. Keep the GLB chunk boundaries intact.
function load(path, resolve, _progress, reject) {
  const bytes = readFileSync(siteSourcePath(path));
  const length = bytes.readUInt32LE(12);
  const json = JSON.parse(bytes.subarray(20, 20 + length));
  json.materials = json.materials.map(() => ({}));
  bytes.fill(32, 20, 20 + length);
  bytes.write(JSON.stringify(json), 20);
  new GLTFLoader().parse(
    bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength),
    '',
    resolve,
    reject,
  );
}

const cleanups = [];
afterEach(() => {
  while (cleanups.length) cleanups.pop()();
});
function planner(loader = { load }) {
  const factory = createObjectFactory({
    THREE,
    modelOptions: { loader, maxIdleBytes: 0 },
  });
  const scene = new THREE.Scene();
  const state = createObjectStore({ scene, disposeObject: factory.dispose });
  const controls = {
    attach(object) {
      this.object = object;
    },
    detach() {
      this.object = null;
    },
  };
  const camera = new THREE.PerspectiveCamera();
  const selection = createSelection({
    THREE,
    transformControls: controls,
    camera,
    getObjects: () => state.objects,
  });
  const invalidateScene = vi.fn();
  const actions = createActions({ state, selection, factory, invalidateScene });
  cleanups.push(() => {
    actions.dispose();
    factory.disposeAll();
  });
  return {
    state,
    controls,
    actions,
    selection,
    camera,
    arm: actions.articulation,
    invalidateScene,
  };
}
const find = (object, name) =>
  object
    .getObjectsByProperty('isObject3D', true)
    .find((n) => n.userData.name === name);
const at = (node, ...position) =>
  node.localToWorld(new THREE.Vector3(...position));
const close = (point, other) =>
  expect(point.distanceTo(other)).toBeLessThan(1e-6);
const lx = 'asusPG32UCWMLXPro';
it.each(Object.keys(assemblies))(
  'round trips both travel limits and restores every authored node of %s after reset',
  async (id) => {
    let source;
    const { actions, arm } = planner({
      load(path, resolve, progress, reject) {
        load(
          path,
          (gltf) => {
            source = gltf.scene.children[0];
            resolve(gltf);
          },
          progress,
          reject,
        );
      },
    });
    const object = await actions.add(id);
    const rig = articulationOf(object);
    expect(rig).toBeDefined();
    const checkOriginal = () => {
      expect(readPose(object)).toBeUndefined();
      object.updateMatrixWorld(true);
      const root = object.children[0].children[0];
      const byName = new Map(
        root
          .getObjectsByProperty('isObject3D', true)
          .map((node) => [node.name, node]),
      );
      const expected = new THREE.Matrix4();
      for (const node of source.children) {
        expected.multiplyMatrices(root.matrixWorld, node.matrix);
        const live = byName.get(node.name);
        expect(live.visible).toEqual(node.visible);
        const deviation = Math.max(
          ...expected.elements.map((n, i) =>
            Math.abs(n - live.matrixWorld.elements[i]),
          ),
        );
        expect(deviation).toBeLessThan(1e-10);
      }
    };
    checkOriginal();
    arm.lock(object, true);
    for (const limit of ['min', 'max']) {
      for (const { def } of rig.joints.values())
        arm.adjust(object, def.id, def[limit]);
      const records = [objectToRecord(object)];
      expect(decodeSetup(encodeSetup(records))).toEqual(records);
    }
    arm.reset(object);
    arm.lock(object, false);
    checkOriginal();
  },
);
it.each([
  ['27', 'Gaming', { tilt: -12 }],
  ['32', 'Gaming', { tilt: -12 }],
  ['27', 'PortraitStraight', { roll: 90 }],
  ['32', 'Lower', { height: -40 }],
])(
  'restores all screen finishes of the %s-inch LX %s at the saved transform',
  async (size, variant, joints) => {
    const { actions, state } = planner();
    const finishes = ['Off', 'On', 'Code'];
    const tokens = finishes.map(
      (finish) =>
        'Monitor|asusPg' +
        size +
        'ucwmLx' +
        variant +
        finish +
        '|4,5,6,|0.1,0.2,0.3,|',
    );
    const records = decodeSetup('[ ' + tokens.join(' ') + ' ]');
    await actions.restore(records);
    const products =
      size === '27'
        ? finishes.map((finish) => 'asusPg27ucwmLxStraight' + finish)
        : [lx, 'asusPg32ucwmLxStraightOn', 'asusPG32UCWMLXProCode'];
    const saved = state.objects.map(objectToRecord);
    expect(saved).toEqual(
      products.map((product) => ({
        type: 'Monitor',
        product,
        position: [4, 5, 6],
        rotation: [0.1, 0.2, 0.3],
        pose: { locked: false, joints, mounts: {} },
      })),
    );
    expect(decodeSetup(encodeSetup(saved))).toEqual(saved);
    for (const object of state.objects) {
      const root = object.children[0].children[0];
      object.updateMatrixWorld(true);
      const image = find(object, 'OLED active image');
      const center = root.worldToLocal(
        new THREE.Box3()
          .setFromObject(image, true)
          .getCenter(new THREE.Vector3()),
      );
      const expectedY = {
        Gaming: size === '27' ? 0.4352 : 0.43549,
        Lower: 0.3747,
        PortraitStraight: 0.4147,
      }[variant];
      expect(center.y).toBeCloseTo(expectedY, 5);
      expect(find(object, 'Rear OSD joystick').parent).toBe(image.parent);
      if (variant === 'PortraitStraight') {
        const right = new THREE.Vector3(1, 0, 0).transformDirection(
          image.matrixWorld,
        );
        close(
          right,
          new THREE.Vector3(0, 1, 0).transformDirection(root.matrixWorld),
        );
      }
    }
  },
);

it('rebases existing gaming adjustments once when opening a local project', async () => {
  const { actions, state } = planner();
  const old = {
    type: 'Monitor',
    product: 'asusPg32ucwmLxGamingCode',
    position: [1, 2, 3],
    rotation: [0, 1, 0],
    pose: {
      locked: true,
      joints: { tilt: 17, roll: 23, swing: -42, height: -5 },
      mounts: {},
    },
  };
  const restore = () =>
    actions.restoreProject([old], {
      files: new Map(),
      generation: state.generation,
    });
  await restore();
  expect(readPose(state.objects[0])).toEqual({
    ...old.pose,
    joints: { ...old.pose.joints, tilt: 5 },
  });
  expect(old.pose.joints.tilt).toBe(17);
  old.pose.joints.tilt = -58;
  await restore();
  expect(readPose(state.objects[0]).joints.tilt).toBe(-70);
  old.pose.joints.tilt = -59;
  expect(restore).toThrow();
  expect(readPose(state.objects[0]).joints.tilt).toBe(-70);
});

it('uses the neutral LX plate frame and full travel after gaming migration', async () => {
  const { actions, arm, state } = planner();
  await actions.restore(
    decodeSetup('[ Monitor|asusPg27ucwmLxGamingOn|0,0,0,|0,0,0,| ]'),
  );
  const [object] = state.objects;
  const plate = find(object, 'Ergotron VESA 100 plate');
  const normal = () => plate.getWorldDirection(new THREE.Vector3());
  arm.lock(object, true);
  expect(normal().y).toBeCloseTo(Math.sin(Math.PI / 15));
  arm.adjust(object, 'tilt', 0);
  close(normal(), new THREE.Vector3(0, 0, 1));
  arm.adjust(object, 'tilt', -70);
  expect(() => arm.adjust(object, 'tilt', -71)).toThrow();
  const initial = normal();
  const pivot = at(plate, 0, 0.4147, 0.0476);
  arm.adjust(object, 'roll', 90);
  close(normal(), initial);
  close(pivot, at(plate, 0, 0.4147, 0.0476));
});

it('keeps the clamp in world space during a desk swap and moves unlocked accessories', async () => {
  const { actions, arm } = planner();
  const locked = await actions.add(lx);
  arm.lock(locked, true);
  arm.adjust(locked, 'swing', 12);
  const loose = await actions.add(lx);
  const before = locked.position.clone();
  await actions.add('customDesk', { dimensions: [55, 1, 25], texture: 'null' });
  close(locked.position, before);
  expect(loose.position.y).toBeCloseTo(before.y - 0.5);
  actions.history.undo();
  close(locked.position, before);
  close(loose.position, before);
  expect(readPose(locked).joints.swing).toBe(12);
});

it('keeps the LX plate seated through local adjustments, base edits, reset and undo', async () => {
  const { actions, controls, arm, invalidateScene } = planner();
  const object = await actions.add(lx);
  const plate = find(object, 'Ergotron VESA 100 plate');
  const shoulder = find(object, 'VESA adapter shoulder');
  const base = find(object, 'LX upper desk clamp plate');
  const contact = () =>
    close(at(plate, 0, 0.4147, 0.0476), at(shoulder, 0, 0.4147, 0.0476));
  contact();
  expect(controls.object).toBe(object);
  expect(() => arm.adjust(object, 'height', 1)).toThrow(/Lock/);
  actions.transforms.setRotationDegrees(object, { y: 57 });
  const start = at(base);
  const screenStart = at(plate, 0, 0.4147, 0.0476);
  arm.lock(object, true);
  expect(controls.object).toBeNull();
  expect(actions.transforms.begin(object)).toBe(false);
  expect(
    actions.transforms.moveWorldPosition(object, new THREE.Vector3()),
  ).toBe(false);
  expect(() => actions.transforms.setPosition(object, { x: 10 })).toThrow();
  expect(() =>
    actions.transforms.setRotationDegrees(object, { y: 0 }),
  ).toThrow();
  expect(() => arm.adjust(object, 'height', 16)).toThrow();
  expect(() => arm.adjust(object, 'tilt', Infinity)).toThrow();
  arm.adjust(object, 'height', -60);
  close(
    at(plate, 0, 0.4147, 0.0476),
    screenStart.clone().add(new THREE.Vector3(0, -60 / 25.4, 0)),
  );
  arm.adjust(object, 'swing', 29);
  arm.adjust(object, 'tilt', -12);
  const before = at(plate, 0, 0.4147, 0.0476);
  arm.adjust(object, 'roll', 90);
  close(before, at(plate, 0, 0.4147, 0.0476));
  contact();
  close(start, at(base));
  expect(hitComponent(object, plate)).toBe('screen');
  expect(invalidateScene).toHaveBeenCalled();
  arm.lock(object, false);
  expect(controls.object).toBe(object);
  actions.transforms.setPosition(object, { x: 12 });
  contact();
  actions.history.undo();
  actions.history.undo();
  expect(controls.object).toBeNull();
  expect(readPose(object).joints.roll).toBe(90);
  arm.reset(object);
  close(screenStart, at(plate, 0, 0.4147, 0.0476));
  actions.history.undo();
  close(before, at(plate, 0, 0.4147, 0.0476));
  actions.history.redo();
  close(screenStart, at(plate, 0, 0.4147, 0.0476));
});

it('lifts both folded HX heads level, adjusts one in its own VESA frame and keeps factory spacers', async () => {
  const { actions, arm, selection } = planner();
  const object = await actions.add('dualASUSPG32UCWMMacOS');
  actions.transforms.setRotationDegrees(object, { y: 38, x: 5 });
  arm.lock(object, true);
  const left = find(object, 'VESA_LEFT'),
    right = find(object, 'VESA_RIGHT');
  const panel = find(object, 'LEFT_VESA_CENTER'),
    base = find(object, 'HX / Desk base plate');
  const start = [left, right, base].map((n) => at(n));
  expect(hitComponent(object, base)).toBe('arm');
  const normal = left.getWorldDirection(new THREE.Vector3());
  arm.adjust(object, 'lift', 18);
  const delta = at(left).sub(start[0]);
  expect(delta.y).toBeGreaterThan(2);
  close(delta, at(right).sub(start[1]));
  close(normal, left.getWorldDirection(new THREE.Vector3()));
  close(start[2], at(base));
  arm.adjust(object, 'elbow', -40);
  arm.adjust(object, 'shoulder', 15);
  arm.adjust(object, 'bow', 25);
  expect(() => arm.adjust(object, 'bow', -6)).toThrow();
  close(start[2], at(base));
  const fixed = at(right);
  selection.pick(object, 'left');
  arm.adjust(object, 'leftWing', 14);
  arm.adjust(object, 'leftSlide', 20);
  arm.adjust(object, 'leftTilt', -30);
  const hinge = at(left);
  arm.adjust(object, 'leftRoll', -90);
  close(hinge, at(left));
  close(fixed, at(right));
  close(at(panel), at(left, 0, 0, 0.002));
  expect(() => arm.adjust(object, 'leftHeight', 20)).toThrow();
  expect(
    hitComponent(
      object,
      find(object, 'RIGHT ASUS / Display chassis / Frame graphite'),
    ),
  ).toBe('right');
  expect(find(object, 'LEFT / DP cable').visible).toBe(false);
  arm.reset(object, 'left');
  expect(readPose(object).joints).toEqual({
    lift: 18,
    elbow: -40,
    shoulder: 15,
    bow: 25,
  });
  arm.reset(object);
  expect(find(object, 'LEFT / DP cable').visible).toBe(true);
  close(start[0], at(left));
});

it.each([
  'dualLG27GM950BBlack',
  'dualLG27GM950BCode',
  'dualLG27GM950BFolded',
  'dualLG27GM950BFoldedIDEAgent',
  'dualLG32U990ASHXMacOS',
  'dualProDisplayXDRFolded',
  'dualProDisplayXDRFoldedIDEAgent',
  'dualProDisplayXDRMacOSWorkspace',
])(
  'keeps both panels on the HX through a lift and independent motion on %s',
  async (id) => {
    const { actions, arm } = planner();
    const object = await actions.add(id);
    const left = find(object, 'VESA_LEFT');
    const right = find(object, 'VESA_RIGHT');
    const base = find(object, 'HX / Desk base plate');
    actions.transforms.setRotationDegrees(object, { y: 35 });
    arm.lock(object, true);
    const start = [left, right, base].map((n) => at(n));
    arm.adjust(object, 'lift', 20);
    const delta = at(left).sub(start[0]);
    expect(delta.y).toBeGreaterThan(3);
    close(delta, at(right).sub(start[1]));
    close(start[2], at(base));
    const stationary = at(right);
    arm.adjust(object, 'leftWing', 8);
    arm.adjust(object, 'leftSlide', 32);
    arm.adjust(object, 'leftTilt', -15);
    arm.adjust(object, 'leftRoll', 90);
    close(at(right), stationary);
    arm.adjust(object, 'rightRoll', -90);
    for (const [side, mount] of [
      ['left', left],
      ['right', right],
    ]) {
      const panel = find(object, side.toUpperCase() + '_VESA_CENTER');
      const spacer = id === 'dualLG32U990ASHXMacOS' ? 0.002 : 0;
      close(at(panel), at(mount, 0, 0, spacer));
      close(at(panel, 0.05, 0.05, 0), at(mount, 0.05, 0.05, spacer));
      expect(hitComponent(object, panel)).toBe(side);
    }
  },
);

it('slides along the angled rail and tilts around the horizontal pin of a portrait HX head', async () => {
  const { actions, arm } = planner();
  const object = await actions.add('asusPG32UCWMLG27GM950BPortrait');
  const mount = find(object, 'VESA_RIGHT');
  const panel = find(object, 'LG_PORTRAIT_VESA_CENTER');
  const other = find(object, 'ASUS_MAIN_VESA_CENTER');
  const fixed = at(other);
  const initial = at(mount);
  arm.lock(object, true);
  arm.adjust(object, 'rightSlide', 100);
  const rail = find(object, 'HX / Bow rail 1');
  const direction = at(rail, 1, 0, 0.03307).sub(at(rail)).normalize();
  close(at(mount).sub(initial), direction.multiplyScalar(100 / 25.4));
  expect(() => arm.adjust(object, 'rightWing', 31)).toThrow();
  arm.adjust(object, 'rightWing', 12);
  const pivot = at(mount, 0, 0, -0.0385);
  arm.adjust(object, 'rightTilt', -30);
  close(pivot, at(mount, 0, 0, -0.0385));
  expect(panel.getWorldDirection(new THREE.Vector3()).y).toBeCloseTo(0.5);
  arm.adjust(object, 'rightRoll', 90);
  expect(at(panel, 1, 0, 0).sub(at(panel)).y).toBeCloseTo(0);
  close(at(panel, 0.05, 0.05, 0), at(mount, 0.05, 0.05, 0));
  close(at(other), fixed);
});

it('slides the triple crossbar on both posts and keeps all three VESA interfaces aligned', async () => {
  const { actions, arm } = planner();
  const object = await actions.add('hftekTripleMP230CN');
  actions.transforms.setPosition(object, { z: -22 });
  actions.transforms.setRotationDegrees(object, { y: -27 });
  arm.lock(object, true);
  const sides = ['left', 'center', 'right'];
  const mounts = sides.map((side) =>
    find(object, 'VESA_' + side.toUpperCase()),
  );
  const initial = mounts.map((m) => at(m));
  const post = find(object, 'MP230C-N / Left support pole');
  const origin = at(post);
  arm.adjust(object, 'bar', -50);
  const shared = mounts.map((m) => at(m));
  for (const [i, v] of initial.entries())
    close(shared[i], v.clone().add(new THREE.Vector3(0, -50 / 25.4, 0)));
  close(at(post), origin);
  arm.adjust(object, 'leftWing', 10);
  arm.adjust(object, 'leftSlide', 90);
  arm.adjust(object, 'leftHeight', -10);
  arm.adjust(object, 'leftPan', 15);
  arm.adjust(object, 'leftTilt', -13);
  arm.adjust(object, 'leftRoll', 90);
  expect(at(mounts[0]).distanceTo(shared[0])).toBeGreaterThan(1);
  close(at(mounts[1]), shared[1]);
  close(at(mounts[2]), shared[2]);
  expect(() => arm.adjust(object, 'centerSlide', 30)).toThrow();
  arm.adjust(object, 'centerTilt', -12);
  arm.adjust(object, 'rightPan', -8);
  for (const [i, side] of sides.entries()) {
    const seat = find(object, side.toUpperCase() + ' / VESA_CENTER');
    close(at(seat), at(mounts[i]));
    close(at(seat, 0.05, 0.05, 0), at(mounts[i], 0.05, 0.05, 0));
    expect(hitComponent(object, seat)).toBe(side);
  }
  arm.reset(object);
  mounts.forEach((m, i) => close(at(m), initial[i]));
});

it.each([
  'hftekTriple10Deg',
  'hftekTriple20Deg',
  'hftekTripleMP230CN',
  'hftekTieFighter15Deg',
  'hftekTieFighter25Deg',
  'hftekTieFighterBottomAligned',
  'hftekTieFighterScreensOff',
  'hftekDual32And27Portrait',
])('picks, poses, duplicates and reloads the real heads of %s', async (id) => {
  const { actions, state, selection, camera, arm, controls } = planner();
  const object = await actions.add(id);
  const dual = id === 'hftekDual32And27Portrait';
  const workstation = dual || id.startsWith('hftekTieFighter');
  const single = !workstation && id !== 'hftekTripleMP230CN';
  const post = find(
    object,
    workstation
      ? 'Pole L and C clamp'
      : single
        ? 'Mount / vertical support pole'
        : 'MP230C-N / Left support pole',
  );
  const sides = dual ? ['center', 'right'] : ['left', 'center', 'right'];
  const label = { left: 'L', right: 'R', center: 'centre' };
  const display = (root, side) =>
    find(
      root,
      workstation
        ? side === 'center'
          ? 'Centre | XG32UCWMG'
          : 'Portrait ' + label[side] + ' | XG27AQWMG'
        : side.toUpperCase() + ' / VESA_CENTER',
    );
  actions.transforms.setPosition(object, { x: 7, z: -26 });
  actions.transforms.setRotationDegrees(object, { y: 31 });
  expect(controls.object).toBe(object);
  arm.lock(object, true);
  expect(controls.object).toBeNull();
  const fixed = at(post);
  const points = () =>
    sides.map((side) => at(display(object, side), 0.05, 0.05, 0));
  const original = points();
  arm.adjust(object, 'bar', -30);
  points().forEach((p, i) =>
    close(p, original[i].clone().add(new THREE.Vector3(0, -30 / 25.4, 0))),
  );
  if (workstation) {
    expect(find(object, 'Cable management').visible).toBe(false);
    close(
      at(find(object, 'Dock system')),
      at(find(object, 'Crossbar'), 0, 0, -0.048),
    );
  }
  for (const side of sides) {
    const screen = display(object, side);
    camera.position.copy(at(screen, 0, 0, 0.5));
    camera.lookAt(at(screen));
    selection.mouseSelect({ x: 0, y: 0 });
    expect(selection.pickedComponent).toBe(side);
    const before = points();
    if (side !== 'center') {
      const y = at(screen).y;
      arm.adjust(object, side + 'Wing', 7);
      expect(at(screen).y).toBeCloseTo(y, 7);
    }
    if (workstation || side !== 'center') {
      const p = at(screen);
      arm.adjust(object, side + 'Slide', 20);
      expect(at(screen).distanceTo(p)).toBeCloseTo(20 / 25.4, 7);
      expect(at(screen).y).toBeCloseTo(p.y, 7);
    } else expect(() => arm.adjust(object, 'centerSlide', 10)).toThrow();
    if (!single) arm.adjust(object, side + 'Height', 5);
    expect(() => arm.adjust(object, side + 'Tilt', 16)).toThrow();
    arm.adjust(object, side + 'Pan', -8);
    arm.adjust(object, side + 'Tilt', 12);
    const origin = at(screen);
    arm.adjust(object, side + 'Roll', 90);
    close(at(screen), origin);
    points().forEach((p, i) => {
      if (sides[i] !== side) close(p, before[i]);
      else expect(p.distanceTo(before[i])).toBeGreaterThan(1);
    });
    if (workstation) {
      // Shoot through a VESA hole from the display face. A detached plate
      // or a rotation about the wrong frame changes the hit depth.
      const plate = find(object, 'VESA 100 | ' + label[side]);
      const ray = new THREE.Raycaster(
        at(screen, 0.05, 0.05, 0),
        screen.getWorldDirection(new THREE.Vector3()).negate(),
      );
      plate.updateWorldMatrix(true, true);
      const hit = ray.intersectObject(plate)[0];
      expect(hit.distance * 25.4).toBeCloseTo(
        side === 'center' ? 70.75 : 63.4,
        3,
      );
      expect(hitComponent(object, hit.object)).toBe(side);
    } else {
      const core = find(object, 'Mount / ' + side.toUpperCase() + ' VESA core');
      close(at(screen, 0.05, 0.05, 0), at(core, 0.05, 0.05, 0.003));
    }
    close(at(post), fixed);
  }
  const posed = points();
  const saved = objectToRecord(object);
  const copy = await arm.duplicate(object);
  expect(readPose(copy)).toEqual(saved.pose);
  arm.reset(copy);
  expect(readPose(object)).toEqual(saved.pose);
  if (workstation) expect(find(copy, 'Cable management').visible).toBe(true);
  await actions.restore(decodeSetup(encodeSetup([saved])));
  const [restored] = state.objects;
  expect(readPose(restored)).toEqual(saved.pose);
  sides.forEach((side, i) =>
    close(at(display(restored, side), 0.05, 0.05, 0), posed[i]),
  );
  selection.pick(restored);
  arm.lock(restored, false);
  expect(controls.object).toBe(restored);
});

it('moves the laptop with its wing and keeps the 15° screen finishes in sync', async () => {
  const { actions, arm } = planner();
  const on = await actions.add('hftekTieFighter15Deg');
  const off = await actions.add('hftekTieFighterScreensOff');
  for (const object of [on, off]) {
    arm.lock(object, true);
    const laptop = find(object, 'Left cassette');
    const before = at(laptop);
    arm.adjust(object, 'leftWing', 30);
    expect(() => arm.adjust(object, 'leftWing', 31)).toThrow();
    const swung = at(laptop);
    expect(swung.distanceTo(before)).toBeGreaterThan(1);
    arm.adjust(object, 'leftSlide', 81);
    expect(() => arm.adjust(object, 'leftSlide', 82)).toThrow();
    arm.adjust(object, 'leftHeight', -10);
    arm.adjust(object, 'leftPan', 15);
    arm.adjust(object, 'leftTilt', -15);
    arm.adjust(object, 'leftRoll', -90);
    close(at(laptop), swung);
  }
  for (const name of [
    'Left cassette',
    'Carriage | L',
    'Pin | L',
    'VESA 100 | L',
    'OLED left',
  ]) {
    close(
      at(find(on, name), 0.05, 0.05, 0),
      at(find(off, name), 0.05, 0.05, 0),
    );
  }
});

const hx = 'ergotronHXDualCrossbar';
const asus = 'asusPG32UCWMPanel';
const lg = 'lg27GM950BBPanel';
it('respects HX lift stops and carries an adjusted assembly through unlocked spacing and snapping', async () => {
  const { actions, arm } = planner();
  const box = await actions.add('referenceBox', { dimensions: [3, 3, 3] });
  const object = await actions.add(hx);
  const marker = find(object, 'VESA_RIGHT');
  const spacing = { axis: 'x', direction: 1, clearance: 2, unit: 'in' };
  const start = object.position.clone();
  arm.lock(object, true);
  for (const [angle, height] of [
    [-30, 231],
    [26, 523],
  ]) {
    arm.adjust(object, 'lift', angle);
    const y = (at(marker).y - start.y) * 25.4;
    expect(Math.abs(y - height)).toBeLessThan(6);
    expect(y).toBeGreaterThanOrEqual(231);
    expect(y).toBeLessThanOrEqual(523);
  }
  expect(() => arm.adjust(object, 'lift', 27)).toThrow();
  expect(() => actions.spacing.place(object, box, spacing)).toThrow(
    /cannot move/,
  );
  close(start, object.position);
  arm.lock(object, false);
  const offset = at(marker).sub(object.position);
  actions.spacing.place(object, box, spacing);
  expect(actions.spacing.measure(object, box, spacing).clearance).toBeCloseTo(
    2,
  );
  close(at(marker), object.position.clone().add(offset));
  expect(actions.transforms.begin(object)).toBe(true);
  expect(actions.transforms.moveWorldPosition(object, start)).toBe(true);
  actions.transforms.commit();
  close(at(marker), start.add(offset));
  expect(readPose(object).joints.lift).toBe(26);
});

it('mounts a scene panel and a catalog panel, retaining connector alignment on replacement, undo and duplication', async () => {
  const { actions, arm, state } = planner();
  const panel = await actions.add(asus);
  const object = await actions.add(hx);
  actions.transforms.setRotationDegrees(object, { y: 45 });
  arm.lock(object, true);
  arm.adjust(object, 'rightRoll', 90);
  arm.adjust(object, 'leftTilt', -30);
  arm.adjust(object, 'lift', 10);
  const rig = articulationOf(object);
  const check = (slot, product) => {
    const { node, panel } = rig.mounts.get(slot);
    expect(panel.product).toBe(product);
    const center = find(panel.object, 'VESA_CENTER');
    for (const point of [
      [0, 0, 0],
      [0.05, 0.05, 0],
      [0, 0, 0.02],
    ])
      close(at(center, ...point), at(node, ...point));
  };
  await arm.mount(object, 'left', panel);
  expect(state.objects).toEqual([object]);
  check('left', asus);
  actions.history.undo();
  expect(state.objects).toEqual([panel, object]);
  expect(rig.mounts.get('left').panel).toBeNull();
  actions.history.redo();
  check('left', asus);
  await arm.mount(object, 'right', lg);
  arm.adjust(object, 'rightWing', 10);
  arm.adjust(object, 'rightSlide', -110);
  check('right', lg);
  arm.adjust(object, 'rightSlide', 42);
  check('right', lg);
  await arm.mount(object, 'left', 'lg32U990ASPanel');
  check('left', 'lg32U990ASPanel');
  check('right', lg);
  actions.history.undo();
  check('left', asus);
  await expect(arm.mount(object, 'left', 'defaultMouse')).rejects.toThrow(
    /compatible/,
  );
  check('left', asus);
  await arm.mount(object, 'left', 'asusPG32UCWMPanelCode');
  check('left', 'asusPG32UCWMPanelCode');
  const copy = await arm.duplicate(object);
  expect(readPose(copy)).toEqual(readPose(object));
  expect(articulationOf(copy).mounts.get('left').panel.object).not.toBe(
    rig.mounts.get('left').panel.object,
  );
  arm.adjust(copy, 'rightRoll', 0);
  await arm.mount(copy, 'left', null);
  expect(readPose(copy).mounts).toEqual({ right: lg });
  expect(readPose(object).joints.rightRoll).toBe(90);
  check('left', 'asusPG32UCWMPanelCode');
  await arm.mount(object, 'left', null);
  expect(rig.mounts.get('left').panel).toBeNull();
  actions.history.undo();
  check('left', 'asusPG32UCWMPanelCode');
  expect(readPose(object).joints.leftTilt).toBe(-30);
});

it('discards late panel loads, preserves working mounts on failure and releases resources once', async () => {
  let finish;
  const { actions, arm } = planner({
    load(path, resolve, progress, reject) {
      if (path.includes('lg_27'))
        finish = () => load(path, resolve, progress, reject);
      else if (path.includes('lg_32')) reject(new Error('missing'));
      else load(path, resolve, progress, reject);
    },
  });
  const object = await actions.add(hx);
  arm.lock(object, true);
  await arm.mount(object, 'left', asus);
  const { object: screen } = articulationOf(object).mounts.get('left').panel;
  const mesh = find(screen, 'Display chassis / Frame graphite');
  const material = vi.spyOn(mesh.material, 'dispose');
  const geometry = vi.spyOn(mesh.geometry, 'dispose');
  const stale = arm.mount(object, 'left', lg);
  await expect(arm.mount(object, 'left', 'lg32U990ASPanel')).rejects.toThrow();
  finish();
  expect(await stale).toBe(false);
  expect(readPose(object).mounts.left).toBe(asus);
  const late = arm.mount(object, 'right', lg);
  actions.reset();
  finish();
  expect(await late).toBe(false);
  expect(geometry).not.toHaveBeenCalled();
  actions.history.clear();
  expect(material).toHaveBeenCalledOnce();
  expect(geometry).toHaveBeenCalledOnce();
});

it('picks the nearest panel from a real mesh hit and coalesces one slider drag', async () => {
  const { actions, arm, selection, camera, controls } = planner();
  const object = await actions.add('dualASUSPG32UCWMOff');
  const target = at(find(object, 'VESA_RIGHT'));
  camera.position.copy(target).add(new THREE.Vector3(0, 0, 50));
  camera.lookAt(target);
  camera.updateProjectionMatrix();
  selection.mouseSelect({ x: 0, y: 0 });
  expect(selection.pickedComponent).toBeNull();
  arm.lock(object, true);
  selection.mouseSelect({ x: 0, y: 0 });
  expect(selection.pickedComponent).toBe('right');
  expect(controls.object).toBeNull();
  const drag = {};
  for (const angle of [1, 2, 20, 45, 90])
    arm.adjust(object, 'rightRoll', angle, drag);
  expect(readPose(object).joints.rightRoll).toBe(90);
  actions.history.undo();
  expect(readPose(object).joints).toEqual({});
  actions.history.redo();
  expect(readPose(object).joints.rightRoll).toBe(90);
  arm.lock(object, false);
  selection.mouseSelect({ x: 0, y: 0 });
  expect(controls.object).toBe(object);
  expect(selection.pickedComponent).toBeNull();
});

it('round trips a locked assembly through projects, sharing and a same-tab reload', async () => {
  const { actions, state, arm, controls } = planner();
  const location = { href: 'https://example.test/branch/mainApp.html' };
  const sharing = createSharing({
    state,
    actions,
    getLocation: () => location.href,
  });
  const object = await actions.add(hx);
  const old = sharing.snapshot();
  expect(encodeSetup(old)).not.toContain('arm1:');
  arm.lock(object, true);
  arm.adjust(object, 'leftTilt', -10.25);
  arm.adjust(object, 'lift', 21);
  await arm.mount(object, 'left', lg);
  const records = sharing.snapshot();
  const url = new URL(sharing.createLink());
  expect(url.pathname).toBe('/branch/mainApp.html');
  const setup = url.searchParams.get('customSetup');
  expect(decodeSetup(setup)).toEqual(records);
  const memory = new Map();
  const projects = createLocalProjects({
    state,
    actions,
    modelImports: { getMissingAssets: () => [] },
    storage: {
      write: (name, data) => memory.set(name, globalThis.structuredClone(data)),
      read: async (name) => memory.get(name),
    },
  });
  cleanups.push(projects.dispose);
  await projects.save('desk');
  arm.reset(object);
  expect(await sharing.restore(setup)).toBe(true);
  expect(sharing.snapshot()).toEqual(records);
  expect(controls.object).toBeNull();
  expect(await actions.restore(old)).toBe(true);
  expect(sharing.snapshot()).toEqual(old);
  await projects.open('desk');
  expect(sharing.snapshot()).toEqual(records);
  const host = new globalThis.EventTarget();
  host.location = location;
  host.performance = { getEntriesByType: () => [{ type: 'reload' }] };
  const data = new Map();
  host.sessionStorage = {
    getItem: (k) => data.get(k),
    setItem: (k, v) => data.set(k, v),
    removeItem: (k) => data.delete(k),
  };
  const reload = bindReloadSetup({
    host,
    state,
    sharing,
    onError: (e) => {
      throw e;
    },
  });
  reload.markReady();
  host.dispatchEvent(new globalThis.Event('pagehide'));
  actions.reset();
  await reload.load();
  expect(sharing.snapshot()).toEqual(records);
  expect(data.size).toBe(0);
  reload.dispose();
});

it('keeps deletion of the last arm across reloads and honors a fresh visit to the same link', async () => {
  const { actions, state, arm } = planner();
  const host = new globalThis.EventTarget();
  host.location = { href: 'https://example.test/desk/mainApp.html' };
  const sharing = createSharing({
    state,
    actions,
    getLocation: () => host.location.href,
  });
  const object = await actions.add(hx);
  arm.lock(object, true);
  host.location.href = sharing.createLink();
  const data = new Map();
  host.sessionStorage = {
    getItem: (key) => data.get(key),
    setItem: (key, value) => data.set(key, value),
    removeItem: (key) => data.delete(key),
  };
  const open = async (type) => {
    host.performance = { getEntriesByType: () => [{ type }] };
    const reload = bindReloadSetup({
      host,
      state,
      sharing,
      onError: (error) => {
        throw error;
      },
    });
    await reload.load();
    reload.markReady();
    return () => {
      host.dispatchEvent(new globalThis.Event('pagehide'));
      reload.dispose();
    };
  };
  const leave = await open('navigate');
  actions.remove(object);
  leave();
  for (let i = 0; i < 2; i++) {
    const leave = await open('reload');
    expect(state.objects).toHaveLength(0);
    leave();
  }
  const close = await open('navigate');
  expect(sharing.snapshot()).toMatchObject([
    { product: hx, pose: { locked: true } },
  ]);
  close();
});

it('rejects invalid joints, locks, mounts and versions before changing the scene', async () => {
  const { actions, state, arm } = planner();
  const object = await actions.add(hx);
  arm.lock(object, true);
  const sharing = createSharing({ state, actions });
  const text = encodeSetup(sharing.snapshot());
  expect(() => decodeSetup(text.replace('arm1:', 'arm2:'))).toThrow();
  for (const patch of [
    { locked: 1 },
    { joints: { lift: 90 } },
    { joints: { leftHeight: 0 } },
    { mounts: { left: hx } },
    { mounts: { center: lg } },
    { mounts: { left: 'constructor' } },
    { mounts: [] },
    { extra: true },
  ]) {
    const [record] = sharing.snapshot();
    Object.assign(record.pose, patch);
    await expect(actions.restore([record])).rejects.toThrow('Invalid setup');
    expect(state.objects[0]).toBe(object);
  }
  expect(encodeSetup(sharing.snapshot())).toBe(text);
});

it('releases staged attachments on failed restore without disturbing the live arm', async () => {
  let staged;
  const { actions, arm, state } = planner({
    load(path, resolve, progress, reject) {
      if (path.includes('lg_32')) return reject(new Error('missing'));
      load(
        path,
        (gltf) => {
          if (path.includes('lg_27'))
            staged = vi.spyOn(
              gltf.scene.children[0].children[0].geometry,
              'dispose',
            );
          resolve(gltf);
        },
        progress,
        reject,
      );
    },
  });
  const object = await actions.add(hx);
  arm.lock(object, true);
  const sharing = createSharing({ state, actions });
  const records = sharing.snapshot();
  records[0].pose.mounts = { left: lg, right: 'lg32U990ASPanel' };
  await expect(actions.restore(records)).rejects.toThrow();
  expect(staged).toHaveBeenCalledOnce();
  expect(state.objects[0]).toBe(object);
  expect(readPose(object).mounts).toEqual({});
});

it('leaves unreviewed and mismatched GLBs static and declines to restore incompatible poses', async () => {
  const { actions, arm, controls } = planner({
    load(_path, resolve) {
      const scene = new THREE.Scene();
      scene.add(new THREE.Mesh());
      resolve({ scene });
    },
  });
  const flat = await actions.add('small16x9Monitor28');
  expect(articulationOf(flat)).toBeUndefined();
  const changed = await actions.add(lx);
  expect(controls.object).toBe(changed);
  expect(() => arm.lock(changed, true)).toThrow();
  await expect(
    actions.restore([
      {
        type: 'Monitor',
        product: lx,
        position: [0, 0, 0],
        rotation: [0, 0, 0],
        pose: { locked: true, joints: { tilt: -5 }, mounts: {} },
      },
    ]),
  ).rejects.toThrow('match this asset');
  expect(controls.object).toBe(changed);
});

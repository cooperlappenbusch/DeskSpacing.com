import { Group, Vector3 } from 'three';
import { assemblies } from '../catalog/articulations.js';
import { degreesToRadians, radiansToDegrees } from '../measurements/units.js';

const rigs = new WeakMap();
const components = new WeakMap();
export const articulationOf = (object) => rigs.get(object);
export const baseLocked = (object) => Boolean(rigs.get(object)?.locked);

export function hitComponent(root, hit) {
  if (!baseLocked(root)) return null;
  for (let node = hit; node && node !== root; node = node.parent)
    if (components.has(node)) return components.get(node);
  return null;
}

// Conjugate each motion by its pivot. The output frame at rest is identity,
// so even scaled, rotated or offset nodes retain their authored local matrix.
function pivotFrame(parent, point) {
  const motion = new Group();
  const output = new Group();
  motion.position.copy(point);
  output.position.copy(point).negate();
  parent.add(motion);
  motion.add(output);
  return { motion, output };
}

function createJoint(def, parent, nodes) {
  const frame = nodes[def.frame];
  frame?.updateMatrix();
  const point = (coords) => {
    const v = new Vector3(...coords);
    return frame ? v.applyMatrix4(frame.matrix) : v;
  };
  const axis = new Vector3(...def.axis).normalize();
  if (frame) axis.transformDirection(frame.matrix);
  const sliding = def.type === 'prismatic';
  const { motion, output } = pivotFrame(
    parent,
    sliding ? new Vector3() : point(def.pivot),
  );
  components.set(motion, def.component);
  for (const index of def.members) output.add(nodes[index]);
  const stage = def.intermediate && new Group();
  if (stage) {
    parent.add(stage);
    components.set(stage, def.component);
    for (const index of def.intermediate) stage.add(nodes[index]);
  }
  const level = def.levelAt && pivotFrame(output, point(def.levelAt));
  // These members follow the endpoint and stay level.
  for (const index of def.levelMembers ?? []) level.output.add(nodes[index]);
  return {
    def,
    output: level?.output ?? output,
    getAnchor(point) {
      return def.anchor
        ? this.output.localToWorld(point.fromArray(def.anchor))
        : motion.getWorldPosition(point);
    },
    read() {
      // Derive the adjustment from Three, including after history travel.
      const q = motion.quaternion;
      const value = sliding
        ? def.initial + motion.position.dot(axis) * 1000
        : radiansToDegrees(2 * Math.atan2(axis.dot(q), q.w));
      return Number(value.toFixed(6)) || 0;
    },
    set(value) {
      if (!Number.isFinite(value) || value < def.min || value > def.max)
        throw new Error(
          `${def.label} must be between ${def.min} and ${def.max}.`,
        );
      if (sliding) {
        motion.position.copy(axis).multiplyScalar((value - def.initial) / 1000);
        stage?.position.copy(motion.position).multiplyScalar(0.5);
      } else {
        motion.quaternion.setFromAxisAngle(axis, degreesToRadians(value));
        // A parallel lift linkage keeps downstream mounts level.
        if (level) level.motion.quaternion.copy(motion.quaternion).invert();
      }
    },
  };
}

// Resolve the full authored chain before inserting any motion groups.
function resolvePivots(root, joints) {
  const pivots = new Map();
  for (const { id, parent, node } of joints) {
    const container = parent ? pivots.get(parent) : root;
    const matches = container?.children.filter(
      (child) => child.userData.name === node,
    );
    if (matches?.length !== 1) return null;
    pivots.set(id, matches[0]);
  }
  return pivots;
}

function createAuthoredJoint(def, pivot) {
  // Use the existing motion frame in the pivot's parent coordinates. The
  // authored node keeps its local transform and all downstream children.
  return createJoint(
    {
      ...def,
      frame: 0,
      pivot: [0, 0, 0],
      anchor: pivot.position.toArray(),
      members: [0],
    },
    pivot.parent,
    [pivot],
  );
}

export function buildArticulation(object, product, pose) {
  const definition = assemblies[product];
  if (!definition) return;
  const root = object.children[0]?.children[0];
  const children = root?.children ?? [];
  const ordered = definition.slotOrder?.map((slot) => children[slot - 1]);
  // Snapshot before reparenting. Never reorder the cached GLB.
  const nodes = [root, ...(ordered ?? children)];
  const pivots = definition.authoredPivots
    ? resolvePivots(root, definition.joints)
    : undefined;
  if (
    pivots === null ||
    children.length !== definition.count ||
    Object.entries(definition.landmarks).some(
      ([i, name]) => nodes[i]?.userData.name !== name,
    )
  ) {
    if (pose) throw new Error('The saved adjustments do not match this asset.');
    return;
  }
  if (definition.fixedComponent)
    components.set(root, definition.fixedComponent);
  const joints = new Map();
  for (const def of definition.joints) {
    const parent = def.parent ? joints.get(def.parent).output : root;
    const joint = pivots
      ? createAuthoredJoint(def, pivots.get(def.id))
      : createJoint(def, parent, nodes);
    joints.set(def.id, joint);
  }
  const mounts = new Map(
    Object.entries(definition.mounts ?? {}).map(([id, index]) => [
      id,
      { node: nodes[index], panel: null },
    ]),
  );
  const rig = {
    definition,
    joints,
    mounts,
    locked: false,
    // These are independently owned scene roots, never cached model children.
    deck: definition.frame ? [] : undefined,
    restOnly: definition.restOnly?.map((i) => nodes[i]),
  };
  rigs.set(object, rig);
  applyPose(rig, pose);
  return rig;
}

export function applyPose(rig, pose) {
  rig.locked = pose?.locked ?? false;
  for (const [id, joint] of rig.joints)
    joint.set(pose?.joints[id] ?? joint.def.initial);
  updateCables(rig);
}

// Baked cable runs span moving and fixed parts. Show only in the rest pose.
export function updateCables(rig) {
  if (!rig.restOnly) return;
  const atRest = [...rig.joints.values()].every(
    (j) => j.read() === j.def.initial,
  );
  for (const node of rig.restOnly) node.visible = atRest;
}

export function readPose(object) {
  const rig = rigs.get(object);
  if (!rig) return;
  const joints = {};
  for (const [id, joint] of rig.joints) {
    const value = joint.read();
    if (value !== joint.def.initial) joints[id] = value;
  }
  const mounts = {};
  for (const [id, mount] of rig.mounts)
    if (mount.panel) mounts[id] = mount.panel.product;
  if (rig.locked || Object.keys(joints).length || Object.keys(mounts).length)
    return { locked: rig.locked, joints, mounts };
}

export function samePose(a, b) {
  if (a === b) return true;
  return Boolean(
    a &&
    b &&
    a.locked === b.locked &&
    (a.deck ?? []).length === (b.deck ?? []).length &&
    (a.deck ?? []).every((index, i) => index === b.deck[i]) &&
    ['joints', 'mounts'].every(
      (key) =>
        Object.keys(a[key]).length === Object.keys(b[key]).length &&
        Object.entries(a[key]).every(([id, value]) => value === b[key][id]),
    ),
  );
}

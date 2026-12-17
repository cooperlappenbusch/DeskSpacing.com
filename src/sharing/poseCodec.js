import { isAccessory, isTabletop } from '../catalog/deskFrames.js';
import { degreesToRadians, radiansToDegrees } from '../measurements/units.js';
import { assemblies, compatiblePanel } from '../catalog/articulations.js';

function invalid() {
  throw new Error('Invalid setup: articulation');
}

function dictionary(value) {
  return (
    value &&
    typeof value === 'object' &&
    !Array.isArray(value) &&
    Object.getPrototypeOf(value) === Object.prototype
  );
}

export function validatePose(product, pose) {
  if (
    typeof product !== 'string' ||
    !Object.hasOwn(assemblies, product) ||
    !dictionary(pose) ||
    Object.keys(pose).length !== (Object.hasOwn(pose, 'deck') ? 4 : 3) ||
    (Object.hasOwn(pose, 'deck') &&
      (!assemblies[product].frame ||
        !Array.isArray(pose.deck) ||
        !pose.deck.length)) ||
    typeof pose.locked !== 'boolean' ||
    !dictionary(pose.joints) ||
    !dictionary(pose.mounts)
  )
    invalid();
  const definition = assemblies[product];
  for (const [id, value] of Object.entries(pose.joints)) {
    const joint = definition.joints.find((item) => item.id === id);
    if (
      !joint ||
      !Number.isFinite(value) ||
      value < joint.min ||
      value > joint.max
    )
      invalid();
  }
  for (const [slot, panel] of Object.entries(pose.mounts))
    if (!compatiblePanel(definition, slot, panel)) invalid();
}

// A top belongs to one frame. Reject dangling references and cycles before
// loading, including links from catalog frames to imported project assets.
export function validateDecks(records) {
  const used = new Set();
  for (const record of records) {
    const ids = record.pose?.deck;
    if (!ids) continue;
    for (const [i, index] of ids.entries()) {
      const item = records[index];
      if (
        !Number.isInteger(index) ||
        !item ||
        used.has(index) ||
        !(i === 0 ? isTabletop(item.product) : isAccessory(item.product))
      )
        invalid();
      used.add(index);
    }
  }
}

// Optional fifth model field. The allowlisted keys and products contain no
// whitespace or wire delimiters. Unadjusted objects keep their old encoding.
export function encodePose(pose) {
  return pose ? 'arm1:' + JSON.stringify(pose) + '|' : '';
}

export function decodePose(field) {
  if (!field.startsWith('arm1:')) invalid();
  try {
    return JSON.parse(field.slice(5));
  } catch {
    invalid();
  }
}

// The retired LX exports share the neutral model's clamp origin and scale.
// Gaming alone accepted adjustments, relative to a baked -12 degree tilt.
const retiredLX = new Map();
for (const finish of ['Off', 'On', 'Code']) {
  const small = 'asusPg27ucwmLxStraight' + finish;
  const large = {
    Off: 'asusPG32UCWMLXPro',
    On: 'asusPg32ucwmLxStraightOn',
    Code: 'asusPG32UCWMLXProCode',
  }[finish];
  retiredLX.set('asusPg27ucwmLxGaming' + finish, { product: small, tilt: -12 });
  retiredLX.set('asusPg32ucwmLxGaming' + finish, { product: large, tilt: -12 });
  retiredLX.set('asusPg27ucwmLxPortraitStraight' + finish, {
    product: small,
    roll: 90,
  });
  retiredLX.set('asusPg32ucwmLxLower' + finish, {
    product: large,
    height: -40,
  });
}

// The 10° and 20° single clamps have the same elbow and head geometry.
// Solve for the old tilt pin in the longer rail's frame. The 15 mm neck
// points forward at rest, so its transverse offset differs on the two rails.
function migrateSingleClamp(record) {
  const product = 'hftekTriple20Deg';
  const saved =
    record.pose === undefined
      ? { locked: false, joints: {}, mounts: {} }
      : record.pose;
  if (!dictionary(saved) || !dictionary(saved.joints)) invalid();
  const joints = { ...saved.joints };
  const previous = (key, min, max) => {
    const value = Object.hasOwn(joints, key) ? joints[key] : 0;
    if (!Number.isFinite(value) || value < min || value > max) invalid();
    return value;
  };
  const oldAngle = degreesToRadians(8.375571955);
  const newAngle = degreesToRadians(14.898312337);
  const oldDepth = 15 * Math.cos(oldAngle);
  const newDepth = 15 * Math.cos(newAngle);
  for (const [side, sign] of [
    ['left', -1],
    ['right', 1],
  ]) {
    const wing = side + 'Wing';
    const slide = side + 'Slide';
    const pan = side + 'Pan';
    const reach =
      293.362897 - previous(slide, 0, 225) + 15 * Math.sin(oldAngle);
    const along = Math.sqrt(reach ** 2 + oldDepth ** 2 - newDepth ** 2);
    const delta = radiansToDegrees(
      oldAngle +
        Math.atan2(oldDepth, reach) -
        newAngle -
        Math.atan2(newDepth, along),
    );
    joints[wing] = previous(wing, -8, 36) + delta;
    joints[slide] = 309.35888 + 15 * Math.sin(newAngle) - along;
    // Keep the pin in place even if an old swivel reaches the new head stop.
    const swivel = previous(pan, -15, 15) + sign * (10 + delta);
    joints[pan] = Math.max(-15, Math.min(15, swivel));
    for (const key of [wing, slide, pan])
      joints[key] = Number(joints[key].toFixed(6));
  }
  return { ...record, product, pose: { ...saved, joints } };
}

export function migrateModel(record) {
  if (record?.product === 'hftekTriple10Deg') return migrateSingleClamp(record);
  const replacement = retiredLX.get(record?.product);
  if (!replacement) return record;
  const { product, ...joints } = replacement;
  let pose = { locked: false, joints, mounts: {} };
  if (record.pose !== undefined) {
    const saved = record.pose;
    if (!joints.tilt || !dictionary(saved) || !dictionary(saved.joints))
      invalid();
    const tilt = Object.hasOwn(saved.joints, 'tilt') ? saved.joints.tilt : 0;
    if (!Number.isFinite(tilt)) invalid();
    pose = { ...saved, joints: { ...saved.joints, tilt: tilt + joints.tilt } };
  }
  return { ...record, product, pose };
}

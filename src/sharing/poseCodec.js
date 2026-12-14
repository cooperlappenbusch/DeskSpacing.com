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
    Object.keys(pose).length !== 3 ||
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

export function migrateModel(record) {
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

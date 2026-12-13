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

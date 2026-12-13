import { toInches } from '../measurements/units.js';
import { materialById } from './materials.js';

export const defaultThickness = toInches(3, 'cm');
export const tabletopPresets = [
  [100, 60],
  [120, 60],
  [120, 80],
  [140, 70],
  [140, 80],
  [160, 80],
  [180, 80],
  [180, 90],
  [200, 80],
  [200, 90],
  [220, 90],
].map(([width, depth]) => ({
  id: width + 'x' + depth,
  name: width + ' × ' + depth + ' cm',
  dimensions: [toInches(width, 'cm'), defaultThickness, toInches(depth, 'cm')],
}));

export const presetById = (id) =>
  tabletopPresets.find((item) => item.id === id);

export function tabletopOptions({
  preset = 'custom',
  dimensions,
  material,
  edge = 'square',
  radius = 0,
  grain,
} = {}) {
  const finish = materialById(material);
  const size = dimensions ?? presetById(preset)?.dimensions;
  const tabletop = { preset, edge, radius, grain: grain ?? finish.grain };
  validateTabletop(tabletop, size, finish.id);
  return { dimensions: [...size], texture: finish.id, tabletop };
}

export function validateTabletop(top, dimensions, texture) {
  const preset = presetById(top?.preset);
  if (
    !top ||
    !Array.isArray(dimensions) ||
    dimensions.length !== 3 ||
    dimensions.some((n) => !Number.isFinite(n) || n <= 0) ||
    (top.preset !== 'custom' &&
      (!preset || !preset.dimensions.every((n, i) => n === dimensions[i]))) ||
    !['square', 'bevel'].includes(top.edge) ||
    !['width', 'depth'].includes(top.grain) ||
    !Number.isFinite(top.radius) ||
    top.radius < 0 ||
    top.radius > Math.min(dimensions[0], dimensions[2]) / 2 ||
    (texture !== undefined &&
      (typeof texture !== 'string' || !/^[a-zA-Z0-9_-]{0,64}$/.test(texture)))
  )
    throw new Error(
      'Invalid setup: check tabletop size, finish and corner radius (at most half the shorter side).',
    );
}

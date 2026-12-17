import { products, deskOffsets } from './products.js';
import { assemblies } from './articulations.js';

// Standalone GLBs use an underside origin. The configurable primitive is centered.
export function isTabletop(id) {
  return id === 'customDesk' || Boolean(products[id]?.standaloneTop);
}

export function isAccessory(id) {
  return (
    id !== 'floor' &&
    !Object.hasOwn(deskOffsets, id) &&
    !assemblies[id]?.frame &&
    !products[id]?.type.startsWith('Furniture')
  );
}

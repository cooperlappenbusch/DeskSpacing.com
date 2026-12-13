import { textures } from './products.js';

// Scale is the physical size of one seamless tile, along/across grain, in inches.
function wood(id, name, color, pattern, roughness, scale = [40, 20]) {
  return {
    id,
    name,
    category: 'Wood',
    preview: color,
    color,
    roughness,
    metalness: 0,
    scale,
    grain: 'width',
    edgeMaterial: null,
    textures: { top: pattern, side: pattern, end: 'end-grain' },
  };
}

function classic(id, name, preview) {
  const definition = wood(id, name, '#ffffff', textures[id], 0.62);
  return { ...definition, preview };
}

export const materials = [
  wood('natural-oak', 'Natural oak', '#cea06d', 'oak', 0.56),
  wood('smoked-oak', 'Smoked oak', '#805739', 'oak', 0.6),
  wood('american-walnut', 'American walnut', '#925e42', 'walnut', 0.52),
  wood('european-beech', 'European beech', '#e3b58c', 'fine', 0.58),
  wood('birch', 'Birch', '#f4d7a8', 'fine', 0.61),
  wood('ash', 'Ash', '#dec09a', 'ash', 0.59),
  wood('hard-maple', 'Hard maple', '#edc795', 'maple', 0.5),
  wood('acacia', 'Acacia', '#c58349', 'acacia', 0.55),
  wood('bamboo', 'Bamboo', '#daac62', 'bamboo', 0.57, [32, 12]),
  classic('lightAlderwood', 'Light Alderwood', '#e1be98'),
  classic('darkWalnut', 'Dark Walnut', '#73533d'),
  classic('italianOak', 'Italian Oak', '#c58e57'),
  classic('zebranoWood', 'Zebrano Wood', '#936442'),
];

export const materialById = (id) =>
  materials.find((material) => material.id === id) || materials[0];

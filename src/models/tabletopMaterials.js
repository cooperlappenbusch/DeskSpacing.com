import { MeshStandardMaterial, RepeatWrapping, SRGBColorSpace } from 'three';
import { materialById } from '../catalog/materials.js';
import { woodTexture } from './woodTexture.js';

// A lease belongs to a mesh (or a staged edit). History stores only IDs.
// Sharing the map separately lets different finishes reuse the same grain.
export function createTabletopMaterials(loader, invalidate) {
  const maps = new Map(),
    finishes = new Map();
  function bindMap(material, source, definition) {
    const { scale, preview, color } = definition;
    const key = [source, ...scale].join('|');
    const photo = source.startsWith('textures/');
    if (!maps.has(key)) {
      const entry = { materials: new Set(), ready: !photo };
      // The swatch is also the fallback while a photo loads or if it fails.
      function loaded() {
        if (maps.get(key) !== entry) return;
        entry.ready = true;
        for (const target of entry.materials) {
          target.map = entry.map;
          target.color.set(materialById(target.name).color);
          target.needsUpdate = true;
        }
        invalidate();
      }
      const map = photo ? loader.load(source, loaded) : woodTexture(source);
      map.colorSpace = SRGBColorSpace;
      map.wrapS = map.wrapT = RepeatWrapping;
      map.repeat.set(1 / scale[0], 1 / scale[1]);
      map.anisotropy = 4;
      entry.map = map;
      maps.set(key, entry);
    }
    const entry = maps.get(key);
    entry.materials.add(material);
    material.color.set(entry.ready ? color : preview);
    if (entry.ready) material.map = entry.map;
    return () => {
      entry.materials.delete(material);
      if (!entry.materials.size) {
        maps.delete(key);
        entry.map.dispose();
      }
    };
  }
  return function acquire(id) {
    const finish = materialById(id);
    if (!finishes.has(finish.id)) {
      const edge = finish.edgeMaterial
        ? materialById(finish.edgeMaterial)
        : finish;
      const parts = new Map();
      function part(definition, face) {
        const { id, roughness, metalness, textures } = definition;
        const source = textures[face] ?? textures.top;
        const key = id + ':' + source;
        if (!parts.has(key)) {
          const material = new MeshStandardMaterial({
            name: id,
            roughness,
            metalness,
          });
          const release = bindMap(material, source, definition);
          parts.set(key, { material, release });
        }
        return parts.get(key).material;
      }
      const materials = [
        part(finish, 'top'),
        part(edge, 'side'),
        part(edge, 'end'),
      ];
      finishes.set(finish.id, { parts, materials, refs: 0 });
    }
    const entry = finishes.get(finish.id);
    entry.refs++;
    return {
      materials: entry.materials,
      release() {
        if (--entry.refs !== 0) return;
        finishes.delete(finish.id);
        for (const { material, release } of entry.parts.values()) {
          material.dispose();
          release();
        }
      },
    };
  };
}

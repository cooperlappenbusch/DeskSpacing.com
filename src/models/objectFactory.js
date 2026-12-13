import { clearPanels, loadPanel, setPanel } from './mountedPanel.js';
import { buildArticulation } from './articulation.js';
import { createTabletopMaterials } from './tabletopMaterials.js';
import { manageTabletop } from './tabletopMesh.js';
import { textures } from '../catalog/products.js';
import { createModelLoader } from './modelLoader.js';
import { disposeResources } from './resources.js';
import { legacyColor } from '../scene/appearance.js';
import {
  createPrimitiveGeometry,
  readPrimitiveDimensions,
} from './primitiveGeometry.js';

export function createObjectFactory({
  THREE,
  modelOptions,
  imports,
  invalidateScene = () => {},
}) {
  const models = createModelLoader(modelOptions);
  const textureLoader = new THREE.TextureLoader();
  const acquireFinish = createTabletopMaterials(textureLoader, invalidateScene);
  const tabletops = new WeakMap();
  const ownedResources = new WeakMap();
  const primitiveMeshes = new WeakMap();
  const importedFiles = new WeakMap();
  const released = new WeakSet();
  let disposed = false;
  function createTabletopMesh() {
    const mesh = new THREE.Mesh(undefined, null);
    return { mesh, ...manageTabletop(mesh, acquireFinish) };
  }
  async function create(record) {
    if (disposed) throw new Error('Object factory has been disposed.');
    if (!record.dimensions) {
      const { object, release } = await models.load(record.product);
      let rig;
      try {
        rig = buildArticulation(object, record.product, record.pose);
        for (const [slot, product] of Object.entries(
          record.pose?.mounts ?? {},
        )) {
          const panel = await loadPanel(models, product);
          try {
            setPanel(rig.mounts.get(slot), panel);
          } finally {
            panel.release();
          }
        }
        if (disposed) throw new Error('Object factory has been disposed.');
        ownedResources.set(object, () => {
          clearPanels(rig);
          release();
        });
        return object;
      } catch (error) {
        clearPanels(rig);
        release();
        throw error;
      }
    }
    if (record.tabletop) {
      const top = createTabletopMesh();
      top.prepare(record.dimensions, record.tabletop, record.texture).commit();
      return wrapPrimitive(record, top.mesh, top);
    }
    const geometry = createPrimitiveGeometry(
      THREE,
      record.type,
      record.dimensions,
    );
    let texture;
    try {
      if (record.texture !== 'null') {
        texture = await new Promise((resolve, reject) => {
          textureLoader.load(textures[record.texture], resolve, undefined, () =>
            reject(new Error(`Could not load texture: ${record.texture}`)),
          );
        });
      }
      if (disposed) throw new Error('Object factory has been disposed.');
    } catch (error) {
      geometry.dispose();
      texture?.dispose();
      throw error;
    }
    const material = new THREE.MeshLambertMaterial(
      texture ? { map: texture } : { color: legacyColor(THREE, 0x202020) },
    );
    material.name = record.texture;
    const mesh = new THREE.Mesh(geometry, material);
    return wrapPrimitive(record, mesh);
  }
  function wrapPrimitive(record, mesh, top) {
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    const object = new THREE.Group();
    object.add(mesh);
    primitiveMeshes.set(object, mesh);
    if (record.product === 'customDesk') {
      top ??= manageTabletop(mesh, acquireFinish);
      tabletops.set(object, top);
      ownedResources.set(object, top.dispose);
    }
    return object;
  }
  async function createImported(
    record,
    { blob, signal, allowMissing = false },
  ) {
    if (disposed) throw new Error('Object factory has been disposed.');
    let object;
    try {
      if (record.asset.kind === 'local' && !blob)
        throw new Error('The original local model file is missing.');
      const instance = await imports.acquire(record.asset, blob, signal);
      object = instance.object;
      ownedResources.set(object, instance.release);
      if (disposed || signal.aborted) {
        dispose(object);
        signal.throwIfAborted();
        throw new Error('Object factory has been disposed.');
      }
    } catch (error) {
      if (!allowMissing || disposed || signal.aborted) throw error;
      object = new THREE.Group();
      const geometry = new THREE.BoxGeometry(
        ...record.scale.map((value) => 2 / Math.abs(value)),
      );
      const material = new THREE.MeshBasicMaterial({
        color: 0xdd7700,
        wireframe: true,
      });
      object.add(new THREE.Mesh(geometry, material));
      object.userData.missingAsset = error.message;
    }
    if (blob && record.asset.kind === 'local') importedFiles.set(object, blob);
    return object;
  }
  function primitiveDimensions(object) {
    const mesh = primitiveMeshes.get(object);
    if (
      disposed ||
      released.has(object) ||
      !mesh ||
      object.children.length !== 1 ||
      object.children[0] !== mesh
    )
      return null;
    return readPrimitiveDimensions(object);
  }
  // Actions validate the complete proposed record before entering this method.
  // Allocate before swapping, so an allocation failure retains the old geometry.
  function preparePrimitiveResize(object, dimensions, config) {
    if (!primitiveDimensions(object))
      throw new Error('This object has no owned primitive geometry to resize.');
    const mesh = primitiveMeshes.get(object);
    if (tabletops.has(object)) {
      const { tabletop, texture } = config ?? {
        tabletop: mesh.userData.tabletop,
        texture: mesh.material[0]?.name,
      };
      return tabletops.get(object).prepare(dimensions, tabletop, texture);
    }
    const geometry = createPrimitiveGeometry(
      THREE,
      object.userData.type,
      dimensions,
    );
    let finished = false;
    return {
      commit() {
        if (finished) return;
        finished = true;
        const previous = mesh.geometry;
        mesh.geometry = geometry;
        previous.dispose();
      },
      cancel() {
        if (finished) return;
        finished = true;
        geometry.dispose();
      },
    };
  }
  function resizePrimitive(object, dimensions) {
    preparePrimitiveResize(object, dimensions).commit();
  }
  function dispose(object) {
    if (released.has(object)) return;
    released.add(object);
    importedFiles.delete(object);
    const release = ownedResources.get(object);
    if (release) {
      release();
      ownedResources.delete(object);
    } else {
      disposeResources(object);
    }
  }
  return {
    create,
    loadPanel: (product) => loadPanel(models, product),
    createTabletopMesh,
    primitiveDimensions,
    resizePrimitive,
    preparePrimitiveResize,
    dispose,
    createImported,
    importedFile: (object) => importedFiles.get(object),
    disposeAll() {
      disposed = true;
      models.dispose();
    },
  };
}

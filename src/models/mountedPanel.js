import { panels } from '../catalog/articulations.js';

// A mount and each retained undo checkpoint own a reference to a prepared
// instance. Travel is synchronous and never needs to reacquire a GLB.
export async function loadPanel(models, product) {
  if (!Object.hasOwn(panels, product)) throw new Error('Unsupported panel.');
  const { object, release } = await models.load(product);
  try {
    const root = object.children[0]?.children[0];
    const marker = root?.children[panels[product].marker - 1];
    if (marker?.userData.name !== 'VESA_CENTER')
      throw new Error('This panel has no compatible mounting point.');
    // Invert the complete connector transform, including the catalog
    // metre-to-inch wrapper. The parent socket is in the arm's metre frame.
    marker.updateWorldMatrix(true, false);
    object.applyMatrix4(marker.matrixWorld.clone().invert());
    let owners = 1;
    return {
      product,
      object,
      retain() {
        owners++;
      },
      release() {
        if (--owners === 0) release();
      },
    };
  } catch (error) {
    release();
    throw error;
  }
}

export function setPanel(mount, panel) {
  if (mount.panel === panel) return;
  if (mount.panel) {
    mount.panel.object.removeFromParent();
    mount.panel.release();
  }
  mount.panel = panel;
  if (panel) {
    panel.retain();
    mount.node.add(panel.object);
  }
}

export function clearPanels(rig) {
  if (rig) for (const mount of rig.mounts.values()) setPanel(mount, null);
}

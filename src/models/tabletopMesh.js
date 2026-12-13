import { createTabletopGeometry } from './tabletopGeometry.js';
import { BoxGeometry } from 'three';

// An original single-material desk can be upgraded in place. Keep its
// instance-owned material for synchronous undo, separate from shared finishes.
export function manageTabletop(mesh, acquire) {
  const original = mesh.material;
  let lease;
  function prepare(dimensions, tabletop, texture) {
    const previous = mesh.userData.tabletop;
    const current = mesh.geometry?.parameters;
    const rebuild =
      !current ||
      current.width !== dimensions[0] ||
      current.height !== dimensions[1] ||
      current.depth !== dimensions[2] ||
      previous?.radius !== tabletop?.radius ||
      previous?.edge !== tabletop?.edge ||
      previous?.grain !== tabletop?.grain;
    const geometry = rebuild
      ? tabletop
        ? createTabletopGeometry(dimensions, tabletop)
        : new BoxGeometry(...dimensions)
      : null;
    let next;
    try {
      if (tabletop)
        next =
          lease && texture === lease.materials[0].name
            ? lease
            : acquire(texture);
    } catch (error) {
      geometry?.dispose();
      throw error;
    }
    let finished = false;
    return {
      commit() {
        if (finished) return;
        finished = true;
        if (geometry) {
          mesh.geometry?.dispose();
          mesh.geometry = geometry;
        }
        if (lease !== next) lease?.release();
        lease = next;
        mesh.material = lease?.materials ?? original;
        mesh.userData.tabletop = tabletop && Object.freeze({ ...tabletop });
      },
      cancel() {
        if (finished) return;
        finished = true;
        geometry?.dispose();
        if (next !== lease) next?.release();
      },
    };
  }
  return {
    prepare,
    dispose() {
      mesh.geometry.dispose();
      lease?.release();
      original?.map?.dispose();
      original?.dispose();
    },
  };
}

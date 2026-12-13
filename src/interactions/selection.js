import {
  articulationOf,
  baseLocked,
  hitComponent,
} from '../models/articulation.js';

export function findObjectRoot(hit, objects) {
  for (let current = hit; current; current = current.parent) {
    if (objects.has(current)) return current;
  }
  return null;
}

export function createSelection({
  THREE,
  camera,
  transformControls,
  getObjects,
  removeObject,
}) {
  const raycaster = new THREE.Raycaster();
  const hits = [];
  const listeners = new Set();
  const notify = () =>
    listeners.forEach((listener) => listener(selection.pickedObject));
  const selection = {
    pickedObject: null,
    pickedComponent: null,
    pickEnabled: true,
    subscribe(listener) {
      listeners.add(listener);
      listener(selection.pickedObject);
      return () => listeners.delete(listener);
    },
    unselectPickedObject() {
      const changed = selection.pickedObject !== null;
      selection.pickedObject = null;
      selection.pickedComponent = null;
      transformControls.detach();
      if (changed) notify();
    },
    pick(object, component) {
      if (!selection.pickEnabled || !object) return;
      transformControls.detach();
      const locked = baseLocked(object);
      if (!locked && !object.userData.type.includes('NoSelect'))
        transformControls.attach(object);
      const options = articulationOf(object)?.definition.components;
      const next = locked
        ? Object.hasOwn(options, component)
          ? component
          : (object === selection.pickedObject && selection.pickedComponent) ||
            Object.keys(options)[0]
        : null;
      const changed =
        selection.pickedObject !== object || selection.pickedComponent !== next;
      selection.pickedComponent = next;
      selection.pickedObject = object;
      if (changed) notify();
    },
    deletePicked() {
      if (selection.pickedObject && selection.pickEnabled) {
        const object = selection.pickedObject;
        removeObject(object);
        // The action normally clears selection, after capturing history.
        if (selection.pickedObject === object) selection.unselectPickedObject();
      }
      return getObjects();
    },
    mouseSelect(position) {
      if (!selection.pickEnabled) return;
      const objects = getObjects().filter(
        (object) =>
          !object.userData.type.includes('NoSelect') ||
          object.userData.type.includes('Desk'),
      );
      const roots = new Set(objects);
      camera.updateMatrixWorld();
      for (const object of objects) object.updateWorldMatrix(true, true);
      raycaster.setFromCamera(position, camera);
      // Raycaster orders hits by distance. Resolve nested meshes to the owned root.
      hits.length = 0;
      raycaster.intersectObjects(objects, true, hits);
      let desk = null;
      let picked = false;
      for (const hit of hits) {
        if (!hit.object.visible) continue;
        const root = findObjectRoot(hit.object, roots);
        if (root && !root.userData.type.includes('NoSelect')) {
          selection.pick(root, hitComponent(root, hit.object));
          picked = true;
          break;
        }
        if (root?.userData.type.includes('Desk') && !desk) desk = root;
      }
      // Locked desks can be inspected, but never take picking priority from
      // accessories and never attach manipulation handles. Floors stay excluded.
      if (!picked && desk) selection.pick(desk);
      hits.length = 0;
    },
  };
  return selection;
}

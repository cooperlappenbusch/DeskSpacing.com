import { compatiblePanel } from '../catalog/articulations.js';
import { setPanel } from '../models/mountedPanel.js';
import { objectToRecord } from '../sharing/sceneRecords.js';
import { articulationOf, updateCables } from '../models/articulation.js';

export function createArticulationActions({
  state,
  selection,
  edit,
  invalidateScene,
  factory,
  requireCapacity,
  removeObject,
}) {
  const pending = new WeakMap();
  function requireRig(object, locked = true) {
    const rig = articulationOf(object);
    if (!rig || !state.has(object))
      throw new Error('Choose an adjustable assembly.');
    if (locked && !rig.locked)
      throw new Error('Lock the base before adjusting components.');
    return rig;
  }
  // Load before editing. A newer choice supersedes just this socket, even
  // when its request fails or the user empties an already empty mount.
  async function mount(object, slot, choice) {
    const rig = requireRig(object);
    const socket = rig.mounts.get(slot);
    if (!socket) throw new Error('Choose a replaceable mount.');
    const source = typeof choice === 'object' ? choice : null;
    const product = source ? source.userData.objectName : choice;
    if (
      choice !== null &&
      (!compatiblePanel(rig.definition, slot, product) ||
        (source && !state.has(source)))
    )
      throw new Error('Choose a compatible VESA panel.');
    const token = {};
    pending.set(socket, token);
    if (!source && (socket.panel?.product ?? null) === product) return false;
    const generation = state.generation;
    const stale = () =>
      generation !== state.generation ||
      !state.has(object) ||
      !rig.locked ||
      pending.get(socket) !== token ||
      (source && !state.has(source));
    let panel;
    try {
      panel = product ? await factory.loadPanel(product) : null;
      if (stale()) return false;
      return edit(panel ? 'Mount monitor' : 'Remove monitor', () => {
        setPanel(socket, panel);
        if (source) removeObject(source);
        invalidateScene();
        return true;
      });
    } catch (error) {
      if (stale()) return false;
      throw error;
    } finally {
      panel?.release();
    }
  }

  async function duplicate(object) {
    requireRig(object, false);
    requireCapacity();
    const record = objectToRecord(object);
    const generation = state.generation;
    const copy = await factory.create(record);
    let stored = false;
    try {
      if (generation !== state.generation || !state.has(object)) return null;
      requireCapacity();
      return edit('Duplicate assembly', () => {
        state.add(copy, record);
        stored = true;
        selection.pickEnabled = true;
        selection.pick(copy);
        return copy;
      });
    } finally {
      if (!stored && !state.has(copy)) factory.dispose(copy);
    }
  }
  return {
    mount,
    duplicate,
    lock(object, locked) {
      const rig = requireRig(object, false);
      if (typeof locked !== 'boolean' || rig.locked === locked) return false;
      return edit(locked ? 'Lock base' : 'Unlock base', () => {
        for (const socket of rig.mounts.values()) pending.delete(socket);
        rig.locked = locked;
        if (selection.pickedObject === object) selection.pick(object);
        invalidateScene();
        return true;
      });
    },
    adjust(object, id, value, group) {
      const rig = requireRig(object);
      const joint = rig.joints.get(id);
      if (!joint) throw new Error('Unknown joint.');
      if (joint.read() === value) return false;
      return edit(
        'Adjust component',
        () => {
          joint.set(value);
          updateCables(rig);
          invalidateScene();
          return true;
        },
        group,
      );
    },
    reset(object, component) {
      const rig = requireRig(object);
      return edit('Reset adjustments', () => {
        for (const joint of rig.joints.values())
          if (!component || joint.def.component === component)
            joint.set(joint.def.initial);
        updateCables(rig);
        invalidateScene();
      });
    },
  };
}

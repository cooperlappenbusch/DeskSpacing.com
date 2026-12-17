import { createDeskActions, deckOf } from './deskActions.js';
import { isAccessory, isTabletop } from '../catalog/deskFrames.js';
import { migrateModel } from '../sharing/poseCodec.js';
import { baseLocked, samePose } from '../models/articulation.js';
import { createArticulationActions } from './articulationActions.js';
import { createRecord, defaults, isDesk } from '../catalog/configuration.js';
import { deskOffsets, desktopY, products } from '../catalog/products.js';
import { limits, validateRecords } from '../sharing/legacyCodec.js';
import { createTransformActions } from './transformActions.js';
import { createSpacingActions } from './spacingActions.js';
import { createHistory, sameArray, sameTabletop } from './history.js';
import { objectToRecord, sceneRecords } from '../sharing/sceneRecords.js';
import {
  importedType,
  validateProjectRecords,
} from '../projects/projectRecords.js';
import { createSurfaceGeometry } from '../snapping/surfaceGeometry.js';
import { supportsPosition } from '../snapping/surface.js';

export function createActions({
  state,
  selection,
  factory,
  invalidateScene = () => {},
  historyLimit = 100,
}) {
  const history = createHistory({
    state,
    selection,
    factory,
    invalidateScene,
    limit: historyLimit,
  });
  const surfaces = createSurfaceGeometry();
  const desks = createDeskActions({ state, surfaces, edit, invalidateScene });
  const transforms = createTransformActions({
    desks,
    state,
    invalidateScene,
    factory,
    history,
  });
  const spacing = createSpacingActions({ state, transforms });
  const findDesk = () => {
    const picked = selection.pickedObject;
    const frame = desks.owner(picked) ?? picked;
    return (
      deckOf(frame)?.[0] ??
      state.objects.find((object) => isDesk(object.userData.objectName))
    );
  };
  let latestDeskRequest = 0;
  function removeObject(object) {
    if (selection.pickedObject === object) selection.unselectPickedObject();
    desks.remove(object);
    return state.remove(object);
  }
  function clearObjects(keep) {
    selection.unselectPickedObject();
    state.clear(keep);
  }
  // A load can finish during a gesture. Commit its final live transform first;
  // membership notifications then end the native gizmo and clear snap guides.
  function edit(label, mutation, group) {
    transforms.commit();
    return history.transaction(label, mutation, group);
  }
  function remove(object) {
    if (!state.has(object)) return false;
    return edit('Delete object', () => removeObject(object));
  }
  function reset({ keepFloor = false } = {}) {
    const keep = keepFloor
      ? (object) => object.userData.objectName === 'floor'
      : undefined;
    return edit('Clear setup', () => clearObjects(keep));
  }
  function requireCapacity(target, count = 1) {
    if (!target && state.objects.length + count > limits.objects)
      throw new Error(
        `The scene has reached its supported ${limits.objects}-object limit.`,
      );
  }
  async function add(product, options = {}) {
    const desk = isDesk(product);
    const activeDesk = findDesk();
    const selected = selection.pickedObject;
    const bareFrame =
      desk && isTabletop(product) && deckOf(selected)?.length === 0
        ? selected
        : null;
    const target = desk
      ? bareFrame && desks.owner(activeDesk)
        ? null
        : activeDesk
      : options.replace
        ? selection.pickedObject
        : null;
    // Capture both identity and placement at click time, never at load completion.
    const activeFrame = activeDesk && desks.owner(activeDesk);
    const topSurface = activeFrame && surfaces.target(activeDesk);
    const record = createRecord(product, {
      ...options,
      deskOffset: topSurface ? topSurface.height - desktopY : state.deskOffset,
    });
    const clampInset = products[product]?.rearClampInset;
    if (
      topSurface &&
      isAccessory(product) &&
      (!target || desks.owner(target) === activeFrame)
    ) {
      desks.placeCatalog(record, activeDesk, topSurface, clampInset);
    }
    if (target && !desk) {
      record.position[0] = target.position.x;
      record.position[2] = target.position.z;
    } else if (!topSurface && clampInset !== undefined) {
      const surface = activeDesk && surfaces.target(activeDesk);
      if (surface) {
        record.position[1] = surface.height;
        record.position[2] = surface.bounds.minZ + clampInset;
      }
    }
    validateRecords([record]);
    // A newer valid desk request supersedes every older pending desk load.
    const deskRequest = desk ? ++latestDeskRequest : 0;
    const generation = state.generation;
    const stale = () =>
      generation !== state.generation ||
      (desk && deskRequest !== latestDeskRequest) ||
      (target && !state.has(target));
    let object;
    try {
      object = await factory.create(record);
    } catch (error) {
      if (desk && stale()) return null;
      throw error;
    }
    let stored = false;
    try {
      if (stale()) return null;
      requireCapacity(target);
      return edit(target ? 'Replace object' : 'Add object', () => {
        if (stale()) return null;
        requireCapacity(target);
        const previousFrame = target && desks.owner(target);
        const previousDeck = target && deckOf(target);
        const previousItems =
          desk && previousFrame ? deckOf(previousFrame).slice(1) : null;
        const candidates = state.objects.filter(
          (o) => deckOf(o) && !deckOf(o).length,
        );
        const frame =
          isTabletop(product) &&
          (previousFrame ||
            (candidates.includes(bareFrame) && bareFrame) ||
            (candidates.length === 1 && candidates[0]));
        const previousSurface =
          frame && target && !previousFrame && surfaces.target(target);
        // Allocate identity before removal, matching existing instance names.
        state.add(object, record);
        stored = true;
        if (target) removeObject(target);
        if (desk) {
          const offset = deskOffsets[product];
          if (frame && state.has(frame)) {
            desks.replaceTop(
              frame,
              target,
              object,
              previousItems,
              previousSurface,
            );
          } else if (!previousFrame) {
            const difference = offset - state.deskOffset;
            for (const existing of state.objects) {
              if (
                existing !== object &&
                !desks.owner(existing) &&
                !baseLocked(existing) &&
                !existing.userData.type.includes('Furniture')
              )
                existing.position.y += difference;
            }
          }
          state.deskOffset = offset;
        } else if (deckOf(object)) {
          if (previousDeck) {
            desks.replaceFrame(target, object);
          } else if (
            activeDesk &&
            state.has(activeDesk) &&
            isTabletop(activeDesk.userData.objectName) &&
            !desks.owner(activeDesk) &&
            !candidates.length
          )
            desks.seat(object, activeDesk);
        } else if (
          previousFrame &&
          state.has(previousFrame) &&
          deckOf(previousFrame).length &&
          isAccessory(product)
        ) {
          deckOf(previousFrame).push(object);
        } else if (
          activeFrame &&
          state.has(activeFrame) &&
          !target &&
          isAccessory(product)
        ) {
          desks.placed(object, undefined, activeFrame);
        }
        selection.pickEnabled = true;
        // Inspect desks after creation; selection keeps their manipulation lock.
        if (desk || !record.dimensions || !record.type.includes('NoSelect'))
          selection.pick(object);
        return object;
      });
    } finally {
      if (!stored && !state.has(object)) factory.dispose(object);
    }
  }

  function configureTabletop(object, options) {
    if (
      !state.has(object) ||
      object.userData.objectName !== 'customDesk' ||
      !options.tabletop
    )
      throw new Error('Select a custom desk to configure.');
    const current = objectToRecord(object);
    const { dimensions, texture, tabletop } = options;
    const record = { ...current, dimensions, texture, tabletop };
    record.position[1] += (current.dimensions[1] - dimensions[1]) / 2;
    validateRecords([record]);
    if (
      sameTabletop(current, record) &&
      sameArray(current.dimensions, dimensions)
    )
      return false;
    return edit('Configure tabletop', () => {
      factory.preparePrimitiveResize(object, dimensions, record).commit();
      if (desks.owner(object))
        desks.resize(object, dimensions[1] - current.dimensions[1]);
      else object.position.y = record.position[1];
      invalidateScene();
      return true;
    });
  }

  function importPosition() {
    const position = { x: 0, y: 0, z: -57 };
    const origin = { x: 0, y: 0, z: 0 };
    const desk = findDesk();
    const floor = state.objects.find(
      (object) => object.userData.objectName === 'floor',
    );
    const target =
      (desk && surfaces.target(desk)) || (floor && surfaces.target(floor));
    if (!target)
      return [position.x, desk ? 31.7 + state.deskOffset : 0, position.z];
    if (
      !supportsPosition(target, { center: origin, origin, minY: 0 }, position)
    ) {
      const [a, b, c] = target.triangles[0];
      position.x = (a.x + b.x + c.x) / 3;
      position.z = (a.z + b.z + c.z) / 3;
    }
    return [position.x, target.height, position.z];
  }

  async function addImported(
    record,
    { blob, signal, place, target, duplicate } = {},
  ) {
    validateProjectRecords([record]);
    const generation = state.generation;
    const object = await factory.createImported(record, { blob, signal });
    let stored = false;
    try {
      signal.throwIfAborted();
      if (
        generation !== state.generation ||
        (target && !state.has(target)) ||
        (duplicate && !state.has(duplicate))
      )
        return null;
      requireCapacity(target);
      return edit(
        target ? 'Recover model' : place ? 'Import model' : 'Duplicate model',
        () => {
          requireCapacity(target);
          if (place) record = { ...record, position: importPosition() };
          const frame = desks.owner(target ?? duplicate);
          if (target) removeObject(target);
          state.add(object, record);
          if (frame) deckOf(frame).push(object);
          else if (place) desks.placed(object);
          stored = true;
          selection.pickEnabled = true;
          selection.pick(object);
          return object;
        },
      );
    } finally {
      if (!stored && !state.has(object)) factory.dispose(object);
    }
  }

  async function restore(records) {
    if (Array.isArray(records)) records = records.map(migrateModel);
    validateRecords(records);
    const current = sceneRecords(state.objects);
    if (
      records.length === current.length &&
      records.every((record, index) => {
        const previous = current[index];
        return (
          record.type === previous.type &&
          record.product === previous.product &&
          sameTabletop(record, previous) &&
          samePose(record.pose, previous.pose) &&
          ['position', 'rotation', 'dimensions'].every((key) =>
            sameArray(record[key] || [], previous[key] || []),
          )
        );
      })
    )
      return false;
    return restoreRecords(
      records,
      (record) => factory.create(record),
      state.invalidate(),
    );
  }

  function restoreProject(records, { files, signal, generation }) {
    if (Array.isArray(records)) records = records.map(migrateModel);
    validateProjectRecords(records);
    return restoreRecords(
      records,
      (record) =>
        record.type === importedType
          ? factory.createImported(record, {
              blob: files.get(record.asset.id),
              signal,
              allowMissing: true,
            })
          : factory.create(record),
      generation,
      signal,
      4,
    );
  }

  async function restoreRecords(
    records,
    create,
    generation,
    signal,
    batchSize = records.length || 1,
  ) {
    const loaded = [];
    const stale = () => generation !== state.generation || signal?.aborted;
    let committed = false;
    try {
      // Stage instances in temporary ownership until the whole restore is ready.
      // Limit concurrent downloads when restoring projects with external assets.
      for (let start = 0; start < records.length; start += batchSize) {
        if (stale()) return false;
        const results = await Promise.allSettled(
          records.slice(start, start + batchSize).map(create),
        );
        for (const result of results)
          if (result.status === 'fulfilled') loaded.push(result.value);
        if (stale()) return false;
        const failure = results.find((result) => result.status === 'rejected');
        if (failure) throw failure.reason;
      }
      if (stale()) return false;
      committed = edit('Restore setup', () => {
        clearObjects();
        selection.pickEnabled = true;
        records.forEach((record, index) => {
          const object = state.add(loaded[index], record);
          if (isDesk(record.product))
            state.deskOffset = deskOffsets[record.product];
          if (!record.dimensions && !object.userData.missingAsset)
            selection.pick(object);
        });
        records.forEach((record, index) => {
          if (record.pose?.deck)
            deckOf(loaded[index]).push(
              ...record.pose.deck.map((i) => loaded[i]),
            );
        });
        return true;
      });
      return committed;
    } finally {
      if (!committed)
        for (const object of loaded)
          if (!state.has(object)) factory.dispose(object);
    }
  }
  async function initialize() {
    // Independent requests preserve the responsive default-loading behavior.
    const results = await Promise.allSettled(
      defaults.map(({ product, ...options }) => add(product, options)),
    );
    // Keep readiness/loading accurate even when one request fails early.
    const failed = results.find((result) => result.status === 'rejected');
    if (failed) throw failed.reason;
  }
  function dispose() {
    transforms.dispose();
    history.dispose();
    clearObjects();
  }
  return {
    add,
    addImported,
    configureTabletop,
    desks,
    articulation: createArticulationActions({
      state,
      selection,
      edit,
      invalidateScene,
      factory,
      requireCapacity,
      removeObject,
    }),
    restoreProject,
    remove,
    reset,
    restore,
    initialize,
    transforms,
    spacing,
    history,
    dispose,
  };
}

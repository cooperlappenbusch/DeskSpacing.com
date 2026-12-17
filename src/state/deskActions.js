import { Box3, Vector3 } from 'three';
import { isAccessory, isTabletop } from '../catalog/deskFrames.js';
import { products, desktopY, deskOffsets } from '../catalog/products.js';
import { articulationOf, applyPose, readPose } from '../models/articulation.js';
import { supportsPosition, surfaceLimits } from '../snapping/surface.js';

export const deckOf = (object) => articulationOf(object)?.deck;
export const ownerOf = (objects, object) =>
  objects.find((frame) => deckOf(frame)?.includes(object));

export function heightOf(frame) {
  return articulationOf(frame).joints.get('height').read();
}

// Keep store roots in scene coordinates for picking, spacing, disposal and
// legacy saves. During a gizmo gesture derive each pose from pointer-down.
export function followFrame(frame) {
  const members = deckOf(frame);
  if (!members?.length) return;
  const origin = frame.position.clone();
  const inverse = frame.quaternion.clone().invert();
  const initial = members.map((object) => ({
    object,
    relative: object.position.clone().sub(origin),
    rotation: object.quaternion.clone(),
  }));
  return () => {
    const delta = frame.quaternion.clone().multiply(inverse);
    for (const { object, relative, rotation } of initial) {
      object.position.copy(relative).applyQuaternion(delta).add(frame.position);
      object.quaternion.copy(delta).multiply(rotation);
    }
  };
}

export function liftDeck(frame, previous) {
  const distance = (heightOf(frame) - previous) / 25.4;
  const offset = new Vector3(0, distance, 0).applyQuaternion(frame.quaternion);
  for (const item of deckOf(frame)) item.position.add(offset);
}

export function createDeskActions({ state, surfaces, edit, invalidateScene }) {
  const owner = (object) => ownerOf(state.objects, object);
  const thickness = (top) => {
    if (top.userData.objectName === 'customDesk')
      return top.children[0].geometry.parameters.height;
    const id = top.userData.objectName;
    return desktopY + deskOffsets[id] - products[id].position[1];
  };
  function supported(object, surface) {
    if (!surface || !isAccessory(object.userData.objectName)) return false;
    const product = products[object.userData.objectName];
    const origin = object.position;
    // Clamps extend below their actual mounting plane.
    const box =
      product?.rearClampInset === undefined &&
      new Box3().setFromObject(object, true);
    const bottom = box ? box.min.y : origin.y;
    const center = box ? box.getCenter(new Vector3()) : origin;
    return (
      Math.abs(bottom - surface.height) <= surfaceLimits.acquire &&
      supportsPosition(surface, { center, origin, minY: bottom }, origin)
    );
  }
  function occupants(surface) {
    return state.objects.filter((o) => !owner(o) && supported(o, surface));
  }
  function seatPosition(frame, top) {
    const half =
      top.userData.objectName === 'customDesk' ? thickness(top) / 2 : 0;
    return new Vector3(0, heightOf(frame) / 25.4 + half, 0)
      .applyQuaternion(frame.quaternion)
      .add(frame.position);
  }
  function seat(frame, top, items = occupants(surfaces.target(top))) {
    const deck = deckOf(frame);
    const target = seatPosition(frame, top);
    const turn = frame.quaternion
      .clone()
      .multiply(top.quaternion.clone().invert());
    for (const item of items) {
      item.position.sub(top.position).applyQuaternion(turn).add(target);
      if (!frame.quaternion.equals(top.quaternion))
        item.quaternion.premultiply(turn);
    }
    top.position.copy(target);
    top.rotation.copy(frame.rotation);
    deck.splice(0, deck.length, top, ...items);
    invalidateScene();
  }
  function replaceFrame(previous, frame) {
    frame.position.copy(previous.position);
    frame.rotation.copy(previous.rotation);
    const rig = articulationOf(frame);
    // Finishes sharing one specification also share the same height stops.
    if (rig.definition === articulationOf(previous).definition)
      applyPose(rig, readPose(previous));
    const [top, ...items] = deckOf(previous);
    if (top) seat(frame, top, items);
  }
  function attach(frame, top) {
    if (
      !state.has(frame) ||
      !deckOf(frame) ||
      (top &&
        (!state.has(top) || !isTabletop(top.userData.objectName) || owner(top)))
    )
      throw new Error('Choose an available tabletop.');
    return edit('Attach tabletop', () => {
      if (top) seat(frame, top);
      else deckOf(frame).length = 0;
    });
  }
  function include(frame, item, on) {
    const deck = deckOf(frame);
    if (
      !state.has(frame) ||
      !deck?.length ||
      !state.has(item) ||
      !isAccessory(item.userData.objectName) ||
      (on ? owner(item) : !deck.includes(item))
    )
      throw new Error('Choose an available accessory.');
    return edit('Change desk accessories', () => {
      if (on) deck.push(item);
      else deck.splice(deck.indexOf(item), 1);
    });
  }
  function remove(object) {
    const frame = owner(object);
    if (!frame) return;
    const deck = deckOf(frame);
    if (deck[0] === object) deck.length = 0;
    else deck.splice(deck.indexOf(object), 1);
  }
  function placed(object, surfaceId, preferred) {
    if (!isAccessory(object.userData.objectName)) return;
    const current = owner(object);
    const frames = state.objects.filter((f) => deckOf(f)?.length);
    if (!frames.length) return;
    if (
      !surfaceId &&
      current &&
      supported(object, surfaces.target(deckOf(current)[0]))
    )
      return;
    const index = frames.indexOf(preferred);
    if (index > 0) frames.unshift(...frames.splice(index, 1));
    const target = frames.find((f) => {
      const top = deckOf(f)[0];
      return surfaceId
        ? top.uuid === surfaceId
        : supported(object, surfaces.target(top));
    });
    if (current === target) return;
    if (current) remove(object);
    if (target) deckOf(target).push(object);
  }
  function placeCatalog(record, top, surface, clampInset) {
    const product = products[record.product];
    const local = new Vector3(
      record.position[0],
      0,
      record.position[2] - products.customDesk.position[2],
    );
    if (clampInset !== undefined) {
      // A rotated world bounding box cannot give the local rear edge.
      const inverse = top.quaternion.clone().invert();
      let depth = Infinity;
      const point = new Vector3();
      for (const triangle of surface.triangles)
        for (const vertex of triangle)
          depth = Math.min(
            depth,
            point.copy(vertex).sub(top.position).applyQuaternion(inverse).z,
          );
      local.z = depth + clampInset;
    }
    const p = local.applyQuaternion(top.quaternion).add(top.position);
    const y =
      clampInset !== undefined
        ? surface.height
        : record.position[1] +
          (!product?.deskRelative && !record.dimensions
            ? surface.height - desktopY
            : 0);
    record.position = [p.x, y, p.z];
    const forward = new Vector3(0, 0, 1).applyQuaternion(top.quaternion);
    record.rotation[1] += Math.atan2(forward.x, forward.z);
  }
  function resize(top, delta) {
    const frame = owner(top);
    if (!frame) return;
    const shift = new Vector3(0, delta, 0).applyQuaternion(frame.quaternion);
    top.position.copy(seatPosition(frame, top));
    for (const item of deckOf(frame).slice(1)) item.position.add(shift);
  }
  function replaceTop(frame, old, top, items, previousSurface) {
    // Align the working planes first. Legacy complete desks can have an
    // arbitrary pivot and differ slightly from their nominal desk offsets.
    const abovePivot = (o) =>
      o.userData.objectName === 'customDesk' ? thickness(o) / 2 : thickness(o);
    if (items) {
      top.position
        .copy(old.position)
        .add(
          new Vector3(0, abovePivot(old) - abovePivot(top), 0).applyQuaternion(
            old.quaternion,
          ),
        );
      top.rotation.copy(old.rotation);
    } else if (previousSurface) {
      items = occupants(previousSurface);
      top.position.y = previousSurface.height - abovePivot(top);
    }
    seat(frame, top, items ?? undefined);
  }
  return {
    owner,
    placeCatalog,
    resize,
    replaceTop,
    replaceFrame,
    seat,
    attach,
    include,
    remove,
    placed,
    thickness,
  };
}

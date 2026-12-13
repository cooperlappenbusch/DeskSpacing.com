import { readPose } from '../models/articulation.js';
import { importedType } from '../projects/projectRecords.js';
import { readPrimitiveDimensions } from '../models/primitiveGeometry.js';

export function readTabletop(object) {
  if (object.userData.objectName !== 'customDesk') return;
  const mesh = object.children[0];
  const tabletop = mesh?.userData.tabletop;
  if (tabletop) return { tabletop, texture: mesh.material[0].name };
}

// This is the only codec adapter aware of Three.js. The wire format stays plain data.
export function objectToRecord(object) {
  const record = {
    type: object.userData.type,
    product: object.userData.objectName,
    position: object.position.toArray(),
    rotation: object.rotation.toArray().slice(0, 3),
  };
  const pose = readPose(object);
  if (pose) record.pose = pose;
  if (record.type === importedType) {
    delete record.product;
    record.objectId = object.userData.objectId;
    record.asset = { ...object.userData.asset };
    record.scale = object.scale.toArray();
  }
  if (record.type.includes('Primitive')) {
    const mesh = object.children[0];
    record.dimensions = readPrimitiveDimensions(object);
    const config = readTabletop(object);
    if (config) Object.assign(record, config);
    else record.texture = mesh.material.name;
  }
  return record;
}

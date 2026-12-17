import {
  decodePose,
  encodePose,
  migrateModel,
  validatePose,
  validateDecks,
} from './poseCodec.js';
import { validateTabletop } from '../catalog/tabletops.js';
import { materialById } from '../catalog/materials.js';
import { products, textures, deskOffsets } from '../catalog/products.js';
import { primitives } from '../catalog/configuration.js';

// Both published writers use the same records; mobile wraps primitives with '*'.
export const limits = {
  characters: 100_000,
  objects: 500,
  coordinate: 1_000_000,
  dimension: 10_000,
};

function invalid(reason) {
  throw new Error(`Invalid setup: ${reason}`);
}

function vector(value, label) {
  const parts = value.split(',');
  if (parts.at(-1) === '') parts.pop();
  if (parts.length !== 3 || parts.some((part) => !part.trim())) invalid(label);
  const values = parts.map(Number);
  if (
    values.some(
      (number) =>
        !Number.isFinite(number) || Math.abs(number) > limits.coordinate,
    )
  )
    invalid(label);
  return values;
}

export function validateRecords(records, { partial = false } = {}) {
  if (!Array.isArray(records) || records.length > limits.objects)
    invalid('too many objects');
  for (const record of records) {
    if (!record || typeof record !== 'object') invalid('record');
    const { type, product, position, rotation, dimensions, texture } = record;
    if (record.pose !== undefined) validatePose(product, record.pose);
    if (typeof type !== 'string' || !/^[A-Za-z]+$/.test(type))
      invalid('object type');
    for (const [label, values] of Object.entries({ position, rotation })) {
      if (
        !Array.isArray(values) ||
        values.length !== 3 ||
        values.some(
          (n) => !Number.isFinite(n) || Math.abs(n) > limits.coordinate,
        )
      )
        invalid(label);
    }
    if (
      record.tabletop !== undefined &&
      (product !== 'customDesk' || type !== primitives.customDesk.type)
    )
      invalid('tabletop');
    if (type.includes('Primitive')) {
      if (
        !Object.hasOwn(primitives, product) ||
        !type.includes(
          primitives[product].type.includes('Sphere') ? 'Sphere' : 'Box',
        )
      )
        invalid('primitive');
      if (!Array.isArray(dimensions) || dimensions.length !== 3)
        invalid('dimensions');
      const size = type.includes('Sphere')
        ? dimensions.slice(0, 1)
        : dimensions;
      if (
        size.some((n) => !Number.isFinite(n) || n <= 0 || n > limits.dimension)
      )
        invalid('dimensions');
      if (
        type.includes('Sphere') &&
        (dimensions[1] !== -1 || dimensions[2] !== -1)
      )
        invalid('sphere dimensions');
      if (record.tabletop !== undefined)
        validateTabletop(record.tabletop, dimensions, texture);
      else if (texture !== 'null' && !Object.hasOwn(textures, texture))
        invalid('texture');
    } else if (
      !Object.hasOwn(products, product) ||
      !products[product].modelPath ||
      dimensions
    ) {
      invalid('product');
    }
    if (type.includes('Desk') && !Object.hasOwn(deskOffsets, product))
      invalid('desk');
  }
  if (!partial) validateDecks(records);
  return records;
}

// Keep both primitive markers and all six fields. Only configured desks use
// a versioned texture token. Unmodified classic records keep their exact IDs.
function decodeTexture(token) {
  if (!token.startsWith('top1:')) return { texture: token };
  const fields = token.split(':');
  const [, texture, preset, edge, radius, grain] = fields;
  if (fields.length !== 6 || !radius || !/^[a-zA-Z0-9_-]{0,64}$/.test(texture))
    invalid('tabletop');
  return {
    texture: materialById(texture).id,
    tabletop: { preset, edge, radius: Number(radius), grain },
  };
}

function encodeTexture({ texture, tabletop }) {
  if (!tabletop) return texture;
  const { preset, edge, radius, grain } = tabletop;
  return ['top1', materialById(texture).id, preset, edge, radius, grain].join(
    ':',
  );
}

// Retired products have no replacement with the same origin or dimensions.
const retired = new Set([
  'alexDesk61',
  'alexDesk67',
  'alexDesk79',
  'regularBook',
  'basicLamp',
  'modernLamp',
]);
export function migrateRecords(records) {
  if (records.length > limits.objects) invalid('too many objects');
  const retained = [];
  const indices = new Map();
  for (const [index, record] of records.entries()) {
    if (retired.has(record?.product) && record.type !== 'ImportedModel')
      continue;
    indices.set(index, retained.length);
    retained.push(migrateModel(record));
  }
  if (retained.length === records.length) return retained;
  // Standing desk attachments are indexes in the original array. Drop retired
  // accessories without accidentally attaching the next object in their place.
  return retained.map((record) => {
    const deck = record?.pose?.deck;
    if (!Array.isArray(deck)) return record;
    const remapped = [];
    for (const [slot, index] of deck.entries()) {
      if (!Number.isInteger(index) || index < 0 || index >= records.length)
        invalid('articulation');
      if (indices.has(index)) remapped.push(indices.get(index));
      else if (slot === 0) invalid('articulation');
    }
    return { ...record, pose: { ...record.pose, deck: remapped } };
  });
}

export function decodeSetup(input) {
  if (typeof input !== 'string' || input.length > limits.characters)
    invalid('length');
  const text = input.trim();
  if (!text.startsWith('[') || !text.endsWith(']')) invalid('missing brackets');
  const body = text.slice(1, -1).trim();
  if (!body) return [];
  const tokens = body.split(/\s+/);
  if (tokens.length > limits.objects) invalid('too many objects');
  const records = tokens.map((token) => {
    const marker = ['^', '*'].includes(token[0]) ? token[0] : '';
    if (marker) {
      if (!token.endsWith(marker)) invalid('unclosed primitive');
      token = token.slice(1, -1);
    }
    const fields = token.split('|');
    if (fields.pop() !== '') invalid('fields');
    const pose =
      !marker && fields.length === 5 ? { pose: decodePose(fields.pop()) } : {};
    if (fields.length !== (marker ? 6 : 4)) invalid('fields');
    const [type, product, position, rotation, dimensions, texture] = fields;
    if (Boolean(marker) !== type.includes('Primitive'))
      invalid('primitive marker');
    return {
      type,
      product,
      position: vector(position, 'position'),
      rotation: vector(rotation, 'rotation'),
      ...pose,
      ...(marker
        ? {
            dimensions: vector(dimensions, 'dimensions'),
            ...decodeTexture(texture),
          }
        : {}),
    };
  });
  return validateRecords(migrateRecords(records));
}

export function encodeSetup(records, marker = '^') {
  validateRecords(records);
  if (!['^', '*'].includes(marker)) invalid('primitive marker');
  const vectorText = (values) => `${values.join(',')},|`;
  const encoded = `[ ${records
    .map((record) => {
      const { type, product, position, rotation, dimensions } = record;
      const fields = `${type}|${product}|${vectorText(position)}${vectorText(rotation)}`;
      return dimensions
        ? `${marker}${fields}${vectorText(dimensions)}${encodeTexture(record)}|${marker}`
        : fields + encodePose(record.pose);
    })
    .join(' ')}${records.length ? ' ' : ''}]`;
  if (encoded.length > limits.characters) invalid('length');
  return encoded;
}

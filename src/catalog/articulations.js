// Reviewed, one-based child slots under the authored first root. Distances
// in the GLB frame are metres. User adjustments are degrees or millimetres.
const span = (first, last) =>
  Array.from({ length: last - first + 1 }, (_, i) => first + i);
const x = [1, 0, 0],
  y = [0, 1, 0],
  z = [0, 0, 1];

function hinge(
  id,
  label,
  parent,
  component,
  axis,
  pivot,
  min,
  max,
  members,
  frame,
) {
  return {
    id,
    label,
    parent,
    component,
    type: 'revolute',
    axis,
    pivot,
    min,
    max,
    members,
    frame,
    initial: 0,
  };
}
function slide(id, label, parent, component, axis, min, max, members) {
  return {
    id,
    label,
    parent,
    component,
    type: 'prismatic',
    axis,
    min,
    max,
    members,
    initial: 0,
  };
}

// LX straight and gaming exports share a pole and head. Keep the extra scene roots
// excluded, as in the catalog loader. Collar stops come from pole geometry.
function single(backTilt) {
  return {
    count: 54,
    landmarks: {
      5: 'Ergotron VESA 100 plate',
      29: 'LX 200 mm pole',
      43: 'LX head hinge cap -1',
      48: 'VESA rotation hub',
      54: 'OLED active image',
    },
    components: { screen: 'Monitor' },
    joints: [
      slide('height', 'Collar height', null, 'screen', y, -132, 15, [31, 32]),
      hinge(
        'swing',
        'Arm swing',
        'height',
        'screen',
        y,
        [-0.172, 0.24, -0.246],
        -180,
        180,
        span(33, 46),
      ),
      hinge(
        'tilt',
        'Tilt',
        'swing',
        'screen',
        x,
        [0, 0.4147, -0.16],
        -70 + backTilt,
        5 + backTilt,
        [47, 48],
      ),
      hinge(
        'roll',
        'Rotation',
        'tilt',
        'screen',
        z,
        [0, 0.4147, 0.0476],
        -180,
        180,
        [...span(1, 20), ...span(49, 54)],
        5,
      ),
    ],
  };
}
const lx = single(0),
  gaming = single(12);

// HX exports share one linkage. Rail travel and stops are offsets from
// each authored carriage position, wing angle and screen orientation.
function hxHead(
  side,
  {
    marker,
    carriage,
    hub,
    plate,
    display = [],
    rail,
    centerMm = 360,
    wingFrame,
    slideFrame,
    wingAngle = 0,
    portrait = false,
  },
) {
  const sign = side === 'left' ? -1 : 1;
  // Keep the tenths-of-a-millimetre stops stable through pose serialization.
  const railOffset = (end) => Number((end - centerMm).toFixed(1));
  return [
    hinge(
      side + 'Wing',
      'Wing angle',
      'bow',
      side,
      [0, -sign, 0],
      [sign * 0.08, 0.368, 0.509],
      -90 - wingAngle,
      40 - wingAngle,
      rail,
      wingFrame,
    ),
    // The 80 mm carriage must clear the central handle and both end caps.
    {
      ...slide(
        side + 'Slide',
        'Rail offset',
        side + 'Wing',
        side,
        [sign, 0, 0.03307],
        railOffset(150),
        railOffset(402),
        carriage,
      ),
      // A pre-angled rail slides along its own length.
      frame: slideFrame,
    },
    hinge(
      side + 'Tilt',
      'Tilt',
      side + 'Slide',
      side,
      // The mixed HX export rolls its right marker clockwise 90°.
      portrait ? y : x,
      [0, 0, -0.0385],
      -70,
      5,
      [hub],
      marker,
    ),
    hinge(
      side + 'Roll',
      'Rotation',
      side + 'Tilt',
      side,
      z,
      [0, 0, 0],
      portrait ? 0 : -90,
      portrait ? 180 : 90,
      [marker, plate, ...display],
      marker,
    ),
  ];
}

function hxArm({ combined = false, folded = false } = {}) {
  // The drawing puts the VESA centre at 231–523 mm above the desk.
  // With the model's 397 mm rest height and 301 mm run, 78 mm rise,
  // solve 319 + 301 sin(a) + 78 cos(a) at each stop and round inward.
  // Folded export has a 45° lower arm and an 85° upper arm heading.
  return [
    hinge(
      'shoulder',
      'Shoulder swivel',
      null,
      'arm',
      y,
      [0, 0.057, -0.017],
      folded ? -135 : -90,
      folded ? 45 : 90,
      combined ? [36, 37, ...span(47, 50)] : span(21, 26),
    ),
    hinge(
      'elbow',
      'Elbow swivel',
      'shoulder',
      'arm',
      y,
      [0, 0.269, 0.134],
      -180,
      180,
      [],
      folded ? 37 : null,
    ),
    {
      ...hinge(
        'lift',
        'Arm lift',
        'elbow',
        'arm',
        [-1, 0, 0],
        [0, 0.288, 0.137],
        -30,
        26,
        combined ? span(53, 68) : span(27, 42),
        folded ? 67 : null,
      ),
      levelAt: [0, 0.366, 0.438],
      levelMembers: [combined ? 38 : 43],
    },
    hinge(
      'bow',
      'Crossbar swivel',
      'lift',
      'arm',
      y,
      [0, 0.366, 0.474],
      folded ? -5 : -90,
      folded ? 175 : 90,
      combined
        ? [4, ...span(7, 10), 33, 34, ...span(39, 46)]
        : [44, 45, 46, ...span(49, 53), ...span(56, 62)],
      folded ? 33 : null,
    ),
  ];
}
const dualComponents = {
  left: 'Left monitor',
  right: 'Right monitor',
  arm: 'Shared arm',
};
// Combined exports have the same 80 arm parts. Some writers reversed the
// complete child list or only the arm. Map the reviewed order explicitly.
function combinedHX({
  count,
  landmarks,
  left,
  right,
  restOnly,
  folded = true,
  reverse = 0,
}) {
  const head = { wingFrame: 33, centerMm: 364 };
  return {
    count,
    slotOrder: reverse
      ? [...span(1, reverse).reverse(), ...span(reverse + 1, count)]
      : undefined,
    fixedComponent: 'arm',
    landmarks: {
      11: 'HX / Bow rail -1',
      12: 'HX / Bow rail 1',
      33: 'HX / Crossbar pan joint',
      37: 'HX / Elbow vertical swivel',
      67: 'HX / Upper spring arm main casting',
      [left.marker]: 'VESA_LEFT',
      [right.marker]: 'VESA_RIGHT',
      ...landmarks,
    },
    components: dualComponents,
    restOnly,
    joints: [
      ...hxArm({ combined: true, folded }),
      ...hxHead('left', {
        ...head,
        rail: [5, 11],
        carriage: [13, 15, 51, 73, 75, 77, 78],
        hub: 71,
        plate: 69,
        ...left,
      }),
      ...hxHead('right', {
        ...head,
        rail: [6, 12],
        carriage: [14, 16, 52, 74, 76, 79, 80],
        hub: 72,
        plate: 70,
        ...right,
      }),
    ],
  };
}

const dual = combinedHX({
  count: 274,
  landmarks: {
    166: 'LEFT_VESA_CENTER',
    257: 'RIGHT_VESA_CENTER',
    274: 'RIGHT / DP cable',
  },
  left: { marker: 83, display: [...span(85, 175), 267, 269] },
  right: { marker: 84, display: [...span(176, 266), 271, 273] },
  restOnly: [268, 270, 272, 274],
});

const lg32 = combinedHX({
  count: 178,
  reverse: 80,
  landmarks: {
    88: 'LEFT_VESA_CENTER',
    136: 'RIGHT_VESA_CENTER',
    178: 'RIGHT / Power cable',
  },
  left: { marker: 83, display: [...span(84, 127), 129] },
  right: { marker: 131, display: [...span(132, 175), 177] },
  restOnly: [128, 130, 176, 178],
});

const xdr = {
  count: 202,
  landmarks: {
    132: 'LEFT_VESA_CENTER',
    192: 'RIGHT_VESA_CENTER',
    200: 'RIGHT routed cable 1',
  },
  left: { marker: 138, display: span(81, 137) },
  right: { marker: 198, display: span(141, 197) },
  restOnly: [139, 140, 199, 200],
};
const xdrWorkspace = combinedHX({ ...xdr, reverse: xdr.count });

// Straight LG exports keep the panel as a subtree. Folded exports put its
// meshes alongside the arm. Each plug and strain relief travels with its panel.
const lg27 = combinedHX({
  count: 114,
  folded: false,
  landmarks: { 81: 'LG_LEFT', 83: 'LG_RIGHT', 114: 'R DC power routed cable' },
  left: {
    marker: 82,
    centerMm: 309.5,
    display: [81, ...span(87, 92), ...span(94, 99)],
  },
  right: {
    marker: 84,
    centerMm: 309.5,
    display: [83, ...span(101, 106), ...span(108, 113)],
  },
  restOnly: [93, 100, 107, 114],
});
const foldedLG = {
  count: 218,
  landmarks: {
    128: 'LEFT_VESA_CENTER',
    182: 'RIGHT_VESA_CENTER',
    218: 'R DC power routed cable',
  },
  left: {
    marker: 134,
    centerMm: 309.5,
    display: [...span(81, 133), ...span(191, 196), ...span(198, 203)],
  },
  right: {
    marker: 188,
    centerMm: 309.5,
    display: [...span(135, 187), ...span(205, 210), ...span(212, 217)],
  },
  restOnly: [197, 204, 211, 218],
};

const mixed = combinedHX({
  count: 243,
  landmarks: {
    166: 'ASUS_MAIN_VESA_CENTER',
    219: 'LG_PORTRAIT_VESA_CENTER',
    243: 'ASUS cable 1',
  },
  left: { marker: 222, centerMm: 309.5, display: [...span(81, 168), 240, 242] },
  right: {
    marker: 223,
    centerMm: 270.4,
    slideFrame: 12,
    wingAngle: 10,
    portrait: true,
    display: [...span(169, 221), ...span(226, 237)],
  },
  restOnly: [238, 239, 241, 243],
});

const hx = {
  count: 83,
  fixedComponent: 'arm',
  landmarks: {
    25: 'Elbow vertical swivel',
    27: 'Upper spring arm main casting',
    44: 'Crossbar pan joint',
    47: 'Bow rail -1',
    54: 'Bow rail 1',
    72: 'VESA_LEFT',
    82: 'VESA_RIGHT',
  },
  components: { ...dualComponents, left: 'Left mount', right: 'Right mount' },
  mounts: { left: 72, right: 82 },
  joints: [
    ...hxArm(),
    ...hxHead('left', {
      marker: 72,
      carriage: span(63, 69),
      hub: 70,
      plate: 71,
      rail: [47, 48],
    }),
    ...hxHead('right', {
      marker: 82,
      carriage: span(73, 79),
      hub: 80,
      plate: 81,
      rail: [54, 55],
    }),
  ],
};

// The housing pivots about the spindle, then the head tilts about
// the horizontal pin. Use the hub frame even for pre-rotated panels.
function tripleHead(side, marker, hub, carriage, display, wing) {
  const sign = side === 'left' ? -1 : 1;
  const centre = !wing;
  const joints = [];
  if (wing) {
    const angle = (20 * Math.PI) / 180;
    joints.push(
      hinge(
        side + 'Wing',
        'Wing angle',
        'bar',
        side,
        [0, -sign, 0],
        [sign * 0.29, 0.394, 0.027],
        -20,
        25,
        [
          ...span(wing, wing + 9),
          ...(side === 'left' ? [293, 294] : [334, 335]),
        ],
      ),
      slide(
        side + 'Slide',
        'Slide out',
        side + 'Wing',
        side,
        [sign * Math.cos(angle), 0, Math.sin(angle)],
        0,
        90,
        [carriage, carriage + 1],
      ),
    );
  }
  return [
    ...joints,
    slide(
      side + 'Height',
      'Fine height',
      centre ? 'bar' : side + 'Slide',
      side,
      y,
      centre ? -13.8 : -10,
      centre ? 6.2 : 10,
      [...span(carriage + 2, carriage + 5), hub - 1],
    ),
    hinge(
      side + 'Pan',
      'Swivel',
      side + 'Height',
      side,
      y,
      [0, 0, -0.026],
      -15,
      15,
      [hub - 2],
      hub,
    ),
    hinge(
      side + 'Tilt',
      'Tilt',
      side + 'Pan',
      side,
      x,
      [0, 0, -0.026],
      -15,
      15,
      [hub],
      hub,
    ),
    hinge(
      side + 'Roll',
      'Rotation',
      side + 'Tilt',
      side,
      z,
      [0, 0, 0],
      -180,
      180,
      [marker, ...span(hub + 1, hub + 13), ...display],
      hub,
    ),
  ];
}
const triple = {
  count: 355,
  fixedComponent: 'arm',
  warning:
    'The 32-inch center display exceeds the published 27-inch maximum for this arm.',
  landmarks: {
    1: 'VESA_RIGHT',
    2: 'VESA_LEFT',
    3: 'VESA_CENTER',
    8: 'Mount / RIGHT rotation hub',
    24: 'Mount / LEFT rotation hub',
    40: 'Mount / CENTER rotation hub',
    159: 'CENTER / VESA_CENTER',
    348: 'MP230C-N / RIGHT sliding rail carriage',
  },
  components: {
    left: 'Left monitor',
    center: 'Center monitor',
    right: 'Right monitor',
    arm: 'Shared crossbar',
  },
  joints: [
    {
      ...slide('bar', 'Crossbar height', null, 'arm', y, -90, 11, [
        ...span(245, 253),
        ...span(264, 266),
        ...span(288, 292),
        ...span(305, 307),
        ...span(329, 333),
        336,
        337,
      ]),
      anchor: [0, 0.394, 0.027],
    },
    ...tripleHead('left', 2, 24, 342, span(106, 157), 254),
    ...tripleHead('center', 3, 40, 336, span(158, 244)),
    ...tripleHead('right', 1, 8, 348, span(54, 105), 295),
  ],
};

export const assemblies = {
  dualASUSPG32UCWMOff: dual,
  dualASUSPG32UCWMMacOS: dual,
  dualLG32U990ASHXMacOS: lg32,
  dualLG27GM950BBlack: lg27,
  dualLG27GM950BCode: lg27,
  dualLG27GM950BFolded: combinedHX({ ...foldedLG, reverse: foldedLG.count }),
  dualLG27GM950BFoldedIDEAgent: combinedHX(foldedLG),
  dualProDisplayXDRFolded: combinedHX(xdr),
  dualProDisplayXDRFoldedIDEAgent: xdrWorkspace,
  dualProDisplayXDRMacOSWorkspace: xdrWorkspace,
  asusPG32UCWMLG27GM950BPortrait: mixed,
  ergotronHXDualCrossbar: hx,
  hftekTripleMP230CN: triple,
  asusPG32UCWMLXPro: lx,
  asusPg32ucwmLxStraightOn: lx,
  asusPG32UCWMLXProCode: lx,
  asusPg27ucwmLxStraightOff: lx,
  asusPg27ucwmLxStraightOn: lx,
  asusPg27ucwmLxStraightCode: lx,
  asusPg27ucwmLxGamingOff: gaming,
  asusPg27ucwmLxGamingOn: gaming,
  asusPg27ucwmLxGamingCode: gaming,
  asusPg32ucwmLxGamingOff: gaming,
  asusPg32ucwmLxGamingOn: gaming,
  asusPg32ucwmLxGamingCode: gaming,
};

// These authored marker frames face +Z, +Y up, with 100 mm hole spacing.
// A mount accepts only panels reviewed for the same interface.
export const panels = {
  asusPG32UCWMPanel: { label: 'ASUS PG32UCWM · Off', marker: 88 },
  asusPG32UCWMPanelCode: { label: 'ASUS PG32UCWM · Code', marker: 88 },
  lg27GM950BBPanel: { label: 'LG 27GM950B', marker: 48 },
  lg32U990ASPanel: { label: 'LG 32U990A-S', marker: 35 },
};

export function compatiblePanel(definition, slot, product) {
  return Boolean(
    definition?.mounts &&
    Object.hasOwn(definition.mounts, slot) &&
    typeof product === 'string' &&
    Object.hasOwn(panels, product),
  );
}

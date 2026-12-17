import lgDualUpMetadata from './data/LG_DualUp_28MQ780_articulation.json' with { type: 'json' };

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

// The four rear details now follow the screen under the same first root.
const lx = {
  count: 58,
  landmarks: {
    5: 'Ergotron VESA 100 plate',
    29: 'LX 200 mm pole',
    43: 'LX head hinge cap -1',
    48: 'VESA rotation hub',
    54: 'OLED active image',
    58: 'Rear OSD joystick',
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
      -70,
      5,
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
      [...span(1, 20), ...span(49, 58)],
      5,
    ),
  ],
};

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
function hftekHead(side, parent, frame, depth, pan, tilt, roll) {
  return [
    hinge(
      side + 'Pan',
      'Swivel',
      parent,
      side,
      y,
      [0, 0, depth],
      -15,
      15,
      pan,
      frame,
    ),
    hinge(
      side + 'Tilt',
      'Tilt',
      side + 'Pan',
      side,
      x,
      [0, 0, depth],
      -15,
      15,
      tilt,
      frame,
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
      roll,
      frame,
    ),
  ];
}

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
    ...hftekHead(
      side,
      side + 'Height',
      hub,
      -0.026,
      [hub - 2],
      [hub],
      [marker, ...span(hub + 1, hub + 13), ...display],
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

// The single-clamp model has a fixed center neck. The outer carriages
// start at the rail tips. Their rail axes differ from the display normals.
function singleClamp() {
  function head(side, hub, marker, display, rail) {
    const sign = side === 'left' ? -1 : 1;
    const joints = [];
    if (rail) {
      joints.push(
        hinge(
          side + 'Wing',
          'Wing angle',
          'bar',
          side,
          // The elbow cylinder's local Z points up the post.
          [0, 0, -sign],
          [0, 0, 0],
          // The rail starts 14.898° inward. Allow the migrated 10° pose
          // to reach its shallowest swing without passing the straight stop.
          -14.5,
          30,
          [rail, rail + 3, rail + 4],
          rail - 2,
        ),
        {
          ...slide(
            side + 'Slide',
            'Slide inward',
            side + 'Wing',
            side,
            [-1, 0, 0],
            0,
            // 309.36 mm to the tip minus elbow and projected half-carriage.
            243,
            [rail + 1, rail + 2],
          ),
          frame: rail,
        },
      );
    }
    return [
      ...joints,
      ...hftekHead(
        side,
        rail ? side + 'Slide' : 'bar',
        hub,
        -0.026,
        [hub + 1, hub + 2],
        [hub],
        [marker, ...span(hub - 13, hub - 1), ...display],
      ),
    ];
  }
  return {
    count: 295,
    fixedComponent: 'arm',
    components: triple.components,
    landmarks: {
      86: 'CENTER / VESA_CENTER',
      138: 'LEFT / VESA_CENTER',
      190: 'RIGHT / VESA_CENTER',
      223: 'Mount / locking collar',
      239: 'Mount / CENTER rotation hub',
      256: 'Mount / LEFT rotation hub',
      262: 'Mount / LEFT outer rail',
      280: 'Mount / RIGHT rotation hub',
      286: 'Mount / RIGHT outer rail',
      295: 'VESA_RIGHT',
    },
    joints: [
      {
        ...slide('bar', 'Crossbar height', null, 'arm', y, -90, 21, [
          223,
          224,
          225,
          242,
          ...span(259, 261),
          ...span(283, 285),
        ]),
        anchor: [0, 0.4138, 0.018],
      },
      ...head('left', 256, 294, span(88, 139), 262),
      ...head('center', 239, 293, span(1, 87)),
      ...head('right', 280, 295, span(140, 191), 286),
    ],
  };
}

// Workstation exports place each carriage, joint pin and plate immediately
// after its display. The drop adapter, if present, stays on the carriage.
function workstation(angle, dual = false) {
  function head(side, display) {
    const center = side === 'center';
    const sign = side === 'left' ? -1 : 1;
    const wing = display - 1;
    const pin = display + 2;
    const joints = [];
    if (!center) {
      joints.push(
        hinge(
          side + 'Wing',
          'Wing angle',
          'bar',
          side,
          [0, -sign, 0],
          [0, 0, 0],
          -angle,
          45 - angle,
          [wing],
          wing,
        ),
      );
    }
    // Leave room for both halves of the 64 mm shoe between rail stops.
    // The short wings start at 15 mm and the end caps start at 237 mm.
    const wingStart = angle === 25 ? 151.2 : 123.6;
    const beamHalf = dual ? 240 : 435;
    const start = center ? (dual ? -195 : 0) : wingStart;
    const min = Math.ceil((center ? -beamHalf : 15) + 32 - start);
    const max = Math.floor((center ? beamHalf : 237) - 32 - start);
    return [
      ...joints,
      {
        ...slide(
          side + 'Slide',
          center ? 'Slide right' : 'Slide out',
          center ? 'bar' : side + 'Wing',
          side,
          [sign, 0, 0],
          min,
          max,
          [display + 1],
        ),
        frame: display + 1,
      },
      slide(
        side + 'Height',
        'Fine height',
        side + 'Slide',
        side,
        y,
        -10,
        10,
        [],
      ),
      ...hftekHead(
        side,
        side + 'Height',
        pin,
        0,
        [pin],
        [],
        [display, display + 3],
      ),
    ];
  }
  const right = dual ? 9 : 14;
  return {
    count: dual ? 13 : 18,
    fixedComponent: 'arm',
    components: dual
      ? {
          center: 'Main monitor',
          right: 'Right monitor',
          arm: 'Shared crossbar',
        }
      : triple.components,
    landmarks: {
      1: dual ? 'Mount | double' : 'Mount | triple',
      2: 'Crossbar',
      3: 'Centre | XG32UCWMG',
      4: 'Carriage | centre',
      5: 'Pin | centre',
      6: 'VESA 100 | centre',
      7: 'Dock system',
      8: 'Cable management',
      ...(!dual && {
        9: 'Wing L',
        10: 'Portrait L | XG27AQWMG',
        11: 'Carriage | L',
        12: 'Pin | L',
        13: 'VESA 100 | L',
      }),
      [right]: 'Wing R',
      [right + 1]: 'Portrait R | XG27AQWMG',
      [right + 2]: 'Carriage | R',
      [right + 3]: 'Pin | R',
      [right + 4]: 'VESA 100 | R',
    },
    restOnly: [8],
    joints: [
      {
        ...slide(
          'bar',
          'Crossbar height',
          null,
          'arm',
          y,
          -70,
          dual ? 85 : 255,
          [2, 7],
        ),
        anchor: [0, 0.4, 0.048],
      },
      ...(!dual ? head('left', 10) : []),
      ...head('center', 3),
      ...head('right', right + 1),
    ],
  };
}
const workstation15 = workstation(15);

// Floor to mounting face, excluding the top. Three nested tubes are visible
// in each GLB. The intermediate stage takes half the stroke on every leg.
function standingFrame(
  count,
  landmarks,
  min,
  initial,
  max,
  upper,
  middle,
  info,
) {
  return {
    ...info,
    count,
    landmarks,
    frame: true,
    fixedComponent: 'frame',
    components: { frame: 'Desk frame' },
    joints: [
      {
        ...slide('height', 'Frame height', null, 'frame', y, min, max, upper),
        initial,
        intermediate: middle,
        anchor: [0, initial / 1000, 0],
      },
    ],
  };
}

// Ergolutions quotes the bare frame, four motors and 110–200 × 80–140 cm
// tops. The stroke split is inferred from geometry, not a timing spec.
const primus = standingFrame(
  76,
  {
    1: 'Foot_L__Powder_coated_RAL7021',
    18: 'Foot_R__Powder_coated_RAL7021',
    56: 'TABLETOP_CONTACT',
    61: 'Column_L_Rear__Middle',
    76: 'Column_R_Front__UpperBolts',
  },
  620,
  720,
  1280,
  [
    6,
    7,
    9,
    11,
    12,
    14,
    15,
    16,
    17,
    23,
    24,
    26,
    28,
    29,
    31,
    ...span(32, 54),
    ...span(56, 60),
    64,
    68,
    72,
    76,
  ],
  [61, 63, 65, 67, 69, 71, 73, 75],
  {
    source:
      'https://www.ergolutions.de/tische-tischgestelle/tischgestelle/primus-schwerlast/primus-schwerlast-tischgestell',
    warning: 'Ergolutions recommends tops 110–200 cm wide and 80–140 cm deep.',
  },
);

// Unbranded procedural frame. 35 mm of overlap per stage at rest. Reserve
// 10 mm at full extension and keep the motor above the middle tube when low.
const blackFrame = standingFrame(
  36,
  {
    1: 'L T-foot',
    5: 'L middle telescoping stage',
    17: 'R middle telescoping stage',
    36: 'Height button 3',
  },
  400,
  700,
  750,
  [...span(6, 12), ...span(18, 36)],
  [5, 17],
  {
    warning:
      'Provisional travel based on the modeled tubes. Manufacturer unknown.',
  },
);

// The Ergo exports already model the motion as a chain of named local pivots.
// The sidecar gives no individual swivel stops. Use bounded planner offsets.
const dualUpControls = {
  Pivot_HeightSlide: ['height', 'Height', null, 'arm'],
  Pivot_ArmBaseSwivel: ['shoulder', 'Base swivel', 'height', 'arm', [-45, 45]],
  Pivot_ArmElbow: ['elbow', 'Elbow swivel', 'shoulder', 'arm', [-30, 55]],
  Pivot_MonitorSwivel: [
    'swivel',
    'Screen swivel',
    'elbow',
    'screen',
    [-45, 45],
  ],
  Pivot_MonitorTilt: ['tilt', 'Tilt', 'swivel', 'screen'],
  Pivot_MonitorRoll: ['roll', 'Rotation', 'tilt', 'screen'],
};
const lgDualUp = {
  count: 3,
  landmarks: { 1: 'Clamp_Fixed', 2: 'Column_Fixed', 3: 'Pivot_HeightSlide' },
  components: { arm: 'Ergo arm', screen: 'Monitor' },
  fixedComponent: 'arm',
  authoredPivots: true,
  warning: 'Individual swivel ranges are planner estimates.',
  joints: lgDualUpMetadata.joints.map((joint) => {
    const [id, label, parent, component, swivelLimits] =
      dualUpControls[joint.node];
    const sliding = joint.type === 'translation';
    const [min, max] = sliding
      ? joint.delta_m.map((metres) => Math.round(metres * 1000))
      : (joint.delta_deg ?? swivelLimits);
    return {
      id,
      label,
      parent,
      component,
      node: joint.node,
      type: sliding ? 'prismatic' : 'revolute',
      axis: joint.local_axis_gltf,
      min,
      max,
      initial: 0,
    };
  }),
};

export const assemblies = {
  lgDualUp28mq780ErgoOff: lgDualUp,
  lgDualUp28mq780ErgoOn: lgDualUp,
  blackStandingDeskFrame: blackFrame,
  ergolutionsPrimusSchwerlast: primus,
  ergolutionsPrimusSchwerlastMatteBlack: primus,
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
  hftekTriple20Deg: singleClamp(),
  hftekTieFighter15Deg: workstation15,
  hftekTieFighter25Deg: workstation(25),
  hftekTieFighterBottomAligned: workstation15,
  hftekTieFighterScreensOff: workstation15,
  hftekDual32And27Portrait: workstation(15, true),
  asusPG32UCWMLXPro: lx,
  asusPg32ucwmLxStraightOn: lx,
  asusPG32UCWMLXProCode: lx,
  asusPg27ucwmLxStraightOff: lx,
  asusPg27ucwmLxStraightOn: lx,
  asusPg27ucwmLxStraightCode: lx,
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

const metersToInches = 1 / 0.0254;
const desktopY = 31.2;
const rearClampZ = -63.5;
const floorY = 1;
const gertonBottomY = floorY + 0.7 * metersToInches;
const magazinFrbDeskOffset = gertonBottomY + 0.0303 * metersToInches - desktopY;

// These metre-scale GLBs share a +Z front and keep their authored mounting pivots.
function deskSpacingModel(
  filename,
  type,
  position,
  { deskRelative = false } = {},
) {
  return {
    type,
    position,
    rotationY: 0,
    modelPath: `deskspacing-models/${filename}.glb`,
    modelTransform: { scale: metersToInches, position: [0, 0, 0] },
    dimensions: { imperial: '', metric: '' },
    deskRelative,
  };
}

function deskSpacingMonitor(filename, x, y, z) {
  return deskSpacingModel(filename, 'Monitor', [x, y, z], {
    deskRelative: true,
  });
}

function deskSpacingClamp(filename, x, rearClampInset = 1.4) {
  return {
    ...deskSpacingMonitor(filename, x, desktopY, rearClampZ),
    rearClampInset,
  };
}

// These GLBs use the bottom of the clamp as their vertical origin.
function deskSpacingRaisedClamp(filename, contactY, rearEdgeInset) {
  const product = deskSpacingClamp(filename, 0, rearEdgeInset * metersToInches);
  product.position[2] += product.rearClampInset - 1.4;
  product.modelTransform.position[1] = -contactY * metersToInches;
  return product;
}

// The LX imports place the origin below the clamp and in front of its rear jaw.
function deskSpacingLxMonitor(filename) {
  return deskSpacingRaisedClamp(filename, 0.06, 0.296);
}

function desktopMousepad(filename) {
  return deskSpacingModel(filename, 'Mousepad', [0, desktopY, -51.5], {
    deskRelative: true,
  });
}

function desktopLaptop(filename, z = -54) {
  return deskSpacingModel(filename, 'Laptop', [-18, desktopY, z], {
    deskRelative: true,
  });
}

function magazinFrbTabletop(filename) {
  return deskSpacingModel(filename, 'FurnitureDeskNoSelect', [
    0,
    gertonBottomY,
    -53,
  ]);
}

function alexDrawerUnit(finish) {
  return deskSpacingModel(`ikea_alex_${finish}`, 'Furniture', [
    -18,
    floorY,
    -53,
  ]);
}

function baloloCockpit(finish) {
  return deskSpacingModel(
    `balolo_setup_cockpit_large_${finish}`,
    'Misc',
    [0, desktopY, -58.5],
    { deskRelative: true },
  );
}

// Stable IDs, authored origins and asset paths are part of the legacy sharing contract.
export const products = {
  alienwareAw3926qwFactoryStandScreenOff: deskSpacingMonitor(
    'alienware_aw3926qw_factory_stand_screen_off',
    0,
    desktopY,
    -54,
  ),
  alienwareAw3926qwFactoryStandScreenOn: {
    ...deskSpacingMonitor(
      'alienware_aw3926qw_factory_stand_screen_on',
      0,
      desktopY,
      -54,
    ),
    lightOLED: true,
  },
  alienwareAw3926qwHxLeftScreenOff: deskSpacingRaisedClamp(
    'alienware_aw3926qw_hx_left_screen_off',
    0.075,
    0.257,
  ),
  alienwareAw3926qwHxLeftScreenOn: {
    ...deskSpacingRaisedClamp(
      'alienware_aw3926qw_hx_left_screen_on',
      0.075,
      0.257,
    ),
    lightOLED: true,
  },
  lg39gx950bFactoryStandScreenOff: deskSpacingMonitor(
    'lg_39gx950b_factory_stand_screen_off',
    0,
    desktopY,
    -54,
  ),
  lg39gx950bFactoryStandScreenOn: {
    ...deskSpacingMonitor(
      'lg_39gx950b_factory_stand_screen_on',
      0,
      desktopY,
      -54,
    ),
    lightOLED: true,
  },
  lg39gx950bHxLeftScreenOff: deskSpacingRaisedClamp(
    'lg_39gx950b_hx_left_screen_off',
    0.074,
    0.254,
  ),
  lg39gx950bHxLeftScreenOn: {
    ...deskSpacingRaisedClamp('lg_39gx950b_hx_left_screen_on', 0.074, 0.254),
    lightOLED: true,
  },
  asusPg32ucwmXg32ucwmgErgotronHxScreenOff: deskSpacingRaisedClamp(
    'asus_pg32ucwm_xg32ucwmg_ergotron_hx_screen_off',
    0.066,
    0.146,
  ),
  asusPg32ucwmXg32ucwmgErgotronHxScreenOn: deskSpacingRaisedClamp(
    'asus_pg32ucwm_xg32ucwmg_ergotron_hx_screen_on',
    0.066,
    0.146,
  ),
  dellU3225qeDualErgotronHxScreenOn: deskSpacingRaisedClamp(
    'dell_u3225qe_dual_ergotron_hx_screen_on',
    0.066,
    0.146,
  ),
  finalmouseUltralightxGuardianLion: deskSpacingModel(
    'finalmouse_ultralightx_guardian_lion',
    'Mouse',
    [9, desktopY + 0.15, -50],
    { deskRelative: true },
  ),
  logitechGProXSuperlight2Black: deskSpacingModel(
    'logitech_g_pro_x_superlight_2_black',
    'Mouse',
    [9, desktopY + 0.15, -50],
    { deskRelative: true },
  ),
  logitechMxMaster4Graphite: deskSpacingModel(
    'logitech_mx_master_4_graphite',
    'Mouse',
    [9, desktopY + 0.15, -50],
    { deskRelative: true },
  ),
  lenovoLegion27qd10LandscapeScreenOff: deskSpacingMonitor(
    'lenovo_legion_27qd10_landscape_screen_off',
    0,
    desktopY,
    -54,
  ),
  lenovoLegion27qd10LandscapeScreenOn: deskSpacingMonitor(
    'lenovo_legion_27qd10_landscape_screen_on',
    0,
    desktopY,
    -54,
  ),
  lenovoLegion27qd10PortraitScreenOff: deskSpacingMonitor(
    'lenovo_legion_27qd10_portrait_screen_off',
    0,
    desktopY,
    -54,
  ),
  lenovoLegion27qd10PortraitScreenOn: deskSpacingMonitor(
    'lenovo_legion_27qd10_portrait_screen_on',
    0,
    desktopY,
    -54,
  ),
  magazinFrb160x80LightGrey: magazinFrbTabletop('magazin_frb_160x80_hellgrau'),
  magazinFrb160x80MediumGrey: magazinFrbTabletop(
    'magazin_frb_160x80_mittelgrau_v2',
  ),
  magazinFrb160x80Charcoal: magazinFrbTabletop('magazin_frb_160x80_charcoal'),
  magazinFrb180x80LightGrey: magazinFrbTabletop('magazin_frb_180x80_hellgrau'),
  magazinFrb180x80MediumGrey: magazinFrbTabletop(
    'magazin_frb_180x80_mittelgrau_v2',
  ),
  magazinFrb180x80Charcoal: magazinFrbTabletop('magazin_frb_180x80_charcoal'),
  linoleumTabletop160x80Mushroom: deskSpacingModel(
    'linoleum_tabletop_160x80_mushroom',
    'FurnitureDeskNoSelect',
    [0, gertonBottomY, -53],
  ),
  linoleumTabletop160x80Olive: deskSpacingModel(
    'linoleum_tabletop_160x80_olive',
    'FurnitureDeskNoSelect',
    [0, gertonBottomY, -53],
  ),
  linoleumTabletop180x80Mushroom: deskSpacingModel(
    'linoleum_tabletop_180x80_mushroom',
    'FurnitureDeskNoSelect',
    [0, gertonBottomY, -53],
  ),
  linoleumTabletop180x80PebbleGrey: deskSpacingModel(
    'linoleum_tabletop_180x80_pebble_grey',
    'FurnitureDeskNoSelect',
    [0, gertonBottomY, -53],
  ),
  samsungOdysseyNeoG957HxLeftScreenOn: deskSpacingRaisedClamp(
    'samsung_odyssey_neo_g9_57_hx_left_screen_on',
    0.077,
    0.26,
  ),
  samsungOdysseyNeoG957FactoryStandScreenOff: deskSpacingMonitor(
    'samsung_odyssey_neo_g9_57_factory_stand_screen_off',
    0,
    desktopY,
    -54,
  ),
  samsungOdysseyNeoG957FactoryStandScreenOn: deskSpacingMonitor(
    'samsung_odyssey_neo_g9_57_factory_stand_screen_on',
    0,
    desktopY,
    -54,
  ),
  samsungOdysseyNeoG957HxLeftScreenOff: deskSpacingRaisedClamp(
    'samsung_odyssey_neo_g9_57_hx_left_screen_off',
    0.077,
    0.26,
  ),
  thorZoneNanoqRVerticalGraphite: deskSpacingModel(
    'thor_zone_nanoq_r_vertical_graphite',
    'Computer',
    [19, desktopY, -52],
    { deskRelative: true },
  ),
  ikeaGertonBeech: deskSpacingModel(
    'ikea_gerton_beech_155x75',
    'FurnitureDeskNoSelect',
    [0, gertonBottomY, -53],
  ),
  blackStandingDeskFrame: deskSpacingModel(
    'standing_desk_frame_black',
    'Furniture',
    [0, floorY, -53],
  ),
  ergolutionsPrimusSchwerlast: deskSpacingModel(
    'ergolutions_primus_schwerlast_black_high_detail',
    'Furniture',
    [0, floorY, -53],
  ),
  ergolutionsPrimusSchwerlastMatteBlack: deskSpacingModel(
    'ergolutions_primus_schwerlast_matte_black_v2',
    'Furniture',
    [0, floorY, -53],
  ),
  ikeaAlexMobileDarkGreyBlack: deskSpacingModel(
    'ikea_alex_mobile_dark_grey_black_09582664',
    'Furniture',
    [-18, floorY, -53],
  ),
  ikeaAlexWhite: alexDrawerUnit('white'),
  ikeaAlexBlackBrown: alexDrawerUnit('black_brown'),
  ikeaAlexDarkGrey: alexDrawerUnit('dark_grey'),
  ikeaAlexGreyTurquoise: alexDrawerUnit('grey_turquoise'),
  ikeaAlexWhiteStainedOak: alexDrawerUnit('white_stained_oak'),
  baloloSetupCockpitAllBlack: baloloCockpit('all_black'),
  baloloSetupCockpitOak: baloloCockpit('oak'),
  baloloSetupCockpitWalnut: baloloCockpit('walnut'),
  oled32WithStand: deskSpacingMonitor('oled_32_with_stand', 0, desktopY, -57),
  oled32Panel: deskSpacingMonitor('oled_32_panel_only', 0, desktopY + 5, -57),
  asusPG32UCWMPanel: deskSpacingMonitor(
    'asus_pg32ucwm_high_detail_panel_only',
    0,
    desktopY + 5,
    -57,
  ),
  asusPG32UCWMPanelCode: deskSpacingMonitor(
    'asus_pg32ucwm_high_detail_panel_only_code',
    0,
    desktopY + 5,
    -57,
  ),
  asusPG32UCWMLXPro: deskSpacingLxMonitor('pg32ucwm_lx_v4_off'),
  asusPg32ucwmLxStraightOn: deskSpacingLxMonitor('pg32ucwm_lx_v4_on'),
  asusPG32UCWMLXProCode: deskSpacingLxMonitor('pg32ucwm_lx_v4_code'),
  asusPg32ucwmLxGamingOff: deskSpacingLxMonitor('pg32ucwm_lx_gaming_off'),
  asusPg32ucwmLxGamingOn: deskSpacingLxMonitor('pg32ucwm_lx_gaming_on'),
  asusPg32ucwmLxGamingCode: deskSpacingLxMonitor('pg32ucwm_lx_gaming_code'),
  asusPg32ucwmLxLowerOff: deskSpacingLxMonitor('pg32ucwm_lx_lower_off'),
  asusPg32ucwmLxLowerOn: deskSpacingLxMonitor('pg32ucwm_lx_lower_on'),
  asusPg32ucwmLxLowerCode: deskSpacingLxMonitor('pg32ucwm_lx_lower_code'),
  asusPg27ucwmLxStraightOff: deskSpacingLxMonitor('pg27ucwm_lx_straight_off'),
  asusPg27ucwmLxStraightOn: deskSpacingLxMonitor('pg27ucwm_lx_straight_on'),
  asusPg27ucwmLxStraightCode: deskSpacingLxMonitor('pg27ucwm_lx_straight_code'),
  asusPg27ucwmLxGamingOff: deskSpacingLxMonitor('pg27ucwm_lx_gaming_off'),
  asusPg27ucwmLxGamingOn: deskSpacingLxMonitor('pg27ucwm_lx_gaming_on'),
  asusPg27ucwmLxGamingCode: deskSpacingLxMonitor('pg27ucwm_lx_gaming_code'),
  asusPg27ucwmLxPortraitStraightOff: deskSpacingLxMonitor(
    'pg27ucwm_lx_portrait_straight_off',
  ),
  asusPg27ucwmLxPortraitStraightOn: deskSpacingLxMonitor(
    'pg27ucwm_lx_portrait_straight_on',
  ),
  asusPg27ucwmLxPortraitStraightCode: deskSpacingLxMonitor(
    'pg27ucwm_lx_portrait_straight_code',
  ),
  asusPg27ucwmLxPortraitTiltedOff: deskSpacingLxMonitor(
    'pg27ucwm_lx_portrait_tilted_off',
  ),
  asusPg27ucwmLxPortraitTiltedOn: deskSpacingLxMonitor(
    'pg27ucwm_lx_portrait_tilted_on_v3',
  ),
  asusPg27ucwmLxPortraitTiltedCode: deskSpacingLxMonitor(
    'pg27ucwm_lx_portrait_tilted_code',
  ),
  lg27GM950BBPanel: deskSpacingMonitor(
    'lg_27gm950b_b_5k_high_detail_panel_only',
    0,
    desktopY + 5,
    -57,
  ),
  lg32U990ASWithStand: deskSpacingMonitor(
    'lg_32u990a_s_high_detail_with_stand',
    0,
    desktopY,
    -57,
  ),
  lg32U990ASPanel: deskSpacingMonitor(
    'lg_32u990a_s_high_detail_panel_only',
    0,
    desktopY + 0.1688 * metersToInches,
    -57,
  ),
  lg32U990ASHXSingleOff: deskSpacingClamp(
    'lg_32u990a_s_ergotron_hx_single_off',
    -12.8,
  ),
  lg32U990ASHXSingleOn: deskSpacingClamp(
    'lg_32u990a_s_ergotron_hx_single_on',
    -12.8,
  ),
  dualLG32U990ASHXMacOS: deskSpacingClamp(
    'dual_lg_32u990a_s_ergotron_hx_dual_folded_macos_workspace',
    -17.5,
  ),
  dualLG27GM950BBlack: deskSpacingClamp(
    'dual_lg_27gm950b_ergotron_hx_dual_high_detail_black_screen',
    0,
  ),
  dualLG27GM950BCode: deskSpacingClamp(
    'dual_lg_27gm950b_ergotron_hx_dual_high_detail_code',
    0,
  ),
  dualLG27GM950BToedIn: deskSpacingClamp(
    'dual_lg_27gm950b_ergotron_hx_dual_high_detail_black_screen_toed_in_side_mount',
    -17,
  ),
  dualLG27GM950BFolded: deskSpacingClamp(
    'dual_lg_27gm950b_ergotron_hx_dual_folded_side_arm',
    -18,
  ),
  dualLG27GM950BFoldedIDEAgent: deskSpacingClamp(
    'dual_lg_27gm950b_ergotron_hx_dual_folded_side_arm_ide_agent',
    -18,
  ),
  asusPG32UCWMLG27GM950BPortrait: deskSpacingClamp(
    'asus_pg32ucwm_lg_27gm950b_portrait_hx_dual_folded_black_screen',
    -13,
  ),
  dualASUSPG32UCWMOff: deskSpacingClamp(
    'dual_asus_pg32ucwm_hx_dual_folded_black_screen',
    -17.5,
  ),
  dualASUSPG32UCWMMacOS: deskSpacingClamp(
    'dual_asus_pg32ucwm_hx_dual_depth_fixed_macos_workspace',
    -17.5,
  ),
  ergotronHXDualCrossbar: {
    ...deskSpacingClamp('ergotron_hx_dual_crossbar_black', 0),
    type: 'Misc',
  },
  dualProDisplayXDRFolded: deskSpacingClamp(
    'dual_pro_display_xdr_ergotron_hx_dual_folded_high_detail',
    -17.5,
  ),
  dualProDisplayXDRFoldedIDEAgent: deskSpacingClamp(
    'dual_pro_display_xdr_ergotron_hx_dual_folded_high_detail_ide_agent',
    -17.5,
  ),
  dualProDisplayXDRMacOSWorkspace: deskSpacingClamp(
    'dual_pro_display_xdr_ergotron_hx_dual_macos_workspace',
    -17.5,
  ),
  hftekTriple10Deg: deskSpacingClamp(
    'hftek_triple_monitor_stand_v2_refined',
    0,
    0.035 * metersToInches,
  ),
  hftekTriple20Deg: deskSpacingClamp(
    'hftek_triple_monitor_stand_v3_20deg',
    0,
    0.035 * metersToInches,
  ),
  hftekTripleMP230CN: deskSpacingClamp(
    'hftek_mp230c_n_triple_32_2x27_20deg',
    0,
    0.035 * metersToInches,
  ),
  hftekTieFighter15Deg: deskSpacingClamp(
    'tie_fighter_32_27_15deg',
    0,
    0.035 * metersToInches,
  ),
  hftekTieFighter25Deg: deskSpacingClamp(
    'tie_fighter_32_27_25deg',
    0,
    0.035 * metersToInches,
  ),
  hftekTieFighterBottomAligned: deskSpacingClamp(
    'tie_fighter_32_27_bottom_aligned',
    0,
    0.035 * metersToInches,
  ),
  hftekTieFighterScreensOff: deskSpacingClamp(
    'tie_fighter_32_27_screens_off',
    0,
    0.035 * metersToInches,
  ),
  hftekDual32And27Portrait: deskSpacingClamp(
    'dual_32_27_portrait',
    0,
    0.035 * metersToInches,
  ),
  ipadPro11MagicKeyboardOff: desktopLaptop('ipad_pro_11_magic_keyboard_v3_off'),
  ipadPro11MagicKeyboardOn: desktopLaptop('ipad_pro_11_magic_keyboard_v3_on'),
  macBookPro14Clamshell: desktopLaptop(
    'macbook_pro_14_space_grey_vertical_stand_logo_fixed',
    -60,
  ),
  macBookPro14Closed: desktopLaptop(
    'macbook_pro_14_space_grey_closed_logo_fixed',
  ),
  macBookPro14Open: desktopLaptop('macbook_pro_14_space_grey_open_logo_fixed'),
  thinkPadT14Gen6Open: desktopLaptop('lenovo_thinkpad_t14_gen6_open'),
  thinkPadT14Gen6Closed: desktopLaptop('lenovo_thinkpad_t14_gen6_closed'),
  thinkPadT14Gen6Vertical: desktopLaptop(
    'lenovo_thinkpad_t14_gen6_vertical_stand',
    -60,
  ),
  optimumSoftGreyDeskMat: deskSpacingModel(
    'optimum_inspired_soft_grey_deskmat',
    'Mousepad',
    [0, desktopY, -50],
    { deskRelative: true },
  ),
  stoneGreyDeskMat490x430: desktopMousepad('stone_grey_deskmat_490x430'),
  stoneGreyDeskMat500x500: desktopMousepad('stone_grey_deskmat_500x500'),
  stoneGreyDeskMat600x500: desktopMousepad('stone_grey_deskmat_600x500'),
  wallhackSP004Black: desktopMousepad('wallhack_sp004_black'),
  wallhackSP004StoneGrey: desktopMousepad('wallhack_sp004_stone_grey_custom'),
  wallhackSP004White: desktopMousepad('wallhack_sp004_white'),
  wallhackSP005Black: desktopMousepad('wallhack_sp005_black'),
  wallhackSP005StoneGrey: desktopMousepad('wallhack_sp005_stone_grey_custom'),
  wallhackSP005White: desktopMousepad('wallhack_sp005_white'),
  wallhackSY001Black: desktopMousepad('wallhack_sy001_black'),
  wallhackSY001StoneGrey: desktopMousepad('wallhack_sy001_stone_grey_custom'),
  gokLilyBlue: deskSpacingModel(
    'gok_lily_blue_gmk_modo_light',
    'Keyboard',
    [0, desktopY, -47],
    { deskRelative: true },
  ),
  caldigitTS5Plus: deskSpacingModel(
    'caldigit_ts5_plus_space_black_horizontal',
    'Misc',
    [18, desktopY, -61],
    { deskRelative: true },
  ),
  geonGlareTklCafeSilverBrass: deskSpacingModel(
    'glare_tkl_gmk_cafe_silver_brass',
    'Keyboard',
    [0, desktopY, -47],
    { deskRelative: true },
  ),
  geonGlareTklCafeBlackBrass: deskSpacingModel(
    'glare_tkl_gmk_cafe_black_brass',
    'Keyboard',
    [0, desktopY, -47],
    { deskRelative: true },
  ),
  geonGlareTklCafeBlackSilverBrass: deskSpacingModel(
    'glare_tkl_gmk_cafe_black_silver_brass',
    'Keyboard',
    [0, desktopY, -47],
    { deskRelative: true },
  ),
  geonGlare65RawSilver: deskSpacingModel(
    'geon_glare65_raw_silver_high_detail',
    'Keyboard',
    [0, desktopY, -47],
    { deskRelative: true },
  ),
  thorZoneNanoqRMoonstone: deskSpacingModel(
    'thor_zone_nanoq_r_moonstone',
    'Computer',
    [19, desktopY, -52],
    { deskRelative: true },
  ),
  appleStudioDisplay: {
    type: 'Monitor',
    position: [0, 31.2, -57],
    rotationY: 0,
    modelPath: 'GLTFs/monitors/16 9 monitor/apple_studio_display.glb',
    modelTransform: { scale: 39.37007874015748, position: [0, 0, 0] },
    dimensions: { imperial: '', metric: '' },
  },
  appleStudioDisplayFixed: deskSpacingMonitor(
    'apple_studio_display_fixed',
    0,
    desktopY,
    -57,
  ),
  appleStudioDisplayNoStand: deskSpacingMonitor(
    'apple_studio_display_fixed_no_stand',
    0,
    desktopY,
    -57,
  ),
  benqScreenBarHalo: {
    type: 'Misc',
    position: [0, 49.7, -57],
    rotationY: 0,
    modelPath: 'GLTFs/lamps/benq_screenbar_halo.glb',
    // Preserve the mounting origin; the cord hangs below the monitor light.
    modelTransform: {
      scale: 39.37007874015748,
      position: [0, 0, 0],
    },
    dimensions: { imperial: '', metric: '' },
  },
  macStudio: {
    type: 'Computer',
    position: [17, 31.2, -50],
    rotationY: 0,
    modelPath: 'GLTFs/computer towers/mac_studio.glb',
    modelTransform: {
      scale: 3.0183719107166445,
      position: [0, -0.10760460581387032, 0],
    },
    dimensions: { imperial: '', metric: '' },
  },
  modernDesk: {
    type: 'FurnitureDeskNoSelect',
    position: [0, 30.7, -53],
    rotationY: 1.5707963267948966,
    modelPath:
      'GLTFs/desks/standing desks/standing desk 1 - 23.8Dx51.7Wx30.3H.glb',
    dimensions: {
      imperial: '',
      metric: '',
    },
  },
  drawerDesk: {
    type: 'FurnitureDeskNoSelect',
    position: [0, 1, -38],
    rotationY: 3.141592653589793,
    modelPath: 'desks/regular_desk_1.glb',
    dimensions: {
      imperial: '',
      metric: '',
    },
  },
  standingDesk: {
    type: 'FurnitureDeskNoSelect',
    position: [0, 30, -51],
    rotationY: 4.71238898038469,
    modelPath:
      'GLTFs/desks/standing desks/standing desk 2 - 28.4Dx55Wx29.7H.glb',
    dimensions: {
      imperial: '',
      metric: '',
    },
  },
  linnmonDesk39: {
    type: 'FurnitureDeskNoSelect',
    position: [0, 31.2, -55],
    rotationY: 1.5707963267948966,
    modelPath: 'GLTFs/desks/linnmon desks/linnmon desk - 24Dx39Wx30.3H.glb',
    dimensions: {
      imperial: '',
      metric: '',
    },
  },
  linnmonDesk47: {
    type: 'FurnitureDeskNoSelect',
    position: [0, 31.2, -55],
    rotationY: 1.5707963267948966,
    modelPath: 'GLTFs/desks/linnmon desks/linnmon desk - 24Dx47Wx30.3H.glb',
    dimensions: {
      imperial: '',
      metric: '',
    },
  },
  linnmonDesk59: {
    type: 'FurnitureDeskNoSelect',
    position: [0, 31.2, -55],
    rotationY: 1.5707963267948966,
    modelPath: 'GLTFs/desks/linnmon desks/linnmon desk - 24Dx59Wx30.3H.glb',
    dimensions: {
      imperial: '',
      metric: '',
    },
  },
  alexDesk61: {
    type: 'FurnitureDeskNoSelect',
    position: [0, 29, -50],
    rotationY: 4.71238898038469,
    modelPath: 'GLTFs/desks/alex desks/alex desk - 40Dx61Wx28.7H.glb',
    dimensions: {
      imperial: '',
      metric: '',
    },
  },
  alexDesk67: {
    type: 'FurnitureDeskNoSelect',
    position: [0, 29, -50],
    rotationY: 4.71238898038469,
    modelPath: 'GLTFs/desks/alex desks/alex desk - 31Dx67Wx28.7H.glb',
    dimensions: {
      imperial: '',
      metric: '',
    },
  },
  alexDesk79: {
    type: 'FurnitureDeskNoSelect',
    position: [0, 29, -50],
    rotationY: 4.71238898038469,
    modelPath: 'GLTFs/desks/alex desks/alex desk - 24Dx79Wx28.7H.glb',
    dimensions: {
      imperial: '',
      metric: '',
    },
  },
  bekantLShapedLeft: {
    type: 'FurnitureDeskNoSelect',
    position: [0, 31, -55],
    rotationY: 4.71238898038469,
    modelPath: 'GLTFs/desks/L shaped desks/L shaped desk left.glb',
    dimensions: {
      imperial: '',
      metric: '',
    },
  },
  bekantLShapedRight: {
    type: 'FurnitureDeskNoSelect',
    position: [0, 31, -55],
    rotationY: 4.71238898038469,
    modelPath: 'GLTFs/desks/L shaped desks/L shaped desk right.glb',
    dimensions: {
      imperial: '',
      metric: '',
    },
  },
  customDesk: {
    type: 'FurniturePrimitiveBoxDeskNoSelect',
    position: [0, 30.2, -53],
    rotationY: 0,
    modelPath: null,
    dimensions: {
      imperial: '',
      metric: '',
    },
  },
  small16x9Monitor22: {
    type: 'monitor',
    position: [0, 31.300000000000004, -57],
    rotationY: 4.71238898038469,
    modelPath: 'GLTFs/monitors/16 9 monitor/16_9 monitor 3 22in.glb',
    dimensions: {
      imperial: '22"',
      metric: '58.42cm',
    },
  },
  small16x9Monitor23: {
    type: 'monitor',
    position: [0, 31.300000000000004, -57],
    rotationY: 4.71238898038469,
    modelPath: 'GLTFs/monitors/16 9 monitor/16_9 monitor 3 23in.glb',
    dimensions: {
      imperial: '23"',
      metric: '60.96cm',
    },
  },
  small16x9Monitor24: {
    type: 'monitor',
    position: [0, 31.300000000000004, -57],
    rotationY: 4.71238898038469,
    modelPath: 'GLTFs/monitors/16 9 monitor/16_9 monitor 3 24in.glb',
    dimensions: {
      imperial: '24"',
      metric: '60.96cm',
    },
  },
  small16x9Monitor25: {
    type: 'monitor',
    position: [0, 31.300000000000004, -57],
    rotationY: 4.71238898038469,
    modelPath: 'GLTFs/monitors/16 9 monitor/16_9 monitor 3 25in.glb',
    dimensions: {
      imperial: '25"',
      metric: '63.5cm',
    },
  },
  small16x9Monitor27: {
    type: 'monitor',
    position: [0, 31.300000000000004, -57],
    rotationY: 4.71238898038469,
    modelPath: 'GLTFs/monitors/16 9 monitor/16_9 monitor 3 27in.glb',
    dimensions: {
      imperial: '27"',
      metric: '68.58cm',
    },
  },
  small16x9Monitor28: {
    type: 'monitor',
    position: [0, 31.300000000000004, -57],
    rotationY: 4.71238898038469,
    modelPath: 'GLTFs/monitors/16 9 monitor/16_9 monitor 3 28in.glb',
    dimensions: {
      imperial: '28"',
      metric: '71.12cm',
    },
  },
  small16x9Monitor31: {
    type: 'monitor',
    position: [0, 31.300000000000004, -57],
    rotationY: 4.71238898038469,
    modelPath: 'GLTFs/monitors/16 9 monitor/16_9 monitor 3 31.5in.glb',
    dimensions: {
      imperial: '31.5"',
      metric: '80.01cm',
    },
  },
  small16x9Monitor22NoStand: {
    type: 'monitor',
    position: [0, 43.6, -57],
    rotationY: 4.71238898038469,
    modelPath:
      'GLTFs/monitors/16 9 monitors no stand/16_9 monitor 3 22in no stand.glb',
    dimensions: {
      imperial: '22"',
      metric: '56cm',
    },
  },
  small16x9Monitor23NoStand: {
    type: 'monitor',
    position: [0, 43.6, -57],
    rotationY: 4.71238898038469,
    modelPath:
      'GLTFs/monitors/16 9 monitors no stand/16_9 monitor 3 23in no stand.glb',
    dimensions: {
      imperial: '23"',
      metric: '58cm',
    },
  },
  small16x9Monitor24NoStand: {
    type: 'monitor',
    position: [0, 43.6, -57],
    rotationY: 4.71238898038469,
    modelPath:
      'GLTFs/monitors/16 9 monitors no stand/16_9 monitor 3 24in no stand.glb',
    dimensions: {
      imperial: '24"',
      metric: '61cm',
    },
  },
  small16x9Monitor25NoStand: {
    type: 'monitor',
    position: [0, 43.6, -57],
    rotationY: 4.71238898038469,
    modelPath:
      'GLTFs/monitors/16 9 monitors no stand/16_9 monitor 3 25in no stand.glb',
    dimensions: {
      imperial: '25"',
      metric: '64cm',
    },
  },
  small16x9Monitor27NoStand: {
    type: 'monitor',
    position: [0, 43.6, -57],
    rotationY: 4.71238898038469,
    modelPath:
      'GLTFs/monitors/16 9 monitors no stand/16_9 monitor 3 27in no stand.glb',
    dimensions: {
      imperial: '27"',
      metric: '69cm',
    },
  },
  small16x9Monitor28NoStand: {
    type: 'monitor',
    position: [0, 43.6, -57],
    rotationY: 4.71238898038469,
    modelPath:
      'GLTFs/monitors/16 9 monitors no stand/16_9 monitor 3 28in no stand.glb',
    dimensions: {
      imperial: '28"',
      metric: '71cm',
    },
  },
  small16x9Monitor31NoStand: {
    type: 'monitor',
    position: [0, 43.6, -57],
    rotationY: 4.71238898038469,
    modelPath:
      'GLTFs/monitors/16 9 monitors no stand/16_9 monitor 3 31.5in no stand.glb',
    dimensions: {
      imperial: '31.5"',
      metric: '80cm',
    },
  },
  largeCurved16x9Monitor25: {
    type: 'monitor',
    position: [0, 31.200000000000003, -59.5],
    rotationY: 4.71238898038469,
    modelPath:
      'GLTFs/monitors/16 9 curved monitors/curved 16 9 monitor 25in.glb',
    dimensions: {
      imperial: '25"',
      metric: '64cm',
    },
  },
  largeCurved16x9Monitor27: {
    type: 'monitor',
    position: [0, 31.200000000000003, -59.5],
    rotationY: 4.71238898038469,
    modelPath:
      'GLTFs/monitors/16 9 curved monitors/curved 16 9 monitor 27in.glb',
    dimensions: {
      imperial: '27"',
      metric: '69cm',
    },
  },
  largeCurved16x9Monitor31: {
    type: 'monitor',
    position: [0, 31.200000000000003, -59.5],
    rotationY: 4.71238898038469,
    modelPath:
      'GLTFs/monitors/16 9 curved monitors/curved 16 9 monitor 31.5in.glb',
    dimensions: {
      imperial: '31.5"',
      metric: '80cm',
    },
  },
  largeCurved16x9Monitor34: {
    type: 'monitor',
    position: [0, 31.200000000000003, -59.5],
    rotationY: 4.71238898038469,
    modelPath:
      'GLTFs/monitors/16 9 curved monitors/curved 16 9 monitor 34in.glb',
    dimensions: {
      imperial: '34"',
      metric: '102cm',
    },
  },
  largeCurved16x9Monitor25NoStand: {
    type: 'monitor',
    position: [0, 43.6, -59.5],
    rotationY: 4.71238898038469,
    modelPath:
      'GLTFs/monitors/16 9 curved monitors no stand/curved 16 9 monitor 25in no stand.glb',
    dimensions: {
      imperial: '25"',
      metric: '64cm',
    },
  },
  largeCurved16x9Monitor27NoStand: {
    type: 'monitor',
    position: [0, 43.6, -59.5],
    rotationY: 4.71238898038469,
    modelPath:
      'GLTFs/monitors/16 9 curved monitors no stand/curved 16 9 monitor  27in.glb',
    dimensions: {
      imperial: '27"',
      metric: '69cm',
    },
  },
  largeCurved16x9Monitor31NoStand: {
    type: 'monitor',
    position: [0, 43.6, -59.5],
    rotationY: 4.71238898038469,
    modelPath:
      'GLTFs/monitors/16 9 curved monitors no stand/curved large 16 9 monitor 31.5in no stand.glb',
    dimensions: {
      imperial: '31.5"',
      metric: '80cm',
    },
  },
  largeCurved16x9Monitor34NoStand: {
    type: 'monitor',
    position: [0, 43.6, -59.5],
    rotationY: 4.71238898038469,
    modelPath:
      'GLTFs/monitors/16 9 curved monitors no stand/curved large 16 9 monitor 34in no stand.glb',
    dimensions: {
      imperial: '34"',
      metric: '86cm',
    },
  },
  curved21x9Monitor30: {
    type: 'Monitor',
    position: [0, 31.300000000000004, -60.5],
    rotationY: 0,
    modelPath:
      'GLTFs/monitors/21 9 curved monitors/Ultrwide Monitor 1 30in.glb',
    dimensions: {
      imperial: '30"',
      metric: '76cm',
    },
  },
  curved21x9Monitor34: {
    type: 'Monitor',
    position: [0, 31.300000000000004, -60.5],
    rotationY: 0,
    modelPath:
      'GLTFs/monitors/21 9 curved monitors/Ultrwide Monitor 1 34in.glb',
    dimensions: {
      imperial: '34"',
      metric: '86cm',
    },
  },
  curved21x9Monitor38: {
    type: 'Monitor',
    position: [0, 31.300000000000004, -60.5],
    rotationY: 0,
    modelPath:
      'GLTFs/monitors/21 9 curved monitors/Ultrwide Monitor 1 38in.glb',
    dimensions: {
      imperial: '38"',
      metric: '97cm',
    },
  },
  curved21x9Monitor30NoStand: {
    type: 'Monitor',
    position: [0, 43.6, -60.5],
    rotationY: 0,
    modelPath:
      'GLTFs/monitors/21 9 curved monitors no stand/Ultrwide Monitor 1 30in no stand.glb',
    dimensions: {
      imperial: '30"',
      metric: '76cm',
    },
  },
  curved21x9Monitor34NoStand: {
    type: 'Monitor',
    position: [0, 43.6, -60.5],
    rotationY: 0,
    modelPath:
      'GLTFs/monitors/21 9 curved monitors no stand/Ultrwide Monitor 1 34in no stand.glb',
    dimensions: {
      imperial: '34"',
      metric: '86cm',
    },
  },
  curved21x9Monitor38NoStand: {
    type: 'Monitor',
    position: [0, 43.6, -60.5],
    rotationY: 0,
    modelPath:
      'GLTFs/monitors/21 9 curved monitors no stand/Ultrwide Monitor 1 38in no stand.glb',
    dimensions: {
      imperial: '38"',
      metric: '97cm',
    },
  },
  curved32x9Monitor43: {
    type: 'Monitor',
    position: [0, 31.300000000000004, -56.8],
    rotationY: 1.5707963267948966,
    modelPath: 'GLTFs/monitors/32 9 monitors/32_9 monitor 43.4in.glb',
    dimensions: {
      imperial: '43.4"',
      metric: '110cm',
    },
  },
  curved32x9Monitor49: {
    type: 'Monitor',
    position: [0, 31.300000000000004, -56.8],
    rotationY: 1.5707963267948966,
    modelPath: 'GLTFs/monitors/32 9 monitors/32_9 monitor 49in.glb',
    dimensions: {
      imperial: '49"',
      metric: '124cm',
    },
  },
  curved32x9Monitor43NoStand: {
    type: 'Monitor',
    position: [0, 43.6, -56.8],
    rotationY: 1.5707963267948966,
    modelPath: 'GLTFs/monitors/32 9 monitors no stand/32_9 monitor 43.4in.glb',
    dimensions: {
      imperial: '43.4"',
      metric: '110cm',
    },
  },
  curved32x9Monitor49NoStand: {
    type: 'Monitor',
    position: [0, 43.6, -56.8],
    rotationY: 1.5707963267948966,
    modelPath: 'GLTFs/monitors/32 9 monitors no stand/32_9 monitor 49in.glb',
    dimensions: {
      imperial: '49"',
      metric: '124cm',
    },
  },
  flat21x9Monitor25: {
    type: 'Monitor',
    position: [0, 31.300000000000004, -59],
    rotationY: 4.71238898038469,
    modelPath:
      'GLTFs/monitors/21 9 monitors/21 9 monitor 2 non curved 25in.glb',
    dimensions: {
      imperial: '25"',
      metric: '64cm',
    },
  },
  flat21x9Monitor29: {
    type: 'Monitor',
    position: [0, 31.300000000000004, -59],
    rotationY: 4.71238898038469,
    modelPath:
      'GLTFs/monitors/21 9 monitors/21 9 monitor 2 non curved 29in.glb',
    dimensions: {
      imperial: '29"',
      metric: '74cm',
    },
  },
  flat21x9Monitor34: {
    type: 'Monitor',
    position: [0, 31.300000000000004, -59],
    rotationY: 4.71238898038469,
    modelPath:
      'GLTFs/monitors/21 9 monitors/21 9 monitor 2 non curved 34in.glb',
    dimensions: {
      imperial: '34"',
      metric: '86cm',
    },
  },
  flat21x9Monitor25NoStand: {
    type: 'Monitor',
    position: [0, 43.6, -59],
    rotationY: 4.71238898038469,
    modelPath:
      'GLTFs/monitors/21 9 monitors no stand/21 9 monitor 2 non curved 25in no stand.glb',
    dimensions: {
      imperial: '25"',
      metric: '64cm',
    },
  },
  flat21x9Monitor29NoStand: {
    type: 'Monitor',
    position: [0, 43.6, -59],
    rotationY: 4.71238898038469,
    modelPath:
      'GLTFs/monitors/21 9 monitors no stand/21 9 monitor 2 non curved 29in no stand.glb',
    dimensions: {
      imperial: '29"',
      metric: '74cm',
    },
  },

  appleStudioPro: {
    type: 'Monitor',
    position: [0, 31.2, -57],
    rotationY: 0,
    modelPath: 'GLTFs/monitors/16 9 monitor/apple_pro_display_xdr.glb',
    // This download uses meters and an origin above the bottom of its stand.
    modelTransform: {
      scale: 39.37007874015748,
      position: [0, 15.17865905476196, 0],
    },
    dimensions: {
      imperial: '32"',
      metric: '81.28cm',
    },
  },
  flat21x9Monitor34NoStand: {
    type: 'Monitor',
    position: [0, 43.6, -59],
    rotationY: 4.71238898038469,
    modelPath:
      'GLTFs/monitors/21 9 monitors no stand/21 9 monitor 2 non curved 34in no stand.glb',
    dimensions: {
      imperial: '34"',
      metric: '86cm',
    },
  },
  default60PercentKeyboardAllGrey: {
    type: 'Keyboard',
    position: [-3, 31.35, -50],
    rotationY: 4.71238898038469,
    modelPath: 'GLTFs/keyboards/60 keyboards/60 Keyboard 1 allGrey.glb',
    dimensions: {
      imperial: '4.3" L x 12" W x 1.4" H',
      metric: '11cm L x 30cm W x 4cm ',
    },
  },
  default60PercentKeyboardAllWhite: {
    type: 'Keyboard',
    position: [-3, 31.35, -50],
    rotationY: 4.71238898038469,
    modelPath: 'GLTFs/keyboards/60 keyboards/60 Keyboard 1 allWhite.glb',
    dimensions: {
      imperial: '4.3" L x 12" W x 1.4" H',
      metric: '11cm L x 30cm W x 4cm ',
    },
  },
  default60PercentKeyboardMinimalist: {
    type: 'Keyboard',
    position: [-3, 31.35, -50],
    rotationY: 4.71238898038469,
    modelPath: 'GLTFs/keyboards/60 keyboards/60 Keyboard 1 minimalist 1.glb',
    dimensions: {
      imperial: '4.3" L x 12" W x 1.4" H',
      metric: '11cm L x 30cm W x 4cm ',
    },
  },
  default60PercentKeyboardNightrunner: {
    type: 'Keyboard',
    position: [-3, 31.35, -50],
    rotationY: 4.71238898038469,
    modelPath: 'GLTFs/keyboards/60 keyboards/60 Keyboard 1 nightrunner.glb',
    dimensions: {
      imperial: '4.3" L x 12" W x 1.4" H',
      metric: '11cm L x 30cm W x 4cm ',
    },
  },
  default60PercentKeyboardOBW: {
    type: 'Keyboard',
    position: [-3, 31.35, -50],
    rotationY: 4.71238898038469,
    modelPath: 'GLTFs/keyboards/60 keyboards/60 Keyboard 1 obw.glb',
    dimensions: {
      imperial: '4.3" L x 12" W x 1.4" H',
      metric: '11cm L x 30cm W x 4cm ',
    },
  },
  default60PercentKeyboardWGR: {
    type: 'Keyboard',
    position: [-3, 31.35, -50],
    rotationY: 4.71238898038469,
    modelPath: 'GLTFs/keyboards/60 keyboards/60 Keyboard 1 wgr.glb',
    dimensions: {
      imperial: '4.3" L x 12" W x 1.4" H',
      metric: '11cm L x 30cm W x 4cm ',
    },
  },
  default60PercentKeyboardYPGrad: {
    type: 'Keyboard',
    position: [-3, 31.35, -50],
    rotationY: 4.71238898038469,
    modelPath: 'GLTFs/keyboards/60 keyboards/60 Keyboard 1 ypGrad.glb',
    dimensions: {
      imperial: '4.3" L x 12" W x 1.4" H',
      metric: '11cm L x 30cm W x 4cm ',
    },
  },
  '75PercentKeyboardAllGrey': {
    type: 'Keyboard',
    position: [-4, 31.35, -50],
    rotationY: 4.71238898038469,
    modelPath: 'GLTFs/keyboards/60 keyboards/60 Keyboard 2 allGrey.glb',
    dimensions: {
      imperial: '4.3" L x 12.5" W x 1.4" H',
      metric: '11cm L x 32cm W x 4cm ',
    },
  },
  '75PercentKeyboardAllWhite': {
    type: 'Keyboard',
    position: [-4, 31.35, -50],
    rotationY: 4.71238898038469,
    modelPath: 'GLTFs/keyboards/60 keyboards/60 Keyboard 2 allWhite.glb',
    dimensions: {
      imperial: '4.3" L x 12.5" W x 1.4" H',
      metric: '11cm L x 32cm W x 4cm ',
    },
  },
  '75PercentKeyboardMinimalist': {
    type: 'Keyboard',
    position: [-4, 31.35, -50],
    rotationY: 4.71238898038469,
    modelPath: 'GLTFs/keyboards/60 keyboards/60 Keyboard 2 minimalist.glb',
    dimensions: {
      imperial: '4.3" L x 12.5" W x 1.4" H',
      metric: '11cm L x 32cm W x 4cm ',
    },
  },
  '75PercentKeyboardNightrunner': {
    type: 'Keyboard',
    position: [-4, 31.35, -50],
    rotationY: 4.71238898038469,
    modelPath: 'GLTFs/keyboards/60 keyboards/60 Keyboard 2 nightRunner.glb',
    dimensions: {
      imperial: '4.3" L x 12.5" W x 1.4" H',
      metric: '11cm L x 32cm W x 4cm ',
    },
  },
  '75PercentKeyboardOBW': {
    type: 'Keyboard',
    position: [-4, 31.35, -50],
    rotationY: 4.71238898038469,
    modelPath: 'GLTFs/keyboards/60 keyboards/60 Keyboard 2 obw.glb',
    dimensions: {
      imperial: '4.3" L x 12.5" W x 1.4" H',
      metric: '11cm L x 32cm W x 4cm ',
    },
  },
  '75PercentKeyboardWGR': {
    type: 'Keyboard',
    position: [-4, 31.35, -50],
    rotationY: 4.71238898038469,
    modelPath: 'GLTFs/keyboards/60 keyboards/60 Keyboard 2 wgr.glb',
    dimensions: {
      imperial: '4.3" L x 12.5" W x 1.4" H',
      metric: '11cm L x 32cm W x 4cm ',
    },
  },
  '75PercentKeyboard8008': {
    type: 'Keyboard',
    position: [-4, 31.35, -50],
    rotationY: 4.71238898038469,
    modelPath: 'GLTFs/keyboards/60 keyboards/60 Keyboard 2 8008.glb',
    dimensions: {
      imperial: '4.3" L x 12.5" W x 1.4" H',
      metric: '11cm L x 32cm W x 4cm ',
    },
  },
  defaultFullKeyboardAllGrey: {
    type: 'Keyboard',
    position: [-6, 31.35, -49],
    rotationY: 4.71238898038469,
    modelPath:
      'GLTFs/keyboards/full size keyboards/full size keyboard allGrey.glb',
    dimensions: {
      imperial: '5.5" L x 18" W x 1.5" H',
      metric: '14cm L x 46cm W x 4cm ',
    },
  },
  defaultFullKeyboardAllWhite: {
    type: 'Keyboard',
    position: [-6, 31.35, -49],
    rotationY: 4.71238898038469,
    modelPath:
      'GLTFs/keyboards/full size keyboards/full size keyboard white.glb',
    dimensions: {
      imperial: '5.5" L x 18" W x 1.5" H',
      metric: '14cm L x 46cm W x 4cm ',
    },
  },
  defaultFullKeyboardNightrunner: {
    type: 'Keyboard',
    position: [-6, 31.35, -49],
    rotationY: 4.71238898038469,
    modelPath:
      'GLTFs/keyboards/full size keyboards/full size keyboard nightRunner.glb',
    dimensions: {
      imperial: '5.5" L x 18" W x 1.5" H',
      metric: '14cm L x 46cm W x 4cm ',
    },
  },
  defaultFullKeyboardWGR: {
    type: 'Keyboard',
    position: [-6, 31.35, -49],
    rotationY: 4.71238898038469,
    modelPath: 'GLTFs/keyboards/full size keyboards/full size keyboard wgr.glb',
    dimensions: {
      imperial: '5.5" L x 18" W x 1.5" H',
      metric: '14cm L x 46cm W x 4cm ',
    },
  },
  defaultFullKeyboardOBW: {
    type: 'Keyboard',
    position: [-6, 31.35, -49],
    rotationY: 4.71238898038469,
    modelPath: 'GLTFs/keyboards/full size keyboards/full size keyboard obw.glb',
    dimensions: {
      imperial: '5.5" L x 18" W x 1.5" H',
      metric: '14cm L x 46cm W x 4cm ',
    },
  },
  defaultFullKeyboardYPGrade: {
    type: 'Keyboard',
    position: [-6, 31.35, -49],
    rotationY: 4.71238898038469,
    modelPath:
      'GLTFs/keyboards/full size keyboards/full size keyboard ypGrad.glb',
    dimensions: {
      imperial: '5.5" L x 18" W x 1.5" H',
      metric: '14cm L x 46cm W x 4cm ',
    },
  },
  TKLKeyboardAllGrey: {
    type: 'Keyboard',
    position: [-5, 31.35, -49],
    rotationY: 4.71238898038469,
    modelPath: 'GLTFs/keyboards/tkl keyboards/tkl keyboard allGrey.glb',
    dimensions: {
      imperial: '',
      metric: '',
    },
  },
  TKLKeyboardAllWhite: {
    type: 'Keyboard',
    position: [-5, 31.35, -49],
    rotationY: 4.71238898038469,
    modelPath: 'GLTFs/keyboards/tkl keyboards/tkl keyboard allWhite.glb',
    dimensions: {
      imperial: '',
      metric: '',
    },
  },
  TKLKeyboardOBW: {
    type: 'Keyboard',
    position: [-5, 31.35, -49],
    rotationY: 4.71238898038469,
    modelPath: 'GLTFs/keyboards/tkl keyboards/tkl keyboard obw.glb',
    dimensions: {
      imperial: '',
      metric: '',
    },
  },
  TKLKeyboardWGR: {
    type: 'Keyboard',
    position: [-5, 31.35, -49],
    rotationY: 4.71238898038469,
    modelPath: 'GLTFs/keyboards/tkl keyboards/tkl keyboard wgr.glb',
    dimensions: {
      imperial: '',
      metric: '',
    },
  },
  TKLKeyboardYGB: {
    type: 'Keyboard',
    position: [-5, 31.35, -49],
    rotationY: 4.71238898038469,
    modelPath: 'GLTFs/keyboards/tkl keyboards/tkl keyboard ygb.glb',
    dimensions: {
      imperial: '',
      metric: '',
    },
  },
  TKLKeyboardYPGrade: {
    type: 'Keyboard',
    position: [-5, 31.35, -49],
    rotationY: 4.71238898038469,
    modelPath: 'GLTFs/keyboards/tkl keyboards/tkl keyboard ypGrad.glb',
    dimensions: {
      imperial: '',
      metric: '',
    },
  },
  TKLKeyboard8008: {
    type: 'Keyboard',
    position: [-5, 31.35, -49],
    rotationY: 4.71238898038469,
    modelPath: 'GLTFs/keyboards/tkl keyboards/tkl keyboard 8008.glb',
    dimensions: {
      imperial: '',
      metric: '',
    },
  },
  mediumRGBMousepad: {
    type: 'Mousepad',
    position: [12, 31.25, -50],
    rotationY: 4.71238898038469,
    modelPath: 'mousepads/medium_rgb_mousepad.glb',
    dimensions: {
      imperial: '',
      metric: '',
    },
  },
  QCKSmall: {
    type: 'Mousepad',
    position: [9, 31.25, -50],
    rotationY: 1.5707963267948966,
    modelPath: 'GLTFs/mice and mousepads/small qck mousepad - 8.4Dx9.8W.glb',
    dimensions: {
      imperial: '8.4" L x 9.8" W',
      metric: '21cm L x 25cm',
    },
  },
  QCKMedium: {
    type: 'Mousepad',
    position: [9, 31.25, -50],
    rotationY: 1.5707963267948966,
    modelPath: 'GLTFs/mice and mousepads/medium qck mousepad - 10.6Dx12.6W.glb',
    dimensions: {
      imperial: '10.6" L x 12.6" W',
      metric: '27cm L x 32cm',
    },
  },
  QCKLarge: {
    type: 'Mousepad',
    position: [9, 31.25, -53],
    rotationY: 1.5707963267948966,
    modelPath: 'GLTFs/mice and mousepads/large qck mousepad - 15.7Dx17.7W.glb',
    dimensions: {
      imperial: '15.7" L x 17.7" W',
      metric: '40cm L x 45cm',
    },
  },
  QCKXXL: {
    type: 'Mousepad',
    position: [1, 31.35, -52],
    rotationY: 3.141592653589793,
    modelPath: 'GLTFs/mice and mousepads/qck mousepad XXL.glb',
    dimensions: {
      imperial: '15.7" L x 17.7" W',
      metric: '40cm L x 45cm',
    },
  },
  defaultMouse: {
    type: 'Mouse',
    position: [9, 31.2, -50],
    rotationY: 3.141592653589793,
    modelPath: 'GLTFs/mice and mousepads/mouse 1 - 4.1Dx2.2Wx1.6H.glb',
    dimensions: {
      imperial: '4.1" L x 2.2" W x 1.6" H',
      metric: '10cm L x 6cm W x 4cm ',
    },
  },
  MXMaster3: {
    type: 'Mouse',
    position: [9, 31.2, -50],
    rotationY: 1.5707963267948966,
    modelPath: 'GLTFs/mice and mousepads/mouse 2 - 4.9Dx3.5Wx2H.glb',
    dimensions: {
      imperial: '4.9" L x 43.5" W x 2" H',
      metric: '12cm L x 110cm W x 5cm ',
    },
  },
  deskSpacingSpeakerPrimary: {
    type: 'Speaker',
    position: [-18, 31.3, -57],
    rotationY: -1.5707963267948966,
    modelPath: 'GLTFs/speakers/speakers 1 primary - 7.4Dx5.8Wx9.5H.glb',
    dimensions: {
      imperial: '7.4" L x 5.8" W x 9.5" H',
      metric: '19cm L x 15cm W x 24cm',
    },
  },
  deskSpacingSpeakerSecondary: {
    type: 'Speaker',
    position: [18, 31.3, -57],
    rotationY: -1.5707963267948966,
    modelPath: 'GLTFs/speakers/speakers 1 secondary - 7.4Dx5.8Wx9.5H.glb',
    dimensions: {
      imperial: '7.4" L x 5.8" W x 9.5" H',
      metric: '19cm L x 15cm W x 24cm',
    },
  },
  deskSpacingSoundBar: {
    type: 'Speaker',
    position: [0, 31.33, -53],
    rotationY: 1.5707963267948966,
    modelPath: 'GLTFs/speakers/speaker bar 1 - 2.5Dx16Wx2.8H.glb',
    dimensions: {
      imperial: '2.5" L x 16" W x 2.8" H',
      metric: '6cm L x 41cm W x 7cm ',
    },
  },
  studioMonitorSpeakerPrimary: {
    type: 'Speaker',
    position: [-18, 31.3, -57],
    rotationY: -1.5707963267948966,
    modelPath: 'GLTFs/speakers/speakers 2 primary - 8.3Dx7.3Wx10.3H.glb',
    dimensions: {
      imperial: '8.3" L x 7.3" W x 10.3" H',
      metric: '21cm L x 19cm W x 26cm',
    },
  },
  studioMonitorSpeakerSecondary: {
    type: 'Speaker',
    position: [18, 31.3, -57],
    rotationY: -1.5707963267948966,
    modelPath: 'GLTFs/speakers/speakers 2 secondary - 8.3Dx7.3Wx10.3H.glb',
    dimensions: {
      imperial: '8.3" L x 7.3" W x 10.3" H',
      metric: '21cm L x 19cm W x 26cm',
    },
  },
  yetiUSBMic: {
    type: 'Speaker',
    position: [-20, 31.3, -50],
    rotationY: -1.5707963267948966,
    modelPath: 'GLTFs/music objects/blue yeti.glb',
    dimensions: {
      imperial: '',
      metric: '',
    },
  },
  audioInterface: {
    type: 'Speaker',
    position: [-20, 31.3, -58],
    rotationY: -1.5707963267948966,
    modelPath: 'GLTFs/music objects/audio interface.glb',
    dimensions: {
      imperial: '',
      metric: '',
    },
  },
  modernLaptop13: {
    type: 'Laptop',
    position: [-17, 31.44, -55],
    rotationY: -1.5707963267948966,
    modelPath: 'GLTFs/laptops/13 inch laptop.glb',
    dimensions: {
      imperial: '',
      metric: '',
    },
  },
  modernLaptop15: {
    type: 'Laptop',
    position: [-17, 31.44, -55],
    rotationY: -1.5707963267948966,
    modelPath: 'GLTFs/laptops/15 inch laptop.glb',
    dimensions: {
      imperial: '',
      metric: '',
    },
  },
  modernLaptop17: {
    type: 'Laptop',
    position: [-17, 31.44, -55],
    rotationY: -1.5707963267948966,
    modelPath: 'GLTFs/laptops/17 inch laptop.glb',
    dimensions: {
      imperial: '',
      metric: '',
    },
  },
  modernComputerTower: {
    type: 'Computer',
    position: [18, 31.7, -50],
    rotationY: 1.5707963267948966,
    modelPath: 'GLTFs/computer towers/desktop - 8.27Wx16.5Dx19.5H.glb',
    dimensions: {
      imperial: '8.3" L x 16.5" W x 19.5" H',
      metric: '21cm L x 42cm W x 50cm ',
    },
  },
  miniITXTower: {
    type: 'Computer',
    position: [18, 31.7, -50],
    rotationY: 0,
    modelPath: 'GLTFs/computer towers/desktop 2 small - 16.7Dx13.6Wx14.3H.glb',
    dimensions: {
      imperial: '16.7" L x 13.6" W x 14.3" H',
      metric: '42cm L x 35cm W x 36cm ',
    },
  },
  regularBook: {
    type: 'Misc',
    position: [-70, -22.58, -32],
    rotationY: 3.141592653589793,
    modelPath: 'GLTFs/YYadditional decorations/book.glb',
    dimensions: {
      imperial: '',
      metric: '',
    },
  },
  coffeeCup: {
    type: 'Misc',
    position: [51, 31.39, -50],
    rotationY: 0,
    modelPath: 'GLTFs/YYadditional decorations/coffee cup.glb',
    dimensions: {
      imperial: '',
      metric: '',
    },
  },
  MIDIKeyboard: {
    type: 'Misc',
    position: [-20, 31.23, -50],
    rotationY: 4.71238898038469,
    modelPath:
      'GLTFs/YYadditional decorations/midi keyboard 1 - 7.1Dx12.5Wx1.5H.glb',
    dimensions: {
      imperial: '7.1" L x 12.5" W x 1.5" H',
      metric: '18cm L x 32cm W x 4cm ',
    },
  },
  basicLamp: {
    type: 'Misc',
    position: [30, 31.14, -50],
    rotationY: 4.71238898038469,
    modelPath: 'GLTFs/lamps/lamp 1 - 8Dx5Wx9.7H.glb',
    dimensions: {
      imperial: '8" L x 5" W x 9.7" H',
      metric: '20cm L x 13cm W x 25cm ',
    },
  },
  modernLamp: {
    type: 'Misc',
    position: [30, 31.150000000000002, -50],
    rotationY: 4.71238898038469,
    modelPath: 'GLTFs/lamps/lamp 2 - 10.2Dx4Wx8.3H.glb',
    dimensions: {
      imperial: '10.2" L x 4" W x 8.3" H',
      metric: '26cm L x 10cm W x 21cm ',
    },
  },
  modernOfficeChair: {
    type: 'FurnitureChair',
    position: [0, 2.8, -50],
    rotationY: 4.71238898038469,
    modelPath: 'GLTFs/chairs/office chair - 46.6Dx33.2Wx32.1H.glb',
    dimensions: {
      imperial: '10.2" L x 4" W x 8.3" H',
      metric: '26cm L x 10cm W x 21cm ',
    },
  },
  simpleChair: {
    type: 'FurnitureChair',
    position: [0, 2.8, -50],
    rotationY: 3.141592653589793,
    modelPath: 'GLTFs/chairs/simple chair - 36.9Dx14.5Wx18.5H.glb',
    dimensions: {
      imperial: '10.2" L x 4" W x 8.3" H',
      metric: '26cm L x 10cm W x 21cm ',
    },
  },
  gamingChair: {
    type: 'FurnitureChair',
    position: [0, 3.5, -40],
    rotationY: 1.5707963267948966,
    modelPath: 'GLTFs/chairs/gaming chair.glb',
    dimensions: {
      imperial: '10.2" L x 4" W x 8.3" H',
      metric: '26cm L x 10cm W x 21cm ',
    },
  },
};

export const textures = {
  lightAlderwood: 'textures/alderFineWoodTexture.jpg',
  darkWalnut: 'textures/darkWalnut.jpg',
  italianOak: 'textures/italianOak.jpg',
  zebranoWood: 'textures/zebranoWood.jpg',
  darkParquet: 'textures/darkParquet.jpg',
  lightParquetNORM: 'textures/lightParquetNORM.jpg',
};

export const deskOffsets = {
  magazinFrb160x80LightGrey: magazinFrbDeskOffset,
  magazinFrb160x80MediumGrey: magazinFrbDeskOffset,
  magazinFrb160x80Charcoal: magazinFrbDeskOffset,
  magazinFrb180x80LightGrey: magazinFrbDeskOffset,
  magazinFrb180x80MediumGrey: magazinFrbDeskOffset,
  magazinFrb180x80Charcoal: magazinFrbDeskOffset,
  linoleumTabletop160x80Mushroom:
    gertonBottomY + 0.027 * metersToInches - desktopY,
  linoleumTabletop160x80Olive:
    gertonBottomY + 0.027 * metersToInches - desktopY,
  linoleumTabletop180x80Mushroom:
    gertonBottomY + 0.027 * metersToInches - desktopY,
  linoleumTabletop180x80PebbleGrey:
    gertonBottomY + 0.027 * metersToInches - desktopY,

  ikeaGertonBeech: gertonBottomY + 0.029 * metersToInches - desktopY,
  modernDesk: 0,
  drawerDesk: 10,
  standingDesk: -0.62,
  linnmonDesk39: 0,
  linnmonDesk47: 0,
  linnmonDesk59: 0,
  alexDesk61: -1.4,
  alexDesk67: -1.4,
  alexDesk79: -1.4,
  bekantLShapedLeft: -0.2,
  bekantLShapedRight: -0.2,
  customDesk: -0.5,
};

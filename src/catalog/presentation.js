// Presentation only: keep model paths, transforms and wire types in products.js.
import { materials } from './materials.js';
import { presetById, tabletopPresets } from './tabletops.js';
import { families, resolveProduct } from './configuration.js';

const [initialWidth, initialThickness, initialDepth] =
  presetById('160x80').dimensions;

export const categories = [
  {
    id: 'desks',
    label: 'Desks',
  },
  {
    id: 'monitors',
    label: 'Monitors',
  },
  {
    id: 'multi-monitor',
    label: 'Multi-Monitor Setups',
  },
  {
    id: 'keyboards',
    label: 'Keyboards',
  },
  {
    id: 'mice',
    label: 'Mouse',
  },
  {
    id: 'mousepads',
    label: 'Mousepads',
  },
  {
    id: 'audio',
    label: 'Speakers and Audio Equipment',
  },
  {
    id: 'laptops',
    label: 'Laptops',
  },
  {
    id: 'towers',
    label: 'Computer Towers',
  },
  {
    id: 'shapes',
    label: 'Basic Shapes',
  },
  {
    id: 'chairs',
    label: 'Chairs',
  },
  {
    id: 'miscellaneous',
    label: 'Miscellaneous',
  },
];

function deskSpacingCard(id, category, name, description, desk = false) {
  return {
    id,
    product: id,
    category,
    name,
    thumbnail: `Model thumbnails/${id}.jpg`,
    description,
    desk,
  };
}

function deskSpacingOptionsCard(
  category,
  name,
  description,
  choices,
  label = 'Configuration',
  desk = false,
) {
  const card = deskSpacingCard(
    choices[0][0],
    category,
    name,
    description,
    desk,
  );
  const options = choices.map(
    ([value, label, image = `Model thumbnails/${value}.jpg`]) => ({
      value,
      label,
      image,
    }),
  );
  return {
    ...card,
    thumbnail: options[0].image,
    select: {
      id: `${card.id}Form`,
      label,
      productChoice: true,
      options,
    },
  };
}

export const cards = [
  deskSpacingOptionsCard(
    'monitors',
    'Alienware AW3926QW',
    undefined,
    [
      [
        'alienwareAw3926qwFactoryStandScreenOff',
        'Factory stand · Screen off',
        'Model thumbnails/alienware_aw3926qw_factory_stand_screen_off.jpg',
      ],
      [
        'alienwareAw3926qwFactoryStandScreenOn',
        'Factory stand · Screen on',
        'Model thumbnails/alienware_aw3926qw_factory_stand_screen_on.jpg',
      ],
      [
        'alienwareAw3926qwHxLeftScreenOff',
        'Ergotron HX left mount · Screen off',
        'Model thumbnails/alienware_aw3926qw_hx_left_screen_off.jpg',
      ],
      [
        'alienwareAw3926qwHxLeftScreenOn',
        'Ergotron HX left mount · Screen on',
        'Model thumbnails/alienware_aw3926qw_hx_left_screen_on.jpg',
      ],
    ],
    'Configuration',
  ),
  deskSpacingOptionsCard(
    'monitors',
    'LG UltraGear 39GX950B',
    undefined,
    [
      [
        'lg39gx950bFactoryStandScreenOff',
        'Factory stand · Screen off',
        'Model thumbnails/lg_39gx950b_factory_stand_screen_off.jpg',
      ],
      [
        'lg39gx950bFactoryStandScreenOn',
        'Factory stand · Screen on',
        'Model thumbnails/lg_39gx950b_factory_stand_screen_on.jpg',
      ],
      [
        'lg39gx950bHxLeftScreenOff',
        'Ergotron HX left mount · Screen off',
        'Model thumbnails/lg_39gx950b_hx_left_screen_off.jpg',
      ],
      [
        'lg39gx950bHxLeftScreenOn',
        'Ergotron HX left mount · Screen on',
        'Model thumbnails/lg_39gx950b_hx_left_screen_on.jpg',
      ],
    ],
    'Configuration',
  ),
  deskSpacingOptionsCard(
    'monitors',
    'Samsung Odyssey Neo G9 57″',
    undefined,
    [
      [
        'samsungOdysseyNeoG957FactoryStandScreenOff',
        'Factory stand · Screen off',
        'Model thumbnails/samsung_odyssey_neo_g9_57_factory_stand_screen_off.jpg',
      ],
      [
        'samsungOdysseyNeoG957FactoryStandScreenOn',
        'Factory stand · Screen on',
        'Model thumbnails/samsung_odyssey_neo_g9_57_factory_stand_screen_on.jpg',
      ],
      [
        'samsungOdysseyNeoG957HxLeftScreenOff',
        'Ergotron HX left mount · Screen off',
        'Model thumbnails/samsung_odyssey_neo_g9_57_hx_left_screen_off.jpg',
      ],
      [
        'samsungOdysseyNeoG957HxLeftScreenOn',
        'Ergotron HX left mount · Screen on',
        'Model thumbnails/samsung_odyssey_neo_g9_57_hx_left_screen_on.jpg',
      ],
    ],
    'Configuration',
  ),
  deskSpacingOptionsCard(
    'monitors',
    'Lenovo Legion 27QD10',
    undefined,
    [
      [
        'lenovoLegion27qd10LandscapeScreenOff',
        'Landscape · Screen off',
        'Model thumbnails/lenovo_legion_27qd10_landscape_screen_off.jpg',
      ],
      [
        'lenovoLegion27qd10LandscapeScreenOn',
        'Landscape · Screen on',
        'Model thumbnails/lenovo_legion_27qd10_landscape_screen_on.jpg',
      ],
      [
        'lenovoLegion27qd10PortraitScreenOff',
        'Portrait · Screen off',
        'Model thumbnails/lenovo_legion_27qd10_portrait_screen_off.jpg',
      ],
      [
        'lenovoLegion27qd10PortraitScreenOn',
        'Portrait · Screen on',
        'Model thumbnails/lenovo_legion_27qd10_portrait_screen_on.jpg',
      ],
    ],
    'Configuration',
  ),
  deskSpacingOptionsCard(
    'desks',
    'MAGAZIN FRB Tabletop',
    'Tabletop only',
    [
      [
        'magazinFrb160x80LightGrey',
        '160 × 80 cm · Light grey',
        'Model thumbnails/magazin_frb_160x80_hellgrau.jpg',
      ],
      [
        'magazinFrb160x80MediumGrey',
        '160 × 80 cm · Medium grey',
        'Model thumbnails/magazin_frb_160x80_mittelgrau_v2.jpg',
      ],
      [
        'magazinFrb160x80Charcoal',
        '160 × 80 cm · Charcoal',
        'Model thumbnails/magazin_frb_160x80_charcoal.jpg',
      ],
      [
        'magazinFrb180x80LightGrey',
        '180 × 80 cm · Light grey',
        'Model thumbnails/magazin_frb_180x80_hellgrau.jpg',
      ],
      [
        'magazinFrb180x80MediumGrey',
        '180 × 80 cm · Medium grey',
        'Model thumbnails/magazin_frb_180x80_mittelgrau_v2.jpg',
      ],
      [
        'magazinFrb180x80Charcoal',
        '180 × 80 cm · Charcoal',
        'Model thumbnails/magazin_frb_180x80_charcoal.jpg',
      ],
    ],
    'Size and finish',
    true,
  ),
  deskSpacingOptionsCard(
    'desks',
    'Linoleum Tabletop',
    'Tabletop only',
    [
      [
        'linoleumTabletop160x80Mushroom',
        '160 × 80 cm · Mushroom',
        'Model thumbnails/linoleum_tabletop_160x80_mushroom.jpg',
      ],
      [
        'linoleumTabletop160x80Olive',
        '160 × 80 cm · Olive',
        'Model thumbnails/linoleum_tabletop_160x80_olive.jpg',
      ],
      [
        'linoleumTabletop180x80Mushroom',
        '180 × 80 cm · Mushroom',
        'Model thumbnails/linoleum_tabletop_180x80_mushroom.jpg',
      ],
      [
        'linoleumTabletop180x80PebbleGrey',
        '180 × 80 cm · Pebble grey',
        'Model thumbnails/linoleum_tabletop_180x80_pebble_grey.jpg',
      ],
    ],
    'Size and finish',
    true,
  ),
  {
    ...deskSpacingCard(
      'dellU3225qeDualErgotronHxScreenOn',
      'multi-monitor',
      'Dual Dell UltraSharp U3225QE',
      'Ergotron HX · Screens on',
    ),
    thumbnail: 'Model thumbnails/dell_u3225qe_dual_ergotron_hx_screen_on.jpg',
  },
  {
    ...deskSpacingCard(
      'finalmouseUltralightxGuardianLion',
      'mice',
      'Finalmouse UltralightX Guardian Lion',
      undefined,
    ),
    thumbnail: 'Model thumbnails/finalmouse_ultralightx_guardian_lion.jpg',
  },
  {
    ...deskSpacingCard(
      'logitechGProXSuperlight2Black',
      'mice',
      'Logitech G Pro X Superlight 2',
      'Black',
    ),
    thumbnail: 'Model thumbnails/logitech_g_pro_x_superlight_2_black.jpg',
  },
  {
    ...deskSpacingCard(
      'logitechMxMaster4Graphite',
      'mice',
      'Logitech MX Master 4',
      'Graphite',
    ),
    thumbnail: 'Model thumbnails/logitech_mx_master_4_graphite.jpg',
  },
  deskSpacingOptionsCard(
    'monitors',
    'Apple Studio Display',
    '27" display',
    [
      ['appleStudioDisplayFixed', 'With stand'],
      ['appleStudioDisplayNoStand', 'Stand base removed'],
      [
        'appleStudioDisplay',
        'Original with stand',
        'Model thumbnails/apple_studio_display.jpg',
      ],
    ],
    'Mount',
  ),
  {
    id: 'benqScreenBarHalo',
    product: 'benqScreenBarHalo',
    category: 'miscellaneous',
    name: 'BenQ ScreenBar Halo',
    thumbnail: 'Model thumbnails/benq_screenbar_halo.jpg',
    description: 'Monitor light bar · Move to align with your display',
    desk: false,
  },
  {
    id: 'macStudio',
    product: 'macStudio',
    category: 'towers',
    name: 'Mac Studio',
    thumbnail: 'Model thumbnails/mac_studio.jpg',
    description: 'Compact desktop computer',
    desk: false,
  },
  {
    id: 'appleStudioPro',
    product: 'appleStudioPro',
    category: 'monitors',
    name: 'Apple Pro Display XDR',
    thumbnail: 'Model thumbnails/apple_pro_display_xdr.jpg',
    description: '32" display',
    desk: false,
  },
  deskSpacingCard(
    'ikeaGertonBeech',
    'desks',
    'IKEA GERTON Beech Tabletop',
    '61.02" W × 29.53" D × 1.14" thick',
    true,
  ),
  deskSpacingOptionsCard(
    'desks',
    'IKEA ALEX Drawer Unit',
    undefined,
    [
      ['ikeaAlexWhite', 'White'],
      ['ikeaAlexBlackBrown', 'Black-brown'],
      ['ikeaAlexDarkGrey', 'Dark grey'],
      ['ikeaAlexGreyTurquoise', 'Grey-turquoise'],
      ['ikeaAlexWhiteStainedOak', 'White-stained oak'],
      [
        'ikeaAlexMobileDarkGreyBlack',
        'Mobile · Dark grey and black',
        'Model thumbnails/ikea_alex_mobile_dark_grey_black_09582664.jpg',
      ],
    ],
    'Configuration',
  ),
  deskSpacingCard(
    'blackStandingDeskFrame',
    'desks',
    'Black Standing Desk Frame',
    '53.35" W × 25.59" D × 27.56" H',
  ),
  deskSpacingOptionsCard(
    'desks',
    'Ergolutions Primus Schwerlast Frame',
    '59.06" W × 31.50" D × 28.35" H',
    [
      ['ergolutionsPrimusSchwerlast', 'Original black'],
      ['ergolutionsPrimusSchwerlastMatteBlack', 'Matte black'],
    ],
    'Finish',
  ),
  deskSpacingCard(
    'oled32WithStand',
    'monitors',
    '32″ OLED with Stand',
    'Pedestal stand · 28.27" W',
  ),
  deskSpacingCard(
    'oled32Panel',
    'monitors',
    '32″ OLED Panel',
    'Panel only · 28.27" W',
  ),
  deskSpacingOptionsCard(
    'monitors',
    'ASUS ROG Swift PG32UCWM',
    undefined,
    [
      ['asusPG32UCWMPanel', 'Panel only · Screen off'],
      ['asusPG32UCWMPanelCode', 'Panel only · Code workspace'],
      [
        'asusPG32UCWMLXPro',
        'LX straight · Screen off',
        'Model thumbnails/pg32ucwm_lx_v4_off.jpg',
      ],
      [
        'asusPg32ucwmLxStraightOn',
        'LX straight · Screen on',
        'Model thumbnails/pg32ucwm_lx_v4_on.jpg',
      ],
      [
        'asusPG32UCWMLXProCode',
        'LX straight · Code workspace',
        'Model thumbnails/pg32ucwm_lx_v4_code.jpg',
      ],
      [
        'asusPg32ucwmLxGamingOff',
        'LX gaming · Screen off',
        'Model thumbnails/pg32ucwm_lx_gaming_off.jpg',
      ],
      [
        'asusPg32ucwmLxGamingOn',
        'LX gaming · Screen on',
        'Model thumbnails/pg32ucwm_lx_gaming_on.jpg',
      ],
      [
        'asusPg32ucwmLxGamingCode',
        'LX gaming · Code workspace',
        'Model thumbnails/pg32ucwm_lx_gaming_code.jpg',
      ],
      [
        'asusPg32ucwmLxLowerOff',
        'LX lower · Screen off',
        'Model thumbnails/pg32ucwm_lx_lower_off.jpg',
      ],
      [
        'asusPg32ucwmLxLowerOn',
        'LX lower · Screen on',
        'Model thumbnails/pg32ucwm_lx_lower_on.jpg',
      ],
      [
        'asusPg32ucwmLxLowerCode',
        'LX lower · Code workspace',
        'Model thumbnails/pg32ucwm_lx_lower_code.jpg',
      ],
    ],
    'Configuration',
  ),
  deskSpacingOptionsCard(
    'monitors',
    'ASUS ROG Swift PG27UCWM on Ergotron LX',
    undefined,
    [
      [
        'asusPg27ucwmLxStraightOff',
        'LX straight · Screen off',
        'Model thumbnails/pg27ucwm_lx_straight_off.jpg',
      ],
      [
        'asusPg27ucwmLxStraightOn',
        'LX straight · Screen on',
        'Model thumbnails/pg27ucwm_lx_straight_on.jpg',
      ],
      [
        'asusPg27ucwmLxStraightCode',
        'LX straight · Code workspace',
        'Model thumbnails/pg27ucwm_lx_straight_code.jpg',
      ],
      [
        'asusPg27ucwmLxGamingOff',
        'LX gaming · Screen off',
        'Model thumbnails/pg27ucwm_lx_gaming_off.jpg',
      ],
      [
        'asusPg27ucwmLxGamingOn',
        'LX gaming · Screen on',
        'Model thumbnails/pg27ucwm_lx_gaming_on.jpg',
      ],
      [
        'asusPg27ucwmLxGamingCode',
        'LX gaming · Code workspace',
        'Model thumbnails/pg27ucwm_lx_gaming_code.jpg',
      ],
      [
        'asusPg27ucwmLxPortraitStraightOff',
        'Portrait straight · Screen off',
        'Model thumbnails/pg27ucwm_lx_portrait_straight_off.jpg',
      ],
      [
        'asusPg27ucwmLxPortraitStraightOn',
        'Portrait straight · Screen on',
        'Model thumbnails/pg27ucwm_lx_portrait_straight_on.jpg',
      ],
      [
        'asusPg27ucwmLxPortraitStraightCode',
        'Portrait straight · Code workspace',
        'Model thumbnails/pg27ucwm_lx_portrait_straight_code.jpg',
      ],
      [
        'asusPg27ucwmLxPortraitTiltedOff',
        'Portrait tilted · Screen off',
        'Model thumbnails/pg27ucwm_lx_portrait_tilted_off.jpg',
      ],
      [
        'asusPg27ucwmLxPortraitTiltedOn',
        'Portrait tilted · Screen on',
        'Model thumbnails/pg27ucwm_lx_portrait_tilted_on_v3.jpg',
      ],
      [
        'asusPg27ucwmLxPortraitTiltedCode',
        'Portrait tilted · Code workspace',
        'Model thumbnails/pg27ucwm_lx_portrait_tilted_code.jpg',
      ],
    ],
    'Configuration',
  ),
  deskSpacingCard(
    'lg27GM950BBPanel',
    'monitors',
    'LG UltraGear 27GM950B-B 5K Panel',
    'Panel only · 24.19" W',
  ),
  deskSpacingOptionsCard(
    'monitors',
    'LG UltraFine 32U990A-S 6K',
    '32" display · 28.28" W',
    [
      ['lg32U990ASWithStand', 'With stand'],
      ['lg32U990ASPanel', 'Panel only'],
      ['lg32U990ASHXSingleOff', 'Ergotron HX Single · Screen off'],
      ['lg32U990ASHXSingleOn', 'Ergotron HX Single · Screen on'],
    ],
  ),
  deskSpacingOptionsCard(
    'multi-monitor',
    'Dual LG 27GM950B',
    'Ergotron HX Dual · 48.56" W flat · 47.60" W angled inward · 47.95" W folded',
    [
      ['dualLG27GM950BBlack', 'Flat · Screens off'],
      ['dualLG27GM950BCode', 'Flat · Code'],
      ['dualLG27GM950BToedIn', 'Angled inward · Screens off'],
      ['dualLG27GM950BFolded', 'Folded side arm · Screens off'],
      ['dualLG27GM950BFoldedIDEAgent', 'Folded side arm · IDE and agent'],
    ],
  ),
  deskSpacingCard(
    'dualLG32U990ASHXMacOS',
    'multi-monitor',
    'Dual LG UltraFine 32U990A-S 6K',
    'Folded Ergotron HX Dual · macOS workspace · 56.51" W',
  ),
  deskSpacingOptionsCard(
    'multi-monitor',
    'ASUS PG32UCWM on Ergotron HX Dual',
    'Folded mount · 44.13" W with LG portrait · 55.58" W with dual ASUS',
    [
      [
        'asusPG32UCWMLG27GM950BPortrait',
        'ASUS + LG 27GM950B portrait · Screens off',
      ],
      ['dualASUSPG32UCWMOff', 'Dual ASUS · Screens off'],
      ['dualASUSPG32UCWMMacOS', 'Dual ASUS · macOS workspace'],
      [
        'asusPg32ucwmXg32ucwmgErgotronHxScreenOff',
        'PG32UCWM + XG32UCWMG · Screens off',
        'Model thumbnails/asus_pg32ucwm_xg32ucwmg_ergotron_hx_screen_off.jpg',
      ],
      [
        'asusPg32ucwmXg32ucwmgErgotronHxScreenOn',
        'PG32UCWM + XG32UCWMG · Screens on',
        'Model thumbnails/asus_pg32ucwm_xg32ucwmg_ergotron_hx_screen_on.jpg',
      ],
    ],
  ),
  deskSpacingOptionsCard(
    'multi-monitor',
    'Dual Apple Pro Display XDR',
    'Folded Ergotron HX Dual · 56.26" W',
    [
      ['dualProDisplayXDRFolded', 'Screens off'],
      ['dualProDisplayXDRFoldedIDEAgent', 'IDE and agent'],
      ['dualProDisplayXDRMacOSWorkspace', 'macOS workspace'],
    ],
  ),
  deskSpacingOptionsCard(
    'multi-monitor',
    'HFTEK Triple Monitor Setup',
    '32" center · Two 27" side displays',
    [
      ['hftekTriple10Deg', 'Single clamp · 10° inward'],
      ['hftekTriple20Deg', 'Single clamp · 20° inward'],
      ['hftekTripleMP230CN', 'MP230C-N dual clamp · 20° inward'],
      [
        'hftekTieFighter15Deg',
        'TIE Fighter · 15° inward · Screens on',
        'Model thumbnails/tie_fighter_32_27_15deg.jpg',
      ],
      [
        'hftekTieFighter25Deg',
        'TIE Fighter · 25° inward · Screens on',
        'Model thumbnails/tie_fighter_32_27_25deg.jpg',
      ],
      [
        'hftekTieFighterBottomAligned',
        'TIE Fighter · 15° inward · Bottom aligned',
        'Model thumbnails/tie_fighter_32_27_bottom_aligned.jpg',
      ],
      [
        'hftekTieFighterScreensOff',
        'TIE Fighter · 15° inward · Screens off',
        'Model thumbnails/tie_fighter_32_27_screens_off.jpg',
      ],
    ],
  ),
  {
    ...deskSpacingCard(
      'hftekDual32And27Portrait',
      'multi-monitor',
      'HFTEK Dual 32″ + 27″ Portrait Workstation',
      'ASUS OLED displays · 15° inward · Laptop and dock',
    ),
    thumbnail: 'Model thumbnails/dual_32_27_portrait.jpg',
  },
  deskSpacingOptionsCard(
    'laptops',
    'iPad Pro 11″ with Magic Keyboard',
    undefined,
    [
      [
        'ipadPro11MagicKeyboardOff',
        'Screen off',
        'Model thumbnails/ipad_pro_11_magic_keyboard_v3_off.jpg',
      ],
      [
        'ipadPro11MagicKeyboardOn',
        'Screen on',
        'Model thumbnails/ipad_pro_11_magic_keyboard_v3_on.jpg',
      ],
    ],
    'Screen',
  ),
  deskSpacingOptionsCard('laptops', 'MacBook Pro 14″', 'Space Grey', [
    ['macBookPro14Clamshell', 'Vertical stand'],
    ['macBookPro14Open', 'Open'],
    ['macBookPro14Closed', 'Closed'],
  ]),
  deskSpacingOptionsCard('laptops', 'Lenovo ThinkPad T14 Gen 6', undefined, [
    ['thinkPadT14Gen6Open', 'Open'],
    ['thinkPadT14Gen6Closed', 'Closed'],
    ['thinkPadT14Gen6Vertical', 'Vertical stand'],
  ]),
  deskSpacingOptionsCard(
    'mousepads',
    'Grey Cloth Desk Mats',
    undefined,
    [
      [
        'optimumSoftGreyDeskMat',
        'Optimum-Inspired Soft Grey Desk Mat · 35.43" × 15.75"',
      ],
      ['stoneGreyDeskMat490x430', 'Stone grey · 19.29" × 16.93"'],
      ['stoneGreyDeskMat500x500', 'Stone grey · 19.69" × 19.69"'],
      ['stoneGreyDeskMat600x500', 'Stone grey · 23.62" × 19.69"'],
    ],
    'Size and finish',
  ),
  deskSpacingOptionsCard(
    'mousepads',
    'Wallhack SP-004',
    'Glass mousepad · 19.29" W × 16.93" D',
    [
      ['wallhackSP004Black', 'Black'],
      ['wallhackSP004White', 'White'],
      ['wallhackSP004StoneGrey', 'Custom stone grey'],
    ],
    'Finish',
  ),
  deskSpacingOptionsCard(
    'mousepads',
    'Wallhack SP-005',
    'Glass mousepad · 20.08" W × 17.32" D',
    [
      ['wallhackSP005Black', 'Black'],
      ['wallhackSP005White', 'White'],
      ['wallhackSP005StoneGrey', 'Custom stone grey'],
    ],
    'Finish',
  ),
  deskSpacingOptionsCard(
    'mousepads',
    'Wallhack SY-001',
    'Cloth mousepad · 19.29" W × 16.93" D',
    [
      ['wallhackSY001Black', 'Black'],
      ['wallhackSY001StoneGrey', 'Custom stone grey'],
    ],
    'Finish',
  ),
  deskSpacingCard(
    'gokLilyBlue',
    'keyboards',
    'GOK Lily · Blue',
    'GMK MoDo Light keycaps · 11.81" W',
  ),
  deskSpacingCard(
    'caldigitTS5Plus',
    'miscellaneous',
    'CalDigit TS5 Plus',
    'Space Black · Horizontal · 6.10" W × 5.04" D',
  ),
  deskSpacingCard(
    'ergotronHXDualCrossbar',
    'miscellaneous',
    'Ergotron HX Dual Crossbar',
    'Black mount · 36.22" W',
  ),
  deskSpacingOptionsCard(
    'miscellaneous',
    'Balolo Setup Cockpit Large',
    'Desk shelf · 44.88" W × 9.06" D × 4.72" H',
    [
      ['baloloSetupCockpitAllBlack', 'All Black'],
      ['baloloSetupCockpitOak', 'Oak'],
      ['baloloSetupCockpitWalnut', 'Walnut'],
    ],
    'Finish',
  ),
  deskSpacingOptionsCard(
    'keyboards',
    'GEON GLARE TKL · GMK Café',
    undefined,
    [
      [
        'geonGlareTklCafeSilverBrass',
        'Silver · Brass',
        'Model thumbnails/glare_tkl_gmk_cafe_silver_brass.jpg',
      ],
      [
        'geonGlareTklCafeBlackBrass',
        'Black · Brass',
        'Model thumbnails/glare_tkl_gmk_cafe_black_brass.jpg',
      ],
      [
        'geonGlareTklCafeBlackSilverBrass',
        'Black · Silver-finished brass',
        'Model thumbnails/glare_tkl_gmk_cafe_black_silver_brass.jpg',
      ],
    ],
    'Finish',
  ),
  deskSpacingCard(
    'geonGlare65RawSilver',
    'keyboards',
    'GEON GLARE65 · Raw Silver',
    '65% keyboard · 12.44" W',
  ),
  deskSpacingOptionsCard(
    'towers',
    'THOR ZONE NANOQ R',
    undefined,
    [
      ['thorZoneNanoqRMoonstone', 'Moonstone · Horizontal'],
      [
        'thorZoneNanoqRVerticalGraphite',
        'Graphite · Vertical',
        'Model thumbnails/thor_zone_nanoq_r_vertical_graphite.jpg',
      ],
    ],
    'Configuration',
  ),
  {
    id: 'customDesk',
    product: 'customDesk',
    category: 'desks',
    name: 'Custom Desk',
    heading: 'Custom Desk · Tabletops',
    keywords: ['wood', ...tabletopPresets.flatMap((p) => [p.id, p.name])].join(
      ' ',
    ),
    thumbnail: 'Model thumbnails/customDeskLightAlderwood.jpg',
    select: {
      id: 'customDeskForm',
      label: 'Material',
      options: materials.map(({ id, name }) => ({
        value: id,
        label: name,
        image: {
          lightAlderwood: 'Model thumbnails/customDeskLightAlderwood.jpg',
          darkWalnut: 'Model thumbnails/customDeskDarkWalnut.jpg',
          italianOak: 'Model thumbnails/customDeskItalianOak.jpg',
          zebranoWood: 'Model thumbnails/customDeskZebranoWood.jpg',
        }[id],
      })),
    },
    fields: [
      { id: 'customDeskL', label: 'Width', value: String(initialWidth) },
      { id: 'customDeskW', label: 'Depth', value: String(initialDepth) },
      {
        id: 'customDeskH',
        label: 'Thickness',
        value: String(initialThickness),
      },
    ],
    desk: true,
  },
  {
    id: 'modernDesk',
    product: 'modernDesk',
    category: 'desks',
    name: 'Modern Desk',
    thumbnail: 'Model thumbnails/standing desk 1.jpg',
    description: '23.8" L x 51.7" W x 30.3" H',
    desk: true,
  },
  {
    id: 'standingDesk',
    product: 'standingDesk',
    category: 'desks',
    name: 'Standing Desk',
    thumbnail: 'Model thumbnails/standing desk 2.jpg',
    description: '28.4" L x 55" W x 29.7" H',
    desk: true,
  },
  {
    id: 'linnmonDesk',
    family: 'linnmonDesk',
    category: 'desks',
    name: 'Linnmon Desk',
    thumbnail: 'Model thumbnails/linnmon desk.jpg',
    select: {
      id: 'linnmonDeskForm',
      label: 'Size (inches)',
      options: [
        {
          value: '39',
          label: '24" L x 39" W x 30.3" H',
        },
        {
          value: '47',
          label: '24" L x 47" W x 30.3" H',
        },
        {
          value: '59',
          label: '24" L x 59" W x 30.3" H',
        },
      ],
    },
    desk: true,
  },
  {
    id: 'alexDesk',
    family: 'alexDesk',
    category: 'desks',
    name: 'Alex Desk',
    thumbnail: 'Model thumbnails/alex desk.jpg',
    select: {
      id: 'alexDeskForm',
      label: 'Size (inches)',
      options: [
        {
          value: '61',
          label: '40" L x 61" W x 28.7" H',
        },
        {
          value: '67',
          label: '31" L x 67" W x 28.7" H',
        },
        {
          value: '79',
          label: '24" L x 79" W x 28.7" H',
        },
      ],
    },
    desk: true,
  },
  {
    id: 'bekantLShaped',
    family: 'bekantLShaped',
    category: 'desks',
    name: 'Bekant L Shaped Desk',
    thumbnail: 'Model thumbnails/L shaped desk.jpg',
    select: {
      id: 'bekantLShapedForm',
      label: 'Orientation',
      options: [
        {
          value: 'Left',
          label: 'Left',
        },
        {
          value: 'Right',
          label: 'Right',
        },
      ],
    },
    desk: true,
    description: '43.2" L x 63" W x 30.1" H',
  },
  {
    id: 'small16x9Monitor',
    family: 'small16x9Monitor',
    category: 'monitors',
    name: '16:9 Monitor',
    thumbnail: 'Model thumbnails/16_9 monitor 3.jpg',
    select: {
      id: 'small16x9MonitorForm',
      label: 'Size (inches)',
      options: [
        {
          value: '22',
          label: '22"',
        },
        {
          value: '23',
          label: '23"',
        },
        {
          value: '24',
          label: '24"',
        },
        {
          value: '25',
          label: '25"',
        },
        {
          value: '27',
          label: '27"',
        },
        {
          value: '28',
          label: '28"',
        },
        {
          value: '31',
          label: '31.5"',
        },
      ],
    },
    stand: true,
    desk: false,
  },
  {
    id: 'largeCurved16x9Monitor',
    family: 'largeCurved16x9Monitor',
    category: 'monitors',
    name: '16:9 Curved Monitor',
    thumbnail: 'Model thumbnails/curved large 16 9 monitor.jpg',
    select: {
      id: 'largeCurved16x9MonitorForm',
      label: 'Size (inches)',
      options: [
        {
          value: '25',
          label: '25"',
        },
        {
          value: '27',
          label: '27"',
        },
        {
          value: '31',
          label: '31.5"',
        },
        {
          value: '34',
          label: '34"',
        },
      ],
    },
    stand: true,
    desk: false,
  },
  {
    id: 'flat21x9Monitor',
    family: 'flat21x9Monitor',
    category: 'monitors',
    name: '21:9 Monitor',
    thumbnail: 'Model thumbnails/21 9 monitor 2 non curved.jpg',
    select: {
      id: 'flat21x9MonitorForm',
      label: 'Size (inches)',
      options: [
        {
          value: '25',
          label: '25"',
        },
        {
          value: '29',
          label: '29"',
        },
        {
          value: '34',
          label: '34"',
        },
      ],
    },
    stand: true,
    desk: false,
  },
  {
    id: 'curved21x9Monitor',
    family: 'curved21x9Monitor',
    category: 'monitors',
    name: '21:9 Curved Monitor',
    thumbnail: 'Model thumbnails/Ultrwide Monitor 1.jpg',
    select: {
      id: 'curved21x9MonitorForm',
      label: 'Size (inches)',
      options: [
        {
          value: '30',
          label: '30"',
        },
        {
          value: '34',
          label: '34"',
        },
        {
          value: '38',
          label: '38"',
        },
      ],
    },
    stand: true,
    desk: false,
  },
  {
    id: 'curved32x9Monitor',
    family: 'curved32x9Monitor',
    category: 'monitors',
    name: '32:9 Curved Monitor',
    thumbnail: 'Model thumbnails/32_9 monitor.jpg',
    select: {
      id: 'curved32x9MonitorForm',
      label: 'Size (inches)',
      options: [
        {
          value: '43',
          label: '43.4"',
        },
        {
          value: '49',
          label: '49"',
        },
      ],
    },
    stand: true,
    desk: false,
  },
  {
    id: 'default60PercentKeyboard',
    family: 'default60PercentKeyboard',
    category: 'keyboards',
    name: '60% Keyboard',
    thumbnail: 'Model thumbnails/default60PercentKeyboardAllGrey.jpg',
    description: '4.3" L x 12" W x 1.4" H',
    select: {
      id: 'default60PercentKeyboardForm',
      label: 'Style',
      options: [
        {
          value: 'AllGrey',
          label: 'All Grey',
        },
        {
          value: 'AllWhite',
          label: 'All White',
        },
        {
          value: 'Minimalist',
          label: 'Minimalist',
        },
        {
          value: 'Nightrunner',
          label: 'Nightrunner',
        },
        {
          value: 'WGR',
          label: 'White / Grey / Red',
        },
        {
          value: 'OBW',
          label: 'Orange / Black / White',
        },
        {
          value: 'YPGrad',
          label: 'Sunset',
        },
      ],
    },
    desk: false,
  },
  {
    id: '75PercentKeyboard',
    family: '75PercentKeyboard',
    category: 'keyboards',
    name: '75% Keyboard',
    thumbnail: 'Model thumbnails/75PercentKeyboardAllGrey.jpg',
    description: '4.3" L x 12.5" W x 1.4" H',
    select: {
      id: '75PercentKeyboardForm',
      label: 'Style',
      options: [
        {
          value: 'AllGrey',
          label: 'All Grey',
        },
        {
          value: 'AllWhite',
          label: 'All White',
        },
        {
          value: 'Minimalist',
          label: 'Minimalist',
        },
        {
          value: 'Nightrunner',
          label: 'Nightrunner',
        },
        {
          value: 'WGR',
          label: 'White / Grey / Red',
        },
        {
          value: 'OBW',
          label: 'Orange / Black / White',
        },
        {
          value: '8008',
          label: '8008',
        },
      ],
    },
    desk: false,
  },
  {
    id: 'defaultFullKeyboard',
    family: 'defaultFullKeyboard',
    category: 'keyboards',
    name: 'Full Size Keyboard',
    thumbnail: 'Model thumbnails/defaultFullKeyboardAllGrey.jpg',
    description: '5.5" L x 18" W x 1.5" H',
    select: {
      id: 'defaultFullKeyboardForm',
      label: 'Style',
      options: [
        {
          value: 'AllGrey',
          label: 'All Grey',
        },
        {
          value: 'AllWhite',
          label: 'All White',
        },
        {
          value: 'Nightrunner',
          label: 'Nightrunner',
        },
        {
          value: 'WGR',
          label: 'White / Grey / Red',
        },
        {
          value: 'OBW',
          label: 'Orange / Black / White',
        },
        {
          value: 'YPGrade',
          label: 'Sunset',
        },
      ],
    },
    desk: false,
  },
  {
    id: 'TKLKeyboard',
    family: 'TKLKeyboard',
    category: 'keyboards',
    name: 'TKL Keyboard',
    thumbnail: 'Model thumbnails/TKLKeyboardAllGrey.jpg',
    description: '5.6" L x 14.8" W x 1.5" H',
    select: {
      id: 'TKLKeyboardForm',
      label: 'Style',
      options: [
        {
          value: 'AllGrey',
          label: 'All Grey',
        },
        {
          value: 'AllWhite',
          label: 'All White',
        },
        {
          value: 'WGR',
          label: 'White / Grey / Red',
        },
        {
          value: 'OBW',
          label: 'Orange / Black / White',
        },
        {
          value: 'YPGrade',
          label: 'Sunset',
        },
        {
          value: '8008',
          label: '8008',
        },
      ],
    },
    desk: false,
  },
  {
    id: 'MXMaster3',
    product: 'MXMaster3',
    category: 'mice',
    name: 'MX Master Mouse',
    thumbnail: 'Model thumbnails/mouse 2.jpg',
    description: 'Dimensions not verified',
    desk: false,
  },
  {
    id: 'defaultMouse',
    product: 'defaultMouse',
    category: 'mice',
    name: 'DeathAdder Mouse',
    thumbnail: 'Model thumbnails/Mouse 1 textured.jpg',
    description: '4.1" L x 2.2" W x 1.6" H',
    desk: false,
  },
  {
    id: 'QCKSmall',
    product: 'QCKSmall',
    category: 'mousepads',
    name: 'QCK Small',
    thumbnail: 'Model thumbnails/small qck mousepad.jpg',
    description: '8.4" L x 9.8" W',
    desk: false,
  },
  {
    id: 'QCKMedium',
    product: 'QCKMedium',
    category: 'mousepads',
    name: 'QCK Medium',
    thumbnail: 'Model thumbnails/medium qck mousepad.jpg',
    description: '10.6" L x 12.6" W',
    desk: false,
  },
  {
    id: 'QCKLarge',
    product: 'QCKLarge',
    category: 'mousepads',
    name: 'QCK Large',
    thumbnail: 'Model thumbnails/large qck mousepad.jpg',
    description: '15.7" L x 17.7" W',
    desk: false,
  },
  {
    id: 'QCKXXL',
    product: 'QCKXXL',
    category: 'mousepads',
    name: 'QCK XXL',
    thumbnail: 'Model thumbnails/qck mousepad XXL.jpg',
    description: '35.4" L x 15.7" W',
    desk: false,
  },
  {
    id: 'deskSpacingSpeaker',
    family: 'deskSpacingSpeaker',
    category: 'audio',
    name: 'Wood Grain Monitor Speakers',
    thumbnail: 'Model thumbnails/speakers 1.jpg',
    description: '7.4" L x 5.8" W x 9.5" H',
    select: {
      id: 'deskSpacingSpeakerForm',
      label: 'Type',
      options: [
        {
          value: 'Primary',
          label: 'Primary',
        },
        {
          value: 'Secondary',
          label: 'Secondary',
        },
      ],
    },
    desk: false,
  },
  {
    id: 'deskSpacingSoundBar',
    product: 'deskSpacingSoundBar',
    category: 'audio',
    name: 'SoundBar',
    thumbnail: 'Model thumbnails/speaker bar 1.jpg',
    description: '2.5" L x 16" W x 2.8" H',
    desk: false,
  },
  {
    id: 'studioMonitorSpeaker',
    family: 'studioMonitorSpeaker',
    category: 'audio',
    name: 'Studio Monitor Speakers',
    thumbnail: 'Model thumbnails/speakers 2 primary.jpg',
    description: '8.3" L x 7.3" W x 10.3" H',
    select: {
      id: 'studioMonitorSpeakerForm',
      label: 'Type',
      options: [
        {
          value: 'Primary',
          label: 'Primary',
        },
        {
          value: 'Secondary',
          label: 'Secondary',
        },
      ],
    },
    desk: false,
  },
  {
    id: 'yetiUSBMic',
    product: 'yetiUSBMic',
    category: 'audio',
    name: 'USB Microphone',
    thumbnail: 'Model thumbnails/blue yeti.jpg',
    description: '4.8" L x 4.6" W x 11.6" H',
    desk: false,
  },
  {
    id: 'audioInterface',
    product: 'audioInterface',
    category: 'audio',
    name: 'Audio Interface',
    thumbnail: 'Model thumbnails/audio interface.jpg',
    description: '4.2" L x 5.7" W x 1.7" H',
    desk: false,
  },
  {
    id: 'MIDIKeyboard',
    product: 'MIDIKeyboard',
    category: 'audio',
    name: 'MIDI Keyboard',
    thumbnail: 'Model thumbnails/midi keyboard 1.jpg',
    description: '7.1" L x 12.5" W x 1.5" H',
    desk: false,
  },
  {
    id: 'modernLaptop13',
    product: 'modernLaptop13',
    category: 'laptops',
    name: '13" Laptop',
    thumbnail: 'Model thumbnails/13 inch laptop.jpg',
    desk: false,
  },
  {
    id: 'modernLaptop15',
    product: 'modernLaptop15',
    category: 'laptops',
    name: '15" Laptop',
    thumbnail: 'Model thumbnails/15 inch laptop.jpg',
    desk: false,
  },
  {
    id: 'modernLaptop17',
    product: 'modernLaptop17',
    category: 'laptops',
    name: '17" Laptop',
    thumbnail: 'Model thumbnails/17 inch laptop.jpg',
    desk: false,
  },
  {
    id: 'modernComputerTower',
    product: 'modernComputerTower',
    category: 'towers',
    name: 'Desktop Computer',
    thumbnail: 'Model thumbnails/desktop 1.jpg',
    description: '8.3" L x 16.5" W x 19.5" H',
    desk: false,
  },
  {
    id: 'miniITXTower',
    product: 'miniITXTower',
    category: 'towers',
    name: 'Modern Mini ITX Computer Build',
    thumbnail: 'Model thumbnails/desktop 2 small.jpg',
    description: '16.7" L x 13.6" W x 14.3" H',
    desk: false,
  },
  {
    id: 'referenceBox',
    product: 'referenceBox',
    category: 'shapes',
    name: 'Box',
    thumbnail: 'Model thumbnails/cube primitive.jpg',
    fields: [
      {
        id: 'referenceBoxH',
        label: 'Length',
        value: '1',
      },
      {
        id: 'referenceBoxL',
        label: 'Width',
        value: '1',
      },
      {
        id: 'referenceBoxW',
        label: 'Height',
        value: '1',
      },
    ],
    desk: false,
  },
  {
    id: 'referenceSphere',
    product: 'referenceSphere',
    category: 'shapes',
    name: 'Sphere',
    thumbnail: 'Model thumbnails/primitive sphere.jpg',
    fields: [
      {
        id: 'referenceSphereRadius',
        label: 'Radius',
        value: '1',
      },
    ],
    desk: false,
  },
  {
    id: 'modernOfficeChair',
    product: 'modernOfficeChair',
    category: 'chairs',
    name: 'Modern Office Chair',
    thumbnail: 'Model thumbnails/office chair.jpg',
    desk: false,
  },
  {
    id: 'simpleChair',
    product: 'simpleChair',
    category: 'chairs',
    name: 'Simple Chair',
    thumbnail: 'Model thumbnails/simple chair.jpg',
    desk: false,
  },
  {
    id: 'gamingChair',
    product: 'gamingChair',
    category: 'chairs',
    name: 'Gaming Chair',
    thumbnail: 'Model thumbnails/gaming chair.jpg',
    desk: false,
  },
  {
    id: 'regularBook',
    product: 'regularBook',
    category: 'miscellaneous',
    name: 'Book',
    thumbnail: 'Model thumbnails/book.jpg',
    desk: false,
  },
  {
    id: 'coffeeCup',
    product: 'coffeeCup',
    category: 'miscellaneous',
    name: 'Coffee Cup',
    thumbnail: 'Model thumbnails/coffee cup.jpg',
    desk: false,
  },
  {
    id: 'basicLamp',
    product: 'basicLamp',
    category: 'miscellaneous',
    name: 'Basic Lamp',
    thumbnail: 'Model thumbnails/lamp 1.jpg',
    description: '8" L x 5" W x 9.7" H',
    desk: false,
  },
  {
    id: 'modernLamp',
    product: 'modernLamp',
    category: 'miscellaneous',
    name: 'Modern Lamp',
    thumbnail: 'Model thumbnails/lamp 2.jpg',
    description: '10.2" L x 4" W x 8.3" H',
    desk: false,
  },
];

export function describeProduct(product) {
  for (const card of cards) {
    if (card.select?.productChoice) {
      const option = card.select.options.find(({ value }) => value === product);
      if (option)
        return { ...card, variation: option.label, thumbnail: option.image };
    }
    if (card.product === product) return { ...card, variation: '' };
    if (!card.family) continue;
    for (const option of card.select.options) {
      for (const noStand of card.stand ? [false, true] : [false]) {
        if (resolveProduct(card.family, option.value, noStand) !== product)
          continue;
        return {
          ...card,
          variation: `${option.label}${noStand ? ' · No stand' : ''}`,
          thumbnail: families[card.family].preview
            ? `Model thumbnails/${card.family}${option.value}.jpg`
            : card.thumbnail,
        };
      }
    }
  }
  const compatibilityNames = {
    drawerDesk: 'Drawer Desk',
    TKLKeyboardYGB: 'TKL Keyboard · Yellow / Grey / Blue',
    mediumRGBMousepad: 'Medium RGB Mousepad',
    floor: 'Floor',
  };
  return {
    name: compatibilityNames[product] || product || 'Object',
    variation: '',
  };
}

export type ZoneId = 'overview' | 'a-site' | 'mid' | 'b-site' | 't-spawn' | 'ct-spawn';

export interface ColliderBox {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  minZ: number;
  maxZ: number;
}

export interface WalkableRamp {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  axis: 'x' | 'z';
  yStart: number;
  yEnd: number;
}

export interface ZoneDefinition {
  id: ZoneId;
  label: string;
  callout: string;
  orbitPos: [number, number, number];
  orbitTarget: [number, number, number];
  fpsPos: [number, number, number];
  fpsYaw: number;
  landmarkName?: string;
  realLocation?: string;
  imagePath?: string;
  architecturalNote?: string;
  tacticalNote: string;
}

export const MAP_ZONES: ZoneDefinition[] = [
  {
    id: 'overview',
    label: 'Overview',
    callout: '115m Diagonal Moroccan Town',
    orbitPos: [-16.0, 2.9, 36.0],
    orbitTarget: [-5.0, 2.5, 8.0],
    fpsPos: [-16.0, 1.7, 36.0],
    fpsYaw: -0.36,
    tacticalNote:
      'Full Counter-Strike scale (~115m x 110m) diagonal asymmetric town: SW T-Spawn (0m) splits across packed dirt roads, cobblestone Mid (+1.0m), Bejmat B-Apps (+2.8m), and flagstone A-Main (+2.0m) below NE CT Citadel (+3.6m).',
  },
  {
    id: 'a-site',
    label: 'A-Site',
    callout: 'East Kasbah Terrace (A · +2.0m)',
    orbitPos: [16.0, 20.0, 12.0],
    orbitTarget: [36.0, 3.8, -19.0],
    fpsPos: [35.0, 3.7, -14.0],
    fpsYaw: 0.42,
    landmarkName: 'Ksar Kasbahs & Stepped Terraces',
    realLocation: 'Aït Benhaddou Lower Quarter · Ouarzazate',
    imagePath: '/src/assets/images/landmark_kasbah_courtyard_1796964462508.jpg',
    architecturalNote:
      'Hand-cut sandstone flagstone courtyard ringed by chalk-whitewash, terracotta, and dusty-blue houses with covered souk arcades, cedar balconies, and rooftop pergolas.',
    tacticalNote:
      'Expansive +2.0m East terrace fed by wide A-Main curbed avenue, A-Short Connector from Mid, and fast CT-to-A stairs.',
  },
  {
    id: 'mid',
    label: 'Mid',
    callout: 'Bab el-Ksar Bazaar (+1.0m)',
    orbitPos: [5.0, 14.5, 22.0],
    orbitTarget: [-5.0, 2.8, 3.0],
    fpsPos: [-5.0, 2.7, 11.0],
    fpsYaw: -0.22,
    landmarkName: 'Bent-Entrance Baffle Gate (Bab el-Ksar)',
    realLocation: 'Main Caravan Portal · Aït Benhaddou',
    imagePath: '/src/assets/images/landmark_baffle_gate_1796964464069.jpg',
    architecturalNote:
      'Cobblestone and Zellige-inlaid plaza framed by ground-floor shopfronts, roll-up shutters, Moroccan cafe tables, overhead power lines, and hanging laundry.',
    tacticalNote:
      'Wide central diagonal bazaar linking SW T-Mid to A-Short Connector (East), B-Short stairs (Northwest), and Top Mid (Northeast).',
  },
  {
    id: 'b-site',
    label: 'B-Site',
    callout: 'NW Agadir Granary (B · +2.8m)',
    orbitPos: [-16.0, 22.0, -12.0],
    orbitTarget: [-37.0, 4.8, -37.0],
    fpsPos: [-35.5, 4.5, -32.0],
    fpsYaw: -0.72,
    landmarkName: 'Hilltop Collective Granary (Agadir)',
    realLocation: 'Summit Citadel · Aït Benhaddou',
    imagePath: '/src/assets/images/landmark_agadir_granary_1796964462653.jpg',
    architecturalNote:
      'Elevated northwest granary paved in terracotta Bejmat clay tile and framed by 3-story apartments, water tanks, TV antennas, and window grilles.',
    tacticalNote:
      'High +2.8m bombsite fed by deep 45m West B-Apps corridor, B-Short stairs from Mid, and the covered CT-B Market arcade.',
  },
  {
    id: 'ct-spawn',
    label: 'CT-Spawn',
    callout: 'NE Angle Citadel (+3.6m)',
    orbitPos: [4.0, 22.0, -64.0],
    orbitTarget: [15.0, 6.5, -43.0],
    fpsPos: [14.0, 5.3, -44.5],
    fpsYaw: Math.PI * 0.85,
    landmarkName: 'Corner Angle Towers & Clay Brick Motifs',
    realLocation: 'Northern Ramparts · Aït Benhaddou',
    imagePath: '/src/assets/images/landmark_angle_towers_1796964466110.jpg',
    architecturalNote:
      'Off-axis northern angle towers paved in limestone flagstones with recessed Amazigh diamond brick friezes, concrete roof rooms, and dish arrays.',
    tacticalNote:
      'Northeast +3.6m citadel courtyard with rapid rotation down CT-A stairs or West through the covered CT-B Market arcade.',
  },
  {
    id: 't-spawn',
    label: 'T-Spawn',
    callout: 'SW Ounila Caravan Yard (0.0m)',
    orbitPos: [-36.0, 18.0, 66.0],
    orbitTarget: [-20.0, 3.5, 36.0],
    fpsPos: [-24.0, 1.7, 44.0],
    fpsYaw: -0.35,
    landmarkName: 'Ounila Riverbed & Palm Oasis Edge',
    realLocation: 'Ounila Valley Crossing · High Atlas Foothills',
    imagePath: '/src/assets/images/landmark_ounila_bridge_1796964463901.jpg',
    architecturalNote:
      'Packed desert hardpan dirt staging yard bordered by date palms, wooden handcarts, utility poles, and exterior apartment stairs climbing into town.',
    tacticalNote:
      'Southwest 0.0m caravan staging yard branching straight into B-Apps North, Mid Baffle Gate Northeast, or East along the dirt road toward A-Main.',
  },
];

export const LANDMARK_ZONES = MAP_ZONES.filter(
  (z): z is ZoneDefinition & {
    landmarkName: string;
    realLocation: string;
    imagePath: string;
    architecturalNote: string;
  } => Boolean(z.imagePath),
);

/**
 * Full CS-scale (~115m x 110m) diagonal radar blueprint matching 3D coordinates (X: [-60, 60], Z: [-58, 56]).
 */
export interface MinimapRect {
  x: number;
  z: number;
  w: number;
  d: number;
  kind: 'wall' | 'building' | 'cover' | 'site-a' | 'site-b' | 'catwalk' | 'spawn-t' | 'spawn-ct';
}

export const MINIMAP_RECTS: MinimapRect[] = [
  // Asymmetric Bombsites & Off-Axis Spawns
  { x: 37.0, z: -19.0, w: 22.0, d: 24.0, kind: 'site-a' },
  { x: -37.0, z: -37.0, w: 22.0, d: 22.0, kind: 'site-b' },
  { x: -24.0, z: 43.0, w: 28.0, d: 12.0, kind: 'spawn-t' },
  { x: 14.0, z: -45.0, w: 24.0, d: 11.0, kind: 'spawn-ct' },
  // Exterior Apartment Staircase & Mid-A Short
  { x: -30.25, z: 29.4, w: 10.0, d: 2.2, kind: 'catwalk' },
  { x: 17.5, z: -11.5, w: 14.0, d: 9.0, kind: 'catwalk' },
  // Irregular Stepped Perimeter Ramparts (~115m x 110m)
  { x: -56.5, z: -3.0, w: 2.6, d: 98.0, kind: 'wall' },
  { x: -47.75, z: 48.0, w: 17.5, d: 2.6, kind: 'wall' },
  { x: 21.0, z: 52.5, w: 68.0, d: 2.6, kind: 'wall' },
  { x: 55.5, z: 5.75, w: 2.6, d: 93.5, kind: 'wall' },
  { x: 46.0, z: -41.0, w: 19.0, d: 2.6, kind: 'wall' },
  { x: 36.5, z: -47.0, w: 2.6, d: 12.0, kind: 'wall' },
  { x: -30.75, z: -53.5, w: 51.5, d: 2.6, kind: 'wall' },
  { x: 15.75, z: -53.5, w: 41.5, d: 2.6, kind: 'wall' },
  // West Outer B-Apps Townhouses
  { x: -52.2, z: 33.0, w: 6.5, d: 18.0, kind: 'building' },
  { x: -52.0, z: 16.0, w: 7.0, d: 14.0, kind: 'building' },
  { x: -52.4, z: 2.0, w: 6.2, d: 12.0, kind: 'building' },
  { x: -52.0, z: -11.0, w: 7.0, d: 12.0, kind: 'building' },
  { x: -52.2, z: -36.0, w: 6.2, d: 24.0, kind: 'building' },
  // West-Mid Apartment Island (B-Apps <-> Mid)
  { x: -30.25, z: 22.0, w: 18.5, d: 13.0, kind: 'building' },
  { x: -34.0, z: 5.5, w: 11.0, d: 18.0, kind: 'building' },
  { x: -24.75, z: 4.5, w: 7.5, d: 20.0, kind: 'building' },
  { x: -30.25, z: -12.0, w: 18.5, d: 12.0, kind: 'building' },
  // B-Short / CT-Market Divider
  { x: -14.5, z: -31.0, w: 19.0, d: 12.0, kind: 'building' },
  // East-Mid & A-Main Apartment Island (Mid <-> A-Main)
  { x: 15.5, z: 24.0, w: 11.0, d: 13.0, kind: 'building' },
  { x: 15.5, z: 6.0, w: 11.0, d: 21.0, kind: 'building' },
  { x: 27.0, z: 22.0, w: 12.0, d: 16.0, kind: 'building' },
  { x: 27.0, z: 4.5, w: 12.0, d: 17.0, kind: 'building' },
  // A-Main Outer East Houses & A-Site Backdrop
  { x: 50.8, z: 31.0, w: 7.5, d: 18.0, kind: 'building' },
  { x: 50.5, z: 15.0, w: 8.0, d: 12.0, kind: 'building' },
  { x: 50.8, z: 2.0, w: 7.5, d: 12.0, kind: 'building' },
  { x: 51.5, z: -20.0, w: 6.2, d: 30.0, kind: 'building' },
  // Connector / Top-Mid East Divider
  { x: 17.5, z: -22.5, w: 15.0, d: 10.0, kind: 'building' },
  { x: 17.5, z: -33.0, w: 15.0, d: 10.0, kind: 'building' },
  // Staggered Bab el-Ksar Baffle Pier
  { x: -16.0, z: 25.0, w: 4.2, d: 2.6, kind: 'building' },
  // Tactical Site Cover & Mid Zellige Fountain
  { x: 37.0, z: -18.5, w: 4.2, d: 4.2, kind: 'cover' },
  { x: -37.0, z: -36.0, w: 4.2, d: 4.2, kind: 'cover' },
  { x: -5.0, z: 3.0, w: 4.2, d: 4.2, kind: 'cover' },
];

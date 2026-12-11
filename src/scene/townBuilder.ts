import * as THREE from 'three';
import { type ColliderBox, type WalkableRamp } from '../data/mapData';
import { createStreetDetailFactory, LANTERN_BLOOM_LAYER } from './streetDetails';
import { createMoroccanTextures, type MaterialTextureSet } from './textures';

export { LANTERN_BLOOM_LAYER };

export interface TownBuildResult {
  root: THREE.Group;
  colliders: ColliderBox[];
  ramps: WalkableRamp[];
  lanternLights: Array<[number, number, number]>;
  stats: {
    vertices: number;
    triangles: number;
    meshes: number;
  };
  dispose: () => void;
}

type WallStyle = 'terracotta' | 'ochre' | 'whitewash' | 'blue' | 'concrete';
type TrimStyle = 'cedar' | 'cobalt' | 'sage' | 'crimson';
type FloorKind = 'dirt' | 'cobble' | 'flagstone' | 'bejmat' | 'asphalt';
type CardinalSide = 'N' | 'S' | 'E' | 'W';

interface PaletteMaterials {
  wallTerracotta: THREE.MeshStandardMaterial;
  wallOchre: THREE.MeshStandardMaterial;
  wallWhitewash: THREE.MeshStandardMaterial;
  wallBlue: THREE.MeshStandardMaterial;
  wallConcrete: THREE.MeshStandardMaterial;
  brickMotif: THREE.MeshStandardMaterial;
  stone: THREE.MeshStandardMaterial;
  stoneDark: THREE.MeshStandardMaterial;
  floorDirt: THREE.MeshStandardMaterial;
  floorFlagstone: THREE.MeshStandardMaterial;
  floorBejmat: THREE.MeshStandardMaterial;
  floorAsphalt: THREE.MeshStandardMaterial;
  cedar: THREE.MeshStandardMaterial;
  trimCobalt: THREE.MeshStandardMaterial;
  trimSage: THREE.MeshStandardMaterial;
  trimCrimson: THREE.MeshStandardMaterial;
  reed: THREE.MeshStandardMaterial;
  zellige: THREE.MeshStandardMaterial;
  water: THREE.MeshStandardMaterial;
  terracottaPot: THREE.MeshStandardMaterial;
  foliageGreen: THREE.MeshStandardMaterial;
  brass: THREE.MeshStandardMaterial;
  ironDark: THREE.MeshStandardMaterial;
  dishWhite: THREE.MeshStandardMaterial;
  tankBlack: THREE.MeshStandardMaterial;
  acMetal: THREE.MeshStandardMaterial;
  rope: THREE.MeshStandardMaterial;
  lanternGlow: THREE.MeshStandardMaterial;
  darkVault: THREE.MeshStandardMaterial;
  contactShadow: THREE.MeshBasicMaterial;
  fabricSaffron: THREE.MeshStandardMaterial;
  fabricCrimson: THREE.MeshStandardMaterial;
  laundryPalette: THREE.MeshStandardMaterial[];
  rugCrimson: THREE.MeshStandardMaterial;
  rugSaffron: THREE.MeshStandardMaterial;
  sackCloth: THREE.MeshStandardMaterial;
  sand: THREE.MeshStandardMaterial;
  rock: THREE.MeshStandardMaterial;
  palmTrunk: THREE.MeshStandardMaterial;
  palmFrond: THREE.MeshStandardMaterial;
  windowDark: THREE.MeshStandardMaterial;
  decalA: THREE.MeshStandardMaterial;
  decalB: THREE.MeshStandardMaterial;
  all: THREE.Material[];
}

interface HouseSpec {
  name: string;
  x: number;
  baseY: number;
  z: number;
  w: number;
  h: number;
  d: number;
  style: WallStyle;
  trim?: TrimStyle;
  seed?: number;
  doorSide?: CardinalSide;
  doorOffset?: number;
  doorBaseY?: number;
  upperSetback?: {
    dx: number;
    dz: number;
    wFrac: number;
    dFrac: number;
    h: number;
    style?: WallStyle;
  };
  balconies?: Array<{
    side: CardinalSide;
    offset: number;
    y: number;
    kind: 'cedar' | 'iron';
    rug?: 'crimson' | 'saffron' | null;
    pots?: boolean;
  }>;
  acUnits?: Array<{
    side: CardinalSide;
    offset: number;
    y: number;
  }>;
  shopfronts?: Array<{
    side: CardinalSide;
    offset: number;
    width?: number;
    shutterClosed?: number;
    awning?: 'saffron' | 'crimson' | 'cobalt';
    baseY?: number;
  }>;
  wallPipes?: Array<{
    side: CardinalSide;
    offset: number;
  }>;
  rooftop?: {
    dishes?: number;
    waterTank?: boolean;
    antenna?: boolean;
    pots?: boolean;
    chimney?: boolean;
    pergola?: boolean;
  };
  registerCollider?: boolean;
}

function createMaterials(textures: MaterialTextureSet): PaletteMaterials {
  const wallTerracotta = new THREE.MeshStandardMaterial({
    color: 0xc66447,
    map: textures.piseAlbedo,
    normalMap: textures.piseNormal,
    normalScale: new THREE.Vector2(1.2, 1.2),
    roughnessMap: textures.piseRoughness,
    roughness: 0.94,
    metalness: 0.02,
    envMapIntensity: 0.16,
    vertexColors: true,
  });

  const wallOchre = new THREE.MeshStandardMaterial({
    color: 0xcf8e32,
    map: textures.piseAlbedo,
    normalMap: textures.piseNormal,
    normalScale: new THREE.Vector2(1.15, 1.15),
    roughnessMap: textures.piseRoughness,
    roughness: 0.94,
    metalness: 0.02,
    envMapIntensity: 0.16,
    vertexColors: true,
  });

  const wallWhitewash = new THREE.MeshStandardMaterial({
    color: 0xe4dfd4,
    map: textures.stuccoAlbedo,
    normalMap: textures.stuccoNormal,
    normalScale: new THREE.Vector2(0.9, 0.9),
    roughnessMap: textures.stuccoRoughness,
    roughness: 0.92,
    metalness: 0.01,
    envMapIntensity: 0.16,
    vertexColors: true,
  });

  const wallBlue = new THREE.MeshStandardMaterial({
    color: 0x5780ab,
    map: textures.stuccoAlbedo,
    normalMap: textures.stuccoNormal,
    normalScale: new THREE.Vector2(0.95, 0.95),
    roughnessMap: textures.stuccoRoughness,
    roughness: 0.91,
    metalness: 0.02,
    envMapIntensity: 0.16,
    vertexColors: true,
  });

  const wallConcrete = new THREE.MeshStandardMaterial({
    color: 0x878c92,
    map: textures.concreteAlbedo,
    normalMap: textures.concreteNormal,
    normalScale: new THREE.Vector2(1.2, 1.2),
    roughnessMap: textures.concreteRoughness,
    roughness: 0.95,
    metalness: 0.03,
    envMapIntensity: 0.16,
    vertexColors: true,
  });

  const brickMotif = new THREE.MeshStandardMaterial({
    color: 0xce9d78,
    map: textures.brickMotifAlbedo,
    normalMap: textures.brickMotifNormal,
    normalScale: new THREE.Vector2(1.45, 1.45),
    roughness: 0.9,
    metalness: 0.03,
    envMapIntensity: 0.16,
  });

  const stone = new THREE.MeshStandardMaterial({
    color: 0xd0baa3,
    map: textures.stoneAlbedo,
    normalMap: textures.stoneNormal,
    normalScale: new THREE.Vector2(1.15, 1.15),
    roughnessMap: textures.stoneRoughness,
    roughness: 0.9,
    metalness: 0.03,
    envMapIntensity: 0.16,
  });

  const stoneDark = new THREE.MeshStandardMaterial({
    color: 0xa18b75,
    map: textures.stoneAlbedo,
    normalMap: textures.stoneNormal,
    normalScale: new THREE.Vector2(1.25, 1.25),
    roughnessMap: textures.stoneRoughness,
    roughness: 0.93,
    metalness: 0.03,
    envMapIntensity: 0.16,
  });

  const floorDirt = new THREE.MeshStandardMaterial({
    color: 0xdfc7aa,
    map: textures.dirtRoadAlbedo,
    normalMap: textures.dirtRoadNormal,
    normalScale: new THREE.Vector2(1.2, 1.2),
    roughnessMap: textures.dirtRoadRoughness,
    roughness: 0.96,
    metalness: 0.0,
    envMapIntensity: 0.14,
  });

  const floorFlagstone = new THREE.MeshStandardMaterial({
    color: 0xe5d6c1,
    map: textures.flagstoneAlbedo,
    normalMap: textures.flagstoneNormal,
    normalScale: new THREE.Vector2(1.3, 1.3),
    roughnessMap: textures.flagstoneRoughness,
    roughness: 0.88,
    metalness: 0.02,
    envMapIntensity: 0.16,
  });

  const floorBejmat = new THREE.MeshStandardMaterial({
    color: 0xdcbba8,
    map: textures.bejmatAlbedo,
    normalMap: textures.bejmatNormal,
    normalScale: new THREE.Vector2(1.25, 1.25),
    roughnessMap: textures.bejmatRoughness,
    roughness: 0.82,
    metalness: 0.03,
    envMapIntensity: 0.18,
  });

  const floorAsphalt = new THREE.MeshStandardMaterial({
    color: 0xb0b3ba,
    map: textures.asphaltAlbedo,
    normalMap: textures.asphaltNormal,
    normalScale: new THREE.Vector2(1.1, 1.1),
    roughnessMap: textures.asphaltRoughness,
    roughness: 0.92,
    metalness: 0.02,
    envMapIntensity: 0.16,
  });

  const cedar = new THREE.MeshStandardMaterial({
    color: 0x9c7554,
    map: textures.cedarAlbedo,
    normalMap: textures.cedarNormal,
    normalScale: new THREE.Vector2(1.0, 1.0),
    roughness: 0.78,
    metalness: 0.04,
    envMapIntensity: 0.18,
  });

  const trimCobalt = new THREE.MeshStandardMaterial({
    color: 0x224c7e,
    normalMap: textures.cedarNormal,
    normalScale: new THREE.Vector2(0.7, 0.7),
    roughness: 0.74,
    metalness: 0.05,
    envMapIntensity: 0.18,
  });

  const trimSage = new THREE.MeshStandardMaterial({
    color: 0x4f765d,
    normalMap: textures.cedarNormal,
    normalScale: new THREE.Vector2(0.7, 0.7),
    roughness: 0.76,
    metalness: 0.04,
    envMapIntensity: 0.18,
  });

  const trimCrimson = new THREE.MeshStandardMaterial({
    color: 0x85281f,
    normalMap: textures.cedarNormal,
    normalScale: new THREE.Vector2(0.7, 0.7),
    roughness: 0.76,
    metalness: 0.04,
    envMapIntensity: 0.18,
  });

  const reed = new THREE.MeshStandardMaterial({
    color: 0xb5925e,
    map: textures.cedarAlbedo,
    normalMap: textures.cedarNormal,
    normalScale: new THREE.Vector2(0.7, 0.7),
    roughness: 0.92,
    metalness: 0.0,
    envMapIntensity: 0.14,
  });

  const zellige = new THREE.MeshStandardMaterial({
    color: 0xf2eee6,
    map: textures.zelligeAlbedo,
    roughness: 0.28,
    metalness: 0.08,
    envMapIntensity: 0.65,
  });

  const water = new THREE.MeshStandardMaterial({
    color: 0x246b68,
    roughness: 0.08,
    metalness: 0.16,
    envMapIntensity: 0.9,
  });

  const terracottaPot = new THREE.MeshStandardMaterial({
    color: 0xaa5733,
    normalMap: textures.piseNormal,
    normalScale: new THREE.Vector2(0.5, 0.5),
    roughness: 0.68,
    metalness: 0.03,
    envMapIntensity: 0.18,
  });

  const foliageGreen = new THREE.MeshStandardMaterial({
    color: 0x47632e,
    roughness: 0.84,
    metalness: 0.01,
    envMapIntensity: 0.16,
  });

  const brass = new THREE.MeshStandardMaterial({
    color: 0xd4a144,
    roughness: 0.3,
    metalness: 0.88,
    envMapIntensity: 0.95,
  });

  const ironDark = new THREE.MeshStandardMaterial({
    color: 0x22201e,
    roughness: 0.44,
    metalness: 0.74,
    envMapIntensity: 0.85,
  });

  const dishWhite = new THREE.MeshStandardMaterial({
    color: 0xdad5ca,
    roughness: 0.44,
    metalness: 0.14,
    envMapIntensity: 0.38,
    side: THREE.DoubleSide,
  });

  const tankBlack = new THREE.MeshStandardMaterial({
    color: 0x1b1c1f,
    roughness: 0.64,
    metalness: 0.08,
    envMapIntensity: 0.24,
  });

  const acMetal = new THREE.MeshStandardMaterial({
    color: 0xc2bbb0,
    roughness: 0.48,
    metalness: 0.32,
    envMapIntensity: 0.45,
  });

  const rope = new THREE.MeshStandardMaterial({
    color: 0x8f7b5e,
    roughness: 0.95,
    metalness: 0.0,
    envMapIntensity: 0.14,
  });

  const lanternGlow = new THREE.MeshStandardMaterial({
    color: 0xffdf9e,
    emissive: 0xff9d36,
    emissiveIntensity: 3.4,
    roughness: 0.25,
    toneMapped: false,
  });

  const darkVault = new THREE.MeshStandardMaterial({
    color: 0x18120e,
    roughness: 0.98,
    metalness: 0.0,
    envMapIntensity: 0.04,
  });

  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 128;
  shadowCanvas.height = 128;
  const sCtx = shadowCanvas.getContext('2d')!;
  const sGrad = sCtx.createRadialGradient(64, 64, 6, 64, 64, 62);
  sGrad.addColorStop(0, 'rgba(14, 9, 5, 0.56)');
  sGrad.addColorStop(0.55, 'rgba(14, 9, 5, 0.26)');
  sGrad.addColorStop(1, 'rgba(14, 9, 5, 0.0)');
  sCtx.fillStyle = sGrad;
  sCtx.fillRect(0, 0, 128, 128);
  const contactShadowTex = new THREE.CanvasTexture(shadowCanvas);
  contactShadowTex.colorSpace = THREE.SRGBColorSpace;

  const contactShadow = new THREE.MeshBasicMaterial({
    map: contactShadowTex,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });

  const fabricSaffron = new THREE.MeshStandardMaterial({
    color: 0xbd7324,
    normalMap: textures.berberRugNormal,
    normalScale: new THREE.Vector2(0.4, 0.4),
    roughness: 0.93,
    metalness: 0.0,
    envMapIntensity: 0.14,
    side: THREE.DoubleSide,
  });

  const fabricCrimson = new THREE.MeshStandardMaterial({
    color: 0x82271e,
    normalMap: textures.berberRugNormal,
    normalScale: new THREE.Vector2(0.4, 0.4),
    roughness: 0.93,
    metalness: 0.0,
    envMapIntensity: 0.14,
    side: THREE.DoubleSide,
  });

  const laundryPalette = [0x2e4b6e, 0x9a372a, 0xc78632, 0xd9d0be, 0x526d4e].map(
    (hex) =>
      new THREE.MeshStandardMaterial({
        color: hex,
        normalMap: textures.berberRugNormal,
        normalScale: new THREE.Vector2(0.35, 0.35),
        roughness: 0.93,
        metalness: 0.0,
        envMapIntensity: 0.14,
        side: THREE.DoubleSide,
      }),
  );

  const rugCrimson = new THREE.MeshStandardMaterial({
    color: 0xf0d6ca,
    map: textures.berberRugAlbedo,
    normalMap: textures.berberRugNormal,
    normalScale: new THREE.Vector2(0.85, 0.85),
    roughness: 0.94,
    metalness: 0.0,
    envMapIntensity: 0.14,
    side: THREE.DoubleSide,
  });

  const rugSaffron = new THREE.MeshStandardMaterial({
    color: 0xeac992,
    map: textures.berberRugAlbedo,
    normalMap: textures.berberRugNormal,
    normalScale: new THREE.Vector2(0.85, 0.85),
    roughness: 0.94,
    metalness: 0.0,
    envMapIntensity: 0.14,
    side: THREE.DoubleSide,
  });

  const sackCloth = new THREE.MeshStandardMaterial({
    color: 0xa68d6c,
    normalMap: textures.berberRugNormal,
    normalScale: new THREE.Vector2(0.6, 0.6),
    roughness: 0.96,
    metalness: 0.0,
    envMapIntensity: 0.14,
  });

  const sand = new THREE.MeshStandardMaterial({
    color: 0xe2c39f,
    map: textures.sandAlbedo,
    normalMap: textures.sandNormal,
    normalScale: new THREE.Vector2(1.05, 1.05),
    roughness: 0.95,
    metalness: 0.0,
    envMapIntensity: 0.14,
  });

  const rock = new THREE.MeshStandardMaterial({
    color: 0xa87c58,
    map: textures.piseAlbedo,
    normalMap: textures.piseNormal,
    normalScale: new THREE.Vector2(1.15, 1.15),
    roughness: 0.94,
    metalness: 0.03,
    envMapIntensity: 0.15,
  });

  const palmTrunk = new THREE.MeshStandardMaterial({
    color: 0x5c422f,
    normalMap: textures.cedarNormal,
    normalScale: new THREE.Vector2(0.8, 0.8),
    roughness: 0.92,
    metalness: 0.0,
    envMapIntensity: 0.14,
  });

  const palmFrond = new THREE.MeshStandardMaterial({
    color: 0x4b612b,
    roughness: 0.8,
    metalness: 0.02,
    envMapIntensity: 0.16,
    side: THREE.DoubleSide,
  });

  const windowDark = new THREE.MeshStandardMaterial({
    color: 0x0c0806,
    roughness: 0.97,
    metalness: 0.0,
    envMapIntensity: 0.04,
  });

  const decalA = new THREE.MeshStandardMaterial({
    map: textures.siteADecal,
    roughness: 0.95,
    metalness: 0.0,
    envMapIntensity: 0.15,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  const decalB = new THREE.MeshStandardMaterial({
    map: textures.siteBDecal,
    roughness: 0.95,
    metalness: 0.0,
    envMapIntensity: 0.15,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  return {
    wallTerracotta,
    wallOchre,
    wallWhitewash,
    wallBlue,
    wallConcrete,
    brickMotif,
    stone,
    stoneDark,
    floorDirt,
    floorFlagstone,
    floorBejmat,
    floorAsphalt,
    cedar,
    trimCobalt,
    trimSage,
    trimCrimson,
    reed,
    zellige,
    water,
    terracottaPot,
    foliageGreen,
    brass,
    ironDark,
    dishWhite,
    tankBlack,
    acMetal,
    rope,
    lanternGlow,
    darkVault,
    contactShadow,
    fabricSaffron,
    fabricCrimson,
    laundryPalette,
    rugCrimson,
    rugSaffron,
    sackCloth,
    sand,
    rock,
    palmTrunk,
    palmFrond,
    windowDark,
    decalA,
    decalB,
    all: [
      wallTerracotta,
      wallOchre,
      wallWhitewash,
      wallBlue,
      wallConcrete,
      brickMotif,
      stone,
      stoneDark,
      floorDirt,
      floorFlagstone,
      floorBejmat,
      floorAsphalt,
      cedar,
      trimCobalt,
      trimSage,
      trimCrimson,
      reed,
      zellige,
      water,
      terracottaPot,
      foliageGreen,
      brass,
      ironDark,
      dishWhite,
      tankBlack,
      acMetal,
      rope,
      lanternGlow,
      darkVault,
      contactShadow,
      fabricSaffron,
      fabricCrimson,
      ...laundryPalette,
      rugCrimson,
      rugSaffron,
      sackCloth,
      sand,
      rock,
      palmTrunk,
      palmFrond,
      windowDark,
      decalA,
      decalB,
    ],
  };
}

function applyWorldBoxUVs(
  geo: THREE.BufferGeometry,
  tileMeters = 3.8,
  offsetX = 0,
  offsetY = 0,
  offsetZ = 0,
): THREE.BufferGeometry {
  if (!geo.attributes.normal) {
    geo.computeVertexNormals();
  }
  const pos = geo.attributes.position;
  const norm = geo.attributes.normal;
  let uv = geo.attributes.uv as THREE.BufferAttribute | undefined;
  if (!uv || uv.count !== pos.count) {
    uv = new THREE.BufferAttribute(new Float32Array(pos.count * 2), 2);
    geo.setAttribute('uv', uv);
  }

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) + offsetX;
    const y = pos.getY(i) + offsetY;
    const z = pos.getZ(i) + offsetZ;
    const ax = Math.abs(norm.getX(i));
    const ay = Math.abs(norm.getY(i));
    const az = Math.abs(norm.getZ(i));

    let u = 0;
    let v = 0;
    if (ay >= ax && ay >= az) {
      u = x / tileMeters;
      v = z / tileMeters;
    } else if (ax >= ay && ax >= az) {
      u = z / tileMeters;
      v = y / tileMeters;
    } else {
      u = x / tileMeters;
      v = y / tileMeters;
    }
    uv.setXY(i, u, v);
  }
  uv.needsUpdate = true;
  return geo;
}

function createBatteredWallGeo(
  w: number,
  h: number,
  d: number,
  batterTop = 0.95,
  tileMeters = 4.0,
  offsetX = 0,
  offsetY = 0,
  offsetZ = 0,
): THREE.BoxGeometry {
  const geo = new THREE.BoxGeometry(w, h, d, 2, 3, 2);
  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);

    const ny = (y + h / 2) / Math.max(0.01, h);
    const taper = 1.0 - ny * (1.0 - batterTop);
    pos.setXYZ(i, x * taper, y, z * taper);

    const groundAO = 0.56 + 0.44 * Math.min(1, ny / 0.34);
    const eaveAO = ny > 0.86 ? 0.86 : 1.0;
    const ao = groundAO * eaveAO;

    colors[i * 3] = ao;
    colors[i * 3 + 1] = ao;
    colors[i * 3 + 2] = ao;
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  applyWorldBoxUVs(geo, tileMeters, offsetX, offsetY, offsetZ);
  return geo;
}

function seededRand(seed: number): number {
  const n = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

/**
 * Irregular stepped ~115m x 110m town footprint matching the expanded perimeter.
 */
function isInsideTownFootprint(vx: number, vz: number): boolean {
  if (vx < -58 || vx > 57 || vz < -55.5 || vz > 54.0) return false;
  if (vx > 36.5 && vz < -41.0) return false;
  if (vx < -39.0 && vz > 48.0) return false;
  return true;
}

export async function buildMoroccanDesertTown(
  maxAnisotropy: number,
  enableShadows: boolean,
): Promise<TownBuildResult> {
  const textures = await createMoroccanTextures(maxAnisotropy);
  const mats = createMaterials(textures);
  const disposables: THREE.BufferGeometry[] = [];
  const colliders: ColliderBox[] = [];
  const ramps: WalkableRamp[] = [];
  const lanternLights: Array<[number, number, number]> = [];

  const trackGeo = <T extends THREE.BufferGeometry>(geo: T): T => {
    disposables.push(geo);
    return geo;
  };

  const makeMesh = (
    geo: THREE.BufferGeometry,
    mat: THREE.Material,
    castShadow = true,
    receiveShadow = true,
  ): THREE.Mesh => {
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = enableShadows && castShadow;
    m.receiveShadow = enableShadows && receiveShadow;
    return m;
  };

  const addBoxCollider = (cx: number, minY: number, cz: number, w: number, h: number, d: number) => {
    colliders.push({
      minX: cx - w / 2,
      maxX: cx + w / 2,
      minY,
      maxY: minY + h,
      minZ: cz - d / 2,
      maxZ: cz + d / 2,
    });
  };

  const details = createStreetDetailFactory({
    mats,
    trackGeo,
    makeMesh,
    applyWorldBoxUVs,
    addBoxCollider,
  });

  const getWallMat = (style: WallStyle): THREE.MeshStandardMaterial => {
    switch (style) {
      case 'ochre':
        return mats.wallOchre;
      case 'whitewash':
        return mats.wallWhitewash;
      case 'blue':
        return mats.wallBlue;
      case 'concrete':
        return mats.wallConcrete;
      default:
        return mats.wallTerracotta;
    }
  };

  const getTrimMat = (trim: TrimStyle): THREE.MeshStandardMaterial => {
    switch (trim) {
      case 'cobalt':
        return mats.trimCobalt;
      case 'sage':
        return mats.trimSage;
      case 'crimson':
        return mats.trimCrimson;
      default:
        return mats.cedar;
    }
  };

  const getFloorMat = (kind: FloorKind): { mat: THREE.MeshStandardMaterial; tile: number } => {
    switch (kind) {
      case 'dirt':
        return { mat: mats.floorDirt, tile: 5.5 };
      case 'flagstone':
        return { mat: mats.floorFlagstone, tile: 4.2 };
      case 'bejmat':
        return { mat: mats.floorBejmat, tile: 2.8 };
      case 'asphalt':
        return { mat: mats.floorAsphalt, tile: 5.0 };
      default:
        return { mat: mats.stone, tile: 3.6 };
    }
  };

  const root = new THREE.Group();
  root.name = 'Ksar_Ait_Benhaddou_Full_CS_Town';

  const beamGeo = trackGeo(new THREE.CylinderGeometry(0.075, 0.09, 0.95, 8));
  beamGeo.rotateX(Math.PI / 2);
  applyWorldBoxUVs(beamGeo, 1.4);

  // Shared everyday prop geometries
  const potGeo = trackGeo(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.0, 0.0),
        new THREE.Vector2(0.14, 0.0),
        new THREE.Vector2(0.22, 0.24),
        new THREE.Vector2(0.24, 0.42),
        new THREE.Vector2(0.2, 0.44),
      ],
      12,
    ),
  );
  const shrubGeo = trackGeo(new THREE.IcosahedronGeometry(0.24, 1));
  const dishBowlGeo = trackGeo(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.0, 0.0),
        new THREE.Vector2(0.16, 0.03),
        new THREE.Vector2(0.32, 0.1),
        new THREE.Vector2(0.46, 0.21),
      ],
      16,
    ),
  );
  const dishMastGeo = trackGeo(new THREE.CylinderGeometry(0.035, 0.045, 0.68, 8));
  const dishStrutGeo = trackGeo(new THREE.CylinderGeometry(0.015, 0.015, 0.56, 6));
  const dishArmGeo = trackGeo(new THREE.CylinderGeometry(0.014, 0.018, 0.48, 6));
  const dishLnbGeo = trackGeo(new THREE.CylinderGeometry(0.038, 0.028, 0.1, 8));
  const tankBodyGeo = trackGeo(new THREE.CylinderGeometry(0.54, 0.54, 1.15, 16));
  const tankCapGeo = trackGeo(new THREE.CylinderGeometry(0.22, 0.54, 0.18, 16));
  const tankLidGeo = trackGeo(new THREE.CylinderGeometry(0.18, 0.18, 0.08, 12));
  const antennaMastGeo = trackGeo(new THREE.CylinderGeometry(0.025, 0.035, 2.2, 6));
  const antennaBoomGeo = trackGeo(new THREE.BoxGeometry(0.03, 0.03, 1.1));
  const antennaElementGeo = trackGeo(new THREE.BoxGeometry(0.75, 0.02, 0.02));
  const acBoxGeo = trackGeo(new THREE.BoxGeometry(0.84, 0.58, 0.34));
  const acFanGeo = trackGeo(new THREE.CylinderGeometry(0.2, 0.2, 0.04, 14));
  acFanGeo.rotateX(Math.PI / 2);
  const acBracketGeo = trackGeo(new THREE.BoxGeometry(0.05, 0.06, 0.38));
  const acPipeGeo = trackGeo(new THREE.CylinderGeometry(0.022, 0.022, 1.1, 6));
  const garmentShirtGeo = trackGeo(new THREE.PlaneGeometry(0.56, 0.66));
  const garmentSleeveGeo = trackGeo(new THREE.PlaneGeometry(0.92, 0.2));
  const garmentSheetGeo = trackGeo(new THREE.PlaneGeometry(0.88, 1.05));
  const garmentTunicGeo = trackGeo(new THREE.PlaneGeometry(0.62, 1.15));

  const buildWorldBox = (
    w: number,
    h: number,
    d: number,
    mat: THREE.Material,
    tileMeters = 3.2,
    ox = 0,
    oy = 0,
    oz = 0,
    cast = true,
    recv = true,
  ) => {
    const geo = trackGeo(new THREE.BoxGeometry(w, h, d));
    applyWorldBoxUVs(geo, tileMeters, ox, oy, oz);
    return makeMesh(geo, mat, cast, recv);
  };

  // =========================================================================
  // 1. COMPOSITE ROOFTOP & LIVED-IN PROPS
  // =========================================================================

  const createSatelliteDish = (x: number, y: number, z: number, yaw: number): THREE.Group => {
    const g = new THREE.Group();
    g.name = 'Rooftop_Satellite_Dish';
    g.position.set(x, y, z);

    const mast = makeMesh(dishMastGeo, mats.ironDark);
    mast.position.y = 0.34;
    g.add(mast);

    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      const strut = makeMesh(dishStrutGeo, mats.ironDark, false, true);
      strut.position.set(Math.sin(a) * 0.18, 0.24, Math.cos(a) * 0.18);
      strut.rotation.z = -Math.sin(a) * 0.55;
      strut.rotation.x = Math.cos(a) * 0.55;
      g.add(strut);
    }

    const pivot = new THREE.Group();
    pivot.position.y = 0.64;
    pivot.rotation.y = yaw;
    pivot.rotation.x = 0.85;
    pivot.add(makeMesh(dishBowlGeo, mats.dishWhite));

    const arm = makeMesh(dishArmGeo, mats.ironDark, false, false);
    arm.position.set(0, 0.2, 0.14);
    arm.rotation.x = 0.52;
    pivot.add(arm);

    const lnb = makeMesh(dishLnbGeo, mats.tankBlack, false, false);
    lnb.position.set(0, 0.4, 0.24);
    lnb.rotation.x = -0.35;
    pivot.add(lnb);

    g.add(pivot);
    return g;
  };

  const createWaterTank = (x: number, y: number, z: number): THREE.Group => {
    const g = new THREE.Group();
    g.name = 'Rooftop_Water_Tank';
    g.position.set(x, y, z);

    const stand = buildWorldBox(1.12, 0.32, 1.12, mats.ironDark, 1.6);
    stand.position.y = 0.16;
    const tank = makeMesh(tankBodyGeo, mats.tankBlack);
    tank.position.y = 0.32 + 0.575;
    const cap = makeMesh(tankCapGeo, mats.tankBlack);
    cap.position.y = 0.32 + 1.15 + 0.09;
    const lid = makeMesh(tankLidGeo, mats.tankBlack);
    lid.position.y = 0.32 + 1.15 + 0.21;

    g.add(stand, tank, cap, lid);
    return g;
  };

  const createTvAntenna = (x: number, y: number, z: number, yaw: number): THREE.Group => {
    const g = new THREE.Group();
    g.name = 'Rooftop_TV_Antenna';
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    const mast = makeMesh(antennaMastGeo, mats.ironDark);
    mast.position.y = 1.1;
    const boom = makeMesh(antennaBoomGeo, mats.ironDark, false, false);
    boom.position.y = 2.08;
    g.add(mast, boom);

    for (let i = 0; i < 5; i++) {
      const el = makeMesh(antennaElementGeo, mats.ironDark, false, false);
      el.position.set(0, 2.08, -0.45 + i * 0.22);
      el.scale.x = 1.0 - i * 0.12;
      g.add(el);
    }
    return g;
  };

  const createAcUnit = (x: number, y: number, z: number, rotY: number): THREE.Group => {
    const g = new THREE.Group();
    g.name = 'Wall_Split_AC_Unit';
    g.position.set(x, y, z);
    g.rotation.y = rotY;

    const box = makeMesh(acBoxGeo, mats.acMetal);
    box.position.set(0, 0, 0.2);
    const fan = makeMesh(acFanGeo, mats.windowDark, false, false);
    fan.position.set(-0.14, 0, 0.38);

    const bL = makeMesh(acBracketGeo, mats.ironDark, false, true);
    bL.position.set(-0.3, -0.32, 0.18);
    const bR = makeMesh(acBracketGeo, mats.ironDark, false, true);
    bR.position.set(0.3, -0.32, 0.18);

    const pipe = makeMesh(acPipeGeo, mats.tankBlack, false, false);
    pipe.position.set(0.45, -0.35, 0.05);

    g.add(box, fan, bL, bR, pipe);
    return g;
  };

  const createPottedCluster = (x: number, y: number, z: number, seed = 1, count = 3): THREE.Group => {
    const g = new THREE.Group();
    g.name = 'Terracotta_Potted_Plants';
    g.position.set(x, y, z);

    const offsets: Array<[number, number, number]> = [
      [0, 0, 1.0],
      [0.42, 0.14, 0.78],
      [-0.36, 0.2, 0.85],
      [0.12, -0.34, 0.7],
    ];
    for (let i = 0; i < Math.min(count, offsets.length); i++) {
      const [ox, oz, baseScale] = offsets[i];
      const sc = baseScale * (0.88 + seededRand(seed + i * 7) * 0.25);
      const pot = makeMesh(potGeo, mats.terracottaPot);
      pot.position.set(ox, 0, oz);
      pot.scale.setScalar(sc);
      g.add(pot);

      const bush = makeMesh(shrubGeo, mats.foliageGreen);
      bush.position.set(ox, 0.44 * sc, oz);
      bush.scale.setScalar(sc * (0.85 + (i % 2) * 0.25));
      g.add(bush);
    }
    return g;
  };

  const createJulietBalcony = (
    x: number,
    y: number,
    z: number,
    w: number,
    rotY: number,
    hasPots = true,
    seed = 1,
  ): THREE.Group => {
    const g = new THREE.Group();
    g.name = 'Wrought_Iron_Juliet_Balcony';
    g.position.set(x, y, z);
    g.rotation.y = rotY;

    const depth = 0.92;
    const sill = buildWorldBox(w, 0.16, depth, mats.stoneDark, 2.2);
    sill.position.set(0, 0, depth / 2);
    g.add(sill);

    const railH = 0.95;
    const railTop = makeMesh(trackGeo(new THREE.BoxGeometry(w, 0.05, 0.05)), mats.ironDark);
    railTop.position.set(0, railH, depth - 0.06);
    const railBot = makeMesh(trackGeo(new THREE.BoxGeometry(w, 0.04, 0.04)), mats.ironDark);
    railBot.position.set(0, 0.12, depth - 0.06);
    g.add(railTop, railBot);

    const sideRailGeo = trackGeo(new THREE.BoxGeometry(0.05, 0.05, depth));
    const sideL = makeMesh(sideRailGeo, mats.ironDark);
    sideL.position.set(-w / 2 + 0.03, railH, depth / 2);
    const sideR = makeMesh(sideRailGeo, mats.ironDark);
    sideR.position.set(w / 2 - 0.03, railH, depth / 2);
    g.add(sideL, sideR);

    const postGeo = trackGeo(new THREE.CylinderGeometry(0.018, 0.018, railH - 0.06, 6));
    const bars = Math.max(4, Math.floor(w / 0.26));
    for (let i = 0; i < bars; i++) {
      const bx = -w / 2 + 0.06 + (i * (w - 0.12)) / Math.max(1, bars - 1);
      const bar = makeMesh(postGeo, mats.ironDark, false, true);
      bar.position.set(bx, railH / 2 + 0.04, depth - 0.06);
      g.add(bar);
    }

    if (hasPots) {
      g.add(createPottedCluster(-w * 0.25, 0.08, depth * 0.45, seed, 2));
    }
    return g;
  };

  const createClothesline = (
    x1: number,
    y1: number,
    z1: number,
    x2: number,
    y2: number,
    z2: number,
    seed = 1,
  ): THREE.Group => {
    const g = new THREE.Group();
    g.name = 'Alley_Hanging_Laundry';

    const midX = (x1 + x2) / 2;
    const midY = (y1 + y2) / 2 - 0.55;
    const midZ = (z1 + z2) / 2;

    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(x1, y1, z1),
      new THREE.Vector3(midX, midY, midZ),
      new THREE.Vector3(x2, y2, z2),
    ]);
    const ropeGeo = trackGeo(new THREE.TubeGeometry(curve, 16, 0.018, 5, false));
    g.add(makeMesh(ropeGeo, mats.rope, false, false));

    const span = Math.hypot(x2 - x1, z2 - z1);
    const count = Math.max(5, Math.min(12, Math.floor(span / 1.1)));
    const lineYaw = Math.atan2(x2 - x1, z2 - z1) + Math.PI / 2;

    for (let i = 0; i < count; i++) {
      const t = 0.1 + (i / Math.max(1, count - 1)) * 0.8;
      const pt = curve.getPoint(t);
      const r = seededRand(seed * 17 + i * 5);
      const mat = mats.laundryPalette[Math.floor(r * mats.laundryPalette.length) % mats.laundryPalette.length];

      const item = new THREE.Group();
      item.position.copy(pt);
      item.rotation.y = lineYaw + (r - 0.5) * 0.24;
      item.rotation.z = (seededRand(seed + i * 11) - 0.5) * 0.09;

      if (i % 3 === 0) {
        const sheet = makeMesh(garmentSheetGeo, mat, true, false);
        sheet.position.y = -0.52;
        item.add(sheet);
      } else if (i % 3 === 1) {
        const tunic = makeMesh(garmentTunicGeo, mat, true, false);
        tunic.position.y = -0.56;
        const sl = makeMesh(garmentSleeveGeo, mat, true, false);
        sl.position.y = -0.14;
        item.add(tunic, sl);
      } else {
        const shirt = makeMesh(garmentShirtGeo, mat, true, false);
        shirt.position.y = -0.33;
        const sl = makeMesh(garmentSleeveGeo, mat, true, false);
        sl.position.y = -0.11;
        item.add(shirt, sl);
      }
      g.add(item);
    }

    return g;
  };

  const createExteriorApartmentStair = (
    name: string,
    xStart: number,
    xEnd: number,
    zCenter: number,
    depthZ: number,
    yStart: number,
    yEnd: number,
    steps = 12,
  ): THREE.Group => {
    const g = new THREE.Group();
    g.name = name;

    const minX = Math.min(xStart, xEnd);
    const maxX = Math.max(xStart, xEnd);
    const totalW = maxX - minX;
    const stepW = totalW / steps;
    const minY = Math.min(yStart, yEnd);

    for (let i = 0; i < steps; i++) {
      const frac = (i + 1) / steps;
      const topY = yStart + frac * (yEnd - yStart);
      const sx = xStart + (i + 0.5) * ((xEnd - xStart) / steps);
      const stepH = Math.max(0.2, topY - minY);
      const st = buildWorldBox(stepW + 0.04, stepH, depthZ, mats.floorFlagstone, 2.8, sx, minY, zCenter);
      st.position.set(sx, minY + stepH / 2, zCenter);
      g.add(st);
    }

    const railZ = zCenter + depthZ / 2 - 0.08;
    const postGeo = trackGeo(new THREE.CylinderGeometry(0.025, 0.025, 0.95, 6));
    for (let i = 0; i <= steps; i += 2) {
      const frac = i / steps;
      const px = xStart + frac * (xEnd - xStart);
      const py = yStart + frac * (yEnd - yStart);
      const post = makeMesh(postGeo, mats.ironDark);
      post.position.set(px, py + 0.47, railZ);
      g.add(post);
    }

    const railLen = Math.hypot(xEnd - xStart, yEnd - yStart);
    const slopeAngle = Math.atan2(yEnd - yStart, xEnd - xStart);
    const railBar = makeMesh(trackGeo(new THREE.BoxGeometry(railLen, 0.05, 0.05)), mats.ironDark);
    railBar.position.set((xStart + xEnd) / 2, (yStart + yEnd) / 2 + 0.94, railZ);
    railBar.rotation.z = slopeAngle;
    g.add(railBar);

    ramps.push({
      minX,
      maxX,
      minZ: zCenter - depthZ / 2,
      maxZ: zCenter + depthZ / 2,
      axis: 'x',
      yStart: xStart < xEnd ? yStart : yEnd,
      yEnd: xStart < xEnd ? yEnd : yStart,
    });

    return g;
  };

  // =========================================================================
  // 2. ARCHITECTURAL MODULES (Houses, Apartments, Towers, Arches)
  // =========================================================================

  const createAngleTower = (
    x: number,
    baseY: number,
    z: number,
    width: number,
    height: number,
    style: WallStyle = 'ochre',
    withAntenna = false,
    registerCollider = true,
  ): THREE.Group => {
    const group = new THREE.Group();
    group.name = 'Angle_Tower';
    group.position.set(x, baseY, z);

    const wallMat = getWallMat(style);
    const plinthH = 1.25;
    const plinth = buildWorldBox(width + 0.4, plinthH, width + 0.4, mats.stoneDark, 2.8, x, baseY, z);
    plinth.position.y = plinthH / 2 - 0.25;
    group.add(plinth);

    const lowerH = height * 0.64;
    const shaft = makeMesh(
      trackGeo(createBatteredWallGeo(width, lowerH, width, 0.89, 4.0, x, baseY, z)),
      wallMat,
    );
    shaft.position.y = lowerH / 2;
    group.add(shaft);

    const upperH = height * 0.36;
    const upperW = width * 0.86;
    const upper = buildWorldBox(upperW, upperH, upperW, mats.brickMotif, 2.4, x, baseY + lowerH, z);
    upper.position.y = lowerH + upperH / 2;
    group.add(upper);

    const cornice = makeMesh(
      trackGeo(createBatteredWallGeo(upperW + 0.42, 0.34, upperW + 0.42, 1.03, 3.8, x, baseY + lowerH, z)),
      mats.wallTerracotta,
    );
    cornice.position.y = lowerH;
    group.add(cornice);

    const parapet = makeMesh(
      trackGeo(createBatteredWallGeo(upperW + 0.16, 0.48, upperW + 0.16, 0.96, 3.8, x, baseY + height, z)),
      wallMat,
    );
    parapet.position.y = height + 0.24;
    group.add(parapet);

    const hornGeo = trackGeo(new THREE.ConeGeometry(0.32, 0.92, 4));
    hornGeo.rotateY(Math.PI / 4);
    applyWorldBoxUVs(hornGeo, 2.5);
    const half = (upperW + 0.08) / 2 - 0.3;
    for (const [hx, hz] of [
      [-half, -half],
      [half, -half],
      [-half, half],
      [half, half],
    ]) {
      const horn = makeMesh(hornGeo, wallMat);
      horn.position.set(hx, height + 0.88, hz);
      group.add(horn);
    }

    const slitGeoNS = trackGeo(new THREE.BoxGeometry(0.24, 0.96, 0.18));
    const slitGeoEW = trackGeo(new THREE.BoxGeometry(0.18, 0.96, 0.24));
    for (const wy of [height * 0.42, height * 0.78]) {
      const dist = width * 0.45;
      const sN = makeMesh(slitGeoNS, mats.windowDark, false, false);
      sN.position.set(0, wy, -dist);
      const sS = makeMesh(slitGeoNS, mats.windowDark, false, false);
      sS.position.set(0, wy, dist);
      const sE = makeMesh(slitGeoEW, mats.windowDark, false, false);
      sE.position.set(dist, wy, 0);
      const sW = makeMesh(slitGeoEW, mats.windowDark, false, false);
      sW.position.set(-dist, wy, 0);
      group.add(sN, sS, sE, sW);
    }

    if (withAntenna) {
      group.add(createTvAntenna(0.45, height + 0.48, -0.35, 0.6));
    }

    if (registerCollider) {
      addBoxCollider(x, baseY, z, width, height, width);
    }
    return group;
  };

  const createCedarBalcony = (
    x: number,
    y: number,
    z: number,
    w: number,
    rotY: number,
    withRug: 'crimson' | 'saffron' | null = 'crimson',
  ): THREE.Group => {
    const group = new THREE.Group();
    group.name = 'Cedar_Mashrabiya_Balcony';
    group.position.set(x, y, z);
    group.rotation.y = rotY;

    const depth = 1.45;
    const deck = buildWorldBox(w, 0.18, depth, mats.cedar, 1.8);
    deck.position.set(0, 0, depth / 2);
    group.add(deck);

    const corbels = Math.max(2, Math.floor(w / 1.2));
    const corbelGeo = trackGeo(new THREE.BoxGeometry(0.16, 0.24, depth + 0.25));
    applyWorldBoxUVs(corbelGeo, 1.6);
    for (let i = 0; i < corbels; i++) {
      const cx = -w / 2 + 0.35 + (i * (w - 0.7)) / Math.max(1, corbels - 1);
      const corbel = makeMesh(corbelGeo, mats.cedar);
      corbel.position.set(cx, -0.18, depth / 2);
      group.add(corbel);
    }

    const rail = buildWorldBox(w, 0.12, 0.12, mats.cedar, 1.6);
    rail.position.set(0, 0.95, depth - 0.08);
    group.add(rail);

    const postGeo = trackGeo(new THREE.BoxGeometry(0.1, 0.95, 0.1));
    applyWorldBoxUVs(postGeo, 1.6);
    const spindles = Math.max(3, Math.floor(w / 0.55));
    for (let i = 0; i < spindles; i++) {
      const sx = -w / 2 + 0.18 + (i * (w - 0.36)) / Math.max(1, spindles - 1);
      const sp = makeMesh(postGeo, mats.cedar);
      sp.position.set(sx, 0.48, depth - 0.08);
      group.add(sp);
    }

    if (withRug) {
      const rug = makeMesh(
        trackGeo(new THREE.PlaneGeometry(1.3, 2.2)),
        withRug === 'crimson' ? mats.rugCrimson : mats.rugSaffron,
      );
      rug.position.set(0.15, -0.05, depth + 0.04);
      rug.rotation.x = -0.04;
      group.add(rug);
    }

    return group;
  };

  const createTownHouseBlock = (spec: HouseSpec): THREE.Group => {
    const {
      name,
      x,
      baseY,
      z,
      w,
      h,
      d,
      style,
      trim,
      seed = 1,
      doorSide,
      doorOffset = 0,
      doorBaseY = baseY,
      upperSetback,
      balconies = [],
      acUnits = [],
      shopfronts = [],
      wallPipes = [],
      rooftop,
      registerCollider = true,
    } = spec;

    const group = new THREE.Group();
    group.name = name;
    group.position.set(x, baseY, z);

    const wallMat = getWallMat(style);
    const defaultTrim: TrimStyle =
      trim ??
      (style === 'whitewash'
        ? 'cobalt'
        : style === 'blue'
          ? 'cedar'
          : style === 'concrete'
            ? 'sage'
            : seed % 2 === 0
              ? 'crimson'
              : 'cedar');
    const trimMat = getTrimMat(defaultTrim);

    const plinth = buildWorldBox(w + 0.24, 1.25, d + 0.24, mats.stoneDark, 2.8, x, baseY, z);
    plinth.position.y = 0.25;
    group.add(plinth);

    const batter = style === 'concrete' || style === 'whitewash' ? 0.985 : 0.95;
    const body = makeMesh(
      trackGeo(createBatteredWallGeo(w, h, d, batter, 4.0, x, baseY, z)),
      wallMat,
    );
    body.position.y = h / 2;
    group.add(body);

    if (style === 'terracotta' || style === 'ochre') {
      const frieze = buildWorldBox(w * 0.96, 0.56, d * 0.96, mats.brickMotif, 2.4, x, baseY + h - 0.72, z);
      frieze.position.y = h - 0.72;
      group.add(frieze);
    } else {
      const slabBand = buildWorldBox(w * 1.005, 0.26, d * 1.005, mats.wallConcrete, 2.4, x, baseY + h - 0.14, z);
      slabBand.position.y = h - 0.14;
      group.add(slabBand);
    }

    // Broken plaster & exposed masonry patches at lower street corners
    const hwB = (w * 0.97) / 2;
    const hdB = (d * 0.97) / 2;
    group.add(details.createBrokenPlasterPatch(-hwB + 0.9, 1.15, hdB, 0));
    group.add(details.createBrokenPlasterPatch(hwB - 0.9, 1.15, -hdB, Math.PI));

    // Roof parapet rim
    const rimH = 0.55 + (seed % 3) * 0.14;
    const rimThick = 0.34;
    const tw = w * 0.96;
    const td = d * 0.96;
    const rimN = makeMesh(
      trackGeo(createBatteredWallGeo(tw, rimH, rimThick, 0.98, 3.8, x, baseY + h, z)),
      wallMat,
    );
    rimN.position.set(0, h + rimH / 2, -td / 2 + rimThick / 2);
    const rimS = rimN.clone();
    rimS.position.z = td / 2 - rimThick / 2;
    const rimE = makeMesh(
      trackGeo(createBatteredWallGeo(rimThick, rimH, td, 0.98, 3.8, x, baseY + h, z)),
      wallMat,
    );
    rimE.position.set(tw / 2 - rimThick / 2, h + rimH / 2, 0);
    const rimW = rimE.clone();
    rimW.position.x = -tw / 2 + rimThick / 2;
    group.add(rimN, rimS, rimE, rimW);

    if (style === 'terracotta' || style === 'ochre') {
      const countX = Math.max(2, Math.floor((tw - 1.2) / 1.8));
      for (let i = 0; i < countX; i++) {
        const bx = -tw / 2 + 0.8 + (i * (tw - 1.6)) / Math.max(1, countX - 1);
        const bF = makeMesh(beamGeo, mats.cedar, true, false);
        bF.position.set(bx, h - 0.35, td / 2 + 0.24);
        const bB = makeMesh(beamGeo, mats.cedar, true, false);
        bB.position.set(bx, h - 0.35, -td / 2 - 0.24);
        group.add(bF, bB);
      }
    }

    // Ground & upper story windows (ground-floor windows get wrought-iron grilles)
    const winGeo = trackGeo(new THREE.BoxGeometry(0.7, 1.08, 0.14));
    const shutterGeo = trackGeo(new THREE.BoxGeometry(0.32, 1.08, 0.06));
    applyWorldBoxUVs(shutterGeo, 1.4);
    const lintelGeo = trackGeo(new THREE.BoxGeometry(0.96, 0.14, 0.22));
    applyWorldBoxUVs(lintelGeo, 1.6);

    const addWindowAssembly = (
      wx: number,
      wy: number,
      wz: number,
      rotY: number,
      wSeed: number,
      withGrille: boolean,
    ) => {
      const wg = new THREE.Group();
      wg.position.set(wx, wy, wz);
      wg.rotation.y = rotY;
      wg.add(makeMesh(winGeo, mats.windowDark, false, false));
      const lintel = makeMesh(lintelGeo, mats.cedar, false, true);
      lintel.position.set(0, 0.6, 0.04);
      wg.add(lintel);

      if (withGrille) {
        wg.add(details.createWindowGrille(0, 0, 0.02, 0));
      } else {
        const ajar = seededRand(wSeed) > 0.38;
        const shL = makeMesh(shutterGeo, trimMat);
        shL.position.set(-0.44, 0, ajar ? 0.12 : 0.08);
        shL.rotation.y = ajar ? -0.55 : 0;
        const shR = makeMesh(shutterGeo, trimMat);
        shR.position.set(0.44, 0, ajar ? 0.14 : 0.08);
        shR.rotation.y = ajar ? 0.65 : 0;
        wg.add(shL, shR);
      }
      group.add(wg);
    };

    const groundWinY = doorBaseY - baseY + 1.85;
    const floors =
      h >= 9.0
        ? [groundWinY, h * 0.48, h * 0.76]
        : [groundWinY, h * 0.62];

    const winCountX = Math.max(2, Math.floor(tw / 3.8));
    floors.forEach((fy, fIdx) => {
      for (let i = 0; i < winCountX; i++) {
        const wx = -tw / 2 + 1.8 + (i * Math.max(0.2, tw - 3.6)) / Math.max(1, winCountX - 1);
        addWindowAssembly(wx, fy, (d * 0.97) / 2 + 0.03, 0, seed + fIdx * 13 + i * 3, fIdx === 0);
        addWindowAssembly(wx, fy, -(d * 0.97) / 2 - 0.03, Math.PI, seed + fIdx * 19 + i * 5, fIdx === 0);
      }
    });

    const winCountZ = Math.max(2, Math.floor(td / 4.2));
    floors.forEach((fy, fIdx) => {
      for (let i = 0; i < winCountZ; i++) {
        const wz = -td / 2 + 2.0 + (i * Math.max(0.2, td - 4.0)) / Math.max(1, winCountZ - 1);
        addWindowAssembly((w * 0.97) / 2 + 0.03, fy, wz, Math.PI / 2, seed + fIdx * 23 + i * 7, fIdx === 0);
        addWindowAssembly(-(w * 0.97) / 2 - 0.03, fy, wz, -Math.PI / 2, seed + fIdx * 29 + i * 9, fIdx === 0);
      }
    });

    const placeOnFacade = (side: CardinalSide, offsetAlong: number, localY: number) => {
      const hw = (w * 0.975) / 2;
      const hd = (d * 0.975) / 2;
      if (side === 'S') return { fx: offsetAlong, fy: localY, fz: hd, ry: 0 };
      if (side === 'N') return { fx: offsetAlong, fy: localY, fz: -hd, ry: Math.PI };
      if (side === 'E') return { fx: hw, fy: localY, fz: offsetAlong, ry: Math.PI / 2 };
      return { fx: -hw, fy: localY, fz: offsetAlong, ry: -Math.PI / 2 };
    };

    if (doorSide) {
      const doorG = new THREE.Group();
      const localDoorY = doorBaseY - baseY;
      const doorH = 2.25;
      const doorW = 1.22;
      const doorPanel = makeMesh(trackGeo(new THREE.BoxGeometry(doorW, doorH, 0.14)), trimMat);
      doorPanel.position.y = doorH / 2;
      const frame = buildWorldBox(doorW + 0.3, doorH + 0.2, 0.22, mats.stoneDark, 1.8);
      frame.position.y = doorH / 2 + 0.05;
      const stoop = buildWorldBox(doorW + 0.72, 0.2, 0.72, mats.floorFlagstone, 2.0);
      stoop.position.set(0, 0.08, 0.36);
      const knob = makeMesh(trackGeo(new THREE.SphereGeometry(0.055, 8, 8)), mats.brass);
      knob.position.set(0.36, 1.06, 0.11);
      doorG.add(frame, doorPanel, stoop, knob);

      const { fx, fy, fz, ry } = placeOnFacade(doorSide, doorOffset, localDoorY);
      doorG.position.set(fx, fy, fz);
      doorG.rotation.y = ry;
      group.add(doorG);
    }

    // Ground-floor shopfront bays (recessed awning + roll-up metal shutters)
    for (const sf of shopfronts) {
      const sfLocalY = (sf.baseY ?? doorBaseY) - baseY;
      const { fx, fy, fz, ry } = placeOnFacade(sf.side, sf.offset, sfLocalY);
      group.add(
        details.createShopfront(
          fx,
          fy,
          fz,
          ry,
          sf.width ?? 3.8,
          sf.shutterClosed ?? 0.38,
          sf.awning ?? 'saffron',
        ),
      );
    }

    // Wall downspouts / exterior conduit pipes
    for (const wp of wallPipes) {
      const { fx, fy, fz, ry } = placeOnFacade(wp.side, wp.offset, 0.8);
      group.add(details.createWallPipe(fx, fy, fz, h - 1.1, ry));
    }

    for (const [bIdx, b] of balconies.entries()) {
      const { fx, fy, fz, ry } = placeOnFacade(b.side, b.offset, b.y);
      if (b.kind === 'cedar') {
        group.add(createCedarBalcony(fx, fy, fz, 3.4, ry, b.rug ?? null));
      } else {
        group.add(createJulietBalcony(fx, fy, fz, 2.6, ry, b.pots ?? true, seed + bIdx * 11));
      }
    }

    for (const ac of acUnits) {
      const { fx, fy, fz, ry } = placeOnFacade(ac.side, ac.offset, ac.y);
      group.add(createAcUnit(fx, fy, fz, ry));
    }

    let roofTopY = h;
    let roofCenterX = 0;
    let roofCenterZ = 0;
    let roofW = tw;
    let roofD = td;
    if (upperSetback) {
      const uw = w * upperSetback.wFrac;
      const ud = d * upperSetback.dFrac;
      const uh = upperSetback.h;
      const uStyle = upperSetback.style ?? style;
      const uMat = getWallMat(uStyle);
      const upper = makeMesh(
        trackGeo(createBatteredWallGeo(uw, uh, ud, 0.97, 4.0, x + upperSetback.dx, baseY + h, z + upperSetback.dz)),
        uMat,
      );
      upper.position.set(upperSetback.dx, h + uh / 2, upperSetback.dz);
      group.add(upper);

      const uParapet = buildWorldBox(
        uw * 0.96,
        0.38,
        ud * 0.96,
        uStyle === 'concrete' ? mats.wallConcrete : mats.stoneDark,
        2.8,
        x + upperSetback.dx,
        baseY + h + uh,
        z + upperSetback.dz,
      );
      uParapet.position.set(upperSetback.dx, h + uh + 0.16, upperSetback.dz);
      group.add(uParapet);

      roofTopY = h + uh + 0.34;
      roofCenterX = upperSetback.dx;
      roofCenterZ = upperSetback.dz;
      roofW = uw * 0.8;
      roofD = ud * 0.8;
    }

    if (rooftop) {
      if (rooftop.pergola) {
        const px = upperSetback ? -upperSetback.dx * 0.7 : 0;
        const pz = upperSetback ? -upperSetback.dz * 0.7 : 0;
        group.add(details.createRooftopPergola(px, h + 0.02, pz, Math.min(4.2, tw * 0.45), Math.min(3.4, td * 0.4), (seed % 4) * 0.2));
      }
      if (rooftop.waterTank) {
        group.add(createWaterTank(roofCenterX - roofW * 0.25, roofTopY, roofCenterZ - roofD * 0.22));
      }
      const dishCount = rooftop.dishes ?? 0;
      for (let i = 0; i < dishCount; i++) {
        const dx = roofCenterX + (i === 0 ? roofW * 0.25 : -roofW * 0.15);
        const dz = roofCenterZ + (i === 0 ? roofD * 0.24 : roofD * 0.26);
        const yaw = 0.28 + seededRand(seed + i * 31) * 0.55;
        group.add(createSatelliteDish(dx, roofTopY, dz, yaw));
      }
      if (rooftop.antenna) {
        group.add(
          createTvAntenna(
            roofCenterX + roofW * 0.28,
            roofTopY,
            roofCenterZ - roofD * 0.26,
            seededRand(seed + 19) * Math.PI,
          ),
        );
      }
      if (rooftop.chimney) {
        const chim = buildWorldBox(0.58, 1.1, 0.58, mats.wallTerracotta, 2.2);
        chim.position.set(roofCenterX - roofW * 0.28, roofTopY + 0.54, roofCenterZ + roofD * 0.2);
        group.add(chim);
      }
      if (rooftop.pots) {
        group.add(createPottedCluster(0, h, td * 0.28, seed + 41, 3));
      }
    }

    if (registerCollider) {
      addBoxCollider(x, baseY, z, w * 0.96, h + 1.0, d * 0.96);
    }
    return group;
  };

  const createOverheadSkybridge = (
    name: string,
    x: number,
    baseY: number,
    z: number,
    spanWidth: number,
    clearHeight: number,
    bridgeHeight: number,
    depth: number,
    rotY = 0,
    style: WallStyle = 'ochre',
  ): THREE.Group => {
    const group = new THREE.Group();
    group.name = name;
    group.position.set(x, baseY, z);
    group.rotation.y = rotY;

    const wallMat = getWallMat(style);
    const halfW = spanWidth / 2;
    const archR = Math.min(halfW - 0.35, 2.8);
    const springY = clearHeight - archR;

    const shape = new THREE.Shape();
    shape.moveTo(-halfW, 0);
    shape.lineTo(-archR, 0);
    shape.lineTo(-archR, springY);
    shape.absarc(0, springY, archR, Math.PI, 0, true);
    shape.lineTo(archR, 0);
    shape.lineTo(halfW, 0);
    shape.lineTo(halfW, clearHeight + bridgeHeight);
    shape.lineTo(-halfW, clearHeight + bridgeHeight);
    shape.closePath();

    const geo = trackGeo(
      new THREE.ExtrudeGeometry(shape, {
        depth,
        bevelEnabled: true,
        bevelThickness: 0.12,
        bevelSize: 0.1,
        bevelSegments: 2,
        curveSegments: 18,
      }),
    );
    geo.translate(0, 0, -depth / 2);
    applyWorldBoxUVs(geo, 4.0, x, baseY, z);
    const vCols = new Float32Array(geo.attributes.position.count * 3).fill(0.95);
    geo.setAttribute('color', new THREE.BufferAttribute(vCols, 3));

    group.add(makeMesh(geo, wallMat));

    const soffit = makeMesh(trackGeo(new THREE.BoxGeometry(archR * 2.0, 0.1, depth + 0.08)), mats.darkVault, false, true);
    soffit.position.set(0, clearHeight + 0.2, 0);
    group.add(soffit);

    const lintel = buildWorldBox(spanWidth + 0.2, 0.3, depth + 0.25, mats.cedar, 1.8);
    lintel.position.set(0, clearHeight + 0.38, 0);
    group.add(lintel);

    const frieze = buildWorldBox(spanWidth * 0.96, 0.45, depth + 0.16, mats.brickMotif, 2.2);
    frieze.position.set(0, clearHeight + bridgeHeight - 0.35, 0);
    group.add(frieze);

    const merlonGeo = trackGeo(new THREE.BoxGeometry(0.56, 0.56, depth * 0.42));
    applyWorldBoxUVs(merlonGeo, 3.8);
    const mc = new Float32Array(merlonGeo.attributes.position.count * 3).fill(0.94);
    merlonGeo.setAttribute('color', new THREE.BufferAttribute(mc, 3));

    const merlonCount = Math.max(3, Math.floor(spanWidth / 1.5));
    for (let i = 0; i < merlonCount; i++) {
      const mx = -halfW + 0.45 + (i * (spanWidth - 0.9)) / Math.max(1, merlonCount - 1);
      const merlon = makeMesh(merlonGeo, mats.wallTerracotta);
      merlon.position.set(mx, clearHeight + bridgeHeight + 0.26, 0);
      group.add(merlon);
    }

    return group;
  };

  const createArchGate = (
    name: string,
    x: number,
    baseY: number,
    z: number,
    totalWidth: number,
    totalHeight: number,
    depth: number,
    archWidth: number,
    archHeight: number,
    rotY = 0,
    registerColliders = true,
    archOffsetX = 0,
    style: WallStyle = 'ochre',
  ): THREE.Group => {
    const group = new THREE.Group();
    group.name = name;
    group.position.set(x, baseY, z);
    group.rotation.y = rotY;

    const wallMat = getWallMat(style);
    const halfW = totalWidth / 2;
    const halfArch = archWidth / 2;
    const springY = archHeight - halfArch;
    const aLeft = archOffsetX - halfArch;
    const aRight = archOffsetX + halfArch;

    const shape = new THREE.Shape();
    shape.moveTo(-halfW, 0);
    shape.lineTo(aLeft, 0);
    shape.lineTo(aLeft, springY);
    shape.absarc(archOffsetX, springY, halfArch, Math.PI, 0, true);
    shape.lineTo(aRight, 0);
    shape.lineTo(halfW, 0);
    shape.lineTo(halfW, totalHeight);
    shape.lineTo(-halfW, totalHeight);
    shape.closePath();

    const archGeo = trackGeo(
      new THREE.ExtrudeGeometry(shape, {
        depth,
        bevelEnabled: true,
        bevelThickness: 0.12,
        bevelSize: 0.1,
        bevelSegments: 2,
        curveSegments: 18,
      }),
    );
    archGeo.translate(0, 0, -depth / 2);
    applyWorldBoxUVs(archGeo, 4.0, x, baseY, z);
    const vCols = new Float32Array(archGeo.attributes.position.count * 3).fill(0.95);
    archGeo.setAttribute('color', new THREE.BufferAttribute(vCols, 3));

    group.add(makeMesh(archGeo, wallMat));

    const lintel = buildWorldBox(archWidth + 1.2, 0.36, depth + 0.28, mats.cedar, 1.8);
    lintel.position.set(archOffsetX, archHeight + 0.34, 0);
    group.add(lintel);

    const frieze = buildWorldBox(totalWidth * 0.96, 0.52, depth + 0.18, mats.brickMotif, 2.2);
    frieze.position.set(0, totalHeight - 0.48, 0);
    group.add(frieze);

    const merlonGeo = trackGeo(new THREE.BoxGeometry(0.58, 0.56, depth * 0.42));
    applyWorldBoxUVs(merlonGeo, 3.8);
    const mc = new Float32Array(merlonGeo.attributes.position.count * 3).fill(0.94);
    merlonGeo.setAttribute('color', new THREE.BufferAttribute(mc, 3));

    const merlonCount = Math.max(4, Math.floor(totalWidth / 1.7));
    for (let i = 0; i < merlonCount; i++) {
      const mx = -halfW + 0.5 + (i * (totalWidth - 1.0)) / Math.max(1, merlonCount - 1);
      const merlon = makeMesh(merlonGeo, mats.wallTerracotta);
      merlon.position.set(mx, totalHeight + 0.26, 0);
      group.add(merlon);
    }

    if (registerColliders) {
      const cos = Math.cos(rotY);
      const sin = Math.sin(rotY);
      const addPier = (localCenterX: number, pierWidth: number) => {
        if (pierWidth <= 0.1) return;
        const wx = x + localCenterX * cos;
        const wz = z - localCenterX * sin;
        if (Math.abs(sin) > 0.7) {
          addBoxCollider(wx, baseY, wz, depth, totalHeight, pierWidth);
        } else {
          addBoxCollider(wx, baseY, wz, pierWidth, totalHeight, depth);
        }
      };
      const leftW = aLeft + halfW;
      const rightW = halfW - aRight;
      addPier((-halfW + aLeft) / 2, leftW);
      addPier((aRight + halfW) / 2, rightW);
    }

    return group;
  };

  const createHangingLantern = (x: number, y: number, z: number): THREE.Group => {
    const group = new THREE.Group();
    group.name = 'Brass_Lantern';
    group.position.set(x, y, z);

    const chain = makeMesh(trackGeo(new THREE.CylinderGeometry(0.025, 0.025, 0.65, 6)), mats.brass);
    chain.position.y = 0.32;
    const cap = makeMesh(trackGeo(new THREE.ConeGeometry(0.24, 0.22, 6)), mats.brass);
    cap.position.y = 0.04;
    const core = makeMesh(trackGeo(new THREE.CylinderGeometry(0.16, 0.12, 0.36, 6)), mats.lanternGlow, false, false);
    core.layers.enable(LANTERN_BLOOM_LAYER);
    core.position.y = -0.18;
    const tip = makeMesh(trackGeo(new THREE.ConeGeometry(0.12, 0.16, 6)), mats.brass);
    tip.rotation.x = Math.PI;
    tip.position.y = -0.44;
    group.add(chain, cap, core, tip);

    lanternLights.push([x, y - 0.25, z]);
    return group;
  };

  const createSandDrift = (x: number, baseY: number, z: number, rx: number, rz: number, h = 0.42): THREE.Mesh => {
    const geo = trackGeo(new THREE.SphereGeometry(1, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.5));
    const mesh = makeMesh(geo, mats.sand, false, true);
    mesh.position.set(x, baseY - 0.04, z);
    mesh.scale.set(rx, h, rz);
    return mesh;
  };

  const createSackCluster = (x: number, baseY: number, z: number): THREE.Group => {
    const group = new THREE.Group();
    group.name = 'Spice_Sack_Cluster';
    group.position.set(x, baseY, z);

    const sackGeo = trackGeo(new THREE.SphereGeometry(0.38, 10, 8));
    for (const [ox, oy, oz, sx, sy, sz, ry] of [
      [0, 0.3, 0, 1.0, 1.2, 0.85, 0.2],
      [0.52, 0.26, 0.18, 0.95, 1.05, 0.85, -0.5],
      [0.24, 0.72, 0.08, 0.85, 0.9, 0.75, 0.9],
    ] as Array<[number, number, number, number, number, number, number]>) {
      const sack = makeMesh(sackGeo, mats.sackCloth);
      sack.position.set(ox, oy, oz);
      sack.scale.set(sx, sy, sz);
      sack.rotation.y = ry;
      group.add(sack);
    }
    const cShadow = makeMesh(trackGeo(new THREE.PlaneGeometry(1.75, 1.55)), mats.contactShadow, false, false);
    cShadow.rotation.x = -Math.PI / 2;
    cShadow.position.set(0.24, 0.018, 0.08);
    group.add(cShadow);
    return group;
  };

  const createCrateStack = (
    x: number,
    baseY: number,
    z: number,
    size = 1.38,
    stacked = false,
    drapeRug = false,
  ): THREE.Group => {
    const group = new THREE.Group();
    group.name = 'Cedar_Crate_Cluster';
    group.position.set(x, baseY, z);

    const buildSingleCrate = (ox: number, oy: number, oz: number, s: number, ry = 0) => {
      const cGroup = new THREE.Group();
      cGroup.position.set(ox, oy + s / 2, oz);
      cGroup.rotation.y = ry;

      cGroup.add(buildWorldBox(s, s, s, mats.cedar, 1.4));

      const railT = 0.09;
      const railGeo = trackGeo(new THREE.BoxGeometry(s + 0.05, railT, s + 0.05));
      applyWorldBoxUVs(railGeo, 1.4);
      const topRail = makeMesh(railGeo, mats.cedar);
      topRail.position.y = s / 2 - railT / 2;
      const botRail = makeMesh(railGeo, mats.cedar);
      botRail.position.y = -s / 2 + railT / 2;
      cGroup.add(topRail, botRail);

      const strap = makeMesh(
        trackGeo(new THREE.BoxGeometry(s + 0.06, 0.06, s + 0.06)),
        mats.brass,
        false,
        true,
      );
      cGroup.add(strap);

      group.add(cGroup);
      addBoxCollider(x + ox, baseY + oy, z + oz, s, s, s);
    };

    buildSingleCrate(0, 0, 0, size, 0.04);
    buildSingleCrate(size * 0.92, 0, size * 0.22, size * 0.84, -0.16);
    if (stacked) {
      buildSingleCrate(0.1, size, 0.04, size * 0.78, 0.2);
    }

    if (drapeRug) {
      const rug = makeMesh(
        trackGeo(new THREE.BoxGeometry(size * 0.85, 0.05, size * 1.15)),
        mats.rugCrimson,
      );
      rug.position.set(size * 0.92, size * 0.84 + 0.03, size * 0.22);
      rug.rotation.y = -0.16;
      group.add(rug);
    }

    const cShadow = makeMesh(trackGeo(new THREE.PlaneGeometry(size * 2.55, size * 1.8)), mats.contactShadow, false, false);
    cShadow.rotation.x = -Math.PI / 2;
    cShadow.position.set(size * 0.42, 0.018, size * 0.1);
    group.add(cShadow);

    return group;
  };

  const createAmphoraCluster = (x: number, baseY: number, z: number): THREE.Group => {
    const group = new THREE.Group();
    group.name = 'Clay_Amphora_Cluster';
    group.position.set(x, baseY, z);

    const profile = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.15, 0.0),
      new THREE.Vector2(0.3, 0.3),
      new THREE.Vector2(0.26, 0.62),
      new THREE.Vector2(0.11, 0.85),
      new THREE.Vector2(0.16, 0.96),
      new THREE.Vector2(0.12, 0.98),
    ];
    const amphoraGeo = trackGeo(new THREE.LatheGeometry(profile, 14));

    for (const [ox, oz, sc, tilt] of [
      [0, 0, 1.0, 0],
      [0.58, 0.16, 0.82, 0.08],
      [-0.42, 0.38, 0.72, -0.1],
    ] as Array<[number, number, number, number]>) {
      const pot = makeMesh(amphoraGeo, mats.terracottaPot);
      pot.position.set(ox, 0, oz);
      pot.scale.setScalar(sc);
      pot.rotation.z = tilt;
      group.add(pot);
    }
    const cShadow = makeMesh(trackGeo(new THREE.PlaneGeometry(1.75, 1.45)), mats.contactShadow, false, false);
    cShadow.rotation.x = -Math.PI / 2;
    cShadow.position.set(0.08, 0.018, 0.15);
    group.add(cShadow);
    addBoxCollider(x, baseY, z, 1.3, 0.98, 1.1);
    return group;
  };

  const createMarketStall = (x: number, baseY: number, z: number, rotY: number, crimson = false): THREE.Group => {
    const group = new THREE.Group();
    group.name = 'Souk_Market_Stall';
    group.position.set(x, baseY, z);
    group.rotation.y = rotY;

    const w = 3.4;
    const d = 2.1;
    const h = 2.85;
    const postGeo = trackGeo(new THREE.CylinderGeometry(0.075, 0.085, h, 8));
    applyWorldBoxUVs(postGeo, 1.6);
    for (const [px, pz] of [
      [-w / 2 + 0.15, -d / 2 + 0.15],
      [w / 2 - 0.15, -d / 2 + 0.15],
      [-w / 2 + 0.15, d / 2 - 0.15],
      [w / 2 - 0.15, d / 2 - 0.15],
    ]) {
      const post = makeMesh(postGeo, mats.cedar);
      post.position.set(px, h / 2, pz);
      group.add(post);
    }

    const awning = makeMesh(
      trackGeo(new THREE.PlaneGeometry(w + 0.35, d + 0.45)),
      crimson ? mats.fabricCrimson : mats.fabricSaffron,
    );
    awning.rotation.x = -Math.PI / 2 + 0.18;
    awning.position.set(0, h - 0.05, 0.08);
    group.add(awning);

    const table = buildWorldBox(w - 0.5, 0.82, 0.85, mats.cedar, 1.5);
    table.position.set(0, 0.41, 0);
    group.add(table);

    const bowlGeo = trackGeo(new THREE.CylinderGeometry(0.22, 0.11, 0.16, 12));
    for (const bx of [-0.75, 0, 0.75]) {
      const bowl = makeMesh(bowlGeo, mats.brass, false, true);
      bowl.position.set(bx, 0.9, 0);
      group.add(bowl);
    }

    const cw = Math.abs(Math.sin(rotY)) > 0.7 ? 1.15 : w - 0.4;
    const cd = Math.abs(Math.sin(rotY)) > 0.7 ? w - 0.4 : 1.15;
    addBoxCollider(x, baseY, z, cw, 0.95, cd);
    return group;
  };

  const createCourtyardFountain = (x: number, baseY: number, z: number): THREE.Group => {
    const group = new THREE.Group();
    group.name = 'Zellige_Courtyard_Fountain';
    group.position.set(x, baseY, z);

    const step = makeMesh(trackGeo(new THREE.CylinderGeometry(2.05, 2.2, 0.24, 8)), mats.floorFlagstone);
    step.position.y = 0.12;
    const basin = makeMesh(trackGeo(new THREE.CylinderGeometry(1.6, 1.66, 0.78, 8)), mats.zellige);
    basin.position.y = 0.62;
    const waterDisc = makeMesh(trackGeo(new THREE.CylinderGeometry(1.36, 1.36, 0.06, 8)), mats.water, false, true);
    waterDisc.position.y = 0.94;

    const pedPoints = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.4, 0),
      new THREE.Vector2(0.2, 0.44),
      new THREE.Vector2(0.44, 0.85),
      new THREE.Vector2(0.16, 1.25),
      new THREE.Vector2(0, 1.36),
    ];
    const ped = makeMesh(trackGeo(new THREE.LatheGeometry(pedPoints, 12)), mats.stone);
    ped.position.y = 0.72;
    const finial = makeMesh(trackGeo(new THREE.SphereGeometry(0.16, 12, 10)), mats.brass);
    finial.position.y = 2.12;

    group.add(step, basin, waterDisc, ped, finial);
    addBoxCollider(x, baseY, z, 3.3, 1.15, 3.3);
    return group;
  };

  const createDatePalm = (x: number, baseY: number, z: number, height = 8.4, seed = 1): THREE.Group => {
    const group = new THREE.Group();
    group.name = 'Desert_Date_Palm';
    group.position.set(x, baseY, z);

    const leanX = Math.sin(seed * 2.1) * 0.8;
    const leanZ = Math.cos(seed * 1.7) * 0.8;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(leanX * 0.4, height * 0.45, leanZ * 0.4),
      new THREE.Vector3(leanX, height, leanZ),
    ]);
    const trunk = makeMesh(trackGeo(new THREE.TubeGeometry(curve, 10, 0.24, 7, false)), mats.palmTrunk);
    group.add(trunk);

    const frondShape = new THREE.Shape();
    frondShape.moveTo(0, 0);
    frondShape.quadraticCurveTo(0.45, 1.5, 0.08, 3.4);
    frondShape.quadraticCurveTo(-0.02, 3.55, -0.08, 3.4);
    frondShape.quadraticCurveTo(-0.45, 1.5, 0, 0);
    const frondGeo = trackGeo(new THREE.ShapeGeometry(frondShape, 6));
    frondGeo.rotateX(Math.PI * 0.36);

    const crown = new THREE.Group();
    crown.position.set(leanX, height, leanZ);
    for (let i = 0; i < 12; i++) {
      const f = makeMesh(frondGeo, mats.palmFrond, true, false);
      f.rotation.y = (i / 12) * Math.PI * 2 + seed;
      f.rotation.x = i % 2 === 0 ? 0.18 : 0.42;
      crown.add(f);
    }
    group.add(crown);
    addBoxCollider(x, baseY, z, 0.7, 3.2, 0.7);
    return group;
  };

  const createStoneStairRamp = (
    parent: THREE.Group,
    cx: number,
    cz: number,
    widthX: number,
    depthZ: number,
    axis: 'x' | 'z',
    yStart: number,
    yEnd: number,
    steps = 7,
  ) => {
    const minX = cx - widthX / 2;
    const maxX = cx + widthX / 2;
    const minZ = cz - depthZ / 2;
    const maxZ = cz + depthZ / 2;
    const baseMinY = Math.min(yStart, yEnd) - 0.35;

    for (let i = 0; i < steps; i++) {
      const frac = (i + 0.5) / steps;
      const topY = yStart + frac * (yEnd - yStart);
      const stepH = Math.max(0.25, topY - baseMinY);

      if (axis === 'z') {
        const stepD = depthZ / steps + 0.04;
        const sz = minZ + ((i + 0.5) / steps) * depthZ;
        const m = buildWorldBox(widthX, stepH, stepD, mats.floorFlagstone, 3.6, cx, baseMinY, sz);
        m.position.set(cx, baseMinY + stepH / 2, sz);
        parent.add(m);
      } else {
        const stepW = widthX / steps + 0.04;
        const sx = minX + ((i + 0.5) / steps) * widthX;
        const m = buildWorldBox(stepW, stepH, depthZ, mats.floorFlagstone, 3.6, sx, baseMinY, cz);
        m.position.set(sx, baseMinY + stepH / 2, cz);
        parent.add(m);
      }
    }

    ramps.push({
      minX,
      maxX,
      minZ,
      maxZ,
      axis,
      yStart,
      yEnd,
    });
  };

  // =========================================================================
  // 3. OUNILA TERRAIN & 4-TIER ZONE-MATCHED FLOOR DECKS (~115m x 110m)
  // =========================================================================
  const terrainGroup = new THREE.Group();
  terrainGroup.name = 'Terrain_Ounila_MultiFloor';

  const desertGeo = trackGeo(new THREE.PlaneGeometry(360, 360, 112, 112));
  desertGeo.rotateX(-Math.PI / 2);
  const posAttr = desertGeo.attributes.position;
  const uvAttr = desertGeo.attributes.uv;
  for (let i = 0; i < posAttr.count; i++) {
    const vx = posAttr.getX(i);
    const vz = posAttr.getZ(i);
    uvAttr.setXY(i, (vx + 180) / 9.0, (vz + 180) / 9.0);

    const slopeNorm = THREE.MathUtils.clamp((36 - vz) / 90, 0, 1);
    let y = -0.35;

    if (!isInsideTownFootprint(vx, vz)) {
      const distOut = Math.hypot(
        Math.max(0, Math.abs(vx) - 57),
        Math.max(0, Math.abs(vz) - 54),
      );
      const riverCurveZ = 72 + Math.sin(vx * 0.04 + 0.3) * 7.5;
      const riverDist = Math.abs(vz - riverCurveZ);
      const riverDip = riverDist < 12.5 ? -1.9 * Math.cos((riverDist / 12.5) * (Math.PI / 2)) : 0;
      const northRidge = vz < -48 ? Math.max(0, -48 - vz) * 0.22 : 0;
      const hillUndulation =
        Math.sin(vx * 0.045) * Math.cos(vz * 0.04) * Math.min(9.5, distOut * 0.16);
      const outerRise = Math.max(0, distOut - 18) * 0.22;

      y = -0.1 + slopeNorm * 3.0 + riverDip + northRidge + Math.max(0, outerRise + hillUndulation);
    }
    posAttr.setY(i, y);
  }
  uvAttr.needsUpdate = true;
  desertGeo.computeVertexNormals();
  terrainGroup.add(makeMesh(desertGeo, mats.sand, false, true));

  const addTerrainDeck = (
    cx: number,
    minY: number,
    cz: number,
    w: number,
    h: number,
    d: number,
    floorKind: FloorKind,
    register = true,
  ) => {
    const { mat, tile } = getFloorMat(floorKind);
    const m = buildWorldBox(w, h, d, mat, tile, cx, minY, cz, false, true);
    m.position.set(cx, minY + h / 2, cz);
    terrainGroup.add(m);
    if (register) {
      addBoxCollider(cx, minY, cz, w, h, d);
    }
  };

  // Visual-only floor material inlays (0.025m thick) to vary paving & courtyard carpets
  const addFloorInlay = (
    cx: number,
    topY: number,
    cz: number,
    w: number,
    d: number,
    mat: THREE.Material,
    tile = 3.2,
  ) => {
    const m = buildWorldBox(w, 0.025, d, mat, tile, cx, topY, cz, false, true);
    m.position.set(cx, topY + 0.012, cz);
    terrainGroup.add(m);
  };

  // Tier 0 (0.0m): Packed Hardpan Desert Dirt Road across SW T-Spawn & South Caravan Lane
  addTerrainDeck(-13.0, -1.2, 41.0, 86.0, 1.2, 26.0, 'dirt', false);
  addTerrainDeck(38.0, -1.2, 32.0, 36.0, 1.2, 42.0, 'dirt', false);
  addFloorInlay(-24.0, 0.0, 44.5, 11.0, 7.0, mats.floorFlagstone, 3.8); // Caravan gate flagstone threshold

  // Tier 1 (+1.0m): Distinct District Pavements
  // B-Apps West corridor -> Terracotta Bejmat clay tiles + modern asphalt service strip
  addTerrainDeck(-44.0, -0.2, 6.5, 9.0, 1.2, 45.0, 'bejmat', true); // X[-48.5,-39.5], Z[-16,29]
  addFloorInlay(-42.5, 1.0, 12.0, 3.6, 22.0, mats.floorAsphalt, 4.5);

  // Mid Plaza -> Medina Cobble + Central Zellige Courtyard + Flagstone Cafe Patios
  addTerrainDeck(-5.5, -0.2, 2.5, 31.0, 1.2, 53.0, 'cobble', true); // X[-21,10], Z[-24,29]
  addFloorInlay(-5.0, 1.0, 3.0, 13.5, 13.5, mats.zellige, 2.4); // Zellige square around fountain
  addFloorInlay(-16.5, 1.0, 17.0, 6.5, 11.0, mats.floorFlagstone, 3.8); // West cafe patio
  addFloorInlay(6.5, 1.0, 12.0, 5.5, 16.0, mats.floorFlagstone, 3.8); // East shop sidewalk
  addFloorInlay(-11.5, 1.0, 26.0, 9.5, 4.5, mats.floorAsphalt, 4.5); // T-Mid asphalt repair patch

  // A-Short flat west approach -> Cobble
  addTerrainDeck(14.0, -0.2, -11.5, 8.0, 1.2, 11.0, 'cobble', true); // X[10,18], Z[-17,-6]

  // T-to-A landing & A-Main East Avenue -> Weathered Asphalt Road with Flagstone Sidewalks!
  addTerrainDeck(40.0, -0.2, 42.5, 16.0, 1.2, 17.0, 'asphalt', true); // X[32,48], Z[34,51]
  addTerrainDeck(40.0, -0.2, 18.5, 14.0, 1.2, 31.0, 'asphalt', true); // X[33,47], Z[3,34]
  addFloorInlay(34.8, 1.0, 18.5, 3.4, 29.0, mats.floorFlagstone, 3.8); // West A-Main sidewalk
  addFloorInlay(45.2, 1.0, 18.5, 3.4, 29.0, mats.floorFlagstone, 3.8); // East A-Main sidewalk

  // Tier 2A (+2.0m): East Kasbah A-Site Terrace -> Hand-Cut Sandstone Flagstone + Zellige border
  addTerrainDeck(39.0, -0.2, -19.0, 28.0, 2.2, 30.0, 'flagstone', true); // X[25,53], Z[-34,-4]
  addTerrainDeck(44.5, -0.2, -37.0, 17.0, 2.2, 6.0, 'flagstone', true); // X[36,53], Z[-40,-34]
  addFloorInlay(37.0, 2.0, -18.5, 11.5, 11.5, mats.zellige, 2.8);

  // Tier 2B (+2.8m): Far NW Agadir B-Site + CT-B Market -> Terracotta Bejmat + Flagstone Granary Apron
  addTerrainDeck(-39.0, -0.2, -37.5, 30.0, 3.0, 27.0, 'bejmat', true); // X[-54,-24], Z[-51,-24]
  addFloorInlay(-37.0, 2.8, -36.0, 13.0, 13.0, mats.floorFlagstone, 3.8);
  addTerrainDeck(-18.0, -0.2, -43.5, 12.0, 3.0, 13.0, 'bejmat', true); // CT-B Market X[-24,-12], Z[-50,-37]

  // Tier 3 (+3.6m): NE CT Citadel -> Sandstone Flagstones
  addTerrainDeck(10.0, -0.2, -44.5, 30.0, 3.8, 15.0, 'flagstone', true); // X[-5,25], Z[-52,-37]
  addTerrainDeck(30.5, -0.2, -46.5, 11.0, 3.8, 11.0, 'flagstone', true); // X[25,36], Z[-52,-41]

  // Raised Street Curbs & Storm Drainage Grates lining main avenues
  terrainGroup.add(details.createSidewalkCurb(-19.8, 1.0, 12.0, 30.0, 'z', true));
  terrainGroup.add(details.createSidewalkCurb(3.6, 1.0, 12.0, 28.0, 'z', true));
  terrainGroup.add(details.createSidewalkCurb(36.6, 1.0, 18.5, 28.0, 'z', true));
  terrainGroup.add(details.createSidewalkCurb(43.4, 1.0, 18.5, 28.0, 'z', true));
  terrainGroup.add(details.createSidewalkCurb(-12.5, 0.0, 41.0, 22.0, 'x', true));

  // Sandstone Boulders around expanded ~115m x 110m desert perimeter
  const boulderGeo = trackGeo(new THREE.DodecahedronGeometry(1.15, 1));
  applyWorldBoxUVs(boulderGeo, 2.5);
  const boulderCount = 160;
  const boulders = new THREE.InstancedMesh(boulderGeo, mats.rock, boulderCount);
  boulders.castShadow = enableShadows;
  boulders.receiveShadow = enableShadows;
  const dummy = new THREE.Object3D();
  const tint = new THREE.Color();

  for (let i = 0; i < boulderCount; i++) {
    const angle = (i / boulderCount) * Math.PI * 2 + (i % 5) * 0.21;
    const radius = 63 + ((i * 37) % 68);
    const bx = Math.cos(angle) * radius;
    const bz = Math.sin(angle) * radius;
    const slopeNorm = THREE.MathUtils.clamp((36 - bz) / 90, 0, 1);
    const northRidge = bz < -48 ? Math.max(0, -48 - bz) * 0.22 : 0;
    const scale = 0.75 + ((i * 19) % 10) * 0.2;
    dummy.position.set(bx, slopeNorm * 2.8 + northRidge + scale * 0.24 - 0.2, bz);
    dummy.rotation.set(i * 0.7, i * 1.1, i * 0.3);
    dummy.scale.set(scale * 1.35, scale * 0.72, scale);
    dummy.updateMatrix();
    boulders.setMatrixAt(i, dummy.matrix);
    tint.setHSL(0.072, 0.3, 0.52 + ((i * 13) % 10) * 0.02);
    boulders.setColorAt(i, tint);
  }
  boulders.instanceMatrix.needsUpdate = true;
  if (boulders.instanceColor) boulders.instanceColor.needsUpdate = true;
  boulders.computeBoundingSphere();
  terrainGroup.add(boulders);

  for (const [idx, [px, py, pz, ph]] of (
    [
      [-38.0, -0.3, 60.0, 9.4],
      [-22.0, -0.5, 64.0, 7.6],
      [-6.0, -0.4, 62.0, 8.8],
      [22.0, -0.3, 61.0, 8.5],
      [40.0, -0.1, 58.0, 7.2],
      [-63.0, 0.4, 30.0, 8.8],
      [62.0, 0.6, 22.0, 8.1],
      [-63.0, 2.2, -26.0, 9.2],
      [48.0, 2.4, -49.0, 8.2],
      [-37.5, 0.0, 41.5, 7.4], // In-yard SW T-Spawn palm
      [7.2, 1.0, 26.5, 7.8], // Mid Plaza courtyard corner palm
    ] as Array<[number, number, number, number]>
  ).entries()) {
    terrainGroup.add(createDatePalm(px, py, pz, ph, idx + 1));
  }
  root.add(terrainGroup);

  // =========================================================================
  // 4. IRREGULAR STEPPED PERIMETER RAMPARTS & UNEVEN CORNER TOWERS
  // =========================================================================
  const rampartsGroup = new THREE.Group();
  rampartsGroup.name = 'Stepped_Diagonal_Perimeter';

  const addRampartWall = (cx: number, baseY: number, cz: number, w: number, h: number, d: number, style: WallStyle) => {
    const wallMat = getWallMat(style);
    const plinth = buildWorldBox(w + 0.3, 1.2, d + 0.3, mats.stoneDark, 2.8, cx, baseY, cz);
    plinth.position.set(cx, baseY + 0.25, cz);
    rampartsGroup.add(plinth);

    const wall = makeMesh(
      trackGeo(createBatteredWallGeo(w, h, d, 0.93, 4.0, cx, baseY, cz)),
      wallMat,
    );
    wall.position.set(cx, baseY + h / 2, cz);
    rampartsGroup.add(wall);

    const frieze = buildWorldBox(w * 0.94, 0.55, d * 0.94, mats.brickMotif, 2.4, cx, baseY + h - 0.58, cz);
    frieze.position.set(cx, baseY + h - 0.58, cz);
    rampartsGroup.add(frieze);

    addBoxCollider(cx, baseY, cz, w * 0.96, h, d * 0.96);
  };

  addRampartWall(-56.5, -0.2, -3.0, 2.6, 10.6, 98.0, 'ochre');
  addRampartWall(-47.75, -0.2, 48.0, 17.5, 8.0, 2.6, 'terracotta');
  addRampartWall(21.0, -0.2, 52.5, 68.0, 8.8, 2.6, 'ochre');
  addRampartWall(55.5, -0.2, 5.75, 2.6, 9.4, 93.5, 'terracotta');
  addRampartWall(46.0, 1.8, -41.0, 19.0, 8.0, 2.6, 'whitewash');
  addRampartWall(36.5, 1.8, -47.0, 2.6, 8.8, 12.0, 'terracotta');
  addRampartWall(-30.75, 2.6, -53.5, 51.5, 8.4, 2.6, 'ochre');
  addRampartWall(15.75, 3.2, -53.5, 41.5, 8.2, 2.6, 'terracotta');

  rampartsGroup.add(createAngleTower(-55.8, 2.6, -52.5, 5.4, 13.6, 'ochre', true, false));
  rampartsGroup.add(createAngleTower(36.5, 3.4, -52.8, 4.8, 12.0, 'terracotta', false, false));
  rampartsGroup.add(createAngleTower(54.8, 1.8, -40.8, 4.4, 10.2, 'whitewash', false, false));
  rampartsGroup.add(createAngleTower(-55.8, 0.0, 47.0, 4.6, 10.2, 'terracotta', false, false));
  rampartsGroup.add(createAngleTower(54.8, 0.0, 51.8, 5.2, 12.2, 'ochre', true, false));
  root.add(rampartsGroup);

  // =========================================================================
  // 5. WEST QUARTER & B-APPS (45m Bejmat/Asphalt Corridor & Apartments)
  // =========================================================================
  const westQuarter = new THREE.Group();
  westQuarter.name = 'West_BApps_Apartments';

  westQuarter.add(
    createTownHouseBlock({
      name: 'BApps_Outer_SW_Terracotta',
      x: -52.2,
      baseY: -0.1,
      z: 33.0,
      w: 6.5,
      h: 8.2,
      d: 18.0,
      style: 'terracotta',
      trim: 'cedar',
      seed: 11,
      doorSide: 'E',
      doorOffset: -2.5,
      doorBaseY: 1.0,
      shopfronts: [{ side: 'E', offset: 3.5, width: 4.0, shutterClosed: 0.9, awning: 'crimson' }],
      wallPipes: [{ side: 'E', offset: -6.2 }],
      rooftop: { dishes: 2, chimney: true, pots: true, pergola: true },
    }),
  );
  westQuarter.add(
    createTownHouseBlock({
      name: 'BApps_Outer_Whitewash_Apt',
      x: -52.0,
      baseY: -0.1,
      z: 16.0,
      w: 7.0,
      h: 10.6,
      d: 14.0,
      style: 'whitewash',
      trim: 'cobalt',
      seed: 12,
      upperSetback: { dx: 0.3, dz: -0.6, wFrac: 0.62, dFrac: 0.56, h: 2.6, style: 'concrete' },
      balconies: [{ side: 'E', offset: 1.0, y: 5.2, kind: 'iron', pots: true }],
      acUnits: [{ side: 'E', offset: -3.0, y: 4.0 }],
      wallPipes: [{ side: 'E', offset: 5.5 }],
      rooftop: { dishes: 2, waterTank: true, antenna: true },
    }),
  );
  westQuarter.add(
    createTownHouseBlock({
      name: 'BApps_Outer_DustyBlue',
      x: -52.4,
      baseY: -0.1,
      z: 2.0,
      w: 6.2,
      h: 7.4,
      d: 12.0,
      style: 'blue',
      trim: 'cedar',
      seed: 13,
      doorSide: 'E',
      doorOffset: 1.2,
      doorBaseY: 1.0,
      balconies: [{ side: 'E', offset: -1.6, y: 4.1, kind: 'cedar', rug: 'saffron' }],
      rooftop: { dishes: 1, pots: true, pergola: true },
    }),
  );
  westQuarter.add(
    createTownHouseBlock({
      name: 'BApps_Outer_Concrete_Apt',
      x: -52.0,
      baseY: -0.1,
      z: -11.0,
      w: 7.0,
      h: 11.4,
      d: 12.0,
      style: 'concrete',
      trim: 'sage',
      seed: 14,
      upperSetback: { dx: -0.2, dz: 0.4, wFrac: 0.56, dFrac: 0.58, h: 2.4, style: 'whitewash' },
      balconies: [{ side: 'E', offset: 0.4, y: 5.8, kind: 'iron', pots: true }],
      acUnits: [{ side: 'E', offset: -2.4, y: 4.6 }],
      wallPipes: [{ side: 'E', offset: -4.8 }],
      rooftop: { dishes: 2, waterTank: true, antenna: true },
    }),
  );

  // West-Mid Apartment Island (18.5m deep residential block)
  westQuarter.add(
    createTownHouseBlock({
      name: 'Apt_SW_Blue',
      x: -30.25,
      baseY: -0.1,
      z: 22.0,
      w: 18.5,
      h: 9.8,
      d: 13.0,
      style: 'blue',
      trim: 'cedar',
      seed: 15,
      doorSide: 'E',
      doorOffset: -2.0,
      doorBaseY: 1.0,
      upperSetback: { dx: -2.8, dz: -0.8, wFrac: 0.46, dFrac: 0.55, h: 2.8, style: 'concrete' },
      balconies: [
        { side: 'E', offset: 2.0, y: 5.2, kind: 'iron', pots: true },
        { side: 'S', offset: -2.8, y: 4.0, kind: 'iron', pots: true },
        { side: 'S', offset: 4.2, y: 6.4, kind: 'cedar', rug: 'crimson' },
      ],
      acUnits: [
        { side: 'E', offset: -3.4, y: 4.1 },
        { side: 'S', offset: 1.5, y: 4.8 },
      ],
      shopfronts: [
        { side: 'S', offset: 5.2, width: 4.0, shutterClosed: 0.35, awning: 'saffron', baseY: 0.0 },
        { side: 'E', offset: 3.4, width: 3.6, shutterClosed: 0.5, awning: 'cobalt', baseY: 1.0 },
      ],
      wallPipes: [{ side: 'S', offset: -7.5 }],
      rooftop: { dishes: 2, waterTank: true, antenna: true, pots: true, pergola: true },
    }),
  );

  // Exterior concrete apartment staircase climbing South wall of Apt_SW_Blue (0.0m -> +3.8m)
  westQuarter.add(
    createExteriorApartmentStair(
      'SW_Blue_Apt_Exterior_Staircase',
      -25.25,
      -35.25,
      29.4,
      1.8,
      0.0,
      3.8,
      12,
    ),
  );
  const stairLanding = buildWorldBox(2.2, 3.8, 1.8, mats.floorFlagstone, 2.8, -36.35, 1.9, 29.4);
  stairLanding.position.set(-36.35, 1.9, 29.4);
  westQuarter.add(stairLanding);
  addBoxCollider(-36.35, 0, 29.4, 2.2, 3.8, 1.8);
  westQuarter.add(createPottedCluster(-36.4, 3.8, 29.3, 105, 2));

  westQuarter.add(
    createTownHouseBlock({
      name: 'House_BApps_Mid_Ochre',
      x: -34.0,
      baseY: -0.1,
      z: 5.5,
      w: 11.0,
      h: 7.4,
      d: 18.0,
      style: 'ochre',
      trim: 'crimson',
      seed: 16,
      doorSide: 'W',
      doorOffset: 2.2,
      doorBaseY: 1.0,
      balconies: [{ side: 'W', offset: -2.4, y: 4.2, kind: 'cedar', rug: 'crimson' }],
      shopfronts: [{ side: 'W', offset: -4.2, width: 3.8, shutterClosed: 0.42, awning: 'saffron', baseY: 1.0 }],
      rooftop: { dishes: 1, chimney: true, pots: true },
    }),
  );

  westQuarter.add(
    createTownHouseBlock({
      name: 'Apt_Mid_West_Whitewash',
      x: -24.75,
      baseY: -0.1,
      z: 4.5,
      w: 7.5,
      h: 10.8,
      d: 20.0,
      style: 'whitewash',
      trim: 'cobalt',
      seed: 17,
      doorSide: 'E',
      doorOffset: 3.2,
      doorBaseY: 1.0,
      upperSetback: { dx: 0.2, dz: 1.8, wFrac: 0.7, dFrac: 0.44, h: 2.8, style: 'blue' },
      balconies: [
        { side: 'E', offset: -3.5, y: 5.0, kind: 'iron', pots: true },
        { side: 'E', offset: 4.5, y: 7.6, kind: 'cedar', rug: 'saffron' },
      ],
      acUnits: [
        { side: 'E', offset: 0.6, y: 4.4 },
        { side: 'E', offset: -5.8, y: 6.4 },
      ],
      shopfronts: [
        { side: 'E', offset: -4.6, width: 4.2, shutterClosed: 0.35, awning: 'crimson', baseY: 1.0 },
        { side: 'E', offset: 5.5, width: 3.8, shutterClosed: 0.85, awning: 'cobalt', baseY: 1.0 },
      ],
      wallPipes: [{ side: 'E', offset: -8.6 }],
      rooftop: { dishes: 2, waterTank: true, antenna: true, pergola: true },
    }),
  );

  westQuarter.add(
    createTownHouseBlock({
      name: 'House_BShort_Terracotta',
      x: -30.25,
      baseY: -0.1,
      z: -12.0,
      w: 18.5,
      h: 8.2,
      d: 12.0,
      style: 'terracotta',
      trim: 'cedar',
      seed: 18,
      doorSide: 'N',
      doorOffset: 3.5,
      doorBaseY: 1.0,
      balconies: [{ side: 'W', offset: 1.0, y: 4.6, kind: 'iron', pots: true }],
      rooftop: { waterTank: true, dishes: 1, pots: true, pergola: true },
    }),
  );

  // B-Apps corridor details: stairs, dark covered apartment passage, skybridges, arch, utility poles + wires, cart, laundry
  createStoneStairRamp(westQuarter, -43.5, 32.0, 7.0, 6.0, 'z', 1.0, 0.0, 6);
  westQuarter.add(createOverheadSkybridge('BApps_Skybridge', -44.0, 1.0, 16.0, 9.2, 4.2, 2.5, 2.6, 0, 'whitewash'));

  // Covered B-Apps apartment passage roof + dark ceiling soffit + warm hanging lanterns (Z: 4.5 to 14.5)
  const bAppsRoof = buildWorldBox(9.2, 0.75, 10.5, mats.wallConcrete, 3.2, -44.0, 4.9, 9.5);
  bAppsRoof.position.set(-44.0, 5.15, 9.5);
  westQuarter.add(bAppsRoof);
  const bAppsSoffit = makeMesh(trackGeo(new THREE.BoxGeometry(8.8, 0.12, 10.2)), mats.darkVault, false, true);
  bAppsSoffit.position.set(-44.0, 4.72, 9.5);
  westQuarter.add(bAppsSoffit);
  for (let bz = 5.2; bz <= 13.8; bz += 1.7) {
    const beam = buildWorldBox(9.0, 0.2, 0.22, mats.cedar, 1.8);
    beam.position.set(-44.0, 4.58, bz);
    westQuarter.add(beam);
  }
  const bAppsFloorShade = makeMesh(trackGeo(new THREE.PlaneGeometry(8.6, 10.2)), mats.contactShadow, false, false);
  bAppsFloorShade.rotation.x = -Math.PI / 2;
  bAppsFloorShade.position.set(-44.0, 1.022, 9.5);
  westQuarter.add(bAppsFloorShade);
  westQuarter.add(createHangingLantern(-44.0, 4.35, 6.8));
  westQuarter.add(createHangingLantern(-44.0, 4.35, 12.6));

  westQuarter.add(createArchGate('BApps_North_Arch', -44.0, 1.0, -2.5, 11.0, 7.8, 2.4, 5.2, 4.0, 0, true, 0, 'ochre'));
  westQuarter.add(createHangingLantern(-44.0, 4.65, -2.5));
  westQuarter.add(createClothesline(-48.0, 5.8, 22.0, -39.8, 5.3, 21.0, 21));
  westQuarter.add(createClothesline(-48.0, 6.2, 8.5, -39.8, 5.8, 9.4, 22));
  westQuarter.add(createClothesline(-48.0, 5.5, -9.0, -39.8, 5.9, -10.0, 23));
  westQuarter.add(details.createWoodenCart(-45.8, 1.0, 11.5, 0.25));
  westQuarter.add(details.createSpiceBaskets(-41.2, 1.0, 4.8, 12));
  westQuarter.add(createPottedCluster(-46.8, 1.0, 19.5, 24, 3));
  westQuarter.add(createSandDrift(-47.2, 1.0, 5.0, 1.5, 2.2, 0.36));

  const poleB1 = details.createUtilityPole(-47.2, 1.0, 24.5, 0.15, 7.8);
  const poleB2 = details.createUtilityPole(-40.8, 1.0, 0.5, -0.2, 7.8);
  westQuarter.add(poleB1.group, poleB2.group);
  westQuarter.add(details.createPowerWireSpan(poleB1.topAnchors[0], poleB2.topAnchors[0], 0.85, 2));
  westQuarter.add(details.createPowerWireSpan(poleB1.topAnchors[1], new THREE.Vector3(-39.5, 8.0, 22.0), 0.45, 2));

  root.add(westQuarter);

  // =========================================================================
  // 6. EAST QUARTER: CURBED A-MAIN AVENUE, COVERED SOUK ARCADE & HOUSES
  // =========================================================================
  const eastQuarter = new THREE.Group();
  eastQuarter.name = 'East_AMain_And_Mid_Island';

  eastQuarter.add(
    createTownHouseBlock({
      name: 'Shop_Mid_East_Ochre',
      x: 15.5,
      baseY: -0.1,
      z: 24.0,
      w: 11.0,
      h: 7.0,
      d: 13.0,
      style: 'ochre',
      trim: 'crimson',
      seed: 31,
      doorSide: 'W',
      doorOffset: -2.0,
      doorBaseY: 1.0,
      balconies: [{ side: 'S', offset: 1.0, y: 4.0, kind: 'cedar', rug: 'crimson' }],
      shopfronts: [
        { side: 'W', offset: 2.5, width: 4.0, shutterClosed: 0.32, awning: 'saffron', baseY: 1.0 },
        { side: 'S', offset: -2.0, width: 3.8, shutterClosed: 0.45, awning: 'crimson', baseY: 0.0 },
      ],
      rooftop: { waterTank: true, pots: true, dishes: 1, pergola: true },
    }),
  );
  eastQuarter.add(
    createTownHouseBlock({
      name: 'Apt_Mid_East_Concrete',
      x: 15.5,
      baseY: -0.1,
      z: 6.0,
      w: 11.0,
      h: 10.6,
      d: 21.0,
      style: 'concrete',
      trim: 'cobalt',
      seed: 32,
      doorSide: 'W',
      doorOffset: 2.8,
      doorBaseY: 1.0,
      upperSetback: { dx: 0.6, dz: -2.5, wFrac: 0.6, dFrac: 0.45, h: 2.6, style: 'whitewash' },
      balconies: [
        { side: 'W', offset: -3.2, y: 5.2, kind: 'iron', pots: true },
        { side: 'W', offset: 5.2, y: 7.8, kind: 'iron', pots: true },
      ],
      acUnits: [
        { side: 'W', offset: 4.2, y: 4.6 },
        { side: 'W', offset: -6.5, y: 6.4 },
      ],
      shopfronts: [
        { side: 'W', offset: -3.5, width: 4.4, shutterClosed: 0.35, awning: 'cobalt', baseY: 1.0 },
        { side: 'W', offset: 6.8, width: 3.8, shutterClosed: 0.9, awning: 'saffron', baseY: 1.0 },
      ],
      wallPipes: [{ side: 'W', offset: -9.4 }],
      rooftop: { dishes: 2, waterTank: true, antenna: true },
    }),
  );
  eastQuarter.add(
    createTownHouseBlock({
      name: 'House_AMain_Inner_Terracotta',
      x: 27.0,
      baseY: -0.1,
      z: 22.0,
      w: 12.0,
      h: 8.8,
      d: 16.0,
      style: 'terracotta',
      trim: 'sage',
      seed: 33,
      doorSide: 'E',
      doorOffset: 2.0,
      doorBaseY: 1.0,
      balconies: [{ side: 'E', offset: -2.8, y: 4.9, kind: 'iron', pots: true }],
      acUnits: [{ side: 'E', offset: 3.2, y: 4.1 }],
      shopfronts: [{ side: 'E', offset: -3.2, width: 4.0, shutterClosed: 0.38, awning: 'crimson', baseY: 1.0 }],
      wallPipes: [{ side: 'E', offset: 6.8 }],
      rooftop: { dishes: 1, chimney: true, pots: true, pergola: true },
    }),
  );
  eastQuarter.add(
    createTownHouseBlock({
      name: 'House_AMain_Inner_Blue',
      x: 27.0,
      baseY: -0.1,
      z: 4.5,
      w: 12.0,
      h: 7.4,
      d: 17.0,
      style: 'blue',
      trim: 'cedar',
      seed: 34,
      doorSide: 'E',
      doorOffset: -1.4,
      doorBaseY: 1.0,
      balconies: [{ side: 'E', offset: 2.0, y: 4.4, kind: 'cedar', rug: 'saffron' }],
      shopfronts: [{ side: 'E', offset: 3.6, width: 3.8, shutterClosed: 0.4, awning: 'saffron', baseY: 1.0 }],
      rooftop: { waterTank: true, dishes: 1 },
    }),
  );

  // Outer East A-Main townhouses
  eastQuarter.add(
    createTownHouseBlock({
      name: 'AMain_Outer_Whitewash',
      x: 50.8,
      baseY: -0.1,
      z: 31.0,
      w: 7.5,
      h: 9.6,
      d: 18.0,
      style: 'whitewash',
      trim: 'cobalt',
      seed: 35,
      doorSide: 'W',
      doorOffset: 1.8,
      doorBaseY: 1.0,
      balconies: [{ side: 'W', offset: -2.4, y: 5.1, kind: 'iron', pots: true }],
      acUnits: [{ side: 'W', offset: 3.2, y: 4.2 }],
      shopfronts: [{ side: 'W', offset: -3.5, width: 4.0, shutterClosed: 0.35, awning: 'cobalt', baseY: 1.0 }],
      wallPipes: [{ side: 'W', offset: 7.4 }],
      rooftop: { dishes: 2, antenna: true, pergola: true },
    }),
  );
  eastQuarter.add(
    createTownHouseBlock({
      name: 'AMain_Outer_Ochre',
      x: 50.5,
      baseY: -0.1,
      z: 15.0,
      w: 8.0,
      h: 7.2,
      d: 12.0,
      style: 'ochre',
      trim: 'crimson',
      seed: 36,
      doorSide: 'W',
      doorOffset: -1.6,
      doorBaseY: 1.0,
      shopfronts: [{ side: 'W', offset: 2.2, width: 3.8, shutterClosed: 0.88, awning: 'crimson', baseY: 1.0 }],
      rooftop: { pots: true, waterTank: true },
    }),
  );
  eastQuarter.add(
    createTownHouseBlock({
      name: 'AMain_Outer_Concrete',
      x: 50.8,
      baseY: -0.1,
      z: 2.0,
      w: 7.5,
      h: 10.4,
      d: 12.0,
      style: 'concrete',
      trim: 'sage',
      seed: 37,
      upperSetback: { dx: 0.4, dz: 0.3, wFrac: 0.62, dFrac: 0.6, h: 2.4, style: 'terracotta' },
      rooftop: { dishes: 1, waterTank: true },
    }),
  );

  // T-to-A South Caravan ramp (0.0m -> +1.0m) + Covered Souk Arcade & Utility Poles in A-Main
  createStoneStairRamp(eastQuarter, 28.0, 42.5, 8.0, 17.0, 'x', 0.0, 1.0, 7);
  eastQuarter.add(createOverheadSkybridge('AMain_Skybridge', 40.0, 1.0, 22.0, 13.8, 4.4, 2.6, 2.6, 0, 'terracotta'));
  eastQuarter.add(createHangingLantern(40.0, 4.95, 22.0));
  eastQuarter.add(createArchGate('AMain_Choke_Arch', 40.0, 1.0, 6.5, 13.8, 8.2, 2.4, 6.4, 4.2, 0, true, 0, 'whitewash'));

  // Covered 4-bay Souk Arcade shading East sidewalk of A-Main
  eastQuarter.add(
    details.createSoukArcade('AMain_East_Souk_Arcade', 44.8, 1.0, 16.5, 4, 4.2, 4.2, 3.2, Math.PI / 2, mats.wallOchre),
  );
  eastQuarter.add(createHangingLantern(44.8, 4.6, 12.0));
  eastQuarter.add(createHangingLantern(44.8, 4.6, 16.5));
  eastQuarter.add(createHangingLantern(44.8, 4.6, 21.0));
  eastQuarter.add(createClothesline(33.2, 6.2, 26.0, 46.8, 5.7, 25.0, 41));
  eastQuarter.add(createClothesline(33.2, 6.0, 12.0, 46.6, 6.4, 11.0, 42));
  eastQuarter.add(details.createWoodenCart(36.2, 1.0, 14.5, -0.35));
  eastQuarter.add(details.createCafeSet(35.0, 1.0, 23.0, 0.4));
  eastQuarter.add(details.createSpiceBaskets(44.2, 1.0, 18.0, 31));
  eastQuarter.add(createSackCluster(35.0, 1.0, 10.5));
  eastQuarter.add(createPottedCluster(34.6, 1.0, 28.5, 43, 3));

  const poleA1 = details.createUtilityPole(36.4, 1.0, 31.5, 0.1, 8.0);
  const poleA2 = details.createUtilityPole(43.6, 1.0, 10.5, -0.15, 8.0);
  eastQuarter.add(poleA1.group, poleA2.group);
  eastQuarter.add(details.createPowerWireSpan(poleA1.topAnchors[0], poleA2.topAnchors[0], 0.95, 2));
  eastQuarter.add(details.createPowerWireSpan(poleA1.topAnchors[1], new THREE.Vector3(47.0, 8.4, 30.0), 0.55, 2));

  root.add(eastQuarter);

  // =========================================================================
  // 7. DIAGONAL MID BAZAAR, BAB EL-KSAR GATE, ARCADES, CAFES & WIRES
  // =========================================================================
  const midGroup = new THREE.Group();
  midGroup.name = 'Diagonal_Mid_Bazaar';

  // T-to-Mid Entry Stairs (0.0m -> +1.0m)
  createStoneStairRamp(midGroup, -12.5, 31.5, 13.0, 5.0, 'z', 1.0, 0.0, 6);
  const stairWingR = buildWorldBox(10.0, 1.4, 1.6, mats.stoneDark, 2.8, 1.5, 0.45, 29.5);
  stairWingR.position.set(1.5, 0.45, 29.5);
  midGroup.add(stairWingR);
  addBoxCollider(1.5, 0, 29.5, 10.0, 1.25, 1.6);
  midGroup.add(createPottedCluster(3.8, 1.15, 29.5, 52, 3));

  // Bab el-Ksar Gate & staggered baffle pier
  midGroup.add(createArchGate('Bab_El_Ksar_Baffle_Gate', -5.5, 1.0, 19.0, 30.8, 8.6, 3.4, 7.6, 4.8, 0, true, 1.2, 'ochre'));

  const bafflePier = makeMesh(
    trackGeo(createBatteredWallGeo(4.2, 4.4, 2.6, 0.92, 3.8, -16.0, 1.0, 25.0)),
    mats.wallTerracotta,
  );
  bafflePier.position.set(-16.0, 1.0 + 2.2, 25.0);
  midGroup.add(bafflePier);
  const bafflePlinth = buildWorldBox(4.45, 0.95, 2.85, mats.stoneDark, 2.8, -16.0, 1.0, 25.0);
  bafflePlinth.position.set(-16.0, 1.0 + 0.35, 25.0);
  midGroup.add(bafflePlinth);
  addBoxCollider(-16.0, 1.0, 25.0, 4.2, 4.4, 2.6);

  // Overhead laundry lines strung diagonally across Mid!
  midGroup.add(createClothesline(-20.8, 6.2, 24.5, 9.8, 5.7, 23.0, 61));
  midGroup.add(createClothesline(-20.8, 6.6, 9.0, 9.8, 6.1, 7.8, 62));

  // Covered West-Mid Souk Arcade & Reed Pergola Beams
  midGroup.add(
    details.createSoukArcade('Mid_West_Souk_Arcade', -18.5, 1.0, 4.0, 4, 4.0, 4.2, 3.6, Math.PI / 2, mats.wallTerracotta),
  );
  midGroup.add(createHangingLantern(-18.5, 4.5, -1.0));
  midGroup.add(createHangingLantern(-18.5, 4.5, 4.0));
  midGroup.add(createHangingLantern(-18.5, 4.5, 9.0));

  const midReedGeo = trackGeo(new THREE.BoxGeometry(16.0, 0.14, 0.32));
  applyWorldBoxUVs(midReedGeo, 1.8);
  for (let rz = 11.5; rz <= 16.5; rz += 0.85) {
    const reedBeam = makeMesh(midReedGeo, mats.reed, true, false);
    reedBeam.position.set(-4.5, 5.5, rz);
    midGroup.add(reedBeam);
  }
  midGroup.add(createHangingLantern(-4.3, 5.0, 19.0));

  // Mid Zellige Fountain + Street Cafes + Spice Baskets + Wooden Cart + Stalls
  midGroup.add(createCourtyardFountain(-5.0, 1.0, 3.0));
  midGroup.add(details.createCafeSet(-16.5, 1.0, 14.5, 0.3));
  midGroup.add(details.createCafeSet(-16.5, 1.0, 20.0, -0.45));
  midGroup.add(details.createCafeSet(6.8, 1.0, 8.5, 0.2));
  midGroup.add(details.createWoodenCart(5.2, 1.0, 18.0, -0.6));
  midGroup.add(details.createSpiceBaskets(-15.6, 1.0, 3.5, 65));
  midGroup.add(createMarketStall(-14.8, 1.0, -2.5, Math.PI / 2, false));
  midGroup.add(createMarketStall(6.6, 1.0, 22.0, -Math.PI / 2, true));
  midGroup.add(createSackCluster(-14.2, 1.0, -6.5));
  midGroup.add(createPottedCluster(6.8, 1.0, 2.0, 63, 3));
  midGroup.add(createSandDrift(-18.2, 1.0, 11.5, 1.4, 1.8, 0.32));
  midGroup.add(createSandDrift(7.6, 1.0, 13.5, 1.3, 1.8, 0.3));

  // Utility poles & overhead power lines crisscrossing Mid
  const poleM1 = details.createUtilityPole(-19.2, 1.0, 27.0, 0.25, 8.2);
  const poleM2 = details.createUtilityPole(8.8, 1.0, 25.5, -0.2, 8.2);
  const poleM3 = details.createUtilityPole(8.8, 1.0, -4.0, 0.1, 8.2);
  midGroup.add(poleM1.group, poleM2.group, poleM3.group);
  midGroup.add(details.createPowerWireSpan(poleM1.topAnchors[0], poleM2.topAnchors[0], 1.1, 3));
  midGroup.add(details.createPowerWireSpan(poleM2.topAnchors[1], poleM3.topAnchors[1], 0.9, 2));
  midGroup.add(details.createPowerWireSpan(poleM1.topAnchors[1], new THREE.Vector3(-21.0, 8.4, 15.0), 0.55, 2));

  // Asymmetric North-Mid Dividers:
  midGroup.add(
    createTownHouseBlock({
      name: 'BShort_CTMarket_Divider_Blue',
      x: -14.5,
      baseY: 1.0,
      z: -31.0,
      w: 19.0,
      h: 9.2,
      d: 12.0,
      style: 'blue',
      trim: 'cedar',
      seed: 71,
      upperSetback: { dx: -2.4, dz: 0.5, wFrac: 0.55, dFrac: 0.6, h: 2.6, style: 'whitewash' },
      balconies: [{ side: 'S', offset: 2.4, y: 4.8, kind: 'iron', pots: true }],
      wallPipes: [{ side: 'S', offset: -7.6 }],
      rooftop: { dishes: 2, waterTank: true, antenna: true, pergola: true },
    }),
  );

  midGroup.add(
    createTownHouseBlock({
      name: 'Connector_House_South_Terracotta',
      x: 17.5,
      baseY: 1.0,
      z: -22.5,
      w: 15.0,
      h: 8.0,
      d: 10.0,
      style: 'terracotta',
      trim: 'sage',
      seed: 72,
      balconies: [{ side: 'W', offset: 0.8, y: 4.3, kind: 'cedar', rug: 'crimson' }],
      rooftop: { waterTank: true, pots: true },
    }),
  );
  midGroup.add(
    createTownHouseBlock({
      name: 'Connector_House_North_Whitewash',
      x: 17.5,
      baseY: 1.0,
      z: -33.0,
      w: 15.0,
      h: 10.2,
      d: 10.0,
      style: 'whitewash',
      trim: 'cobalt',
      seed: 73,
      acUnits: [{ side: 'W', offset: -1.2, y: 4.8 }],
      wallPipes: [{ side: 'W', offset: 3.8 }],
      rooftop: { dishes: 2, antenna: true, pergola: true },
    }),
  );

  // Mid -> A-Short / Connector Stairs (X in [18, 25], Z in [-16.5, -6.5], +1.0m -> +2.0m)
  createStoneStairRamp(midGroup, 21.5, -11.5, 7.0, 10.0, 'x', 1.0, 2.0, 6);
  midGroup.add(createArchGate('AShort_Connector_Arch', 13.5, 1.0, -11.5, 10.6, 6.8, 2.0, 5.2, 3.8, Math.PI / 2, false, 0, 'ochre'));

  // Top Mid Archway + Continuous Flagstone Stairs up to CT Citadel (+1.0m -> +3.6m)
  midGroup.add(createArchGate('Top_Mid_Citadel_Arch', 2.5, 1.0, -23.5, 15.2, 8.6, 2.4, 7.2, 4.6, 0, true, -0.5, 'concrete'));
  midGroup.add(createClothesline(-4.6, 6.4, -29.5, 9.6, 6.0, -28.0, 75));
  createStoneStairRamp(midGroup, 2.5, -30.5, 15.0, 13.0, 'z', 3.6, 1.0, 12);

  root.add(midGroup);

  // =========================================================================
  // 8. A-SITE: EAST KASBAH FLAGSTONE TERRACE (+2.0m)
  // =========================================================================
  const aSiteGroup = new THREE.Group();
  aSiteGroup.name = 'A_Site_East_Kasbah_Terrace';

  createStoneStairRamp(aSiteGroup, 40.0, -0.5, 14.0, 7.0, 'z', 2.0, 1.0, 6);

  aSiteGroup.add(
    createTownHouseBlock({
      name: 'ASite_East_Backdrop_Complex',
      x: 51.5,
      baseY: 2.0,
      z: -20.0,
      w: 6.2,
      h: 9.4,
      d: 30.0,
      style: 'whitewash',
      trim: 'cobalt',
      seed: 81,
      doorSide: 'W',
      doorOffset: 3.5,
      upperSetback: { dx: 0.2, dz: -5.2, wFrac: 0.72, dFrac: 0.45, h: 2.6, style: 'terracotta' },
      balconies: [
        { side: 'W', offset: -5.0, y: 4.8, kind: 'cedar', rug: 'saffron' },
        { side: 'W', offset: 6.5, y: 5.4, kind: 'iron', pots: true },
      ],
      acUnits: [{ side: 'W', offset: 2.0, y: 4.1 }],
      shopfronts: [{ side: 'W', offset: -8.5, width: 4.4, shutterClosed: 0.45, awning: 'crimson' }],
      wallPipes: [{ side: 'W', offset: 12.2 }],
      rooftop: { dishes: 2, waterTank: true, antenna: true, pots: true, pergola: true },
    }),
  );

  aSiteGroup.add(details.createWoodenCart(45.5, 2.0, -10.0, 0.5));
  aSiteGroup.add(details.createCafeSet(46.2, 2.0, -27.5, -0.3));
  aSiteGroup.add(createPottedCluster(47.2, 2.0, -24.0, 83, 3));
  aSiteGroup.add(createSandDrift(46.5, 2.0, -14.5, 1.6, 2.2, 0.36));

  const decalAMesh = makeMesh(trackGeo(new THREE.PlaneGeometry(11.0, 11.0)), mats.decalA, false, true);
  decalAMesh.rotation.x = -Math.PI / 2;
  decalAMesh.position.set(37.0, 2.03, -18.5);
  aSiteGroup.add(decalAMesh);

  aSiteGroup.add(createCrateStack(37.0, 2.0, -18.5, 1.42, true, true));
  aSiteGroup.add(createCrateStack(31.5, 2.0, -26.5, 1.32, false, false));
  aSiteGroup.add(createAmphoraCluster(46.2, 2.0, -20.5));
  aSiteGroup.add(createSackCluster(45.2, 2.0, -15.5));
  aSiteGroup.add(createHangingLantern(47.2, 5.2, -11.5));

  aSiteGroup.add(createArchGate('CT_To_A_Arch', 30.5, 2.0, -34.5, 11.2, 7.6, 2.2, 5.4, 4.0, 0, false, 0, 'ochre'));
  aSiteGroup.add(createHangingLantern(30.5, 5.4, -34.5));
  createStoneStairRamp(aSiteGroup, 30.5, -37.5, 11.0, 7.0, 'z', 3.6, 2.0, 8);

  root.add(aSiteGroup);

  // =========================================================================
  // 9. B-SITE: FAR NORTHWEST AGADIR GRANARY & BEJMAT COURTYARD (+2.8m)
  // =========================================================================
  const bSiteGroup = new THREE.Group();
  bSiteGroup.name = 'B_Site_NW_Agadir_Granary';

  const decalBMesh = makeMesh(trackGeo(new THREE.PlaneGeometry(11.0, 11.0)), mats.decalB, false, true);
  decalBMesh.rotation.x = -Math.PI / 2;
  decalBMesh.position.set(-37.0, 2.83, -36.0);
  bSiteGroup.add(decalBMesh);

  createStoneStairRamp(bSiteGroup, -44.0, -20.0, 9.0, 8.0, 'z', 2.8, 1.0, 8);
  createStoneStairRamp(bSiteGroup, -19.5, -21.5, 9.0, 7.0, 'x', 2.8, 1.0, 8);

  bSiteGroup.add(
    createTownHouseBlock({
      name: 'BSite_Agadir_Granary_Ochre',
      x: -52.2,
      baseY: 2.8,
      z: -36.0,
      w: 6.2,
      h: 9.8,
      d: 24.0,
      style: 'ochre',
      trim: 'crimson',
      seed: 91,
      doorSide: 'E',
      doorOffset: -3.0,
      upperSetback: { dx: 0.2, dz: 3.6, wFrac: 0.65, dFrac: 0.45, h: 2.6, style: 'blue' },
      balconies: [{ side: 'E', offset: 2.5, y: 4.8, kind: 'cedar', rug: 'crimson' }],
      acUnits: [{ side: 'E', offset: -5.5, y: 4.0 }],
      wallPipes: [{ side: 'E', offset: 9.5 }],
      rooftop: { dishes: 2, waterTank: true, antenna: true, pots: true, pergola: true },
    }),
  );

  // Covered CT-B Market Souk Arcade along North wall of Market corridor!
  bSiteGroup.add(
    details.createSoukArcade('CT_B_Market_Souk_Arcade', -18.0, 2.8, -48.0, 3, 4.0, 4.2, 3.2, 0, mats.wallTerracotta),
  );
  bSiteGroup.add(createHangingLantern(-18.0, 6.2, -48.0));
  bSiteGroup.add(details.createSpiceBaskets(-17.5, 2.8, -46.8, 95));
  bSiteGroup.add(details.createWoodenCart(-27.5, 2.8, -45.0, 0.4));

  bSiteGroup.add(createArchGate('Agadir_Twin_Vault_Arch', -47.2, 2.8, -36.0, 15.0, 5.8, 2.0, 4.8, 3.6, Math.PI / 2, false, 0, 'terracotta'));
  bSiteGroup.add(createPottedCluster(-46.8, 2.8, -28.0, 93, 3));
  bSiteGroup.add(createCrateStack(-37.0, 2.8, -36.0, 1.4, true, true));
  bSiteGroup.add(createCrateStack(-30.5, 2.8, -43.0, 1.32, false, false));
  bSiteGroup.add(createAmphoraCluster(-46.2, 2.8, -31.5));
  bSiteGroup.add(createSackCluster(-45.8, 2.8, -42.5));

  bSiteGroup.add(createArchGate('CT_To_B_Market_Arch', -12.0, 2.8, -43.5, 13.0, 7.2, 2.2, 5.6, 4.0, Math.PI / 2, false, 0, 'concrete'));
  bSiteGroup.add(createHangingLantern(-12.0, 6.3, -43.5));
  createStoneStairRamp(bSiteGroup, -8.5, -43.5, 7.0, 13.0, 'x', 2.8, 3.6, 5);

  root.add(bSiteGroup);

  // =========================================================================
  // 10. SW T-SPAWN CARAVAN YARD (0.0m) & NE CT-SPAWN CITADEL (+3.6m)
  // =========================================================================
  const tSpawnGroup = new THREE.Group();
  tSpawnGroup.name = 'SW_T_Spawn_Caravan_Yard';
  tSpawnGroup.add(createArchGate('T_Spawn_Caravan_Gate', -26.0, 0, 51.0, 26.0, 8.6, 2.6, 9.2, 5.2, 0, true, -0.5, 'terracotta'));
  tSpawnGroup.add(createHangingLantern(-26.5, 4.8, 51.0));
  tSpawnGroup.add(createCrateStack(-34.0, 0, 40.5, 1.32, false, true));
  tSpawnGroup.add(details.createWoodenCart(-14.5, 0, 42.0, -0.55));
  tSpawnGroup.add(details.createCafeSet(-21.5, 0, 36.8, 0.25));
  tSpawnGroup.add(details.createSpiceBaskets(-10.5, 0, 45.0, 101));
  tSpawnGroup.add(createSackCluster(-12.5, 0, 43.0));
  tSpawnGroup.add(createAmphoraCluster(-31.5, 0, 45.5));
  tSpawnGroup.add(createPottedCluster(-10.0, 0, 49.0, 102, 3));
  tSpawnGroup.add(createSandDrift(-36.5, 0, 46.5, 1.8, 1.8, 0.38));
  tSpawnGroup.add(createSandDrift(-8.0, 0, 48.0, 1.8, 1.8, 0.38));

  const poleT1 = details.createUtilityPole(-20.2, 0, 34.5, 0.3, 8.0);
  tSpawnGroup.add(poleT1.group);
  tSpawnGroup.add(details.createPowerWireSpan(poleT1.topAnchors[0], poleM1.topAnchors[0], 0.85, 2));
  tSpawnGroup.add(details.createPowerWireSpan(poleT1.topAnchors[1], new THREE.Vector3(-21.0, 7.6, 28.5), 0.5, 2));
  root.add(tSpawnGroup);

  const ctSpawnGroup = new THREE.Group();
  ctSpawnGroup.name = 'NE_CT_Spawn_Angle_Citadel';
  ctSpawnGroup.add(createAngleTower(4.0, 3.6, -46.5, 5.2, 13.0, 'ochre', true, true));
  ctSpawnGroup.add(createAngleTower(22.5, 3.6, -46.5, 4.8, 11.4, 'whitewash', false, true));
  ctSpawnGroup.add(createOverheadSkybridge('CT_Citadel_Skybridge', 13.25, 3.6, -45.5, 13.8, 5.4, 2.8, 2.6, 0, 'concrete'));
  ctSpawnGroup.add(createSatelliteDish(9.2, 11.8, -45.5, 0.45));
  ctSpawnGroup.add(createWaterTank(16.8, 11.8, -45.5));
  ctSpawnGroup.add(createAmphoraCluster(8.6, 3.6, -44.2));
  ctSpawnGroup.add(createCrateStack(17.8, 3.6, -43.5, 1.32, false, false));
  ctSpawnGroup.add(details.createWoodenCart(12.2, 3.6, -41.5, 0.3));
  ctSpawnGroup.add(createPottedCluster(13.5, 3.6, -49.0, 103, 3));
  root.add(ctSpawnGroup);

  // =========================================================================
  // 11. COMPUTE STATS & DISPOSE
  // =========================================================================
  let totalVertices = 0;
  let totalTriangles = 0;
  let meshCount = 0;

  root.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      meshCount += 1;
      const geom = (obj as THREE.Mesh).geometry;
      if (geom.attributes.position) {
        totalVertices += geom.attributes.position.count;
      }
      if (geom.index) {
        totalTriangles += Math.floor(geom.index.count / 3);
      } else if (geom.attributes.position) {
        totalTriangles += Math.floor(geom.attributes.position.count / 3);
      }
    }
  });

  return {
    root,
    colliders,
    ramps,
    lanternLights,
    stats: {
      vertices: totalVertices,
      triangles: totalTriangles,
      meshes: meshCount,
    },
    dispose: () => {
      for (const g of disposables) g.dispose();
      mats.contactShadow.map?.dispose();
      for (const m of mats.all) m.dispose();
      details.dispose();
      textures.dispose();
    },
  };
}

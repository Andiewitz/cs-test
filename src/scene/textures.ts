import * as THREE from 'three';

export interface MaterialTextureSet {
  piseAlbedo: THREE.Texture;
  piseNormal: THREE.DataTexture;
  piseRoughness: THREE.DataTexture;
  stuccoAlbedo: THREE.CanvasTexture;
  stuccoNormal: THREE.DataTexture;
  stuccoRoughness: THREE.DataTexture;
  concreteAlbedo: THREE.CanvasTexture;
  concreteNormal: THREE.DataTexture;
  concreteRoughness: THREE.DataTexture;
  brickMotifAlbedo: THREE.Texture;
  brickMotifNormal: THREE.DataTexture;
  stoneAlbedo: THREE.Texture;
  stoneNormal: THREE.DataTexture;
  stoneRoughness: THREE.DataTexture;
  cedarAlbedo: THREE.Texture;
  cedarNormal: THREE.DataTexture;
  sandAlbedo: THREE.Texture;
  sandNormal: THREE.DataTexture;
  dirtRoadAlbedo: THREE.CanvasTexture;
  dirtRoadNormal: THREE.DataTexture;
  dirtRoadRoughness: THREE.DataTexture;
  flagstoneAlbedo: THREE.CanvasTexture;
  flagstoneNormal: THREE.DataTexture;
  flagstoneRoughness: THREE.DataTexture;
  bejmatAlbedo: THREE.CanvasTexture;
  bejmatNormal: THREE.DataTexture;
  bejmatRoughness: THREE.DataTexture;
  asphaltAlbedo: THREE.CanvasTexture;
  asphaltNormal: THREE.DataTexture;
  asphaltRoughness: THREE.DataTexture;
  berberRugAlbedo: THREE.Texture;
  berberRugNormal: THREE.DataTexture;
  zelligeAlbedo: THREE.CanvasTexture;
  siteADecal: THREE.CanvasTexture;
  siteBDecal: THREE.CanvasTexture;
  dustMote: THREE.CanvasTexture;
  dispose: () => void;
}

const TEXTURE_URLS = {
  pise: '/src/assets/images/tex_pise_earth_1796965166882.jpg',
  brickMotif: '/src/assets/images/tex_clay_brick_motif_1796965167842.jpg',
  stone: '/src/assets/images/tex_medina_cobble_1796965167709.jpg',
  cedar: '/src/assets/images/tex_atlas_cedar_1796965169280.jpg',
  sand: '/src/assets/images/tex_desert_sand_1796965169331.jpg',
  berberRug: '/src/assets/images/tex_berber_rug_1796965168321.jpg',
} as const;

function hash2D(x: number, y: number, seed = 17): number {
  const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453123;
  return n - Math.floor(n);
}

function valueNoise(x: number, y: number, seed = 17): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash2D(ix, iy, seed);
  const b = hash2D(ix + 1, iy, seed);
  const c = hash2D(ix, iy + 1, seed);
  const d = hash2D(ix + 1, iy + 1, seed);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function fbm(x: number, y: number, octaves = 4, seed = 17): number {
  let value = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < octaves; i++) {
    value += amp * valueNoise(x * freq, y * freq, seed + i * 19);
    freq *= 2.02;
    amp *= 0.5;
  }
  return value;
}

function loadImageWithFallback(url: string, fallbackHex: string): Promise<HTMLImageElement | HTMLCanvasElement> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => {
      const c = document.createElement('canvas');
      c.width = c.height = 128;
      const ctx = c.getContext('2d')!;
      ctx.fillStyle = fallbackHex;
      ctx.fillRect(0, 0, 128, 128);
      resolve(c);
    };
    img.src = url;
  });
}

function finalizeColorTexture(
  source: HTMLImageElement | HTMLCanvasElement,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1,
): THREE.Texture {
  const tex = new THREE.Texture(source);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = true;
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

function derivePbrFromImage(
  source: HTMLImageElement | HTMLCanvasElement,
  size: number,
  normalStrength: number,
  minRough: number,
  maxRough: number,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1,
): { normalMap: THREE.DataTexture; roughnessMap: THREE.DataTexture } {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(source, 0, 0, size, size);
  const pixels = ctx.getImageData(0, 0, size, size).data;

  const lum = new Float32Array(size * size);
  const roughData = new Uint8Array(size * size * 4);
  for (let i = 0; i < size * size; i++) {
    const r = pixels[i * 4] / 255;
    const g = pixels[i * 4 + 1] / 255;
    const b = pixels[i * 4 + 2] / 255;
    const l = 0.299 * r + 0.587 * g + 0.114 * b;
    lum[i] = l;

    const rough = minRough + (1.0 - l) * (maxRough - minRough);
    const rv = Math.max(0, Math.min(255, Math.round(rough * 255)));
    roughData[i * 4] = rv;
    roughData[i * 4 + 1] = rv;
    roughData[i * 4 + 2] = rv;
    roughData[i * 4 + 3] = 255;
  }

  const normalData = new Uint8Array(size * size * 4);
  const sample = (x: number, y: number) => {
    const wx = ((x % size) + size) % size;
    const wy = ((y % size) + size) % size;
    return lum[wy * size + wx];
  };

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const tl = sample(x - 1, y - 1);
      const t = sample(x, y - 1);
      const tr = sample(x + 1, y - 1);
      const l = sample(x - 1, y);
      const r = sample(x + 1, y);
      const bl = sample(x - 1, y + 1);
      const b = sample(x, y + 1);
      const br = sample(x + 1, y + 1);

      const dX = tr + 2 * r + br - (tl + 2 * l + bl);
      const dY = bl + 2 * b + br - (tl + 2 * t + tr);

      let nx = -dX * normalStrength;
      let ny = -dY * normalStrength;
      let nz = 1.0;
      const invLen = 1.0 / Math.hypot(nx, ny, nz);
      nx *= invLen;
      ny *= invLen;
      nz *= invLen;

      const idx = (y * size + x) * 4;
      normalData[idx] = Math.round((nx * 0.5 + 0.5) * 255);
      normalData[idx + 1] = Math.round((ny * 0.5 + 0.5) * 255);
      normalData[idx + 2] = Math.round((nz * 0.5 + 0.5) * 255);
      normalData[idx + 3] = 255;
    }
  }

  const normalMap = new THREE.DataTexture(normalData, size, size, THREE.RGBAFormat);
  normalMap.colorSpace = THREE.NoColorSpace;
  normalMap.wrapS = THREE.RepeatWrapping;
  normalMap.wrapT = THREE.RepeatWrapping;
  normalMap.repeat.set(repeatX, repeatY);
  normalMap.minFilter = THREE.LinearMipmapLinearFilter;
  normalMap.magFilter = THREE.LinearFilter;
  normalMap.generateMipmaps = true;
  normalMap.anisotropy = anisotropy;
  normalMap.needsUpdate = true;

  const roughnessMap = new THREE.DataTexture(roughData, size, size, THREE.RGBAFormat);
  roughnessMap.colorSpace = THREE.NoColorSpace;
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(repeatX, repeatY);
  roughnessMap.minFilter = THREE.LinearMipmapLinearFilter;
  roughnessMap.magFilter = THREE.LinearFilter;
  roughnessMap.generateMipmaps = true;
  roughnessMap.anisotropy = anisotropy;
  roughnessMap.needsUpdate = true;

  return { normalMap, roughnessMap };
}

function finalizeCanvasTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Hand-troweled lime stucco canvas (neutral grayscale-white so tinted colors stay vivid & crisp).
 */
function buildStuccoCanvas(size = 512): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d')!;
  const img = ctx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const v = y / size;
      const macro = fbm(u * 7, v * 7, 4, 29);
      const trowel = Math.sin(u * 18 + macro * 5.0) * 0.5 + 0.5;
      const grain = fbm(u * 38, v * 38, 3, 61);
      const streak = fbm(u * 14, v * 2.5, 3, 93);
      const flake = macro > 0.72 ? (macro - 0.72) * 0.65 : 0;

      const base = 226 + (macro - 0.5) * 26 + (trowel - 0.5) * 14 + (grain - 0.5) * 18 - Math.max(0, streak - 0.55) * 32 - flake * 45;
      const vByte = Math.max(150, Math.min(252, Math.round(base)));
      const idx = (y * size + x) * 4;
      img.data[idx] = vByte;
      img.data[idx + 1] = vByte;
      img.data[idx + 2] = Math.min(255, vByte + 2);
      img.data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return c;
}

/**
 * Weathered poured concrete & cinderblock seam canvas for contemporary apartment additions.
 */
function buildConcreteCanvas(size = 512): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d')!;
  const img = ctx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const v = y / size;
      const noise = fbm(u * 10, v * 10, 4, 41);
      const grit = hash2D(x, y, 73) * 0.08;

      // Cinderblock courses + horizontal formwork seam
      const row = Math.floor(v * 12);
      const colPhase = u * 6 + (row % 2) * 0.5;
      const fx = colPhase - Math.floor(colPhase);
      const fy = v * 12 - row;
      const seam = fx < 0.035 || fx > 0.965 || fy < 0.06 || fy > 0.94 ? 0.22 : 0;
      const tieHole =
        Math.hypot((u * 2 - Math.floor(u * 2)) - 0.5, (v * 2 - Math.floor(v * 2)) - 0.5) < 0.03 ? 0.25 : 0;

      const shade = 192 + (noise - 0.5) * 36 + grit * 24 - seam * 90 - tieHole * 95;
      const vByte = Math.max(95, Math.min(225, Math.round(shade)));
      const idx = (y * size + x) * 4;
      img.data[idx] = vByte;
      img.data[idx + 1] = vByte;
      img.data[idx + 2] = Math.min(255, vByte + 4);
      img.data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return c;
}

/**
 * Packed Moroccan desert hardpan dirt road with cart ruts, sand patches, and embedded pebbles.
 */
function buildDirtRoadCanvas(size = 512): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d')!;
  const img = ctx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const v = y / size;
      const macro = fbm(u * 5, v * 5, 4, 107);
      const fine = fbm(u * 26, v * 26, 3, 131);
      const streak = fbm(u * 14, v * 3.5, 3, 149);
      const pebble = hash2D(Math.floor(x / 2), Math.floor(y / 2), 163) > 0.965 ? 1 : 0;

      const shade =
        0.58 +
        (macro - 0.5) * 0.24 +
        (fine - 0.5) * 0.16 +
        (streak - 0.5) * 0.12 -
        pebble * 0.18;
      const r = Math.max(115, Math.min(228, Math.round(shade * 238)));
      const g = Math.max(90, Math.min(198, Math.round(shade * 194)));
      const b = Math.max(60, Math.min(155, Math.round(shade * 144)));

      const idx = (y * size + x) * 4;
      img.data[idx] = r;
      img.data[idx + 1] = g;
      img.data[idx + 2] = b;
      img.data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return c;
}

/**
 * Hand-cut Moroccan cream-ochre sandstone flagstones with staggered ashlar mortar joints.
 */
function buildFlagstoneCanvas(size = 512): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d')!;
  const img = ctx.createImageData(size, size);

  const rows = 5;
  const cols = 4;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const v = y / size;
      const warp = (fbm(u * 12, v * 12, 2, 181) - 0.5) * 0.018;
      const row = Math.floor(((v + warp + 1) % 1) * rows);
      const rowShift = (row % 2) * 0.5 + hash2D(row, 3, 191) * 0.18;
      const colCoord = ((u + warp + rowShift + 2) % 1) * cols;
      const col = Math.floor(colCoord);

      const fx = colCoord - col;
      const fy = (((v + warp + 1) % 1) * rows) - row;
      const joint = fx < 0.045 || fx > 0.955 || fy < 0.055 || fy > 0.945;

      const tileRand = hash2D(col, row, 211);
      const stoneGrain = fbm(u * 18 + tileRand * 3, v * 18, 3, 223);
      const edgeWear = Math.min(fx, 1 - fx, fy, 1 - fy) < 0.1 ? 0.06 : 0;

      let l = 0.72 + (tileRand - 0.5) * 0.14 + (stoneGrain - 0.5) * 0.14 + edgeWear;
      if (joint) l = 0.38 + (stoneGrain - 0.5) * 0.1;

      const r = Math.max(70, Math.min(238, Math.round(l * 238)));
      const g = Math.max(60, Math.min(218, Math.round(l * 210)));
      const b = Math.max(48, Math.min(185, Math.round(l * 172)));

      const idx = (y * size + x) * 4;
      img.data[idx] = r;
      img.data[idx + 1] = g;
      img.data[idx + 2] = b;
      img.data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return c;
}

/**
 * Warm Moroccan terracotta Bejmat herringbone/brick courtyard floor tiles.
 */
function buildBejmatCanvas(size = 512): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d')!;
  const img = ctx.createImageData(size, size);

  const cell = 8;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const v = y / size;
      const gx = u * cell;
      const gy = v * cell;
      const ix = Math.floor(gx);
      const iy = Math.floor(gy);
      const fx = gx - ix;
      const fy = gy - iy;
      const horiz = (ix + iy) % 2 === 0;

      const subU = horiz ? fx : fy;
      const subV = horiz ? (fy * 2) % 1 : (fx * 2) % 1;
      const subIdx = horiz ? Math.floor(fy * 2) : Math.floor(fx * 2);
      const joint = subU < 0.05 || subU > 0.95 || subV < 0.08 || subV > 0.92;

      const tileTone = hash2D(ix * 3 + subIdx, iy * 5, 251);
      const clayWear = fbm(u * 22, v * 22, 3, 263);

      let shade = 0.64 + (tileTone - 0.5) * 0.18 + (clayWear - 0.5) * 0.14;
      if (joint) shade = 0.42 + (clayWear - 0.5) * 0.08;

      const r = Math.max(70, Math.min(225, Math.round(shade * 226)));
      const g = Math.max(50, Math.min(165, Math.round(shade * 144)));
      const b = Math.max(38, Math.min(130, Math.round(shade * 102)));

      const idx = (y * size + x) * 4;
      img.data[idx] = r;
      img.data[idx + 1] = g;
      img.data[idx + 2] = b;
      img.data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return c;
}

/**
 * Weathered dusty asphalt & concrete street slab surface for modern town strips.
 */
function buildAsphaltCanvas(size = 512): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d')!;
  const img = ctx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const v = y / size;
      const patch = fbm(u * 5, v * 5, 4, 307);
      const grit = hash2D(x, y, 313) * 0.14;
      const crackNoise = Math.abs(fbm(u * 9, v * 9, 3, 331) - 0.5);
      const crack = crackNoise < 0.012 ? 0.24 : 0;
      const dustEdge = patch > 0.62 ? (patch - 0.62) * 0.45 : 0;

      const base = 0.36 + (patch - 0.5) * 0.12 + grit - crack;
      const r = Math.max(45, Math.min(180, Math.round(base * 210 + dustEdge * 135)));
      const g = Math.max(45, Math.min(175, Math.round(base * 204 + dustEdge * 112)));
      const b = Math.max(45, Math.min(170, Math.round(base * 200 + dustEdge * 84)));

      const idx = (y * size + x) * 4;
      img.data[idx] = r;
      img.data[idx + 1] = g;
      img.data[idx + 2] = b;
      img.data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return c;
}

export async function createMoroccanTextures(maxAnisotropy: number): Promise<MaterialTextureSet> {
  const [piseImg, brickImg, stoneImg, cedarImg, sandImg, rugImg] = await Promise.all([
    loadImageWithFallback(TEXTURE_URLS.pise, '#c78a5e'),
    loadImageWithFallback(TEXTURE_URLS.brickMotif, '#b97b52'),
    loadImageWithFallback(TEXTURE_URLS.stone, '#9d876f'),
    loadImageWithFallback(TEXTURE_URLS.cedar, '#6f4b32'),
    loadImageWithFallback(TEXTURE_URLS.sand, '#cfa373'),
    loadImageWithFallback(TEXTURE_URLS.berberRug, '#8c2f23'),
  ]);

  const piseAlbedo = finalizeColorTexture(piseImg, maxAnisotropy, 1, 1);
  const pisePbr = derivePbrFromImage(piseImg, 512, 2.8, 0.78, 0.98, maxAnisotropy, 1, 1);

  const stuccoCanvas = buildStuccoCanvas(512);
  const stuccoAlbedo = finalizeCanvasTexture(stuccoCanvas, true, maxAnisotropy, 1, 1);
  const stuccoPbr = derivePbrFromImage(stuccoCanvas, 512, 1.8, 0.72, 0.94, maxAnisotropy, 1, 1);

  const concreteCanvas = buildConcreteCanvas(512);
  const concreteAlbedo = finalizeCanvasTexture(concreteCanvas, true, maxAnisotropy, 1, 1);
  const concretePbr = derivePbrFromImage(concreteCanvas, 512, 2.9, 0.78, 0.98, maxAnisotropy, 1, 1);

  const brickMotifAlbedo = finalizeColorTexture(brickImg, maxAnisotropy, 1, 1);
  const brickPbr = derivePbrFromImage(brickImg, 512, 3.6, 0.76, 0.97, maxAnisotropy, 1, 1);

  const stoneAlbedo = finalizeColorTexture(stoneImg, maxAnisotropy, 1, 1);
  const stonePbr = derivePbrFromImage(stoneImg, 512, 3.2, 0.68, 0.96, maxAnisotropy, 1, 1);

  const cedarAlbedo = finalizeColorTexture(cedarImg, maxAnisotropy, 1, 1);
  const cedarPbr = derivePbrFromImage(cedarImg, 512, 2.5, 0.64, 0.9, maxAnisotropy, 1, 1);

  const sandAlbedo = finalizeColorTexture(sandImg, maxAnisotropy, 1, 1);
  const sandPbr = derivePbrFromImage(sandImg, 512, 2.2, 0.84, 0.98, maxAnisotropy, 1, 1);

  const dirtCanvas = buildDirtRoadCanvas(512);
  const dirtRoadAlbedo = finalizeCanvasTexture(dirtCanvas, true, maxAnisotropy, 1, 1);
  const dirtPbr = derivePbrFromImage(dirtCanvas, 512, 2.6, 0.85, 0.98, maxAnisotropy, 1, 1);

  const flagCanvas = buildFlagstoneCanvas(512);
  const flagstoneAlbedo = finalizeCanvasTexture(flagCanvas, true, maxAnisotropy, 1, 1);
  const flagPbr = derivePbrFromImage(flagCanvas, 512, 3.3, 0.72, 0.95, maxAnisotropy, 1, 1);

  const bejmatCanvas = buildBejmatCanvas(512);
  const bejmatAlbedo = finalizeCanvasTexture(bejmatCanvas, true, maxAnisotropy, 1, 1);
  const bejmatPbr = derivePbrFromImage(bejmatCanvas, 512, 3.0, 0.62, 0.88, maxAnisotropy, 1, 1);

  const asphaltCanvas = buildAsphaltCanvas(512);
  const asphaltAlbedo = finalizeCanvasTexture(asphaltCanvas, true, maxAnisotropy, 1, 1);
  const asphaltPbr = derivePbrFromImage(asphaltCanvas, 512, 2.4, 0.78, 0.96, maxAnisotropy, 1, 1);

  const berberRugAlbedo = finalizeColorTexture(rugImg, maxAnisotropy, 1, 1);
  const rugPbr = derivePbrFromImage(rugImg, 256, 2.0, 0.85, 0.98, maxAnisotropy, 1, 1);

  const zelCanvas = document.createElement('canvas');
  zelCanvas.width = zelCanvas.height = 256;
  const zCtx = zelCanvas.getContext('2d')!;
  zCtx.fillStyle = '#e7dfd0';
  zCtx.fillRect(0, 0, 256, 256);
  const zColors = ['#185359', '#c47938', '#25426e', '#cfa963'];
  for (let y = 0; y < 256; y += 32) {
    for (let x = 0; x < 256; x += 32) {
      zCtx.fillStyle = zColors[(x / 32 + y / 32) % zColors.length];
      zCtx.beginPath();
      zCtx.moveTo(x + 16, y + 2);
      zCtx.lineTo(x + 30, y + 16);
      zCtx.lineTo(x + 16, y + 30);
      zCtx.lineTo(x + 2, y + 16);
      zCtx.closePath();
      zCtx.fill();
      zCtx.fillStyle = '#f2eadc';
      zCtx.fillRect(x + 13, y + 13, 6, 6);
    }
  }
  const zelligeAlbedo = finalizeCanvasTexture(zelCanvas, true, maxAnisotropy, 2, 2);

  const makeSiteDecal = (letter: 'A' | 'B') => {
    const c = document.createElement('canvas');
    c.width = c.height = 512;
    const ctx = c.getContext('2d')!;
    ctx.clearRect(0, 0, 512, 512);
    ctx.strokeStyle = 'rgba(176, 56, 36, 0.72)';
    ctx.lineWidth = 14;
    ctx.setLineDash([28, 16]);
    ctx.strokeRect(32, 32, 448, 448);
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(176, 56, 36, 0.68)';
    ctx.font = '700 220px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(letter, 256, 266);
    return finalizeCanvasTexture(c, true, maxAnisotropy, 1, 1);
  };
  const siteADecal = makeSiteDecal('A');
  const siteBDecal = makeSiteDecal('B');

  const dustCanvas = document.createElement('canvas');
  dustCanvas.width = dustCanvas.height = 64;
  const dCtx = dustCanvas.getContext('2d')!;
  const grad = dCtx.createRadialGradient(32, 32, 2, 32, 32, 30);
  grad.addColorStop(0, 'rgba(255, 224, 166, 0.95)');
  grad.addColorStop(0.45, 'rgba(255, 200, 128, 0.4)');
  grad.addColorStop(1, 'rgba(255, 200, 128, 0)');
  dCtx.fillStyle = grad;
  dCtx.fillRect(0, 0, 64, 64);
  const dustMote = finalizeCanvasTexture(dustCanvas, true, 1, 1, 1);

  return {
    piseAlbedo,
    piseNormal: pisePbr.normalMap,
    piseRoughness: pisePbr.roughnessMap,
    stuccoAlbedo,
    stuccoNormal: stuccoPbr.normalMap,
    stuccoRoughness: stuccoPbr.roughnessMap,
    concreteAlbedo,
    concreteNormal: concretePbr.normalMap,
    concreteRoughness: concretePbr.roughnessMap,
    brickMotifAlbedo,
    brickMotifNormal: brickPbr.normalMap,
    stoneAlbedo,
    stoneNormal: stonePbr.normalMap,
    stoneRoughness: stonePbr.roughnessMap,
    cedarAlbedo,
    cedarNormal: cedarPbr.normalMap,
    sandAlbedo,
    sandNormal: sandPbr.normalMap,
    dirtRoadAlbedo,
    dirtRoadNormal: dirtPbr.normalMap,
    dirtRoadRoughness: dirtPbr.roughnessMap,
    flagstoneAlbedo,
    flagstoneNormal: flagPbr.normalMap,
    flagstoneRoughness: flagPbr.roughnessMap,
    bejmatAlbedo,
    bejmatNormal: bejmatPbr.normalMap,
    bejmatRoughness: bejmatPbr.roughnessMap,
    asphaltAlbedo,
    asphaltNormal: asphaltPbr.normalMap,
    asphaltRoughness: asphaltPbr.roughnessMap,
    berberRugAlbedo,
    berberRugNormal: rugPbr.normalMap,
    zelligeAlbedo,
    siteADecal,
    siteBDecal,
    dustMote,
    dispose: () => {
      piseAlbedo.dispose();
      pisePbr.normalMap.dispose();
      pisePbr.roughnessMap.dispose();
      stuccoAlbedo.dispose();
      stuccoPbr.normalMap.dispose();
      stuccoPbr.roughnessMap.dispose();
      concreteAlbedo.dispose();
      concretePbr.normalMap.dispose();
      concretePbr.roughnessMap.dispose();
      brickMotifAlbedo.dispose();
      brickPbr.normalMap.dispose();
      brickPbr.roughnessMap.dispose();
      stoneAlbedo.dispose();
      stonePbr.normalMap.dispose();
      stonePbr.roughnessMap.dispose();
      cedarAlbedo.dispose();
      cedarPbr.normalMap.dispose();
      cedarPbr.roughnessMap.dispose();
      sandAlbedo.dispose();
      sandPbr.normalMap.dispose();
      sandPbr.roughnessMap.dispose();
      dirtRoadAlbedo.dispose();
      dirtPbr.normalMap.dispose();
      dirtPbr.roughnessMap.dispose();
      flagstoneAlbedo.dispose();
      flagPbr.normalMap.dispose();
      flagPbr.roughnessMap.dispose();
      bejmatAlbedo.dispose();
      bejmatPbr.normalMap.dispose();
      bejmatPbr.roughnessMap.dispose();
      asphaltAlbedo.dispose();
      asphaltPbr.normalMap.dispose();
      asphaltPbr.roughnessMap.dispose();
      berberRugAlbedo.dispose();
      rugPbr.normalMap.dispose();
      rugPbr.roughnessMap.dispose();
      zelligeAlbedo.dispose();
      siteADecal.dispose();
      siteBDecal.dispose();
      dustMote.dispose();
    },
  };
}

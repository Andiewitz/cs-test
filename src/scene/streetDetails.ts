import * as THREE from 'three';
import type { ColliderBox } from '../data/mapData';

export const LANTERN_BLOOM_LAYER = 1;

export interface StreetDetailDeps {
  mats: {
    stoneDark: THREE.MeshStandardMaterial;
    stone: THREE.MeshStandardMaterial;
    cedar: THREE.MeshStandardMaterial;
    reed: THREE.MeshStandardMaterial;
    ironDark: THREE.MeshStandardMaterial;
    brass: THREE.MeshStandardMaterial;
    acMetal: THREE.MeshStandardMaterial;
    dishWhite: THREE.MeshStandardMaterial;
    tankBlack: THREE.MeshStandardMaterial;
    brickMotif: THREE.MeshStandardMaterial;
    windowDark: THREE.MeshStandardMaterial;
    darkVault: THREE.MeshStandardMaterial;
    lanternGlow: THREE.MeshStandardMaterial;
    contactShadow: THREE.MeshBasicMaterial;
    fabricSaffron: THREE.MeshStandardMaterial;
    fabricCrimson: THREE.MeshStandardMaterial;
    rugCrimson: THREE.MeshStandardMaterial;
    rugSaffron: THREE.MeshStandardMaterial;
    sackCloth: THREE.MeshStandardMaterial;
    trimCobalt: THREE.MeshStandardMaterial;
    trimSage: THREE.MeshStandardMaterial;
    trimCrimson: THREE.MeshStandardMaterial;
    wallConcrete: THREE.MeshStandardMaterial;
    wallTerracotta: THREE.MeshStandardMaterial;
  };
  trackGeo: <T extends THREE.BufferGeometry>(geo: T) => T;
  makeMesh: (
    geo: THREE.BufferGeometry,
    mat: THREE.Material,
    castShadow?: boolean,
    receiveShadow?: boolean,
  ) => THREE.Mesh;
  applyWorldBoxUVs: (
    geo: THREE.BufferGeometry,
    tileMeters?: number,
    offsetX?: number,
    offsetY?: number,
    offsetZ?: number,
  ) => THREE.BufferGeometry;
  addBoxCollider: (cx: number, minY: number, cz: number, w: number, h: number, d: number) => void;
}

export function createStreetDetailFactory(deps: StreetDetailDeps) {
  const { mats, trackGeo, makeMesh, applyWorldBoxUVs, addBoxCollider } = deps;

  const extraMats: THREE.Material[] = [];
  const trackMat = <T extends THREE.Material>(m: T): T => {
    extraMats.push(m);
    return m;
  };

  const spiceTurmeric = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xc98b1a, roughness: 0.94, metalness: 0.0, envMapIntensity: 0.16 }),
  );
  const spicePaprika = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xa62e1e, roughness: 0.94, metalness: 0.0, envMapIntensity: 0.16 }),
  );
  const spiceCumin = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x8f652c, roughness: 0.95, metalness: 0.0, envMapIntensity: 0.16 }),
  );
  const spiceIndigo = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x284375, roughness: 0.93, metalness: 0.0, envMapIntensity: 0.16 }),
  );
  const wireMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x16171a, roughness: 0.78, metalness: 0.12, envMapIntensity: 0.16 }),
  );
  const shutterMetal = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x626970, roughness: 0.56, metalness: 0.58, envMapIntensity: 0.72 }),
  );

  const spicePalette = [spiceTurmeric, spicePaprika, spiceCumin, spiceIndigo];

  // Shared micro-geometries
  const chairLegGeo = trackGeo(new THREE.CylinderGeometry(0.018, 0.016, 0.45, 6));
  const chairSeatGeo = trackGeo(new THREE.CylinderGeometry(0.21, 0.21, 0.035, 10));
  const chairBackGeo = trackGeo(new THREE.BoxGeometry(0.36, 0.34, 0.03));
  const tableStemGeo = trackGeo(new THREE.CylinderGeometry(0.035, 0.045, 0.72, 8));
  const tableBaseGeo = trackGeo(new THREE.CylinderGeometry(0.24, 0.28, 0.05, 12));
  const tableTopGeo = trackGeo(new THREE.CylinderGeometry(0.42, 0.42, 0.04, 14));
  const teapotGeo = trackGeo(new THREE.SphereGeometry(0.075, 8, 8));
  const basketGeo = trackGeo(new THREE.CylinderGeometry(0.32, 0.22, 0.3, 12));
  const spiceConeGeo = trackGeo(new THREE.ConeGeometry(0.27, 0.26, 12));
  const insulatorGeo = trackGeo(new THREE.CylinderGeometry(0.045, 0.05, 0.12, 8));
  const wheelRimGeo = trackGeo(new THREE.TorusGeometry(0.42, 0.045, 8, 18));
  const spokeGeo = trackGeo(new THREE.CylinderGeometry(0.018, 0.018, 0.82, 5));

  const shopBulbGeo = trackGeo(new THREE.SphereGeometry(0.085, 8, 8));

  const addContactShadow = (g: THREE.Group, w: number, d: number, y = 0.018, zOffset = 0) => {
    const plane = makeMesh(trackGeo(new THREE.PlaneGeometry(w, d)), mats.contactShadow, false, false);
    plane.rotation.x = -Math.PI / 2;
    plane.position.set(0, y, zOffset);
    g.add(plane);
  };

  const buildBox = (
    w: number,
    h: number,
    d: number,
    mat: THREE.Material,
    tile = 2.4,
    cast = true,
    recv = true,
  ) => {
    const geo = trackGeo(new THREE.BoxGeometry(w, h, d));
    applyWorldBoxUVs(geo, tile);
    return makeMesh(geo, mat, cast, recv);
  };

  /**
   * Ground-floor Moroccan shopfront with recessed alcove, corrugated roll-up shutter,
   * striped/dyed awning, and open merchandise counter.
   */
  const createShopfront = (
    x: number,
    baseY: number,
    z: number,
    rotY: number,
    width = 3.6,
    shutterClosedFraction = 0.35,
    awningStyle: 'saffron' | 'crimson' | 'cobalt' = 'saffron',
  ): THREE.Group => {
    const g = new THREE.Group();
    g.name = 'Ground_Shopfront_Bay';
    g.position.set(x, baseY, z);
    g.rotation.y = rotY;

    const openH = 2.65;
    const frameW = width;

    // Outer stone/cedar surround & deep interior shadow recess
    const back = makeMesh(trackGeo(new THREE.BoxGeometry(frameW - 0.3, openH, 0.34)), mats.darkVault, false, true);
    back.position.set(0, openH / 2, 0.02);
    g.add(back);

    const sideL = buildBox(0.22, openH + 0.15, 0.36, mats.stoneDark, 2.0);
    sideL.position.set(-frameW / 2 + 0.11, (openH + 0.15) / 2, 0.15);
    const sideR = sideL.clone();
    sideR.position.x = frameW / 2 - 0.11;
    const lintel = buildBox(frameW + 0.15, 0.28, 0.4, mats.cedar, 1.8);
    lintel.position.set(0, openH + 0.14, 0.17);
    g.add(sideL, sideR, lintel);

    // Roll-up shutter housing box + ribbed shutter curtain
    const box = buildBox(frameW - 0.2, 0.32, 0.28, shutterMetal, 1.6);
    box.position.set(0, openH - 0.14, 0.2);
    g.add(box);

    const curtainH = THREE.MathUtils.clamp(shutterClosedFraction, 0.18, 0.96) * (openH - 0.25);
    const curtain = buildBox(frameW - 0.36, curtainH, 0.08, shutterMetal, 1.5);
    curtain.position.set(0, openH - 0.25 - curtainH / 2, 0.18);
    g.add(curtain);

    // Corrugated horizontal slats across shutter
    const slatGeo = trackGeo(new THREE.BoxGeometry(frameW - 0.34, 0.035, 0.11));
    for (let sy = 0.18; sy < curtainH; sy += 0.22) {
      const slat = makeMesh(slatGeo, mats.ironDark, false, true);
      slat.position.set(0, openH - 0.25 - sy, 0.18);
      g.add(slat);
    }

    // Sloped canvas awning overhanging sidewalk
    const awnMat =
      awningStyle === 'crimson'
        ? mats.fabricCrimson
        : awningStyle === 'cobalt'
          ? mats.trimCobalt
          : mats.fabricSaffron;
    const awning = makeMesh(trackGeo(new THREE.PlaneGeometry(frameW + 0.3, 1.45)), awnMat, true, true);
    awning.position.set(0, openH + 0.22, 0.72);
    awning.rotation.x = -Math.PI / 2 + 0.34;
    g.add(awning);

    // Wooden counter, goods & warm shop lamp bulb if shutter is open
    if (shutterClosedFraction < 0.65) {
      const counter = buildBox(frameW - 0.6, 0.78, 0.62, mats.cedar, 1.6);
      counter.position.set(0, 0.39, 0.38);
      g.add(counter);

      for (let i = -1; i <= 1; i++) {
        const bowl = makeMesh(trackGeo(new THREE.CylinderGeometry(0.18, 0.1, 0.14, 10)), mats.brass, false, true);
        bowl.position.set(i * 0.75, 0.85, 0.42);
        g.add(bowl);
      }

      const bulb = makeMesh(shopBulbGeo, mats.lanternGlow, false, false);
      bulb.layers.enable(LANTERN_BLOOM_LAYER);
      bulb.position.set(0, openH - 0.36, 0.32);
      g.add(bulb);
    }

    addContactShadow(g, frameW * 0.92, 1.35, 0.02, 0.56);
    return g;
  };

  /**
   * Street-side Moroccan cafe bistro table with hammered brass tray, tea service & iron chairs.
   */
  const createCafeSet = (
    x: number,
    baseY: number,
    z: number,
    yaw = 0,
    registerCollider = true,
  ): THREE.Group => {
    const g = new THREE.Group();
    g.name = 'Moroccan_Cafe_Seating';
    g.position.set(x, baseY, z);
    g.rotation.y = yaw;

    const tBase = makeMesh(tableBaseGeo, mats.ironDark);
    tBase.position.y = 0.025;
    const tStem = makeMesh(tableStemGeo, mats.ironDark);
    tStem.position.y = 0.38;
    const tTop = makeMesh(tableTopGeo, mats.brass);
    tTop.position.y = 0.74;
    const teapot = makeMesh(teapotGeo, mats.brass, false, false);
    teapot.position.set(0.06, 0.82, -0.04);
    g.add(tBase, tStem, tTop, teapot);

    for (const [cx, cz, ry] of [
      [-0.68, 0.08, Math.PI / 2 - 0.18],
      [0.66, -0.1, -Math.PI / 2 + 0.2],
      [0.05, -0.68, 0.1],
    ] as Array<[number, number, number]>) {
      const cg = new THREE.Group();
      cg.position.set(cx, 0, cz);
      cg.rotation.y = ry;
      const seat = makeMesh(chairSeatGeo, mats.cedar);
      seat.position.y = 0.44;
      const back = makeMesh(chairBackGeo, mats.ironDark);
      back.position.set(0, 0.68, -0.19);
      cg.add(seat, back);
      for (const [lx, lz] of [
        [-0.14, -0.14],
        [0.14, -0.14],
        [-0.14, 0.14],
        [0.14, 0.14],
      ]) {
        const leg = makeMesh(chairLegGeo, mats.ironDark, false, true);
        leg.position.set(lx, 0.22, lz);
        cg.add(leg);
      }
      g.add(cg);
    }

    if (registerCollider) {
      addBoxCollider(x, baseY, z, 1.35, 0.85, 1.35);
    }
    addContactShadow(g, 2.05, 2.05, 0.018);
    return g;
  };

  /**
   * Concrete/timber Moroccan utility pole with crossarm, ceramic insulators & street junction box.
   */
  const createUtilityPole = (
    x: number,
    baseY: number,
    z: number,
    rotY = 0,
    height = 7.6,
    registerCollider = true,
  ): { group: THREE.Group; topAnchors: [THREE.Vector3, THREE.Vector3] } => {
    const g = new THREE.Group();
    g.name = 'Street_Utility_Pole';
    g.position.set(x, baseY, z);
    g.rotation.y = rotY;
    g.rotation.z = 0.02; // slight lived-in lean

    const baseCollar = makeMesh(
      trackGeo(new THREE.CylinderGeometry(0.18, 0.22, 0.85, 10)),
      mats.wallConcrete,
    );
    baseCollar.position.y = 0.42;
    const pole = makeMesh(
      trackGeo(new THREE.CylinderGeometry(0.11, 0.16, height, 10)),
      mats.cedar,
    );
    pole.position.y = height / 2;

    const arm = buildBox(1.5, 0.11, 0.11, mats.ironDark, 1.6);
    arm.position.set(0, height - 0.35, 0);

    const meter = buildBox(0.32, 0.48, 0.2, mats.acMetal, 1.2);
    meter.position.set(0, 1.85, 0.18);
    g.add(baseCollar, pole, arm, meter);

    for (const ix of [-0.58, 0, 0.58]) {
      const ins = makeMesh(insulatorGeo, mats.dishWhite, false, false);
      ins.position.set(ix, height - 0.24, 0);
      g.add(ins);
    }

    if (registerCollider) {
      addBoxCollider(x, baseY, z, 0.42, height, 0.42);
    }

    const cos = Math.cos(rotY);
    const sin = Math.sin(rotY);
    const topY = baseY + height - 0.2;
    const a1 = new THREE.Vector3(x - 0.58 * cos, topY, z + 0.58 * sin);
    const a2 = new THREE.Vector3(x + 0.58 * cos, topY, z - 0.58 * sin);
    return { group: g, topAnchors: [a1, a2] };
  };

  /**
   * Sagging bundle of overhead black street power wires connecting poles & building eaves.
   */
  const createPowerWireSpan = (
    p1: THREE.Vector3,
    p2: THREE.Vector3,
    sag = 0.65,
    strands = 2,
  ): THREE.Group => {
    const g = new THREE.Group();
    g.name = 'Overhead_Power_Lines';

    for (let i = 0; i < strands; i++) {
      const offset = (i - (strands - 1) / 2) * 0.22;
      const start = new THREE.Vector3(p1.x + offset, p1.y, p1.z + offset * 0.4);
      const end = new THREE.Vector3(p2.x + offset, p2.y, p2.z + offset * 0.4);
      const mid = new THREE.Vector3(
        (start.x + end.x) / 2,
        Math.min(start.y, end.y) - sag - i * 0.14,
        (start.z + end.z) / 2,
      );
      const curve = new THREE.CatmullRomCurve3([start, mid, end]);
      const geo = trackGeo(new THREE.TubeGeometry(curve, 14, 0.017, 5, false));
      g.add(makeMesh(geo, wireMat, false, false));
    }
    return g;
  };

  /**
   * Exterior vertical drainage downspout / conduit pipe clamped to an apartment facade.
   */
  const createWallPipe = (
    x: number,
    baseY: number,
    z: number,
    height: number,
    rotY = 0,
  ): THREE.Group => {
    const g = new THREE.Group();
    g.name = 'Wall_Downspout_Pipe';
    g.position.set(x, baseY, z);
    g.rotation.y = rotY;

    const pipe = makeMesh(
      trackGeo(new THREE.CylinderGeometry(0.055, 0.055, height, 8)),
      mats.acMetal,
    );
    pipe.position.set(0, height / 2, 0.08);
    g.add(pipe);

    const clampGeo = trackGeo(new THREE.BoxGeometry(0.18, 0.05, 0.14));
    for (let cy = 0.8; cy < height - 0.4; cy += 2.2) {
      const clamp = makeMesh(clampGeo, mats.ironDark, false, true);
      clamp.position.set(0, cy, 0.06);
      g.add(clamp);
    }

    const spout = makeMesh(trackGeo(new THREE.BoxGeometry(0.12, 0.12, 0.22)), mats.ironDark);
    spout.position.set(0, 0.18, 0.15);
    g.add(spout);
    return g;
  };

  /**
   * Raised stone street curb block + optional sunken iron storm drainage grate.
   */
  const createSidewalkCurb = (
    x: number,
    baseY: number,
    z: number,
    length: number,
    axis: 'x' | 'z',
    withGrate = false,
  ): THREE.Group => {
    const g = new THREE.Group();
    g.name = 'Street_Curb_And_Drain';

    const w = axis === 'x' ? length : 0.34;
    const d = axis === 'z' ? length : 0.34;
    const curb = buildBox(w, 0.16, d, mats.stoneDark, 2.2);
    curb.position.set(x, baseY + 0.08, z);
    g.add(curb);

    if (withGrate) {
      const gx = axis === 'z' ? x + 0.55 : x;
      const gz = axis === 'x' ? z + 0.55 : z;
      const grate = makeMesh(trackGeo(new THREE.BoxGeometry(0.75, 0.03, 0.55)), mats.ironDark, false, true);
      grate.position.set(gx, baseY + 0.015, gz);
      g.add(grate);
    }
    return g;
  };

  /**
   * Multi-bay covered Moroccan souk masonry arcade with pointed arches, cedar tie beams & lanterns.
   */
  const createSoukArcade = (
    name: string,
    x: number,
    baseY: number,
    z: number,
    bays: number,
    baySpan = 4.2,
    height = 4.2,
    depth = 3.4,
    rotY = 0,
    wallMat: THREE.Material = mats.wallTerracotta,
  ): THREE.Group => {
    const g = new THREE.Group();
    g.name = name;
    g.position.set(x, baseY, z);
    g.rotation.y = rotY;

    const totalLen = bays * baySpan;
    const startX = -totalLen / 2;

    // Extruded arched front colonnade wall (1.0m thick)
    const archR = baySpan * 0.37;
    const springY = height - archR - 0.55;
    const shape = new THREE.Shape();
    shape.moveTo(startX, 0);
    for (let i = 0; i < bays; i++) {
      const cx = startX + (i + 0.5) * baySpan;
      shape.lineTo(cx - archR, 0);
      shape.lineTo(cx - archR, springY);
      shape.absarc(cx, springY, archR, Math.PI, 0, true);
      shape.lineTo(cx + archR, 0);
    }
    shape.lineTo(startX + totalLen, 0);
    shape.lineTo(startX + totalLen, height + 0.6);
    shape.lineTo(startX, height + 0.6);
    shape.closePath();

    const frontGeo = trackGeo(
      new THREE.ExtrudeGeometry(shape, {
        depth: 0.72,
        bevelEnabled: true,
        bevelThickness: 0.06,
        bevelSize: 0.06,
        bevelSegments: 2,
        curveSegments: 14,
      }),
    );
    frontGeo.translate(0, 0, depth / 2 - 0.36);
    applyWorldBoxUVs(frontGeo, 3.6, x, baseY, z);
    const vCols = new Float32Array(frontGeo.attributes.position.count * 3).fill(0.95);
    frontGeo.setAttribute('color', new THREE.BufferAttribute(vCols, 3));
    g.add(makeMesh(frontGeo, wallMat));

    // Roof ceiling deck + dark shaded timber soffit + cedar joists + end valance drapes
    const roof = buildBox(totalLen + 0.4, 0.42, depth + 0.5, mats.stoneDark, 2.8);
    roof.position.set(0, height + 0.44, 0);
    g.add(roof);

    const soffit = makeMesh(trackGeo(new THREE.BoxGeometry(totalLen + 0.1, 0.08, depth + 0.2)), mats.darkVault, false, true);
    soffit.position.set(0, height + 0.2, 0);
    g.add(soffit);

    const joistGeo = trackGeo(new THREE.BoxGeometry(0.16, 0.18, depth + 0.15));
    for (let i = 0; i <= bays * 2; i++) {
      const jx = startX + (i * totalLen) / Math.max(1, bays * 2);
      const joist = makeMesh(joistGeo, mats.cedar, true, true);
      joist.position.set(jx, height + 0.09, 0);
      g.add(joist);
    }

    // End valance headers & shade drapes blocking low-angle sun penetration
    const endDrapeGeo = trackGeo(new THREE.BoxGeometry(0.14, 1.25, depth));
    for (const ex of [startX + 0.1, startX + totalLen - 0.1]) {
      const drape = makeMesh(endDrapeGeo, mats.fabricCrimson, true, true);
      drape.position.set(ex, height - 0.45, 0);
      g.add(drape);
    }

    for (let i = 0; i <= bays; i++) {
      const px = startX + i * baySpan;
      const plinth = buildBox(0.76, 0.9, 0.92, mats.stoneDark, 2.0);
      plinth.position.set(px, 0.45, depth / 2);
      g.add(plinth);
    }

    // Subtle shaded interior floor darkening inside covered arcade bays
    addContactShadow(g, totalLen * 0.96, depth * 0.94, 0.02);

    // Register colliders for colonnade piers along world axis
    const cos = Math.cos(rotY);
    const sin = Math.sin(rotY);
    for (let i = 0; i <= bays; i++) {
      const localX = startX + i * baySpan;
      const localZ = depth / 2;
      const wx = x + localX * cos + localZ * sin;
      const wz = z - localX * sin + localZ * cos;
      addBoxCollider(wx, baseY, wz, 0.8, height, 0.8);
    }

    return g;
  };

  /**
   * Two-wheeled wooden Moroccan handcart loaded with burlap spice sacks & crates.
   */
  const createWoodenCart = (x: number, baseY: number, z: number, yaw = 0): THREE.Group => {
    const g = new THREE.Group();
    g.name = 'Wooden_Vendor_Handcart';
    g.position.set(x, baseY, z);
    g.rotation.y = yaw;

    const bed = buildBox(1.35, 0.14, 2.1, mats.cedar, 1.6);
    bed.position.set(0, 0.52, 0);
    g.add(bed);

    for (const sx of [-0.62, 0.62]) {
      const side = buildBox(0.08, 0.32, 2.1, mats.cedar, 1.5);
      side.position.set(sx, 0.72, 0);
      g.add(side);
      const handle = buildBox(0.07, 0.07, 0.95, mats.cedar, 1.2);
      handle.position.set(sx * 0.75, 0.56, 1.45);
      handle.rotation.x = 0.18;
      g.add(handle);
    }

    // Two spoked wooden wheels
    for (const wx of [-0.74, 0.74]) {
      const wg = new THREE.Group();
      wg.position.set(wx, 0.44, -0.1);
      wg.rotation.y = Math.PI / 2;
      wg.add(makeMesh(wheelRimGeo, mats.ironDark));
      for (let s = 0; s < 4; s++) {
        const sp = makeMesh(spokeGeo, mats.cedar, false, true);
        sp.rotation.z = (s * Math.PI) / 4;
        wg.add(sp);
      }
      g.add(wg);
    }

    // Support prop leg at front
    const leg = buildBox(0.08, 0.48, 0.08, mats.cedar, 1.0);
    leg.position.set(0, 0.24, 0.88);
    g.add(leg);

    // Cargo sacks & crate
    const crate = buildBox(0.68, 0.52, 0.68, mats.cedar, 1.2);
    crate.position.set(-0.22, 0.85, -0.38);
    const sack = makeMesh(trackGeo(new THREE.SphereGeometry(0.38, 10, 8)), mats.sackCloth);
    sack.scale.set(1.0, 0.85, 1.3);
    sack.position.set(0.24, 0.84, 0.34);
    g.add(crate, sack);

    addBoxCollider(x, baseY, z, 1.5, 1.15, 2.15);
    addContactShadow(g, 2.1, 2.7, 0.02);
    return g;
  };

  /**
   * Cluster of woven baskets piled with colorful Moroccan spice cones.
   */
  const createSpiceBaskets = (x: number, baseY: number, z: number, seed = 1): THREE.Group => {
    const g = new THREE.Group();
    g.name = 'Moroccan_Spice_Baskets';
    g.position.set(x, baseY, z);

    const offsets: Array<[number, number, number]> = [
      [0, 0, 1.0],
      [0.64, 0.16, 0.92],
      [-0.58, 0.24, 0.88],
      [0.12, -0.58, 0.84],
    ];
    for (let i = 0; i < offsets.length; i++) {
      const [ox, oz, sc] = offsets[i];
      const b = makeMesh(basketGeo, mats.sackCloth);
      b.position.set(ox, 0.15 * sc, oz);
      b.scale.setScalar(sc);
      const cone = makeMesh(spiceConeGeo, spicePalette[(seed + i) % spicePalette.length]);
      cone.position.set(ox, 0.34 * sc, oz);
      cone.scale.setScalar(sc);
      g.add(b, cone);
    }
    addContactShadow(g, 1.85, 1.85, 0.018);
    return g;
  };

  /**
   * Wrought-iron moucharabieh window grille for ground-floor apartments.
   */
  const createWindowGrille = (x: number, y: number, z: number, rotY = 0): THREE.Group => {
    const g = new THREE.Group();
    g.name = 'Iron_Window_Grille';
    g.position.set(x, y, z);
    g.rotation.y = rotY;

    const vBarGeo = trackGeo(new THREE.CylinderGeometry(0.014, 0.014, 1.04, 5));
    const hBarGeo = trackGeo(new THREE.BoxGeometry(0.74, 0.025, 0.025));
    for (const bx of [-0.28, -0.1, 0.1, 0.28]) {
      const bar = makeMesh(vBarGeo, mats.ironDark, false, true);
      bar.position.set(bx, 0, 0.08);
      g.add(bar);
    }
    for (const by of [-0.36, 0.36]) {
      const hbar = makeMesh(hBarGeo, mats.ironDark, false, true);
      hbar.position.set(0, by, 0.08);
      g.add(hbar);
    }
    const diamond = makeMesh(trackGeo(new THREE.BoxGeometry(0.22, 0.22, 0.03)), mats.ironDark, false, true);
    diamond.rotation.z = Math.PI / 4;
    diamond.position.set(0, 0, 0.085);
    g.add(diamond);
    return g;
  };

  /**
   * Exposed weathered brick & stone corner patch breaking up flat stucco edges.
   */
  const createBrokenPlasterPatch = (
    x: number,
    baseY: number,
    z: number,
    rotY = 0,
  ): THREE.Group => {
    const g = new THREE.Group();
    g.name = 'Exposed_Masonry_Patch';
    g.position.set(x, baseY, z);
    g.rotation.y = rotY;

    for (const [ox, oy, w, h, mat] of [
      [0, 0.28, 0.62, 0.36, mats.brickMotif],
      [-0.24, 0.62, 0.44, 0.28, mats.stoneDark],
      [0.22, 0.56, 0.38, 0.24, mats.brickMotif],
      [-0.08, 0.92, 0.32, 0.22, mats.stoneDark],
    ] as Array<[number, number, number, number, THREE.Material]>) {
      const blk = buildBox(w, h, 0.08, mat, 1.4, false, true);
      blk.position.set(ox, oy, 0.02);
      g.add(blk);
    }
    return g;
  };

  /**
   * Shaded rooftop cedar-post & reed-slat pergola with Berber terrace rug.
   */
  const createRooftopPergola = (
    x: number,
    baseY: number,
    z: number,
    w = 3.8,
    d = 3.2,
    yaw = 0,
  ): THREE.Group => {
    const g = new THREE.Group();
    g.name = 'Rooftop_Reed_Pergola';
    g.position.set(x, baseY, z);
    g.rotation.y = yaw;

    const h = 2.45;
    const postGeo = trackGeo(new THREE.CylinderGeometry(0.07, 0.085, h, 7));
    for (const [px, pz] of [
      [-w / 2 + 0.2, -d / 2 + 0.2],
      [w / 2 - 0.2, -d / 2 + 0.2],
      [-w / 2 + 0.2, d / 2 - 0.2],
      [w / 2 - 0.2, d / 2 - 0.2],
    ]) {
      const p = makeMesh(postGeo, mats.cedar);
      p.position.set(px, h / 2, pz);
      g.add(p);
    }

    for (const bz of [-d / 2 + 0.2, d / 2 - 0.2]) {
      const beam = buildBox(w + 0.3, 0.14, 0.14, mats.cedar, 1.6);
      beam.position.set(0, h, bz);
      g.add(beam);
    }

    const slatGeo = trackGeo(new THREE.BoxGeometry(0.22, 0.07, d + 0.25));
    const count = Math.max(5, Math.floor(w / 0.45));
    for (let i = 0; i < count; i++) {
      const sx = -w / 2 + 0.15 + (i * (w - 0.3)) / Math.max(1, count - 1);
      const slat = makeMesh(slatGeo, mats.reed, true, false);
      slat.position.set(sx, h + 0.09, 0);
      g.add(slat);
    }

    const rug = makeMesh(trackGeo(new THREE.BoxGeometry(w * 0.72, 0.04, d * 0.72)), mats.rugSaffron, false, true);
    rug.position.set(0, 0.02, 0);
    g.add(rug);

    return g;
  };

  return {
    createShopfront,
    createCafeSet,
    createUtilityPole,
    createPowerWireSpan,
    createWallPipe,
    createSidewalkCurb,
    createSoukArcade,
    createWoodenCart,
    createSpiceBaskets,
    createWindowGrille,
    createBrokenPlasterPatch,
    createRooftopPergola,
    dispose: () => {
      for (const m of extraMats) m.dispose();
    },
  };
}

export type StreetDetailFactory = ReturnType<typeof createStreetDetailFactory>;
export type { ColliderBox };

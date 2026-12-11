import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { PointerLockControls } from 'three/addons/controls/PointerLockControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { MAP_ZONES, type ColliderBox, type WalkableRamp, type ZoneId } from '../data/mapData';
import { buildMoroccanDesertTown, LANTERN_BLOOM_LAYER } from '../scene/townBuilder';

export type ViewMode = 'orbit' | 'fps';

export interface MapStats {
  vertices: number;
  triangles: number;
  meshes: number;
}

export interface PlayerPose {
  x: number;
  y: number;
  z: number;
  yaw: number;
}

interface TownMapViewportProps {
  viewMode: ViewMode;
  activeZone: ZoneId;
  jumpSignal: number;
  wireframe: boolean;
  shadowsEnabled: boolean;
  exportSignal: number;
  onStatsReady: (stats: MapStats) => void;
  onPoseUpdate: (pose: PlayerPose) => void;
  onPointerLockChange: (locked: boolean) => void;
  onExportComplete: (status: 'success' | 'error') => void;
}

const _dampPos = new THREE.Vector3();
const _dampTarget = new THREE.Vector3();
const _forward = new THREE.Vector3();
const _right = new THREE.Vector3();
const _move = new THREE.Vector3();
const _euler = new THREE.Euler(0, 0, 0, 'YXZ');

const PLAYER_RADIUS = 0.38;
const PLAYER_EYE_HEIGHT = 1.7;
const STEP_HEIGHT = 0.55;

// Low raking 4:30 PM WSW sun direction (~16.8 deg above horizon) for sweeping alley shadows
const SUN_DIR = new THREE.Vector3(-0.82, 0.29, 0.49).normalize();

function detectSoftwareWebGL(): boolean {
  const probe = document.createElement('canvas');
  const gl = probe.getContext('webgl2');
  if (!gl) return true;
  const ext = gl.getExtension('WEBGL_debug_renderer_info');
  const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
  const gpu = String(gl.getParameter(param) ?? '');
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
}

function getFloorSupportY(
  x: number,
  z: number,
  footY: number,
  colliders: ColliderBox[],
  ramps: WalkableRamp[],
): number {
  let supportY = 0;

  for (const r of ramps) {
    if (x >= r.minX && x <= r.maxX && z >= r.minZ && z <= r.maxZ) {
      const t =
        r.axis === 'x'
          ? (x - r.minX) / Math.max(0.001, r.maxX - r.minX)
          : (z - r.minZ) / Math.max(0.001, r.maxZ - r.minZ);
      const ry = r.yStart + THREE.MathUtils.clamp(t, 0, 1) * (r.yEnd - r.yStart);
      if (ry <= footY + STEP_HEIGHT && ry > supportY) {
        supportY = ry;
      }
    }
  }

  for (const b of colliders) {
    if (
      x + PLAYER_RADIUS > b.minX &&
      x - PLAYER_RADIUS < b.maxX &&
      z + PLAYER_RADIUS > b.minZ &&
      z - PLAYER_RADIUS < b.maxZ
    ) {
      if (b.maxY <= footY + STEP_HEIGHT && b.maxY > supportY) {
        supportY = b.maxY;
      }
    }
  }

  return supportY;
}

function hitsHorizontalWall(
  x: number,
  z: number,
  footY: number,
  colliders: ColliderBox[],
): boolean {
  const playerTop = footY + PLAYER_EYE_HEIGHT;
  for (const b of colliders) {
    if (
      x + PLAYER_RADIUS > b.minX &&
      x - PLAYER_RADIUS < b.maxX &&
      z + PLAYER_RADIUS > b.minZ &&
      z - PLAYER_RADIUS < b.maxZ
    ) {
      if (b.maxY > footY + STEP_HEIGHT && b.minY < playerTop - 0.1) {
        return true;
      }
    }
  }
  return false;
}

function createGoldenHourSkyDome(): {
  mesh: THREE.Mesh;
  dispose: () => void;
} {
  const geo = new THREE.SphereGeometry(290, 32, 24);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      uSunDir: { value: SUN_DIR.clone() },
    },
    vertexShader: `
      varying vec3 vWorldDir;
      void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldDir = normalize(worldPos.xyz);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uSunDir;
      varying vec3 vWorldDir;

      void main() {
        vec3 dir = normalize(vWorldDir);
        float up = clamp(dir.y, 0.0, 1.0);

        vec3 zenithColor = vec3(0.14, 0.23, 0.38);
        vec3 midSkyColor = vec3(0.66, 0.44, 0.30);
        vec3 horizonColor = vec3(0.89, 0.61, 0.36);

        vec3 sky = mix(horizonColor, midSkyColor, smoothstep(0.0, 0.24, up));
        sky = mix(sky, zenithColor, smoothstep(0.18, 0.78, up));

        float sunDot = max(dot(dir, normalize(uSunDir)), 0.0);
        // Atmospheric Mie scatter around 4:30 PM sun
        float mieGlow = pow(sunDot, 12.0) * 0.42 + pow(sunDot, 72.0) * 0.52;
        vec3 sunWarmth = vec3(1.0, 0.68, 0.32);
        sky += sunWarmth * mieGlow;

        // Crisp solar disc
        float disc = smoothstep(0.9984, 0.9994, sunDot);
        sky = mix(sky, vec3(1.0, 0.92, 0.76) * 1.25, disc);

        gl_FragColor = vec4(sky, 1.0);
      }
    `,
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'Golden_Hour_Sky_Dome';
  return {
    mesh,
    dispose: () => {
      geo.dispose();
      mat.dispose();
    },
  };
}

function createGoldenDustParticles(): {
  points: THREE.Points;
  update: (elapsed: number) => void;
  dispose: () => void;
} {
  const count = 460;
  const basePos = new Float32Array(count * 3);
  const positions = new Float32Array(count * 3);

  for (let i = 0; i < count; i++) {
    const px = ((Math.sin(i * 19.3) * 0.5 + 0.5) - 0.5) * 108;
    const py = 0.6 + (Math.cos(i * 7.7) * 0.5 + 0.5) * 10.5;
    const pz = ((Math.sin(i * 43.1 + 1.2) * 0.5 + 0.5) - 0.5) * 104;
    basePos[i * 3] = positions[i * 3] = px;
    basePos[i * 3 + 1] = positions[i * 3 + 1] = py;
    basePos[i * 3 + 2] = positions[i * 3 + 2] = pz;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  grad.addColorStop(0, 'rgba(255, 222, 160, 0.9)');
  grad.addColorStop(0.5, 'rgba(255, 194, 120, 0.32)');
  grad.addColorStop(1, 'rgba(255, 194, 120, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const spriteTex = new THREE.CanvasTexture(c);
  spriteTex.colorSpace = THREE.SRGBColorSpace;

  const mat = new THREE.PointsMaterial({
    map: spriteTex,
    size: 0.38,
    transparent: true,
    opacity: 0.52,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    color: 0xffd599,
  });

  const points = new THREE.Points(geo, mat);
  points.name = 'Golden_Hour_Dust_Motes';

  const update = (elapsed: number) => {
    const attr = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < count; i++) {
      const bx = basePos[i * 3];
      const by = basePos[i * 3 + 1];
      const bz = basePos[i * 3 + 2];
      attr.setXYZ(
        i,
        bx + Math.sin(elapsed * 0.35 + i) * 0.55,
        by + Math.cos(elapsed * 0.28 + i * 0.7) * 0.35,
        bz + Math.cos(elapsed * 0.31 + i * 1.1) * 0.55,
      );
    }
    attr.needsUpdate = true;
  };

  return {
    points,
    update,
    dispose: () => {
      geo.dispose();
      mat.dispose();
      spriteTex.dispose();
    },
  };
}

export default function TownMapViewport({
  viewMode,
  activeZone,
  jumpSignal,
  wireframe,
  shadowsEnabled,
  exportSignal,
  onStatsReady,
  onPoseUpdate,
  onPointerLockChange,
  onExportComplete,
}: TownMapViewportProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [status, setStatus] = useState<'ready' | 'error'>('ready');
  const [contextLost, setContextLost] = useState(false);

  const viewModeRef = useRef(viewMode);
  const activeZoneRef = useRef(activeZone);
  const wireframeRef = useRef(wireframe);
  const shadowsEnabledRef = useRef(shadowsEnabled);
  const onStatsReadyRef = useRef(onStatsReady);
  const onPoseUpdateRef = useRef(onPoseUpdate);
  const onPointerLockChangeRef = useRef(onPointerLockChange);
  const onExportCompleteRef = useRef(onExportComplete);

  const apiRef = useRef<{
    setMode: (mode: ViewMode) => void;
    jumpToZone: (zoneId: ZoneId) => void;
    applyWireframe: (enabled: boolean) => void;
    applyShadows: (enabled: boolean) => void;
    exportGlb: () => void;
    lockPointer: () => void;
  } | null>(null);

  useEffect(() => {
    activeZoneRef.current = activeZone;
  }, [activeZone]);

  useEffect(() => {
    onStatsReadyRef.current = onStatsReady;
  }, [onStatsReady]);

  useEffect(() => {
    onPoseUpdateRef.current = onPoseUpdate;
  }, [onPoseUpdate]);

  useEffect(() => {
    onPointerLockChangeRef.current = onPointerLockChange;
  }, [onPointerLockChange]);

  useEffect(() => {
    onExportCompleteRef.current = onExportComplete;
  }, [onExportComplete]);

  useEffect(() => {
    viewModeRef.current = viewMode;
    apiRef.current?.setMode(viewMode);
  }, [viewMode]);

  useEffect(() => {
    wireframeRef.current = wireframe;
    apiRef.current?.applyWireframe(wireframe);
  }, [wireframe]);

  useEffect(() => {
    shadowsEnabledRef.current = shadowsEnabled;
    apiRef.current?.applyShadows(shadowsEnabled);
  }, [shadowsEnabled]);

  useEffect(() => {
    if (jumpSignal > 0) {
      apiRef.current?.jumpToZone(activeZone);
    }
  }, [activeZone, jumpSignal]);

  useEffect(() => {
    if (exportSignal > 0) {
      apiRef.current?.exportGlb();
    }
  }, [exportSignal]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setStatus('error');
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.96;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);
    const initialShadows = shadowsEnabledRef.current && !isSoftwareGl;
    renderer.shadowMap.enabled = initialShadows;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const horizonFogColor = new THREE.Color(0xc99668);
    scene.background = horizonFogColor;
    const sceneFog = new THREE.FogExp2(0xc99668, 0.0048);
    scene.fog = sceneFog;

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.2;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const camera = new THREE.PerspectiveCamera(60, width / height, 0.15, 520);

    const initialZone = MAP_ZONES[0];
    camera.position.set(...initialZone.orbitPos);

    // 4:30 PM Golden Hour Sky Dome & Sun
    const skyDome = createGoldenHourSkyDome();
    scene.add(skyDome.mesh);

    // Low 4:30 PM amber sunlight casting crisp diagonal shadows across alleys
    const sunLight = new THREE.DirectionalLight(0xffa245, 3.15);
    sunLight.position.copy(SUN_DIR).multiplyScalar(135);
    sunLight.castShadow = initialShadows;
    sunLight.shadow.mapSize.set(isSoftwareGl ? 1024 : 4096, isSoftwareGl ? 1024 : 4096);
    sunLight.shadow.camera.near = 20;
    sunLight.shadow.camera.far = 260;
    const shadowHalf = 74;
    sunLight.shadow.camera.left = -shadowHalf;
    sunLight.shadow.camera.right = shadowHalf;
    sunLight.shadow.camera.top = shadowHalf;
    sunLight.shadow.camera.bottom = -shadowHalf;
    sunLight.shadow.bias = -0.00025;
    sunLight.shadow.normalBias = 0.016;
    sunLight.shadow.radius = 1.15;
    scene.add(sunLight);

    // Cool twilight sky vs. dark umber ground fill for deep shaded alleys and covered souks
    const hemiLight = new THREE.HemisphereLight(0x4b6a94, 0x26150b, 0.34);
    scene.add(hemiLight);

    // Subtle warm eastern bounce fill light off canyon walls
    const bounceFill = new THREE.DirectionalLight(0xd98b4e, 0.18);
    bounceFill.position.set(78, 28, -62);
    scene.add(bounceFill);

    let town: Awaited<ReturnType<typeof buildMoroccanDesertTown>> | null = null;
    const lanternPointLights: THREE.PointLight[] = [];

    // Floating sunlit golden dust motes
    const dust = createGoldenDustParticles();
    scene.add(dust.points);

    // GPU-only selective bloom strictly for lantern bulbs (zero wall/floor bloom)
    const bloomLayer = new THREE.Layers();
    bloomLayer.set(LANTERN_BLOOM_LAYER);
    const darkMaterial = new THREE.MeshBasicMaterial({ color: 0x000000, fog: false });
    const savedMaterials = new Map<string, THREE.Material | THREE.Material[]>();

    let bloomComposer: EffectComposer | null = null;
    let finalComposer: EffectComposer | null = null;
    let bloomPass: UnrealBloomPass | null = null;
    let mixPass: ShaderPass | null = null;
    if (!isSoftwareGl) {
      bloomComposer = new EffectComposer(renderer);
      bloomComposer.renderToScreen = false;
      bloomComposer.addPass(new RenderPass(scene, camera));
      bloomPass = new UnrealBloomPass(
        new THREE.Vector2(Math.max(1, Math.floor(width / 2)), Math.max(1, Math.floor(height / 2))),
        0.75,
        0.45,
        0.05,
      );
      bloomComposer.addPass(bloomPass);

      mixPass = new ShaderPass(
        new THREE.ShaderMaterial({
          uniforms: {
            baseTexture: { value: null },
            bloomTexture: { value: bloomComposer.readBuffer.texture },
          },
          vertexShader: `
            varying vec2 vUv;
            void main() {
              vUv = uv;
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
          `,
          fragmentShader: `
            uniform sampler2D baseTexture;
            uniform sampler2D bloomTexture;
            varying vec2 vUv;
            void main() {
              gl_FragColor = texture2D(baseTexture, vUv) + vec4(1.0) * texture2D(bloomTexture, vUv);
            }
          `,
          defines: {},
        }),
        'baseTexture',
      );
      mixPass.needsSwap = true;

      finalComposer = new EffectComposer(renderer);
      finalComposer.addPass(new RenderPass(scene, camera));
      finalComposer.addPass(mixPass);
      finalComposer.addPass(new OutputPass());
    }

    const orbit = new OrbitControls(camera, renderer.domElement);
    orbit.target.set(...initialZone.orbitTarget);
    orbit.enableDamping = !isSoftwareGl;
    orbit.dampingFactor = 0.07;
    orbit.minDistance = 2.0;
    orbit.maxDistance = 175;
    orbit.maxPolarAngle = Math.PI * 0.53;
    orbit.update();

    const pointerLock = new PointerLockControls(camera, renderer.domElement);

    const keys: Record<string, boolean> = {};
    let footY = 0;
    let velY = 0;
    let grounded = true;

    let transitioning = false;
    const targetCamPos = new THREE.Vector3(...initialZone.orbitPos);
    const targetOrbitFocus = new THREE.Vector3(...initialZone.orbitTarget);

    const handleKeyDown = (e: KeyboardEvent) => {
      keys[e.code] = true;
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      keys[e.code] = false;
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    const handleLock = () => onPointerLockChangeRef.current(true);
    const handleUnlock = () => onPointerLockChangeRef.current(false);
    pointerLock.addEventListener('lock', handleLock);
    pointerLock.addEventListener('unlock', handleUnlock);

    const handleOrbitStart = () => {
      transitioning = false;
    };
    orbit.addEventListener('start', handleOrbitStart);

    const handleCanvasClick = () => {
      if (viewModeRef.current === 'fps' && !pointerLock.isLocked) {
        pointerLock.lock();
      }
    };
    renderer.domElement.addEventListener('click', handleCanvasClick);

    let frameId = 0;
    let disposed = false;
    let renderBusy = false;
    let renderDirty = false;
    let lastTime = performance.now();
    let lastPoseEmit = 0;
    const startTime = lastTime;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function emitPose(now: number) {
      if (now - lastPoseEmit < 60) return;
      lastPoseEmit = now;
      _euler.setFromQuaternion(camera.quaternion, 'YXZ');
      onPoseUpdateRef.current({
        x: camera.position.x,
        y: camera.position.y,
        z: camera.position.z,
        yaw: _euler.y,
      });
    }

    function requestRender() {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame((now) => {
        if (disposed) return;
        renderDirty = false;
        const delta = Math.min((now - lastTime) / 1000, 0.05);
        lastTime = now;
        const elapsed = (now - startTime) / 1000;

        if (!isSoftwareGl) {
          dust.update(elapsed);
        }

        if (viewModeRef.current === 'fps' && town) {
          if (pointerLock.isLocked) {
            camera.getWorldDirection(_forward);
            _forward.y = 0;
            if (_forward.lengthSq() > 0.0001) _forward.normalize();
            _right.crossVectors(_forward, camera.up).normalize();

            const fwdInput =
              Number(Boolean(keys['KeyW'] || keys['ArrowUp'])) -
              Number(Boolean(keys['KeyS'] || keys['ArrowDown']));
            const sideInput =
              Number(Boolean(keys['KeyD'] || keys['ArrowRight'])) -
              Number(Boolean(keys['KeyA'] || keys['ArrowLeft']));

            _move.set(0, 0, 0);
            _move.addScaledVector(_forward, fwdInput);
            _move.addScaledVector(_right, sideInput);
            if (_move.lengthSq() > 0) _move.normalize();

            const speed = keys['ShiftLeft'] || keys['ShiftRight'] ? 9.2 : 5.8;
            const dx = _move.x * speed * delta;
            const dz = _move.z * speed * delta;

            const nextX = THREE.MathUtils.clamp(camera.position.x + dx, -54.8, 53.8);
            if (!hitsHorizontalWall(nextX, camera.position.z, footY, town.colliders)) {
              camera.position.x = nextX;
            }

            const nextZ = THREE.MathUtils.clamp(camera.position.z + dz, -51.8, 62.0);
            if (!hitsHorizontalWall(camera.position.x, nextZ, footY, town.colliders)) {
              camera.position.z = nextZ;
            }

            if (keys['Space'] && grounded) {
              velY = 6.3;
              grounded = false;
            }
          }

          velY -= 18.0 * delta;
          footY += velY * delta;
          const supportY = getFloorSupportY(
            camera.position.x,
            camera.position.z,
            footY,
            town.colliders,
            town.ramps,
          );
          if (footY <= supportY) {
            footY = supportY;
            velY = 0;
            grounded = true;
          } else {
            grounded = false;
          }
          camera.position.y = footY + PLAYER_EYE_HEIGHT;
        } else {
          if (transitioning) {
            _dampPos.copy(camera.position);
            _dampTarget.copy(orbit.target);
            camera.position.x = THREE.MathUtils.damp(_dampPos.x, targetCamPos.x, 7, delta);
            camera.position.y = THREE.MathUtils.damp(_dampPos.y, targetCamPos.y, 7, delta);
            camera.position.z = THREE.MathUtils.damp(_dampPos.z, targetCamPos.z, 7, delta);
            orbit.target.x = THREE.MathUtils.damp(_dampTarget.x, targetOrbitFocus.x, 7, delta);
            orbit.target.y = THREE.MathUtils.damp(_dampTarget.y, targetOrbitFocus.y, 7, delta);
            orbit.target.z = THREE.MathUtils.damp(_dampTarget.z, targetOrbitFocus.z, 7, delta);
            if (
              camera.position.distanceToSquared(targetCamPos) < 0.01 &&
              orbit.target.distanceToSquared(targetOrbitFocus) < 0.01
            ) {
              camera.position.copy(targetCamPos);
              orbit.target.copy(targetOrbitFocus);
              transitioning = false;
            }
          }
          orbit.update();
          if (camera.position.y < 0.55) {
            camera.position.y = 0.55;
          }
        }

        emitPose(now);
        if (bloomComposer && finalComposer && mixPass) {
          // Pass 1: render selective bloom strictly from LANTERN_BLOOM_LAYER bulbs
          scene.background = null;
          scene.fog = null;
          skyDome.mesh.visible = false;
          dust.points.visible = false;
          scene.traverse((obj) => {
            if ((obj as THREE.Mesh).isMesh && !bloomLayer.test(obj.layers)) {
              savedMaterials.set(obj.uuid, (obj as THREE.Mesh).material);
              (obj as THREE.Mesh).material = darkMaterial;
            }
          });
          bloomComposer.render();

          // Restore scene state before full composite render
          scene.traverse((obj) => {
            const orig = savedMaterials.get(obj.uuid);
            if (orig) {
              (obj as THREE.Mesh).material = orig;
              savedMaterials.delete(obj.uuid);
            }
          });
          skyDome.mesh.visible = true;
          dust.points.visible = true;
          scene.background = horizonFogColor;
          scene.fog = sceneFog;

          mixPass.uniforms.bloomTexture.value = bloomComposer.readBuffer.texture;
          finalComposer.render();
        } else {
          renderer.render(scene, camera);
        }

        const keepRunning = !isSoftwareGl || viewModeRef.current === 'fps' || transitioning;
        const done = () => {
          renderBusy = false;
          if (!disposed && (renderDirty || keepRunning)) {
            requestRender();
          }
        };
        if (isSoftwareGl) {
          afterDraw(done);
        } else {
          done();
        }
      });
    }

    const handleOrbitChange = () => {
      if (viewModeRef.current === 'orbit') {
        requestRender();
      }
    };
    orbit.addEventListener('change', handleOrbitChange);

    const handleResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
      if (bloomComposer) {
        bloomComposer.setSize(w, h);
      }
      if (finalComposer) {
        finalComposer.setSize(w, h);
      }
      if (bloomPass) {
        bloomPass.resolution.set(Math.max(1, Math.floor(w / 2)), Math.max(1, Math.floor(h / 2)));
      }
      requestRender();
    };
    window.addEventListener('resize', handleResize);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const handleContextRestored = () => {
      setContextLost(false);
      requestRender();
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    const applyWireframeToTown = (enabled: boolean) => {
      if (!town) return;
      town.root.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const mat = (child as THREE.Mesh).material;
          if (!Array.isArray(mat) && 'wireframe' in mat) {
            (mat as THREE.MeshStandardMaterial).wireframe = enabled;
          }
        }
      });
      requestRender();
    };

    const applyShadowsToScene = (enabled: boolean) => {
      renderer.shadowMap.enabled = enabled;
      renderer.shadowMap.needsUpdate = true;
      sunLight.castShadow = enabled;
      scene.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const mat = (child as THREE.Mesh).material;
          if (Array.isArray(mat)) {
            for (const m of mat) m.needsUpdate = true;
          } else if (mat) {
            mat.needsUpdate = true;
          }
        }
      });
      requestRender();
    };

    apiRef.current = {
      setMode: (mode: ViewMode) => {
        if (mode === 'fps') {
          transitioning = false;
          orbit.enabled = false;
          const zone = MAP_ZONES.find((z) => z.id === activeZoneRef.current) ?? MAP_ZONES[0];
          const [fx, fy, fz] = zone.fpsPos;
          footY = fy - PLAYER_EYE_HEIGHT;
          velY = 0;
          grounded = true;
          camera.position.set(fx, fy, fz);
          camera.rotation.set(0, zone.fpsYaw, 0, 'YXZ');
          requestRender();
        } else {
          if (pointerLock.isLocked) pointerLock.unlock();
          orbit.enabled = true;
          const zone = MAP_ZONES.find((z) => z.id === activeZoneRef.current) ?? MAP_ZONES[0];
          targetCamPos.set(...zone.orbitPos);
          targetOrbitFocus.set(...zone.orbitTarget);
          transitioning = true;
          requestRender();
        }
      },
      jumpToZone: (zoneId: ZoneId) => {
        const zone = MAP_ZONES.find((z) => z.id === zoneId) ?? MAP_ZONES[0];
        if (viewModeRef.current === 'fps') {
          const [fx, fy, fz] = zone.fpsPos;
          footY = fy - PLAYER_EYE_HEIGHT;
          velY = 0;
          grounded = true;
          camera.position.set(fx, fy, fz);
          camera.rotation.set(0, zone.fpsYaw, 0, 'YXZ');
          requestRender();
        } else {
          targetCamPos.set(...zone.orbitPos);
          targetOrbitFocus.set(...zone.orbitTarget);
          transitioning = true;
          requestRender();
        }
      },
      applyWireframe: applyWireframeToTown,
      applyShadows: applyShadowsToScene,
      exportGlb: async () => {
        if (!town) {
          onExportCompleteRef.current('error');
          return;
        }
        try {
          const exporter = new GLTFExporter();
          const buffer = await exporter.parseAsync(town.root, { binary: true });
          const blob =
            buffer instanceof ArrayBuffer
              ? new Blob([buffer], { type: 'model/gltf-binary' })
              : new Blob([JSON.stringify(buffer)], { type: 'application/json' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = 'ait_benhaddou_cs_map.glb';
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
          onExportCompleteRef.current('success');
        } catch (err) {
          console.error('GLB export failed:', err);
          onExportCompleteRef.current('error');
        }
      },
      lockPointer: () => {
        if (viewModeRef.current === 'fps') {
          pointerLock.lock();
        }
      },
    };

    void (async () => {
      const built = await buildMoroccanDesertTown(
        renderer.capabilities.getMaxAnisotropy(),
        true,
      );
      if (disposed) {
        built.dispose();
        return;
      }
      town = built;
      scene.add(town.root);
      onStatsReadyRef.current(town.stats);

      for (const [lx, ly, lz] of town.lanternLights) {
        const pl = new THREE.PointLight(0xff9430, 11.5, 13.5, 1.9);
        pl.position.set(lx, ly, lz);
        scene.add(pl);
        lanternPointLights.push(pl);
      }

      if (wireframeRef.current) {
        applyWireframeToTown(true);
      }

      if (!isSoftwareGl) {
        renderer.compile(scene, camera);
      }
      requestRender();
    })();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('resize', handleResize);
      pointerLock.removeEventListener('lock', handleLock);
      pointerLock.removeEventListener('unlock', handleUnlock);
      pointerLock.dispose();
      orbit.removeEventListener('start', handleOrbitStart);
      orbit.removeEventListener('change', handleOrbitChange);
      orbit.dispose();
      renderer.domElement.removeEventListener('click', handleCanvasClick);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);
      bloomComposer?.dispose();
      finalComposer?.dispose();
      mixPass?.material.dispose();
      darkMaterial.dispose();
      skyDome.dispose();
      dust.dispose();
      for (const pl of lanternPointLights) pl.dispose();
      envTarget.dispose();
      town?.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      apiRef.current = null;
    };
  }, []);

  return (
    <div className="relative h-full w-full">
      <div ref={mountRef} className="h-full w-full" />

      {(status === 'error' || contextLost) && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-4 bg-[#181715] p-6 text-center">
          <img
            src="/src/assets/images/landmark_ounila_bridge_1796964463901.jpg"
            alt="Ait Benhaddou desert ksar architectural preview"
            referrerPolicy="no-referrer"
            className="max-h-72 rounded-lg border border-white/10 object-cover"
          />
          <p className="text-sm text-[#f5f2ec]">
            {contextLost
              ? 'WebGL context was lost. Restoring desert viewport…'
              : 'WebGL is unavailable in this browser.'}
          </p>
        </div>
      )}
    </div>
  );
}

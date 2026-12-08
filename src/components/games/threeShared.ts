import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

// Shared scratchpad vectors/quaternions for zero-GC game loops
export const _v1 = new THREE.Vector3();
export const _v2 = new THREE.Vector3();
export const _v3 = new THREE.Vector3();
export const _q1 = new THREE.Quaternion();

export function detectSoftwareWebGL(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    const renderer = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)) : '';
    const vendor = dbg ? String(gl.getParameter(dbg.UNMASKED_VENDOR_WEBGL)) : '';
    const info = `${vendor} ${renderer}`;
    const isSoft = /swiftshader|llvmpipe|softpipe|mesa|microsoft basic render driver/i.test(info);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return isSoft;
  } catch {
    return false;
  }
}

export interface StudioContext {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  envTarget: THREE.WebGLRenderTarget;
  isSoftwareGl: boolean;
  maxAnisotropy: number;
  resize: (camera: THREE.PerspectiveCamera) => void;
  dispose: () => void;
}

export function createStudioContext(
  container: HTMLElement,
  opts: {
    bgHex: number;
    fogDensity?: number;
    exposure?: number;
    onContextLost?: () => void;
    onContextRestored?: () => void;
  }
): StudioContext {
  const isSoftwareGl = detectSoftwareWebGL();
  const width = Math.max(container.clientWidth || 640, 320);
  const height = Math.max(container.clientHeight || 420, 260);

  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = opts.exposure ?? 1.06;
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.style.touchAction = 'none';

  container.innerHTML = '';
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(opts.bgHex);
  if (opts.fogDensity && opts.fogDensity > 0) {
    scene.fog = new THREE.FogExp2(opts.bgHex, opts.fogDensity);
  }

  const pmrem = new THREE.PMREMGenerator(renderer);
  const roomEnv = new RoomEnvironment();
  const envTarget = pmrem.fromScene(roomEnv, 0.04);
  scene.environment = envTarget.texture;
  scene.environmentIntensity = 0.72;
  roomEnv.dispose();
  pmrem.dispose();

  const hemi = new THREE.HemisphereLight(0x9bd7ff, 0x0b1530, 0.72);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xfff4e0, 1.85);
  keyLight.position.set(14, 24, 14);
  if (!isSoftwareGl) {
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 75;
    keyLight.shadow.camera.left = -22;
    keyLight.shadow.camera.right = 22;
    keyLight.shadow.camera.top = 22;
    keyLight.shadow.camera.bottom = -22;
    keyLight.shadow.bias = -0.0005;
  }
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x8b5cf6, 0.85);
  rimLight.position.set(-16, 12, -18);
  scene.add(rimLight);

  const handleLost = (e: Event) => {
    e.preventDefault();
    opts.onContextLost?.();
  };
  const handleRestored = () => {
    opts.onContextRestored?.();
  };
  renderer.domElement.addEventListener('webglcontextlost', handleLost);
  renderer.domElement.addEventListener('webglcontextrestored', handleRestored);

  const maxAnisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy() || 1);

  const resize = (camera: THREE.PerspectiveCamera) => {
    const w = Math.max(container.clientWidth || 640, 320);
    const h = Math.max(container.clientHeight || 420, 260);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  };

  const dispose = () => {
    renderer.domElement.removeEventListener('webglcontextlost', handleLost);
    renderer.domElement.removeEventListener('webglcontextrestored', handleRestored);
    disposeObject3D(scene);
    envTarget.dispose();
    renderer.dispose();
    if (renderer.domElement.parentElement === container) {
      container.removeChild(renderer.domElement);
    }
  };

  return {
    renderer,
    scene,
    envTarget,
    isSoftwareGl,
    maxAnisotropy,
    resize,
    dispose,
  };
}

export function startAdaptiveLoop(
  isSoftwareGl: boolean,
  tick: (dt: number, elapsed: number) => void
): () => void {
  let stopped = false;
  let rafId = 0;
  let timerId = 0;
  let lastTime = performance.now();
  const startTime = lastTime;

  const frame = (now: number) => {
    if (stopped) return;
    const dt = Math.min(Math.max((now - lastTime) / 1000, 0.001), 0.05);
    lastTime = now;
    const elapsed = (now - startTime) / 1000;
    tick(dt, elapsed);

    if (stopped) return;
    if (isSoftwareGl) {
      timerId = window.setTimeout(() => {
        if (!stopped) rafId = window.requestAnimationFrame(frame);
      }, 0);
    } else {
      rafId = window.requestAnimationFrame(frame);
    }
  };

  rafId = window.requestAnimationFrame(frame);

  return () => {
    stopped = true;
    if (rafId) window.cancelAnimationFrame(rafId);
    if (timerId) window.clearTimeout(timerId);
  };
}

export function disposeObject3D(root: THREE.Object3D): void {
  const seenGeos = new Set<THREE.BufferGeometry>();
  const seenMats = new Set<THREE.Material>();
  const seenTex = new Set<THREE.Texture>();

  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry && !seenGeos.has(mesh.geometry)) {
      seenGeos.add(mesh.geometry);
      mesh.geometry.dispose();
    }
    const mat = mesh.material;
    if (mat) {
      const list = Array.isArray(mat) ? mat : [mat];
      for (const m of list) {
        if (seenMats.has(m)) continue;
        seenMats.add(m);
        for (const val of Object.values(m)) {
          if (val && typeof val === 'object' && 'isTexture' in val && (val as THREE.Texture).isTexture) {
            const tex = val as THREE.Texture;
            if (!seenTex.has(tex)) {
              seenTex.add(tex);
              tex.dispose();
            }
          }
        }
        m.dispose();
      }
    }
  });
}

/* ================= PROCEDURAL CANVAS TEXTURES & HOLOGRAMS ================= */

export function createCircuitFloorTexture(
  accentColor = '#22d3ee',
  baseColor = '#07122a',
  repeat = 6,
  anisotropy = 4
): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, size, size);

  ctx.fillStyle = 'rgba(255,255,255,0.025)';
  for (let i = 0; i < 900; i++) {
    ctx.fillRect((i * 73) % size, (i * 137) % size, 2, 2);
  }

  ctx.strokeStyle = 'rgba(56, 189, 248, 0.14)';
  ctx.lineWidth = 2;
  const step = 64;
  for (let i = 0; i <= size; i += step) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, size);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(size, i);
    ctx.stroke();
  }

  ctx.strokeStyle = accentColor;
  ctx.globalAlpha = 0.28;
  ctx.lineWidth = 3;
  const traces = [
    [64, 64, 192, 64, 256, 128, 384, 128],
    [128, 384, 192, 320, 320, 320, 384, 256],
    [320, 64, 320, 192, 448, 192],
  ];
  for (const t of traces) {
    ctx.beginPath();
    ctx.moveTo(t[0], t[1]);
    for (let j = 2; j < t.length; j += 2) {
      ctx.lineTo(t[j], t[j + 1]);
    }
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(t[0], t[1], 5, 0, Math.PI * 2);
    ctx.fillStyle = accentColor;
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  tex.anisotropy = anisotropy;
  return tex;
}

export function createHighwayTexture(
  laneColor = '#06b6d4',
  repeatY = 8,
  anisotropy = 4
): THREE.CanvasTexture {
  const w = 512;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#070d22';
  ctx.fillRect(0, 0, w, h);

  for (let i = 0; i < 1400; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.22)';
    ctx.fillRect((i * 89) % w, (i * 193) % h, 2, 2);
  }

  ctx.fillStyle = laneColor;
  ctx.fillRect(10, 0, 12, h);
  ctx.fillRect(w - 22, 0, 12, h);

  ctx.fillStyle = 'rgba(139, 92, 246, 0.72)';
  for (let y = 16; y < h; y += 64) {
    ctx.fillRect(Math.floor(w / 3) - 4, y, 8, 36);
    ctx.fillRect(Math.floor((w * 2) / 3) - 4, y, 8, 36);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, repeatY);
  tex.anisotropy = anisotropy;
  return tex;
}

/**
 * Generates crisp, readable 3D hologram textures for in-world SMS cards,
 * website mockups, social profile faces, or UPI receipts.
 */
export function createHoloCardTexture(opts: {
  header: string;
  title: string;
  lines: string[];
  accentHex?: string;
  bgHex?: string;
  badge?: string;
}): THREE.CanvasTexture {
  const w = 512;
  const h = 340;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const accent = opts.accentHex ?? '#22d3ee';
  const bg = opts.bgHex ?? '#0a1430';

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Outer frame
  ctx.strokeStyle = accent;
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, w - 16, h - 16);

  // Header bar
  ctx.fillStyle = 'rgba(34, 211, 238, 0.14)';
  ctx.fillRect(14, 14, w - 28, 54);

  ctx.fillStyle = accent;
  ctx.font = 'bold 21px sans-serif';
  ctx.fillText(opts.header.slice(0, 34), 26, 48);

  if (opts.badge) {
    ctx.fillStyle = '#a855f7';
    ctx.fillRect(w - 155, 22, 130, 34);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 17px sans-serif';
    ctx.fillText(opts.badge.slice(0, 12), w - 142, 45);
  }

  // Title
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText(opts.title.slice(0, 36), 26, 110);

  // Body lines (word-wrapped simply)
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '20px sans-serif';
  let y = 152;
  for (const raw of opts.lines) {
    const words = raw.split(' ');
    let line = '';
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > w - 56) {
        ctx.fillText(line, 26, y);
        y += 30;
        line = word;
      } else {
        line = test;
      }
    }
    if (line) {
      ctx.fillText(line, 26, y);
      y += 32;
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates a realistic deterministic QR matrix CanvasTexture for 3D QR Stands.
 */
export function createQrMatrixTexture(seedText: string, borderHex = '#22d3ee'): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = borderHex;
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, size - 10, size - 10);

  const grid = 15;
  const pad = 28;
  const cell = (size - pad * 2) / grid;

  let hash = 2166136261;
  for (let i = 0; i < seedText.length; i++) {
    hash ^= seedText.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  const drawFinder = (gx: number, gy: number) => {
    ctx.fillStyle = '#090f24';
    ctx.fillRect(pad + gx * cell, pad + gy * cell, cell * 4, cell * 4);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(pad + (gx + 0.7) * cell, pad + (gy + 0.7) * cell, cell * 2.6, cell * 2.6);
    ctx.fillStyle = '#090f24';
    ctx.fillRect(pad + (gx + 1.3) * cell, pad + (gy + 1.3) * cell, cell * 1.4, cell * 1.4);
  };

  drawFinder(0, 0);
  drawFinder(grid - 4, 0);
  drawFinder(0, grid - 4);

  ctx.fillStyle = '#090f24';
  for (let y = 0; y < grid; y++) {
    for (let x = 0; x < grid; x++) {
      const inTL = x < 5 && y < 5;
      const inTR = x >= grid - 5 && y < 5;
      const inBL = x < 5 && y >= grid - 5;
      if (inTL || inTR || inBL) continue;
      hash ^= (x * 31 + y * 17) & 0xff;
      hash = Math.imul(hash, 16777619);
      if ((hash >>> 0) % 2 === 0) {
        ctx.fillRect(pad + x * cell + 0.5, pad + y * cell + 0.5, cell - 1, cell - 1);
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createContactShadowMesh(radius = 0.65): THREE.Mesh {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 4, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(2, 6, 23, 0.68)');
  grad.addColorStop(0.6, 'rgba(2, 6, 23, 0.25)');
  grad.addColorStop(1, 'rgba(2, 6, 23, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(radius * 2, radius * 2), mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.02;
  return mesh;
}

/* ================= COMPOSITE 3D ACTOR BUILDERS ================= */

export interface OperativeRig {
  group: THREE.Group;
  bodyGroup: THREE.Group;
  leftArm: THREE.Mesh;
  rightArm: THREE.Mesh;
  leftLeg: THREE.Mesh;
  rightLeg: THREE.Mesh;
  visor: THREE.Mesh;
  shieldRing: THREE.Mesh;
}

export function buildCyberOperative(accentHex = 0x22d3ee): OperativeRig {
  const group = new THREE.Group();
  const bodyGroup = new THREE.Group();
  group.add(bodyGroup);

  const armorMat = new THREE.MeshStandardMaterial({
    color: 0x162447,
    roughness: 0.42,
    metalness: 0.65,
  });
  const darkJointMat = new THREE.MeshStandardMaterial({
    color: 0x0b1120,
    roughness: 0.78,
    metalness: 0.2,
  });
  const visorMat = new THREE.MeshStandardMaterial({
    color: accentHex,
    emissive: accentHex,
    emissiveIntensity: 1.5,
    roughness: 0.15,
    metalness: 0.85,
  });

  group.add(createContactShadowMesh(0.7));

  const legGeo = new THREE.BoxGeometry(0.24, 0.7, 0.26);
  legGeo.translate(0, -0.35, 0);
  const leftLeg = new THREE.Mesh(legGeo, darkJointMat);
  leftLeg.position.set(-0.2, 0.72, 0);
  leftLeg.castShadow = true;
  bodyGroup.add(leftLeg);

  const rightLeg = new THREE.Mesh(legGeo, darkJointMat);
  rightLeg.position.set(0.2, 0.72, 0);
  rightLeg.castShadow = true;
  bodyGroup.add(rightLeg);

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.76, 0.42), armorMat);
  torso.position.set(0, 1.12, 0);
  torso.castShadow = true;
  bodyGroup.add(torso);

  const chestCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), visorMat);
  chestCore.position.set(0, 1.18, 0.22);
  bodyGroup.add(chestCore);

  const pack = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.52, 0.22), darkJointMat);
  pack.position.set(0, 1.15, -0.28);
  bodyGroup.add(pack);

  const armGeo = new THREE.BoxGeometry(0.2, 0.62, 0.22);
  armGeo.translate(0, -0.26, 0);
  const leftArm = new THREE.Mesh(armGeo, armorMat);
  leftArm.position.set(-0.46, 1.38, 0);
  leftArm.castShadow = true;
  bodyGroup.add(leftArm);

  const rightArm = new THREE.Mesh(armGeo, armorMat);
  rightArm.position.set(0.46, 1.38, 0);
  rightArm.castShadow = true;
  bodyGroup.add(rightArm);

  const helmet = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.44, 0.46), armorMat);
  helmet.position.set(0, 1.74, 0);
  helmet.castShadow = true;
  bodyGroup.add(helmet);

  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.16, 0.12), visorMat);
  visor.position.set(0, 1.75, 0.22);
  bodyGroup.add(visor);

  const shieldRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.85, 0.045, 10, 32),
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x38bdf8,
      emissiveIntensity: 1.4,
      transparent: true,
      opacity: 0.78,
    })
  );
  shieldRing.rotation.x = Math.PI / 2;
  shieldRing.position.y = 1.05;
  shieldRing.visible = false;
  group.add(shieldRing);

  return { group, bodyGroup, leftArm, rightArm, leftLeg, rightLeg, visor, shieldRing };
}

export interface ScannerDroneRig {
  group: THREE.Group;
  rotorL: THREE.Mesh;
  rotorR: THREE.Mesh;
  lens: THREE.Mesh;
}

export function buildScannerDrone(accentHex = 0x22d3ee): ScannerDroneRig {
  const group = new THREE.Group();
  group.add(createContactShadowMesh(0.75));

  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0x162447,
    roughness: 0.35,
    metalness: 0.75,
  });
  const glowMat = new THREE.MeshStandardMaterial({
    color: accentHex,
    emissive: accentHex,
    emissiveIntensity: 1.6,
    roughness: 0.2,
  });

  const hull = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.38, 1.05), bodyMat);
  hull.position.y = 1.35;
  hull.castShadow = true;
  group.add(hull);

  const podL = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.2, 12), bodyMat);
  podL.position.set(-0.7, 1.45, 0);
  group.add(podL);
  const podR = podL.clone();
  podR.position.x = 0.7;
  group.add(podR);

  const rotorGeo = new THREE.TorusGeometry(0.36, 0.035, 8, 20);
  const rotorL = new THREE.Mesh(rotorGeo, glowMat);
  rotorL.rotation.x = Math.PI / 2;
  rotorL.position.set(-0.7, 1.56, 0);
  group.add(rotorL);

  const rotorR = rotorL.clone();
  rotorR.position.x = 0.7;
  group.add(rotorR);

  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.22, 16), glowMat);
  lens.rotation.x = Math.PI / 2;
  lens.position.set(0, 1.32, -0.58);
  group.add(lens);

  return { group, rotorL, rotorR, lens };
}

export interface ParticleBurst {
  points: THREE.Points;
  velocities: Float32Array;
  life: number;
  maxLife: number;
}

export function spawnBurst(
  scene: THREE.Scene,
  origin: THREE.Vector3,
  colorHex: number,
  count = 24
): ParticleBurst {
  const positions = new Float32Array(count * 3);
  const velocities = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    positions[i * 3] = origin.x;
    positions[i * 3 + 1] = origin.y;
    positions[i * 3 + 2] = origin.z;
    const angle = Math.random() * Math.PI * 2;
    const speed = 2.5 + Math.random() * 5.5;
    velocities[i * 3] = Math.cos(angle) * speed;
    velocities[i * 3 + 1] = 1.5 + Math.random() * 4.5;
    velocities[i * 3 + 2] = Math.sin(angle) * speed;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const mat = new THREE.PointsMaterial({
    color: colorHex,
    size: 0.24,
    transparent: true,
    opacity: 1,
  });
  const points = new THREE.Points(geo, mat);
  scene.add(points);
  return { points, velocities, life: 0.65, maxLife: 0.65 };
}

export function updateBursts(scene: THREE.Scene, bursts: ParticleBurst[], dt: number): void {
  for (let i = bursts.length - 1; i >= 0; i--) {
    const b = bursts[i];
    b.life -= dt;
    if (b.life <= 0) {
      scene.remove(b.points);
      b.points.geometry.dispose();
      (b.points.material as THREE.Material).dispose();
      bursts.splice(i, 1);
      continue;
    }
    const pos = b.points.geometry.attributes.position as THREE.BufferAttribute;
    for (let j = 0; j < pos.count; j++) {
      pos.setXYZ(
        j,
        pos.getX(j) + b.velocities[j * 3] * dt,
        pos.getY(j) + b.velocities[j * 3 + 1] * dt,
        pos.getZ(j) + b.velocities[j * 3 + 2] * dt
      );
      b.velocities[j * 3 + 1] -= 9.8 * dt;
    }
    pos.needsUpdate = true;
    (b.points.material as THREE.PointsMaterial).opacity = b.life / b.maxLife;
  }
}

export type DifficultyLevel = 'low' | 'medium' | 'high';

export const DIFFICULTY_ORDER: DifficultyLevel[] = ['low', 'medium', 'high'];

export const DIFFICULTY_LABELS: Record<
  DifficultyLevel,
  { en: string; kn: string; hi: string; accent: string; badge: string }
> = {
  low: {
    en: 'Low',
    kn: 'ಸುಲಭ',
    hi: 'लो (आसान)',
    accent: 'from-emerald-500 to-cyan-500',
    badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40',
  },
  medium: {
    en: 'Medium',
    kn: 'ಮಧ್ಯಮ',
    hi: 'मीडियम',
    accent: 'from-amber-500 to-orange-500',
    badge: 'bg-amber-500/20 text-amber-300 border-amber-400/40',
  },
  high: {
    en: 'High',
    kn: 'ಕಠಿಣ',
    hi: 'हाई (चुनौती)',
    accent: 'from-rose-500 to-violet-600',
    badge: 'bg-rose-500/20 text-rose-300 border-rose-400/40',
  },
};

export function buildVictoryTrophy(colorHex = 0xfbbf24): THREE.Group {
  const group = new THREE.Group();
  const goldMat = new THREE.MeshStandardMaterial({
    color: colorHex,
    emissive: colorHex,
    emissiveIntensity: 0.75,
    metalness: 0.85,
    roughness: 0.2,
  });
  const cyanMat = new THREE.MeshStandardMaterial({
    color: 0x22d3ee,
    emissive: 0x22d3ee,
    emissiveIntensity: 1.2,
    metalness: 0.4,
    roughness: 0.25,
  });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.15, 0.45, 24), goldMat);
  base.position.y = 0.25;
  group.add(base);

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.35, 1.0, 16), goldMat);
  stem.position.y = 0.95;
  group.add(stem);

  const cup = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 0.55, 1.35, 24, 1, false), goldMat);
  cup.position.y = 2.05;
  group.add(cup);

  const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), cyanMat);
  gem.position.y = 3.15;
  group.add(gem);

  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.06, 12, 36), cyanMat);
  ring.rotation.x = Math.PI / 2.4;
  ring.position.y = 2.05;
  group.add(ring);

  return group;
}

const FIREWORK_PALETTE = [0x22d3ee, 0xfbbf24, 0x34d399, 0xa855f7, 0xf43f5e, 0x38bdf8];

export function spawnFireworkBurst(
  scene: THREE.Scene,
  bursts: ParticleBurst[],
  center = new THREE.Vector3(0, 3, 0)
): void {
  const color = FIREWORK_PALETTE[Math.floor(Math.random() * FIREWORK_PALETTE.length)];
  const origin = _v1.set(
    center.x + (Math.random() - 0.5) * 9,
    center.y + Math.random() * 4,
    center.z + (Math.random() - 0.5) * 6
  );
  bursts.push(spawnBurst(scene, origin, color, 34));
}


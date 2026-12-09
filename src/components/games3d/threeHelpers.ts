import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export interface RendererBundle {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  isSoftwareGl: boolean;
  maxAnisotropy: number;
  cleanup: () => void;
}

export function detectSoftwareGl(): boolean {
  if (typeof document === 'undefined') return true;
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function createCyberRenderer(
  mountEl: HTMLElement,
  options: {
    bgColor?: number;
    fogColor?: number;
    fogDensity?: number;
    fov?: number;
    far?: number;
  } = {}
): RendererBundle {
  const isSoftwareGl = detectSoftwareGl();
  const width = Math.max(320, mountEl.clientWidth || window.innerWidth);
  const height = Math.max(240, mountEl.clientHeight || window.innerHeight);

  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    powerPreference: 'high-performance',
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height);
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  mountEl.innerHTML = '';
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  mountEl.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const bg = options.bgColor ?? 0x05091a;
  scene.background = new THREE.Color(bg);
  scene.fog = new THREE.FogExp2(options.fogColor ?? bg, options.fogDensity ?? 0.011);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(
    options.fov ?? 60,
    width / height,
    0.1,
    options.far ?? 320
  );
  camera.position.set(0, 7, 14);

  const maxAnisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy() || 1);

  const handleResize = () => {
    const w = Math.max(320, mountEl.clientWidth || window.innerWidth);
    const h = Math.max(240, mountEl.clientHeight || window.innerHeight);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  };
  window.addEventListener('resize', handleResize);

  const onContextLost = (e: Event) => {
    e.preventDefault();
  };
  renderer.domElement.addEventListener('webglcontextlost', onContextLost);

  const cleanup = () => {
    window.removeEventListener('resize', handleResize);
    renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
    disposeSceneResources(scene);
    envTex.dispose();
    renderer.dispose();
    if (renderer.domElement.parentNode === mountEl) {
      mountEl.removeChild(renderer.domElement);
    }
  };

  return { renderer, scene, camera, isSoftwareGl, maxAnisotropy, cleanup };
}

export function setupCyberLighting(
  scene: THREE.Scene,
  options: {
    keyColor?: number;
    keyIntensity?: number;
    skyColor?: number;
    groundColor?: number;
    rimColor?: number;
    shadowBounds?: number;
  } = {}
): THREE.DirectionalLight {
  const hemi = new THREE.HemisphereLight(
    options.skyColor ?? 0x38bdf8,
    options.groundColor ?? 0x1e1b4b,
    0.85
  );
  hemi.position.set(0, 40, 0);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(
    options.keyColor ?? 0xe0f2fe,
    options.keyIntensity ?? 1.55
  );
  keyLight.position.set(22, 34, 24);
  keyLight.castShadow = true;
  const d = options.shadowBounds ?? 32;
  keyLight.shadow.mapSize.width = 1024;
  keyLight.shadow.mapSize.height = 1024;
  keyLight.shadow.camera.left = -d;
  keyLight.shadow.camera.right = d;
  keyLight.shadow.camera.top = d;
  keyLight.shadow.camera.bottom = -d;
  keyLight.shadow.camera.near = 1;
  keyLight.shadow.camera.far = 95;
  keyLight.shadow.bias = -0.0005;
  keyLight.shadow.normalBias = 0.02;
  scene.add(keyLight);
  scene.add(keyLight.target);

  const rimLight = new THREE.DirectionalLight(options.rimColor ?? 0xa855f7, 0.95);
  rimLight.position.set(-24, 16, -24);
  scene.add(rimLight);

  return keyLight;
}

export function createLoopScheduler(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  camera: THREE.PerspectiveCamera,
  isSoftwareGl: boolean,
  step: (dt: number, elapsed: number) => void
): () => void {
  let active = true;
  let frameId = 0;
  let lastTime = performance.now();
  let elapsed = 0;

  if (!isSoftwareGl) {
    try {
      renderer.compile(scene, camera);
    } catch {
      // Safe fallback
    }
  }

  const afterDraw = (cb: () => void) => {
    const gl = renderer.getContext() as WebGL2RenderingContext;
    if (!gl || typeof gl.fenceSync !== 'function') {
      frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (!active) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        frameId = window.setTimeout(cb, 80);
      }
    };
    frameId = window.setTimeout(poll, 5);
  };

  const tick = () => {
    if (!active) return;
    const now = performance.now();
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;
    elapsed += dt;

    step(dt, elapsed);
    renderer.render(scene, camera);

    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }
  };

  if (isSoftwareGl) {
    frameId = window.setTimeout(tick, 16);
  } else {
    frameId = requestAnimationFrame(tick);
  }

  return () => {
    active = false;
    cancelAnimationFrame(frameId);
    window.clearTimeout(frameId);
  };
}

export function createGridFloorTexture(
  bgHex: string,
  lineHex: string,
  secondaryHex: string,
  maxAnisotropy = 4,
  repeat = 24
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = secondaryHex;
  ctx.lineWidth = 2;
  for (let i = 0; i <= 512; i += 64) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }

  ctx.strokeStyle = lineHex;
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 508, 508);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createBuildingFacadeTexture(
  baseHex: string,
  windowHex: string,
  accentHex: string,
  maxAnisotropy = 4
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 512);

  for (let y = 20; y < 490; y += 26) {
    for (let x = 18; x < 234; x += 28) {
      const lit = ((x * 13 + y * 7) % 10) > 2;
      ctx.fillStyle = lit ? windowHex : '#0a1026';
      ctx.fillRect(x, y, 16, 14);
    }
  }

  ctx.fillStyle = accentHex;
  ctx.fillRect(0, 0, 256, 10);
  ctx.fillRect(0, 250, 256, 6);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export interface ArticulatedHeroParts {
  root: THREE.Group;
  body: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  shieldMesh: THREE.Mesh;
  scannerCone?: THREE.Mesh;
}

/**
 * Composite 10-part procedural 3D hero character grounded at bottom-center (y = 0)
 */
export function buildCyberHeroModel(options: {
  suitColor?: number;
  accentColor?: number;
  style?: 'operative' | 'knight' | 'ranger' | 'detective';
}): ArticulatedHeroParts {
  const suit = options.suitColor ?? 0x0f172a;
  const accent = options.accentColor ?? 0x22d3ee;
  const style = options.style ?? 'operative';

  const root = new THREE.Group();

  const suitMat = new THREE.MeshStandardMaterial({
    color: suit,
    roughness: 0.45,
    metalness: 0.55,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: accent,
    emissive: accent,
    emissiveIntensity: 0.75,
    roughness: 0.2,
    metalness: 0.75,
  });
  const armorMat = new THREE.MeshStandardMaterial({
    color: style === 'detective' ? 0x312e81 : 0x1e293b,
    roughness: 0.35,
    metalness: 0.7,
  });

  // Ground contact shadow disc
  const shadowDisc = new THREE.Mesh(
    new THREE.CircleGeometry(0.65, 20),
    new THREE.MeshBasicMaterial({
      color: 0x020617,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
    })
  );
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = 0.02;
  root.add(shadowDisc);

  // Legs (hinged at hip y = 0.9)
  const makeLeg = (xOffset: number) => {
    const legGroup = new THREE.Group();
    legGroup.position.set(xOffset, 0.9, 0);
    const thigh = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.75, 0.28), suitMat);
    thigh.position.y = -0.38;
    thigh.castShadow = true;
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.2, 0.38), armorMat);
    boot.position.set(0, -0.8, 0.05);
    boot.castShadow = true;
    const soleGlow = new THREE.Mesh(new THREE.BoxGeometry(0.29, 0.05, 0.4), trimMat);
    soleGlow.position.set(0, -0.88, 0.05);
    legGroup.add(thigh, boot, soleGlow);
    return legGroup;
  };
  const leftLeg = makeLeg(-0.2);
  const rightLeg = makeLeg(0.2);
  root.add(leftLeg, rightLeg);

  // Upper body group
  const body = new THREE.Group();
  body.position.y = 0.95;
  root.add(body);

  // Torso + chest core
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.85, 0.44), armorMat);
  torso.position.y = 0.42;
  torso.castShadow = true;
  body.add(torso);

  const coreBadge = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), trimMat);
  coreBadge.position.set(0, 0.5, 0.24);
  body.add(coreBadge);

  // Backpack / Coat tail accent
  const pack = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, style === 'detective' ? 0.9 : 0.62, 0.22),
    suitMat
  );
  pack.position.set(0, style === 'detective' ? 0.2 : 0.44, -0.3);
  pack.castShadow = true;
  body.add(pack);

  // Head + glowing visor
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.46, 0.46), armorMat);
  head.position.set(0, 1.12, 0);
  head.castShadow = true;
  body.add(head);

  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.16, 0.12), trimMat);
  visor.position.set(0, 1.14, 0.22);
  body.add(visor);

  if (style === 'detective') {
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.48, 0.06, 18), suitMat);
    brim.position.set(0, 1.36, 0.02);
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.3, 0.22, 16), suitMat);
    crown.position.set(0, 1.48, 0.02);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.305, 0.305, 0.05, 16), trimMat);
    band.position.set(0, 1.4, 0.02);
    body.add(brim, crown, band);
  }

  // Arms (hinged at shoulder y = 0.76)
  const makeArm = (xOffset: number, withWeapon: boolean) => {
    const armGroup = new THREE.Group();
    armGroup.position.set(xOffset, 0.76, 0);
    const sleeve = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.68, 0.24), suitMat);
    sleeve.position.y = -0.28;
    sleeve.castShadow = true;
    const cuff = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 0.26), trimMat);
    cuff.position.y = -0.52;
    armGroup.add(sleeve, cuff);

    if (withWeapon) {
      if (style === 'knight') {
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.14, 0.95), trimMat);
        blade.position.set(0, -0.52, 0.48);
        armGroup.add(blade);
      } else if (style === 'ranger' || style === 'detective') {
        const emitter = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.42, 10), trimMat);
        emitter.rotation.x = Math.PI / 2;
        emitter.position.set(0, -0.52, 0.25);
        armGroup.add(emitter);
      }
    }
    return armGroup;
  };
  const leftArm = makeArm(-0.52, false);
  const rightArm = makeArm(0.52, true);
  body.add(leftArm, rightArm);

  // Protective energy shield bubble (toggled on shield/block)
  const shieldMesh = new THREE.Mesh(
    new THREE.SphereGeometry(1.32, 20, 16),
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x06b6d4,
      emissiveIntensity: 0.9,
      transparent: true,
      opacity: 0.28,
      wireframe: true,
    })
  );
  shieldMesh.position.y = 1.2;
  shieldMesh.visible = false;
  root.add(shieldMesh);

  let scannerCone: THREE.Mesh | undefined;
  if (style === 'detective') {
    scannerCone = new THREE.Mesh(
      new THREE.ConeGeometry(2.2, 5.2, 18, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0x22d3ee,
        transparent: true,
        opacity: 0.18,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    scannerCone.rotation.x = -Math.PI / 2;
    scannerCone.position.set(0, 1.15, 2.8);
    scannerCone.visible = false;
    root.add(scannerCone);
  }

  return { root, body, leftArm, rightArm, leftLeg, rightLeg, shieldMesh, scannerCone };
}

export function animateHeroLimbs(
  parts: ArticulatedHeroParts,
  speedNorm: number,
  elapsed: number,
  isJumping: boolean
) {
  if (isJumping) {
    parts.leftArm.rotation.x = -0.6;
    parts.rightArm.rotation.x = -0.6;
    parts.leftLeg.rotation.x = 0.35;
    parts.rightLeg.rotation.x = -0.35;
    return;
  }
  const swing = Math.sin(elapsed * 11) * 0.65 * Math.min(1, speedNorm);
  parts.leftLeg.rotation.x = swing;
  parts.rightLeg.rotation.x = -swing;
  parts.leftArm.rotation.x = -swing * 0.85;
  parts.rightArm.rotation.x = swing * 0.75;
  parts.body.position.y = 0.95 + Math.abs(Math.sin(elapsed * 11)) * 0.06 * Math.min(1, speedNorm);
}

/**
 * Composite 6-part 3D Starfighter Ship
 */
export function buildStarfighterModel(accent = 0x22d3ee): {
  root: THREE.Group;
  thrusterLeft: THREE.Mesh;
  thrusterRight: THREE.Mesh;
  shieldBubble: THREE.Mesh;
} {
  const root = new THREE.Group();

  const hullMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.25,
    metalness: 0.85,
  });
  const wingMat = new THREE.MeshStandardMaterial({
    color: 0x1e1b4b,
    roughness: 0.35,
    metalness: 0.75,
  });
  const glowMat = new THREE.MeshStandardMaterial({
    color: accent,
    emissive: accent,
    emissiveIntensity: 1.2,
    roughness: 0.15,
  });
  const canopyMat = new THREE.MeshStandardMaterial({
    color: 0x7dd3fc,
    emissive: 0x0284c7,
    emissiveIntensity: 0.45,
    roughness: 0.1,
    metalness: 0.9,
  });

  // Fuselage nose + body
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.48, 2.4, 8), hullMat);
  nose.rotation.x = -Math.PI / 2;
  nose.position.z = -0.5;
  root.add(nose);

  const fuselage = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.46, 2.1), hullMat);
  fuselage.position.z = 0.6;
  root.add(fuselage);

  const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.38, 12, 10), canopyMat);
  canopy.scale.set(0.85, 0.65, 1.8);
  canopy.position.set(0, 0.28, -0.05);
  root.add(canopy);

  // Swept wings
  const leftWing = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.09, 1.0), wingMat);
  leftWing.position.set(-1.1, -0.04, 0.65);
  leftWing.rotation.y = 0.32;
  leftWing.rotation.z = -0.08;
  root.add(leftWing);

  const rightWing = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.09, 1.0), wingMat);
  rightWing.position.set(1.1, -0.04, 0.65);
  rightWing.rotation.y = -0.32;
  rightWing.rotation.z = 0.08;
  root.add(rightWing);

  // Twin engine nacelles + flame cones
  const makeThruster = (x: number) => {
    const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 1.2, 10), hullMat);
    pod.rotation.x = Math.PI / 2;
    pod.position.set(x, 0, 1.15);
    root.add(pod);

    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.95, 10), glowMat);
    flame.rotation.x = Math.PI / 2;
    flame.position.set(x, 0, 2.1);
    root.add(flame);
    return flame;
  };
  const thrusterLeft = makeThruster(-0.58);
  const thrusterRight = makeThruster(0.58);

  // Wingtip cannon trims
  const tipL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 1.1), glowMat);
  tipL.position.set(-2.0, -0.06, 0.25);
  const tipR = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 1.1), glowMat);
  tipR.position.set(2.0, -0.06, 0.25);
  root.add(tipL, tipR);

  const shieldBubble = new THREE.Mesh(
    new THREE.SphereGeometry(2.55, 20, 14),
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x22d3ee,
      emissiveIntensity: 0.85,
      transparent: true,
      opacity: 0.25,
      wireframe: true,
    })
  );
  shieldBubble.visible = false;
  root.add(shieldBubble);

  return { root, thrusterLeft, thrusterRight, shieldBubble };
}

/**
 * Composite 5-part 3D Enemy / Monster / Thief builder
 */
export function buildMalwareMonsterModel(
  kind: 'trojan' | 'spyware' | 'worm' | 'boss' | 'thief' | 'drone',
  primaryColor: number
): THREE.Group {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({
    color: kind === 'thief' ? 0x1e1b4b : 0x1f112b,
    roughness: 0.4,
    metalness: 0.6,
  });
  const glowMat = new THREE.MeshStandardMaterial({
    color: primaryColor,
    emissive: primaryColor,
    emissiveIntensity: 0.95,
    roughness: 0.2,
    metalness: 0.5,
  });

  if (kind === 'boss') {
    const core = new THREE.Mesh(new THREE.DodecahedronGeometry(1.65, 0), bodyMat);
    core.position.y = 2.4;
    core.castShadow = true;
    const armorRing = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.2, 10, 24), glowMat);
    armorRing.position.y = 2.4;
    const crown = new THREE.Mesh(new THREE.ConeGeometry(0.95, 1.2, 6), glowMat);
    crown.position.y = 4.35;
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.55, 12, 12), glowMat);
    eye.position.set(0, 2.55, 1.38);
    const armL = new THREE.Mesh(new THREE.BoxGeometry(0.65, 1.8, 0.65), bodyMat);
    armL.position.set(-2.15, 2.1, 0.4);
    const armR = new THREE.Mesh(new THREE.BoxGeometry(0.65, 1.8, 0.65), bodyMat);
    armR.position.set(2.15, 2.1, 0.4);
    g.add(core, armorRing, crown, eye, armL, armR);
  } else if (kind === 'drone') {
    const hull = new THREE.Mesh(new THREE.OctahedronGeometry(0.7, 0), bodyMat);
    hull.position.y = 1.65;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.1, 8, 20), glowMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 1.65;
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), glowMat);
    eye.position.set(0, 1.65, 0.55);
    g.add(hull, ring, eye);
  } else if (kind === 'thief') {
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.9, 0.45), bodyMat);
    torso.position.y = 1.35;
    torso.castShadow = true;
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.45, 0.45), bodyMat);
    head.position.y = 2.05;
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.14, 0.1), glowMat);
    visor.position.set(0, 2.08, 0.22);
    const bag = new THREE.Mesh(new THREE.SphereGeometry(0.35, 10, 10), glowMat);
    bag.position.set(0, 1.35, -0.4);
    const legL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.75, 0.24), bodyMat);
    legL.position.set(-0.2, 0.45, 0);
    const legR = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.75, 0.24), bodyMat);
    legR.position.set(0.2, 0.45, 0);
    g.add(torso, head, visor, bag, legL, legR);
  } else {
    // Trojan / Spyware / Worm monster
    const body = new THREE.Mesh(
      kind === 'worm' ? new THREE.SphereGeometry(0.72, 12, 10) : new THREE.BoxGeometry(1.15, 1.25, 0.95),
      bodyMat
    );
    body.position.y = 1.15;
    body.castShadow = true;
    const hornL = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.6, 6), glowMat);
    hornL.position.set(-0.36, 1.98, 0.1);
    hornL.rotation.z = 0.25;
    const hornR = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.6, 6), glowMat);
    hornR.position.set(0.36, 1.98, 0.1);
    hornR.rotation.z = -0.25;
    const eye = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.2, 0.12), glowMat);
    eye.position.set(0, 1.35, 0.48);
    const aura = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.08, 8, 18), glowMat);
    aura.rotation.x = Math.PI / 2;
    aura.position.y = 0.12;
    g.add(body, hornL, hornR, eye, aura);
  }

  return g;
}

export function buildCheckpointPad(color = 0x10b981): THREE.Group {
  const g = new THREE.Group();
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(1.4, 1.65, 0.18, 20),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.7 })
  );
  base.position.y = 0.09;
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(1.3, 0.08, 8, 24),
    new THREE.MeshStandardMaterial({
      color,
      emissive: color,
      emissiveIntensity: 0.9,
      roughness: 0.2,
    })
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.2;
  const pillar = new THREE.Mesh(
    new THREE.CylinderGeometry(1.1, 1.1, 2.2, 16, 1, true),
    new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.16,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  pillar.position.y = 1.25;
  g.add(base, ring, pillar);
  return g;
}

export function buildCollectibleModel(
  kind: 'coin' | 'key' | 'crystal' | 'evidence' | 'terminal' | 'victim',
  color: number
): THREE.Group {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color,
    emissive: color,
    emissiveIntensity: 0.85,
    roughness: 0.2,
    metalness: 0.75,
  });

  if (kind === 'coin') {
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.14, 18), mat);
    disc.rotation.x = Math.PI / 2;
    disc.position.y = 1.05;
    const inner = new THREE.Mesh(
      new THREE.TorusGeometry(0.32, 0.05, 8, 16),
      new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfacc15, emissiveIntensity: 0.9 })
    );
    inner.position.y = 1.05;
    g.add(disc, inner);
  } else if (kind === 'key') {
    const head = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.09, 8, 16), mat);
    head.position.y = 1.45;
    const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.7, 0.14), mat);
    shaft.position.y = 0.95;
    const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.14), mat);
    tooth.position.set(0.14, 0.72, 0);
    g.add(head, shaft, tooth);
  } else if (kind === 'crystal' || kind === 'evidence') {
    const gem = new THREE.Mesh(
      kind === 'crystal' ? new THREE.OctahedronGeometry(0.65, 0) : new THREE.BoxGeometry(0.75, 0.55, 0.35),
      mat
    );
    gem.position.y = 1.2;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.05, 8, 20), mat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 1.2;
    g.add(gem, ring);
  } else if (kind === 'terminal') {
    const ped = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 1.35, 0.8),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4, metalness: 0.7 })
    );
    ped.position.y = 0.675;
    ped.castShadow = true;
    const screen = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.75, 0.16), mat);
    screen.position.set(0, 1.65, 0);
    const beacon = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.6, 8), mat);
    beacon.position.set(0, 2.55, 0);
    beacon.rotation.x = Math.PI;
    g.add(ped, screen, beacon);
  } else {
    // Victim NPC
    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.38, 1.1, 12),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5 })
    );
    body.position.y = 0.55;
    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 12, 12),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.45 })
    );
    head.position.y = 1.32;
    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.06, 8, 18), mat);
    halo.rotation.x = Math.PI / 2;
    halo.position.y = 2.0;
    g.add(body, head, halo);
  }

  return g;
}

export function disposeSceneResources(scene: THREE.Scene) {
  scene.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    if (mesh.material) {
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const m of mats) {
        const std = m as THREE.MeshStandardMaterial;
        std.map?.dispose();
        std.emissiveMap?.dispose();
        std.normalMap?.dispose();
        m.dispose();
      }
    }
  });
}

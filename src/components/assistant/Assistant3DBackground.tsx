import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  GlobeLock,
  Lock,
  MailWarning,
  MessageSquareWarning,
  PhoneOff,
  ShieldCheck,
} from 'lucide-react';
import assistantBackdropImg from '../../assets/images/assistant_cyber_backdrop_1796790272436.jpg';

interface Assistant3DBackgroundProps {
  active?: boolean;
  hasMessages?: boolean;
  isExpanded?: boolean;
}

const _pointerVec = new THREE.Vector2(0, 0);

function createShieldGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0.92);
  shape.lineTo(0.68, 0.64);
  shape.lineTo(0.62, -0.1);
  shape.quadraticCurveTo(0.45, -0.7, 0, -0.98);
  shape.quadraticCurveTo(-0.45, -0.7, -0.62, -0.1);
  shape.lineTo(-0.68, 0.64);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.14,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.04,
    bevelSegments: 3,
  });
  geo.center();
  return geo;
}

function createLockBodyGeometry(): THREE.ExtrudeGeometry {
  const w = 0.44;
  const h = 0.36;
  const r = 0.08;
  const shape = new THREE.Shape();
  shape.moveTo(-w + r, -h);
  shape.lineTo(w - r, -h);
  shape.quadraticCurveTo(w, -h, w, -h + r);
  shape.lineTo(w, h - r);
  shape.quadraticCurveTo(w, h, w - r, h);
  shape.lineTo(-w + r, h);
  shape.quadraticCurveTo(-w, h, -w, h - r);
  shape.lineTo(-w, -h + r);
  shape.quadraticCurveTo(-w, -h, -w + r, -h);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.24,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.035,
    bevelSegments: 3,
  });
  geo.center();
  return geo;
}

function buildCyberRobotGroup(
  armorMat: THREE.MeshStandardMaterial,
  darkTrimMat: THREE.MeshStandardMaterial,
  visorMat: THREE.MeshStandardMaterial,
  holoRingMat: THREE.MeshBasicMaterial
): THREE.Group {
  const robot = new THREE.Group();

  // 1. Sculpted Armored Torso
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.34, 0.85, 8), armorMat);
  torso.position.y = -0.35;
  robot.add(torso);

  // 2. Shoulder Pauldrons
  const pauldronGeo = new THREE.BoxGeometry(0.28, 0.22, 0.34);
  const leftPauldron = new THREE.Mesh(pauldronGeo, armorMat);
  leftPauldron.position.set(-0.52, -0.08, 0);
  leftPauldron.rotation.z = 0.22;
  robot.add(leftPauldron);

  const rightPauldron = new THREE.Mesh(pauldronGeo, armorMat);
  rightPauldron.position.set(0.52, -0.08, 0);
  rightPauldron.rotation.z = -0.22;
  robot.add(rightPauldron);

  // 3. Chest Reactor Core Bezel + Core
  const reactorRing = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.03, 12, 24), darkTrimMat);
  reactorRing.position.set(0, -0.22, 0.38);
  robot.add(reactorRing);

  const reactorCore = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.06, 6), visorMat);
  reactorCore.rotation.x = Math.PI / 2;
  reactorCore.position.set(0, -0.22, 0.39);
  robot.add(reactorCore);

  // 4. Articulated Neck Collar
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.2, 12), darkTrimMat);
  neck.position.y = 0.14;
  robot.add(neck);

  // 5. Cyber Guardian Head Assembly
  const headGroup = new THREE.Group();
  headGroup.position.y = 0.46;

  const helmet = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.48, 0.56), armorMat);
  headGroup.add(helmet);

  const crown = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.12, 0.44), darkTrimMat);
  crown.position.y = 0.26;
  headGroup.add(crown);

  // 6. Electric-Blue Holographic Visor
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.14, 0.06), visorMat);
  visor.position.set(0, 0.02, 0.275);
  headGroup.add(visor);

  // 7. Twin Side Optic Sensor Pods + Antennae
  const earPodGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.08, 16);
  const leftPod = new THREE.Mesh(earPodGeo, darkTrimMat);
  leftPod.rotation.z = Math.PI / 2;
  leftPod.position.set(-0.34, 0.02, 0);
  headGroup.add(leftPod);

  const rightPod = new THREE.Mesh(earPodGeo, darkTrimMat);
  rightPod.rotation.z = Math.PI / 2;
  rightPod.position.set(0.34, 0.02, 0);
  headGroup.add(rightPod);

  const antennaStemGeo = new THREE.CylinderGeometry(0.018, 0.024, 0.24, 8);
  const tipGeo = new THREE.SphereGeometry(0.036, 12, 12);

  [-0.22, 0.22].forEach((xPos) => {
    const stem = new THREE.Mesh(antennaStemGeo, darkTrimMat);
    stem.position.set(xPos, 0.38, -0.06);
    headGroup.add(stem);

    const tip = new THREE.Mesh(tipGeo, visorMat);
    tip.position.set(xPos, 0.51, -0.06);
    headGroup.add(tip);
  });

  robot.add(headGroup);

  // 8. Dual Tilted Holographic Aura Rings Behind Robot
  const halo1 = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.014, 12, 64), holoRingMat);
  halo1.position.set(0, 0.1, -0.35);
  halo1.rotation.set(0.35, -0.25, 0);
  robot.add(halo1);

  const halo2 = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.01, 10, 64), holoRingMat);
  halo2.position.set(0, 0.1, -0.45);
  halo2.rotation.set(-0.4, 0.3, 0.4);
  robot.add(halo2);

  robot.userData = { headGroup, halo1, halo2, reactorCore };
  return robot;
}

function buildShieldGroup(
  shieldGeo: THREE.ExtrudeGeometry,
  rimMat: THREE.MeshStandardMaterial,
  glassMat: THREE.MeshPhysicalMaterial,
  holoMat: THREE.MeshBasicMaterial,
  scale = 1
): THREE.Group {
  const group = new THREE.Group();

  const outerRim = new THREE.Mesh(shieldGeo, rimMat);
  group.add(outerRim);

  const innerCore = new THREE.Mesh(shieldGeo, glassMat);
  innerCore.scale.set(0.84, 0.84, 1.15);
  group.add(innerCore);

  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.015, 10, 56), holoMat);
  ring.rotation.x = 0.25;
  group.add(ring);

  group.scale.setScalar(scale);
  group.userData = { ring };
  return group;
}

function buildLockGroup(
  lockGeo: THREE.ExtrudeGeometry,
  bodyMat: THREE.MeshStandardMaterial,
  chromeMat: THREE.MeshStandardMaterial,
  glowMat: THREE.MeshStandardMaterial,
  holoMat: THREE.MeshBasicMaterial,
  scale = 1
): THREE.Group {
  const lockGroup = new THREE.Group();

  const body = new THREE.Mesh(lockGeo, bodyMat);
  body.position.y = -0.14;
  lockGroup.add(body);

  // Shackle Arch
  const shackleArc = new THREE.Mesh(
    new THREE.TorusGeometry(0.24, 0.06, 14, 32, Math.PI),
    chromeMat
  );
  shackleArc.position.y = 0.34;
  lockGroup.add(shackleArc);

  const postGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.22, 14);
  const leftPost = new THREE.Mesh(postGeo, chromeMat);
  leftPost.position.set(-0.24, 0.24, 0);
  lockGroup.add(leftPost);

  const rightPost = new THREE.Mesh(postGeo, chromeMat);
  rightPost.position.set(0.24, 0.24, 0);
  lockGroup.add(rightPost);

  // Glowing Keyhole Core
  const keyholeCircle = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.04, 18), glowMat);
  keyholeCircle.rotation.x = Math.PI / 2;
  keyholeCircle.position.set(0, -0.09, 0.16);
  lockGroup.add(keyholeCircle);

  const keyholeSlot = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.14, 0.04), glowMat);
  keyholeSlot.position.set(0, -0.19, 0.16);
  lockGroup.add(keyholeSlot);

  const orbitRing = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.012, 8, 48), holoMat);
  orbitRing.rotation.x = Math.PI * 0.42;
  lockGroup.add(orbitRing);

  lockGroup.scale.setScalar(scale);
  lockGroup.userData = { orbitRing };
  return lockGroup;
}

export const Assistant3DBackground: React.FC<Assistant3DBackgroundProps> = ({
  active = false,
  hasMessages = false,
  isExpanded = false,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);
  const activeRef = useRef(active);
  const [webglReady, setWebglReady] = useState(true);

  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  useEffect(() => {
    const container = containerRef.current;
    const mount = mountRef.current;
    if (!container || !mount) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas').getContext('webgl2');
        if (!probe) return true;
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param));
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglReady(false);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x040a1e, 0);

    const canvas = renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    mount.appendChild(canvas);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglReady(false);
    };
    const handleContextRestored = () => {
      setWebglReady(true);
    };
    canvas.addEventListener('webglcontextlost', handleContextLost);
    canvas.addEventListener('webglcontextrestored', handleContextRestored);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x040a1e, 0.052);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const initialW = Math.max(container.clientWidth, 320);
    const initialH = Math.max(container.clientHeight, 320);
    const camera = new THREE.PerspectiveCamera(42, initialW / initialH, 0.1, 40);
    camera.position.set(0, 0.15, isExpanded ? 6.2 : 7.0);

    // 3-Point Electric-Blue Studio Lighting
    const hemiLight = new THREE.HemisphereLight(0x38bdf8, 0x040a1e, 1.05);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0x93c5fd, 2.2);
    keyLight.position.set(4, 6, 5);
    scene.add(keyLight);

    const cyanRim = new THREE.PointLight(0x22d3ee, 5.5, 16, 1.6);
    cyanRim.position.set(-4.2, 2.5, 1.8);
    scene.add(cyanRim);

    const blueRim = new THREE.PointLight(0x3b82f6, 5.2, 16, 1.6);
    blueRim.position.set(4.2, -1.2, 2.2);
    scene.add(blueRim);

    // Shared PBR Materials
    const armorMat = new THREE.MeshStandardMaterial({
      color: 0x0f2554,
      metalness: 0.86,
      roughness: 0.24,
    });
    const darkTrimMat = new THREE.MeshStandardMaterial({
      color: 0x071330,
      metalness: 0.9,
      roughness: 0.38,
    });
    const chromeMat = new THREE.MeshStandardMaterial({
      color: 0xbfdbfe,
      metalness: 0.95,
      roughness: 0.14,
    });
    const visorMat = new THREE.MeshStandardMaterial({
      color: 0x67e8f9,
      emissive: 0x00d8ff,
      emissiveIntensity: 2.1,
      roughness: 0.15,
      metalness: 0.2,
    });
    const shieldRimMat = new THREE.MeshStandardMaterial({
      color: 0x1d4ed8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.65,
      metalness: 0.88,
      roughness: 0.2,
    });
    const shieldGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0x22d3ee,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.45,
      roughness: 0.12,
      metalness: 0.1,
      transparent: true,
      opacity: 0.42,
      clearcoat: 1.0,
    });
    const holoLineMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.48,
      wireframe: false,
    });
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      wireframe: true,
      transparent: true,
      opacity: 0.2,
    });

    // Geometries
    const shieldGeo = createShieldGeometry();
    const lockGeo = createLockBodyGeometry();

    // Scene Root Pivot for Subtle Mouse Parallax
    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // 1. 3D Cyber Guardian Robot (Upper-Right Flank — clean unobstructed center)
    const robotGroup = buildCyberRobotGroup(armorMat, darkTrimMat, visorMat, holoLineMat);
    robotGroup.position.set(2.95, 0.72, -1.45);
    robotGroup.rotation.y = -0.45;
    robotGroup.scale.setScalar(0.84);
    rootGroup.add(robotGroup);

    // 2. Electric-Blue Holographic 3D Shields (Left & Lower Flanks)
    const upperLeftShield = buildShieldGroup(shieldGeo, shieldRimMat, shieldGlassMat, holoLineMat, 0.78);
    upperLeftShield.position.set(-2.95, 1.25, -1.65);
    upperLeftShield.rotation.set(0.1, 0.42, -0.06);
    rootGroup.add(upperLeftShield);

    const lowerLeftShield = buildShieldGroup(shieldGeo, shieldRimMat, shieldGlassMat, holoLineMat, 0.56);
    lowerLeftShield.position.set(-2.6, -1.55, -2.35);
    lowerLeftShield.rotation.set(-0.12, 0.48, 0.08);
    rootGroup.add(lowerLeftShield);

    // 3. 3D Padlocks (Mid-Left & Lower-Right Perimeter)
    const leftLock = buildLockGroup(lockGeo, armorMat, chromeMat, visorMat, holoLineMat, 0.72);
    leftLock.position.set(-3.2, -0.18, -1.15);
    leftLock.rotation.set(0.12, 0.46, 0.06);
    rootGroup.add(leftLock);

    const rightLock = buildLockGroup(lockGeo, armorMat, chromeMat, visorMat, holoLineMat, 0.65);
    rightLock.position.set(3.05, -1.42, -1.7);
    rightLock.rotation.set(-0.1, -0.44, -0.06);
    rootGroup.add(rightLock);

    // 4. Subtle Wireframe Holographic Cyber Polyhedra in Deep Background Edges
    const icoGeo = new THREE.IcosahedronGeometry(0.68, 1);
    const leftPoly = new THREE.Mesh(icoGeo, wireMat);
    leftPoly.position.set(-3.8, 2.1, -3.4);
    rootGroup.add(leftPoly);

    const rightPoly = new THREE.Mesh(icoGeo, wireMat);
    rightPoly.position.set(3.8, 2.25, -3.6);
    rootGroup.add(rightPoly);

    // 5. Holographic Perspective Floor Grid & Concentric Radar Rings
    const floorGrid = new THREE.GridHelper(22, 26, 0x22d3ee, 0x1e3a8a);
    floorGrid.position.set(0, -2.55, -2);
    const gridMaterials = Array.isArray(floorGrid.material)
      ? floorGrid.material
      : [floorGrid.material];
    gridMaterials.forEach((m) => {
      m.transparent = true;
      m.opacity = 0.22;
    });
    rootGroup.add(floorGrid);

    const radarRingMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.24,
    });
    const radarRing1 = new THREE.Mesh(new THREE.RingGeometry(1.75, 1.79, 64), radarRingMat);
    radarRing1.rotation.x = -Math.PI / 2;
    radarRing1.position.set(0, -2.53, -2);
    rootGroup.add(radarRing1);

    const radarRing2 = new THREE.Mesh(new THREE.RingGeometry(2.9, 2.94, 64), radarRingMat);
    radarRing2.rotation.x = -Math.PI / 2;
    radarRing2.position.set(0, -2.53, -2);
    rootGroup.add(radarRing2);

    // 6. Outer-Flank Floating Telemetry Data Nodes (InstancedMesh, kept clear of center lane)
    const nodeCount = 32;
    const nodeGeo = new THREE.OctahedronGeometry(0.045, 0);
    const nodeMat = new THREE.MeshBasicMaterial({
      color: 0x67e8f9,
      transparent: true,
      opacity: 0.65,
    });
    const instancedNodes = new THREE.InstancedMesh(nodeGeo, nodeMat, nodeCount);
    const nodeSeeds: Array<{ x: number; y: number; z: number; speed: number; phase: number }> = [];
    const dummy = new THREE.Object3D();

    for (let i = 0; i < nodeCount; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const x = side * (2.25 + ((i * 37) % 100) / 48);
      const y = -2.1 + ((i * 53) % 100) / 23;
      const z = -1.1 - ((i * 29) % 100) / 36;
      const speed = 0.22 + ((i * 17) % 10) * 0.03;
      const phase = i * 0.7;
      nodeSeeds.push({ x, y, z, speed, phase });
      dummy.position.set(x, y, z);
      dummy.updateMatrix();
      instancedNodes.setMatrixAt(i, dummy.matrix);
    }
    instancedNodes.instanceMatrix.needsUpdate = true;
    instancedNodes.frustumCulled = false;
    rootGroup.add(instancedNodes);

    // Pointer Listener for Gentle Depth Parallax
    const handlePointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      _pointerVec.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _pointerVec.y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    };
    const parentDialog = container.parentElement;
    parentDialog?.addEventListener('pointermove', handlePointerMove, { passive: true });

    // Responsive Resize Observer
    const updateSize = () => {
      const w = Math.max(container.clientWidth, 280);
      const h = Math.max(container.clientHeight, 280);
      camera.aspect = w / h;
      const targetZ = w < 520 ? 7.35 : 6.15;
      camera.position.z = targetZ;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    updateSize();
    const resizeObserver = new ResizeObserver(updateSize);
    resizeObserver.observe(container);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    const afterDraw = (cb: () => void) => {
      try {
        const gl = renderer.getContext() as WebGL2RenderingContext;
        const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        if (!sync) {
          frameId = window.setTimeout(cb, 80);
          return;
        }
        gl.flush();
        const poll = () => {
          if (disposed) return;
          const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } catch {
        frameId = window.setTimeout(cb, 80);
      }
    };

    const updateScene = (delta: number, elapsed: number) => {
      const speedMult = activeRef.current ? 1.5 : 1.0;

      // Gentle Pointer Parallax
      rootGroup.rotation.y = THREE.MathUtils.damp(
        rootGroup.rotation.y,
        _pointerVec.x * 0.06,
        3.5,
        delta
      );
      rootGroup.rotation.x = THREE.MathUtils.damp(
        rootGroup.rotation.x,
        -_pointerVec.y * 0.04,
        3.5,
        delta
      );

      // Cyber Robot Hover & Hologram Rings
      robotGroup.position.y = 0.72 + Math.sin(elapsed * 1.15 * speedMult) * 0.1;
      const robotHead = robotGroup.userData.headGroup as THREE.Group | undefined;
      const halo1 = robotGroup.userData.halo1 as THREE.Mesh | undefined;
      const halo2 = robotGroup.userData.halo2 as THREE.Mesh | undefined;
      if (robotHead) {
        robotHead.rotation.y = Math.sin(elapsed * 0.7) * 0.14;
      }
      if (halo1) halo1.rotation.z += delta * 0.45 * speedMult;
      if (halo2) halo2.rotation.z -= delta * 0.35 * speedMult;

      visorMat.emissiveIntensity = activeRef.current
        ? 2.4 + Math.sin(elapsed * 5) * 0.45
        : 1.9 + Math.sin(elapsed * 2) * 0.2;

      // Shields Gentle Orbit
      upperLeftShield.position.y = 1.25 + Math.sin(elapsed * 0.95 + 0.8) * 0.11;
      upperLeftShield.rotation.y = 0.42 + Math.sin(elapsed * 0.6) * 0.08;
      const shRing1 = upperLeftShield.userData.ring as THREE.Mesh | undefined;
      if (shRing1) shRing1.rotation.z += delta * 0.35 * speedMult;

      lowerLeftShield.position.y = -1.55 + Math.sin(elapsed * 1.05 + 2.1) * 0.09;
      const shRing2 = lowerLeftShield.userData.ring as THREE.Mesh | undefined;
      if (shRing2) shRing2.rotation.z -= delta * 0.3 * speedMult;

      // Padlocks Hover
      leftLock.position.y = -0.18 + Math.sin(elapsed * 1.1 + 1.4) * 0.1;
      leftLock.rotation.y = 0.46 + Math.sin(elapsed * 0.55) * 0.1;
      const lockRing1 = leftLock.userData.orbitRing as THREE.Mesh | undefined;
      if (lockRing1) lockRing1.rotation.z += delta * 0.4;

      rightLock.position.y = -1.42 + Math.sin(elapsed * 0.9 + 3.0) * 0.09;
      const lockRing2 = rightLock.userData.orbitRing as THREE.Mesh | undefined;
      if (lockRing2) lockRing2.rotation.z -= delta * 0.4;

      // Background Wireframe Polyhedra
      leftPoly.rotation.x += delta * 0.18;
      leftPoly.rotation.y += delta * 0.24;
      rightPoly.rotation.x -= delta * 0.16;
      rightPoly.rotation.y -= delta * 0.22;

      // Subtle Concentric Floor Radar Pulse
      const pulse = 1 + ((elapsed * 0.22) % 0.35);
      radarRing1.scale.setScalar(pulse);
      radarRing2.scale.setScalar(1 + (((elapsed * 0.22) + 0.17) % 0.35));

      // Data Nodes Drift
      for (let i = 0; i < nodeCount; i++) {
        const seed = nodeSeeds[i];
        const yOffset = ((elapsed * seed.speed * 0.45 + seed.phase) % 4.2) - 2.1;
        dummy.position.set(
          seed.x + Math.sin(elapsed * 0.8 + seed.phase) * 0.08,
          yOffset,
          seed.z
        );
        dummy.rotation.set(elapsed + seed.phase, elapsed * 0.7, 0);
        dummy.updateMatrix();
        instancedNodes.setMatrixAt(i, dummy.matrix);
      }
      instancedNodes.instanceMatrix.needsUpdate = true;
    };

    const tick = () => {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.1);
      const elapsed = clock.getElapsedTime();
      updateScene(delta, elapsed);
      renderer.render(scene, camera);
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    if (prefersReducedMotion) {
      updateScene(0.016, 0);
      renderer.render(scene, camera);
    } else {
      tick();
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      resizeObserver.disconnect();
      parentDialog?.removeEventListener('pointermove', handlePointerMove);
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      canvas.removeEventListener('webglcontextrestored', handleContextRestored);

      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          mesh.geometry?.dispose();
          if (Array.isArray(mesh.material)) {
            mesh.material.forEach((m) => m.dispose());
          } else {
            mesh.material?.dispose();
          }
        }
      });
      envTarget.dispose();
      renderer.dispose();
      if (canvas.parentNode === mount) {
        mount.removeChild(canvas);
      }
    };
  }, [isExpanded]);

  const cornerAlertOpacity = hasMessages ? 'opacity-30' : 'opacity-72';

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none select-none absolute inset-0 overflow-hidden bg-[#040A1E]"
    >
      {/* Layer 1: High-Resolution 3D Command Studio Backdrop (Instant & WebGL Fallback) */}
      <img
        src={assistantBackdropImg}
        alt=""
        referrerPolicy="no-referrer"
        className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-500 ${
          webglReady ? 'opacity-32' : 'opacity-55'
        }`}
      />

      {/* Layer 2: Ambient Neon-Blue Lighting Glows (Strictly Outer Edges) */}
      <div className="absolute -top-24 -left-20 w-72 h-72 rounded-full bg-cyan-500/18 blur-3xl" />
      <div className="absolute -bottom-24 -right-20 w-72 h-72 rounded-full bg-blue-600/20 blur-3xl" />

      {/* Layer 3: Real-Time Three.js 3D Holographic Cyber Scene */}
      <div ref={mountRef} className="absolute inset-0" />

      {/* Layer 4: Subtle Perimeter Floating Scam Alerts (Never Inside Center Reading Zone) */}
      <div
        className={`hidden sm:flex items-center gap-2 absolute top-3 left-3 px-2.5 py-1.5 rounded-xl bg-[#061334]/82 border border-cyan-400/35 shadow-[0_0_18px_rgba(34,211,238,0.22)] transition-opacity duration-300 ${cornerAlertOpacity}`}
      >
        <MessageSquareWarning className="w-3.5 h-3.5 text-amber-300 shrink-0" />
        <div className="leading-tight">
          <div className="text-[10px] font-bold text-cyan-200">Fake SMS Shield</div>
          <div className="text-[9px] text-slate-300">Smishing Link Blocked</div>
        </div>
      </div>

      <div
        className={`hidden sm:flex items-center gap-2 absolute top-3 right-3 px-2.5 py-1.5 rounded-xl bg-[#061334]/82 border border-cyan-400/35 shadow-[0_0_18px_rgba(34,211,238,0.22)] transition-opacity duration-300 ${cornerAlertOpacity}`}
      >
        <MailWarning className="w-3.5 h-3.5 text-rose-300 shrink-0" />
        <div className="leading-tight">
          <div className="text-[10px] font-bold text-cyan-200">Phishing Email</div>
          <div className="text-[9px] text-slate-300">Spoofed Sender Flagged</div>
        </div>
      </div>

      <div
        className={`hidden sm:flex items-center gap-2 absolute bottom-3 left-3 px-2.5 py-1.5 rounded-xl bg-[#061334]/82 border border-blue-400/35 shadow-[0_0_18px_rgba(59,130,246,0.22)] transition-opacity duration-300 ${cornerAlertOpacity}`}
      >
        <GlobeLock className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
        <div className="leading-tight">
          <div className="text-[10px] font-bold text-blue-200">Fraudulent Site</div>
          <div className="text-[9px] text-slate-300">Fake Login Intercepted</div>
        </div>
      </div>

      <div
        className={`hidden sm:flex items-center gap-2 absolute bottom-3 right-3 px-2.5 py-1.5 rounded-xl bg-[#061334]/82 border border-blue-400/35 shadow-[0_0_18px_rgba(59,130,246,0.22)] transition-opacity duration-300 ${cornerAlertOpacity}`}
      >
        <PhoneOff className="w-3.5 h-3.5 text-amber-300 shrink-0" />
        <div className="leading-tight">
          <div className="text-[10px] font-bold text-blue-200">Phone Scam Alert</div>
          <div className="text-[9px] text-slate-300">Vishing Spoof Detected</div>
        </div>
      </div>

      {/* Subtle Perimeter Holographic Cyber Frame Accents */}
      <div className="absolute inset-2 rounded-xl border border-cyan-400/12" />
      <div className="hidden sm:flex items-center gap-1.5 absolute bottom-3 left-1/2 -translate-x-1/2 opacity-28">
        <ShieldCheck className="w-3 h-3 text-cyan-300" />
        <Lock className="w-3 h-3 text-blue-300" />
      </div>

      {/* Layer 5: Clean Center Readability Scrim — Keeps Chat Zone Calm & Razor-Sharp */}
      <div
        className="absolute inset-0"
        style={{
          background: hasMessages
            ? 'radial-gradient(ellipse 72% 82% at 50% 50%, rgba(4, 10, 30, 0.88) 0%, rgba(4, 10, 30, 0.68) 62%, rgba(4, 10, 30, 0.25) 100%)'
            : 'radial-gradient(ellipse 68% 76% at 50% 50%, rgba(4, 10, 30, 0.78) 0%, rgba(4, 10, 30, 0.48) 62%, rgba(4, 10, 30, 0.16) 100%)',
        }}
      />
    </div>
  );
};

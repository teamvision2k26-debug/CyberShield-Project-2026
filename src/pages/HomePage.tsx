import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { LogIn, Shield, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';

// Pre-allocated module-scope math helpers (zero per-frame allocations)
const _vecA = new THREE.Vector3();
const _vecB = new THREE.Vector3();
const _vecC = new THREE.Vector3();
const _dummy = new THREE.Object3D();

function detectSoftwareWebGL(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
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

function createShieldProfile(scale = 1): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(0, 1.54 * scale);
  s.bezierCurveTo(0.54 * scale, 1.44 * scale, 0.98 * scale, 1.24 * scale, 1.22 * scale, 0.98 * scale);
  s.bezierCurveTo(1.22 * scale, 0.24 * scale, 0.98 * scale, -0.58 * scale, 0.54 * scale, -1.08 * scale);
  s.bezierCurveTo(0.3 * scale, -1.34 * scale, 0.14 * scale, -1.48 * scale, 0, -1.58 * scale);
  s.bezierCurveTo(-0.14 * scale, -1.48 * scale, -0.3 * scale, -1.34 * scale, -0.54 * scale, -1.08 * scale);
  s.bezierCurveTo(-0.98 * scale, -0.58 * scale, -1.22 * scale, 0.24 * scale, -1.22 * scale, 0.98 * scale);
  s.bezierCurveTo(-0.98 * scale, 1.24 * scale, -0.54 * scale, 1.44 * scale, 0, 1.54 * scale);
  return s;
}

function createShieldFrameShape(outerScale: number, innerScale: number): THREE.Shape {
  const outer = createShieldProfile(outerScale);
  const inner = createShieldProfile(innerScale);
  outer.holes.push(inner);
  return outer;
}

function createRoundedRectShape(width: number, height: number, radius: number): THREE.Shape {
  const shape = new THREE.Shape();
  const x = -width / 2;
  const y = -height / 2;
  shape.moveTo(x + radius, y);
  shape.lineTo(x + width - radius, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + radius);
  shape.lineTo(x + width, y + height - radius);
  shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  shape.lineTo(x + radius, y + height);
  shape.quadraticCurveTo(x, y + height, x, y + height - radius);
  shape.lineTo(x, y + radius);
  shape.quadraticCurveTo(x, y, x + radius, y);
  return shape;
}

function createCheckmarkShape(): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(-0.28, 0.02);
  s.lineTo(-0.2, 0.1);
  s.lineTo(-0.05, -0.05);
  s.lineTo(0.24, 0.25);
  s.lineTo(0.32, 0.16);
  s.lineTo(-0.05, -0.22);
  s.closePath();
  return s;
}

function createHackerHoodShape(): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(-0.82, -0.78);
  s.bezierCurveTo(-0.88, -0.26, -0.56, 0.04, -0.44, 0.3);
  s.bezierCurveTo(-0.48, 0.72, -0.28, 1.04, 0, 1.12);
  s.bezierCurveTo(0.28, 1.04, 0.48, 0.72, 0.44, 0.3);
  s.bezierCurveTo(0.56, 0.04, 0.88, -0.26, 0.82, -0.78);
  s.closePath();
  return s;
}

function createNavyCyanVioletBackdropTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 1024;
  const ctx = c.getContext('2d');
  if (ctx) {
    const bg = ctx.createLinearGradient(0, 0, 1024, 1024);
    bg.addColorStop(0, '#020617');
    bg.addColorStop(0.5, '#05102E');
    bg.addColorStop(1, '#0F0A32');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1024, 1024);

    // Cyan-blue aura behind the glowing 3D cyber shield on the right
    const rightGlow = ctx.createRadialGradient(710, 500, 24, 710, 500, 460);
    rightGlow.addColorStop(0, 'rgba(34, 211, 238, 0.34)');
    rightGlow.addColorStop(0.35, 'rgba(37, 99, 235, 0.22)');
    rightGlow.addColorStop(0.75, 'rgba(124, 58, 237, 0.08)');
    rightGlow.addColorStop(1, 'rgba(2, 6, 23, 0)');
    ctx.fillStyle = rightGlow;
    ctx.fillRect(0, 0, 1024, 1024);

    // Subtle violet-blue ambient glow behind left-side 3D buttons
    const leftGlow = ctx.createRadialGradient(220, 480, 16, 220, 480, 400);
    leftGlow.addColorStop(0, 'rgba(124, 58, 237, 0.22)');
    leftGlow.addColorStop(0.5, 'rgba(37, 99, 235, 0.12)');
    leftGlow.addColorStop(1, 'rgba(2, 6, 23, 0)');
    ctx.fillStyle = leftGlow;
    ctx.fillRect(0, 0, 1024, 1024);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createHoloReticleTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 512, 512);
    const cx = 256;
    const cy = 256;

    const grad = ctx.createRadialGradient(cx, cy, 40, cx, cy, 242);
    grad.addColorStop(0, 'rgba(34, 211, 238, 0.28)');
    grad.addColorStop(0.55, 'rgba(59, 130, 246, 0.14)');
    grad.addColorStop(1, 'rgba(139, 92, 246, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    ctx.strokeStyle = 'rgba(34, 211, 238, 0.8)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(cx, cy, 178, 0, Math.PI * 2);
    ctx.stroke();

    ctx.setLineDash([14, 10]);
    ctx.strokeStyle = 'rgba(167, 139, 250, 0.72)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 214, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.strokeStyle = 'rgba(56, 189, 248, 0.6)';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 32; i++) {
      const a = (i / 32) * Math.PI * 2;
      const r1 = i % 4 === 0 ? 144 : 158;
      const r2 = 170;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
      ctx.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const CyberHero3DScene: React.FC<{
  pointerRef: React.MutableRefObject<{ x: number; y: number; active: boolean }>;
}> = ({ pointerRef }) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglReady, setWebglReady] = useState(true);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isSoftwareGl = detectSoftwareWebGL();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglReady(false);
      return;
    }

    const initialW = Math.max(container.clientWidth, 320);
    const initialH = Math.max(container.clientHeight, 480);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(initialW, initialH, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const textures: THREE.Texture[] = [];
    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];

    const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      geometries.push(g);
      return g;
    };
    const trackMat = <T extends THREE.Material>(m: T): T => {
      materials.push(m);
      return m;
    };
    const trackTex = <T extends THREE.Texture>(t: T): T => {
      t.anisotropy = renderer.capabilities.getMaxAnisotropy();
      textures.push(t);
      return t;
    };

    scene.background = trackTex(createNavyCyanVioletBackdropTexture());
    scene.fog = new THREE.FogExp2(0x03081c, 0.032);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(42, initialW / initialH, 0.1, 90);
    camera.position.set(0, 0.08, 9.2);

    // Blue, Cyan & Violet Studio Lighting
    const hemi = new THREE.HemisphereLight(0xe0f2fe, 0x0b0a2e, 1.05);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xf0f9ff, 2.35);
    keyLight.position.set(4.5, 5.5, 6.5);
    scene.add(keyLight);

    const cyanFill = new THREE.PointLight(0x22d3ee, 26, 24, 1.45);
    cyanFill.position.set(1.2, -1.2, 4.4);
    scene.add(cyanFill);

    const blueFill = new THREE.PointLight(0x2563eb, 24, 24, 1.45);
    blueFill.position.set(-4.0, 1.0, 3.8);
    scene.add(blueFill);

    const violetRim = new THREE.PointLight(0x8b5cf6, 26, 24, 1.45);
    violetRim.position.set(4.0, 2.2, -2.5);
    scene.add(violetRim);

    const stageGroup = new THREE.Group();
    scene.add(stageGroup);

    // Horizon cyber grid
    const grid = new THREE.GridHelper(32, 32, 0x2563eb, 0x161242);
    grid.position.set(0, -3.1, 0);
    if (Array.isArray(grid.material)) {
      grid.material.forEach((m) => {
        m.transparent = true;
        m.opacity = 0.28;
        trackMat(m);
      });
    } else {
      grid.material.transparent = true;
      grid.material.opacity = 0.28;
      trackMat(grid.material);
    }
    trackGeo(grid.geometry);
    scene.add(grid);

    // =========================================================================
    // 1. HERO GLOWING 3D CYBER SHIELD (Right-Center Focal Anchor)
    // =========================================================================
    const shieldGroup = new THREE.Group();
    stageGroup.add(shieldGroup);

    const outerBezelGeo = trackGeo(
      new THREE.ExtrudeGeometry(createShieldFrameShape(1.14, 0.96), {
        depth: 0.24,
        bevelEnabled: true,
        bevelThickness: 0.05,
        bevelSize: 0.04,
        bevelSegments: 3,
        curveSegments: 24,
      })
    );
    outerBezelGeo.center();
    const outerBezelMesh = new THREE.Mesh(
      outerBezelGeo,
      trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x38bdf8,
          emissive: 0x0ea5e9,
          emissiveIntensity: 1.05,
          metalness: 0.82,
          roughness: 0.16,
        })
      )
    );
    shieldGroup.add(outerBezelMesh);

    const coreArmorGeo = trackGeo(
      new THREE.ExtrudeGeometry(createShieldProfile(0.96), {
        depth: 0.22,
        bevelEnabled: true,
        bevelThickness: 0.04,
        bevelSize: 0.03,
        bevelSegments: 2,
        curveSegments: 22,
      })
    );
    coreArmorGeo.center();
    const coreArmorMesh = new THREE.Mesh(
      coreArmorGeo,
      trackMat(
        new THREE.MeshPhysicalMaterial({
          color: 0x07173d,
          emissive: 0x1d4ed8,
          emissiveIntensity: 0.55,
          metalness: 0.76,
          roughness: 0.22,
          clearcoat: 0.9,
        })
      )
    );
    shieldGroup.add(coreArmorMesh);

    const glassPlateGeo = trackGeo(
      new THREE.ExtrudeGeometry(createShieldProfile(0.82), {
        depth: 0.05,
        bevelEnabled: false,
        curveSegments: 20,
      })
    );
    glassPlateGeo.center();
    const glassPlateMesh = new THREE.Mesh(
      glassPlateGeo,
      trackMat(
        new THREE.MeshPhysicalMaterial({
          color: 0x38bdf8,
          transparent: true,
          opacity: isSoftwareGl ? 0.34 : 0.26,
          transmission: isSoftwareGl ? 0 : 0.65,
          roughness: 0.1,
          metalness: 0.1,
          ior: 1.5,
          emissive: 0x0284c7,
          emissiveIntensity: 0.45,
          clearcoat: 1.0,
          depthWrite: false,
        })
      )
    );
    glassPlateMesh.position.z = 0.16;
    shieldGroup.add(glassPlateMesh);

    const rimPts = createShieldProfile(1.18).getPoints(64);
    const rimCoords = new Float32Array(rimPts.length * 3);
    for (let i = 0; i < rimPts.length; i++) {
      rimCoords[i * 3] = rimPts[i].x;
      rimCoords[i * 3 + 1] = rimPts[i].y;
      rimCoords[i * 3 + 2] = 0.15;
    }
    const rimLineGeo = trackGeo(new THREE.BufferGeometry());
    rimLineGeo.setAttribute('position', new THREE.BufferAttribute(rimCoords, 3));
    const rimLoop = new THREE.LineLoop(
      rimLineGeo,
      trackMat(
        new THREE.LineBasicMaterial({
          color: 0x67e8f9,
          transparent: true,
          opacity: 0.94,
        })
      )
    );
    shieldGroup.add(rimLoop);

    // Holographic Reticle & Dual Gyro Rings (Cyan & Violet)
    const reticleTex = trackTex(createHoloReticleTexture());
    const reticleMesh = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(4.2, 4.2)),
      trackMat(
        new THREE.MeshBasicMaterial({
          map: reticleTex,
          transparent: true,
          opacity: 0.85,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          side: THREE.DoubleSide,
        })
      )
    );
    reticleMesh.position.z = -0.38;
    stageGroup.add(reticleMesh);

    const ringCyan = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(2.12, 0.022, 12, 96)),
      trackMat(
        new THREE.MeshBasicMaterial({
          color: 0x22d3ee,
          transparent: true,
          opacity: 0.68,
        })
      )
    );
    ringCyan.rotation.set(0.45, 0.28, 0);
    stageGroup.add(ringCyan);

    const ringViolet = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(2.44, 0.018, 12, 96)),
      trackMat(
        new THREE.MeshBasicMaterial({
          color: 0x8b5cf6,
          transparent: true,
          opacity: 0.56,
        })
      )
    );
    ringViolet.rotation.set(-0.52, 0.62, 0.22);
    stageGroup.add(ringViolet);

    // =========================================================================
    // 2. FLOATING 3D SECURITY LOCKS (Center Padlock + Flanking Locks)
    // =========================================================================
    const buildSecurityLock = (bodyColor: number, emissiveColor: number, scaleFactor = 1) => {
      const grp = new THREE.Group();
      const bodyGeo = trackGeo(
        new THREE.ExtrudeGeometry(createRoundedRectShape(0.62, 0.5, 0.1), {
          depth: 0.16,
          bevelEnabled: true,
          bevelThickness: 0.028,
          bevelSize: 0.024,
          bevelSegments: 2,
        })
      );
      bodyGeo.center();
      const body = new THREE.Mesh(
        bodyGeo,
        trackMat(
          new THREE.MeshPhysicalMaterial({
            color: bodyColor,
            emissive: emissiveColor,
            emissiveIntensity: 0.78,
            metalness: 0.72,
            roughness: 0.15,
            clearcoat: 1.0,
          })
        )
      );

      const edges = new THREE.LineSegments(
        trackGeo(new THREE.EdgesGeometry(bodyGeo, 22)),
        trackMat(
          new THREE.LineBasicMaterial({
            color: 0xa5f3fc,
            transparent: true,
            opacity: 0.88,
          })
        )
      );
      edges.scale.setScalar(1.02);

      const shackleMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xe0f2fe,
          emissive: 0x38bdf8,
          emissiveIntensity: 0.95,
          metalness: 0.9,
          roughness: 0.12,
        })
      );
      const arc = new THREE.Mesh(
        trackGeo(new THREE.TorusGeometry(0.18, 0.042, 14, 32, Math.PI)),
        shackleMat
      );
      arc.position.set(0, 0.34, 0);

      const legL = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.042, 0.042, 0.16, 12)),
        shackleMat
      );
      legL.position.set(-0.18, 0.25, 0);

      const legR = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.042, 0.042, 0.16, 12)),
        shackleMat
      );
      legR.position.set(0.18, 0.25, 0);

      const keyhole = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.055, 0.055, 0.04, 18)),
        trackMat(new THREE.MeshBasicMaterial({ color: 0xffffff }))
      );
      keyhole.rotation.x = Math.PI / 2;
      keyhole.position.set(0, 0.02, 0.11);

      grp.add(body, edges, arc, legL, legR, keyhole);
      grp.scale.setScalar(scaleFactor);
      return grp;
    };

    const centerLock = buildSecurityLock(0x1e40af, 0x2563eb, 0.96);
    centerLock.position.set(0, -0.08, 0.28);
    shieldGroup.add(centerLock);

    const orbitingCyanLock = buildSecurityLock(0x0ea5e9, 0x0284c7, 0.68);
    orbitingCyanLock.position.set(-2.05, -1.25, 0.55);
    stageGroup.add(orbitingCyanLock);

    const orbitingVioletLock = buildSecurityLock(0x7c3aed, 0x5b21b6, 0.62);
    orbitingVioletLock.position.set(2.15, -1.3, 0.45);
    stageGroup.add(orbitingVioletLock);

    // =========================================================================
    // 3. UNIQUE 3D HACKER ILLUSTRATION + SECONDARY VERIFIED SAFETY SHIELD
    // =========================================================================
    const hackerThreatGroup = new THREE.Group();
    hackerThreatGroup.position.set(1.92, 1.35, -1.15);
    stageGroup.add(hackerThreatGroup);

    const hoodGeo = trackGeo(
      new THREE.ExtrudeGeometry(createHackerHoodShape(), {
        depth: 0.18,
        bevelEnabled: true,
        bevelThickness: 0.04,
        bevelSize: 0.032,
        bevelSegments: 3,
      })
    );
    hoodGeo.center();
    const hoodMesh = new THREE.Mesh(
      hoodGeo,
      trackMat(
        new THREE.MeshPhysicalMaterial({
          color: 0x1e1b4b,
          emissive: 0x5b21b6,
          emissiveIntensity: 0.68,
          metalness: 0.72,
          roughness: 0.2,
          clearcoat: 0.9,
        })
      )
    );
    hackerThreatGroup.add(hoodMesh);

    const hoodWire = new THREE.LineSegments(
      trackGeo(new THREE.EdgesGeometry(hoodGeo, 20)),
      trackMat(
        new THREE.LineBasicMaterial({
          color: 0xc4b5fd,
          transparent: true,
          opacity: 0.82,
        })
      )
    );
    hoodWire.scale.setScalar(1.018);
    hackerThreatGroup.add(hoodWire);

    const visorSlit = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(0.42, 0.06)),
      trackMat(new THREE.MeshBasicMaterial({ color: 0x22d3ee }))
    );
    visorSlit.position.set(0, 0.34, 0.14);
    hackerThreatGroup.add(visorSlit);

    const threatContainmentRing = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(1.18, 0.016, 10, 64)),
      trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xc4b5fd,
          emissive: 0x7c3aed,
          emissiveIntensity: 0.95,
          transparent: true,
          opacity: 0.65,
        })
      )
    );
    threatContainmentRing.rotation.set(0.55, -0.35, 0);
    hackerThreatGroup.add(threatContainmentRing);

    // Secondary Verified Safety Shield Badge (left flank of 3D stage)
    const safetyBadgeGroup = new THREE.Group();
    safetyBadgeGroup.position.set(-2.05, 1.48, -0.35);
    stageGroup.add(safetyBadgeGroup);

    const miniShieldGeo = trackGeo(
      new THREE.ExtrudeGeometry(createShieldProfile(0.42), {
        depth: 0.1,
        bevelEnabled: true,
        bevelThickness: 0.022,
        bevelSize: 0.02,
        bevelSegments: 2,
      })
    );
    miniShieldGeo.center();
    const miniShieldMesh = new THREE.Mesh(
      miniShieldGeo,
      trackMat(
        new THREE.MeshPhysicalMaterial({
          color: 0x0ea5e9,
          emissive: 0x2563eb,
          emissiveIntensity: 0.88,
          metalness: 0.62,
          roughness: 0.15,
          clearcoat: 1.0,
        })
      )
    );
    const checkGeo = trackGeo(
      new THREE.ExtrudeGeometry(createCheckmarkShape(), {
        depth: 0.05,
        bevelEnabled: true,
        bevelThickness: 0.012,
        bevelSize: 0.012,
        bevelSegments: 2,
      })
    );
    checkGeo.center();
    const checkMesh = new THREE.Mesh(
      checkGeo,
      trackMat(new THREE.MeshBasicMaterial({ color: 0xe0f2fe }))
    );
    checkMesh.scale.setScalar(0.62);
    checkMesh.position.z = 0.085;
    safetyBadgeGroup.add(miniShieldMesh, checkMesh);

    // =========================================================================
    // 4. DIGITAL NETWORK CONNECTIONS & AMBIENT CYBER PARTICLES
    // =========================================================================
    const networkGroup = new THREE.Group();
    stageGroup.add(networkGroup);

    const nodeCount = 34;
    const nodePositions: THREE.Vector3[] = [];
    for (let i = 0; i < nodeCount; i++) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / nodeCount);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const radius = 2.85 + (i % 3) * 0.45;
      nodePositions.push(
        new THREE.Vector3(
          Math.sin(phi) * Math.cos(theta) * radius,
          Math.cos(phi) * radius * 0.74,
          Math.sin(phi) * Math.sin(theta) * radius * 0.65 - 0.35
        )
      );
    }

    const nodeInstanced = new THREE.InstancedMesh(
      trackGeo(new THREE.SphereGeometry(0.055, 10, 10)),
      trackMat(new THREE.MeshBasicMaterial({ color: 0x67e8f9 })),
      nodeCount
    );
    nodeInstanced.frustumCulled = false;
    nodePositions.forEach((p, idx) => {
      _dummy.position.copy(p);
      _dummy.scale.setScalar(idx % 3 === 0 ? 1.25 : 0.85);
      _dummy.updateMatrix();
      nodeInstanced.setMatrixAt(idx, _dummy.matrix);
    });
    nodeInstanced.instanceMatrix.needsUpdate = true;
    networkGroup.add(nodeInstanced);

    const lineCoords: number[] = [];
    const edgePairs: Array<[THREE.Vector3, THREE.Vector3]> = [];
    for (let i = 0; i < nodePositions.length; i++) {
      for (let j = i + 1; j < nodePositions.length; j++) {
        if (nodePositions[i].distanceTo(nodePositions[j]) < 2.38) {
          edgePairs.push([nodePositions[i], nodePositions[j]]);
          lineCoords.push(
            nodePositions[i].x,
            nodePositions[i].y,
            nodePositions[i].z,
            nodePositions[j].x,
            nodePositions[j].y,
            nodePositions[j].z
          );
        }
      }
    }

    const netLineGeo = trackGeo(new THREE.BufferGeometry());
    netLineGeo.setAttribute('position', new THREE.Float32BufferAttribute(lineCoords, 3));
    const netLines = new THREE.LineSegments(
      netLineGeo,
      trackMat(
        new THREE.LineBasicMaterial({
          color: 0x3b82f6,
          transparent: true,
          opacity: 0.36,
        })
      )
    );
    networkGroup.add(netLines);

    const packetCount = Math.min(24, Math.max(1, edgePairs.length));
    const packetMesh = new THREE.InstancedMesh(
      trackGeo(new THREE.SphereGeometry(0.044, 8, 8)),
      trackMat(new THREE.MeshBasicMaterial({ color: 0xe0f2fe })),
      packetCount
    );
    packetMesh.frustumCulled = false;
    const packetSeeds = Array.from({ length: packetCount }, (_, i) => ({
      edgeIndex: edgePairs.length > 0 ? (i * 2) % edgePairs.length : 0,
      speed: 0.25 + (i % 4) * 0.08,
      phase: (i * 0.37) % 1,
    }));
    networkGroup.add(packetMesh);

    // Floating Blue/Cyan/Violet Particles
    const particleCount = 68;
    const particles = new THREE.InstancedMesh(
      trackGeo(new THREE.SphereGeometry(0.028, 8, 8)),
      trackMat(
        new THREE.MeshBasicMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0.65,
        })
      ),
      particleCount
    );
    particles.frustumCulled = false;
    const pColors = [
      new THREE.Color(0x60a5fa),
      new THREE.Color(0x22d3ee),
      new THREE.Color(0xa78bfa),
    ];
    for (let i = 0; i < particleCount; i++) {
      particles.setColorAt(i, pColors[i % pColors.length]);
    }
    if (particles.instanceColor) particles.instanceColor.needsUpdate = true;

    const pSeeds = Array.from({ length: particleCount }, (_, i) => ({
      x: (((i * 0.754877) % 1) - 0.5) * 16,
      y: (((i * 0.56984) % 1) - 0.5) * 9,
      z: (((i * 0.38196) % 1) - 0.5) * 6 - 1.5,
      speed: 0.14 + (i % 4) * 0.04,
      scale: 0.55 + (i % 3) * 0.3,
    }));
    scene.add(particles);

    // Subtle Left-Side 3D Cybersecurity Accent (Security Lock + Orbital Halo)
    const leftAccentGroup = new THREE.Group();
    const leftLock = buildSecurityLock(0x1e40af, 0x0ea5e9, 0.72);
    const leftHalo = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.95, 0.015, 10, 64)),
      trackMat(
        new THREE.MeshBasicMaterial({
          color: 0x38bdf8,
          transparent: true,
          opacity: 0.48,
        })
      )
    );
    leftHalo.rotation.set(0.65, 0.35, 0);
    leftAccentGroup.add(leftLock, leftHalo);
    scene.add(leftAccentGroup);

    const applyResponsiveStage = (w: number) => {
      const wide = w >= 960;
      stageGroup.position.set(wide ? 2.05 : 0, wide ? 0.02 : -0.25, 0);
      stageGroup.scale.setScalar(wide ? 1.0 : 0.72);
      leftAccentGroup.position.set(wide ? -3.15 : -1.9, wide ? -1.85 : 2.1, -0.6);
      leftAccentGroup.scale.setScalar(wide ? 0.95 : 0.6);
    };
    applyResponsiveStage(initialW);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const handleResize = () => {
      if (!container) return;
      const w = Math.max(container.clientWidth, 300);
      const h = Math.max(container.clientHeight, 440);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      applyResponsiveStage(w);
    };
    const ro = new ResizeObserver(handleResize);
    ro.observe(container);

    const onContextLost = (e: Event) => e.preventDefault();
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    let frameId = 0;
    let disposed = false;
    let elapsed = 0;
    let lastNow = performance.now();
    let tiltX = 0;
    let tiltY = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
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
    }

    const tick = (now: number) => {
      if (disposed) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
      lastNow = now;
      if (!prefersReduced) elapsed += dt;

      const ptr = pointerRef.current;
      const targetRotY = ptr.active ? ptr.x * 0.24 : Math.sin(elapsed * 0.45) * 0.14;
      const targetRotX = ptr.active ? -ptr.y * 0.14 : Math.cos(elapsed * 0.35) * 0.06;

      tiltY = THREE.MathUtils.damp(tiltY, targetRotY, 4.0, dt);
      tiltX = THREE.MathUtils.damp(tiltX, targetRotX, 4.0, dt);

      shieldGroup.rotation.y = tiltY;
      shieldGroup.rotation.x = tiltX;
      shieldGroup.position.y = Math.sin(elapsed * 1.1) * 0.09;

      if (!prefersReduced) {
        reticleMesh.rotation.z = elapsed * 0.18;
        ringCyan.rotation.z = elapsed * 0.26;
        ringCyan.rotation.y = 0.28 + Math.sin(elapsed * 0.48) * 0.16;
        ringViolet.rotation.z = -elapsed * 0.22;

        orbitingCyanLock.rotation.y = elapsed * 0.62;
        orbitingCyanLock.position.y = -1.25 + Math.sin(elapsed * 1.3) * 0.1;

        orbitingVioletLock.rotation.y = -elapsed * 0.56;
        orbitingVioletLock.position.y = -1.3 + Math.cos(elapsed * 1.2) * 0.1;

        safetyBadgeGroup.rotation.y = -elapsed * 0.48;
        safetyBadgeGroup.position.y = 1.48 + Math.cos(elapsed * 1.15) * 0.09;

        hackerThreatGroup.rotation.y = -0.26 + Math.sin(elapsed * 0.6) * 0.12;
        threatContainmentRing.rotation.z = -elapsed * 0.35;

        leftLock.rotation.y = elapsed * 0.5;
        leftLock.position.y = Math.sin(elapsed * 1.15) * 0.08;
        leftHalo.rotation.z = elapsed * 0.32;

        networkGroup.rotation.y = elapsed * 0.085;
      }

      if (edgePairs.length > 0) {
        for (let i = 0; i < packetCount; i++) {
          const ps = packetSeeds[i];
          const [startNode, endNode] = edgePairs[ps.edgeIndex];
          const t = (ps.phase + elapsed * ps.speed) % 1;
          _vecC.copy(startNode).lerp(endNode, t);
          _dummy.position.copy(_vecC);
          _dummy.scale.setScalar(0.85 + Math.sin(t * Math.PI) * 0.45);
          _dummy.updateMatrix();
          packetMesh.setMatrixAt(i, _dummy.matrix);
        }
        packetMesh.instanceMatrix.needsUpdate = true;
      }

      for (let i = 0; i < particleCount; i++) {
        const p = pSeeds[i];
        const py = ((p.y + elapsed * p.speed + 4.5) % 9) - 4.5;
        _vecA.set(p.x + tiltY * 0.3, py, p.z);
        _dummy.position.copy(_vecA);
        _dummy.scale.setScalar(p.scale);
        _dummy.updateMatrix();
        particles.setMatrixAt(i, _dummy.matrix);
      }
      particles.instanceMatrix.needsUpdate = true;

      camera.position.x = THREE.MathUtils.damp(
        camera.position.x,
        ptr.active ? ptr.x * 0.28 : 0,
        3.5,
        dt
      );
      camera.position.y = THREE.MathUtils.damp(
        camera.position.y,
        0.08 + (ptr.active ? -ptr.y * 0.16 : 0),
        3.5,
        dt
      );
      _vecB.set(0, 0, 0);
      camera.lookAt(_vecB);

      renderer.render(scene, camera);

      if (prefersReduced) return;
      if (isSoftwareGl) {
        afterDraw(() => tick(performance.now()));
      } else {
        frameId = window.requestAnimationFrame(tick);
      }
    };

    if (isSoftwareGl) {
      tick(performance.now());
    } else {
      frameId = window.requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      ro.disconnect();
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      envTarget.dispose();
      renderer.dispose();
    };
  }, [pointerRef]);

  if (!webglReady) {
    return (
      <div
        className="absolute inset-0 flex items-center justify-center lg:justify-end lg:pr-24 pointer-events-none bg-gradient-to-br from-[#020617] via-[#05102E] to-[#0F0A32]"
        aria-hidden="true"
      >
        <div className="w-72 h-72 rounded-full bg-gradient-to-br from-cyan-500/20 via-blue-600/20 to-violet-600/20 border border-cyan-400/35 flex items-center justify-center shadow-[0_0_72px_rgba(34,211,238,0.3)]">
          <ShieldCheck className="w-28 h-28 text-cyan-300" />
        </div>
      </div>
    );
  }

  return <div ref={mountRef} className="absolute inset-0 w-full h-full pointer-events-none" aria-hidden="true" />;
};

export const HomePage: React.FC = () => {
  const { setCurrentPage, user, t } = useApp();
  const isAuthenticated = Boolean(user && user.uid && user.uid !== 'local-user-guest');
  const pointerRef = useRef({ x: 0, y: 0, active: false });

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
    const ny = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1;
    pointerRef.current = { x: nx, y: ny, active: true };
  };

  const handlePointerLeave = () => {
    pointerRef.current.active = false;
  };

  const go = (page: string) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <section
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative min-h-screen w-full overflow-hidden bg-[#020617] text-slate-100 flex flex-col"
    >
      {/* Full-Viewport Interactive 3D Cybersecurity Scene */}
      <CyberHero3DScene pointerRef={pointerRef} />

      {/* Subtle Left Contrast Scrim */}
      <div
        className="absolute inset-0 bg-gradient-to-r from-[#020617]/82 via-[#030A20]/30 to-transparent pointer-events-none"
        aria-hidden="true"
      />

      {/* Top-Left CyberShield Logo & Name */}
      <header className="relative z-20 max-w-7xl mx-auto w-full px-5 sm:px-8 lg:px-12 pt-6 sm:pt-8 flex items-center justify-start">
        <div className="inline-flex items-center gap-3">
          <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-br from-cyan-400/25 via-blue-500/25 to-violet-500/30 border border-cyan-300/45 shadow-[0_0_28px_rgba(34,211,238,0.35),inset_0_1px_0_rgba(255,255,255,0.3)] flex items-center justify-center shrink-0">
            <Shield className="w-6 h-6 text-cyan-300" />
          </div>
          <h1
            style={{ fontFamily: "'Syne', sans-serif" }}
            className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight bg-gradient-to-r from-white via-cyan-200 to-violet-300 bg-clip-text text-transparent drop-shadow-[0_6px_28px_rgba(34,211,238,0.28)]"
          >
            CyberShield
          </h1>
        </div>
      </header>

      {/* Left-Side Clean Glass Panel */}
      <div className="relative z-10 max-w-7xl mx-auto w-full px-5 sm:px-8 lg:px-12 py-12 flex-1 flex items-center">
        <div className="w-full max-w-sm animate-fadeIn">
          <div className="rounded-3xl p-6 sm:p-7 bg-gradient-to-br from-[#0A173B]/86 via-[#06102A]/90 to-[#140B38]/88 border border-sky-300/28 shadow-[inset_0_1px_0_rgba(186,230,253,0.3),0_28px_80px_rgba(2,4,18,0.88),0_0_48px_rgba(59,130,246,0.22)] flex flex-col items-center gap-4">
            {isAuthenticated ? (
              <div className="relative group inline-flex items-center justify-center">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-x-6 -inset-y-2.5 bg-gradient-to-r from-[#22D3EE]/40 via-[#0284C7]/45 to-[#1D4ED8]/40 blur-xl opacity-85 group-hover:opacity-100 transition-opacity duration-200"
                />
                <button
                  type="button"
                  onClick={() => go('scanner')}
                  style={{ fontFamily: "'Syne', sans-serif" }}
                  className="relative inline-flex items-center justify-center gap-2.5 bg-transparent border-0 shadow-none p-0 text-2xl sm:text-3xl font-extrabold tracking-wide text-white drop-shadow-[0_0_18px_rgba(34,211,238,0.85)] group-hover:text-cyan-100 group-hover:drop-shadow-[0_0_26px_rgba(56,189,248,1)] group-hover:-translate-y-0.5 transition-all duration-200 cursor-pointer whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                >
                  <span className="bg-gradient-to-b from-white via-cyan-100 to-sky-300 bg-clip-text text-transparent">
                    Start
                  </span>
                  <span
                    aria-hidden="true"
                    className="inline-block text-cyan-300 transition-transform duration-200 group-hover:translate-x-1.5"
                  >
                    →
                  </span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => go('login')}
                className="group relative w-full inline-flex items-center justify-center gap-3 px-6 py-4 rounded-2xl text-base font-bold text-white bg-gradient-to-b from-[#38BDF8] via-[#0284C7] to-[#1D4ED8] border border-cyan-200/65 shadow-[0_6px_0_#1E3A8A,0_14px_30px_rgba(37,99,235,0.45),inset_0_1px_0_rgba(255,255,255,0.5)] hover:from-[#67E8F9] hover:via-[#0EA5E9] hover:to-[#2563EB] hover:-translate-y-0.5 hover:shadow-[0_8px_0_#1E3A8A,0_18px_38px_rgba(34,211,238,0.58)] active:translate-y-1 active:shadow-[0_2px_0_#1E3A8A] transition-all duration-150 cursor-pointer whitespace-nowrap"
              >
                <LogIn className="w-5 h-5 text-cyan-100" />
                <span>{t.nav.login}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

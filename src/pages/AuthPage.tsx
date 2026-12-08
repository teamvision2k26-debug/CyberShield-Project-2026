import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  Phone,
  RefreshCw,
  Shield,
  ShieldCheck,
  User,
} from 'lucide-react';
import { signOut } from 'firebase/auth';
import { useApp } from '../context/AppContext';
import {
  auth,
  applyAuthPersistence,
  createUserWithEmailAndPassword,
  getOrCreateUserProfile,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithGooglePopup,
  updateProfile,
} from '../services/firebase';

const REMEMBER_EMAIL_KEY = 'cybershield_remembered_email';
const LOCAL_ACCOUNTS_KEY = 'cybershield_local_accounts';

interface LocalAccountRecord {
  fullName: string;
  email: string;
  mobile: string;
  password: string;
  createdAt: number;
}

function readLocalAccounts(): LocalAccountRecord[] {
  try {
    const raw = localStorage.getItem(LOCAL_ACCOUNTS_KEY);
    return raw ? (JSON.parse(raw) as LocalAccountRecord[]) : [];
  } catch {
    return [];
  }
}

function saveLocalAccounts(accounts: LocalAccountRecord[]) {
  try {
    localStorage.setItem(LOCAL_ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch {
    // Ignore storage quota errors
  }
}

// Reusable module-scope math helpers (zero per-frame allocations)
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

function createShieldProfile(scaleX: number, scaleY: number): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(0, 1.44 * scaleY);
  s.bezierCurveTo(
    0.54 * scaleX,
    1.33 * scaleY,
    0.98 * scaleX,
    1.12 * scaleY,
    1.14 * scaleX,
    0.91 * scaleY
  );
  s.bezierCurveTo(
    1.12 * scaleX,
    0.12 * scaleY,
    0.84 * scaleX,
    -0.84 * scaleY,
    0,
    -1.48 * scaleY
  );
  s.bezierCurveTo(
    -0.84 * scaleX,
    -0.84 * scaleY,
    -1.12 * scaleX,
    0.12 * scaleY,
    -1.14 * scaleX,
    0.91 * scaleY
  );
  s.bezierCurveTo(
    -0.98 * scaleX,
    1.12 * scaleY,
    -0.54 * scaleX,
    1.33 * scaleY,
    0,
    1.44 * scaleY
  );
  return s;
}

function createShieldFrameShape(outerScale: number, innerScale: number): THREE.Shape {
  const outer = createShieldProfile(outerScale, outerScale);
  const inner = createShieldProfile(innerScale, innerScale);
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
  s.moveTo(-0.62, -0.58);
  s.bezierCurveTo(-0.66, -0.18, -0.42, 0.04, -0.34, 0.22);
  s.bezierCurveTo(-0.36, 0.54, -0.22, 0.78, 0, 0.84);
  s.bezierCurveTo(0.22, 0.78, 0.36, 0.54, 0.34, 0.22);
  s.bezierCurveTo(0.42, 0.04, 0.66, -0.18, 0.62, -0.58);
  s.closePath();
  return s;
}

function createDarkNavyBackdropTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 1024;
  const ctx = c.getContext('2d');
  if (ctx) {
    const base = ctx.createLinearGradient(0, 0, 1024, 1024);
    base.addColorStop(0, '#020614');
    base.addColorStop(0.5, '#05102A');
    base.addColorStop(1, '#0C092E');
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, 1024, 1024);

    // Left blue/cyan illumination behind 3D Shield & Security Lock
    const leftGlow = ctx.createRadialGradient(200, 480, 16, 200, 480, 420);
    leftGlow.addColorStop(0, 'rgba(34, 211, 238, 0.28)');
    leftGlow.addColorStop(0.4, 'rgba(37, 99, 235, 0.2)');
    leftGlow.addColorStop(1, 'rgba(2, 6, 20, 0)');
    ctx.fillStyle = leftGlow;
    ctx.fillRect(0, 0, 1024, 1024);

    // Right violet/blue illumination behind 3D Hacker, Safety Badge & Lock
    const rightGlow = ctx.createRadialGradient(830, 480, 16, 830, 480, 430);
    rightGlow.addColorStop(0, 'rgba(139, 92, 246, 0.28)');
    rightGlow.addColorStop(0.45, 'rgba(59, 130, 246, 0.16)');
    rightGlow.addColorStop(1, 'rgba(2, 6, 20, 0)');
    ctx.fillStyle = rightGlow;
    ctx.fillRect(0, 0, 1024, 1024);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const CyberAuth3DScene: React.FC<{
  pointerRef: React.MutableRefObject<{ x: number; y: number; active: boolean }>;
  celebrateSignal: number;
}> = ({ pointerRef, celebrateSignal }) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const pulseRef = useRef<number>(0);
  const [webglReady, setWebglReady] = useState(true);

  useEffect(() => {
    if (celebrateSignal > 0) {
      pulseRef.current = 1.0;
    }
  }, [celebrateSignal]);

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

    const width = Math.max(320, container.clientWidth);
    const height = Math.max(480, container.clientHeight);

    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.setClearColor(0x020614, 1);

    container.innerHTML = '';
    container.appendChild(renderer.domElement);
    renderer.domElement.className = 'w-full h-full block';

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
      textures.push(t);
      return t;
    };

    scene.background = trackTex(createDarkNavyBackdropTexture());
    scene.fog = new THREE.FogExp2(0x03081a, 0.028);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 75);
    camera.position.set(0, 0.1, 9.2);

    // Blue, Cyan & Violet Cinematic Lighting
    const hemiLight = new THREE.HemisphereLight(0xe0f2fe, 0x0a0d2e, 1.05);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xf8fafc, 2.4);
    keyLight.position.set(5, 6, 7);
    scene.add(keyLight);

    const cyanLeftLight = new THREE.PointLight(0x22d3ee, 28, 22, 1.4);
    cyanLeftLight.position.set(-4.2, 1.2, 2.4);
    scene.add(cyanLeftLight);

    const blueBottomLight = new THREE.PointLight(0x2563eb, 24, 22, 1.4);
    blueBottomLight.position.set(0, -2.8, 2.2);
    scene.add(blueBottomLight);

    const violetRightLight = new THREE.PointLight(0x8b5cf6, 28, 22, 1.4);
    violetRightLight.position.set(4.2, 1.4, 2.4);
    scene.add(violetRightLight);

    // =========================================================================
    // 1. LEFT FLANK: 3D CYBER SHIELD + GLOWING SECURITY LOCK + SAFETY CHECK
    // =========================================================================
    const leftCluster = new THREE.Group();
    scene.add(leftCluster);

    const shieldGeo = trackGeo(
      new THREE.ExtrudeGeometry(createShieldProfile(0.84, 0.84), {
        depth: 0.14,
        bevelEnabled: true,
        bevelThickness: 0.045,
        bevelSize: 0.038,
        bevelSegments: 3,
      })
    );
    shieldGeo.center();
    const shieldMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x0a1e4d,
        emissive: 0x1d4ed8,
        emissiveIntensity: 0.52,
        metalness: 0.85,
        roughness: 0.15,
        clearcoat: 1.0,
      })
    );
    const shieldMesh = new THREE.Mesh(shieldGeo, shieldMat);
    leftCluster.add(shieldMesh);

    const shieldRimMesh = new THREE.Mesh(
      trackGeo(
        new THREE.ExtrudeGeometry(createShieldFrameShape(0.94, 0.82), {
          depth: 0.2,
          bevelEnabled: true,
          bevelThickness: 0.038,
          bevelSize: 0.03,
          bevelSegments: 3,
        })
      ).center(),
      trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x7dd3fc,
          emissive: 0x0ea5e9,
          emissiveIntensity: 1.05,
          metalness: 0.72,
          roughness: 0.16,
        })
      )
    );
    leftCluster.add(shieldRimMesh);

    // Central Safety Checkmark Badge on Left Shield
    const safetyCheckGeo = trackGeo(
      new THREE.ExtrudeGeometry(createCheckmarkShape(), {
        depth: 0.06,
        bevelEnabled: true,
        bevelThickness: 0.015,
        bevelSize: 0.015,
        bevelSegments: 2,
      })
    );
    safetyCheckGeo.center();
    const safetyCheckMesh = new THREE.Mesh(
      safetyCheckGeo,
      trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xe0f2fe,
          emissive: 0x22d3ee,
          emissiveIntensity: 1.15,
          metalness: 0.5,
          roughness: 0.15,
        })
      )
    );
    safetyCheckMesh.position.z = 0.16;
    leftCluster.add(safetyCheckMesh);

    // Orbiting Cyan Halo Ring on Left Shield
    const leftHalo = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(1.52, 0.014, 10, 72)),
      trackMat(
        new THREE.MeshBasicMaterial({
          color: 0x38bdf8,
          transparent: true,
          opacity: 0.6,
        })
      )
    );
    leftHalo.rotation.set(0.75, 0.25, 0);
    leftCluster.add(leftHalo);

    // =========================================================================
    // 2. FLOATING 3D GLOWING SECURITY LOCK (UPPER LEFT & LOWER RIGHT ACCENTS)
    // =========================================================================
    const buildSecurityLock = (accentColor: number, emissiveColor: number) => {
      const grp = new THREE.Group();
      const bodyGeo = trackGeo(
        new THREE.ExtrudeGeometry(createRoundedRectShape(0.46, 0.38, 0.08), {
          depth: 0.12,
          bevelEnabled: true,
          bevelThickness: 0.022,
          bevelSize: 0.02,
          bevelSegments: 2,
        })
      );
      bodyGeo.center();
      const body = new THREE.Mesh(
        bodyGeo,
        trackMat(
          new THREE.MeshPhysicalMaterial({
            color: accentColor,
            emissive: emissiveColor,
            emissiveIntensity: 0.85,
            metalness: 0.55,
            roughness: 0.12,
            clearcoat: 1.0,
          })
        )
      );
      const edges = new THREE.LineSegments(
        trackGeo(new THREE.EdgesGeometry(bodyGeo, 24)),
        trackMat(
          new THREE.LineBasicMaterial({
            color: 0xa5f3fc,
            transparent: true,
            opacity: 0.85,
          })
        )
      );
      edges.scale.setScalar(1.02);

      const shackleMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xe0f2fe,
          emissive: 0x22d3ee,
          emissiveIntensity: 1.05,
          metalness: 0.88,
          roughness: 0.12,
        })
      );
      const arc = new THREE.Mesh(
        trackGeo(new THREE.TorusGeometry(0.135, 0.032, 12, 28, Math.PI)),
        shackleMat
      );
      arc.position.set(0, 0.27, 0);
      const legL = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.032, 0.032, 0.13, 12)),
        shackleMat
      );
      legL.position.set(-0.135, 0.2, 0);
      const legR = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.032, 0.032, 0.13, 12)),
        shackleMat
      );
      legR.position.set(0.135, 0.2, 0);

      const keyhole = new THREE.Mesh(
        trackGeo(new THREE.CircleGeometry(0.044, 16)),
        trackMat(new THREE.MeshBasicMaterial({ color: 0xffffff }))
      );
      keyhole.position.set(0, 0.02, 0.085);

      grp.add(body, edges, arc, legL, legR, keyhole);
      return grp;
    };

    const lockAccentUpper = buildSecurityLock(0x38bdf8, 0x2563eb);
    scene.add(lockAccentUpper);

    const lockAccentLower = buildSecurityLock(0x818cf8, 0x6d28d9);
    scene.add(lockAccentLower);

    // =========================================================================
    // 3. RIGHT FLANK: 3D HACKER HOLOGRAM + SAFETY BARRIER RING + MINI SHIELD
    // =========================================================================
    const rightCluster = new THREE.Group();
    scene.add(rightCluster);

    // Stylized 3D Hooded Hacker Silhouette
    const hackerGeo = trackGeo(
      new THREE.ExtrudeGeometry(createHackerHoodShape(), {
        depth: 0.16,
        bevelEnabled: true,
        bevelThickness: 0.04,
        bevelSize: 0.03,
        bevelSegments: 3,
      })
    );
    hackerGeo.center();
    const hackerMesh = new THREE.Mesh(
      hackerGeo,
      trackMat(
        new THREE.MeshPhysicalMaterial({
          color: 0x1e1b4b,
          emissive: 0x5b21b6,
          emissiveIntensity: 0.65,
          metalness: 0.72,
          roughness: 0.2,
          clearcoat: 0.9,
        })
      )
    );
    rightCluster.add(hackerMesh);

    const hackerEdges = new THREE.LineSegments(
      trackGeo(new THREE.EdgesGeometry(hackerGeo, 20)),
      trackMat(
        new THREE.LineBasicMaterial({
          color: 0xc4b5fd,
          transparent: true,
          opacity: 0.78,
        })
      )
    );
    hackerEdges.scale.setScalar(1.015);
    rightCluster.add(hackerEdges);

    // Glowing Hacker Visor Slit
    const visorMesh = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(0.36, 0.055)),
      trackMat(
        new THREE.MeshBasicMaterial({
          color: 0x22d3ee,
        })
      )
    );
    visorMesh.position.set(0, 0.3, 0.13);
    rightCluster.add(visorMesh);

    // Protective Violet-Cyan Barrier Ring Surrounding Hacker Threat
    const rightBarrier = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(1.36, 0.015, 10, 72)),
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
    rightBarrier.rotation.set(-0.68, -0.3, 0);
    rightCluster.add(rightBarrier);

    // Floating Safety Icon Medallion (Mini Shield + Checkmark)
    const safetyBadgeGrp = new THREE.Group();
    const miniShieldMesh = new THREE.Mesh(
      trackGeo(
        new THREE.ExtrudeGeometry(createShieldProfile(0.4, 0.4), {
          depth: 0.08,
          bevelEnabled: true,
          bevelThickness: 0.02,
          bevelSize: 0.018,
          bevelSegments: 2,
        })
      ).center(),
      trackMat(
        new THREE.MeshPhysicalMaterial({
          color: 0x0ea5e9,
          emissive: 0x2563eb,
          emissiveIntensity: 0.85,
          metalness: 0.6,
          roughness: 0.14,
          clearcoat: 1.0,
        })
      )
    );
    const miniCheck = new THREE.Mesh(
      safetyCheckGeo,
      trackMat(new THREE.MeshBasicMaterial({ color: 0xe0f2fe }))
    );
    miniCheck.scale.setScalar(0.55);
    miniCheck.position.z = 0.075;
    safetyBadgeGrp.add(miniShieldMesh, miniCheck);
    scene.add(safetyBadgeGrp);

    // =========================================================================
    // 4. DIGITAL NETWORK CONNECTIONS & AMBIENT CYBER PARTICLES
    // =========================================================================
    const netGroup = new THREE.Group();
    netGroup.position.z = -1.6;
    scene.add(netGroup);

    const nodeCount = 34;
    const netNodes: THREE.Vector3[] = [];
    for (let i = 0; i < nodeCount; i++) {
      const angle = i * 2.39996;
      const r = 2.6 + (i % 4) * 1.15;
      netNodes.push(
        new THREE.Vector3(
          Math.cos(angle) * r * 1.35,
          Math.sin(angle) * r * 0.78,
          ((i % 5) - 2) * 0.65
        )
      );
    }

    const nodeMesh = new THREE.InstancedMesh(
      trackGeo(new THREE.SphereGeometry(0.055, 10, 10)),
      trackMat(
        new THREE.MeshBasicMaterial({
          color: 0x67e8f9,
          transparent: true,
          opacity: 0.82,
        })
      ),
      nodeCount
    );
    nodeMesh.frustumCulled = false;
    netNodes.forEach((pt, idx) => {
      _dummy.position.copy(pt);
      _dummy.scale.setScalar(idx % 3 === 0 ? 1.3 : 0.85);
      _dummy.updateMatrix();
      nodeMesh.setMatrixAt(idx, _dummy.matrix);
    });
    nodeMesh.instanceMatrix.needsUpdate = true;
    netGroup.add(nodeMesh);

    const linePositions: number[] = [];
    const edgePairs: Array<[THREE.Vector3, THREE.Vector3]> = [];
    for (let i = 0; i < nodeCount; i++) {
      for (let j = i + 1; j < nodeCount; j++) {
        if (netNodes[i].distanceTo(netNodes[j]) < 2.75) {
          edgePairs.push([netNodes[i], netNodes[j]]);
          linePositions.push(
            netNodes[i].x,
            netNodes[i].y,
            netNodes[i].z,
            netNodes[j].x,
            netNodes[j].y,
            netNodes[j].z
          );
        }
      }
    }
    const netLineGeo = trackGeo(new THREE.BufferGeometry());
    netLineGeo.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
    const netLines = new THREE.LineSegments(
      netLineGeo,
      trackMat(
        new THREE.LineBasicMaterial({
          color: 0x3b82f6,
          transparent: true,
          opacity: 0.34,
        })
      )
    );
    netGroup.add(netLines);

    // Animated Data Packets Traveling Along Digital Network
    const packetCount = Math.min(20, edgePairs.length);
    const packetMesh = new THREE.InstancedMesh(
      trackGeo(new THREE.SphereGeometry(0.04, 8, 8)),
      trackMat(
        new THREE.MeshBasicMaterial({
          color: 0xe0f2fe,
          transparent: true,
          opacity: 0.9,
        })
      ),
      Math.max(1, packetCount)
    );
    packetMesh.frustumCulled = false;
    const packetSeeds = Array.from({ length: Math.max(1, packetCount) }, (_, i) => ({
      edgeIndex: edgePairs.length > 0 ? (i * 2) % edgePairs.length : 0,
      speed: 0.24 + (i % 4) * 0.09,
      phase: (i * 0.41) % 1,
    }));
    netGroup.add(packetMesh);

    // Soft Ambient Particles
    const particleCount = 60;
    const particles = new THREE.InstancedMesh(
      trackGeo(new THREE.SphereGeometry(0.026, 8, 8)),
      trackMat(
        new THREE.MeshBasicMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0.6,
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
    const pSeeds = Array.from({ length: particleCount }, (_, i) => ({
      x: (((i * 0.754877) % 1) - 0.5) * 16.0,
      y: (((i * 0.56984) % 1) - 0.5) * 8.6,
      z: (((i * 0.38196) % 1) - 0.5) * 5.0 - 1.5,
      speed: 0.1 + (i % 4) * 0.035,
      scale: 0.55 + (i % 3) * 0.28,
    }));
    for (let i = 0; i < particleCount; i++) {
      particles.setColorAt(i, pColors[i % pColors.length]);
    }
    if (particles.instanceColor) particles.instanceColor.needsUpdate = true;
    scene.add(particles);

    const applyResponsivePlacement = (w: number) => {
      if (w < 768) {
        leftCluster.position.set(-2.2, 2.35, -1.2);
        leftCluster.scale.setScalar(0.62);
        rightCluster.position.set(2.2, 2.3, -1.3);
        rightCluster.scale.setScalar(0.62);
        lockAccentUpper.position.set(-2.3, -2.5, -1.0);
        lockAccentUpper.scale.setScalar(0.68);
        lockAccentLower.position.set(2.3, -2.5, -1.0);
        lockAccentLower.scale.setScalar(0.68);
        safetyBadgeGrp.position.set(0, 2.85, -1.6);
        safetyBadgeGrp.scale.setScalar(0.65);
      } else if (w < 1100) {
        leftCluster.position.set(-3.4, 0.25, -0.4);
        leftCluster.scale.setScalar(0.84);
        rightCluster.position.set(3.45, 0.2, -0.4);
        rightCluster.scale.setScalar(0.88);
        lockAccentUpper.position.set(-3.1, 2.05, 0.1);
        lockAccentUpper.scale.setScalar(0.82);
        lockAccentLower.position.set(3.25, -1.75, 0.15);
        lockAccentLower.scale.setScalar(0.85);
        safetyBadgeGrp.position.set(-3.3, -1.85, 0.15);
        safetyBadgeGrp.scale.setScalar(0.85);
      } else {
        leftCluster.position.set(-4.15, 0.15, -0.1);
        leftCluster.scale.setScalar(1.0);
        rightCluster.position.set(4.15, 0.18, -0.1);
        rightCluster.scale.setScalar(1.02);
        lockAccentUpper.position.set(-3.65, 2.1, 0.25);
        lockAccentUpper.scale.setScalar(0.95);
        lockAccentLower.position.set(3.85, -1.85, 0.25);
        lockAccentLower.scale.setScalar(0.95);
        safetyBadgeGrp.position.set(-3.8, -1.9, 0.25);
        safetyBadgeGrp.scale.setScalar(0.95);
      }
    };
    applyResponsivePlacement(width);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const handleResize = () => {
      if (!container) return;
      const w = Math.max(320, container.clientWidth);
      const h = Math.max(480, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      applyResponsivePlacement(w);
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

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

      pulseRef.current = THREE.MathUtils.damp(pulseRef.current, 0, 2.8, dt);
      const pulse = pulseRef.current;

      const ptr = pointerRef.current;
      tiltY = THREE.MathUtils.damp(tiltY, ptr.active ? ptr.x * 0.25 : 0, 4.0, dt);
      tiltX = THREE.MathUtils.damp(tiltX, ptr.active ? -ptr.y * 0.16 : 0, 4.0, dt);

      if (!prefersReduced) {
        leftCluster.rotation.y = 0.24 + Math.sin(elapsed * 0.65) * 0.14 + tiltY + pulse * 1.4;
        leftCluster.rotation.x = tiltX;
        leftHalo.rotation.z = elapsed * 0.42;

        rightCluster.rotation.y = -0.24 + Math.cos(elapsed * 0.6) * 0.14 + tiltY;
        rightCluster.rotation.x = tiltX;
        rightBarrier.rotation.z = -elapsed * 0.36;

        lockAccentUpper.rotation.y = elapsed * 0.55;
        lockAccentUpper.rotation.z = Math.sin(elapsed * 1.1) * 0.08;
        lockAccentLower.rotation.y = -elapsed * 0.5;
        lockAccentLower.rotation.z = Math.cos(elapsed * 1.1) * 0.08;

        safetyBadgeGrp.rotation.y = elapsed * 0.48;
        netGroup.rotation.z = elapsed * 0.035;
      }

      if (edgePairs.length > 0) {
        for (let i = 0; i < packetCount; i++) {
          const ps = packetSeeds[i];
          const [startNode, endNode] = edgePairs[ps.edgeIndex];
          const t = (ps.phase + elapsed * ps.speed) % 1;
          _vecC.copy(startNode).lerp(endNode, t);
          _dummy.position.copy(_vecC);
          _dummy.scale.setScalar(0.9 + Math.sin(t * Math.PI) * 0.5);
          _dummy.updateMatrix();
          packetMesh.setMatrixAt(i, _dummy.matrix);
        }
        packetMesh.instanceMatrix.needsUpdate = true;
      }

      for (let i = 0; i < particleCount; i++) {
        const p = pSeeds[i];
        const py = ((p.y + elapsed * p.speed + 4.3) % 8.6) - 4.3;
        _vecA.set(p.x + tiltY * 0.35, py, p.z);
        _dummy.position.copy(_vecA);
        _dummy.scale.setScalar(p.scale);
        _dummy.updateMatrix();
        particles.setMatrixAt(i, _dummy.matrix);
      }
      particles.instanceMatrix.needsUpdate = true;

      camera.position.x = THREE.MathUtils.damp(
        camera.position.x,
        ptr.active ? ptr.x * 0.32 : 0,
        3.5,
        dt
      );
      camera.position.y = THREE.MathUtils.damp(
        camera.position.y,
        0.1 + (ptr.active ? -ptr.y * 0.18 : 0),
        3.5,
        dt
      );
      _vecB.set(0, 0, 0);
      camera.lookAt(_vecB);

      renderer.render(scene, camera);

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
      resizeObserver.disconnect();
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
      <div className="absolute inset-0 bg-gradient-to-br from-[#020614] via-[#05102A] to-[#0C092E]" />
    );
  }

  return <div ref={mountRef} className="absolute inset-0 w-full h-full pointer-events-none" />;
};

interface AuthPageProps {
  initialMode?: 'login' | 'signup';
}

const GoogleLogoIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path
      fill="#4285F4"
      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.1.74-2.51 1.18-4.22 1.18-3.24 0-5.99-2.19-6.97-5.13H1.03v3.14C3.04 21.18 7.21 24 12 24Z"
    />
    <path
      fill="#FBBC05"
      d="M5.03 14.04c-.25-.74-.39-1.53-.39-2.34s.14-1.6.39-2.34V6.22H1.03C.37 7.53 0 9.01 0 11.7s.37 4.17 1.03 5.48l4-3.14Z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.8 0 3.41.62 4.68 1.83l3.51-3.51C18.07 1.19 15.3 0 12 0 7.21 0 3.04 2.82 1.03 6.22l4 3.14C6.01 6.94 8.76 4.75 12 4.75Z"
    />
  </svg>
);

function mapFirebaseAuthError(err: any, fallbackMessage: string): string {
  const code = String(err?.code || '');
  switch (code) {
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return 'Google sign-in popup was closed before completing. Please try again.';
    case 'auth/popup-blocked':
      return 'Your browser blocked the sign-in popup. Please allow popups for this site and try again.';
    case 'auth/unauthorized-domain':
      return 'This domain is not yet authorized in Firebase Authentication Settings. Add this domain in Firebase Console -> Authentication -> Settings -> Authorized domains.';
    case 'auth/operation-not-allowed':
      return 'Email/Password sign-in is not enabled in Firebase Authentication yet. Enable it in Firebase Console -> Authentication -> Sign-in method, or use Continue with Google.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Please switch to Login or use Continue with Google.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Invalid email or password. Please check your credentials and try again.';
    case 'auth/weak-password':
      return 'Password is too weak. Please choose at least 8 characters with letters and numbers.';
    case 'auth/too-many-requests':
      return 'Too many attempts detected. Please wait a moment before trying again.';
    case 'auth/network-request-failed':
      return 'Network error while connecting to authentication servers. Please check your connection.';
    case 'auth/account-exists-with-different-credential':
      return 'An account already exists with this email using a different sign-in method.';
    default:
      return err?.message || fallbackMessage;
  }
}

export const AuthPage: React.FC<AuthPageProps> = ({ initialMode = 'login' }) => {
  const { isFirebase, loginUser, setCurrentPage, t } = useApp();

  const [mode, setMode] = useState<'login' | 'signup' | 'forgot' | 'verify'>(initialMode);
  const [emailSelected, setEmailSelected] = useState<boolean>(false);

  // Sync mode whenever user navigates directly to login vs signup routes
  useEffect(() => {
    setMode(initialMode);
    setError(null);
    setSuccessMsg(null);
  }, [initialMode]);

  // If user is mid-email-verification in Firebase Auth, surface verification panel
  useEffect(() => {
    if (isFirebase && auth?.currentUser && !auth.currentUser.emailVerified) {
      const isPasswordAccount = auth.currentUser.providerData.some(
        (p) => p.providerId === 'password'
      );
      if (isPasswordAccount) {
        setPendingVerifyEmail(auth.currentUser.email || '');
        setMode('verify');
        setEmailSelected(true);
      }
    }
  }, [isFirebase]);

  const [email, setEmail] = useState<string>(() => {
    try {
      return localStorage.getItem(REMEMBER_EMAIL_KEY) || '';
    } catch {
      return '';
    }
  });
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState<boolean>(true);

  // Sign-Up fields
  const [fullName, setFullName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Pending email verification details
  const [pendingVerifyEmail, setPendingVerifyEmail] = useState('');
  const [pendingSignUpProfile, setPendingSignUpProfile] = useState<{
    displayName?: string;
    phoneNumber?: string;
  }>({});

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [celebrateSignal, setCelebrateSignal] = useState(0);

  const pointerRef = useRef({ x: 0, y: 0, active: false });

  const calculatePasswordStrength = (pwd: string) => {
    let score = 0;
    if (pwd.length >= 8) score += 1;
    if (/[A-Z]/.test(pwd)) score += 1;
    if (/[0-9]/.test(pwd)) score += 1;
    if (/[^A-Za-z0-9]/.test(pwd)) score += 1;
    return score;
  };

  const pwdScore = calculatePasswordStrength(password);
  const getStrengthMeta = () => {
    if (password.length === 0) return { label: t.auth.strengthNone, bar: 'bg-slate-600' };
    if (pwdScore <= 2) return { label: t.auth.strengthWeak, bar: 'bg-rose-500' };
    if (pwdScore === 3) return { label: t.auth.strengthModerate, bar: 'bg-amber-400' };
    return { label: t.auth.strengthStrong, bar: 'bg-emerald-400' };
  };

  const goToAuthPage = (targetMode: 'login' | 'signup') => {
    setError(null);
    setSuccessMsg(null);
    setMode(targetMode);
    setCurrentPage(targetMode);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
    pointerRef.current.x = Math.max(-1, Math.min(1, nx));
    pointerRef.current.y = Math.max(-1, Math.min(1, ny));
    pointerRef.current.active = true;
  };

  const handlePointerLeave = () => {
    pointerRef.current.active = false;
  };

  const isValidEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

  const persistRememberedEmail = (targetEmail: string) => {
    try {
      if (rememberMe && targetEmail.trim()) {
        localStorage.setItem(REMEMBER_EMAIL_KEY, targetEmail.trim());
      } else {
        localStorage.removeItem(REMEMBER_EMAIL_KEY);
      }
    } catch {
      // Ignore storage failures
    }
  };

  const handleGoogleAuth = async () => {
    setError(null);
    setSuccessMsg(null);
    setIsGoogleLoading(true);
    try {
      const profile = await signInWithGooglePopup(true);
      persistRememberedEmail(profile.email);
      loginUser(profile);
      setCelebrateSignal((s) => s + 1);
      setCurrentPage('home');
    } catch (err: any) {
      setError(mapFirebaseAuthError(err, 'Unable to sign in with Google. Please try again.'));
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const handleResendVerification = async () => {
    if (!auth?.currentUser) return;
    setError(null);
    setSuccessMsg(null);
    setIsLoading(true);
    try {
      await sendEmailVerification(auth.currentUser);
      setSuccessMsg(
        `A fresh verification link has been sent to ${auth.currentUser.email || pendingVerifyEmail}.`
      );
    } catch (err: any) {
      setError(
        mapFirebaseAuthError(err, 'Unable to resend verification email. Please wait and retry.')
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleCheckVerificationStatus = async () => {
    if (!auth?.currentUser) return;
    setError(null);
    setSuccessMsg(null);
    setIsLoading(true);
    try {
      await auth.currentUser.reload();
      if (!auth.currentUser.emailVerified) {
        setError(
          'Your email is not verified yet. Please click the verification link in your inbox (or spam folder), then tap Continue.'
        );
        return;
      }
      const profile = await getOrCreateUserProfile(auth.currentUser, {
        displayName: pendingSignUpProfile.displayName || auth.currentUser.displayName || undefined,
        phoneNumber: pendingSignUpProfile.phoneNumber,
        authProvider: 'password',
      });
      persistRememberedEmail(profile.email);
      loginUser(profile);
      setCelebrateSignal((s) => s + 1);
      setCurrentPage('home');
    } catch (err: any) {
      setError(mapFirebaseAuthError(err, 'Unable to verify status right now. Please try again.'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleSwitchVerificationAccount = async () => {
    if (auth) {
      await signOut(auth).catch(() => {});
    }
    setError(null);
    setSuccessMsg(null);
    setPendingVerifyEmail('');
    setMode('login');
    setEmailSelected(true);
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (!email.trim() || !isValidEmail(email)) {
      setError('Please enter a valid email address to reset your password.');
      return;
    }

    setIsLoading(true);
    try {
      if (isFirebase && auth) {
        await sendPasswordResetEmail(auth, email.trim());
        setSuccessMsg(
          `Password reset link sent to ${email.trim()}. Please check your inbox.`
        );
      } else {
        setError('Password reset requires live Firebase Authentication.');
      }
      setCelebrateSignal((s) => s + 1);
    } catch (err: any) {
      setError(
        mapFirebaseAuthError(err, 'Unable to send password reset email. Please try again.')
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    const trimmedEmail = email.trim();

    if (mode === 'signup') {
      const trimmedName = fullName.trim();
      const digitsOnlyPhone = phoneNumber.replace(/\D/g, '');

      if (trimmedName.length < 2) {
        setError('Please enter your full name (at least 2 characters).');
        return;
      }
      if (!trimmedEmail || !isValidEmail(trimmedEmail)) {
        setError('Please enter a valid email address.');
        return;
      }
      if (digitsOnlyPhone.length < 10 || digitsOnlyPhone.length > 15) {
        setError('Please enter a valid 10 to 15 digit phone number.');
        return;
      }
      if (password.length < 8) {
        setError(t.auth.errPwdLength);
        return;
      }
      if (pwdScore < 2) {
        setError(t.auth.errPwdWeak);
        return;
      }
      if (password !== confirmPassword) {
        setError(t.auth.errPwdMatch);
        return;
      }
    } else {
      if (!trimmedEmail || !password) {
        setError(t.auth.errRequired);
        return;
      }
      if (!isValidEmail(trimmedEmail)) {
        setError('Please enter a valid email address.');
        return;
      }
      if (password.length < 6) {
        setError('Password must be at least 6 characters.');
        return;
      }
    }

    setIsLoading(true);

    try {
      if (isFirebase && auth) {
        await applyAuthPersistence(true);

        if (mode === 'login') {
          let userCredential;
          try {
            userCredential = await signInWithEmailAndPassword(auth, trimmedEmail, password);
          } catch (loginErr: any) {
            // Preserve pre-existing local accounts by migrating exact credential match into Firebase Auth
            const legacyCode = String(loginErr?.code || '');
            if (legacyCode === 'auth/user-not-found' || legacyCode === 'auth/invalid-credential') {
              const legacyMatch = readLocalAccounts().find(
                (acc) =>
                  acc.email.toLowerCase() === trimmedEmail.toLowerCase() &&
                  acc.password === password
              );
              if (legacyMatch) {
                userCredential = await createUserWithEmailAndPassword(
                  auth,
                  trimmedEmail,
                  password
                );
                await updateProfile(userCredential.user, {
                  displayName: legacyMatch.fullName,
                }).catch(() => {});
                setPendingSignUpProfile({
                  displayName: legacyMatch.fullName,
                  phoneNumber: legacyMatch.mobile,
                });
              } else {
                throw loginErr;
              }
            } else {
              throw loginErr;
            }
          }

          if (!userCredential.user.emailVerified) {
            await sendEmailVerification(userCredential.user).catch(() => {});
            setPendingVerifyEmail(userCredential.user.email || trimmedEmail);
            setMode('verify');
            setSuccessMsg(
              `Verification link sent to ${userCredential.user.email || trimmedEmail}. Please verify your email before continuing.`
            );
            return;
          }

          const profile = await getOrCreateUserProfile(userCredential.user, {
            authProvider: 'password',
          });
          persistRememberedEmail(trimmedEmail);
          loginUser(profile);
          setCelebrateSignal((s) => s + 1);
          setCurrentPage('home');
        } else {
          const userCredential = await createUserWithEmailAndPassword(
            auth,
            trimmedEmail,
            password
          );
          await updateProfile(userCredential.user, { displayName: fullName.trim() }).catch(
            () => {}
          );
          await sendEmailVerification(userCredential.user).catch(() => {});
          setPendingSignUpProfile({
            displayName: fullName.trim(),
            phoneNumber: phoneNumber.trim(),
          });
          setPendingVerifyEmail(userCredential.user.email || trimmedEmail);
          persistRememberedEmail(trimmedEmail);
          setMode('verify');
          setSuccessMsg(
            `Account created! We sent a verification link to ${trimmedEmail}. Please verify your email to access your dashboard.`
          );
          setCelebrateSignal((s) => s + 1);
        }
      } else {
        const accounts = readLocalAccounts();
        const existingIndex = accounts.findIndex(
          (acc) => acc.email.toLowerCase() === trimmedEmail.toLowerCase()
        );

        if (mode === 'signup') {
          if (existingIndex !== -1) {
            setError('An account with this email already exists. Please log in instead.');
            return;
          }
          const newAccount: LocalAccountRecord = {
            fullName: fullName.trim(),
            email: trimmedEmail,
            mobile: phoneNumber.trim(),
            password,
            createdAt: Date.now(),
          };
          saveLocalAccounts([newAccount, ...accounts]);
          persistRememberedEmail(trimmedEmail);
          loginUser({
            uid: `local-${newAccount.createdAt}`,
            email: trimmedEmail,
            displayName: fullName.trim(),
            createdAt: newAccount.createdAt,
            stats: {
              totalQuizzesAttempted: 0,
              totalQuestionsAnswered: 0,
              correctAnswers: 0,
              accuracyPercentage: 0,
              scamsScanned: 0,
              threatReadinessLevel: 'Cyber Recruit (Level 1)',
            },
            weakTopics: [],
            strongTopics: [],
          });
          setCelebrateSignal((s) => s + 1);
          setCurrentPage('home');
        } else {
          if (existingIndex === -1) {
            setError('No account found for this email. Please sign up first.');
            return;
          }
          const existing = accounts[existingIndex];
          if (existing.password !== password) {
            setError('Incorrect password for this email. Please try again.');
            return;
          }
          persistRememberedEmail(trimmedEmail);
          loginUser({
            uid: `local-${existing.createdAt}`,
            email: existing.email,
            displayName: existing.fullName,
            createdAt: existing.createdAt,
            stats: {
              totalQuizzesAttempted: 0,
              totalQuestionsAnswered: 0,
              correctAnswers: 0,
              accuracyPercentage: 0,
              scamsScanned: 0,
              threatReadinessLevel: 'Cyber Recruit (Level 1)',
            },
            weakTopics: [],
            strongTopics: [],
          });
          setCelebrateSignal((s) => s + 1);
          setCurrentPage('home');
        }
      }
    } catch (err: any) {
      setError(mapFirebaseAuthError(err, t.auth.errAuthFailed));
    } finally {
      setIsLoading(false);
    }
  };

  const strengthMeta = getStrengthMeta();
  const isFormBusy = isLoading || isGoogleLoading;

  return (
    <section
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative min-h-screen w-full overflow-hidden bg-[#020614] text-slate-100 cyber-dark flex items-center justify-center px-4 sm:px-6 pt-24 pb-12"
    >
      {/* Fixed Top-Left CyberShield Logo & Name */}
      <button
        type="button"
        onClick={() => {
          setCurrentPage('home');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        className="fixed top-5 left-5 sm:top-7 sm:left-8 z-30 flex items-center gap-3 text-left group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 rounded-xl"
      >
        <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-blue-500/30 via-cyan-400/20 to-violet-500/25 border border-cyan-300/40 shadow-[0_0_24px_rgba(34,211,238,0.28),inset_0_1px_0_rgba(255,255,255,0.25)] flex items-center justify-center shrink-0">
          <Shield className="w-5 h-5 text-cyan-300" />
        </div>
        <span
          style={{ fontFamily: "'Syne', sans-serif" }}
          className="text-xl sm:text-2xl font-extrabold tracking-tight bg-gradient-to-r from-white via-sky-200 to-cyan-300 bg-clip-text text-transparent"
        >
          CyberShield
        </span>
      </button>

      {/* Top-Right Return to Homepage */}
      <button
        type="button"
        onClick={() => {
          setCurrentPage('home');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        className="fixed top-5 right-5 sm:top-7 sm:right-8 z-30 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#071638]/75 hover:bg-[#0D2254] border border-blue-400/25 hover:border-cyan-300/60 text-xs sm:text-sm font-semibold text-sky-100 hover:text-white transition-all cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4 text-cyan-300" />
        <span>Home</span>
      </button>

      {/* Full-Canvas 3D Cyber Shields, Hacker, Security Locks, Networks & Safety Icons */}
      <CyberAuth3DScene pointerRef={pointerRef} celebrateSignal={celebrateSignal} />

      {/* Center Glassmorphism Card */}
      <div className="relative z-10 w-full max-w-md sm:max-w-lg animate-fadeIn">
        <div className="rounded-3xl p-6 sm:p-8 bg-gradient-to-br from-[#0B193D]/80 via-[#06102B]/86 to-[#120B33]/84 border border-sky-300/25 shadow-[inset_0_1px_0_rgba(186,230,253,0.28),0_32px_88px_rgba(1,3,12,0.9),0_0_52px_rgba(59,130,246,0.2)] space-y-5">
          {/* Heading */}
          <div className="space-y-1.5 text-center">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              {mode === 'verify'
                ? 'Verify Your Email'
                : mode === 'forgot'
                  ? 'Reset Password'
                  : mode === 'signup'
                    ? 'Create Your Account'
                    : 'Welcome Back'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300">
              {mode === 'verify'
                ? 'Complete email verification to activate your CyberShield account.'
                : mode === 'forgot'
                  ? 'Enter your registered email to receive recovery instructions.'
                  : mode === 'signup'
                    ? 'Choose how you would like to create your CyberShield account.'
                    : 'Sign in with Google or your email address to access CyberShield.'}
            </p>
          </div>

          {/* Login & Sign-Up Mode Tabs */}
          {(mode === 'login' || mode === 'signup') && (
            <div className="grid grid-cols-2 p-1 rounded-2xl bg-[#03091B]/85 border border-blue-400/20">
              <button
                type="button"
                onClick={() => goToAuthPage('login')}
                className={`py-2.5 text-xs sm:text-sm font-bold rounded-xl transition-all duration-200 cursor-pointer whitespace-nowrap ${
                  mode === 'login'
                    ? 'bg-gradient-to-r from-[#2563EB] via-[#0EA5E9] to-[#7C3AED] text-white shadow-[0_6px_18px_rgba(37,99,235,0.35),inset_0_1px_0_rgba(255,255,255,0.25)]'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => goToAuthPage('signup')}
                className={`py-2.5 text-xs sm:text-sm font-bold rounded-xl transition-all duration-200 cursor-pointer whitespace-nowrap ${
                  mode === 'signup'
                    ? 'bg-gradient-to-r from-[#2563EB] via-[#0EA5E9] to-[#7C3AED] text-white shadow-[0_6px_18px_rgba(124,58,237,0.35),inset_0_1px_0_rgba(255,255,255,0.25)]'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Sign Up
              </button>
            </div>
          )}

          {/* Error & Success Feedback */}
          {error && (
            <div
              role="alert"
              className="p-3.5 rounded-xl bg-rose-500/15 border border-rose-400/35 text-xs sm:text-sm text-rose-200 flex items-start gap-2.5 animate-fadeIn"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-300" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div
              role="status"
              className="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-400/35 text-xs sm:text-sm text-emerald-200 flex items-start gap-2.5 animate-fadeIn"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-300" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* EMAIL VERIFICATION VIEW */}
          {mode === 'verify' ? (
            <div className="space-y-4 animate-fadeIn">
              <div className="p-4 rounded-2xl bg-[#03091B]/80 border border-cyan-400/25 space-y-2 text-center">
                <div className="w-11 h-11 mx-auto rounded-2xl bg-cyan-500/15 border border-cyan-300/35 flex items-center justify-center text-cyan-300">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <p className="text-xs sm:text-sm text-slate-200">
                  We sent a verification link to{' '}
                  <span className="font-semibold text-cyan-300 break-all">
                    {pendingVerifyEmail || email}
                  </span>
                </p>
                <p className="text-xs text-slate-400">
                  Open the link in your inbox (check Spam/Promotions if needed), then click Continue below.
                </p>
              </div>

              <button
                type="button"
                onClick={handleCheckVerificationStatus}
                disabled={isFormBusy}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#2563EB] via-[#0EA5E9] to-[#7C3AED] hover:from-[#3B82F6] hover:via-[#22D3EE] hover:to-[#8B5CF6] disabled:opacity-60 text-white font-bold text-sm shadow-[0_12px_32px_rgba(37,99,235,0.42)] transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{isLoading ? 'Checking...' : "I've Verified — Continue"}</span>
              </button>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={handleResendVerification}
                  disabled={isFormBusy}
                  className="py-2.5 px-3 rounded-xl bg-[#03091B]/80 hover:bg-[#0D2254]/80 border border-blue-400/25 text-xs font-semibold text-cyan-200 inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Resend Email</span>
                </button>

                <button
                  type="button"
                  onClick={handleSwitchVerificationAccount}
                  disabled={isFormBusy}
                  className="py-2.5 px-3 rounded-xl bg-[#03091B]/80 hover:bg-[#0D2254]/80 border border-blue-400/25 text-xs font-semibold text-slate-300 hover:text-white inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Use Different Email</span>
                </button>
              </div>
            </div>
          ) : mode === 'forgot' ? (
            /* FORGOT PASSWORD VIEW */
            <form onSubmit={handleForgotSubmit} noValidate className="space-y-4 animate-fadeIn">
              <div>
                <label
                  htmlFor="forgot-email"
                  className="block text-xs font-semibold text-sky-100/90 mb-1.5"
                >
                  Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-cyan-300/80 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="forgot-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#03091B]/85 border border-blue-400/25 text-white placeholder-slate-400 text-sm focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/25 transition-all"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isFormBusy}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-[#2563EB] via-[#0EA5E9] to-[#7C3AED] hover:from-[#3B82F6] hover:to-[#8B5CF6] disabled:opacity-60 text-white font-bold text-sm shadow-[0_12px_30px_rgba(37,99,235,0.4)] hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <KeyRound className="w-4 h-4" />
                <span>{isLoading ? 'Sending...' : 'Send Reset Link'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setEmailSelected(true);
                  setError(null);
                  setSuccessMsg(null);
                }}
                className="w-full py-2 text-xs sm:text-sm font-semibold text-cyan-300 hover:text-cyan-200 inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Login</span>
              </button>
            </form>
          ) : (
            /* TWO AUTHENTICATION OPTIONS: GOOGLE & EMAIL */
            <div className="space-y-4">
              {/* Option 1: Continue with Google */}
              <button
                type="button"
                onClick={handleGoogleAuth}
                disabled={isFormBusy}
                className="w-full py-3.5 px-4 rounded-xl bg-white hover:bg-slate-100 disabled:opacity-60 text-slate-900 font-bold text-sm shadow-[0_10px_28px_rgba(15,23,42,0.45)] hover:-translate-y-0.5 transition-all flex items-center justify-center gap-3 cursor-pointer"
              >
                <GoogleLogoIcon className="w-5 h-5 shrink-0" />
                <span>{isGoogleLoading ? 'Connecting with Google...' : 'Continue with Google'}</span>
              </button>

              {/* Divider */}
              <div className="relative flex items-center py-1">
                <div className="flex-grow border-t border-sky-300/15" />
                <span className="px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  or
                </span>
                <div className="flex-grow border-t border-sky-300/15" />
              </div>

              {/* Option 2: Continue with Email */}
              {!emailSelected ? (
                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    setSuccessMsg(null);
                    setEmailSelected(true);
                  }}
                  disabled={isFormBusy}
                  className="w-full py-3.5 px-4 rounded-xl bg-[#071638]/85 hover:bg-[#0D2254] border border-cyan-400/35 hover:border-cyan-300/70 disabled:opacity-60 text-white font-bold text-sm shadow-[0_10px_28px_rgba(6,182,212,0.16)] hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2.5 cursor-pointer"
                >
                  <Mail className="w-4 h-4 text-cyan-300 shrink-0" />
                  <span>Continue with Email</span>
                </button>
              ) : (
                <form
                  key={mode}
                  onSubmit={handleAuthSubmit}
                  noValidate
                  className="space-y-4 animate-fadeIn"
                >
                  {mode === 'signup' && (
                    <div>
                      <label
                        htmlFor="auth-fullname"
                        className="block text-xs font-semibold text-sky-100/90 mb-1.5"
                      >
                        Full Name
                      </label>
                      <div className="relative">
                        <User className="w-4 h-4 text-cyan-300/80 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          id="auth-fullname"
                          type="text"
                          autoComplete="name"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="Enter your full name"
                          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#03091B]/85 border border-blue-400/25 text-white placeholder-slate-400 text-sm focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/25 transition-all"
                        />
                      </div>
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="auth-email"
                      className="block text-xs font-semibold text-sky-100/90 mb-1.5"
                    >
                      Email
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-cyan-300/80 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        id="auth-email"
                        type="email"
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#03091B]/85 border border-blue-400/25 text-white placeholder-slate-400 text-sm focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/25 transition-all"
                      />
                    </div>
                  </div>

                  {mode === 'signup' && (
                    <div>
                      <label
                        htmlFor="auth-phone"
                        className="block text-xs font-semibold text-sky-100/90 mb-1.5"
                      >
                        Phone Number
                      </label>
                      <div className="relative">
                        <Phone className="w-4 h-4 text-cyan-300/80 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          id="auth-phone"
                          type="tel"
                          autoComplete="tel"
                          value={phoneNumber}
                          onChange={(e) => setPhoneNumber(e.target.value)}
                          placeholder="+91 98765 43210"
                          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#03091B]/85 border border-blue-400/25 text-white placeholder-slate-400 text-sm focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/25 transition-all"
                        />
                      </div>
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="auth-password"
                      className="block text-xs font-semibold text-sky-100/90 mb-1.5"
                    >
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-cyan-300/80 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        id="auth-password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full pl-10 pr-11 py-2.5 rounded-xl bg-[#03091B]/85 border border-blue-400/25 text-white placeholder-slate-400 text-sm focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/25 transition-all"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-cyan-300 transition-colors cursor-pointer"
                      >
                        {showPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>

                    {mode === 'signup' && password.length > 0 && (
                      <div className="mt-2 space-y-1">
                        <div className="flex justify-between text-[11px] font-medium text-slate-300">
                          <span>
                            {t.auth.strengthPrefix} {strengthMeta.label}
                          </span>
                          <span className="tabular-nums">
                            {password.length}/8+ {t.auth.charsSuffix}
                          </span>
                        </div>
                        <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                          <div
                            className={`h-full transition-all duration-300 ${strengthMeta.bar}`}
                            style={{ width: `${(pwdScore / 4) * 100}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {mode === 'signup' && (
                    <div>
                      <label
                        htmlFor="auth-confirm-password"
                        className="block text-xs font-semibold text-sky-100/90 mb-1.5"
                      >
                        Confirm Password
                      </label>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-cyan-300/80 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          id="auth-confirm-password"
                          type={showConfirmPassword ? 'text' : 'password'}
                          autoComplete="new-password"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full pl-10 pr-11 py-2.5 rounded-xl bg-[#03091B]/85 border border-blue-400/25 text-white placeholder-slate-400 text-sm focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/25 transition-all"
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword((prev) => !prev)}
                          aria-label={
                            showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'
                          }
                          className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-cyan-300 transition-colors cursor-pointer"
                        >
                          {showConfirmPassword ? (
                            <EyeOff className="w-4 h-4" />
                          ) : (
                            <Eye className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                      {confirmPassword.length > 0 && password !== confirmPassword && (
                        <p className="mt-1 text-[11px] font-medium text-rose-300">
                          Passwords do not match yet.
                        </p>
                      )}
                    </div>
                  )}

                  {mode === 'login' && (
                    <div className="flex items-center justify-between gap-3 pt-0.5">
                      <label className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-slate-300 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={rememberMe}
                          onChange={(e) => setRememberMe(e.target.checked)}
                          className="w-4 h-4 rounded border-blue-400/40 bg-[#03091B] text-cyan-400 focus:ring-cyan-400 cursor-pointer"
                        />
                        <span>Remember Me</span>
                      </label>

                      <button
                        type="button"
                        onClick={() => {
                          setMode('forgot');
                          setError(null);
                          setSuccessMsg(null);
                        }}
                        className="text-xs sm:text-sm font-semibold text-cyan-300 hover:text-cyan-200 hover:underline transition-colors cursor-pointer"
                      >
                        Forgot Password?
                      </button>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isFormBusy}
                    className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#2563EB] via-[#0EA5E9] to-[#7C3AED] hover:from-[#3B82F6] hover:via-[#22D3EE] hover:to-[#8B5CF6] disabled:opacity-60 text-white font-bold text-sm shadow-[0_12px_32px_rgba(37,99,235,0.42),inset_0_1px_0_rgba(255,255,255,0.28)] hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                  >
                    <span>
                      {isLoading
                        ? t.auth.authenticatingBtn
                        : mode === 'login'
                          ? 'Login'
                          : 'Sign Up'}
                    </span>
                    {!isLoading && <ArrowRight className="w-4 h-4" />}
                  </button>
                </form>
              )}
            </div>
          )}

          {/* Footer Link Between Login & Sign-Up */}
          {(mode === 'login' || mode === 'signup') && (
            <div className="pt-3 border-t border-sky-300/15 flex items-center justify-center text-xs">
              <button
                type="button"
                onClick={() => goToAuthPage(mode === 'login' ? 'signup' : 'login')}
                className="text-slate-300 hover:text-cyan-200 font-medium cursor-pointer"
              >
                {mode === 'login'
                  ? "Don't have an account? Sign Up"
                  : 'Already have an account? Login'}
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

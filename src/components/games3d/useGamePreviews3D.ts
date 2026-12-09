import { useEffect, type MutableRefObject } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { CyberGamePageId } from '../../data/cyberGamesData';
import {
  animateHeroLimbs,
  buildCheckpointPad,
  buildCollectibleModel,
  buildCyberHeroModel,
  buildMalwareMonsterModel,
  buildStarfighterModel,
  createBuildingFacadeTexture,
  createGridFloorTexture,
  detectSoftwareGl,
  disposeSceneResources,
  setupCyberLighting,
} from './threeHelpers';

interface PreviewSceneEntry {
  id: CyberGamePageId;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  update: (elapsed: number) => void;
}

export function useGamePreviews3D(
  canvasRefs: MutableRefObject<Partial<Record<CyberGamePageId, HTMLCanvasElement | null>>>,
  hoveredIdRef: MutableRefObject<CyberGamePageId | null>
) {
  useEffect(() => {
    const isSoftwareGl = detectSoftwareGl();
    const W = 400;
    const H = 225;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: !isSoftwareGl, powerPreference: 'high-performance' });
    } catch {
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(1);
    renderer.setSize(W, H, false);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    const maxAniso = Math.min(4, renderer.capabilities.getMaxAnisotropy() || 1);
    const entries: PreviewSceneEntry[] = [];

    const makeScene = (bg: number, fogDensity = 0.018): { scene: THREE.Scene; camera: THREE.PerspectiveCamera } => {
      const scene = new THREE.Scene();
      scene.background = new THREE.Color(bg);
      scene.fog = new THREE.FogExp2(bg, fogDensity);
      scene.environment = envTex;
      setupCyberLighting(scene, { shadowBounds: 18 });
      const camera = new THREE.PerspectiveCamera(50, W / H, 0.1, 140);
      return { scene, camera };
    };

    // 1. Cyber World Adventure preview
    {
      const { scene, camera } = makeScene(0x050a1e, 0.02);
      const grid = createGridFloorTexture('#071029', '#22d3ee', '#1e293b', maxAniso, 10);
      const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(34, 34),
        new THREE.MeshStandardMaterial({ map: grid, roughness: 0.65 })
      );
      floor.rotation.x = -Math.PI / 2;
      scene.add(floor);

      const facade = createBuildingFacadeTexture('#0b1536', '#38bdf8', '#a855f7', maxAniso);
      const b1 = new THREE.Mesh(new THREE.BoxGeometry(3.8, 10, 3.8), new THREE.MeshStandardMaterial({ map: facade }));
      b1.position.set(-5.5, 5, -5);
      const b2 = new THREE.Mesh(new THREE.BoxGeometry(4.2, 13, 4.2), new THREE.MeshStandardMaterial({ map: facade }));
      b2.position.set(5.5, 6.5, -6);
      scene.add(b1, b2);

      const hero = buildCyberHeroModel({ style: 'operative', accentColor: 0x22d3ee });
      hero.root.position.set(-1.2, 0, 1.5);
      hero.root.rotation.y = 0.45;
      scene.add(hero.root);

      const key = buildCollectibleModel('key', 0x38bdf8);
      key.position.set(2.1, 0.2, 0.5);
      const pad = buildCheckpointPad(0x10b981);
      pad.position.set(0, 0, -2.5);
      scene.add(key, pad);

      entries.push({
        id: 'game-cyber-world',
        scene,
        camera,
        update: (t) => {
          animateHeroLimbs(hero, 0.85, t, false);
          key.rotation.y = t * 2.2;
          pad.rotation.y = t * 0.9;
          camera.position.set(Math.sin(t * 0.45) * 8.5, 4.8, Math.cos(t * 0.45) * 9.5);
          camera.lookAt(0, 1.8, -1);
        },
      });
    }

    // 2. Malware Monster Battle preview
    {
      const { scene, camera } = makeScene(0x090418, 0.022);
      const grid = createGridFloorTexture('#0c0721', '#a855f7', '#312e81', maxAniso, 8);
      const arena = new THREE.Mesh(
        new THREE.CylinderGeometry(11, 11.5, 0.5, 28),
        new THREE.MeshStandardMaterial({ map: grid, roughness: 0.45 })
      );
      arena.position.y = -0.25;
      scene.add(arena);

      const hero = buildCyberHeroModel({ style: 'knight', accentColor: 0x22d3ee });
      hero.root.position.set(-2.5, 0, 2.2);
      hero.root.rotation.y = 2.3;
      hero.shieldMesh.visible = true;
      scene.add(hero.root);

      const boss = buildMalwareMonsterModel('boss', 0xf43f5e);
      boss.position.set(2.2, 0, -2.0);
      boss.rotation.y = -0.7;
      scene.add(boss);

      const ring = new THREE.Mesh(
        new THREE.RingGeometry(1.4, 2.0, 28),
        new THREE.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.65, side: THREE.DoubleSide })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(2.2, 0.12, -2.0);
      scene.add(ring);

      entries.push({
        id: 'game-malware-arena',
        scene,
        camera,
        update: (t) => {
          animateHeroLimbs(hero, 0.5, t, false);
          hero.shieldMesh.rotation.y = t * 2.5;
          boss.position.y = Math.sin(t * 3) * 0.25;
          const s = 1 + ((t * 1.4) % 2.4);
          ring.scale.setScalar(s);
          (ring.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 0.8 - s * 0.22);
          camera.position.set(Math.sin(t * 0.5) * 9.5, 4.6, Math.cos(t * 0.5) * 9.5);
          camera.lookAt(0, 1.8, 0);
        },
      });
    }

    // 3. Digital Money Rescue preview
    {
      const { scene, camera } = makeScene(0x040b1d, 0.02);
      const grid = createGridFloorTexture('#06102b', '#3b82f6', '#1e3a8a', maxAniso, 8);
      const deck = new THREE.Mesh(
        new THREE.BoxGeometry(14, 0.7, 12),
        new THREE.MeshStandardMaterial({ map: grid, roughness: 0.45 })
      );
      deck.position.y = -0.35;
      scene.add(deck);

      const hero = buildCyberHeroModel({ style: 'ranger', accentColor: 0x38bdf8 });
      hero.root.position.set(-2.4, 0, 1.6);
      hero.root.rotation.y = 1.4;
      scene.add(hero.root);

      const thief = buildMalwareMonsterModel('thief', 0xfacc15);
      thief.position.set(2.2, 0, -0.5);
      thief.rotation.y = 1.2;
      scene.add(thief);

      const c1 = buildCollectibleModel('coin', 0xfacc15);
      c1.position.set(0, 0.2, 0.5);
      const c2 = buildCollectibleModel('coin', 0xfacc15);
      c2.position.set(0.8, 0.2, -1.6);
      scene.add(c1, c2);

      entries.push({
        id: 'game-money-rescue',
        scene,
        camera,
        update: (t) => {
          animateHeroLimbs(hero, 1.0, t, false);
          thief.position.x = 2.0 + Math.sin(t * 2) * 1.1;
          c1.rotation.y = t * 3;
          c2.rotation.y = -t * 3;
          camera.position.set(Math.sin(t * 0.4) * 8.5, 4.5, Math.cos(t * 0.4) * 9);
          camera.lookAt(0, 1.4, 0);
        },
      });
    }

    // 4. Data Core Mission preview
    {
      const { scene, camera } = makeScene(0x020515, 0.01);
      const planet = new THREE.Mesh(
        new THREE.SphereGeometry(3.2, 20, 16),
        new THREE.MeshStandardMaterial({ color: 0x0ea5e9, emissive: 0x0369a1, emissiveIntensity: 0.35 })
      );
      planet.position.set(-4.5, 1.5, -7.5);
      const pRing = new THREE.Mesh(
        new THREE.TorusGeometry(4.8, 0.16, 8, 30),
        new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x22d3ee, emissiveIntensity: 0.9 })
      );
      pRing.rotation.x = Math.PI * 0.42;
      planet.add(pRing);
      scene.add(planet);

      const ship = buildStarfighterModel(0x22d3ee);
      ship.root.position.set(0.8, 0.4, 1.8);
      scene.add(ship.root);

      const cry = buildCollectibleModel('crystal', 0x22d3ee);
      cry.position.set(3.2, -0.5, -2.5);
      scene.add(cry);

      entries.push({
        id: 'game-data-core',
        scene,
        camera,
        update: (t) => {
          planet.rotation.y = t * 0.35;
          ship.root.rotation.z = Math.sin(t * 1.8) * 0.32;
          ship.root.rotation.y = -0.35 + Math.cos(t * 1.1) * 0.15;
          ship.root.position.y = 0.4 + Math.sin(t * 2.4) * 0.25;
          cry.rotation.y = t * 2.4;
          camera.position.set(Math.sin(t * 0.35) * 7.5, 3.0, 9.0);
          camera.lookAt(0, 0.5, -1.5);
        },
      });
    }

    let active = true;
    let timerId = 0;
    let rafId = 0;
    const startMs = performance.now();
    let swIdx = 0;

    const renderEntry = (entry: PreviewSceneEntry, elapsed: number) => {
      const targetCanvas = canvasRefs.current[entry.id];
      if (!targetCanvas) return;
      entry.update(elapsed);
      renderer.render(entry.scene, entry.camera);
      const ctx = targetCanvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(renderer.domElement, 0, 0, targetCanvas.width, targetCanvas.height);
      }
    };

    // Initial render for all remaining preview scenes immediately
    entries.forEach((e, i) => renderEntry(e, i * 0.7));

    if (isSoftwareGl) {
      const tickSw = () => {
        if (!active) return;
        const elapsed = (performance.now() - startMs) / 1000;
        const entry = entries[swIdx % entries.length];
        swIdx++;
        renderEntry(entry, elapsed);
        timerId = window.setTimeout(tickSw, 120);
      };
      timerId = window.setTimeout(tickSw, 140);
    } else {
      let lastDraw = 0;
      const tickGpu = (now: number) => {
        if (!active) return;
        rafId = requestAnimationFrame(tickGpu);
        if (now - lastDraw < 33) return; // Smooth ~30fps shared across 5 previews
        lastDraw = now;
        const elapsed = (now - startMs) / 1000;
        const hovered = hoveredIdRef.current;
        for (const e of entries) {
          const speedBoost = hovered === e.id ? elapsed * 1.45 : elapsed;
          renderEntry(e, speedBoost);
        }
      };
      rafId = requestAnimationFrame(tickGpu);
    }

    return () => {
      active = false;
      cancelAnimationFrame(rafId);
      window.clearTimeout(timerId);
      for (const e of entries) {
        disposeSceneResources(e.scene);
      }
      envTex.dispose();
      renderer.dispose();
    };
  }, [canvasRefs, hoveredIdRef]);
}

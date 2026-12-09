import React, { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { useApp } from '../../context/AppContext';
import {
  consumePendingGameConfig,
  CYBER_GAMES_CATALOG,
  DIFFICULTY_CONFIGS,
  GAMES_PROGRESS_EVENT,
  getStageMissionSpec,
  loadGamesProgress,
  MAX_SAFE_LEVEL,
  recordLevelAttemptDefeat,
  recordLevelCompletion,
  setSelectedDifficultyPref,
  toggleGamesMuted,
  type AchievementBadgeDef,
  type CyberLevelNumber,
  type GameDifficulty,
} from '../../data/cyberGamesData';
import {
  GameShell3D,
  type GamePhase,
  type HudSnapshot,
  type PlayerInputState,
} from '../../components/games3d/GameShell3D';
import { cyber3dAudio } from '../../components/games3d/audio3d';
import {
  animateHeroLimbs,
  buildCheckpointPad,
  buildCollectibleModel,
  buildCyberHeroModel,
  buildMalwareMonsterModel,
  createBuildingFacadeTexture,
  createCyberRenderer,
  createGridFloorTexture,
  createLoopScheduler,
  setupCyberLighting,
} from '../../components/games3d/threeHelpers';

interface BuildingBox {
  x: number;
  z: number;
  halfW: number;
  halfD: number;
  topY: number;
}

interface RampSurface {
  xMin: number;
  xMax: number;
  zMin: number;
  zMax: number;
  yStart: number;
  yEnd: number;
  axis: 'x' | 'z';
}

interface WorldTarget {
  id: string;
  kind: 'key' | 'victim' | 'terminal' | 'coin' | 'core';
  mesh: THREE.Group;
  beacon?: THREE.Mesh;
  x: number;
  y: number;
  z: number;
  done: boolean;
}

interface PatrolDrone {
  mesh: THREE.Group;
  ax: number;
  az: number;
  bx: number;
  bz: number;
  y: number;
  speed: number;
  t: number;
  stunTimer: number;
}

interface CheckpointNode {
  mesh: THREE.Group;
  x: number;
  y: number;
  z: number;
  activated: boolean;
}

const META = CYBER_GAMES_CATALOG.find((g) => g.id === 'game-cyber-world')!;

export const CyberWorldAdventure3DPage: React.FC = () => {
  const { setCurrentPage, user } = useApp();
  const userUidRef = useRef<string | undefined>(user?.uid);
  userUidRef.current = user?.uid;
  const displayNameRef = useRef<string | undefined>(user?.displayName);
  displayNameRef.current = user?.displayName;

  const mountRef = useRef<HTMLDivElement | null>(null);

  const [saveState, setSaveState] = useState(() => loadGamesProgress(user?.uid));
  const initialLaunch = useRef(
    consumePendingGameConfig(
      'game-cyber-world',
      loadGamesProgress(user?.uid).games['game-cyber-world']?.highestUnlockedLevel || 1,
      loadGamesProgress(user?.uid).selectedDifficulty
    )
  );
  const [selectedLevel, setSelectedLevel] = useState<CyberLevelNumber>(initialLaunch.current.level);
  const [selectedDifficulty, setSelectedDifficulty] = useState<GameDifficulty>(
    initialLaunch.current.difficulty
  );
  const [newlyUnlockedBadges, setNewlyUnlockedBadges] = useState<AchievementBadgeDef[]>([]);

  useEffect(() => {
    const refresh = () => {
      const latest = loadGamesProgress(userUidRef.current);
      setSaveState(latest);
      const maxUnlocked = Math.min(
        MAX_SAFE_LEVEL,
        Math.max(1, latest.games['game-cyber-world']?.highestUnlockedLevel || 1)
      );
      setSelectedLevel((prev) => (prev > maxUnlocked ? maxUnlocked : prev));
    };
    refresh();
    window.addEventListener(GAMES_PROGRESS_EVENT, refresh);
    return () => window.removeEventListener(GAMES_PROGRESS_EVENT, refresh);
  }, [user?.uid]);

  const [phase, setPhase] = useState<GamePhase>('start');
  const [earnedStars, setEarnedStars] = useState(3);
  const [hud, setHud] = useState<HudSnapshot>({
    health: 100,
    maxHealth: 100,
    lives: 3,
    score: 0,
    coins: 0,
    checkpointsDone: 0,
    checkpointsTotal: 2,
    objectiveText: 'Explore the Cyber City',
    timeLeftSec: null,
    bannerText: null,
  });

  const phaseRef = useRef<GamePhase>('start');
  phaseRef.current = phase;

  const inputRef = useRef<PlayerInputState>({
    moveX: 0,
    moveY: 0,
    jumpPressed: false,
    actionPressed: false,
    shieldHeld: false,
    sprintHeld: false,
  });

  const controllerRef = useRef<{
    loadStage: (lvl: CyberLevelNumber, diff: GameDifficulty) => void;
  } | null>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const bundle = createCyberRenderer(mount, {
      bgColor: 0x050a1e,
      fogColor: 0x050a1e,
      fogDensity: 0.0085,
      fov: 58,
      far: 260,
    });
    const { renderer, scene, camera, isSoftwareGl, maxAnisotropy, cleanup } = bundle;

    const keyLight = setupCyberLighting(scene, {
      keyColor: 0xdbeafe,
      skyColor: 0x38bdf8,
      groundColor: 0x1e1b4b,
      rimColor: 0xa855f7,
      shadowBounds: 46,
    });

    const floorTex = createGridFloorTexture('#071029', '#22d3ee', '#1e293b', maxAnisotropy, 32);
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(140, 140),
      new THREE.MeshStandardMaterial({
        map: floorTex,
        roughness: 0.72,
        metalness: 0.25,
      })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    const facadeBlue = createBuildingFacadeTexture('#0b1536', '#38bdf8', '#22d3ee', maxAnisotropy);
    const facadePurple = createBuildingFacadeTexture('#141036', '#c084fc', '#a855f7', maxAnisotropy);

    const roadMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.55,
      metalness: 0.35,
    });
    const stripNS = new THREE.Mesh(new THREE.BoxGeometry(8, 0.04, 110), roadMat);
    stripNS.position.set(0, 0.02, 0);
    const stripEW = new THREE.Mesh(new THREE.BoxGeometry(110, 0.04, 8), roadMat);
    stripEW.position.set(0, 0.02, 0);
    scene.add(stripNS, stripEW);

    const stageGroup = new THREE.Group();
    scene.add(stageGroup);

    const hero = buildCyberHeroModel({
      suitColor: 0x0f172a,
      accentColor: 0x22d3ee,
      style: 'operative',
    });
    scene.add(hero.root);

    const pulseRing = new THREE.Mesh(
      new THREE.RingGeometry(0.6, 2.7, 28),
      new THREE.MeshBasicMaterial({
        color: 0x22d3ee,
        transparent: true,
        opacity: 0.0,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    pulseRing.rotation.x = -Math.PI / 2;
    pulseRing.position.y = 0.25;
    scene.add(pulseRing);

    let activeLevel: CyberLevelNumber = 1;
    let activeDifficulty: GameDifficulty = 'medium';
    let buildings: BuildingBox[] = [];
    let walkableDecks: BuildingBox[] = [];
    let ramps: RampSurface[] = [];
    let targets: WorldTarget[] = [];
    let drones: PatrolDrone[] = [];
    let checkpoints: CheckpointNode[] = [];
    let gateMesh: THREE.Group | null = null;
    let gateOpen = false;
    let exitPadPos = new THREE.Vector3(0, 0, -42);

    const player = {
      x: 0,
      y: 0,
      z: 36,
      vy: 0,
      yaw: Math.PI,
      grounded: true,
      spawnX: 0,
      spawnY: 0,
      spawnZ: 36,
      health: 100,
      maxHealth: 100,
      lives: 3,
      score: 0,
      coins: 0,
      invuln: 0,
      pulseTimer: 0,
      timeLeft: null as number | null,
      bannerText: null as string | null,
      bannerTimer: 0,
      startedAt: performance.now(),
    };

    const showBanner = (msg: string, sec = 2.6) => {
      player.bannerText = msg;
      player.bannerTimer = sec;
    };

    const clearGroup = (grp: THREE.Group) => {
      while (grp.children.length > 0) {
        const ch = grp.children.pop()!;
        ch.traverse((o) => {
          const m = o as THREE.Mesh;
          m.geometry?.dispose();
          if (m.material) {
            const arr = Array.isArray(m.material) ? m.material : [m.material];
            arr.forEach((mat) => mat.dispose());
          }
        });
      }
    };

    const addBuilding = (x: number, z: number, w: number, h: number, d: number, purple = false) => {
      const mat = new THREE.MeshStandardMaterial({
        map: purple ? facadePurple : facadeBlue,
        roughness: 0.48,
        metalness: 0.42,
      });
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      mesh.position.set(x, h / 2, z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      stageGroup.add(mesh);

      const trim = new THREE.Mesh(
        new THREE.BoxGeometry(w + 0.2, 0.25, d + 0.2),
        new THREE.MeshStandardMaterial({
          color: purple ? 0xa855f7 : 0x22d3ee,
          emissive: purple ? 0xa855f7 : 0x06b6d4,
          emissiveIntensity: 0.85,
        })
      );
      trim.position.set(x, h - 0.12, z);
      stageGroup.add(trim);

      buildings.push({ x, z, halfW: w / 2, halfD: d / 2, topY: h });
    };

    const addWalkableDeck = (
      x: number,
      y: number,
      z: number,
      w: number,
      d: number,
      color = 0x0ea5e9
    ) => {
      const deck = new THREE.Mesh(
        new THREE.BoxGeometry(w, 0.5, d),
        new THREE.MeshStandardMaterial({
          color: 0x0f172a,
          roughness: 0.35,
          metalness: 0.7,
        })
      );
      deck.position.set(x, y - 0.25, z);
      deck.receiveShadow = true;
      deck.castShadow = true;
      stageGroup.add(deck);

      const rail = new THREE.Mesh(
        new THREE.BoxGeometry(w + 0.15, 0.14, d + 0.15),
        new THREE.MeshStandardMaterial({
          color,
          emissive: color,
          emissiveIntensity: 0.75,
        })
      );
      rail.position.set(x, y - 0.05, z);
      stageGroup.add(rail);

      walkableDecks.push({ x, z, halfW: w / 2, halfD: d / 2, topY: y });
    };

    const addRamp = (
      xMin: number,
      xMax: number,
      zMin: number,
      zMax: number,
      yStart: number,
      yEnd: number,
      axis: 'x' | 'z',
      color = 0x22d3ee
    ) => {
      const length = axis === 'z' ? zMax - zMin : xMax - xMin;
      const width = axis === 'z' ? xMax - xMin : zMax - zMin;
      const dy = yEnd - yStart;
      const hyp = Math.hypot(length, dy);
      const angle = Math.atan2(dy, length);

      const rampMesh = new THREE.Mesh(
        new THREE.BoxGeometry(axis === 'x' ? hyp : width, 0.32, axis === 'z' ? hyp : width),
        new THREE.MeshStandardMaterial({
          color: 0x1e293b,
          emissive: color,
          emissiveIntensity: 0.3,
          roughness: 0.4,
          metalness: 0.65,
        })
      );
      rampMesh.position.set((xMin + xMax) / 2, (yStart + yEnd) / 2 - 0.16, (zMin + zMax) / 2);
      if (axis === 'z') rampMesh.rotation.x = -angle;
      else rampMesh.rotation.z = angle;
      rampMesh.receiveShadow = true;
      stageGroup.add(rampMesh);

      ramps.push({ xMin, xMax, zMin, zMax, yStart, yEnd, axis });
    };

    const addTarget = (
      id: string,
      kind: WorldTarget['kind'],
      x: number,
      y: number,
      z: number,
      color: number
    ) => {
      const modelKind = kind === 'core' ? 'terminal' : kind === 'coin' ? 'coin' : kind;
      const mesh = buildCollectibleModel(modelKind, color);
      mesh.position.set(x, y, z);
      stageGroup.add(mesh);

      let beacon: THREE.Mesh | undefined;
      if (kind !== 'coin') {
        beacon = new THREE.Mesh(
          new THREE.CylinderGeometry(0.18, 0.45, 9, 10, 1, true),
          new THREE.MeshBasicMaterial({
            color,
            transparent: true,
            opacity: 0.22,
            side: THREE.DoubleSide,
            depthWrite: false,
          })
        );
        beacon.position.set(x, y + 4.5, z);
        stageGroup.add(beacon);
      }

      targets.push({ id, kind, mesh, beacon, x, y, z, done: false });
    };

    const addCheckpoint = (x: number, y: number, z: number) => {
      const pad = buildCheckpointPad(0x10b981);
      pad.position.set(x, y, z);
      stageGroup.add(pad);
      checkpoints.push({ mesh: pad, x, y, z, activated: false });
    };

    const addDrone = (ax: number, az: number, bx: number, bz: number, y: number, speed: number) => {
      const mesh = buildMalwareMonsterModel('drone', 0xf43f5e);
      mesh.position.set(ax, y, az);
      stageGroup.add(mesh);
      drones.push({ mesh, ax, az, bx, bz, y, speed, t: Math.random(), stunTimer: 0 });
    };

    const loadStage = (lvl: CyberLevelNumber, diff: GameDifficulty) => {
      activeLevel = lvl;
      activeDifficulty = diff;
      const diffCfg = DIFFICULTY_CONFIGS[diff];
      const spec = getStageMissionSpec('game-cyber-world', lvl, diff);

      clearGroup(stageGroup);
      buildings = [];
      walkableDecks = [];
      ramps = [];
      targets = [];
      drones = [];
      checkpoints = [];
      gateMesh = null;
      gateOpen = false;

      // Perimeter skyline walls
      addBuilding(-32, -26, 12, 22, 12, false);
      addBuilding(32, -26, 12, 26, 12, true);
      addBuilding(-34, 8, 11, 18, 12, true);
      addBuilding(34, 12, 11, 20, 12, false);
      addBuilding(-26, 34, 14, 16, 10, false);
      addBuilding(26, 34, 14, 19, 10, true);
      addBuilding(-18, -46, 12, 24, 10, true);
      addBuilding(18, -46, 12, 24, 10, false);

      // Walkable low west roof & ramp
      addBuilding(-13, 12, 8, 5, 8, false);
      addWalkableDeck(-13, 5, 12, 8, 8, 0x22d3ee);
      addRamp(-16.5, -9.5, 16, 26, 0, 5, 'z', 0x22d3ee);

      const speedMult = diffCfg.enemySpeedMult;

      if (lvl === 1) {
        exitPadPos.set(0, 0, -40);
        addBuilding(-12, -14, 7, 14, 7, true);
        addBuilding(12, -14, 7, 14, 7, false);
        addBuilding(14, 14, 7, 11, 7, true);

        addTarget('coin-r1', 'coin', -14, 5, 10, 0xfacc15);
        addTarget('coin-r2', 'coin', -12, 5, 14, 0xfacc15);
        addTarget('coin-s1', 'coin', 0, 0, 18, 0xfacc15);
        addTarget('coin-s2', 'coin', 6, 0, 0, 0xfacc15);
        addTarget('coin-s3', 'coin', -7, 0, -24, 0xfacc15);

        addTarget('k1', 'key', -13, 5, 12, 0x38bdf8);
        addTarget('k2', 'key', 18, 0, 20, 0x38bdf8);
        addTarget('k3', 'key', 18, 0, -24, 0x38bdf8);

        addTarget('v1', 'victim', -18, 0, -4, 0x10b981);
        addTarget('v2', 'victim', 9, 0, 4, 0x10b981);

        addTarget('t1', 'terminal', -4, 0, -14, 0xa855f7);
        addTarget('t2', 'terminal', 4, 0, -14, 0xa855f7);

        addCheckpoint(0, 0, 12);
        addCheckpoint(0, 0, -24);

        addDrone(-18, -10, 18, -10, 0, 0.22 * speedMult);
        addDrone(10, -26, -10, -26, 0, 0.25 * speedMult);

        player.timeLeft = spec.timeLimitSec ?? null;
        showBanner(`Level 1 (${diffCfg.label.en}): Collect 3 Keys, Rescue 2 Victims & Repair 2 Terminals!`, 3.2);
      } else if (lvl === 2) {
        exitPadPos.set(16, 5, -24);
        addWalkableDeck(16, 5, -16, 12, 22, 0xa855f7);
        addWalkableDeck(0, 5, -8, 28, 6, 0x22d3ee);
        addRamp(12.5, 19.5, -5, 5, 0, 5, 'z', 0xa855f7);

        addTarget('k1', 'key', -13, 5, 12, 0x38bdf8);
        addTarget('k2', 'key', 0, 5, -8, 0x38bdf8);
        addTarget('k3', 'key', 16, 5, -18, 0x38bdf8);

        addTarget('t1', 'terminal', -13, 5, 10, 0xa855f7);
        addTarget('t2', 'terminal', 16, 5, -10, 0xa855f7);
        addTarget('t3', 'terminal', 0, 0, -22, 0xa855f7);

        addTarget('v1', 'victim', 22, 0, 12, 0x10b981);
        addTarget('v2', 'victim', -20, 0, -18, 0x10b981);

        addTarget('c1', 'coin', -6, 5, -8, 0xfacc15);
        addTarget('c2', 'coin', 6, 5, -8, 0xfacc15);
        addTarget('c3', 'coin', 16, 5, -14, 0xfacc15);
        addTarget('c4', 'coin', 0, 0, 2, 0xfacc15);

        addCheckpoint(-13, 5, 12);
        addCheckpoint(16, 5, -6);

        addDrone(-10, -8, 10, -8, 5, 0.34 * speedMult);
        addDrone(-20, 0, 20, 0, 0, 0.38 * speedMult);
        addDrone(10, -28, -10, -28, 0, 0.42 * speedMult);
        addDrone(22, -16, 22, 16, 0, 0.36 * speedMult);

        player.timeLeft = spec.timeLimitSec ?? null;
        showBanner(`Level 2 (${diffCfg.label.en}): Climb Skybridge & Repair 3 Relay Nodes!`, 3.2);
      } else if (lvl === 3) {
        exitPadPos.set(0, 5, -36);
        addWalkableDeck(0, 5, -24, 24, 28, 0xf43f5e);
        addWalkableDeck(14, 5, 10, 8, 8, 0xa855f7);
        addRamp(10.5, 17.5, 14, 24, 0, 5, 'z', 0xa855f7);
        addRamp(-3.5, 3.5, -10, 0, 0, 5, 'z', 0x22d3ee);

        addTarget('k1', 'key', -13, 5, 12, 0x38bdf8);
        addTarget('k2', 'key', 14, 5, 10, 0x38bdf8);
        addTarget('k3', 'key', -22, 0, -10, 0x38bdf8);
        addTarget('k4', 'key', 22, 0, -10, 0x38bdf8);
        addTarget('k5', 'key', 0, 5, -26, 0x38bdf8);

        addTarget('v1', 'victim', -20, 0, 18, 0x10b981);
        addTarget('v2', 'victim', 20, 0, 18, 0x10b981);
        addTarget('v3', 'victim', 0, 0, 8, 0x10b981);

        addTarget('t1', 'terminal', -8, 5, -22, 0xa855f7);
        addTarget('t2', 'terminal', 8, 5, -22, 0xa855f7);
        addTarget('core', 'core', 0, 5, -30, 0xf43f5e);

        addTarget('c1', 'coin', 0, 5, -16, 0xfacc15);
        addTarget('c2', 'coin', -13, 5, 12, 0xfacc15);
        addTarget('c3', 'coin', 14, 5, 10, 0xfacc15);
        addTarget('c4', 'coin', 0, 0, 20, 0xfacc15);

        addCheckpoint(0, 0, 14);
        addCheckpoint(0, 5, -14);

        addDrone(-22, 4, 22, 4, 0, 0.45 * speedMult);
        addDrone(22, -16, -22, -16, 0, 0.48 * speedMult);
        addDrone(-9, -24, 9, -24, 5, 0.52 * speedMult);
        addDrone(-14, 16, -14, -14, 0, 0.42 * speedMult);
        addDrone(14, -14, 14, 16, 0, 0.42 * speedMult);
        addDrone(0, -32, 0, -16, 5, 0.46 * speedMult);

        player.timeLeft = spec.timeLimitSec ?? 150;
        showBanner(`Level 3 (${diffCfg.label.en}): 5 Master Keys, 3 VIPs & Core Purge!`, 3.4);
      } else if (lvl === 4) {
        exitPadPos.set(0, 8.5, -39);
        addWalkableDeck(0, 5, -18, 24, 16, 0x22d3ee);
        addWalkableDeck(14, 5, 10, 8, 8, 0xa855f7);
        addWalkableDeck(0, 8.5, -35, 22, 15, 0xf43f5e);

        addRamp(10.5, 17.5, 14, 24, 0, 5, 'z', 0xa855f7);
        addRamp(-3.5, 3.5, -10, 0, 0, 5, 'z', 0x22d3ee);
        addRamp(-3.5, 3.5, -28, -20, 5, 8.5, 'z', 0xf43f5e);

        addTarget('k1', 'key', -13, 5, 12, 0x38bdf8);
        addTarget('k2', 'key', 14, 5, 10, 0x38bdf8);
        addTarget('k3', 'key', -22, 0, -6, 0x38bdf8);
        addTarget('k4', 'key', 22, 0, -6, 0x38bdf8);
        addTarget('k5', 'key', -7, 8.5, -34, 0x38bdf8);
        addTarget('k6', 'key', 7, 8.5, -34, 0x38bdf8);

        addTarget('v1', 'victim', -20, 0, 20, 0x10b981);
        addTarget('v2', 'victim', 20, 0, 20, 0x10b981);
        addTarget('v3', 'victim', 0, 5, -14, 0x10b981);

        addTarget('t1', 'terminal', -8, 5, -18, 0xa855f7);
        addTarget('t2', 'terminal', 8, 5, -18, 0xa855f7);
        addTarget('t3', 'terminal', 0, 0, 6, 0xa855f7);
        addTarget('core', 'core', 0, 8.5, -33, 0xf43f5e);

        addTarget('c1', 'coin', 0, 5, -16, 0xfacc15);
        addTarget('c2', 'coin', -13, 5, 12, 0xfacc15);
        addTarget('c3', 'coin', 14, 5, 10, 0xfacc15);
        addTarget('c4', 'coin', 0, 8.5, -31, 0xfacc15);

        addCheckpoint(0, 0, 14);
        addCheckpoint(0, 5, -12);

        addDrone(-22, 4, 22, 4, 0, 0.48 * speedMult);
        addDrone(22, -16, -22, -16, 0, 0.5 * speedMult);
        addDrone(-9, -18, 9, -18, 5, 0.52 * speedMult);
        addDrone(-14, 18, -14, -14, 0, 0.46 * speedMult);
        addDrone(14, -14, 14, 18, 0, 0.46 * speedMult);
        addDrone(-8, -34, 8, -34, 8.5, 0.52 * speedMult);
        addDrone(0, -40, 0, -29, 8.5, 0.48 * speedMult);

        player.timeLeft = spec.timeLimitSec ?? 165;
        showBanner(`Level 4 (${diffCfg.label.en}): Ascend to the Quantum Citadel!`, 3.6);
      } else {
        // UNLIMITED PROCEDURAL LEVELS (Level 5 .. ∞)
        const seed = lvl * 1337;
        const seeded = (idx: number) => {
          const x = Math.sin(seed + idx * 91.7) * 10000;
          return x - Math.floor(x);
        };

        const deckColorA = lvl % 2 === 0 ? 0xa855f7 : 0x22d3ee;
        const deckColorB = lvl % 3 === 0 ? 0xf43f5e : 0x10b981;
        exitPadPos.set(0, 8.5, -39);

        addWalkableDeck(0, 5, -18, 26, 16, deckColorA);
        addWalkableDeck(14, 5, 10, 8, 8, 0xa855f7);
        addWalkableDeck(0, 8.5, -35, 24, 16, deckColorB);
        addWalkableDeck(lvl % 2 === 0 ? -18 : 18, 5, -18, 10, 12, 0x38bdf8);

        addRamp(10.5, 17.5, 14, 24, 0, 5, 'z', 0xa855f7);
        addRamp(-3.5, 3.5, -10, 0, 0, 5, 'z', 0x22d3ee);
        addRamp(-3.5, 3.5, -28, -20, 5, 8.5, 'z', deckColorB);

        const numKeys = Math.min(10, 4 + Math.floor((lvl - 2) / 2));
        const numVictims = Math.min(6, 2 + Math.floor((lvl - 1) / 3));
        const numTerminals = Math.min(6, 3 + Math.floor((lvl - 2) / 2));
        const numDrones = Math.min(14, 5 + Math.floor((lvl - 2) * 1.2));

        const keySpots: [number, number, number][] = [
          [-13, 5, 12],
          [14, 5, 10],
          [-22, 0, -6],
          [22, 0, -6],
          [-7, 8.5, -34],
          [7, 8.5, -34],
          [0, 5, -20],
          [-18, 0, 22],
          [18, 0, 22],
          [lvl % 2 === 0 ? -18 : 18, 5, -18],
        ];
        for (let i = 0; i < numKeys; i++) {
          const [kx, ky, kz] = keySpots[i % keySpots.length];
          addTarget(`pk-${i}`, 'key', kx, ky, kz, 0x38bdf8);
        }

        const victimSpots: [number, number, number][] = [
          [-20, 0, 18],
          [20, 0, 18],
          [0, 5, -14],
          [-10, 0, -4],
          [10, 0, -4],
          [0, 8.5, -31],
        ];
        for (let i = 0; i < numVictims; i++) {
          const [vx, vy, vz] = victimSpots[i % victimSpots.length];
          addTarget(`pv-${i}`, 'victim', vx, vy, vz, 0x10b981);
        }

        const termSpots: [number, number, number][] = [
          [-8, 5, -18],
          [8, 5, -18],
          [0, 0, 6],
          [-13, 5, 10],
          [14, 5, 8],
          [0, 8.5, -33],
        ];
        for (let i = 0; i < numTerminals; i++) {
          const [tx, ty, tz] = termSpots[i % termSpots.length];
          addTarget(
            `pt-${i}`,
            i === numTerminals - 1 ? 'core' : 'terminal',
            tx,
            ty,
            tz,
            i === numTerminals - 1 ? 0xf43f5e : 0xa855f7
          );
        }

        for (let c = 0; c < 6; c++) {
          const cx = (seeded(c + 10) - 0.5) * 32;
          const cz = 20 - c * 9;
          addTarget(`pc-${c}`, 'coin', cx, 0, cz, 0xfacc15);
        }

        addCheckpoint(0, 0, 14);
        addCheckpoint(0, 5, -12);

        const droneSpeedBase = Math.min(0.85, 0.44 + (lvl - 4) * 0.04) * speedMult;
        for (let d = 0; d < numDrones; d++) {
          const onCitadel = d % 4 === 2;
          const onBridge = d % 4 === 1;
          const dy = onCitadel ? 8.5 : onBridge ? 5 : 0;
          const dz = onCitadel ? -34 : onBridge ? -18 : -16 + ((d * 9) % 34);
          const span = onCitadel ? 9 : onBridge ? 11 : 21;
          addDrone(
            -span,
            dz,
            span,
            dz + (seeded(d + 30) - 0.5) * 6,
            dy,
            droneSpeedBase + (d % 3) * 0.04
          );
        }

        player.timeLeft = spec.timeLimitSec ?? 170;
        showBanner(
          `Level ${lvl} · ${spec.missionTitle} (${diffCfg.label.en}): ${numKeys} Keys, ${numVictims} VIPs & ${numTerminals} Nodes!`,
          3.6
        );
      }

      // Extraction Gate / Portal
      gateMesh = new THREE.Group();
      gateMesh.position.copy(exitPadPos);
      const archL = new THREE.Mesh(
        new THREE.BoxGeometry(0.9, 5.2, 0.9),
        new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.7, roughness: 0.3 })
      );
      archL.position.set(-3, 2.6, 0);
      const archR = archL.clone();
      archR.position.set(3, 2.6, 0);
      const archTop = new THREE.Mesh(
        new THREE.BoxGeometry(7, 0.8, 1.1),
        new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x06b6d4, emissiveIntensity: 0.9 })
      );
      archTop.position.set(0, 5.2, 0);
      const forceField = new THREE.Mesh(
        new THREE.PlaneGeometry(5.2, 4.6),
        new THREE.MeshBasicMaterial({
          color: 0xf43f5e,
          transparent: true,
          opacity: 0.45,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      forceField.position.set(0, 2.4, 0);
      forceField.name = 'forceField';
      gateMesh.add(archL, archR, archTop, forceField);
      stageGroup.add(gateMesh);

      player.x = 0;
      player.y = 0;
      player.z = 36;
      player.vy = 0;
      player.yaw = Math.PI;
      player.grounded = true;
      player.spawnX = 0;
      player.spawnY = 0;
      player.spawnZ = 36;
      player.health = diffCfg.playerMaxHealth;
      player.maxHealth = diffCfg.playerMaxHealth;
      player.lives = diffCfg.startingLives;
      player.score = 0;
      player.coins = 0;
      player.invuln = 0;
      player.pulseTimer = 0;
      player.startedAt = performance.now();

      hero.root.position.set(player.x, player.y, player.z);
      hero.root.rotation.y = player.yaw;
      camera.position.set(0, 8, 48);
      camera.lookAt(0, 2, 34);
    };

    controllerRef.current = { loadStage };
    loadStage(selectedLevel, selectedDifficulty);

    const getSupportHeight = (x: number, z: number, prevY: number): number => {
      let maxH = 0;
      for (const r of ramps) {
        if (x >= r.xMin - 0.35 && x <= r.xMax + 0.35 && z >= r.zMin - 0.35 && z <= r.zMax + 0.35) {
          const t =
            r.axis === 'z'
              ? THREE.MathUtils.clamp((r.zMax - z) / (r.zMax - r.zMin), 0, 1)
              : THREE.MathUtils.clamp((x - r.xMin) / (r.xMax - r.xMin), 0, 1);
          const h = THREE.MathUtils.lerp(r.yStart, r.yEnd, t);
          if (h <= prevY + 1.4 && h > maxH) maxH = h;
        }
      }
      for (const d of walkableDecks) {
        if (Math.abs(x - d.x) <= d.halfW + 0.25 && Math.abs(z - d.z) <= d.halfD + 0.25) {
          if (prevY >= d.topY - 0.85 && d.topY > maxH) {
            maxH = d.topY;
          }
        }
      }
      return maxH;
    };

    let hudAccum = 0;

    const stopLoop = createLoopScheduler(renderer, scene, camera, isSoftwareGl, (dt, elapsed) => {
      if (phaseRef.current === 'start') {
        camera.position.set(Math.sin(elapsed * 0.28) * 38, 16, Math.cos(elapsed * 0.28) * 38);
        camera.lookAt(0, 3, -4);
        return;
      }

      if (phaseRef.current !== 'playing') return;

      if (player.timeLeft !== null) {
        player.timeLeft -= dt;
        if (player.timeLeft <= 0) {
          player.timeLeft = 0;
          cyber3dAudio.gameOver();
          setSaveState(recordLevelAttemptDefeat('game-cyber-world', userUidRef.current));
          setPhase('defeat');
          return;
        }
      }

      if (player.invuln > 0) player.invuln = Math.max(0, player.invuln - dt);
      if (player.bannerTimer > 0) {
        player.bannerTimer -= dt;
        if (player.bannerTimer <= 0) player.bannerText = null;
      }

      const inp = inputRef.current;
      const moveLen = Math.hypot(inp.moveX, inp.moveY);
      const isSprint = inp.sprintHeld && moveLen > 0.1;
      const speed = isSprint ? 15.2 : 10.4;

      if (moveLen > 0.08) {
        const nx = inp.moveX / Math.max(1, moveLen);
        const nz = -inp.moveY / Math.max(1, moveLen);
        const nextX = THREE.MathUtils.clamp(player.x + nx * speed * dt, -56, 56);
        const nextZ = THREE.MathUtils.clamp(player.z + nz * speed * dt, -56, 56);

        let blockedX = false;
        let blockedZ = false;
        const pad = 0.62;
        for (const b of buildings) {
          if (player.y < b.topY - 0.35) {
            if (Math.abs(nextX - b.x) < b.halfW + pad && Math.abs(player.z - b.z) < b.halfD + pad) {
              blockedX = true;
            }
            if (Math.abs(player.x - b.x) < b.halfW + pad && Math.abs(nextZ - b.z) < b.halfD + pad) {
              blockedZ = true;
            }
          }
        }
        if (!blockedX) player.x = nextX;
        if (!blockedZ) player.z = nextZ;

        const targetYaw = Math.atan2(nx, nz);
        let diff = targetYaw - player.yaw;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        player.yaw += diff * Math.min(1, dt * 12);
      }

      if (inp.jumpPressed) {
        inp.jumpPressed = false;
        if (player.grounded) {
          player.vy = 11.4;
          player.grounded = false;
          cyber3dAudio.jump();
        }
      }

      player.vy -= 26 * dt;
      player.y += player.vy * dt;
      const floorH = getSupportHeight(player.x, player.z, player.y);
      if (player.y <= floorH) {
        player.y = floorH;
        player.vy = 0;
        player.grounded = true;
      } else {
        player.grounded = false;
      }

      hero.shieldMesh.visible = inp.shieldHeld;
      if (inp.shieldHeld) hero.shieldMesh.rotation.y += dt * 3;

      if (inp.actionPressed) {
        inp.actionPressed = false;
        player.pulseTimer = 0.38;
        cyber3dAudio.scanPing();

        for (const d of drones) {
          const dist = Math.hypot(d.mesh.position.x - player.x, d.mesh.position.z - player.z);
          if (dist < 5.5 && Math.abs(d.y - player.y) < 3) {
            d.stunTimer = 3.2;
            player.score += 60;
            showBanner('Sentinel Drone stunned with Cyber Pulse!', 1.8);
          }
        }
      }

      if (player.pulseTimer > 0) {
        player.pulseTimer -= dt;
        const p = 1 - player.pulseTimer / 0.38;
        pulseRing.visible = true;
        pulseRing.position.set(player.x, player.y + 0.3, player.z);
        pulseRing.scale.setScalar(0.5 + p * 1.8);
        (pulseRing.material as THREE.MeshBasicMaterial).opacity = (1 - p) * 0.75;
      } else {
        pulseRing.visible = false;
      }

      let remainingObjectives = 0;
      for (const t of targets) {
        if (t.done) continue;
        t.mesh.rotation.y += dt * (t.kind === 'coin' ? 3.2 : 1.8);
        if (t.kind !== 'coin') remainingObjectives++;

        const dist = Math.hypot(t.x - player.x, t.z - player.z);
        const dy = Math.abs(t.y - player.y);
        const autoPickup = t.kind === 'coin' || t.kind === 'key';
        const triggered = dist < (t.kind === 'coin' ? 1.7 : 2.35) && dy < 2.3;

        if (triggered && (autoPickup || player.pulseTimer > 0.1 || dist < 1.55)) {
          t.done = true;
          t.mesh.visible = false;
          if (t.beacon) t.beacon.visible = false;

          if (t.kind === 'coin') {
            player.coins += 10;
            player.score += 50;
            cyber3dAudio.collectCoin();
          } else if (t.kind === 'key') {
            player.score += 150;
            cyber3dAudio.collectKey();
            showBanner('Security Key acquired!', 1.8);
          } else if (t.kind === 'victim') {
            player.score += 220;
            player.coins += 15;
            cyber3dAudio.checkpoint();
            showBanner('Scam Victim rescued & account secured!', 2.0);
          } else {
            player.score += 260;
            cyber3dAudio.repair();
            showBanner(
              t.kind === 'core' ? 'Mainframe Core Purged!' : 'City Terminal Repaired!',
              2.0
            );
          }
        }
      }

      let cpDone = 0;
      for (const cp of checkpoints) {
        cp.mesh.rotation.y += dt * 0.8;
        if (
          !cp.activated &&
          Math.hypot(cp.x - player.x, cp.z - player.z) < 2.2 &&
          Math.abs(cp.y - player.y) < 2.0
        ) {
          cp.activated = true;
          player.spawnX = cp.x;
          player.spawnY = cp.y;
          player.spawnZ = cp.z;
          player.health = Math.min(player.maxHealth, player.health + 35);
          cyber3dAudio.checkpoint();
          showBanner('Checkpoint Saved · Armor Repaired!', 2.0);
        }
        if (cp.activated) cpDone++;
      }

      if (!gateOpen && remainingObjectives === 0) {
        gateOpen = true;
        if (gateMesh) {
          const ff = gateMesh.getObjectByName('forceField') as THREE.Mesh | undefined;
          if (ff) {
            (ff.material as THREE.MeshBasicMaterial).color.setHex(0x10b981);
            (ff.material as THREE.MeshBasicMaterial).opacity = 0.28;
          }
        }
        cyber3dAudio.collectKey();
        showBanner('Zone Forcefield Unlocked! Enter the Glowing Extraction Gate!', 4.0);
      }

      if (
        gateOpen &&
        Math.hypot(player.x - exitPadPos.x, player.z - exitPadPos.z) < 2.8 &&
        Math.abs(player.y - exitPadPos.y) < 2.5
      ) {
        const diffCfg = DIFFICULTY_CONFIGS[activeDifficulty];
        const elapsedSec = (performance.now() - player.startedAt) / 1000;
        const stars =
          player.lives >= diffCfg.startingLives && elapsedSec < 130
            ? 3
            : player.lives >= Math.max(1, diffCfg.startingLives - 1)
            ? 2
            : 1;
        const rawScore = player.score + player.lives * 150 + 300 + activeLevel * 40;
        setEarnedStars(stars);
        const result = recordLevelCompletion(
          'game-cyber-world',
          activeLevel,
          rawScore,
          stars,
          activeDifficulty,
          userUidRef.current,
          displayNameRef.current
        );
        player.score = result.finalScore;
        setNewlyUnlockedBadges(result.newlyUnlockedBadges);
        setSaveState(result.state);
        setHud((prev) => ({ ...prev, score: result.finalScore }));
        cyber3dAudio.victory();
        setPhase('victory');
        return;
      }

      const dmgMult = DIFFICULTY_CONFIGS[activeDifficulty].enemyDamageMult;
      for (const d of drones) {
        if (d.stunTimer > 0) {
          d.stunTimer -= dt;
          d.mesh.rotation.y += dt * 12;
          continue;
        }
        d.t += dt * d.speed;
        const ping = 0.5 - 0.5 * Math.cos(d.t * Math.PI * 2);
        const dx = THREE.MathUtils.lerp(d.ax, d.bx, ping);
        const dz = THREE.MathUtils.lerp(d.az, d.bz, ping);
        d.mesh.position.set(dx, d.y + Math.sin(elapsed * 4 + d.t) * 0.25, dz);
        d.mesh.rotation.y += dt * 2.4;

        const distToPlayer = Math.hypot(dx - player.x, dz - player.z);
        if (distToPlayer < 1.55 && Math.abs(d.y - player.y) < 2.0 && player.invuln <= 0) {
          if (inp.shieldHeld) {
            d.stunTimer = 2.0;
            player.invuln = 0.6;
            cyber3dAudio.shieldBlock();
            showBanner('Shield deflected Sentinel Drone!', 1.5);
          } else {
            player.health -= Math.round(28 * dmgMult);
            player.invuln = 1.1;
            cyber3dAudio.hit();
            if (player.health <= 0) {
              player.lives -= 1;
              if (player.lives <= 0) {
                player.health = 0;
                cyber3dAudio.gameOver();
                setSaveState(recordLevelAttemptDefeat('game-cyber-world', userUidRef.current));
                setPhase('defeat');
                return;
              }
              player.health = player.maxHealth;
              player.x = player.spawnX;
              player.y = player.spawnY;
              player.z = player.spawnZ;
              showBanner('Respawned at last Checkpoint!', 2.0);
            }
          }
        }
      }

      hero.root.position.set(player.x, player.y, player.z);
      hero.root.rotation.y = player.yaw;
      hero.root.visible = player.invuln <= 0 || Math.floor(elapsed * 18) % 2 === 0;
      animateHeroLimbs(hero, moveLen * (isSprint ? 1.3 : 1), elapsed, !player.grounded);

      keyLight.position.set(player.x + 22, player.y + 34, player.z + 24);
      keyLight.target.position.set(player.x, player.y, player.z);
      keyLight.target.updateMatrixWorld();

      const camBackX = player.x - Math.sin(player.yaw) * 3.2;
      const camBackZ = player.z + 11.5;
      camera.position.lerp(new THREE.Vector3(camBackX, player.y + 7.2, camBackZ), Math.min(1, dt * 6.5));
      camera.lookAt(player.x, player.y + 1.8, player.z - 2.5);

      const targetFov = isSprint ? 64 : 58;
      if (Math.abs(camera.fov - targetFov) > 0.1) {
        camera.fov = THREE.MathUtils.lerp(camera.fov, targetFov, Math.min(1, dt * 6));
        camera.updateProjectionMatrix();
      }

      hudAccum += dt;
      if (hudAccum >= 0.08) {
        hudAccum = 0;
        const objText = gateOpen
          ? 'Enter Extraction Gate!'
          : `${remainingObjectives} Objectives Remaining`;
        setHud({
          health: Math.max(0, Math.round(player.health)),
          maxHealth: player.maxHealth,
          lives: player.lives,
          score: player.score,
          coins: player.coins,
          checkpointsDone: cpDone,
          checkpointsTotal: checkpoints.length,
          objectiveText: objText,
          timeLeftSec: player.timeLeft,
          bannerText: player.bannerText,
        });
      }
    });

    return () => {
      stopLoop();
      cleanup();
    };
  }, []);

  const handleSelectDifficulty = useCallback((diff: GameDifficulty) => {
    setSelectedDifficulty(diff);
    setSaveState(setSelectedDifficultyPref(diff, userUidRef.current));
  }, []);

  const startMission = useCallback((lvl: CyberLevelNumber, diff: GameDifficulty) => {
    setSelectedLevel(lvl);
    setSelectedDifficulty(diff);
    setNewlyUnlockedBadges([]);
    controllerRef.current?.loadStage(lvl, diff);
    setPhase('playing');
  }, []);

  const handleToggleMute = () => {
    const updated = toggleGamesMuted(userUidRef.current);
    setSaveState(updated);
  };

  return (
    <GameShell3D
      meta={META}
      progress={saveState.games['game-cyber-world']}
      musicTheme="city"
      phase={phase}
      selectedLevel={selectedLevel}
      selectedDifficulty={selectedDifficulty}
      currentStreak={saveState.currentStreak}
      newlyUnlockedBadges={newlyUnlockedBadges}
      hud={hud}
      muted={saveState.muted}
      onSelectLevel={setSelectedLevel}
      onSelectDifficulty={handleSelectDifficulty}
      onStartMission={startMission}
      onPause={() => setPhase('paused')}
      onResume={() => setPhase('playing')}
      onRestart={() => startMission(selectedLevel, selectedDifficulty)}
      onBackToMenu={() => setPhase('start')}
      onBackToHub={() => setCurrentPage('games')}
      onToggleMute={handleToggleMute}
      inputRef={inputRef}
      canvasMountRef={mountRef}
      controlsGuide={{
        move: 'WASD / Arrows: Run',
        jump: 'Space: Jump',
        action: 'E / F: Pulse & Repair',
        secondary: 'Shift: Sprint · Q: Shield',
      }}
      earnedStars={earnedStars}
    />
  );
};

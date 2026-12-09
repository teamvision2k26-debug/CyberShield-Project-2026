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
  buildCheckpointPad,
  buildCollectibleModel,
  buildMalwareMonsterModel,
  buildStarfighterModel,
  createCyberRenderer,
  createLoopScheduler,
  setupCyberLighting,
} from '../../components/games3d/threeHelpers';

interface SpaceCrystal {
  mesh: THREE.Group;
  collected: boolean;
}

interface InfectedObject {
  mesh: THREE.Mesh;
  hp: number;
  maxHp: number;
  radius: number;
  vx: number;
  vy: number;
  vz: number;
  isBoss?: boolean;
  isPylon?: boolean;
  orbitAngle?: number;
  shootCd?: number;
  destroyed: boolean;
}

interface WarpGate {
  mesh: THREE.Mesh;
  passed: boolean;
}

interface SpaceLaser {
  mesh: THREE.Mesh;
  vx: number;
  vy: number;
  vz: number;
  fromPlayer: boolean;
  life: number;
}

const META = CYBER_GAMES_CATALOG.find((g) => g.id === 'game-data-core')!;

export const DataCoreMission3DPage: React.FC = () => {
  const { setCurrentPage, user } = useApp();
  const userUidRef = useRef<string | undefined>(user?.uid);
  userUidRef.current = user?.uid;
  const displayNameRef = useRef<string | undefined>(user?.displayName);
  displayNameRef.current = user?.displayName;

  const mountRef = useRef<HTMLDivElement | null>(null);

  const [saveState, setSaveState] = useState(() => loadGamesProgress(user?.uid));
  const initialLaunch = useRef(
    consumePendingGameConfig(
      'game-data-core',
      loadGamesProgress(user?.uid).games['game-data-core']?.highestUnlockedLevel || 1,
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
        Math.max(1, latest.games['game-data-core']?.highestUnlockedLevel || 1)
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
    checkpointsTotal: 3,
    objectiveText: 'Pilot Starfighter & Safeguard Data Core',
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
      bgColor: 0x020515,
      fogColor: 0x020515,
      fogDensity: 0.0042,
      fov: 62,
      far: 340,
    });
    const { renderer, scene, camera, isSoftwareGl, cleanup } = bundle;

    setupCyberLighting(scene, {
      keyColor: 0xe0f2fe,
      skyColor: 0x38bdf8,
      groundColor: 0x1e1b4b,
      rimColor: 0xc084fc,
      shadowBounds: 40,
    });

    // Dense 3D Starfield
    const starPositions = new Float32Array(1200 * 3);
    for (let i = 0; i < 1200; i++) {
      starPositions[i * 3] = (Math.random() - 0.5) * 320;
      starPositions[i * 3 + 1] = (Math.random() - 0.5) * 180;
      starPositions[i * 3 + 2] = (Math.random() - 0.5) * 380;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starPoints = new THREE.Points(
      starGeo,
      new THREE.PointsMaterial({ color: 0xbae6fd, size: 0.75, transparent: true, opacity: 0.85 })
    );
    scene.add(starPoints);

    const stageGroup = new THREE.Group();
    scene.add(stageGroup);

    const ship = buildStarfighterModel(0x22d3ee);
    scene.add(ship.root);

    // Click canvas to fire plasma lasers easily on desktop
    const onPointerDown = () => {
      if (phaseRef.current === 'playing') {
        inputRef.current.actionPressed = true;
      }
    };
    renderer.domElement.addEventListener('pointerdown', onPointerDown);

    let activeLevel: CyberLevelNumber = 1;
    let activeDifficulty: GameDifficulty = 'medium';
    let stageIsBoss = false;
    let pylonOrbitCenterZ = -36;
    let pylonOrbitRadius = 14;
    let crystals: SpaceCrystal[] = [];
    let infected: InfectedObject[] = [];
    let gates: WarpGate[] = [];
    let lasers: SpaceLaser[] = [];
    let planets: THREE.Group[] = [];

    const player = {
      x: 0,
      y: 0,
      z: 30,
      yaw: 0,
      pitch: 0,
      bank: 0,
      rollBoost: 0,
      health: 100,
      maxHealth: 100,
      lives: 3,
      score: 0,
      coins: 0,
      invuln: 0,
      fireCd: 0,
      bannerText: null as string | null,
      bannerTimer: 0,
    };

    const showBanner = (txt: string, sec = 2.6) => {
      player.bannerText = txt;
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

    const addPlanet = (x: number, y: number, z: number, radius: number, color: number, ringColor: number) => {
      const grp = new THREE.Group();
      const sphere = new THREE.Mesh(
        new THREE.SphereGeometry(radius, 24, 18),
        new THREE.MeshStandardMaterial({
          color,
          emissive: color,
          emissiveIntensity: 0.25,
          roughness: 0.5,
          metalness: 0.35,
          wireframe: false,
        })
      );
      const gridShell = new THREE.Mesh(
        new THREE.SphereGeometry(radius * 1.03, 14, 12),
        new THREE.MeshBasicMaterial({ color: ringColor, wireframe: true, transparent: true, opacity: 0.28 })
      );
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(radius * 1.55, 0.35, 8, 36),
        new THREE.MeshStandardMaterial({ color: ringColor, emissive: ringColor, emissiveIntensity: 0.85 })
      );
      ring.rotation.x = Math.PI * 0.42;
      grp.add(sphere, gridShell, ring);
      grp.position.set(x, y, z);
      stageGroup.add(grp);
      planets.push(grp);
    };

    const addCrystal = (x: number, y: number, z: number) => {
      const mesh = buildCollectibleModel('crystal', 0x22d3ee);
      mesh.scale.setScalar(1.35);
      mesh.position.set(x, y - 1.2, z);
      stageGroup.add(mesh);
      crystals.push({ mesh, collected: false });
    };

    const addInfected = (
      x: number,
      y: number,
      z: number,
      radius: number,
      hp: number,
      vx = 0,
      vy = 0,
      vz = 0,
      opts: { isBoss?: boolean; isPylon?: boolean; orbitAngle?: number } = {}
    ) => {
      const geo = opts.isBoss
        ? new THREE.DodecahedronGeometry(radius, 0)
        : opts.isPylon
        ? new THREE.OctahedronGeometry(radius, 0)
        : new THREE.BoxGeometry(radius * 1.5, radius * 1.5, radius * 1.5);
      const color = opts.isBoss ? 0xf43f5e : opts.isPylon ? 0xc084fc : 0xf97316;
      const mesh = new THREE.Mesh(
        geo,
        new THREE.MeshStandardMaterial({
          color: 0x1e102c,
          emissive: color,
          emissiveIntensity: 0.85,
          roughness: 0.25,
          metalness: 0.7,
        })
      );
      mesh.position.set(x, y, z);
      stageGroup.add(mesh);
      infected.push({
        mesh,
        hp,
        maxHp: hp,
        radius,
        vx,
        vy,
        vz,
        isBoss: opts.isBoss,
        isPylon: opts.isPylon,
        orbitAngle: opts.orbitAngle,
        shootCd: 1.6,
        destroyed: false,
      });
    };

    const addGate = (x: number, y: number, z: number, color = 0x10b981) => {
      const mesh = new THREE.Mesh(
        new THREE.TorusGeometry(6.2, 0.35, 10, 30),
        new THREE.MeshStandardMaterial({
          color,
          emissive: color,
          emissiveIntensity: 0.95,
        })
      );
      mesh.position.set(x, y, z);
      stageGroup.add(mesh);
      gates.push({ mesh, passed: false });
    };

    const spawnLaser = (
      x: number,
      y: number,
      z: number,
      vx: number,
      vy: number,
      vz: number,
      fromPlayer: boolean
    ) => {
      const color = fromPlayer ? 0x22d3ee : 0xf43f5e;
      const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(fromPlayer ? 0.35 : 0.55, 8, 8),
        new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 1.4 })
      );
      mesh.position.set(x, y, z);
      stageGroup.add(mesh);
      lasers.push({ mesh, vx, vy, vz, fromPlayer, life: 2.4 });
    };

    const loadStage = (lvl: CyberLevelNumber, diff: GameDifficulty) => {
      activeLevel = lvl;
      activeDifficulty = diff;
      const diffCfg = DIFFICULTY_CONFIGS[diff];
      const spec = getStageMissionSpec('game-data-core', lvl, diff);
      stageIsBoss = Boolean(spec.isBossStage);
      const hpMult = diffCfg.enemyHpMult;
      const spdMult = diffCfg.enemySpeedMult;

      clearGroup(stageGroup);
      crystals = [];
      infected = [];
      gates = [];
      lasers = [];
      planets = [];

      if (lvl === 1) {
        // LEVEL 1: Outer Orbit Crystal Harvest
        addPlanet(-38, 12, -55, 14, 0x0ea5e9, 0x22d3ee);
        addPlanet(44, -10, -85, 11, 0x6366f1, 0xa855f7);

        addGate(0, 2, 0, 0x10b981);
        addGate(-14, 5, -36, 0x10b981);
        addGate(12, 2, -68, 0x10b981);

        const crystalCoords: [number, number, number][] = [
          [0, 2, 10],
          [-8, 3, -12],
          [8, 1, -18],
          [-14, 5, -36],
          [0, 6, -48],
          [14, 4, -56],
          [12, 2, -68],
          [0, 3, -78],
        ];
        crystalCoords.forEach(([x, y, z]) => addCrystal(x, y, z));

        const enemyCoords: [number, number, number][] = [
          [-6, 3, -8],
          [8, 2, -26],
          [-12, 4, -44],
          [10, 4, -60],
          [0, 2, -74],
        ];
        enemyCoords.forEach(([x, y, z]) => addInfected(x, y, z, 2.2, Math.round(40 * hpMult)));

        showBanner('Level 1: Fly through 3 Warp Rings, Collect 8 Crystals & Blast 5 Corrupted Cubes!', 3.4);
      } else if (lvl === 2) {
        // LEVEL 2: Hyper-Tunnel Gauntlet
        addPlanet(0, -32, -95, 22, 0x7c3aed, 0x22d3ee);

        for (let i = 0; i < 10; i++) {
          const z = 8 - i * 16;
          const x = Math.sin(i * 0.7) * 12;
          const y = Math.cos(i * 0.6) * 4;
          if (i % 2 === 1) {
            addGate(x, y, z, 0x22d3ee);
          } else {
            const deco = new THREE.Mesh(
              new THREE.TorusGeometry(8.5, 0.22, 8, 28),
              new THREE.MeshBasicMaterial({ color: 0x6366f1, transparent: true, opacity: 0.4 })
            );
            deco.position.set(x, y, z);
            stageGroup.add(deco);
          }
          addCrystal(x + (i % 2 === 0 ? 3 : -3), y, z - 4);
          addInfected(x - (i % 2 === 0 ? 3 : -3), y + 1.5, z - 10, 2.0, Math.round(50 * hpMult), 0, 0, 2.4 * spdMult);
        }

        showBanner('Level 2: Boost through the Hyper-Tunnel! Clear 5 Gates, 10 Crystals & 10 Asteroids!', 3.4);
      } else if (lvl === 3) {
        // LEVEL 3: Corrupted Core Leviathan Boss
        pylonOrbitCenterZ = -36;
        pylonOrbitRadius = 14;
        addPlanet(-55, 16, -65, 18, 0x312e81, 0xf43f5e);
        addPlanet(55, -14, -75, 15, 0x0f172a, 0x22d3ee);

        addInfected(0, 4, pylonOrbitCenterZ, 5.2, Math.round(360 * hpMult), 0, 0, 0, { isBoss: true });
        for (let i = 0; i < 4; i++) {
          const ang = (i * Math.PI) / 2;
          addInfected(
            Math.cos(ang) * pylonOrbitRadius,
            4,
            pylonOrbitCenterZ + Math.sin(ang) * pylonOrbitRadius,
            2.3,
            Math.round(60 * hpMult),
            0,
            0,
            0,
            { isPylon: true, orbitAngle: ang }
          );
        }

        addGate(-18, 3, -14, 0x22d3ee);
        addGate(18, 3, -14, 0x22d3ee);
        addGate(0, 6, -62, 0x22d3ee);
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          addCrystal(Math.cos(a) * 24, 3, pylonOrbitCenterZ + Math.sin(a) * 24);
        }

        cyber3dAudio.bossRoar();
        showBanner('Level 3 BOSS: Blast the 4 Purple Shield Pylons, then Destroy the Leviathan Core!', 3.8);
      } else if (lvl === 4) {
        // LEVEL 4: Deep Space Omega Core
        pylonOrbitCenterZ = -38;
        pylonOrbitRadius = 16;
        addPlanet(-58, 18, -75, 20, 0x0f172a, 0x10b981);
        addPlanet(58, -12, -85, 16, 0x4c1d95, 0xf43f5e);

        addInfected(0, 4, pylonOrbitCenterZ, 5.8, Math.round(480 * hpMult), 0, 0, 0, { isBoss: true });
        for (let i = 0; i < 6; i++) {
          const ang = (i * Math.PI) / 3;
          addInfected(
            Math.cos(ang) * pylonOrbitRadius,
            4,
            pylonOrbitCenterZ + Math.sin(ang) * pylonOrbitRadius,
            2.4,
            Math.round(70 * hpMult),
            0,
            0,
            0,
            { isPylon: true, orbitAngle: ang }
          );
        }

        addGate(-20, 3, -12, 0x10b981);
        addGate(20, 3, -12, 0x10b981);
        addGate(-16, 5, -62, 0x10b981);
        addGate(16, 5, -62, 0x10b981);

        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          addCrystal(Math.cos(a) * 26, 3, pylonOrbitCenterZ + Math.sin(a) * 26);
        }

        cyber3dAudio.bossRoar();
        showBanner('Level 4 OMEGA BOSS: Shatter all 6 Pylons & Destroy the Omega Core!', 3.8);
      } else if (stageIsBoss) {
        // LEVEL 5, 7, 9...: Dynamic Escalating Leviathan Core Boss Sectors
        const pylonCount = Math.min(10, 5 + Math.floor((lvl - 3) / 2));
        pylonOrbitCenterZ = -40;
        pylonOrbitRadius = 17;
        addPlanet(-60, 18, -78, 20, 0x312e81, 0xf43f5e);
        addPlanet(60, -14, -88, 17, 0x0f172a, 0x22d3ee);

        const bossHp = Math.round((460 + (lvl - 5) * 65) * hpMult);
        const pylonHp = Math.round((68 + (lvl - 5) * 10) * hpMult);
        addInfected(0, 4, pylonOrbitCenterZ, 6.0, bossHp, 0, 0, 0, { isBoss: true });

        for (let i = 0; i < pylonCount; i++) {
          const ang = (i / pylonCount) * Math.PI * 2;
          addInfected(
            Math.cos(ang) * pylonOrbitRadius,
            4,
            pylonOrbitCenterZ + Math.sin(ang) * pylonOrbitRadius,
            2.35,
            pylonHp,
            0,
            0,
            0,
            { isPylon: true, orbitAngle: ang }
          );
        }

        addGate(-22, 3, -10, 0x22d3ee);
        addGate(22, 3, -10, 0x22d3ee);
        addGate(-18, 5, -66, 0x10b981);
        addGate(18, 5, -66, 0x10b981);

        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          addCrystal(Math.cos(a) * 27, 3, pylonOrbitCenterZ + Math.sin(a) * 27);
        }

        cyber3dAudio.bossRoar();
        showBanner(`Level ${lvl} BOSS: Shatter ${pylonCount} Shield Pylons & Destroy the Core!`, 3.8);
      } else {
        // LEVEL 6, 8, 10...: Procedural Hyper-Tunnel & Asteroid Gauntlet
        const gatesCount = Math.min(10, 5 + Math.floor((lvl - 2) / 2));
        const segments = gatesCount * 2;
        const cubesTarget = Math.min(18, 9 + Math.floor((lvl - 3) * 1.5));
        const palettes = [0x0ea5e9, 0x7c3aed, 0x10b981, 0xf59e0b];
        addPlanet(0, -34, -105, 24, palettes[(lvl - 6) % palettes.length], 0x22d3ee);

        let spawnedCubes = 0;
        for (let i = 0; i < segments; i++) {
          const z = 8 - i * (140 / segments);
          const x = Math.sin(i * 0.65 + lvl * 0.3) * 14;
          const y = Math.cos(i * 0.55 + lvl * 0.2) * 4.5;
          if (i % 2 === 1) {
            addGate(x, y, z, 0x22d3ee);
          } else {
            const deco = new THREE.Mesh(
              new THREE.TorusGeometry(8.8, 0.22, 8, 28),
              new THREE.MeshBasicMaterial({ color: 0x818cf8, transparent: true, opacity: 0.42 })
            );
            deco.position.set(x, y, z);
            stageGroup.add(deco);
          }
          addCrystal(x + (i % 2 === 0 ? 3.2 : -3.2), y, z - 3.5);
          if (spawnedCubes < cubesTarget) {
            const cubeHp = Math.round((52 + (lvl - 4) * 8) * hpMult);
            const driftZ = (2.4 + Math.min(2.2, (lvl - 4) * 0.22)) * spdMult;
            addInfected(x - (i % 2 === 0 ? 3.2 : -3.2), y + 1.5, z - 8, 2.05, cubeHp, 0, 0, driftZ);
            spawnedCubes++;
          }
        }
        while (spawnedCubes < cubesTarget) {
          const angle = spawnedCubes * 1.1;
          addInfected(
            Math.sin(angle) * 18,
            Math.cos(angle) * 5,
            -40 - (spawnedCubes % 5) * 18,
            2.1,
            Math.round((55 + (lvl - 4) * 8) * hpMult),
            0,
            0,
            2.6 * spdMult
          );
          spawnedCubes++;
        }

        showBanner(
          `Level ${lvl}: Clear ${gatesCount} Warp Gates, ${segments} Crystals & ${cubesTarget} Asteroids!`,
          3.6
        );
      }

      player.x = 0;
      player.y = 2;
      player.z = 34;
      player.yaw = 0;
      player.pitch = 0;
      player.bank = 0;
      player.rollBoost = 0;
      player.health = diffCfg.playerMaxHealth;
      player.maxHealth = diffCfg.playerMaxHealth;
      player.lives = diffCfg.startingLives;
      player.score = 0;
      player.coins = 0;
      player.invuln = 0;
      player.fireCd = 0;

      ship.root.position.set(player.x, player.y, player.z);
      camera.position.set(0, 6, 46);
      camera.lookAt(0, 2, 0);
    };

    controllerRef.current = { loadStage };
    loadStage(selectedLevel, selectedDifficulty);

    // Unused helper import check cleanup: buildCheckpointPad & buildMalwareMonsterModel
    // Add subtle orbital checkpoint beacons near start for visual anchor
    void buildCheckpointPad;
    void buildMalwareMonsterModel;

    let hudAccum = 0;

    const stopLoop = createLoopScheduler(renderer, scene, camera, isSoftwareGl, (dt, elapsed) => {
      starPoints.rotation.y += dt * 0.012;
      for (const pl of planets) {
        pl.rotation.y += dt * 0.14;
      }

      if (phaseRef.current === 'start') {
        camera.position.set(Math.sin(elapsed * 0.25) * 44, 14, Math.cos(elapsed * 0.25) * 44);
        camera.lookAt(0, 2, -20);
        return;
      }

      if (phaseRef.current !== 'playing') return;

      if (player.invuln > 0) player.invuln = Math.max(0, player.invuln - dt);
      if (player.fireCd > 0) player.fireCd = Math.max(0, player.fireCd - dt);
      if (player.bannerTimer > 0) {
        player.bannerTimer -= dt;
        if (player.bannerTimer <= 0) player.bannerText = null;
      }

      const inp = inputRef.current;

      // Steer yaw (A/D) + Pitch/Climb (W/S) + Cruise forward (Shift = Hyper-Boost)
      const turnRate = 1.85;
      player.yaw -= inp.moveX * turnRate * dt;
      player.bank = THREE.MathUtils.lerp(player.bank, -inp.moveX * 0.55, Math.min(1, dt * 8));
      player.pitch = THREE.MathUtils.lerp(player.pitch, inp.moveY * 0.38, Math.min(1, dt * 7));

      // Barrel-roll evade boost on Space / Jump
      if (inp.jumpPressed) {
        inp.jumpPressed = false;
        if (player.rollBoost <= 0) {
          player.rollBoost = 0.45;
          player.invuln = Math.max(player.invuln, 0.5);
          cyber3dAudio.dash();
        }
      }
      if (player.rollBoost > 0) player.rollBoost = Math.max(0, player.rollBoost - dt);

      const isBoost = inp.sprintHeld || player.rollBoost > 0;
      const forwardSpeed = isBoost ? 30 : 17.5;

      const fx = -Math.sin(player.yaw);
      const fz = -Math.cos(player.yaw);
      player.x = THREE.MathUtils.clamp(player.x + fx * forwardSpeed * dt, -58, 58);
      player.z = THREE.MathUtils.clamp(player.z + fz * forwardSpeed * dt, -155, 55);
      player.y = THREE.MathUtils.clamp(player.y + inp.moveY * 14 * dt, -12, 24);

      // Thruster flame animation
      const flameScale = isBoost ? 1.85 : 1.0 + Math.sin(elapsed * 22) * 0.15;
      ship.thrusterLeft.scale.set(1, flameScale, 1);
      ship.thrusterRight.scale.set(1, flameScale, 1);

      ship.shieldBubble.visible = inp.shieldHeld;
      if (inp.shieldHeld) ship.shieldBubble.rotation.y += dt * 3;

      // Dual Plasma Cannons (E / F / Click / Action)
      if (inp.actionPressed && player.fireCd <= 0) {
        inp.actionPressed = false;
        player.fireCd = 0.18;
        cyber3dAudio.laser();

        const rightX = Math.cos(player.yaw);
        const rightZ = -Math.sin(player.yaw);
        const speed = 72;
        const vy = inp.moveY * 18;
        spawnLaser(player.x - rightX * 1.4, player.y, player.z - rightZ * 1.4, fx * speed, vy, fz * speed, true);
        spawnLaser(player.x + rightX * 1.4, player.y, player.z + rightZ * 1.4, fx * speed, vy, fz * speed, true);
      } else {
        inp.actionPressed = false;
      }

      const damageShip = (amt: number) => {
        if (inp.shieldHeld) {
          cyber3dAudio.shieldBlock();
          return false;
        }
        if (player.invuln > 0) return false;
        const scaledAmt = Math.round(amt * DIFFICULTY_CONFIGS[activeDifficulty].enemyDamageMult);
        player.health -= scaledAmt;
        player.invuln = 0.95;
        cyber3dAudio.hit();
        if (player.health <= 0) {
          player.lives -= 1;
          if (player.lives <= 0) {
            player.health = 0;
            cyber3dAudio.gameOver();
            setSaveState(recordLevelAttemptDefeat('game-data-core', userUidRef.current));
            setPhase('defeat');
            return true;
          }
          player.health = player.maxHealth;
          player.x = 0;
          player.y = 2;
          player.z = 34;
          player.yaw = 0;
          showBanner('Starfighter Respawned at Orbital Entry!', 2.0);
        }
        return false;
      };

      // Checkpoints (Warp Rings)
      let gatesDone = 0;
      for (const g of gates) {
        g.mesh.rotation.z += dt * 0.9;
        if (
          !g.passed &&
          Math.hypot(g.mesh.position.x - player.x, g.mesh.position.y - player.y, g.mesh.position.z - player.z) < 6.8
        ) {
          g.passed = true;
          (g.mesh.material as THREE.MeshStandardMaterial).color.setHex(0xfacc15);
          (g.mesh.material as THREE.MeshStandardMaterial).emissive.setHex(0xfacc15);
          player.score += 150;
          player.health = Math.min(player.maxHealth, player.health + 20);
          cyber3dAudio.checkpoint();
          showBanner('Warp Gate Checkpoint Cleared · Hull +20%!', 1.8);
        }
        if (g.passed) gatesDone++;
      }

      // Safe Data Crystals
      let crystalsLeft = 0;
      for (const c of crystals) {
        if (c.collected) continue;
        crystalsLeft++;
        c.mesh.rotation.y += dt * 2.4;
        if (
          Math.hypot(
            c.mesh.position.x - player.x,
            c.mesh.position.y + 1.2 - player.y,
            c.mesh.position.z - player.z
          ) < 3.4
        ) {
          c.collected = true;
          c.mesh.visible = false;
          player.coins += 12;
          player.score += 110;
          cyber3dAudio.collectCoin();
        }
      }

      // Infected Objects, Pylons & Leviathan Boss
      let pylonsAlive = 0;
      for (const inf of infected) {
        if (!inf.destroyed && inf.isPylon) pylonsAlive++;
      }

      let infectedLeft = 0;
      let bossLeft = 0;
      let bossHpStr = '';
      for (const inf of infected) {
        if (inf.destroyed) continue;
        infectedLeft++;
        if (inf.isBoss) {
          bossLeft++;
          bossHpStr = ` · Core HP ${Math.max(0, Math.round(inf.hp))}/${inf.maxHp}`;
        }

        inf.mesh.rotation.x += dt * 0.9;
        inf.mesh.rotation.y += dt * 1.1;

        if (inf.isPylon && inf.orbitAngle !== undefined) {
          inf.orbitAngle += dt * 0.95 * DIFFICULTY_CONFIGS[activeDifficulty].enemySpeedMult;
          inf.mesh.position.set(
            Math.cos(inf.orbitAngle) * pylonOrbitRadius,
            4,
            pylonOrbitCenterZ + Math.sin(inf.orbitAngle) * pylonOrbitRadius
          );
        } else if (!inf.isBoss) {
          inf.mesh.position.x += inf.vx * dt;
          inf.mesh.position.y += inf.vy * dt;
          inf.mesh.position.z += inf.vz * dt;
          if (inf.mesh.position.z > 42) inf.mesh.position.z = -120;
        } else {
          // Boss fires plasma volleys at player
          inf.shootCd = (inf.shootCd ?? 1.5) - dt;
          if (inf.shootCd <= 0) {
            inf.shootCd = 1.65 / DIFFICULTY_CONFIGS[activeDifficulty].enemySpeedMult;
            const dx = player.x - inf.mesh.position.x;
            const dy = player.y - inf.mesh.position.y;
            const dz = player.z - inf.mesh.position.z;
            const len = Math.hypot(dx, dy, dz) || 1;
            const boltSpd = 28 * DIFFICULTY_CONFIGS[activeDifficulty].enemySpeedMult;
            spawnLaser(
              inf.mesh.position.x,
              inf.mesh.position.y,
              inf.mesh.position.z,
              (dx / len) * boltSpd,
              (dy / len) * boltSpd,
              (dz / len) * boltSpd,
              false
            );
          }
        }

        // Ship collision
        const d = Math.hypot(
          inf.mesh.position.x - player.x,
          inf.mesh.position.y - player.y,
          inf.mesh.position.z - player.z
        );
        if (d < inf.radius + 1.8) {
          if (damageShip(25)) return;
        }
      }

      // Lasers update
      for (let i = lasers.length - 1; i >= 0; i--) {
        const l = lasers[i];
        l.life -= dt;
        l.mesh.position.x += l.vx * dt;
        l.mesh.position.y += l.vy * dt;
        l.mesh.position.z += l.vz * dt;

        let remove = l.life <= 0;
        if (!remove && l.fromPlayer) {
          for (const inf of infected) {
            if (inf.destroyed) continue;
            const d = Math.hypot(
              l.mesh.position.x - inf.mesh.position.x,
              l.mesh.position.y - inf.mesh.position.y,
              l.mesh.position.z - inf.mesh.position.z
            );
            if (d < inf.radius + 1.1) {
              remove = true;
              if (inf.isBoss && pylonsAlive > 0) {
                showBanner('Destroy all Orbiting Shield Pylons first!', 1.5);
                cyber3dAudio.shieldBlock();
              } else {
                inf.hp -= 26;
                cyber3dAudio.hit();
                if (inf.hp <= 0) {
                  inf.destroyed = true;
                  inf.mesh.visible = false;
                  player.score += inf.isBoss ? 1200 : 180;
                  player.coins += inf.isBoss ? 50 : 10;
                  cyber3dAudio.explosion();
                  if (inf.isPylon && pylonsAlive - 1 === 0) {
                    showBanner('Boss Shields Down! Attack the Leviathan Core!', 2.6);
                  }
                }
              }
              break;
            }
          }
        } else if (!remove && !l.fromPlayer) {
          const d = Math.hypot(
            l.mesh.position.x - player.x,
            l.mesh.position.y - player.y,
            l.mesh.position.z - player.z
          );
          if (d < 2.2) {
            remove = true;
            if (damageShip(20)) return;
          }
        }

        if (remove) {
          stageGroup.remove(l.mesh);
          l.mesh.geometry.dispose();
          (l.mesh.material as THREE.Material).dispose();
          lasers.splice(i, 1);
        }
      }

      // Victory condition per stage
      const stageWon = stageIsBoss
        ? bossLeft === 0 && pylonsAlive === 0
        : gatesDone >= gates.length && crystalsLeft === 0 && infectedLeft === 0;

      if (stageWon) {
        const diffCfg = DIFFICULTY_CONFIGS[activeDifficulty];
        const stars =
          player.lives >= diffCfg.startingLives
            ? 3
            : player.lives >= Math.max(1, diffCfg.startingLives - 1)
            ? 2
            : 1;
        const rawScore = player.score + player.lives * 160 + 400 + activeLevel * 50;
        setEarnedStars(stars);
        const result = recordLevelCompletion(
          'game-data-core',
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

      // Sync starfighter & cinematic chase camera
      ship.root.position.set(player.x, player.y, player.z);
      ship.root.rotation.order = 'YXZ';
      ship.root.rotation.y = player.yaw;
      ship.root.rotation.x = player.pitch;
      ship.root.rotation.z = player.bank + (player.rollBoost > 0 ? (player.rollBoost / 0.45) * Math.PI * 2 : 0);
      ship.root.visible = player.invuln <= 0 || Math.floor(elapsed * 18) % 2 === 0;

      const camTarget = new THREE.Vector3(
        player.x - fx * 12,
        player.y + 3.8,
        player.z - fz * 12
      );
      camera.position.lerp(camTarget, Math.min(1, dt * 7.5));
      camera.lookAt(player.x + fx * 14, player.y + player.pitch * 6, player.z + fz * 14);

      const targetFov = isBoost ? 72 : 62;
      if (Math.abs(camera.fov - targetFov) > 0.1) {
        camera.fov = THREE.MathUtils.lerp(camera.fov, targetFov, Math.min(1, dt * 6));
        camera.updateProjectionMatrix();
      }

      hudAccum += dt;
      if (hudAccum >= 0.08) {
        hudAccum = 0;
        const obj = stageIsBoss
          ? `Pylons: ${pylonsAlive}${bossHpStr}`
          : `Gates: ${gatesDone}/${gates.length} · Crystals Left: ${crystalsLeft} · Infected: ${infectedLeft}`;
        setHud({
          health: Math.max(0, Math.round(player.health)),
          maxHealth: player.maxHealth,
          lives: player.lives,
          score: player.score,
          coins: player.coins,
          checkpointsDone: gatesDone,
          checkpointsTotal: gates.length,
          objectiveText: obj,
          timeLeftSec: null,
          bannerText: player.bannerText,
        });
      }
    });

    return () => {
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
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

  return (
    <GameShell3D
      meta={META}
      progress={saveState.games['game-data-core']}
      musicTheme="space"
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
      onToggleMute={() => setSaveState(toggleGamesMuted(userUidRef.current))}
      inputRef={inputRef}
      canvasMountRef={mountRef}
      controlsGuide={{
        move: 'WASD / Arrows: Steer & Climb/Dive',
        jump: 'Space: Barrel-Roll Evade',
        action: 'E / F / Click: Fire Lasers',
        secondary: 'Shift: Hyper-Boost · Q: Shield',
      }}
      earnedStars={earnedStars}
    />
  );
};

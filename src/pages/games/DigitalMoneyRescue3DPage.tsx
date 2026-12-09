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

interface BankDeck {
  x: number;
  y: number;
  z: number;
  halfW: number;
  halfD: number;
}

interface MovingPlatform {
  mesh: THREE.Group;
  ax: number;
  ay: number;
  az: number;
  bx: number;
  by: number;
  bz: number;
  halfW: number;
  halfD: number;
  speed: number;
  phase: number;
  x: number;
  y: number;
  z: number;
  dx: number;
  dy: number;
  dz: number;
}

interface LaserBeam {
  mesh: THREE.Mesh;
  ax: number;
  az: number;
  bx: number;
  bz: number;
  y: number;
  halfLen: number;
  axis: 'x' | 'z';
  speed: number;
  phase: number;
}

interface DigitalThief {
  mesh: THREE.Group;
  waypoints: [number, number, number][];
  wpIdx: number;
  speed: number;
  stunned: boolean;
  caught: boolean;
}

interface VaultCoin {
  mesh: THREE.Group;
  x: number;
  y: number;
  z: number;
  collected: boolean;
}

interface WalletKiosk {
  mesh: THREE.Group;
  x: number;
  y: number;
  z: number;
  locked: boolean;
}

const META = CYBER_GAMES_CATALOG.find((g) => g.id === 'game-money-rescue')!;

export const DigitalMoneyRescue3DPage: React.FC = () => {
  const { setCurrentPage, user } = useApp();
  const userUidRef = useRef<string | undefined>(user?.uid);
  userUidRef.current = user?.uid;
  const displayNameRef = useRef<string | undefined>(user?.displayName);
  displayNameRef.current = user?.displayName;

  const mountRef = useRef<HTMLDivElement | null>(null);

  const [saveState, setSaveState] = useState(() => loadGamesProgress(user?.uid));
  const initialLaunch = useRef(
    consumePendingGameConfig(
      'game-money-rescue',
      loadGamesProgress(user?.uid).games['game-money-rescue']?.highestUnlockedLevel || 1,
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
        Math.max(1, latest.games['game-money-rescue']?.highestUnlockedLevel || 1)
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
    checkpointsTotal: 1,
    objectiveText: 'Catch Digital Thieves & Lock Wallets',
    timeLeftSec: 110,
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
      bgColor: 0x040b1d,
      fogColor: 0x040b1d,
      fogDensity: 0.009,
      fov: 58,
      far: 240,
    });
    const { renderer, scene, camera, isSoftwareGl, maxAnisotropy, cleanup } = bundle;

    const keyLight = setupCyberLighting(scene, {
      keyColor: 0xe0f2fe,
      skyColor: 0x3b82f6,
      groundColor: 0x172554,
      rimColor: 0x22d3ee,
      shadowBounds: 42,
    });

    const floorTex = createGridFloorTexture('#06102b', '#3b82f6', '#1e3a8a', maxAnisotropy, 28);
    const bankFacade = createBuildingFacadeTexture('#0a153a', '#60a5fa', '#facc15', maxAnisotropy);

    // Decorative financial tower backdrop around vault chasm
    const towerCoords: [number, number, number, number][] = [
      [-34, -28, 12, 26],
      [34, -28, 12, 28],
      [-36, 12, 10, 22],
      [36, 12, 10, 22],
      [0, -46, 20, 30],
    ];
    for (const [tx, tz, tw, th] of towerCoords) {
      const tower = new THREE.Mesh(
        new THREE.BoxGeometry(tw, th, tw),
        new THREE.MeshStandardMaterial({ map: bankFacade, roughness: 0.42, metalness: 0.5 })
      );
      tower.position.set(tx, th / 2 - 4, tz);
      scene.add(tower);
    }

    const stageGroup = new THREE.Group();
    scene.add(stageGroup);

    const hero = buildCyberHeroModel({
      suitColor: 0x0f172a,
      accentColor: 0x38bdf8,
      style: 'ranger',
    });
    scene.add(hero.root);

    // Stun wave mesh
    const stunWave = new THREE.Mesh(
      new THREE.RingGeometry(0.7, 3.1, 24),
      new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    stunWave.rotation.x = -Math.PI / 2;
    scene.add(stunWave);

    let activeLevel: CyberLevelNumber = 1;
    let activeDifficulty: GameDifficulty = 'medium';
    let decks: BankDeck[] = [];
    let platforms: MovingPlatform[] = [];
    let lasers: LaserBeam[] = [];
    let thieves: DigitalThief[] = [];
    let coins: VaultCoin[] = [];
    let kiosks: WalletKiosk[] = [];
    let checkpoints: { mesh: THREE.Group; x: number; y: number; z: number; activated: boolean }[] = [];

    const player = {
      x: 0,
      y: 0,
      z: 22,
      vy: 0,
      yaw: Math.PI,
      grounded: true,
      spawnX: 0,
      spawnY: 0,
      spawnZ: 22,
      health: 100,
      maxHealth: 100,
      lives: 3,
      score: 0,
      coins: 0,
      requiredCoins: 10,
      invuln: 0,
      pulseTimer: 0,
      timeLeft: 110,
      bannerText: null as string | null,
      bannerTimer: 0,
    };

    const showBanner = (txt: string, sec = 2.5) => {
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

    const addDeck = (x: number, y: number, z: number, w: number, d: number, color = 0x3b82f6) => {
      const slab = new THREE.Mesh(
        new THREE.BoxGeometry(w, 1.2, d),
        new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.5, metalness: 0.35 })
      );
      slab.position.set(x, y - 0.6, z);
      slab.receiveShadow = true;
      stageGroup.add(slab);

      const trim = new THREE.Mesh(
        new THREE.BoxGeometry(w + 0.18, 0.16, d + 0.18),
        new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.85 })
      );
      trim.position.set(x, y - 0.06, z);
      stageGroup.add(trim);

      decks.push({ x, y, z, halfW: w / 2, halfD: d / 2 });
    };

    const addMovingPlatform = (
      ax: number,
      ay: number,
      az: number,
      bx: number,
      by: number,
      bz: number,
      w: number,
      d: number,
      speed: number,
      phaseOffset = 0
    ) => {
      const grp = new THREE.Group();
      const base = new THREE.Mesh(
        new THREE.BoxGeometry(w, 0.5, d),
        new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.3, metalness: 0.75 })
      );
      base.position.y = -0.25;
      const rim = new THREE.Mesh(
        new THREE.BoxGeometry(w + 0.16, 0.14, d + 0.16),
        new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x06b6d4, emissiveIntensity: 0.95 })
      );
      rim.position.y = -0.04;
      grp.add(base, rim);
      grp.position.set(ax, ay, az);
      stageGroup.add(grp);

      platforms.push({
        mesh: grp,
        ax,
        ay,
        az,
        bx,
        by,
        bz,
        halfW: w / 2,
        halfD: d / 2,
        speed,
        phase: phaseOffset,
        x: ax,
        y: ay,
        z: az,
        dx: 0,
        dy: 0,
        dz: 0,
      });
    };

    const addLaser = (
      ax: number,
      az: number,
      bx: number,
      bz: number,
      y: number,
      len: number,
      axis: 'x' | 'z',
      speed: number,
      phaseOffset = 0
    ) => {
      const mesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.14, len, 10),
        new THREE.MeshStandardMaterial({
          color: 0xf43f5e,
          emissive: 0xf43f5e,
          emissiveIntensity: 1.4,
        })
      );
      if (axis === 'x') mesh.rotation.z = Math.PI / 2;
      else mesh.rotation.x = Math.PI / 2;
      mesh.position.set(ax, y + 0.85, az);
      stageGroup.add(mesh);

      lasers.push({
        mesh,
        ax,
        az,
        bx,
        bz,
        y: y + 0.85,
        halfLen: len / 2,
        axis,
        speed,
        phase: phaseOffset,
      });
    };

    const addThief = (waypoints: [number, number, number][], speed: number) => {
      const mesh = buildMalwareMonsterModel('thief', 0xfacc15);
      mesh.position.set(waypoints[0][0], waypoints[0][1], waypoints[0][2]);
      stageGroup.add(mesh);
      thieves.push({ mesh, waypoints, wpIdx: 1 % waypoints.length, speed, stunned: false, caught: false });
    };

    const addCoin = (x: number, y: number, z: number) => {
      const mesh = buildCollectibleModel('coin', 0xfacc15);
      mesh.position.set(x, y, z);
      stageGroup.add(mesh);
      coins.push({ mesh, x, y, z, collected: false });
    };

    const addKiosk = (x: number, y: number, z: number) => {
      const mesh = buildCollectibleModel('terminal', 0x3b82f6);
      mesh.position.set(x, y, z);
      stageGroup.add(mesh);
      kiosks.push({ mesh, x, y, z, locked: false });
    };

    const addCheckpoint = (x: number, y: number, z: number) => {
      const pad = buildCheckpointPad(0x10b981);
      pad.position.set(x, y, z);
      stageGroup.add(pad);
      checkpoints.push({ mesh: pad, x, y, z, activated: false });
    };

    const loadStage = (lvl: CyberLevelNumber, diff: GameDifficulty) => {
      activeLevel = lvl;
      activeDifficulty = diff;
      const diffCfg = DIFFICULTY_CONFIGS[diff];
      const spec = getStageMissionSpec('game-money-rescue', lvl, diff);
      const spdMult = diffCfg.enemySpeedMult;

      clearGroup(stageGroup);
      decks = [];
      platforms = [];
      lasers = [];
      thieves = [];
      coins = [];
      kiosks = [];
      checkpoints = [];

      if (lvl === 1) {
        // STAGE 1: Marketplace Pickpocket Chase
        addDeck(0, 0, 0, 46, 54, 0x3b82f6);

        addThief(
          [
            [-14, 0, 10],
            [14, 0, 10],
            [14, 0, -14],
            [-14, 0, -14],
          ],
          6.8 * spdMult
        );
        addThief(
          [
            [16, 0, -4],
            [-16, 0, -4],
            [-16, 0, -20],
            [16, 0, -20],
          ],
          7.2 * spdMult
        );
        addThief(
          [
            [0, 0, 14],
            [-18, 0, 0],
            [0, 0, -22],
            [18, 0, 0],
          ],
          7.4 * spdMult
        );

        addKiosk(-15, 0, -18);
        addKiosk(15, 0, -18);

        for (let i = -12; i <= 12; i += 6) {
          addCoin(i, 0, 4);
          addCoin(i, 0, -10);
        }
        addCheckpoint(0, 0, 0);

        addLaser(-8, 0, 8, 0, 0, 12, 'z', 0.35 * spdMult, 0);

        player.timeLeft = spec.timeLimitSec ?? 110;
        player.requiredCoins = 10;
        player.spawnX = 0;
        player.spawnY = 0;
        player.spawnZ = 21;
        showBanner('Level 1: Stun 3 Thieves (E/F), Collect 10 Coins & Lock 2 Wallets!', 3.2);
      } else if (lvl === 2) {
        // STAGE 2: Moving Vault Platform Heist
        addDeck(0, 0, 20, 26, 18, 0x3b82f6);
        addDeck(0, 0, -2, 24, 14, 0x6366f1);
        addDeck(0, 0, -26, 30, 18, 0x22d3ee);

        addMovingPlatform(-7, 0, 9, 7, 0, 9, 6.5, 5.5, 0.35, 0);
        addMovingPlatform(7, 0, -14, -7, 0, -14, 6.5, 5.5, 0.38, 0.5);
        addMovingPlatform(0, 0, 9, 0, 2.5, -2, 5.5, 5.5, 0.28, 0.25);

        addThief(
          [
            [-9, 0, -6],
            [9, 0, -6],
            [9, 0, 2],
            [-9, 0, 2],
          ],
          7.4 * spdMult
        );
        addThief(
          [
            [-11, 0, -20],
            [11, 0, -20],
            [11, 0, -32],
            [-11, 0, -32],
          ],
          7.8 * spdMult
        );
        addThief(
          [
            [11, 0, -30],
            [-11, 0, -30],
            [-11, 0, -22],
            [11, 0, -22],
          ],
          7.8 * spdMult
        );
        addThief(
          [
            [-8, 0, 16],
            [8, 0, 16],
            [8, 0, 24],
            [-8, 0, 24],
          ],
          7.0 * spdMult
        );

        addKiosk(-10, 0, -2);
        addKiosk(-11, 0, -31);
        addKiosk(11, 0, -31);

        addCheckpoint(0, 0, -2);

        addLaser(-8, -2, 8, -2, 0, 11, 'z', 0.45 * spdMult, 0);
        addLaser(-11, -26, 11, -26, 0, 12, 'z', 0.5 * spdMult, 0.4);

        for (const [cx, cz] of [
          [-6, 16],
          [6, 16],
          [0, 9],
          [-6, -2],
          [6, -2],
          [0, -14],
          [-8, -26],
          [8, -26],
          [0, -31],
          [0, -21],
        ]) {
          addCoin(cx, 0, cz);
        }

        player.timeLeft = spec.timeLimitSec ?? 125;
        player.requiredCoins = 10;
        player.spawnX = 0;
        player.spawnY = 0;
        player.spawnZ = 24;
        showBanner('Level 2: Ride Moving Vault Platforms, Catch 4 Thieves & Lock 3 Vaults!', 3.2);
      } else if (lvl === 3) {
        // LEVEL 3: Grand Vault Lockdown Run (Dual-tier + Elevator)
        addDeck(0, 0, 22, 26, 14, 0x3b82f6);
        addDeck(-12, 0, 0, 14, 18, 0x6366f1);
        addDeck(12, 0, 0, 14, 18, 0x6366f1);
        addDeck(0, 4, -24, 34, 20, 0xa855f7);

        addMovingPlatform(-12, 0, 12, 12, 0, 12, 7, 5, 0.42, 0);
        addMovingPlatform(-12, 0, -11, -12, 4, -14, 6.5, 5.5, 0.34, 0);
        addMovingPlatform(12, 0, -11, 12, 4, -14, 6.5, 5.5, 0.34, 0.5);

        addThief([[-16, 0, -6], [-8, 0, -6], [-8, 0, 6], [-16, 0, 6]], 7.8 * spdMult);
        addThief([[8, 0, -6], [16, 0, -6], [16, 0, 6], [8, 0, 6]], 7.8 * spdMult);
        addThief([[-13, 4, -18], [13, 4, -18], [13, 4, -30], [-13, 4, -30]], 8.4 * spdMult);
        addThief([[13, 4, -30], [-13, 4, -30], [-13, 4, -18], [13, 4, -18]], 8.4 * spdMult);
        addThief([[-8, 0, 18], [8, 0, 18], [8, 0, 26], [-8, 0, 26]], 7.6 * spdMult);

        addKiosk(-12, 0, 0);
        addKiosk(12, 0, 0);
        addKiosk(-12, 4, -30);
        addKiosk(12, 4, -30);

        addCheckpoint(0, 4, -18);

        addLaser(-12, -5, -12, 5, 0, 11, 'x', 0.48 * spdMult, 0);
        addLaser(12, 5, 12, -5, 0, 11, 'x', 0.48 * spdMult, 0.5);
        addLaser(-12, -24, 12, -24, 4, 14, 'z', 0.55 * spdMult, 0.2);

        for (const [cx, cy, cz] of [
          [-6, 0, 20],
          [6, 0, 20],
          [-12, 0, -4],
          [-12, 0, 4],
          [12, 0, -4],
          [12, 0, 4],
          [-6, 4, -22],
          [6, 4, -22],
          [-6, 4, -28],
          [6, 4, -28],
          [0, 4, -24],
          [0, 0, 12],
        ]) {
          addCoin(cx, cy, cz);
        }

        player.timeLeft = spec.timeLimitSec ?? 140;
        player.requiredCoins = 12;
        player.spawnX = 0;
        player.spawnY = 0;
        player.spawnZ = 25;
        showBanner('Level 3: Ride Elevators to the Grand Vault, Catch 5 Thieves & Lock 4 Nodes!', 3.4);
      } else if (lvl === 4) {
        // LEVEL 4: Apex Treasury Reserve (Three-tier Gauntlet)
        addDeck(0, 0, 22, 26, 14, 0x3b82f6);
        addDeck(-13, 0, 0, 14, 18, 0x6366f1);
        addDeck(13, 0, 0, 14, 18, 0x6366f1);
        addDeck(0, 4, -22, 34, 18, 0xa855f7);
        addDeck(0, 7.5, -42, 24, 14, 0x10b981);

        addMovingPlatform(-12, 0, 12, 12, 0, 12, 7.2, 5, 0.44, 0);
        addMovingPlatform(-12, 0, -11, -12, 4, -14, 6.8, 5.5, 0.36, 0);
        addMovingPlatform(12, 0, -11, 12, 4, -14, 6.8, 5.5, 0.36, 0.5);
        addMovingPlatform(0, 4, -31, 0, 7.5, -35, 7.5, 5.5, 0.34, 0.2);

        addThief([[-17, 0, -6], [-9, 0, -6], [-9, 0, 6], [-17, 0, 6]], 8.0 * spdMult);
        addThief([[9, 0, -6], [17, 0, -6], [17, 0, 6], [9, 0, 6]], 8.0 * spdMult);
        addThief([[-13, 4, -17], [13, 4, -17], [13, 4, -28], [-13, 4, -28]], 8.6 * spdMult);
        addThief([[13, 4, -28], [-13, 4, -28], [-13, 4, -17], [13, 4, -17]], 8.6 * spdMult);
        addThief([[-8, 7.5, -38], [8, 7.5, -38], [8, 7.5, -46], [-8, 7.5, -46]], 8.4 * spdMult);
        addThief([[-8, 0, 18], [8, 0, 18], [8, 0, 26], [-8, 0, 26]], 7.8 * spdMult);

        addKiosk(-13, 0, 0);
        addKiosk(13, 0, 0);
        addKiosk(-13, 4, -27);
        addKiosk(13, 4, -27);
        addKiosk(0, 7.5, -45);

        addCheckpoint(0, 4, -18);
        addCheckpoint(0, 7.5, -38);

        addLaser(-13, -5, -13, 5, 0, 11, 'x', 0.5 * spdMult, 0);
        addLaser(13, 5, 13, -5, 0, 11, 'x', 0.5 * spdMult, 0.5);
        addLaser(-12, -22, 12, -22, 4, 14, 'z', 0.58 * spdMult, 0.2);
        addLaser(-9, -42, 9, -42, 7.5, 10, 'z', 0.54 * spdMult, 0.4);

        for (const [cx, cy, cz] of [
          [-6, 0, 20],
          [6, 0, 20],
          [-13, 0, -4],
          [-13, 0, 4],
          [13, 0, -4],
          [13, 0, 4],
          [-6, 4, -20],
          [6, 4, -20],
          [-6, 4, -26],
          [6, 4, -26],
          [0, 4, -22],
          [-5, 7.5, -42],
          [5, 7.5, -42],
          [0, 7.5, -40],
        ]) {
          addCoin(cx, cy, cz);
        }

        player.timeLeft = spec.timeLimitSec ?? 155;
        player.requiredCoins = 14;
        player.spawnX = 0;
        player.spawnY = 0;
        player.spawnZ = 25;
        showBanner('Level 4: Ascend to the Apex Treasury, Catch 6 Thieves & Lock 5 Terminals!', 3.6);
      } else {
        // LEVEL 5+: Dynamic Multi-Tier Treasury Citadel
        const palettes = [0x3b82f6, 0x22d3ee, 0xa855f7, 0x10b981, 0xf59e0b];
        const accent = palettes[(lvl - 5) % palettes.length];
        const thiefCount = Math.min(10, 5 + Math.floor((lvl - 2) / 2));
        const kioskCount = Math.min(7, 3 + Math.floor((lvl - 2) / 2));
        const reqCoins = Math.min(24, 12 + (lvl - 4) * 2);
        const tierSpeed = Math.min(11.4, 8.2 + (lvl - 4) * 0.28) * spdMult;
        const laserBoost = Math.min(1.5, 1 + (lvl - 4) * 0.06) * spdMult;

        addDeck(0, 0, 22, 28, 14, accent);
        addDeck(-14, 0, 0, 15, 18, 0x6366f1);
        addDeck(14, 0, 0, 15, 18, 0x6366f1);
        addDeck(0, 4, -22, 36, 18, 0xa855f7);
        addDeck(0, 7.5, -42, 28, 15, 0x10b981);

        addMovingPlatform(-12, 0, 12, 12, 0, 12, 7.5, 5.5, 0.45, 0);
        addMovingPlatform(-13, 0, -11, -13, 4, -14, 7.0, 5.5, 0.38, 0);
        addMovingPlatform(13, 0, -11, 13, 4, -14, 7.0, 5.5, 0.38, 0.5);
        addMovingPlatform(0, 4, -31, 0, 7.5, -35, 8.0, 5.8, 0.36, 0.2);

        const thiefRoutes: [number, number, number][][] = [
          [[-9, 0, 18], [9, 0, 18], [9, 0, 26], [-9, 0, 26]],
          [[-18, 0, -6], [-10, 0, -6], [-10, 0, 6], [-18, 0, 6]],
          [[10, 0, -6], [18, 0, -6], [18, 0, 6], [10, 0, 6]],
          [[-14, 4, -17], [14, 4, -17], [14, 4, -28], [-14, 4, -28]],
          [[14, 4, -28], [-14, 4, -28], [-14, 4, -17], [14, 4, -17]],
          [[-10, 7.5, -38], [10, 7.5, -38], [10, 7.5, -47], [-10, 7.5, -47]],
          [[10, 7.5, -47], [-10, 7.5, -47], [-10, 7.5, -38], [10, 7.5, -38]],
          [[-16, 4, -22], [16, 4, -22], [0, 4, -17], [0, 4, -28]],
          [[-15, 0, -2], [-12, 0, 6], [-18, 0, 2], [-14, 0, -7]],
          [[15, 0, -2], [12, 0, 6], [18, 0, 2], [14, 0, -7]],
        ];
        for (let i = 0; i < thiefCount; i++) {
          addThief(thiefRoutes[i % thiefRoutes.length], tierSpeed + (i % 3) * 0.35);
        }

        const kioskSpots: [number, number, number][] = [
          [-14, 0, 0],
          [14, 0, 0],
          [-13, 4, -27],
          [13, 4, -27],
          [0, 7.5, -46],
          [-9, 7.5, -42],
          [9, 7.5, -42],
        ];
        for (let i = 0; i < kioskCount; i++) {
          addKiosk(kioskSpots[i][0], kioskSpots[i][1], kioskSpots[i][2]);
        }

        addCheckpoint(0, 4, -18);
        addCheckpoint(0, 7.5, -38);

        addLaser(-14, -5, -14, 5, 0, 11, 'x', 0.48 * laserBoost, 0);
        addLaser(14, 5, 14, -5, 0, 11, 'x', 0.48 * laserBoost, 0.5);
        addLaser(-13, -22, 13, -22, 4, 14, 'z', 0.56 * laserBoost, 0.2);
        addLaser(-10, -42, 10, -42, 7.5, 11, 'z', 0.54 * laserBoost, 0.4);
        if (lvl >= 7) {
          addLaser(-7, 22, 7, 22, 0, 10, 'z', 0.44 * laserBoost, 0.15);
        }

        const coinSpots: [number, number, number][] = [
          [-7, 0, 20],
          [7, 0, 20],
          [0, 0, 19],
          [-14, 0, -4],
          [-14, 0, 4],
          [14, 0, -4],
          [14, 0, 4],
          [-7, 4, -20],
          [7, 4, -20],
          [-7, 4, -26],
          [7, 4, -26],
          [0, 4, -22],
          [-6, 7.5, -42],
          [6, 7.5, -42],
          [0, 7.5, -40],
          [-12, 4, -23],
          [12, 4, -23],
        ];
        for (const [cx, cy, cz] of coinSpots) {
          addCoin(cx, cy, cz);
        }

        player.timeLeft = spec.timeLimitSec ?? 165;
        player.requiredCoins = reqCoins;
        player.spawnX = 0;
        player.spawnY = 0;
        player.spawnZ = 25;
        showBanner(
          `Level ${lvl}: Catch ${thiefCount} Thieves, Collect ${reqCoins} Coins & Lock ${kioskCount} Terminals!`,
          3.8
        );
      }

      player.x = player.spawnX;
      player.y = player.spawnY;
      player.z = player.spawnZ;
      player.vy = 0;
      player.yaw = Math.PI;
      player.grounded = true;
      player.health = diffCfg.playerMaxHealth;
      player.maxHealth = diffCfg.playerMaxHealth;
      player.lives = diffCfg.startingLives;
      player.score = 0;
      player.coins = 0;
      player.invuln = 0;
      player.pulseTimer = 0;

      hero.root.position.set(player.x, player.y, player.z);
      camera.position.set(player.x, player.y + 9, player.z + 13);
      camera.lookAt(player.x, player.y + 1.5, player.z - 2);
    };

    controllerRef.current = { loadStage };
    loadStage(selectedLevel, selectedDifficulty);

    let hudAccum = 0;

    const stopLoop = createLoopScheduler(renderer, scene, camera, isSoftwareGl, (dt, elapsed) => {
      if (phaseRef.current === 'start') {
        camera.position.set(Math.sin(elapsed * 0.3) * 34, 15, Math.cos(elapsed * 0.3) * 34);
        camera.lookAt(0, 2, -6);
        return;
      }

      if (phaseRef.current !== 'playing') return;

      player.timeLeft -= dt;
      if (player.timeLeft <= 0) {
        player.timeLeft = 0;
        cyber3dAudio.gameOver();
        setSaveState(recordLevelAttemptDefeat('game-money-rescue', userUidRef.current));
        setPhase('defeat');
        return;
      }

      if (player.invuln > 0) player.invuln = Math.max(0, player.invuln - dt);
      if (player.bannerTimer > 0) {
        player.bannerTimer -= dt;
        if (player.bannerTimer <= 0) player.bannerText = null;
      }

      // Move platforms & carry player if standing on one
      for (const p of platforms) {
        p.phase += dt * p.speed;
        const alpha = 0.5 - 0.5 * Math.cos(p.phase * Math.PI * 2);
        const nx = THREE.MathUtils.lerp(p.ax, p.bx, alpha);
        const ny = THREE.MathUtils.lerp(p.ay, p.by, alpha);
        const nz = THREE.MathUtils.lerp(p.az, p.bz, alpha);
        p.dx = nx - p.x;
        p.dy = ny - p.y;
        p.dz = nz - p.z;
        p.x = nx;
        p.y = ny;
        p.z = nz;
        p.mesh.position.set(nx, ny, nz);

        if (
          player.grounded &&
          Math.abs(player.x - nx) <= p.halfW + 0.3 &&
          Math.abs(player.z - nz) <= p.halfD + 0.3 &&
          Math.abs(player.y - ny) < 0.75
        ) {
          player.x += p.dx;
          player.y += p.dy;
          player.z += p.dz;
        }
      }

      const inp = inputRef.current;
      const moveLen = Math.hypot(inp.moveX, inp.moveY);
      const speed = inp.sprintHeld ? 15.0 : 10.6;

      if (moveLen > 0.08) {
        const nx = inp.moveX / Math.max(1, moveLen);
        const nz = -inp.moveY / Math.max(1, moveLen);
        player.x += nx * speed * dt;
        player.z += nz * speed * dt;

        const targetYaw = Math.atan2(nx, nz);
        let diff = targetYaw - player.yaw;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        player.yaw += diff * Math.min(1, dt * 13);
      }

      if (inp.jumpPressed) {
        inp.jumpPressed = false;
        if (player.grounded) {
          player.vy = 11.8;
          player.grounded = false;
          cyber3dAudio.jump();
        }
      }

      player.vy -= 27 * dt;
      player.y += player.vy * dt;

      // Support check across static decks + moving platforms
      let supportY = -99;
      for (const d of decks) {
        if (
          Math.abs(player.x - d.x) <= d.halfW + 0.35 &&
          Math.abs(player.z - d.z) <= d.halfD + 0.35 &&
          player.y >= d.y - 1.2 &&
          d.y > supportY
        ) {
          supportY = d.y;
        }
      }
      for (const p of platforms) {
        if (
          Math.abs(player.x - p.x) <= p.halfW + 0.35 &&
          Math.abs(player.z - p.z) <= p.halfD + 0.35 &&
          player.y >= p.y - 1.2 &&
          p.y > supportY
        ) {
          supportY = p.y;
        }
      }

      if (supportY > -90 && player.y <= supportY && player.vy <= 0) {
        player.y = supportY;
        player.vy = 0;
        player.grounded = true;
      } else if (player.y > supportY + 0.1) {
        player.grounded = false;
      }

      // Chasm fall respawn
      if (player.y < -8) {
        player.lives -= 1;
        cyber3dAudio.hit();
        if (player.lives <= 0) {
          cyber3dAudio.gameOver();
          setSaveState(recordLevelAttemptDefeat('game-money-rescue', userUidRef.current));
          setPhase('defeat');
          return;
        }
        player.x = player.spawnX;
        player.y = player.spawnY + 0.5;
        player.z = player.spawnZ;
        player.vy = 0;
        player.health = player.maxHealth;
        showBanner('Restored at Last Security Checkpoint!', 2.0);
      }

      hero.shieldMesh.visible = inp.shieldHeld;
      if (inp.shieldHeld) hero.shieldMesh.rotation.y += dt * 3.5;

      // Stun / Lock Action Pulse
      if (inp.actionPressed) {
        inp.actionPressed = false;
        player.pulseTimer = 0.36;
        cyber3dAudio.laser();

        for (const t of thieves) {
          if (t.caught) continue;
          const dist = Math.hypot(t.mesh.position.x - player.x, t.mesh.position.z - player.z);
          if (dist < 4.5 && Math.abs(t.mesh.position.y - player.y) < 2.5) {
            t.caught = true;
            t.mesh.visible = false;
            player.score += 240;
            cyber3dAudio.explosion();
            showBanner('Digital Thief Intercepted! Recover dropped Cyber Coins!', 2.0);
            // Drop 3 bonus coins!
            for (let k = -1; k <= 1; k++) {
              addCoin(t.mesh.position.x + k * 1.4, t.mesh.position.y, t.mesh.position.z + (k === 0 ? 1.2 : -0.8));
            }
          }
        }
      }

      if (player.pulseTimer > 0) {
        player.pulseTimer -= dt;
        const p = 1 - player.pulseTimer / 0.36;
        stunWave.visible = true;
        stunWave.position.set(player.x, player.y + 0.3, player.z);
        stunWave.scale.setScalar(0.5 + p * 1.7);
        (stunWave.material as THREE.MeshBasicMaterial).opacity = (1 - p) * 0.78;
      } else {
        stunWave.visible = false;
      }

      // Checkpoints
      let cpDone = 0;
      for (const cp of checkpoints) {
        cp.mesh.rotation.y += dt;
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
          showBanner('Vault Checkpoint Activated!', 1.8);
        }
        if (cp.activated) cpDone++;
      }

      // Update Thieves
      let thievesRemaining = 0;
      for (const t of thieves) {
        if (t.caught) continue;
        thievesRemaining++;
        const wp = t.waypoints[t.wpIdx];
        const dx = wp[0] - t.mesh.position.x;
        const dz = wp[2] - t.mesh.position.z;
        const d = Math.hypot(dx, dz);
        if (d < 0.8) {
          t.wpIdx = (t.wpIdx + 1) % t.waypoints.length;
        } else {
          t.mesh.position.x += (dx / d) * t.speed * dt;
          t.mesh.position.z += (dz / d) * t.speed * dt;
          t.mesh.rotation.y = Math.atan2(dx, dz);
        }
        // Contact auto-tackle if close
        if (
          Math.hypot(t.mesh.position.x - player.x, t.mesh.position.z - player.z) < 1.55 &&
          Math.abs(t.mesh.position.y - player.y) < 2.0
        ) {
          t.caught = true;
          t.mesh.visible = false;
          player.score += 240;
          cyber3dAudio.explosion();
          for (let k = -1; k <= 1; k++) {
            addCoin(t.mesh.position.x + k * 1.4, t.mesh.position.y, t.mesh.position.z);
          }
          showBanner('Thief Tackled! Grab the Stolen Coins!', 2.0);
        }
      }

      // Coins
      for (const c of coins) {
        if (c.collected) continue;
        c.mesh.rotation.y += dt * 3.2;
        if (
          Math.hypot(c.x - player.x, c.z - player.z) < 1.65 &&
          Math.abs(c.y - player.y) < 2.2
        ) {
          c.collected = true;
          c.mesh.visible = false;
          player.coins += 1;
          player.score += 55;
          cyber3dAudio.collectCoin();
        }
      }

      // Wallet Kiosks
      let kiosksRemaining = 0;
      for (const k of kiosks) {
        if (k.locked) continue;
        kiosksRemaining++;
        k.mesh.rotation.y += dt * 1.4;
        const dist = Math.hypot(k.x - player.x, k.z - player.z);
        if (dist < 2.2 && Math.abs(k.y - player.y) < 2.2 && (player.pulseTimer > 0.05 || dist < 1.5)) {
          k.locked = true;
          k.mesh.scale.setScalar(0.75);
          k.mesh.traverse((o) => {
            const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined;
            if (m?.emissive) m.emissive.setHex(0x10b981);
          });
          player.score += 260;
          cyber3dAudio.repair();
          showBanner('Digital Wallet Locked with Biometric 2FA!', 2.0);
        }
      }

      // Security Lasers
      for (const l of lasers) {
        l.phase += dt * l.speed;
        const a = 0.5 - 0.5 * Math.cos(l.phase * Math.PI * 2);
        const lx = THREE.MathUtils.lerp(l.ax, l.bx, a);
        const lz = THREE.MathUtils.lerp(l.az, l.bz, a);
        l.mesh.position.set(lx, l.y, lz);

        const hitX = l.axis === 'x' ? Math.abs(player.x - lx) < l.halfLen : Math.abs(player.x - lx) < 0.75;
        const hitZ = l.axis === 'z' ? Math.abs(player.z - lz) < l.halfLen : Math.abs(player.z - lz) < 0.75;
        if (hitX && hitZ && Math.abs(player.y + 0.9 - l.y) < 0.95 && player.invuln <= 0) {
          if (inp.shieldHeld) {
            player.invuln = 0.5;
            cyber3dAudio.shieldBlock();
          } else {
            const dmg = Math.round(24 * DIFFICULTY_CONFIGS[activeDifficulty].enemyDamageMult);
            player.health -= dmg;
            player.invuln = 0.95;
            cyber3dAudio.hit();
            if (player.health <= 0) {
              player.lives -= 1;
              if (player.lives <= 0) {
                cyber3dAudio.gameOver();
                setSaveState(recordLevelAttemptDefeat('game-money-rescue', userUidRef.current));
                setPhase('defeat');
                return;
              }
              player.health = player.maxHealth;
              player.x = player.spawnX;
              player.y = player.spawnY;
              player.z = player.spawnZ;
            }
          }
        }
      }

      // Victory check
      if (thievesRemaining === 0 && kiosksRemaining === 0 && player.coins >= player.requiredCoins) {
        const diffCfg = DIFFICULTY_CONFIGS[activeDifficulty];
        const stars =
          player.lives >= diffCfg.startingLives && player.timeLeft > 30
            ? 3
            : player.lives >= Math.max(1, diffCfg.startingLives - 1)
            ? 2
            : 1;
        const rawScore = player.score + Math.round(player.timeLeft * 6) + player.lives * 120 + activeLevel * 45;
        setEarnedStars(stars);
        const result = recordLevelCompletion(
          'game-money-rescue',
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

      // Sync hero & camera
      hero.root.position.set(player.x, player.y, player.z);
      hero.root.rotation.y = player.yaw;
      hero.root.visible = player.invuln <= 0 || Math.floor(elapsed * 18) % 2 === 0;
      animateHeroLimbs(hero, moveLen * (inp.sprintHeld ? 1.3 : 1), elapsed, !player.grounded);

      keyLight.position.set(player.x + 20, player.y + 32, player.z + 20);
      keyLight.target.position.set(player.x, player.y, player.z);
      keyLight.target.updateMatrixWorld();

      camera.position.lerp(
        new THREE.Vector3(player.x * 0.85, player.y + 8.5, player.z + 12.5),
        Math.min(1, dt * 6.5)
      );
      camera.lookAt(player.x, player.y + 1.8, player.z - 3);

      hudAccum += dt;
      if (hudAccum >= 0.08) {
        hudAccum = 0;
        setHud({
          health: Math.max(0, Math.round(player.health)),
          maxHealth: player.maxHealth,
          lives: player.lives,
          score: player.score,
          coins: player.coins,
          checkpointsDone: cpDone,
          checkpointsTotal: checkpoints.length,
          objectiveText: `Thieves: ${thievesRemaining} · Wallets: ${kiosksRemaining} · Coins: ${player.coins}/${player.requiredCoins}`,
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

  return (
    <GameShell3D
      meta={META}
      progress={saveState.games['game-money-rescue']}
      musicTheme="vault"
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
        move: 'WASD / Arrows: Run',
        jump: 'Space: Jump Gaps & Lasers',
        action: 'E / F: Stun & Lock Wallet',
        secondary: 'Shift: Sprint · Q: Shield',
      }}
      earnedStars={earnedStars}
    />
  );
};

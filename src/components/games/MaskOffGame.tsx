import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Eye, Play, RotateCcw, ShieldCheck, Sparkles, Timer, Trophy, Zap } from 'lucide-react';
import type { SupportedLanguage } from '../../types';
import { arcadeSfx } from './arcadeAudio';
import {
  buildVictoryTrophy,
  createCircuitFloorTexture,
  createContactShadowMesh,
  createHoloCardTexture,
  createStudioContext,
  DIFFICULTY_LABELS,
  DIFFICULTY_ORDER,
  spawnBurst,
  spawnFireworkBurst,
  startAdaptiveLoop,
  updateBursts,
  type DifficultyLevel,
  type ParticleBurst,
} from './threeShared';

interface MaskOffGameProps {
  language: SupportedLanguage;
  onAwardCoins: (coins: number, achievementId?: string) => void;
  onStageProgress: (difficulty: DifficultyLevel, score: number) => void;
}

interface ProfileScenario {
  id: string;
  handle: string;
  displayName: string;
  isFake: boolean;
  statsText: string;
  bioLine: string;
  tetherLabel?: string;
}

const DIFFICULTY_CONFIG: Record<
  DifficultyLevel,
  {
    durationSec: number;
    targetGoal: number;
    floorAccent: string;
    bgHex: number;
    subtitle: Record<SupportedLanguage, string>;
    mechanicTip: Record<SupportedLanguage, string>;
    scenarios: ProfileScenario[];
  }
> = {
  low: {
    durationSec: 65,
    targetGoal: 3,
    floorAccent: '#22d3ee',
    bgHex: 0x050c24,
    subtitle: {
      en: 'Low · Single Holo-Masks — Spin prism & peel 2 glowing mask clips on fake accounts',
      kn: 'ಸುಲಭ · ಏಕ ಮಾಸ್ಕ್ — ಪ್ರಿಸ್ಮ್ ತಿರುಗಿಸಿ ನಕಲಿ ಖಾತೆಗಳ ಮಾಸ್ಕ್ ತೆಗೆಯಿರಿ',
      hi: 'लो · सिंगल होलो-मास्क — प्रिज्म घुमाएं और फ़ेक अकाउंट का मास्क हटाएं',
    },
    mechanicTip: {
      en: 'Drag/A-D to rotate profile cube · Click glowing Mask Clips to unmask fakes · Click Safe Gate for genuine accounts',
      kn: 'ತಿರುಗಿಸಲು ಎಳೆಯಿರಿ · ಮಾಸ್ಕ್ ಕ್ಲಿಪ್ ಕ್ಲಿಕ್ ಮಾಡಿ · ನಿಜ ಖಾತೆಗೆ ಸೇಫ್ ಒತ್ತಿ',
      hi: 'घुमाने के लिए ड्रैग/A-D करें · मास्क क्लिप पर क्लिक करें · असली अकाउंट पर सेफ़ दबाएं',
    },
    scenarios: [
      {
        id: 'l1',
        handle: '@mega_crypto_drop99',
        displayName: 'Instant Coin Giveaway',
        isFake: true,
        statsText: 'Joined: 2 days ago · 48k bots',
        bioLine: 'Send 500 to double wallet in 10 mins!',
      },
      {
        id: 'l2',
        handle: '@bengaluru_cycle_club',
        displayName: 'Bengaluru Weekend Riders',
        isFake: false,
        statsText: 'Joined: 2019 · 6.2k local members',
        bioLine: 'Sunday Cubbon Park meetup 6:30 AM. Free ride.',
      },
      {
        id: 'l3',
        handle: '@mentor_fx_vip_desk',
        displayName: 'Guaranteed 400% Trades',
        isFake: true,
        statsText: 'Stock avatar · DM for secret app',
        bioLine: 'Zero loss daily payouts! Join VIP group now.',
      },
    ],
  },
  medium: {
    durationSec: 75,
    targetGoal: 4,
    floorAccent: '#f59e0b',
    bgHex: 0x0b0e29,
    subtitle: {
      en: 'Medium · Orbiting Firewall Shields — Time your clicks between spinning shield plates',
      kn: 'ಮಧ್ಯಮ · ಸುತ್ತುವ ಶೀಲ್ಡ್ ಪ್ಲೇಟ್‌ಗಳು — ಗ್ಯಾಪ್‌ಗಳಲ್ಲಿ ಕ್ಲಿಕ್ ಮಾಡಿ ಮಾಸ್ಕ್ ತೆಗೆಯಿರಿ',
      hi: 'मीडियम · घूमती शील्ड प्लेट्स — गैप में सटीक क्लिक करके मास्क तोड़ें',
    },
    mechanicTip: {
      en: 'Orbiting Amber Firewall Plates block hits! Aim carefully through open gaps as shields rotate.',
      kn: 'ಸುತ್ತುವ ಶೀಲ್ಡ್‌ಗಳು ತಡೆಯುತ್ತವೆ! ಖಾಲಿ ಜಾಗದಲ್ಲಿ ಮಾಸ್ಕ್ ಕ್ಲಿಪ್ ಕ್ಲಿಕ್ ಮಾಡಿ.',
      hi: 'घूमती शील्ड लेज़र रोकती हैं! खाली जगह में क्लिप पर क्लिक करें।',
    },
    scenarios: [
      {
        id: 'm1',
        handle: '@official_bank_desk09',
        displayName: 'KYC Instant Support',
        isFake: true,
        statsText: 'No verified badge · 14 posts',
        bioLine: 'Share OTP & card PIN here to avoid block.',
      },
      {
        id: 'm2',
        handle: '@campus_robotics_in',
        displayName: 'NIT Innovation Lab',
        isFake: false,
        statsText: 'Joined: 2020 · Official Campus',
        bioLine: 'Annual hardware showcase & open lab demos.',
      },
      {
        id: 'm3',
        handle: '@actor_live_gift_real',
        displayName: 'Celebrity Fan Bonus',
        isFake: true,
        statsText: 'Cloned photo · Unverified handle',
        bioLine: 'First 100 fans win cash—pay delivery fee.',
      },
      {
        id: 'm4',
        handle: '@tax_refund_portal_vip',
        displayName: 'Fast Tax Claim Bot',
        isFake: true,
        statsText: 'Created yesterday · External link',
        bioLine: 'Claim ₹18,400 refund via unknown APK link.',
      },
    ],
  },
  high: {
    durationSec: 85,
    targetGoal: 4,
    floorAccent: '#f43f5e',
    bgHex: 0x130824,
    subtitle: {
      en: 'High · Tethered Deepfake Clones — Sever Puppet Energy Cables before unmasking!',
      kn: 'ಕಠಿಣ · ಡೀಪ್‌ಫೇಕ್ ಟೆದರ್‌ಗಳು — ಮೊದಲು ಪಪೆಟ್ ಕೇಬಲ್ ಕತ್ತರಿಸಿ ನಂತರ ಮಾಸ್ಕ್ ತೆಗೆಯಿರಿ!',
      hi: 'हाई · डीपफ़ेक पपेट नेटवर्क — पहले लाल एनर्जी केबल काटें, फिर मास्क तोड़ें!',
    },
    mechanicTip: {
      en: 'Deepfake bots stay shielded by Puppet Tethers! Click the 2 glowing Red Tether Orbs first, then crack the mask.',
      kn: 'ಮೊದಲು 2 ಕೆಂಪು ಟೆದರ್ ಕೇಬಲ್ ಆರ್ಬ್‌ಗಳನ್ನು ಕತ್ತರಿಸಿ, ನಂತರ ಮಾಸ್ಕ್ ತೆಗೆಯಿರಿ!',
      hi: 'पहले 2 लाल पपेट केबल ऑर्ब्स काटें, तभी मास्क लॉक खुलेगा!',
    },
    scenarios: [
      {
        id: 'h1',
        handle: '@hr_wfh_deposit_desk',
        displayName: 'Remote Data Task HR',
        isFake: true,
        statsText: 'Deepfake tether active · Prepaid tasks',
        bioLine: 'Earn ₹5k/day liking reels. Deposit ₹2k first.',
        tetherLabel: 'BOT RING #A1',
      },
      {
        id: 'h2',
        handle: '@metro_city_transit',
        displayName: 'City Metro Official',
        isFake: false,
        statsText: 'Verified Civic Handle · 2017',
        bioLine: 'Live timetable & smart card recharge counters.',
      },
      {
        id: 'h3',
        handle: '@courier_customs_hold7',
        displayName: 'Global Parcel Clearance',
        isFake: true,
        statsText: 'AI voice clone · Urgency pressure',
        bioLine: 'Pay customs fine within 1 hr or police warrant.',
        tetherLabel: 'CLONE NODE #B4',
      },
      {
        id: 'h4',
        handle: '@friend_sos_backup_id',
        displayName: 'Lost Phone Emergency',
        isFake: true,
        statsText: 'Duplicate DP · 3 followers',
        bioLine: 'Lost wallet at airport, UPI ₹6,500 right now!',
        tetherLabel: 'SPOOF HUB #C9',
      },
    ],
  },
};

export const MaskOffGame: React.FC<MaskOffGameProps> = ({
  language,
  onAwardCoins,
  onStageProgress,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('low');
  const [phase, setPhase] = useState<'ready' | 'playing' | 'victory' | 'gameover'>('ready');
  const [runSeed, setRunSeed] = useState(0);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [timeLeft, setTimeLeft] = useState(65);
  const [clearedCount, setClearedCount] = useState(0);
  const [activeScenario, setActiveScenario] = useState<ProfileScenario>(
    DIFFICULTY_CONFIG.low.scenarios[0]
  );
  const [statusBanner, setStatusBanner] = useState<string>('');
  const [tethersRemaining, setTethersRemaining] = useState(0);
  const [clipsRemaining, setClipsRemaining] = useState(0);

  const rotateActionRef = useRef<(dir: -1 | 1) => void>(() => {});
  const verifySafeActionRef = useRef<() => void>(() => {});
  const awardedThisRunRef = useRef(false);

  const cfg = DIFFICULTY_CONFIG[difficulty];

  const startGame = (nextDiff?: DifficultyLevel) => {
    const chosen = nextDiff ?? difficulty;
    if (nextDiff) setDifficulty(nextDiff);
    arcadeSfx.click();
    awardedThisRunRef.current = false;
    const c = DIFFICULTY_CONFIG[chosen];
    setScore(0);
    setLives(3);
    setTimeLeft(c.durationSec);
    setClearedCount(0);
    setActiveScenario(c.scenarios[0]);
    setStatusBanner('');
    setRunSeed((s) => s + 1);
    setPhase('playing');
  };

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const studio = createStudioContext(container, {
      bgHex: cfg.bgHex,
      fogDensity: 0.016,
      exposure: 1.08,
    });
    const { scene, renderer, isSoftwareGl, maxAnisotropy } = studio;

    const camera = new THREE.PerspectiveCamera(
      48,
      Math.max(container.clientWidth, 320) / Math.max(container.clientHeight, 260),
      0.1,
      120
    );
    camera.position.set(0, 4.4, 9.6);
    camera.lookAt(0, 2.0, 0);

    // Cyber forensic floor
    const floorTex = createCircuitFloorTexture(cfg.floorAccent, '#050b1f', 7, maxAnisotropy);
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(34, 34),
      new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.45, metalness: 0.35 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = !isSoftwareGl;
    scene.add(floor);

    // Center Inspection Pedestal
    const pedBase = new THREE.Mesh(
      new THREE.CylinderGeometry(2.1, 2.5, 0.55, 28),
      new THREE.MeshStandardMaterial({
        color: 0x0f1d3d,
        metalness: 0.72,
        roughness: 0.32,
      })
    );
    pedBase.position.y = 0.28;
    scene.add(pedBase);

    const pedRing = new THREE.Mesh(
      new THREE.TorusGeometry(2.25, 0.06, 12, 48),
      new THREE.MeshStandardMaterial({
        color: new THREE.Color(cfg.floorAccent),
        emissive: new THREE.Color(cfg.floorAccent),
        emissiveIntensity: 1.4,
      })
    );
    pedRing.rotation.x = Math.PI / 2;
    pedRing.position.y = 0.58;
    scene.add(pedRing);

    const shadowDisc = createContactShadowMesh(2.2);
    scene.add(shadowDisc);

    // Victory 3D Trophy (hidden until victory)
    const trophyGroup = buildVictoryTrophy(0xfbbf24);
    trophyGroup.position.set(0, 0.65, 0);
    trophyGroup.visible = false;
    scene.add(trophyGroup);

    // Main Rotating Profile Identity Assembly
    const actorRoot = new THREE.Group();
    actorRoot.position.set(0, 2.25, 0);
    scene.add(actorRoot);

    const shieldOrbitGroup = new THREE.Group();
    actorRoot.add(shieldOrbitGroup);

    const tetherGroup = new THREE.Group();
    actorRoot.add(tetherGroup);

    const bursts: ParticleBurst[] = [];
    const clickableTargets: THREE.Mesh[] = [];
    let beamTimer = 0;

    // Laser beam visual when clicking targets
    const beamGeo = new THREE.CylinderGeometry(0.04, 0.04, 1, 8);
    const beamMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee });
    const laserBeam = new THREE.Mesh(beamGeo, beamMat);
    laserBeam.visible = false;
    scene.add(laserBeam);

    const fireBeamTo = (worldTarget: THREE.Vector3, colorHex: number) => {
      const origin = new THREE.Vector3(0, 1.35, 6.2);
      const dist = origin.distanceTo(worldTarget);
      laserBeam.position.copy(origin).lerp(worldTarget, 0.5);
      laserBeam.scale.set(1, dist, 1);
      laserBeam.quaternion.setFromUnitVectors(
        new THREE.Vector3(0, 1, 0),
        worldTarget.clone().sub(origin).normalize()
      );
      beamMat.color.setHex(colorHex);
      laserBeam.visible = true;
      beamTimer = 0.14;
    };

    // Scenario state inside Three.js closure
    let currentIdx = 0;
    let currentTethers = 0;
    let currentClips = 0;
    let shieldBlockers: THREE.Mesh[] = [];
    let isUnmasked = false;
    let unmaskedHold = 0;
    let targetYaw = 0;
    let localLives = 3;
    let localScore = 0;
    let localTime = cfg.durationSec;
    let lastSecTick = Math.ceil(localTime);
    let fireworkTimer = 0;

    const loadScenarioModel = (idx: number) => {
      while (actorRoot.children.length > 0) {
        const ch = actorRoot.children[0];
        if (ch !== shieldOrbitGroup && ch !== tetherGroup) {
          actorRoot.remove(ch);
        } else {
          break;
        }
      }
      // Clean non-persistent children from actorRoot
      for (let i = actorRoot.children.length - 1; i >= 0; i--) {
        const c = actorRoot.children[i];
        if (c !== shieldOrbitGroup && c !== tetherGroup) actorRoot.remove(c);
      }
      while (shieldOrbitGroup.children.length > 0) {
        shieldOrbitGroup.remove(shieldOrbitGroup.children[0]);
      }
      while (tetherGroup.children.length > 0) {
        tetherGroup.remove(tetherGroup.children[0]);
      }
      clickableTargets.length = 0;
      shieldBlockers = [];

      const scen = cfg.scenarios[idx % cfg.scenarios.length];
      setActiveScenario(scen);
      isUnmasked = false;
      unmaskedHold = 0;

      // Hologram Profile Cube
      const frontTex = createHoloCardTexture({
        header: scen.handle,
        title: scen.displayName,
        lines: [scen.statsText, scen.bioLine],
        accentHex: scen.isFake ? '#f43f5e' : '#34d399',
        badge: 'PROFILE ID',
      });
      const sideTex = createHoloCardTexture({
        header: 'FORENSIC SCAN',
        title: scen.isFake ? 'ANOMALY SIGNALS' : 'VERIFIED ORIGIN',
        lines: [
          scen.statsText,
          scen.isFake ? 'Mask locks active — Peel clips!' : 'Authentic ledger — Tap Safe Gate',
        ],
        accentHex: '#22d3ee',
        badge: 'METADATA',
      });

      const cubeMaterials = [
        new THREE.MeshStandardMaterial({ map: sideTex, roughness: 0.35 }),
        new THREE.MeshStandardMaterial({ map: sideTex, roughness: 0.35 }),
        new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.6, roughness: 0.3 }),
        new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.6, roughness: 0.3 }),
        new THREE.MeshStandardMaterial({ map: frontTex, roughness: 0.3 }),
        new THREE.MeshStandardMaterial({ map: frontTex, roughness: 0.3 }),
      ];

      const holoCube = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.85, 2.6), cubeMaterials);
      holoCube.name = 'holoCube';
      actorRoot.add(holoCube);

      // Glowing cyber-mask visor sitting over front face of the cube
      const maskGroup = new THREE.Group();
      maskGroup.name = 'cyberMask';
      const maskVisor = new THREE.Mesh(
        new THREE.BoxGeometry(2.74, 0.95, 0.22),
        new THREE.MeshStandardMaterial({
          color: scen.isFake ? 0x991b1b : 0x0f766e,
          emissive: scen.isFake ? 0xf43f5e : 0x14b8a6,
          emissiveIntensity: 0.85,
          transparent: true,
          opacity: 0.9,
          metalness: 0.5,
          roughness: 0.25,
        })
      );
      maskVisor.position.set(0, 0.25, 1.44);
      maskGroup.add(maskVisor);

      // Mask clip nodes to click & peel off!
      const clipPositions = [
        new THREE.Vector3(-1.32, 0.35, 1.56),
        new THREE.Vector3(1.32, 0.35, 1.56),
      ];
      currentClips = clipPositions.length;
      setClipsRemaining(currentClips);

      clipPositions.forEach((pos, cIdx) => {
        const clip = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.28, 0),
          new THREE.MeshStandardMaterial({
            color: 0xfbbf24,
            emissive: 0xf59e0b,
            emissiveIntensity: 1.5,
          })
        );
        clip.position.copy(pos);
        clip.userData = { kind: 'clip', index: cIdx };
        maskGroup.add(clip);
        clickableTargets.push(clip);
      });
      actorRoot.add(maskGroup);

      // Medium & High obstacle: Orbiting Firewall Shield Plates
      if (difficulty === 'medium' || difficulty === 'high') {
        const plateCount = difficulty === 'high' ? 3 : 2;
        for (let p = 0; p < plateCount; p++) {
          const angle = (p * Math.PI * 2) / plateCount;
          const plate = new THREE.Mesh(
            new THREE.BoxGeometry(1.15, 1.5, 0.16),
            new THREE.MeshStandardMaterial({
              color: 0xf59e0b,
              emissive: 0xd97706,
              emissiveIntensity: 0.8,
              transparent: true,
              opacity: 0.85,
              metalness: 0.7,
              roughness: 0.25,
            })
          );
          plate.position.set(Math.sin(angle) * 2.35, 0, Math.cos(angle) * 2.35);
          plate.rotation.y = angle;
          plate.userData = { kind: 'shield' };
          shieldOrbitGroup.add(plate);
          shieldBlockers.push(plate);
          clickableTargets.push(plate);
        }
      }

      // High-only obstacle: Linked Puppet Tethers + Deepfake Core Nodes
      currentTethers = 0;
      if (difficulty === 'high' && scen.isFake) {
        currentTethers = 2;
        const tetherSides = [-3.6, 3.6];
        tetherSides.forEach((xPos, tIdx) => {
          const orb = new THREE.Mesh(
            new THREE.SphereGeometry(0.42, 16, 16),
            new THREE.MeshStandardMaterial({
              color: 0xf43f5e,
              emissive: 0xe11d48,
              emissiveIntensity: 1.6,
            })
          );
          orb.position.set(xPos, 0.35, 0.2);
          orb.userData = { kind: 'tether', index: tIdx };
          tetherGroup.add(orb);
          clickableTargets.push(orb);

          // Glowing energy wire connecting orb to cube
          const cable = new THREE.Mesh(
            new THREE.CylinderGeometry(0.055, 0.055, Math.abs(xPos) - 1.2, 8),
            new THREE.MeshBasicMaterial({ color: 0xfb7185 })
          );
          cable.rotation.z = Math.PI / 2;
          cable.position.set(xPos * 0.58, 0.35, 0.2);
          cable.userData = { linkedOrb: orb };
          tetherGroup.add(cable);
        });
      }
      setTethersRemaining(currentTethers);
    };

    if (phase === 'playing') {
      loadScenarioModel(0);
    } else if (phase === 'victory') {
      actorRoot.visible = false;
      trophyGroup.visible = true;
    } else {
      loadScenarioModel(0);
    }

    const handleAdvanceOrWin = () => {
      const next = currentIdx + 1;
      setClearedCount(next);
      if (next >= cfg.targetGoal) {
        const timeBonus = Math.round(localTime * 8);
        const finalScore = localScore + 300 + timeBonus;
        localScore = finalScore;
        setScore(finalScore);
        actorRoot.visible = false;
        trophyGroup.visible = true;
        arcadeSfx.missionComplete();
        if (!awardedThisRunRef.current) {
          awardedThisRunRef.current = true;
          onAwardCoins(difficulty === 'high' ? 85 : difficulty === 'medium' ? 55 : 35, 'mask-master');
          onStageProgress(difficulty, finalScore);
        }
        setPhase('victory');
      } else {
        currentIdx = next;
        loadScenarioModel(currentIdx);
      }
    };

    rotateActionRef.current = (dir) => {
      targetYaw += dir * (Math.PI / 2);
      arcadeSfx.click();
    };

    verifySafeActionRef.current = () => {
      if (phase !== 'playing' || isUnmasked) return;
      const scen = cfg.scenarios[currentIdx % cfg.scenarios.length];
      if (!scen.isFake) {
        arcadeSfx.coin();
        localScore += 220;
        setScore(localScore);
        setStatusBanner(
          language === 'kn'
            ? 'ಸರಿಯಾದ ಪರಿಶೀಲನೆ! ನಿಜ ಖಾತೆ ರಕ್ಷಿಸಲಾಗಿದೆ +220'
            : language === 'hi'
              ? 'सही जांच! असली अकाउंट सुरक्षित +220'
              : 'Authentic Profile Verified! +220 pts'
        );
        bursts.push(spawnBurst(scene, new THREE.Vector3(0, 2.5, 0), 0x34d399, 28));
        isUnmasked = true;
        unmaskedHold = 0.7;
      } else {
        arcadeSfx.error();
        localLives -= 1;
        setLives(localLives);
        setStatusBanner(
          language === 'kn'
            ? 'ತಪ್ಪು! ಇದು ನಕಲಿ ಖಾತೆ — ಮಾಸ್ಕ್ ತೆಗೆಯಿರಿ!'
            : language === 'hi'
              ? 'सावधान! यह फ़ेक अकाउंट है — इसका मास्क हटाएं!'
              : 'Trap! That profile is a FAKE scammer—unmask it!'
        );
        bursts.push(spawnBurst(scene, new THREE.Vector3(0, 2.5, 1), 0xf43f5e, 24));
        if (localLives <= 0) {
          setPhase('gameover');
        }
      }
    };

    // Drag to rotate + Raycast Click on Clips / Tethers / Shields
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let dragging = false;
    let dragStartX = 0;
    let dragMoved = false;

    const onPointerDown = (e: PointerEvent) => {
      dragging = true;
      dragStartX = e.clientX;
      dragMoved = false;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!dragging || phase !== 'playing') return;
      const dx = e.clientX - dragStartX;
      if (Math.abs(dx) > 5) dragMoved = true;
      targetYaw += dx * 0.011;
      dragStartX = e.clientX;
    };

    const onPointerUp = (e: PointerEvent) => {
      const wasClick = dragging && !dragMoved;
      dragging = false;
      if (!wasClick || phase !== 'playing' || isUnmasked) return;

      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);

      const hits = raycaster.intersectObjects(clickableTargets, false);
      if (hits.length === 0) return;

      const hitObj = hits[0].object as THREE.Mesh;
      const worldPos = new THREE.Vector3();
      hitObj.getWorldPosition(worldPos);

      if (hitObj.userData.kind === 'shield') {
        arcadeSfx.hit();
        fireBeamTo(worldPos, 0xf59e0b);
        bursts.push(spawnBurst(scene, worldPos, 0xf59e0b, 14));
        setStatusBanner(
          language === 'kn'
            ? 'ಶೀಲ್ಡ್ ಅಡ್ಡವಾಗಿದೆ! ಗ್ಯಾಪ್‌ನಲ್ಲಿ ಕ್ಲಿಕ್ ಮಾಡಿ'
            : language === 'hi'
              ? 'शील्ड ने लेज़र रोका! गैप में क्लिक करें'
              : 'Shield Blocked Shot! Aim through the rotating gap!'
        );
        return;
      }

      if (hitObj.userData.kind === 'tether') {
        hitObj.visible = false;
        // Hide linked cable
        tetherGroup.children.forEach((child) => {
          if (child.userData.linkedOrb === hitObj) child.visible = false;
        });
        const idx = clickableTargets.indexOf(hitObj);
        if (idx >= 0) clickableTargets.splice(idx, 1);

        currentTethers = Math.max(0, currentTethers - 1);
        setTethersRemaining(currentTethers);
        arcadeSfx.slash();
        fireBeamTo(worldPos, 0xf43f5e);
        bursts.push(spawnBurst(scene, worldPos, 0xf43f5e, 26));
        localScore += 90;
        setScore(localScore);
        setStatusBanner(
          currentTethers === 0
            ? 'Deepfake Puppet Tethers Severed! Crack the Mask Clips now!'
            : `Tether Cut! ${currentTethers} puppet link left.`
        );
        return;
      }

      if (hitObj.userData.kind === 'clip') {
        const scen = cfg.scenarios[currentIdx % cfg.scenarios.length];
        if (currentTethers > 0) {
          arcadeSfx.error();
          fireBeamTo(worldPos, 0xf43f5e);
          setStatusBanner('Protected by Deepfake Tethers! Cut the 2 Red Tether Orbs first!');
          return;
        }
        if (!scen.isFake) {
          arcadeSfx.error();
          localLives -= 1;
          setLives(localLives);
          setStatusBanner('Friendly Account! Click Verify Safe instead of breaking it!');
          if (localLives <= 0) setPhase('gameover');
          return;
        }

        hitObj.visible = false;
        const idx = clickableTargets.indexOf(hitObj);
        if (idx >= 0) clickableTargets.splice(idx, 1);

        currentClips = Math.max(0, currentClips - 1);
        setClipsRemaining(currentClips);
        arcadeSfx.crack();
        fireBeamTo(worldPos, 0x22d3ee);
        bursts.push(spawnBurst(scene, worldPos, 0xfbbf24, 24));
        localScore += 110;
        setScore(localScore);

        if (currentClips === 0) {
          const maskObj = actorRoot.getObjectByName('cyberMask');
          if (maskObj) maskObj.visible = false;
          arcadeSfx.levelUp();
          localScore += 160;
          setScore(localScore);
          bursts.push(spawnBurst(scene, actorRoot.position.clone(), 0x22d3ee, 40));
          setStatusBanner(`MASK OFF! Exposed fake account ${scen.handle} +270!`);
          isUnmasked = true;
          unmaskedHold = 0.85;
        }
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (phase !== 'playing') return;
      if (e.key === 'a' || e.key === 'A' || e.key === 'ArrowLeft') {
        rotateActionRef.current(-1);
      } else if (e.key === 'd' || e.key === 'D' || e.key === 'ArrowRight') {
        rotateActionRef.current(1);
      } else if (e.key === 'e' || e.key === 'E') {
        verifySafeActionRef.current();
      }
    };

    const dom = renderer.domElement;
    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('keydown', onKeyDown);

    const onResize = () => studio.resize(camera);
    window.addEventListener('resize', onResize);

    const stopLoop = startAdaptiveLoop(isSoftwareGl, (dt, elapsed) => {
      updateBursts(scene, bursts, dt);

      if (beamTimer > 0) {
        beamTimer -= dt;
        if (beamTimer <= 0) laserBeam.visible = false;
      }

      if (phase === 'victory') {
        trophyGroup.rotation.y += dt * 1.4;
        trophyGroup.position.y = 0.65 + Math.sin(elapsed * 2.5) * 0.14;
        fireworkTimer -= dt;
        if (fireworkTimer <= 0) {
          fireworkTimer = 0.42;
          spawnFireworkBurst(scene, bursts, new THREE.Vector3(0, 3.2, -1));
        }
      } else if (phase === 'playing') {
        localTime -= dt;
        const sec = Math.max(0, Math.ceil(localTime));
        if (sec !== lastSecTick) {
          lastSecTick = sec;
          setTimeLeft(sec);
        }
        if (localTime <= 0) {
          arcadeSfx.error();
          setPhase('gameover');
        }

        // Smooth rotation + idle float
        actorRoot.rotation.y += (targetYaw - actorRoot.rotation.y) * Math.min(1, dt * 8);
        actorRoot.position.y = 2.25 + Math.sin(elapsed * 2.1) * 0.12;

        // Orbiting shields speed by difficulty
        const orbitSpeed = difficulty === 'high' ? 1.85 : 1.25;
        shieldOrbitGroup.rotation.y += dt * orbitSpeed;

        // Pulse clips & tether orbs
        clickableTargets.forEach((t, i) => {
          if (t.userData.kind === 'clip' || t.userData.kind === 'tether') {
            const s = 1 + Math.sin(elapsed * 5 + i) * 0.14;
            t.scale.setScalar(s);
            t.rotation.y += dt * 2.2;
          }
        });

        if (isUnmasked) {
          unmaskedHold -= dt;
          if (unmaskedHold <= 0) {
            handleAdvanceOrWin();
          }
        }
      } else {
        actorRoot.rotation.y = elapsed * 0.5;
        shieldOrbitGroup.rotation.y = elapsed * 0.9;
      }

      renderer.render(scene, camera);
    });

    return () => {
      stopLoop();
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
      studio.dispose();
    };
  }, [difficulty, phase, runSeed]);

  const diffLabel = DIFFICULTY_LABELS[difficulty];

  return (
    <div className="relative w-full h-[540px] sm:h-[580px] select-none overflow-hidden bg-[#040919]">
      {/* 3D WebGL Viewport */}
      <div ref={containerRef} className="w-full h-full cursor-crosshair" />

      {/* Top Solid HUD Bar */}
      <div className="pointer-events-none absolute top-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 z-20">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`px-3 py-1 rounded-lg border text-xs font-extrabold uppercase tracking-wider bg-slate-950/90 ${diffLabel.badge}`}
          >
            {diffLabel[language]}
          </span>
          <span className="px-3 py-1 rounded-lg bg-slate-950/90 border border-cyan-400/35 text-xs font-extrabold text-cyan-200">
            Masks: {clearedCount}/{cfg.targetGoal}
          </span>
          <span className="px-3 py-1 rounded-lg bg-slate-950/90 border border-amber-400/35 text-xs font-extrabold text-amber-300 font-mono">
            Score: {score}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-950/90 border border-sky-400/35 text-xs font-extrabold text-sky-200 font-mono">
            <Timer className="w-3.5 h-3.5 text-cyan-400" />
            {timeLeft}s
          </span>
          <span className="px-3 py-1 rounded-lg bg-slate-950/90 border border-rose-400/35 text-xs font-extrabold text-rose-300">
            {'❤️'.repeat(Math.max(0, lives))}
            {'🖤'.repeat(Math.max(0, 3 - lives))}
          </span>
        </div>
      </div>

      {/* Playing Controls & Live Clue Strip */}
      {phase === 'playing' && (
        <>
          <div className="pointer-events-none absolute top-14 left-3 right-3 flex justify-center z-20">
            <div className="px-4 py-1.5 rounded-xl bg-slate-950/90 border border-cyan-400/30 text-center max-w-xl">
              <div className="text-xs font-black text-white">
                {activeScenario.handle} ·{' '}
                <span className="text-cyan-300">{activeScenario.displayName}</span>
              </div>
              <div className="text-[11px] text-slate-300">
                {statusBanner ||
                  (tethersRemaining > 0
                    ? `Cut ${tethersRemaining} Red Puppet Tethers first!`
                    : `Click ${clipsRemaining} Amber Mask Clips to unmask, or Verify Safe if legitimate`)}
              </div>
            </div>
          </div>

          <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 z-20">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => rotateActionRef.current(-1)}
                className="px-3.5 py-2 rounded-xl bg-slate-950/90 hover:bg-slate-800 border border-cyan-400/40 text-xs font-extrabold text-cyan-200 cursor-pointer"
              >
                ⟲ Spin Left (A)
              </button>
              <button
                type="button"
                onClick={() => rotateActionRef.current(1)}
                className="px-3.5 py-2 rounded-xl bg-slate-950/90 hover:bg-slate-800 border border-cyan-400/40 text-xs font-extrabold text-cyan-200 cursor-pointer"
              >
                Spin Right (D) ⟳
              </button>
            </div>

            <button
              type="button"
              onClick={() => verifySafeActionRef.current()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 border border-emerald-300/60 text-xs font-extrabold text-white shadow-lg cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" />
              Verify Authentic Safe (E)
            </button>
          </div>
        </>
      )}

      {/* Ready Screen with Low / Medium / High Selector */}
      {phase === 'ready' && (
        <div className="absolute inset-0 z-30 flex items-center justify-center p-4 bg-slate-950/80">
          <div className="w-full max-w-lg rounded-2xl bg-[#091533] border border-cyan-400/40 p-6 space-y-5 shadow-2xl">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-cyan-500/20 border border-cyan-400/40 text-cyan-300">
                <Eye className="w-7 h-7" />
              </div>
              <div>
                <h2 className="text-xl font-black text-white">Mask Off: 3D Identity Unmasker</h2>
                <p className="text-xs text-cyan-300 font-semibold">{cfg.subtitle[language]}</p>
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Select Difficulty Level (Unique Mechanics & Obstacles)
              </div>
              <div className="grid grid-cols-3 gap-2">
                {DIFFICULTY_ORDER.map((lvl) => {
                  const active = difficulty === lvl;
                  const meta = DIFFICULTY_LABELS[lvl];
                  return (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => {
                        arcadeSfx.click();
                        setDifficulty(lvl);
                      }}
                      className={`py-2.5 px-3 rounded-xl text-xs font-extrabold border transition-all cursor-pointer ${
                        active
                          ? `bg-gradient-to-r ${meta.accent} text-white border-white/40 shadow-lg`
                          : 'bg-slate-900/90 text-slate-300 border-white/15 hover:border-cyan-400/40'
                      }`}
                    >
                      {meta[language]}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-900/90 border border-white/10 text-xs text-slate-200 flex items-start gap-2">
              <Zap className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>{cfg.mechanicTip[language]}</span>
            </div>

            <button
              type="button"
              onClick={() => startGame()}
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-gradient-to-r from-cyan-500 via-blue-600 to-violet-600 text-white text-sm font-black shadow-xl hover:brightness-110 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-white" />
              Launch {diffLabel[language]} Mission
            </button>
          </div>
        </div>
      )}

      {/* Victory Screen (3D Trophy & Fireworks visible behind panel!) */}
      {phase === 'victory' && (
        <div className="absolute inset-0 z-30 flex items-end sm:items-center justify-center p-4 bg-slate-950/40">
          <div className="w-full max-w-md rounded-2xl bg-[#081533]/95 border border-amber-300/60 p-5 space-y-4 shadow-2xl text-center">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-amber-400/20 border border-amber-300/40 text-xs font-black text-amber-200">
              <Sparkles className="w-4 h-4" />
              3D VICTORY CELEBRATION
            </div>
            <div className="flex items-center justify-center gap-2">
              <Trophy className="w-7 h-7 text-amber-300" />
              <h3 className="text-xl font-black text-white">
                {diffLabel[language]} Level Cleared!
              </h3>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-2.5 rounded-xl bg-slate-900/90 border border-cyan-400/25">
                <div className="text-slate-400">Final Score</div>
                <div className="text-lg font-black text-amber-300 font-mono">{score}</div>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-900/90 border border-emerald-400/25">
                <div className="text-slate-400">Time Bonus</div>
                <div className="text-lg font-black text-emerald-300 font-mono">+{timeLeft * 8}</div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => startGame(difficulty)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-white/20 text-xs font-extrabold text-white cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Replay
              </button>
              {difficulty !== 'high' && (
                <button
                  type="button"
                  onClick={() => startGame(difficulty === 'low' ? 'medium' : 'high')}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-gradient-to-r from-amber-500 to-rose-600 text-xs font-black text-white shadow-lg cursor-pointer"
                >
                  Next: {difficulty === 'low' ? 'Medium' : 'High'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Game Over Overlay */}
      {phase === 'gameover' && (
        <div className="absolute inset-0 z-30 flex items-center justify-center p-4 bg-slate-950/85">
          <div className="w-full max-w-sm rounded-2xl bg-[#160b24] border border-rose-400/50 p-6 space-y-4 text-center shadow-2xl">
            <h3 className="text-xl font-black text-rose-300">Identity Breach!</h3>
            <p className="text-xs text-slate-300">
              Fake social accounts overwhelmed your scanner. Score: {score} pts.
            </p>
            <button
              type="button"
              onClick={() => startGame(difficulty)}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-gradient-to-r from-rose-500 to-violet-600 text-white text-xs font-black cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Retry {diffLabel[language]}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

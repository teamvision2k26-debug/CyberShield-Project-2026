import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  Play,
  QrCode,
  RotateCcw,
  ScanLine,
  Scissors,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Timer,
  Trophy,
  Zap,
} from 'lucide-react';
import type { SupportedLanguage } from '../../types';
import { arcadeSfx } from './arcadeAudio';
import {
  buildCyberOperative,
  buildScannerDrone,
  buildVictoryTrophy,
  createCircuitFloorTexture,
  createHoloCardTexture,
  createQrMatrixTexture,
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

interface QrGuardianGameProps {
  language: SupportedLanguage;
  onAwardCoins: (coins: number, achievementId?: string) => void;
  onStageProgress: (difficulty: DifficultyLevel, score: number) => void;
}

interface QrStandDef {
  id: string;
  merchant: string;
  decodedPayload: string;
  isTrap: boolean;
  pos: [number, number];
}

const QR_CFG: Record<
  DifficultyLevel,
  {
    durationSec: number;
    floorHex: string;
    bgHex: number;
    subtitle: Record<SupportedLanguage, string>;
    tip: Record<SupportedLanguage, string>;
    stands: QrStandDef[];
  }
> = {
  low: {
    durationSec: 70,
    floorHex: '#22d3ee',
    bgHex: 0x050d24,
    subtitle: {
      en: 'Low · Night-Market QR Audit — Walk to QR kiosks, Laser-Scan URL & Quarantine or Trust',
      kn: 'ಸುಲಭ · ಮಾರುಕಟ್ಟೆ ಕ್ಯೂಆರ್ — ಕಿಯೋಸ್ಕ್ ಹತ್ತಿರ ನಡೆದು ಸ್ಕ್ಯಾನ್ ಮಾಡಿ ತೀರ್ಪು ನೀಡಿ',
      hi: 'लो · नाइट मार्केट QR जांच — कियोस्क के पास जाकर स्कैन करें और सेफ़ या ब्लॉक चुनें',
    },
    tip: {
      en: 'Walk with WASD / Arrows (or tap stand) -> Click SCAN -> Quarantining Traps (Q) vs Trusting Real Shops (E)!',
      kn: 'WASD ನಡೆದು SCAN ಒತ್ತಿ -> ನಕಲಿಗೆ Q (ಬ್ಲಾಕ್) ಅಥವಾ ನಿಜ ಅಂಗಡಿಗೆ E (ಸುರಕ್ಷಿತ) ಒತ್ತಿ!',
      hi: 'WASD से चलें -> SCAN दबाएं -> नकली को Q (ब्लॉक) और असली दुकान को E (ट्रस्ट) करें!',
    },
    stands: [
      {
        id: 'ql1',
        merchant: 'Metro Tea Corner',
        decodedPayload: 'upi://pay?pa=metrotea@okicici&am=20',
        isTrap: false,
        pos: [-5.5, -2.5],
      },
      {
        id: 'ql2',
        merchant: 'Cashback Sticker',
        decodedPayload: 'http://free-apk-claim.xyz/install.apk',
        isTrap: true,
        pos: [5.5, -2.5],
      },
      {
        id: 'ql3',
        merchant: 'Traffic Fine Poster',
        decodedPayload: 'upi://pay?pa=unknown88@ybl&mode=COLLECT',
        isTrap: true,
        pos: [-5.5, 4.2],
      },
      {
        id: 'ql4',
        merchant: 'Campus Book Fair',
        decodedPayload: 'upi://pay?pa=nitbooks@sbi&pn=CampusBooks',
        isTrap: false,
        pos: [5.5, 4.2],
      },
    ],
  },
  medium: {
    durationSec: 80,
    floorHex: '#f59e0b',
    bgHex: 0x0c0d29,
    subtitle: {
      en: 'Medium · Patrolling Jammer Drones — Avoid red jamming circles while decoding 5 QR booths!',
      kn: 'ಮಧ್ಯಮ · ಜ್ಯಾಮರ್ ಡ್ರೋನ್ ಗಸ್ತು — ಕೆಂಪು ವಲಯ ತಪ್ಪಿಸಿ 5 ಕ್ಯೂಆರ್ ಬೂತ್ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ!',
      hi: 'मीडियम · पेट्रोलिंग जैमर ड्रोन — लाल जैमिंग ज़ोन से बचते हुए 5 QR बूथ स्कैन करें!',
    },
    tip: {
      en: 'NEW OBSTACLE: Amber Spoofer Drones sweep the plaza—don’t step inside red jamming circles while scanning!',
      kn: 'ಹೊಸ ಅಡೆತಡೆ: ಗಸ್ತು ಡ್ರೋನ್‌ಗಳ ಕೆಂಪು ವಲಯದಿಂದ ದೂರವಿದ್ದು ಸ್ಕ್ಯಾನ್ ಮಾಡಿ!',
      hi: 'नया चैलेंज: घूमते जैमर ड्रोन के लाल ज़ोन से दूर रहकर स्कैन करें!',
    },
    stands: [
      {
        id: 'qm1',
        merchant: 'Quick Loan Kiosk',
        decodedPayload: 'http://instant-kyc-mod.top/download',
        isTrap: true,
        pos: [-6.5, -4],
      },
      {
        id: 'qm2',
        merchant: 'City Pharmacy',
        decodedPayload: 'upi://pay?pa=citymeds@hdfcbank&mc=5912',
        isTrap: false,
        pos: [6.5, -4],
      },
      {
        id: 'qm3',
        merchant: 'EV Charger Station',
        decodedPayload: 'http://ev-refund-trick.buzz/login',
        isTrap: true,
        pos: [0, 0.5],
      },
      {
        id: 'qm4',
        merchant: 'Fresh Juice Counter',
        decodedPayload: 'upi://pay?pa=freshjuice@axisbank',
        isTrap: false,
        pos: [-6.5, 4.5],
      },
      {
        id: 'qm5',
        merchant: 'Parcel Sticker Over-QR',
        decodedPayload: 'upi://pay?pa=collect99@okaxis&tr=FAKE',
        isTrap: true,
        pos: [6.5, 4.5],
      },
    ],
  },
  high: {
    durationSec: 90,
    floorHex: '#f43f5e',
    bgHex: 0x160824,
    subtitle: {
      en: 'High · Laser Gates & Live Redirect Hijacks — Sever glowing Crimson Hook Beams mid-attack!',
      kn: 'ಕಠಿಣ · ಲೇಸರ್ ಗೇಟ್ & ಹೈಜಾಕ್ ಕೇಬಲ್ — ಕೆಂಪು ರೀಡೈರೆಕ್ಟ್ ಕಿರಣವನ್ನು ಕತ್ತರಿಸಿ!',
      hi: 'हाई · लेज़र गेट्स और रीडायरेक्ट हुक — स्कैन के बाद लाल हाईजैक कड़ी को काटें!',
    },
    tip: {
      en: 'NEW MECHANIC: Scanning trapped QRs fires a Crimson Redirect Hook—click Cut Hook (F) before quarantining!',
      kn: 'ನಕಲಿ ಕ್ಯೂಆರ್ ಸ್ಕ್ಯಾನ್ ಆದಾಗ ಹುಟ್ಟುವ ಕೆಂಪು ಹುಕ್ ಅನ್ನು Cut Hook (F) ಒತ್ತಿ ಕತ್ತರಿಸಿ!',
      hi: 'ट्रैप QR स्कैन होते ही लाल रीडायरेक्ट हुक निकलेगा—पहले Cut Hook (F) दबाकर काटें!',
    },
    stands: [
      {
        id: 'qh1',
        merchant: 'Airport Wi-Fi QR',
        decodedPayload: 'http://free-wifi-cert.pw/portal.apk',
        isTrap: true,
        pos: [-6.8, -4.5],
      },
      {
        id: 'qh2',
        merchant: 'Metro Ticket Desk',
        decodedPayload: 'upi://pay?pa=metrocorp@sbi&ver=01',
        isTrap: false,
        pos: [6.8, -4.5],
      },
      {
        id: 'qh3',
        merchant: 'Electricity Arrears',
        decodedPayload: 'upi://collect?pa=billfraud@ybl&am=9999',
        isTrap: true,
        pos: [0, -1],
      },
      {
        id: 'qh4',
        merchant: 'Library Print Desk',
        decodedPayload: 'upi://pay?pa=libprint@icici&pn=Campus',
        isTrap: false,
        pos: [-6.8, 4.5],
      },
      {
        id: 'qh5',
        merchant: 'Overpasted Café QR',
        decodedPayload: 'http://clone-menu-pay.shop/steal',
        isTrap: true,
        pos: [6.8, 4.5],
      },
    ],
  },
};

export const QrGuardianGame: React.FC<QrGuardianGameProps> = ({
  language,
  onAwardCoins,
  onStageProgress,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('low');
  const [phase, setPhase] = useState<'ready' | 'playing' | 'victory' | 'gameover'>('ready');
  const [runSeed, setRunSeed] = useState(0);
  const [score, setScore] = useState(0);
  const [resolved, setResolved] = useState(0);
  const [lives, setLives] = useState(3);
  const [timeLeft, setTimeLeft] = useState(70);
  const [nearbyStand, setNearbyStand] = useState<{
    merchant: string;
    decodedPayload: string;
    scanned: boolean;
    hookActive: boolean;
  } | null>(null);
  const [banner, setBanner] = useState('');

  const moveInputRef = useRef<{ x: number; z: number }>({ x: 0, z: 0 });
  const scanActionRef = useRef<() => void>(() => {});
  const cutHookRef = useRef<() => void>(() => {});
  const judgeRef = useRef<(verdict: 'trap' | 'safe') => void>(() => {});
  const awardedRef = useRef(false);

  const cfg = QR_CFG[difficulty];

  const startGame = (nextDiff?: DifficultyLevel) => {
    const chosen = nextDiff ?? difficulty;
    if (nextDiff) setDifficulty(nextDiff);
    arcadeSfx.click();
    awardedRef.current = false;
    const c = QR_CFG[chosen];
    setScore(0);
    setResolved(0);
    setLives(3);
    setTimeLeft(c.durationSec);
    setNearbyStand(null);
    setBanner('');
    setRunSeed((s) => s + 1);
    setPhase('playing');
  };

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const studio = createStudioContext(container, {
      bgHex: cfg.bgHex,
      fogDensity: 0.015,
      exposure: 1.08,
    });
    const { scene, renderer, isSoftwareGl, maxAnisotropy } = studio;

    const camera = new THREE.PerspectiveCamera(
      52,
      Math.max(container.clientWidth, 320) / Math.max(container.clientHeight, 260),
      0.1,
      120
    );
    camera.position.set(0, 10.5, 13.5);
    camera.lookAt(0, 0.8, 0);

    const floorTex = createCircuitFloorTexture(cfg.floorHex, '#050b1f', 9, maxAnisotropy);
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(36, 36),
      new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.45 })
    );
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);

    const player = buildCyberOperative(0x22d3ee);
    player.group.position.set(0, 0, 7.2);
    scene.add(player.group);

    // Scan Cone attached under player
    const scanCone = new THREE.Mesh(
      new THREE.ConeGeometry(0.95, 2.2, 16, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0x22d3ee,
        transparent: true,
        opacity: 0.42,
        side: THREE.DoubleSide,
      })
    );
    scanCone.rotation.x = Math.PI / 2;
    scanCone.position.set(0, 1.3, -1.2);
    scanCone.visible = false;
    player.group.add(scanCone);

    const trophyGroup = buildVictoryTrophy(0xfbbf24);
    trophyGroup.position.set(0, 0.4, 0);
    trophyGroup.visible = false;
    scene.add(trophyGroup);

    // Build 3D QR Stands
    interface StandNode {
      def: QrStandDef;
      group: THREE.Group;
      beacon: THREE.Mesh;
      holoCard: THREE.Mesh;
      hookBeam: THREE.Mesh;
      scanned: boolean;
      resolved: boolean;
      hookSevered: boolean;
    }

    const stands: StandNode[] = cfg.stands.map((def) => {
      const g = new THREE.Group();
      g.position.set(def.pos[0], 0, def.pos[1]);

      const pillar = new THREE.Mesh(
        new THREE.BoxGeometry(1.1, 1.5, 0.8),
        new THREE.MeshStandardMaterial({ color: 0x162447, metalness: 0.6, roughness: 0.35 })
      );
      pillar.position.y = 0.75;
      g.add(pillar);

      const qrFace = new THREE.Mesh(
        new THREE.PlaneGeometry(1.1, 1.1),
        new THREE.MeshBasicMaterial({ map: createQrMatrixTexture(def.id, cfg.floorHex) })
      );
      qrFace.position.set(0, 1.75, 0.42);
      g.add(qrFace);

      const qrBack = qrFace.clone();
      qrBack.rotation.y = Math.PI;
      qrBack.position.z = -0.42;
      g.add(qrBack);

      const beacon = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.28, 0),
        new THREE.MeshStandardMaterial({
          color: 0xfbbf24,
          emissive: 0xf59e0b,
          emissiveIntensity: 1.3,
        })
      );
      beacon.position.y = 2.7;
      g.add(beacon);

      const holoCard = new THREE.Mesh(
        new THREE.PlaneGeometry(3.1, 1.45),
        new THREE.MeshBasicMaterial({
          map: createHoloCardTexture({
            header: def.merchant,
            title: def.isTrap ? 'MALICIOUS URI!' : 'VERIFIED MERCHANT',
            lines: [def.decodedPayload],
            accentHex: def.isTrap ? '#f43f5e' : '#34d399',
          }),
        })
      );
      holoCard.position.set(0, 3.25, 0);
      holoCard.visible = false;
      g.add(holoCard);

      const hookBeam = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.08, 2.4, 8),
        new THREE.MeshBasicMaterial({ color: 0xf43f5e })
      );
      hookBeam.rotation.z = Math.PI / 2;
      hookBeam.position.set(0, 1.7, 0);
      hookBeam.visible = false;
      g.add(hookBeam);

      scene.add(g);
      return {
        def,
        group: g,
        beacon,
        holoCard,
        hookBeam,
        scanned: false,
        resolved: false,
        hookSevered: difficulty !== 'high' || !def.isTrap,
      };
    });

    // Medium/High Obstacle: Patrolling Jammer Drones
    interface JammerDrone {
      rig: ReturnType<typeof buildScannerDrone>;
      zoneRing: THREE.Mesh;
      baseZ: number;
      speed: number;
      phaseOffset: number;
    }

    const drones: JammerDrone[] = [];
    if (difficulty === 'medium' || difficulty === 'high') {
      const zRows = difficulty === 'high' ? [-2.2, 2.2] : [0];
      zRows.forEach((bz, idx) => {
        const rig = buildScannerDrone(0xf59e0b);
        rig.group.position.set(0, 0, bz);
        scene.add(rig.group);

        const zoneRing = new THREE.Mesh(
          new THREE.RingGeometry(1.4, 1.75, 32),
          new THREE.MeshBasicMaterial({
            color: 0xf43f5e,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.68,
          })
        );
        zoneRing.rotation.x = -Math.PI / 2;
        zoneRing.position.y = 0.05;
        rig.group.add(zoneRing);

        drones.push({
          rig,
          zoneRing,
          baseZ: bz,
          speed: idx % 2 === 0 ? 1.45 : -1.75,
          phaseOffset: idx * 1.9,
        });
      });
    }

    // High-only Obstacle: Pulsing Laser Security Gate across center aisle
    let laserGateBar: THREE.Mesh | null = null;
    if (difficulty === 'high') {
      laserGateBar = new THREE.Mesh(
        new THREE.BoxGeometry(11.5, 0.25, 0.25),
        new THREE.MeshStandardMaterial({
          color: 0xf43f5e,
          emissive: 0xe11d48,
          emissiveIntensity: 1.5,
        })
      );
      laserGateBar.position.set(0, 1.1, 0);
      scene.add(laserGateBar);
    }

    const bursts: ParticleBurst[] = [];
    let localScore = 0;
    let localResolved = 0;
    let localLives = 3;
    let localTime = cfg.durationSec;
    let lastSec = Math.ceil(localTime);
    let scanPulse = 0;
    let jamCooldown = 0;
    let fireworkTimer = 0;
    let activeStand: StandNode | null = null;

    const keysDown = new Set<string>();

    const syncActiveStandUI = (st: StandNode | null) => {
      if (!st || st.resolved) {
        setNearbyStand(null);
      } else {
        setNearbyStand({
          merchant: st.def.merchant,
          decodedPayload: st.def.decodedPayload,
          scanned: st.scanned,
          hookActive: st.scanned && st.def.isTrap && !st.hookSevered,
        });
      }
    };

    scanActionRef.current = () => {
      if (phase !== 'playing' || !activeStand || activeStand.resolved) return;
      arcadeSfx.scanPing();
      scanPulse = 0.45;
      scanCone.visible = true;
      activeStand.scanned = true;
      activeStand.holoCard.visible = true;
      if (difficulty === 'high' && activeStand.def.isTrap && !activeStand.hookSevered) {
        activeStand.hookBeam.visible = true;
        setBanner('HIJACK HOOK DETECTED! Click Cut Hook (F) before Quarantining!');
      } else {
        setBanner(`Decoded ${activeStand.def.merchant}: Decide Q (Quarantine) or E (Trust)!`);
      }
      bursts.push(spawnBurst(scene, activeStand.group.position.clone().add(new THREE.Vector3(0, 2, 0)), 0x22d3ee, 18));
      syncActiveStandUI(activeStand);
    };

    cutHookRef.current = () => {
      if (phase !== 'playing' || !activeStand || !activeStand.scanned || activeStand.hookSevered) return;
      arcadeSfx.slash();
      activeStand.hookSevered = true;
      activeStand.hookBeam.visible = false;
      localScore += 90;
      setScore(localScore);
      bursts.push(spawnBurst(scene, activeStand.group.position.clone().add(new THREE.Vector3(0, 1.7, 0)), 0xfbbf24, 24));
      setBanner('Redirect Hook Severed! Press Q to Quarantine the QR trap now!');
      syncActiveStandUI(activeStand);
    };

    judgeRef.current = (verdict) => {
      if (phase !== 'playing' || !activeStand || !activeStand.scanned || activeStand.resolved) return;

      if (verdict === 'trap' && !activeStand.hookSevered) {
        arcadeSfx.error();
        setBanner('Cut the Crimson Redirect Hook (F) first!');
        return;
      }

      const correct = (verdict === 'trap') === activeStand.def.isTrap;
      if (correct) {
        arcadeSfx.coin();
        activeStand.resolved = true;
        activeStand.beacon.visible = false;
        activeStand.holoCard.visible = false;
        localResolved += 1;
        localScore += 180;
        setResolved(localResolved);
        setScore(localScore);
        setBanner(
          verdict === 'trap'
            ? `Quarantined Trap QR at ${activeStand.def.merchant}! +180`
            : `Verified Authentic QR at ${activeStand.def.merchant}! +180`
        );
        bursts.push(
          spawnBurst(
            scene,
            activeStand.group.position.clone().add(new THREE.Vector3(0, 1.8, 0)),
            verdict === 'trap' ? 0x22d3ee : 0x34d399,
            30
          )
        );
        syncActiveStandUI(null);

        if (localResolved >= stands.length) {
          const finalScore = localScore + Math.round(localTime * 10);
          localScore = finalScore;
          setScore(finalScore);
          player.group.visible = false;
          drones.forEach((d) => (d.rig.group.visible = false));
          if (laserGateBar) laserGateBar.visible = false;
          trophyGroup.visible = true;
          arcadeSfx.missionComplete();
          if (!awardedRef.current) {
            awardedRef.current = true;
            onAwardCoins(difficulty === 'high' ? 95 : difficulty === 'medium' ? 65 : 40, 'qr-guardian');
            onStageProgress(difficulty, finalScore);
          }
          setPhase('victory');
        }
      } else {
        arcadeSfx.error();
        localLives -= 1;
        setLives(localLives);
        setBanner('Wrong Audit! Inspect the decoded URL protocol & domain carefully!');
        bursts.push(
          spawnBurst(
            scene,
            activeStand.group.position.clone().add(new THREE.Vector3(0, 1.8, 0)),
            0xf43f5e,
            24
          )
        );
        if (localLives <= 0) setPhase('gameover');
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      keysDown.add(e.key.toLowerCase());
      if (phase !== 'playing') return;
      if (e.code === 'Space') {
        e.preventDefault();
        scanActionRef.current();
      } else if (e.key === 'f' || e.key === 'F') {
        cutHookRef.current();
      } else if (e.key === 'q' || e.key === 'Q') {
        judgeRef.current('trap');
      } else if (e.key === 'e' || e.key === 'E') {
        judgeRef.current('safe');
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysDown.delete(e.key.toLowerCase());
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    const onResize = () => studio.resize(camera);
    window.addEventListener('resize', onResize);

    const stopLoop = startAdaptiveLoop(isSoftwareGl, (dt, elapsed) => {
      updateBursts(scene, bursts, dt);

      if (phase === 'victory') {
        camera.position.set(0, 6.2, 10.5);
        camera.lookAt(0, 1.8, 0);
        trophyGroup.rotation.y += dt * 1.4;
        trophyGroup.position.y = 0.5 + Math.sin(elapsed * 2.7) * 0.14;
        fireworkTimer -= dt;
        if (fireworkTimer <= 0) {
          fireworkTimer = 0.38;
          spawnFireworkBurst(scene, bursts, new THREE.Vector3(0, 3.2, -1));
        }
      } else if (phase === 'playing') {
        localTime -= dt;
        const sec = Math.max(0, Math.ceil(localTime));
        if (sec !== lastSec) {
          lastSec = sec;
          setTimeLeft(sec);
        }
        if (localTime <= 0) {
          arcadeSfx.error();
          setPhase('gameover');
        }

        if (jamCooldown > 0) jamCooldown = Math.max(0, jamCooldown - dt);
        if (scanPulse > 0) {
          scanPulse -= dt;
          if (scanPulse <= 0) scanCone.visible = false;
        }

        // Player movement
        let mx = moveInputRef.current.x;
        let mz = moveInputRef.current.z;
        if (keysDown.has('w') || keysDown.has('arrowup')) mz -= 1;
        if (keysDown.has('s') || keysDown.has('arrowdown')) mz += 1;
        if (keysDown.has('a') || keysDown.has('arrowleft')) mx -= 1;
        if (keysDown.has('d') || keysDown.has('arrowright')) mx += 1;

        const len = Math.hypot(mx, mz);
        if (len > 0.05) {
          mx /= len;
          mz /= len;
          player.group.position.x = Math.max(-9, Math.min(9, player.group.position.x + mx * 6.5 * dt));
          player.group.position.z = Math.max(-8, Math.min(8.5, player.group.position.z + mz * 6.5 * dt));
          player.group.rotation.y = Math.atan2(-mx, -mz);
          player.leftLeg.rotation.x = Math.sin(elapsed * 12) * 0.5;
          player.rightLeg.rotation.x = -Math.sin(elapsed * 12) * 0.5;
        } else {
          player.leftLeg.rotation.x *= 0.85;
          player.rightLeg.rotation.x *= 0.85;
        }

        // Patrol Jammer Drones
        drones.forEach((d) => {
          d.rig.group.position.x = Math.sin(elapsed * d.speed + d.phaseOffset) * 7.2;
          d.rig.rotorL.rotation.z += dt * 16;
          d.rig.rotorR.rotation.z -= dt * 16;
          const dist = player.group.position.distanceTo(d.rig.group.position);
          if (dist < 1.8 && jamCooldown <= 0) {
            jamCooldown = 1.6;
            arcadeSfx.hit();
            localLives -= 1;
            setLives(localLives);
            setBanner('Jammed by Patrol Drone! Stay outside red jamming circles!');
            bursts.push(spawnBurst(scene, player.group.position.clone(), 0xf43f5e, 22));
            if (localLives <= 0) setPhase('gameover');
          }
        });

        // High: Pulsing Laser Security Gate
        if (laserGateBar) {
          const active = Math.sin(elapsed * 1.9) > 0.15;
          laserGateBar.visible = active;
          if (
            active &&
            Math.abs(player.group.position.z) < 0.55 &&
            Math.abs(player.group.position.x) < 5.7 &&
            jamCooldown <= 0
          ) {
            jamCooldown = 1.6;
            arcadeSfx.hit();
            localLives -= 1;
            setLives(localLives);
            setBanner('Laser Security Gate Active! Wait for the gate to blink off!');
            bursts.push(spawnBurst(scene, player.group.position.clone(), 0xf43f5e, 20));
            if (localLives <= 0) setPhase('gameover');
          }
        }

        // Stand proximity check & beacon rotation
        let closest: StandNode | null = null;
        let minDist = 3.1;
        stands.forEach((st) => {
          if (!st.resolved) {
            st.beacon.rotation.y += dt * 2.4;
            const d = player.group.position.distanceTo(st.group.position);
            if (d < minDist) {
              minDist = d;
              closest = st;
            }
          }
          if (st.hookBeam.visible) {
            st.hookBeam.rotation.y += dt * 5;
          }
        });

        if (closest !== activeStand) {
          activeStand = closest;
          syncActiveStandUI(activeStand);
        }
      }

      renderer.render(scene, camera);
    });

    return () => {
      stopLoop();
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('resize', onResize);
      studio.dispose();
    };
  }, [difficulty, phase, runSeed]);

  const diffLabel = DIFFICULTY_LABELS[difficulty];

  return (
    <div className="relative w-full h-[540px] sm:h-[580px] select-none overflow-hidden bg-[#040919]">
      <div ref={containerRef} className="w-full h-full" />

      {/* Top HUD */}
      <div className="pointer-events-none absolute top-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 z-20">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`px-3 py-1 rounded-lg border text-xs font-extrabold uppercase bg-slate-950/90 ${diffLabel.badge}`}
          >
            {diffLabel[language]}
          </span>
          <span className="px-3 py-1 rounded-lg bg-slate-950/90 border border-cyan-400/35 text-xs font-extrabold text-cyan-200">
            QRs Audited: {resolved}/{cfg.stands.length}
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

      {/* Playing Controls + Nearby Stand Action Bar */}
      {phase === 'playing' && (
        <>
          {banner && (
            <div className="pointer-events-none absolute top-14 left-3 right-3 flex justify-center z-20">
              <div className="px-4 py-1.5 rounded-xl bg-slate-950/90 border border-cyan-400/30 text-xs font-bold text-cyan-100 text-center">
                {banner}
              </div>
            </div>
          )}

          <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-end justify-between gap-2 z-20">
            {/* Compact Mobile D-Pad */}
            <div className="grid grid-cols-3 gap-1 bg-slate-950/90 p-1.5 rounded-xl border border-cyan-400/30">
              <div />
              <button
                type="button"
                onPointerDown={() => (moveInputRef.current = { x: 0, z: -1 })}
                onPointerUp={() => (moveInputRef.current = { x: 0, z: 0 })}
                onPointerLeave={() => (moveInputRef.current = { x: 0, z: 0 })}
                className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-cyan-600 text-white text-xs font-black cursor-pointer"
              >
                ▲
              </button>
              <div />
              <button
                type="button"
                onPointerDown={() => (moveInputRef.current = { x: -1, z: 0 })}
                onPointerUp={() => (moveInputRef.current = { x: 0, z: 0 })}
                onPointerLeave={() => (moveInputRef.current = { x: 0, z: 0 })}
                className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-cyan-600 text-white text-xs font-black cursor-pointer"
              >
                ◀
              </button>
              <button
                type="button"
                onPointerDown={() => (moveInputRef.current = { x: 0, z: 1 })}
                onPointerUp={() => (moveInputRef.current = { x: 0, z: 0 })}
                onPointerLeave={() => (moveInputRef.current = { x: 0, z: 0 })}
                className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-cyan-600 text-white text-xs font-black cursor-pointer"
              >
                ▼
              </button>
              <button
                type="button"
                onPointerDown={() => (moveInputRef.current = { x: 1, z: 0 })}
                onPointerUp={() => (moveInputRef.current = { x: 0, z: 0 })}
                onPointerLeave={() => (moveInputRef.current = { x: 0, z: 0 })}
                className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-cyan-600 text-white text-xs font-black cursor-pointer"
              >
                ▶
              </button>
            </div>

            {/* Stand Inspector / Verdict Panel */}
            {nearbyStand ? (
              <div className="flex flex-wrap items-center gap-2 px-3 py-2 rounded-xl bg-slate-950/95 border border-cyan-400/45 shadow-xl">
                <div className="text-left mr-1">
                  <div className="text-xs font-black text-white">{nearbyStand.merchant}</div>
                  <div className="text-[11px] font-mono text-cyan-300">
                    {nearbyStand.scanned ? nearbyStand.decodedPayload : 'Press SCAN to decode URI'}
                  </div>
                </div>

                {!nearbyStand.scanned ? (
                  <button
                    type="button"
                    onClick={() => scanActionRef.current()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-black cursor-pointer"
                  >
                    <ScanLine className="w-4 h-4" />
                    SCAN (Space)
                  </button>
                ) : (
                  <>
                    {nearbyStand.hookActive && (
                      <button
                        type="button"
                        onClick={() => cutHookRef.current()}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black cursor-pointer"
                      >
                        <Scissors className="w-4 h-4" />
                        Cut Hook (F)
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => judgeRef.current('trap')}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-black cursor-pointer"
                    >
                      <ShieldAlert className="w-4 h-4" />
                      Quarantine (Q)
                    </button>
                    <button
                      type="button"
                      onClick={() => judgeRef.current('safe')}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black cursor-pointer"
                    >
                      <ShieldCheck className="w-4 h-4" />
                      Trust Safe (E)
                    </button>
                  </>
                )}
              </div>
            ) : (
              <div className="px-4 py-2 rounded-xl bg-slate-950/90 border border-white/15 text-xs font-semibold text-slate-300">
                Walk near a glowing QR Kiosk with WASD / D-Pad to scan!
              </div>
            )}
          </div>
        </>
      )}

      {/* Ready Screen */}
      {phase === 'ready' && (
        <div className="absolute inset-0 z-30 flex items-center justify-center p-4 bg-slate-950/80">
          <div className="w-full max-w-lg rounded-2xl bg-[#091533] border border-cyan-400/40 p-6 space-y-5 shadow-2xl">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-teal-500/20 border border-teal-400/40 text-teal-300">
                <QrCode className="w-7 h-7" />
              </div>
              <div>
                <h2 className="text-xl font-black text-white">QR Guardian: 3D Plaza Patrol</h2>
                <p className="text-xs text-cyan-300 font-semibold">{cfg.subtitle[language]}</p>
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Select Difficulty Level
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
              <span>{cfg.tip[language]}</span>
            </div>

            <button
              type="button"
              onClick={() => startGame()}
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-gradient-to-r from-teal-500 via-cyan-500 to-blue-600 text-white text-sm font-black shadow-xl hover:brightness-110 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-white" />
              Deploy {diffLabel[language]} QR Patrol
            </button>
          </div>
        </div>
      )}

      {/* Victory */}
      {phase === 'victory' && (
        <div className="absolute inset-0 z-30 flex items-end sm:items-center justify-center p-4 bg-slate-950/40">
          <div className="w-full max-w-md rounded-2xl bg-[#081533]/95 border border-amber-300/60 p-5 space-y-4 shadow-2xl text-center">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-amber-400/20 border border-amber-300/40 text-xs font-black text-amber-200">
              <Sparkles className="w-4 h-4" />
              PLAZA SECURED
            </div>
            <div className="flex items-center justify-center gap-2">
              <Trophy className="w-7 h-7 text-amber-300" />
              <h3 className="text-xl font-black text-white">
                {diffLabel[language]} QR Network Audited!
              </h3>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-2.5 rounded-xl bg-slate-900/90 border border-cyan-400/25">
                <div className="text-slate-400">Final Score</div>
                <div className="text-lg font-black text-amber-300 font-mono">{score}</div>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-900/90 border border-emerald-400/25">
                <div className="text-slate-400">Booths Audited</div>
                <div className="text-lg font-black text-emerald-300 font-mono">{resolved}</div>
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

      {/* Game Over */}
      {phase === 'gameover' && (
        <div className="absolute inset-0 z-30 flex items-center justify-center p-4 bg-slate-950/85">
          <div className="w-full max-w-sm rounded-2xl bg-[#160b24] border border-rose-400/50 p-6 space-y-4 text-center shadow-2xl">
            <h3 className="text-xl font-black text-rose-300">Scanner Compromised!</h3>
            <p className="text-xs text-slate-300">
              Jamming drones or fake QR traps disabled your scanner. Score: {score} pts.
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

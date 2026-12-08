import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Play,
  RotateCcw,
  Shield,
  Sparkles,
  Timer,
  Trophy,
  Zap,
} from 'lucide-react';
import type { SupportedLanguage } from '../../types';
import { arcadeSfx } from './arcadeAudio';
import {
  buildCyberOperative,
  buildVictoryTrophy,
  createCircuitFloorTexture,
  createHighwayTexture,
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

interface MoneyShieldGameProps {
  language: SupportedLanguage;
  onAwardCoins: (coins: number, achievementId?: string) => void;
  onStageProgress: (difficulty: DifficultyLevel, score: number) => void;
}

const LANE_XS = [-3.1, 0, 3.1];

const DIFFICULTY_CFG: Record<
  DifficultyLevel,
  {
    durationSec: number;
    goalScore: number;
    speed: number;
    laneHex: string;
    bgHex: number;
    subtitle: Record<SupportedLanguage, string>;
    tip: Record<SupportedLanguage, string>;
  }
> = {
  low: {
    durationSec: 55,
    goalScore: 700,
    speed: 9.5,
    laneHex: '#22d3ee',
    bgHex: 0x050c24,
    subtitle: {
      en: 'Low · 3-Lane Vault Guard — Shield-Slam red UPI traps & catch green verified bills',
      kn: 'ಸುಲಭ · ವಾಲ್ಟ್ ಗಾರ್ಡ್ — ನಕಲಿ UPI ಟ್ರ್ಯಾಪ್ ಒಡೆದು ನಿಜ ಬಿಲ್ ಸಂಗ್ರಹಿಸಿ',
      hi: 'लो · 3-लेन वॉल्ट गार्ड — लाल UPI ट्रैप तोड़ें और हरे सुरक्षित बिल पकड़ें',
    },
    tip: {
      en: 'Use A/D (Left/Right) to switch lanes · Press SPACE to Shield-Slam incoming Red Fraud Traps!',
      kn: 'ಲೇನ್ ಬದಲಾಯಿಸಲು A/D ಬಳಸಿ · ಕೆಂಪು ಟ್ರ್ಯಾಪ್ ಒಡೆಯಲು SPACE ಒತ್ತಿ!',
      hi: 'लेन बदलने के लिए A/D दबाएं · लाल फ्रॉड ट्रैप तोड़ने के लिए SPACE दबाएं!',
    },
  },
  medium: {
    durationSec: 65,
    goalScore: 1050,
    speed: 11.8,
    laneHex: '#f59e0b',
    bgHex: 0x0e0c28,
    subtitle: {
      en: 'Medium · AnyDesk Laser Sweepers & Dual Traps — Duck (S/Down) under overhead spyware beams!',
      kn: 'ಮಧ್ಯಮ · ಲೇಸರ್ ಸ್ವೀಪರ್‌ಗಳು — ಮೇಲಿನ ಕಿರಣದ ಕೆಳಗೆ ಬಗ್ಗಿ ತಪ್ಪಿಸಿಕೊಳ್ಳಿ (S/Down)!',
      hi: 'मीडियम · स्क्रीन-शेयर लेज़र स्वीपर्स — ऊपर के लेज़र से बचने के लिए डक (S/Down) करें!',
    },
    tip: {
      en: 'NEW OBSTACLE: Overhead AnyDesk Laser Bars sweep across all lanes—press S / Down to Duck underneath!',
      kn: 'ಹೊಸ ಅಡೆತಡೆ: ಮೇಲಿನ ಲೇಸರ್ ಕಿರಣದ ಕೆಳಗೆ ತಪ್ಪಿಸಿಕೊಳ್ಳಲು S / Down ಒತ್ತಿ!',
      hi: 'नया चैलेंज: ऊपर से आने वाले AnyDesk लेज़र से बचने के लिए S / डक बटन दबाएं!',
    },
  },
  high: {
    durationSec: 80,
    goalScore: 1400,
    speed: 13.4,
    laneHex: '#f43f5e',
    bgHex: 0x160722,
    subtitle: {
      en: 'High · Fraud Boss Drone Battle — Collect 3 Gold Vault Keys to fire Shield Cannon!',
      kn: 'ಕಠಿಣ · ಫ್ರಾಡ್ ಬಾಸ್ ಡ್ರೋನ್ — 3 ಚಿನ್ನದ ಕೀ ಸಂಗ್ರಹಿಸಿ ಬಾಸ್ ನಾಶಪಡಿಸಿ!',
      hi: 'हाई · फ्रॉड बॉस ड्रोन — बॉस को हराने के लिए 3 गोल्ड वॉल्ट कीज़ इकट्ठा करें!',
    },
    tip: {
      en: 'Dodge OTP Missiles & Encrypted Locks! Grab 3 Gold Vault Keys to launch Mega Shield blasts at the Boss!',
      kn: 'OTP ಕ್ಷಿಪಣಿ ತಪ್ಪಿಸಿ! ಬಾಸ್ ನಾಶಪಡಿಸಲು 3 ಚಿನ್ನದ ಕೀಗಳನ್ನು ಸಂಗ್ರಹಿಸಿ!',
      hi: 'OTP मिसाइल से बचें! बॉस ड्रोन पर हमला करने के लिए 3 गोल्ड कीज़ पकड़ें!',
    },
  },
};

export const MoneyShieldGame: React.FC<MoneyShieldGameProps> = ({
  language,
  onAwardCoins,
  onStageProgress,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('low');
  const [phase, setPhase] = useState<'ready' | 'playing' | 'victory' | 'gameover'>('ready');
  const [runSeed, setRunSeed] = useState(0);
  const [score, setScore] = useState(0);
  const [vaultMoney, setVaultMoney] = useState(10000);
  const [lives, setLives] = useState(3);
  const [timeLeft, setTimeLeft] = useState(55);
  const [bossHp, setBossHp] = useState(3);
  const [keysHeld, setKeysHeld] = useState(0);
  const [banner, setBanner] = useState('');

  const laneMoveRef = useRef<(delta: -1 | 1) => void>(() => {});
  const slamRef = useRef<() => void>(() => {});
  const duckRef = useRef<() => void>(() => {});
  const awardedRef = useRef(false);

  const cfg = DIFFICULTY_CFG[difficulty];

  const startGame = (nextDiff?: DifficultyLevel) => {
    const chosen = nextDiff ?? difficulty;
    if (nextDiff) setDifficulty(nextDiff);
    arcadeSfx.click();
    awardedRef.current = false;
    const c = DIFFICULTY_CFG[chosen];
    setScore(0);
    setVaultMoney(10000);
    setLives(3);
    setTimeLeft(c.durationSec);
    setBossHp(3);
    setKeysHeld(0);
    setBanner('');
    setRunSeed((s) => s + 1);
    setPhase('playing');
  };

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const studio = createStudioContext(container, {
      bgHex: cfg.bgHex,
      fogDensity: 0.017,
      exposure: 1.08,
    });
    const { scene, renderer, isSoftwareGl, maxAnisotropy } = studio;

    const camera = new THREE.PerspectiveCamera(
      52,
      Math.max(container.clientWidth, 320) / Math.max(container.clientHeight, 260),
      0.1,
      140
    );
    camera.position.set(0, 5.2, 11.2);
    camera.lookAt(0, 1.4, -8);

    const floorTex = createCircuitFloorTexture(cfg.laneHex, '#050b1d', 10, maxAnisotropy);
    const outerFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(46, 90),
      new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.5 })
    );
    outerFloor.rotation.x = -Math.PI / 2;
    outerFloor.position.y = -0.02;
    scene.add(outerFloor);

    const highwayTex = createHighwayTexture(cfg.laneHex, 8, maxAnisotropy);
    const track = new THREE.Mesh(
      new THREE.PlaneGeometry(9.8, 72),
      new THREE.MeshStandardMaterial({ map: highwayTex, roughness: 0.4, metalness: 0.25 })
    );
    track.rotation.x = -Math.PI / 2;
    track.position.set(0, 0.01, -24);
    scene.add(track);

    // Player Operative Rig
    const operative = buildCyberOperative(0x22d3ee);
    operative.group.position.set(0, 0, 4.2);
    scene.add(operative.group);

    // Victory Trophy
    const trophyGroup = buildVictoryTrophy(0xfbbf24);
    trophyGroup.position.set(0, 0.4, 0.5);
    trophyGroup.visible = false;
    scene.add(trophyGroup);

    // High-Difficulty Boss Drone hovering ahead
    const bossGroup = new THREE.Group();
    bossGroup.position.set(0, 3.2, -19);
    const bossCore = new THREE.Mesh(
      new THREE.OctahedronGeometry(1.75, 1),
      new THREE.MeshStandardMaterial({
        color: 0xe11d48,
        emissive: 0xf43f5e,
        emissiveIntensity: 1.15,
        metalness: 0.6,
        roughness: 0.25,
      })
    );
    bossGroup.add(bossCore);
    const bossRing = new THREE.Mesh(
      new THREE.TorusGeometry(2.4, 0.14, 10, 36),
      new THREE.MeshStandardMaterial({
        color: 0xfbbf24,
        emissive: 0xf59e0b,
        emissiveIntensity: 1.0,
      })
    );
    bossRing.rotation.x = Math.PI / 2.6;
    bossGroup.add(bossRing);
    bossGroup.visible = difficulty === 'high';
    scene.add(bossGroup);

    type ItemKind = 'trap' | 'bill' | 'sweeper' | 'key';
    interface TrackItem {
      group: THREE.Group;
      kind: ItemKind;
      lane: number;
      label: string;
    }

    const items: TrackItem[] = [];
    const bursts: ParticleBurst[] = [];

    let currentLane = 1;
    let slamTimer = 0;
    let duckTimer = 0;
    let spawnTimer = 0.6;
    let localScore = 0;
    let localMoney = 10000;
    let localLives = 3;
    let localTime = cfg.durationSec;
    let lastSec = Math.ceil(localTime);
    let localBossHp = 3;
    let localKeys = 0;
    let fireworkTimer = 0;
    let spawnSeq = 0;

    const TRAP_LABELS = ['Collect ₹9,999', 'Fake OTP Link', 'Prize KYC Fee', 'UPI Pin Request'];
    const BILL_LABELS = ['Salary ₹4,500', 'Book Receipt', 'Verified Refund', 'Grocery Paid'];

    const triggerVictory = () => {
      const finalScore = localScore + Math.round(localTime * 12);
      localScore = finalScore;
      setScore(finalScore);
      items.forEach((it) => scene.remove(it.group));
      items.length = 0;
      operative.group.visible = false;
      bossGroup.visible = false;
      trophyGroup.visible = true;
      arcadeSfx.missionComplete();
      if (!awardedRef.current) {
        awardedRef.current = true;
        onAwardCoins(difficulty === 'high' ? 95 : difficulty === 'medium' ? 65 : 40, 'vault-guardian');
        onStageProgress(difficulty, finalScore);
      }
      setPhase('victory');
    };

    const spawnTrackItem = () => {
      spawnSeq += 1;
      const lane = Math.floor(Math.random() * 3);

      // Medium/High: Periodic Overhead AnyDesk Laser Sweeper across ALL lanes
      if ((difficulty === 'medium' || difficulty === 'high') && spawnSeq % 5 === 0) {
        const g = new THREE.Group();
        g.position.set(0, 1.55, -28);
        const bar = new THREE.Mesh(
          new THREE.BoxGeometry(9.4, 0.42, 0.45),
          new THREE.MeshStandardMaterial({
            color: 0xf59e0b,
            emissive: 0xd97706,
            emissiveIntensity: 1.5,
          })
        );
        g.add(bar);
        const sign = new THREE.Mesh(
          new THREE.PlaneGeometry(4.4, 1.15),
          new THREE.MeshBasicMaterial({
            map: createHoloCardTexture({
              header: 'ANYDESK SPY BEAM',
              title: 'DUCK (S / DOWN) NOW!',
              lines: ['Screen-share laser sweeping overhead'],
              accentHex: '#f59e0b',
            }),
          })
        );
        sign.position.set(0, 1.0, 0);
        g.add(sign);
        scene.add(g);
        items.push({ group: g, kind: 'sweeper', lane: 1, label: 'AnyDesk Laser' });
        return;
      }

      // High difficulty: Gold Vault Key every 3rd spawn
      if (difficulty === 'high' && spawnSeq % 3 === 0) {
        const g = new THREE.Group();
        g.position.set(LANE_XS[lane], 1.25, -28);
        const keyGem = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.65, 0),
          new THREE.MeshStandardMaterial({
            color: 0xfbbf24,
            emissive: 0xf59e0b,
            emissiveIntensity: 1.4,
            metalness: 0.85,
          })
        );
        g.add(keyGem);
        scene.add(g);
        items.push({ group: g, kind: 'key', lane, label: 'Vault Key' });
        return;
      }

      const isTrap = Math.random() < 0.56;
      const g = new THREE.Group();
      g.position.set(LANE_XS[lane], 1.05, -28);

      const box = new THREE.Mesh(
        new THREE.BoxGeometry(1.45, 1.15, 0.9),
        new THREE.MeshStandardMaterial({
          color: isTrap ? 0xe11d48 : 0x10b981,
          emissive: isTrap ? 0xbe123c : 0x059669,
          emissiveIntensity: 0.75,
        })
      );
      g.add(box);

      const label = isTrap
        ? TRAP_LABELS[spawnSeq % TRAP_LABELS.length]
        : BILL_LABELS[spawnSeq % BILL_LABELS.length];

      const card = new THREE.Mesh(
        new THREE.PlaneGeometry(2.4, 1.25),
        new THREE.MeshBasicMaterial({
          map: createHoloCardTexture({
            header: isTrap ? 'FRAUD TRAP' : 'VERIFIED BILL',
            title: label,
            lines: [isTrap ? 'SPACE = Shield Slam!' : 'Catch safely!'],
            accentHex: isTrap ? '#f43f5e' : '#34d399',
          }),
        })
      );
      card.position.set(0, 1.35, 0);
      g.add(card);

      scene.add(g);
      items.push({ group: g, kind: isTrap ? 'trap' : 'bill', lane, label });
    };

    laneMoveRef.current = (delta) => {
      if (phase !== 'playing') return;
      currentLane = Math.max(0, Math.min(2, currentLane + delta));
      arcadeSfx.click();
    };

    slamRef.current = () => {
      if (phase !== 'playing') return;
      slamTimer = 0.36;
      operative.shieldRing.visible = true;
      arcadeSfx.shield();
    };

    duckRef.current = () => {
      if (phase !== 'playing') return;
      duckTimer = 0.65;
      arcadeSfx.slide();
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (phase !== 'playing') return;
      if (e.key === 'a' || e.key === 'A' || e.key === 'ArrowLeft') laneMoveRef.current(-1);
      else if (e.key === 'd' || e.key === 'D' || e.key === 'ArrowRight') laneMoveRef.current(1);
      else if (e.code === 'Space') {
        e.preventDefault();
        slamRef.current();
      } else if (e.key === 's' || e.key === 'S' || e.key === 'ArrowDown') {
        e.preventDefault();
        duckRef.current();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    const onResize = () => studio.resize(camera);
    window.addEventListener('resize', onResize);

    const stopLoop = startAdaptiveLoop(isSoftwareGl, (dt, elapsed) => {
      updateBursts(scene, bursts, dt);

      if (phase === 'victory') {
        trophyGroup.rotation.y += dt * 1.4;
        trophyGroup.position.y = 0.4 + Math.sin(elapsed * 2.7) * 0.14;
        fireworkTimer -= dt;
        if (fireworkTimer <= 0) {
          fireworkTimer = 0.38;
          spawnFireworkBurst(scene, bursts, new THREE.Vector3(0, 3.2, -2));
        }
      } else if (phase === 'playing') {
        highwayTex.offset.y -= dt * 1.4;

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

        // Player smooth lane lerp + running limbs
        const targetX = LANE_XS[currentLane];
        operative.group.position.x += (targetX - operative.group.position.x) * Math.min(1, dt * 14);
        operative.leftLeg.rotation.x = Math.sin(elapsed * 12) * 0.55;
        operative.rightLeg.rotation.x = -Math.sin(elapsed * 12) * 0.55;

        if (slamTimer > 0) {
          slamTimer -= dt;
          operative.shieldRing.rotation.z += dt * 8;
          operative.shieldRing.scale.setScalar(1.15);
          if (slamTimer <= 0) operative.shieldRing.visible = false;
        }

        if (duckTimer > 0) {
          duckTimer -= dt;
          operative.bodyGroup.scale.y = 0.52;
        } else {
          operative.bodyGroup.scale.y = 1.0;
        }

        if (bossGroup.visible) {
          bossGroup.position.x = Math.sin(elapsed * 1.4) * 3.2;
          bossCore.rotation.y += dt * 1.8;
          bossRing.rotation.z -= dt * 2.1;
        }

        spawnTimer -= dt;
        if (spawnTimer <= 0) {
          spawnTrackItem();
          spawnTimer = difficulty === 'high' ? 0.85 : difficulty === 'medium' ? 0.98 : 1.15;
        }

        for (let i = items.length - 1; i >= 0; i--) {
          const it = items[i];
          it.group.position.z += cfg.speed * dt;
          if (it.kind === 'key') it.group.rotation.y += dt * 3;

          const dz = Math.abs(it.group.position.z - operative.group.position.z);
          if (dz < 1.15) {
            if (it.kind === 'sweeper') {
              if (duckTimer > 0) {
                arcadeSfx.coin();
                localScore += 130;
                setScore(localScore);
                setBanner('Ducked under AnyDesk Spyware Beam! +130');
                bursts.push(spawnBurst(scene, operative.group.position.clone(), 0x22d3ee, 16));
              } else {
                arcadeSfx.error();
                localLives -= 1;
                localMoney = Math.max(0, localMoney - 1800);
                setLives(localLives);
                setVaultMoney(localMoney);
                setBanner('Hit by Screen-Share Beam! Press S / Duck next time!');
                bursts.push(spawnBurst(scene, operative.group.position.clone(), 0xf43f5e, 24));
                if (localLives <= 0) setPhase('gameover');
              }
              scene.remove(it.group);
              items.splice(i, 1);
              continue;
            }

            if (it.lane === currentLane) {
              if (it.kind === 'bill') {
                arcadeSfx.coin();
                localScore += 120;
                localMoney += 500;
                setScore(localScore);
                setVaultMoney(localMoney);
                setBanner(`Protected Bill: ${it.label} +120`);
                bursts.push(spawnBurst(scene, it.group.position.clone(), 0x34d399, 20));
              } else if (it.kind === 'key') {
                arcadeSfx.boost();
                localKeys += 1;
                localScore += 140;
                setScore(localScore);
                bursts.push(spawnBurst(scene, it.group.position.clone(), 0xfbbf24, 24));
                if (localKeys >= 3) {
                  localKeys = 0;
                  localBossHp -= 1;
                  setBossHp(localBossHp);
                  arcadeSfx.explosion();
                  bursts.push(spawnBurst(scene, bossGroup.position.clone(), 0xf43f5e, 42));
                  setBanner(`MEGA SHIELD CANNON HIT BOSS! Boss HP: ${localBossHp}/3`);
                  if (localBossHp <= 0) {
                    setKeysHeld(0);
                    triggerVictory();
                    return;
                  }
                } else {
                  setBanner(`Vault Key ${localKeys}/3 collected! Grab 3 to strike Boss!`);
                }
                setKeysHeld(localKeys);
              } else if (it.kind === 'trap') {
                if (slamTimer > 0) {
                  arcadeSfx.explosion();
                  localScore += 160;
                  setScore(localScore);
                  setBanner(`SHIELD SLAMMED ${it.label}! +160`);
                  bursts.push(spawnBurst(scene, it.group.position.clone(), 0x22d3ee, 28));
                } else {
                  arcadeSfx.error();
                  localLives -= 1;
                  localMoney = Math.max(0, localMoney - 2200);
                  setLives(localLives);
                  setVaultMoney(localMoney);
                  setBanner(`UPI Drain Trap (${it.label})! Slam SPACE or dodge!`);
                  bursts.push(spawnBurst(scene, it.group.position.clone(), 0xf43f5e, 26));
                  if (localLives <= 0) setPhase('gameover');
                }
              }

              scene.remove(it.group);
              items.splice(i, 1);

              if (difficulty !== 'high' && localScore >= cfg.goalScore) {
                triggerVictory();
                return;
              }
              continue;
            }
          }

          if (it.group.position.z > 8.5) {
            scene.remove(it.group);
            items.splice(i, 1);
          }
        }
      }

      renderer.render(scene, camera);
    });

    return () => {
      stopLoop();
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
      studio.dispose();
    };
  }, [difficulty, phase, runSeed]);

  const diffLabel = DIFFICULTY_LABELS[difficulty];

  return (
    <div className="relative w-full h-[540px] sm:h-[580px] select-none overflow-hidden bg-[#040919]">
      <div ref={containerRef} className="w-full h-full" />

      {/* HUD */}
      <div className="pointer-events-none absolute top-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 z-20">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`px-3 py-1 rounded-lg border text-xs font-extrabold uppercase bg-slate-950/90 ${diffLabel.badge}`}
          >
            {diffLabel[language]}
          </span>
          <span className="px-3 py-1 rounded-lg bg-slate-950/90 border border-emerald-400/35 text-xs font-extrabold text-emerald-300 font-mono">
            Vault: ₹{vaultMoney.toLocaleString()}
          </span>
          {difficulty === 'high' ? (
            <span className="px-3 py-1 rounded-lg bg-slate-950/90 border border-rose-400/40 text-xs font-extrabold text-rose-300">
              Boss HP: {bossHp}/3 · Keys: {keysHeld}/3
            </span>
          ) : (
            <span className="px-3 py-1 rounded-lg bg-slate-950/90 border border-amber-400/35 text-xs font-extrabold text-amber-300 font-mono">
              Goal: {score}/{cfg.goalScore}
            </span>
          )}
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

      {/* Playing Controls */}
      {phase === 'playing' && (
        <>
          {banner && (
            <div className="pointer-events-none absolute top-14 left-3 right-3 flex justify-center z-20">
              <div className="px-4 py-1.5 rounded-xl bg-slate-950/90 border border-cyan-400/30 text-xs font-bold text-cyan-100">
                {banner}
              </div>
            </div>
          )}

          <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 z-20">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => laneMoveRef.current(-1)}
                className="p-3 rounded-xl bg-slate-950/90 hover:bg-slate-800 border border-cyan-400/40 text-cyan-200 cursor-pointer"
                aria-label="Left lane"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => laneMoveRef.current(1)}
                className="p-3 rounded-xl bg-slate-950/90 hover:bg-slate-800 border border-cyan-400/40 text-cyan-200 cursor-pointer"
                aria-label="Right lane"
              >
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>

            <div className="flex items-center gap-2">
              {(difficulty === 'medium' || difficulty === 'high') && (
                <button
                  type="button"
                  onClick={() => duckRef.current()}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 border border-amber-300/60 text-xs font-black text-white shadow-lg cursor-pointer"
                >
                  <ArrowDown className="w-4 h-4" />
                  Duck (S)
                </button>
              )}
              <button
                type="button"
                onClick={() => slamRef.current()}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 border border-cyan-300/60 text-xs font-black text-white shadow-lg cursor-pointer"
              >
                <Shield className="w-4 h-4" />
                Shield Slam (Space)
              </button>
            </div>
          </div>
        </>
      )}

      {/* Ready Screen */}
      {phase === 'ready' && (
        <div className="absolute inset-0 z-30 flex items-center justify-center p-4 bg-slate-950/80">
          <div className="w-full max-w-lg rounded-2xl bg-[#091533] border border-cyan-400/40 p-6 space-y-5 shadow-2xl">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-amber-500/20 border border-amber-400/40 text-amber-300">
                <Shield className="w-7 h-7" />
              </div>
              <div>
                <h2 className="text-xl font-black text-white">Money Shield: 3D Vault Defense</h2>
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
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-gradient-to-r from-amber-500 via-orange-600 to-rose-600 text-white text-sm font-black shadow-xl hover:brightness-110 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-white" />
              Start {diffLabel[language]} Vault Guard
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
              VAULT PROTECTED
            </div>
            <div className="flex items-center justify-center gap-2">
              <Trophy className="w-7 h-7 text-amber-300" />
              <h3 className="text-xl font-black text-white">
                {diffLabel[language]} Fraud Stopped!
              </h3>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-2.5 rounded-xl bg-slate-900/90 border border-cyan-400/25">
                <div className="text-slate-400">Final Score</div>
                <div className="text-lg font-black text-amber-300 font-mono">{score}</div>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-900/90 border border-emerald-400/25">
                <div className="text-slate-400">Saved Vault</div>
                <div className="text-lg font-black text-emerald-300 font-mono">
                  ₹{vaultMoney.toLocaleString()}
                </div>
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
            <h3 className="text-xl font-black text-rose-300">Vault Breached!</h3>
            <p className="text-xs text-slate-300">
              Fraudsters drained shield integrity. Score: {score} pts.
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

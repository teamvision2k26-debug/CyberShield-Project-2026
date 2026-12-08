import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { BellRing, Play, RotateCcw, Sparkles, Swords, Timer, Trophy, Zap } from 'lucide-react';
import type { SupportedLanguage } from '../../types';
import { arcadeSfx } from './arcadeAudio';
import {
  buildVictoryTrophy,
  createCircuitFloorTexture,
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

interface NotificationNinjaGameProps {
  language: SupportedLanguage;
  onAwardCoins: (coins: number, achievementId?: string) => void;
  onStageProgress: (difficulty: DifficultyLevel, score: number) => void;
}

interface AlertDef {
  title: string;
  body: string;
  isScam: boolean;
  isStealth?: boolean;
}

const NINJA_CFG: Record<
  DifficultyLevel,
  {
    durationSec: number;
    sliceGoal: number;
    accentHex: string;
    bgHex: number;
    subtitle: Record<SupportedLanguage, string>;
    tip: Record<SupportedLanguage, string>;
    alerts: AlertDef[];
  }
> = {
  low: {
    durationSec: 60,
    sliceGoal: 8,
    accentHex: '#22d3ee',
    bgHex: 0x050b24,
    subtitle: {
      en: 'Low · Cyber Dojo Launch — Swipe/drag katana across red scam popups to cleave them in two!',
      kn: 'ಸುಲಭ · ಸೈಬರ್ ದೋಜೋ — ಹಾರುವ ನಕಲಿ ನೋಟಿಫಿಕೇಶನ್‌ಗಳನ್ನು ಸ್ವೈಪ್ ಮಾಡಿ ಕತ್ತರಿಸಿ!',
      hi: 'लो · साइबर डोजो — उड़ते हुए नकली पॉपअप को स्वाइप करके दो टुकड़ों में काटें!',
    },
    tip: {
      en: 'Swipe/Drag pointer (or Tap) across red SCAM Notifications to slice them! Let safe system notices land untouched.',
      kn: 'ಕೆಂಪು ಸ್ಕ್ಯಾಮ್ ನೋಟಿಫಿಕೇಶನ್‌ಗಳನ್ನು ಸ್ವೈಪ್ ಮಾಡಿ ಕತ್ತರಿಸಿ! ಸುರಕ್ಷಿತ ಎಚ್ಚರಿಕೆ ಮುಟ್ಟಬೇಡಿ.',
      hi: 'लाल स्कैम नोटिफिकेशन को स्वाइप करके काटें! सुरक्षित सिस्टम अलर्ट को न काटें।',
    },
    alerts: [
      { title: 'LOTTERY PRIZE WIN', body: 'Tap here to enter Bank PIN!', isScam: true },
      { title: '2FA LOGIN CODE', body: 'Requested sign-in code: 482910', isScam: false },
      { title: 'KYC SUSPENDED NOW', body: 'Update PAN via http://x.top', isScam: true },
      { title: 'FREE COINS BONUS', body: 'Claim 50,000 bonus rewards', isScam: true },
      { title: 'SYSTEM BACKUP OK', body: 'Nightly cloud snapshot complete', isScam: false },
      { title: 'PARCEL TAX DUE ₹49', body: 'Pay customs fee immediately', isScam: true },
    ],
  },
  medium: {
    durationSec: 70,
    sliceGoal: 10,
    accentHex: '#f59e0b',
    bgHex: 0x0c0c2a,
    subtitle: {
      en: 'Medium · Spiked Malware Bombs — Dodge explosive black malware orbs mid-swipe!',
      kn: 'ಮಧ್ಯಮ · ಮಾಲ್‌ವೇರ್ ಬಾಂಬ್‌ಗಳು — ಕಪ್ಪು ಬಾಂಬ್‌ಗಳಿಗೆ ತಾಗದಂತೆ ಸ್ಕ್ಯಾಮ್ ಕತ್ತರಿಸಿ!',
      hi: 'मीडियम · मैलवेयर बम खतरा — काले स्पाइक बम से बचकर सिर्फ स्कैम अलर्ट काटें!',
    },
    tip: {
      en: 'NEW OBSTACLE: Spiked Malware Lock-Bombs fly into the arc—NEVER slice a spiked bomb!',
      kn: 'ಹೊಸ ಅಡೆತಡೆ: ಕಪ್ಪು ಮಾಲ್‌ವೇರ್ ಬಾಂಬ್‌ಗಳನ್ನು ಕತ್ತರಿಸಬೇಡಿ!',
      hi: 'नया चैलेंज: काले स्पाइक वाले मैलवेयर बम न काटें—बम कटा तो लाइफ कम होगी!',
    },
    alerts: [
      { title: 'BANK A/C FROZEN', body: 'Click fast to unblock card', isScam: true },
      { title: 'CALENDAR REMINDER', body: 'Science workshop at 10 AM', isScam: false },
      { title: 'ANYDESK UPDATE APK', body: 'Install remote helper tool', isScam: true },
      { title: 'ELECTRICITY CUTOFF', body: 'Power off tonight unless paid', isScam: true },
      { title: 'ANTI-VIRUS CLEAN', body: 'Scheduled scan found 0 files', isScam: false },
      { title: 'PART-TIME ₹8K/DAY', body: 'Like videos—deposit ₹1k first', isScam: true },
    ],
  },
  high: {
    durationSec: 80,
    sliceGoal: 12,
    accentHex: '#f43f5e',
    bgHex: 0x160724,
    subtitle: {
      en: 'High · Cryo Orbs & Stealth Spoofs — Slice Cyan Cryo Orbs for Slow-Mo Ninja Focus!',
      kn: 'ಕಠಿಣ · ಕ್ರಯೋ ಸ್ಲೋ-ಮೋ ಮತ್ತು ಮರೆಮಾಚಿದ ಪಾಪ್‌ಅಪ್ — ನೀಲಿ ಆರ್ಬ್ ಕತ್ತರಿಸಿ ವೇಗ ತಗ್ಗಿಸಿ!',
      hi: 'हाई · क्रायो स्लो-मोशन और स्टेल्थ स्पूफ — नीले क्रायो ऑर्ब को काटकर स्लो-मो पाएँ!',
    },
    tip: {
      en: 'Stealth Spoofs reveal red color at mid-flight peak! Slice Cyan Cryo-Orbs to trigger Slow-Motion!',
      kn: 'ವೇಷಧಾರಿ ಪಾಪ್‌ಅಪ್ ಮೇಲ್ಭಾಗದಲ್ಲಿ ಕೆಂಪಾಗುತ್ತದೆ! ಸ್ಲೋ-ಮೋಶನ್‌ಗಾಗಿ ನೀಲಿ ಕ್ರಯೋ ಆರ್ಬ್ ಕತ್ತರಿಸಿ.',
      hi: 'स्टेल्थ स्पूफ उड़ान के बीच लाल दिखते हैं! स्लो-मो के लिए नीला क्रायो ऑर्ब काटें!',
    },
    alerts: [
      { title: 'PAYROLL PORTAL LOGIN', body: 'Verify salary at pay-1ink.cc', isScam: true, isStealth: true },
      { title: 'CAMPUS BUS ROUTE 4', body: 'Arriving at Main Gate in 5m', isScam: false },
      { title: 'TAX REFUND ₹14,900', body: 'Approve collect request now', isScam: true, isStealth: true },
      { title: 'URGENT CEO WIRE', body: 'Buy gift cards confidentially', isScam: true, isStealth: true },
      { title: 'LIBRARY RETURN DUE', body: '3 days left for clean renewal', isScam: false },
      { title: 'SIM PORT LOCKED', body: 'Send OTP to stop deactivation', isScam: true, isStealth: true },
    ],
  },
};

export const NotificationNinjaGame: React.FC<NotificationNinjaGameProps> = ({
  language,
  onAwardCoins,
  onStageProgress,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('low');
  const [phase, setPhase] = useState<'ready' | 'playing' | 'victory' | 'gameover'>('ready');
  const [runSeed, setRunSeed] = useState(0);
  const [score, setScore] = useState(0);
  const [sliced, setSliced] = useState(0);
  const [lives, setLives] = useState(3);
  const [timeLeft, setTimeLeft] = useState(60);
  const [cryoSec, setCryoSec] = useState(0);
  const [banner, setBanner] = useState('');

  const awardedRef = useRef(false);
  const cfg = NINJA_CFG[difficulty];

  const startGame = (nextDiff?: DifficultyLevel) => {
    const chosen = nextDiff ?? difficulty;
    if (nextDiff) setDifficulty(nextDiff);
    arcadeSfx.click();
    awardedRef.current = false;
    const c = NINJA_CFG[chosen];
    setScore(0);
    setSliced(0);
    setLives(3);
    setTimeLeft(c.durationSec);
    setCryoSec(0);
    setBanner('');
    setRunSeed((s) => s + 1);
    setPhase('playing');
  };

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const studio = createStudioContext(container, {
      bgHex: cfg.bgHex,
      fogDensity: 0.014,
      exposure: 1.08,
    });
    const { scene, renderer, isSoftwareGl, maxAnisotropy } = studio;

    const camera = new THREE.PerspectiveCamera(
      50,
      Math.max(container.clientWidth, 320) / Math.max(container.clientHeight, 260),
      0.1,
      120
    );
    camera.position.set(0, 3.8, 12.2);
    camera.lookAt(0, 2.7, 0);

    const floorTex = createCircuitFloorTexture(cfg.accentHex, '#050a1e', 8, maxAnisotropy);
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(38, 38),
      new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.45 })
    );
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);

    // 3 Launchers at bottom
    [-3.5, 0, 3.5].forEach((lx) => {
      const pod = new THREE.Mesh(
        new THREE.CylinderGeometry(0.5, 0.72, 0.45, 16),
        new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.8, roughness: 0.3 })
      );
      pod.position.set(lx, 0.22, 0);
      scene.add(pod);
    });

    const trophyGroup = buildVictoryTrophy(0xfbbf24);
    trophyGroup.position.set(0, 0.4, 0);
    trophyGroup.visible = false;
    scene.add(trophyGroup);

    // Katana Trail Ribbon points
    const TRAIL_MAX = 14;
    const trailPoints: THREE.Vector3[] = [];
    const trailGeo = new THREE.BufferGeometry();
    const trailPositions = new Float32Array(TRAIL_MAX * 3);
    trailGeo.setAttribute('position', new THREE.BufferAttribute(trailPositions, 3));
    const trailLine = new THREE.Line(
      trailGeo,
      new THREE.LineBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.92 })
    );
    scene.add(trailLine);

    type FlyingKind = 'alert' | 'bomb' | 'cryo';
    interface FlyingItem {
      group: THREE.Group;
      kind: FlyingKind;
      alert?: AlertDef;
      vx: number;
      vy: number;
      rotSpeed: number;
      stealthFlipped: boolean;
      cardMesh?: THREE.Mesh;
      hitBox: THREE.Mesh;
    }

    interface SplitPiece {
      mesh: THREE.Mesh;
      vx: number;
      vy: number;
      rz: number;
      life: number;
    }

    const flyers: FlyingItem[] = [];
    const pieces: SplitPiece[] = [];
    const bursts: ParticleBurst[] = [];

    let localScore = 0;
    let localSliced = 0;
    let localLives = 3;
    let localTime = cfg.durationSec;
    let lastSec = Math.ceil(localTime);
    let spawnTimer = 0.4;
    let cryoTimer = 0;
    let fireworkTimer = 0;
    let seq = 0;

    const spawnFlying = () => {
      seq += 1;
      const startX = (Math.random() - 0.5) * 6.8;
      const vx = -startX * (0.28 + Math.random() * 0.22);
      const vy = 8.4 + Math.random() * 2.1;

      // Medium/High: Spiked Malware Bomb
      if ((difficulty === 'medium' || difficulty === 'high') && seq % 4 === 0) {
        const g = new THREE.Group();
        g.position.set(startX, 0.4, 0);
        const core = new THREE.Mesh(
          new THREE.DodecahedronGeometry(0.68, 0),
          new THREE.MeshStandardMaterial({
            color: 0x0f172a,
            emissive: 0xf43f5e,
            emissiveIntensity: 0.65,
            metalness: 0.8,
            roughness: 0.25,
          })
        );
        g.add(core);
        const hazardRing = new THREE.Mesh(
          new THREE.TorusGeometry(0.9, 0.08, 8, 24),
          new THREE.MeshBasicMaterial({ color: 0xf43f5e })
        );
        g.add(hazardRing);
        scene.add(g);
        const item: FlyingItem = {
          group: g,
          kind: 'bomb',
          vx,
          vy,
          rotSpeed: 2.8,
          stealthFlipped: true,
          hitBox: core,
        };
        core.userData = { item };
        flyers.push(item);
        return;
      }

      // High: Cyan Cryo Slow-Motion Orb
      if (difficulty === 'high' && seq % 6 === 0) {
        const g = new THREE.Group();
        g.position.set(startX, 0.4, 0);
        const orb = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.62, 1),
          new THREE.MeshStandardMaterial({
            color: 0x22d3ee,
            emissive: 0x38bdf8,
            emissiveIntensity: 1.5,
          })
        );
        g.add(orb);
        scene.add(g);
        const item: FlyingItem = {
          group: g,
          kind: 'cryo',
          vx,
          vy,
          rotSpeed: 3.4,
          stealthFlipped: true,
          hitBox: orb,
        };
        orb.userData = { item };
        flyers.push(item);
        return;
      }

      // Notification Holo Banner
      const alert = cfg.alerts[seq % cfg.alerts.length];
      const g = new THREE.Group();
      g.position.set(startX, 0.4, 0);

      const accent = alert.isStealth
        ? '#94a3b8'
        : alert.isScam
          ? '#f43f5e'
          : '#34d399';
      const tex = createHoloCardTexture({
        header: alert.isStealth ? 'ALERT CHECKING...' : alert.isScam ? 'SCAM POPUP' : 'SAFE NOTICE',
        title: alert.title,
        lines: [alert.body],
        accentHex: accent,
      });

      const cardMesh = new THREE.Mesh(
        new THREE.BoxGeometry(2.65, 1.5, 0.16),
        new THREE.MeshStandardMaterial({ map: tex, roughness: 0.35 })
      );
      g.add(cardMesh);
      scene.add(g);

      const item: FlyingItem = {
        group: g,
        kind: 'alert',
        alert,
        vx,
        vy,
        rotSpeed: (Math.random() - 0.5) * 1.1,
        stealthFlipped: !alert.isStealth,
        cardMesh,
        hitBox: cardMesh,
      };
      cardMesh.userData = { item };
      flyers.push(item);
    };

    const spawnSplitCard = (pos: THREE.Vector3, isScam: boolean) => {
      const color = isScam ? 0x22d3ee : 0xf43f5e;
      [-1, 1].forEach((side) => {
        const half = new THREE.Mesh(
          new THREE.BoxGeometry(1.15, 1.3, 0.15),
          new THREE.MeshStandardMaterial({
            color,
            emissive: color,
            emissiveIntensity: 0.5,
          })
        );
        half.position.copy(pos).add(new THREE.Vector3(side * 0.65, 0, 0));
        scene.add(half);
        pieces.push({
          mesh: half,
          vx: side * 3.8,
          vy: 2.2,
          rz: side * 6.5,
          life: 0.75,
        });
      });
    };

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let slicingActive = false;

    const performSliceAt = (clientX: number, clientY: number) => {
      if (phase !== 'playing') return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);

      // Update 3D trail point on z=0 plane
      const planeZ = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
      const hitPt = new THREE.Vector3();
      if (raycaster.ray.intersectPlane(planeZ, hitPt)) {
        trailPoints.unshift(hitPt.clone());
        if (trailPoints.length > TRAIL_MAX) trailPoints.pop();
      }

      const targets = flyers.map((f) => f.hitBox);
      const hits = raycaster.intersectObjects(targets, false);
      if (hits.length === 0) return;

      const item = hits[0].object.userData.item as FlyingItem | undefined;
      if (!item) return;
      const idx = flyers.indexOf(item);
      if (idx === -1) return;

      const pos = item.group.position.clone();
      scene.remove(item.group);
      flyers.splice(idx, 1);

      if (item.kind === 'bomb') {
        arcadeSfx.explosion();
        localLives -= 1;
        setLives(localLives);
        setBanner('BOOM! Sliced a Spiked Malware Bomb!');
        bursts.push(spawnBurst(scene, pos, 0xf43f5e, 34));
        if (localLives <= 0) setPhase('gameover');
        return;
      }

      if (item.kind === 'cryo') {
        arcadeSfx.freeze();
        cryoTimer = 4.5;
        setCryoSec(4);
        localScore += 100;
        setScore(localScore);
        setBanner('CRYO FOCUS! Slow-Motion Ninja Mode active (4.5s)!');
        bursts.push(spawnBurst(scene, pos, 0x22d3ee, 30));
        return;
      }

      if (item.alert) {
        if (item.alert.isScam) {
          arcadeSfx.slash();
          arcadeSfx.coin();
          localSliced += 1;
          localScore += 135;
          setSliced(localSliced);
          setScore(localScore);
          setBanner(`SLICED! Caught ${item.alert.title} (+135)`);
          spawnSplitCard(pos, true);
          bursts.push(spawnBurst(scene, pos, 0x22d3ee, 26));

          if (localSliced >= cfg.sliceGoal) {
            const finalScore = localScore + Math.round(localTime * 10);
            localScore = finalScore;
            setScore(finalScore);
            flyers.forEach((f) => scene.remove(f.group));
            flyers.length = 0;
            trophyGroup.visible = true;
            arcadeSfx.missionComplete();
            if (!awardedRef.current) {
              awardedRef.current = true;
              onAwardCoins(difficulty === 'high' ? 95 : difficulty === 'medium' ? 60 : 35, 'ninja-slicer');
              onStageProgress(difficulty, finalScore);
            }
            setPhase('victory');
          }
        } else {
          arcadeSfx.error();
          localLives -= 1;
          setLives(localLives);
          spawnSplitCard(pos, false);
          bursts.push(spawnBurst(scene, pos, 0xf43f5e, 22));
          setBanner(`Oops! Sliced Safe Notification (${item.alert.title})!`);
          if (localLives <= 0) setPhase('gameover');
        }
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      slicingActive = true;
      trailPoints.length = 0;
      performSliceAt(e.clientX, e.clientY);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!slicingActive) return;
      performSliceAt(e.clientX, e.clientY);
    };

    const onPointerUp = () => {
      slicingActive = false;
    };

    const dom = renderer.domElement;
    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    const onResize = () => studio.resize(camera);
    window.addEventListener('resize', onResize);

    const stopLoop = startAdaptiveLoop(isSoftwareGl, (dt, elapsed) => {
      updateBursts(scene, bursts, dt);

      // Trail geometry update
      const posAttr = trailGeo.attributes.position as THREE.BufferAttribute;
      for (let t = 0; t < TRAIL_MAX; t++) {
        const pt = trailPoints[Math.min(t, Math.max(0, trailPoints.length - 1))];
        if (pt && slicingActive) posAttr.setXYZ(t, pt.x, pt.y, pt.z);
        else posAttr.setXYZ(t, 0, -50, 0);
      }
      posAttr.needsUpdate = true;

      // Update cut halves
      for (let i = pieces.length - 1; i >= 0; i--) {
        const p = pieces[i];
        p.life -= dt;
        p.mesh.position.x += p.vx * dt;
        p.mesh.position.y += p.vy * dt;
        p.vy -= 11 * dt;
        p.mesh.rotation.z += p.rz * dt;
        if (p.life <= 0) {
          scene.remove(p.mesh);
          pieces.splice(i, 1);
        }
      }

      if (phase === 'victory') {
        trophyGroup.rotation.y += dt * 1.4;
        trophyGroup.position.y = 0.5 + Math.sin(elapsed * 2.7) * 0.16;
        fireworkTimer -= dt;
        if (fireworkTimer <= 0) {
          fireworkTimer = 0.38;
          spawnFireworkBurst(scene, bursts, new THREE.Vector3(0, 3.4, -1));
        }
      } else if (phase === 'playing') {
        localTime -= dt;
        const sec = Math.max(0, Math.ceil(localTime));
        if (sec !== lastSec) {
          lastSec = sec;
          setTimeLeft(sec);
          setCryoSec(Math.max(0, Math.ceil(cryoTimer)));
        }

        const timeScale = cryoTimer > 0 ? 0.45 : 1.0;
        if (cryoTimer > 0) cryoTimer = Math.max(0, cryoTimer - dt);

        if (localTime <= 0) {
          arcadeSfx.error();
          setPhase('gameover');
        }

        spawnTimer -= dt * timeScale;
        if (spawnTimer <= 0 && flyers.length < 4) {
          spawnFlying();
          spawnTimer = difficulty === 'high' ? 1.0 : difficulty === 'medium' ? 1.15 : 1.35;
        }

        const effDt = dt * timeScale;
        for (let i = flyers.length - 1; i >= 0; i--) {
          const f = flyers[i];
          f.group.position.x += f.vx * effDt;
          f.group.position.y += f.vy * effDt;
          f.vy -= 6.8 * effDt;
          f.group.rotation.z += f.rotSpeed * effDt;

          // Reveal stealth spoof at arc peak!
          if (!f.stealthFlipped && f.vy < 2.2 && f.cardMesh && f.alert) {
            f.stealthFlipped = true;
            const redTex = createHoloCardTexture({
              header: 'SPOOF EXPOSED!',
              title: f.alert.title,
              lines: [f.alert.body],
              accentHex: '#f43f5e',
            });
            (f.cardMesh.material as THREE.MeshStandardMaterial).map = redTex;
            (f.cardMesh.material as THREE.MeshStandardMaterial).needsUpdate = true;
          }

          if (f.group.position.y < -1.5) {
            scene.remove(f.group);
            flyers.splice(i, 1);
          }
        }
      }

      renderer.render(scene, camera);
    });

    return () => {
      stopLoop();
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', onResize);
      studio.dispose();
    };
  }, [difficulty, phase, runSeed]);

  const diffLabel = DIFFICULTY_LABELS[difficulty];

  return (
    <div className="relative w-full h-[540px] sm:h-[580px] select-none overflow-hidden bg-[#040919]">
      <div ref={containerRef} className="w-full h-full cursor-crosshair" />

      {/* Top HUD */}
      <div className="pointer-events-none absolute top-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 z-20">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`px-3 py-1 rounded-lg border text-xs font-extrabold uppercase bg-slate-950/90 ${diffLabel.badge}`}
          >
            {diffLabel[language]}
          </span>
          <span className="px-3 py-1 rounded-lg bg-slate-950/90 border border-cyan-400/35 text-xs font-extrabold text-cyan-200">
            Sliced: {sliced}/{cfg.sliceGoal}
          </span>
          <span className="px-3 py-1 rounded-lg bg-slate-950/90 border border-amber-400/35 text-xs font-extrabold text-amber-300 font-mono">
            Score: {score}
          </span>
          {cryoSec > 0 && (
            <span className="px-3 py-1 rounded-lg bg-cyan-500 text-slate-950 text-xs font-black">
              CRYO SLOW-MO {cryoSec}s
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

      {/* Playing Tip Strip */}
      {phase === 'playing' && (
        <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex justify-center z-20">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-950/90 border border-cyan-400/35 text-xs font-bold text-cyan-100">
            <Swords className="w-4 h-4 text-cyan-400" />
            {banner || cfg.tip[language]}
          </div>
        </div>
      )}

      {/* Ready Screen */}
      {phase === 'ready' && (
        <div className="absolute inset-0 z-30 flex items-center justify-center p-4 bg-slate-950/80">
          <div className="w-full max-w-lg rounded-2xl bg-[#091533] border border-cyan-400/40 p-6 space-y-5 shadow-2xl">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-fuchsia-500/20 border border-fuchsia-400/40 text-fuchsia-300">
                <BellRing className="w-7 h-7" />
              </div>
              <div>
                <h2 className="text-xl font-black text-white">Notification Ninja: 3D Dojo</h2>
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
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-gradient-to-r from-fuchsia-500 via-violet-600 to-cyan-500 text-white text-sm font-black shadow-xl hover:brightness-110 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-white" />
              Enter {diffLabel[language]} Dojo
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
              DOJO MASTERED
            </div>
            <div className="flex items-center justify-center gap-2">
              <Trophy className="w-7 h-7 text-amber-300" />
              <h3 className="text-xl font-black text-white">
                {diffLabel[language]} Alerts Cleaved!
              </h3>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-2.5 rounded-xl bg-slate-900/90 border border-cyan-400/25">
                <div className="text-slate-400">Final Score</div>
                <div className="text-lg font-black text-amber-300 font-mono">{score}</div>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-900/90 border border-emerald-400/25">
                <div className="text-slate-400">Scams Sliced</div>
                <div className="text-lg font-black text-emerald-300 font-mono">{sliced}</div>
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
            <h3 className="text-xl font-black text-rose-300">Dojo Overrun!</h3>
            <p className="text-xs text-slate-300">
              Malware traps disrupted your katana focus. Score: {score} pts.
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

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Crosshair, Play, RotateCcw, Sparkles, Timer, Trophy, Zap } from 'lucide-react';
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

interface LinkPopGameProps {
  language: SupportedLanguage;
  onAwardCoins: (coins: number, achievementId?: string) => void;
  onStageProgress: (difficulty: DifficultyLevel, score: number) => void;
}

interface LinkEntry {
  url: string;
  isScam: boolean;
  label: string;
  armored?: boolean;
  camo?: boolean;
}

const DIFFICULTY_DATA: Record<
  DifficultyLevel,
  {
    durationSec: number;
    popGoal: number;
    speed: number;
    accentHex: string;
    bgHex: number;
    subtitle: Record<SupportedLanguage, string>;
    tip: Record<SupportedLanguage, string>;
    pool: LinkEntry[];
  }
> = {
  low: {
    durationSec: 60,
    popGoal: 8,
    speed: 2.35,
    accentHex: '#22d3ee',
    bgHex: 0x040b22,
    subtitle: {
      en: 'Low · Bouncing Scam Link Bubbles — Laser-pop red scam URLs, let safe .gov.in pass',
      kn: 'ಸುಲಭ · ಸ್ಕ್ಯಾಮ್ ಲಿಂಕ್ ಬಬಲ್ಸ್ — ಅಪಾಯಕಾರಿ ಲಿಂಕ್ ಒಡೆದು ಸುರಕ್ಷಿತ ಲಿಂಕ್ ಬಿಡಿ',
      hi: 'लो · बाउंसिंग स्कैम लिंक बबल्स — खतरनाक URL फोड़ें, सुरक्षित .gov.in को जाने दें',
    },
    tip: {
      en: 'Tap/Click dangerous 3D Holo-URL bubbles to pop them! Do NOT shoot verified green .gov.in portals.',
      kn: 'ಅಪಾಯಕಾರಿ ಲಿಂಕ್ ಬಬಲ್ ಕ್ಲಿಕ್ ಮಾಡಿ ಒಡೆಯಿರಿ! ಸುರಕ್ಷಿತ ಹಸಿರು ಲಿಂಕ್ ಒಡೆಯಬೇಡಿ.',
      hi: 'खतरनाक 3D लिंक बबल पर क्लिक करें! हरे .gov.in सुरक्षित लिंक को न फोड़ें।',
    },
    pool: [
      { url: 'http://sbi-kyc-alert.xyz', isScam: true, label: 'FAKE KYC URL' },
      { url: 'https://parivahan.gov.in', isScam: false, label: 'GOV PORTAL' },
      { url: 'http://free-prize-win.top', isScam: true, label: 'PRIZE TRAP' },
      { url: 'https://isro.gov.in', isScam: false, label: 'SAFE OFFICIAL' },
      { url: 'http://upi-refund-now.buzz', isScam: true, label: 'REFUND PHISH' },
      { url: 'http://pan-card-unlock.pw', isScam: true, label: 'PAN SCAM' },
    ],
  },
  medium: {
    durationSec: 70,
    popGoal: 10,
    speed: 3.1,
    accentHex: '#f59e0b',
    bgHex: 0x0c0b29,
    subtitle: {
      en: 'Medium · Armored Short-URL Capsules — Crack outer armor shield first, then pop core!',
      kn: 'ಮಧ್ಯಮ · ಆರ್ಮರ್ಡ್ ಶಾರ್ಟ್-URL ಕ್ಯಾಪ್ಸೂಲ್‌ಗಳು — 2 ಬಾರಿ ಶೂಟ್ ಮಾಡಿ ನಾಶಪಡಿಸಿ!',
      hi: 'मीडियम · आर्मर्ड शॉर्ट-URL कैप्सूल — पहले कवच तोड़ें, फिर लिंक कोर फोड़ें!',
    },
    tip: {
      en: 'Shortened traps (bit.ly / tinyurl) wear metallic 3D armor shells—Hit 1 cracks shell, Hit 2 destroys trap!',
      kn: 'ಶಾರ್ಟ್ ಲಿಂಕ್‌ಗಳಿಗೆ ಲೋಹದ ಕವಚವಿದೆ—ಮೊದಲು ಕವಚ ಒಡೆಯಿರಿ, ನಂತರ ನಾಶಪಡಿಸಿ!',
      hi: 'शॉर्ट लिंक पर धातु का कवच है—पहला शॉट कवच तोड़ेगा, दूसरा ट्रैप नष्ट करेगा!',
    },
    pool: [
      { url: 'bit.ly/3xKycUrgent', isScam: true, label: 'ARMORED SHORT', armored: true },
      { url: 'https://nptel.ac.in', isScam: false, label: 'EDU SAFE' },
      { url: 'tinyurl.com/win99k', isScam: true, label: 'MASKED LINK', armored: true },
      { url: 'https://cert-in.org.in', isScam: false, label: 'CYBER SAFE' },
      { url: 'rb.gy/customs-pay', isScam: true, label: 'PARCEL TRAP', armored: true },
      { url: 'http://fast-loan-apk.cc', isScam: true, label: 'MALWARE APK', armored: true },
    ],
  },
  high: {
    durationSec: 80,
    popGoal: 12,
    speed: 3.65,
    accentHex: '#f43f5e',
    bgHex: 0x150826,
    subtitle: {
      en: 'High · Camouflaged Homograph Swarm — Trigger UV Strip Pulse to reveal lookalike domains!',
      kn: 'ಕಠಿಣ · ಮರೆಮಾಚಿದ ನಕಲಿ ಲಿಂಕ್‌ಗಳು — UV ಪಲ್ಸ್ ಒತ್ತಿ ನಕಲಿ ಡೊಮೇನ್ ಬಯಲು ಮಾಡಿ!',
      hi: 'हाई · छुपे हुए होमोग्राफ़ लिंक — UV पल्स दबाकर नकली स्पेलिंग (paypa1/g00gle) उजागर करें!',
    },
    tip: {
      en: 'Homograph lookalikes hide under Green Mimic Rings! Press SPACE or UV Strip Pulse to strip disguises!',
      kn: 'ನಕಲಿ ಲಿಂಕ್‌ಗಳು ಹಸಿರು ವೇಷದಲ್ಲಿವೆ! SPACE ಒತ್ತಿ ವೇಷ ಕಳಚಿ.',
      hi: 'नकली लिंक हरी ढाल में छुपे हैं! SPACE या UV Strip बटन दबाकर असली रंग देखें!',
    },
    pool: [
      { url: 'https://paypa1-verify.com', isScam: true, label: 'HOMOGRAPH (1 vs l)', camo: true },
      { url: 'https://digilocker.gov.in', isScam: false, label: 'SAFE GOV' },
      { url: 'https://g00gle-claim.co', isScam: true, label: 'HOMOGRAPH (0 vs o)', camo: true },
      { url: 'https://digitalindia.gov.in', isScam: false, label: 'VERIFIED' },
      { url: 'https://amaz0n-gift.net', isScam: true, label: 'LOOKALIKE TRAP', camo: true },
      { url: 'https://sbi-on1ine.info', isScam: true, label: 'SPOOF DOMAIN', camo: true },
    ],
  },
};

export const LinkPopGame: React.FC<LinkPopGameProps> = ({
  language,
  onAwardCoins,
  onStageProgress,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('low');
  const [phase, setPhase] = useState<'ready' | 'playing' | 'victory' | 'gameover'>('ready');
  const [runSeed, setRunSeed] = useState(0);
  const [score, setScore] = useState(0);
  const [popped, setPopped] = useState(0);
  const [combo, setCombo] = useState(0);
  const [lives, setLives] = useState(3);
  const [timeLeft, setTimeLeft] = useState(60);
  const [uvCooldown, setUvCooldown] = useState(0);
  const [uvActiveSec, setUvActiveSec] = useState(0);
  const [banner, setBanner] = useState('');

  const uvPulseRef = useRef<() => void>(() => {});
  const awardedRef = useRef(false);
  const cfg = DIFFICULTY_DATA[difficulty];

  const startGame = (nextDiff?: DifficultyLevel) => {
    const chosen = nextDiff ?? difficulty;
    if (nextDiff) setDifficulty(nextDiff);
    arcadeSfx.click();
    awardedRef.current = false;
    const c = DIFFICULTY_DATA[chosen];
    setScore(0);
    setPopped(0);
    setCombo(0);
    setLives(3);
    setTimeLeft(c.durationSec);
    setUvCooldown(0);
    setUvActiveSec(0);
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
      140
    );
    camera.position.set(0, 6.2, 13.8);
    camera.lookAt(0, 1.5, -2);

    const floorTex = createCircuitFloorTexture(cfg.accentHex, '#050b1f', 8, maxAnisotropy);
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(38, 52),
      new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.45, metalness: 0.35 })
    );
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);

    // Firewall Defense Line Gate at z = 6.2
    const gateBar = new THREE.Mesh(
      new THREE.BoxGeometry(14, 0.28, 0.35),
      new THREE.MeshStandardMaterial({
        color: 0x22d3ee,
        emissive: 0x22d3ee,
        emissiveIntensity: 1.4,
      })
    );
    gateBar.position.set(0, 0.2, 6.2);
    scene.add(gateBar);

    // Player Laser Turret at bottom center
    const turret = new THREE.Group();
    turret.position.set(0, 0.4, 8.2);
    const turretBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.85, 1.05, 0.55, 20),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.75, roughness: 0.25 })
    );
    turret.add(turretBase);
    const turretBarrel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.22, 1.35, 12),
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0284c7,
        emissiveIntensity: 1.1,
      })
    );
    turretBarrel.rotation.x = Math.PI / 2;
    turretBarrel.position.set(0, 0.45, -0.5);
    turret.add(turretBarrel);
    scene.add(turret);

    // Victory Trophy
    const trophyGroup = buildVictoryTrophy(0xfbbf24);
    trophyGroup.position.set(0, 0.4, 0);
    trophyGroup.visible = false;
    scene.add(trophyGroup);

    // UV Shockwave Ring visual (High difficulty)
    const uvRing = new THREE.Mesh(
      new THREE.TorusGeometry(1, 0.14, 12, 48),
      new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.9 })
    );
    uvRing.rotation.x = Math.PI / 2;
    uvRing.position.set(0, 1.4, 2);
    uvRing.visible = false;
    scene.add(uvRing);

    // Laser Shot Beam
    const beamMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee });
    const laserBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1, 8), beamMat);
    laserBeam.visible = false;
    scene.add(laserBeam);
    let beamTimer = 0;

    interface BubbleActor {
      group: THREE.Group;
      coreMesh: THREE.Mesh;
      armorMesh?: THREE.Mesh;
      camoRing?: THREE.Mesh;
      entry: LinkEntry;
      hp: number;
      camoStripped: boolean;
      vx: number;
      vz: number;
      bobOffset: number;
    }

    const bubbles: BubbleActor[] = [];
    const bursts: ParticleBurst[] = [];

    let localScore = 0;
    let localPopped = 0;
    let localCombo = 0;
    let localLives = 3;
    let localTime = cfg.durationSec;
    let lastSec = Math.ceil(localTime);
    let spawnTimer = 0.4;
    let uvRevealTimer = 0;
    let uvCooldownTimer = 0;
    let uvWaveScale = 0;
    let fireworkTimer = 0;
    let poolCursor = 0;

    const spawnBubble = () => {
      const entry = cfg.pool[poolCursor % cfg.pool.length];
      poolCursor += 1;

      const group = new THREE.Group();
      const laneX = (Math.random() - 0.5) * 9.5;
      group.position.set(laneX, 1.85, -16);

      const initialColor =
        entry.camo ? 0x10b981 : entry.isScam ? 0xf43f5e : 0x10b981;

      const coreMat = new THREE.MeshStandardMaterial({
        color: initialColor,
        emissive: initialColor,
        emissiveIntensity: 0.75,
        metalness: 0.35,
        roughness: 0.25,
      });
      const coreMesh = new THREE.Mesh(new THREE.SphereGeometry(0.72, 20, 20), coreMat);
      group.add(coreMesh);

      // URL Holo-Billboard above sphere
      const tex = createHoloCardTexture({
        header: entry.camo ? 'LINK SCAN REQUIRED' : entry.label,
        title: entry.url,
        lines: [entry.camo ? 'Suspect lookalike chars — Use UV Pulse!' : entry.isScam ? 'POP DANGER LINK!' : 'SAFE — DO NOT SHOOT'],
        accentHex: entry.camo ? '#34d399' : entry.isScam ? '#f43f5e' : '#34d399',
      });
      const card = new THREE.Mesh(
        new THREE.PlaneGeometry(3.3, 1.45),
        new THREE.MeshBasicMaterial({ map: tex })
      );
      card.position.set(0, 1.45, 0);
      group.add(card);

      let armorMesh: THREE.Mesh | undefined;
      if (entry.armored) {
        armorMesh = new THREE.Mesh(
          new THREE.IcosahedronGeometry(1.02, 0),
          new THREE.MeshStandardMaterial({
            color: 0xf59e0b,
            emissive: 0xd97706,
            emissiveIntensity: 0.55,
            wireframe: true,
          })
        );
        group.add(armorMesh);
      }

      let camoRing: THREE.Mesh | undefined;
      if (entry.camo) {
        camoRing = new THREE.Mesh(
          new THREE.TorusGeometry(1.05, 0.08, 10, 28),
          new THREE.MeshStandardMaterial({
            color: 0x34d399,
            emissive: 0x10b981,
            emissiveIntensity: 1.4,
          })
        );
        group.add(camoRing);
      }

      const actor: BubbleActor = {
        group,
        coreMesh,
        armorMesh,
        camoRing,
        entry,
        hp: entry.armored ? 2 : 1,
        camoStripped: false,
        vx: (Math.random() - 0.5) * 1.4,
        vz: cfg.speed + Math.random() * 0.65,
        bobOffset: Math.random() * Math.PI * 2,
      };
      coreMesh.userData = { actor };
      card.userData = { actor };
      if (armorMesh) armorMesh.userData = { actor };

      scene.add(group);
      bubbles.push(actor);
    };

    const removeBubble = (idx: number) => {
      const b = bubbles[idx];
      scene.remove(b.group);
      bubbles.splice(idx, 1);
    };

    uvPulseRef.current = () => {
      if (phase !== 'playing' || uvCooldownTimer > 0) return;
      arcadeSfx.scanPing();
      uvRevealTimer = 5.0;
      uvCooldownTimer = 6.5;
      uvWaveScale = 1;
      uvRing.visible = true;
      setUvActiveSec(5);
      setUvCooldown(6);
      setBanner('UV Strip Pulse Active! Lookalike scam domains revealed in CRIMSON!');

      bubbles.forEach((b) => {
        if (b.entry.camo && !b.camoStripped) {
          b.camoStripped = true;
          if (b.camoRing) b.camoRing.visible = false;
          const mat = b.coreMesh.material as THREE.MeshStandardMaterial;
          mat.color.setHex(0xf43f5e);
          mat.emissive.setHex(0xe11d48);
        }
      });
    };

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    const onPointerDown = (e: PointerEvent) => {
      if (phase !== 'playing') return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);

      const hitCandidates: THREE.Object3D[] = [];
      bubbles.forEach((b) => hitCandidates.push(b.group));

      const hits = raycaster.intersectObjects(hitCandidates, true);
      if (hits.length === 0) return;

      const actor = hits[0].object.userData.actor as BubbleActor | undefined;
      if (!actor) return;

      const idx = bubbles.indexOf(actor);
      if (idx === -1) return;

      const targetPos = actor.group.position.clone();
      const turretPos = turret.position.clone().add(new THREE.Vector3(0, 0.5, 0));
      const dist = turretPos.distanceTo(targetPos);
      laserBeam.position.copy(turretPos).lerp(targetPos, 0.5);
      laserBeam.scale.set(1, dist, 1);
      laserBeam.quaternion.setFromUnitVectors(
        new THREE.Vector3(0, 1, 0),
        targetPos.clone().sub(turretPos).normalize()
      );
      beamMat.color.setHex(actor.entry.isScam ? 0x22d3ee : 0xf43f5e);
      laserBeam.visible = true;
      beamTimer = 0.14;

      turret.lookAt(targetPos.x, turret.position.y, targetPos.z);

      if (!actor.entry.isScam) {
        arcadeSfx.error();
        localCombo = 0;
        localLives -= 1;
        setCombo(0);
        setLives(localLives);
        setBanner(`Oops! ${actor.entry.url} was SAFE! Let verified portals through.`);
        bursts.push(spawnBurst(scene, targetPos, 0xf43f5e, 22));
        removeBubble(idx);
        if (localLives <= 0) setPhase('gameover');
        return;
      }

      if (actor.entry.camo && !actor.camoStripped) {
        arcadeSfx.hit();
        bursts.push(spawnBurst(scene, targetPos, 0x34d399, 14));
        setBanner('Mimic Shield deflects lasers! Press SPACE / UV Strip Pulse first!');
        return;
      }

      actor.hp -= 1;
      if (actor.hp > 0) {
        arcadeSfx.crack();
        if (actor.armorMesh) actor.armorMesh.visible = false;
        bursts.push(spawnBurst(scene, targetPos, 0xf59e0b, 20));
        setBanner(`Armor Shattered on ${actor.entry.url}! Shoot again to POP!`);
        return;
      }

      // Popped scam link!
      arcadeSfx.laser();
      arcadeSfx.coin();
      localCombo += 1;
      localPopped += 1;
      const gain = 100 + localCombo * 20;
      localScore += gain;
      setCombo(localCombo);
      setPopped(localPopped);
      setScore(localScore);
      setBanner(`POPPED ${actor.entry.url} (+${gain} pts)`);
      bursts.push(spawnBurst(scene, targetPos, 0x22d3ee, 32));
      removeBubble(idx);

      if (localPopped >= cfg.popGoal) {
        const finalScore = localScore + Math.round(localTime * 10);
        localScore = finalScore;
        setScore(finalScore);
        trophyGroup.visible = true;
        turret.visible = false;
        bubbles.forEach((b) => scene.remove(b.group));
        bubbles.length = 0;
        arcadeSfx.missionComplete();
        if (!awardedRef.current) {
          awardedRef.current = true;
          onAwardCoins(difficulty === 'high' ? 90 : difficulty === 'medium' ? 60 : 35, 'link-popper');
          onStageProgress(difficulty, finalScore);
        }
        setPhase('victory');
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && phase === 'playing') {
        e.preventDefault();
        uvPulseRef.current();
      }
    };

    const dom = renderer.domElement;
    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    const onResize = () => studio.resize(camera);
    window.addEventListener('resize', onResize);

    const stopLoop = startAdaptiveLoop(isSoftwareGl, (dt, elapsed) => {
      updateBursts(scene, bursts, dt);

      if (beamTimer > 0) {
        beamTimer -= dt;
        if (beamTimer <= 0) laserBeam.visible = false;
      }

      if (uvRing.visible) {
        uvWaveScale += dt * 18;
        uvRing.scale.setScalar(uvWaveScale);
        if (uvWaveScale > 14) uvRing.visible = false;
      }

      if (phase === 'victory') {
        trophyGroup.rotation.y += dt * 1.5;
        trophyGroup.position.y = 0.5 + Math.sin(elapsed * 2.8) * 0.16;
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
          setUvActiveSec(Math.max(0, Math.ceil(uvRevealTimer)));
          setUvCooldown(Math.max(0, Math.ceil(uvCooldownTimer)));
        }
        if (uvRevealTimer > 0) uvRevealTimer = Math.max(0, uvRevealTimer - dt);
        if (uvCooldownTimer > 0) uvCooldownTimer = Math.max(0, uvCooldownTimer - dt);

        if (localTime <= 0) {
          arcadeSfx.error();
          setPhase('gameover');
        }

        spawnTimer -= dt;
        if (spawnTimer <= 0 && bubbles.length < 4) {
          spawnBubble();
          spawnTimer = difficulty === 'high' ? 1.5 : difficulty === 'medium' ? 1.85 : 2.2;
        }

        for (let i = bubbles.length - 1; i >= 0; i--) {
          const b = bubbles[i];
          b.group.position.z += b.vz * dt;
          b.group.position.x += b.vx * dt;
          if (b.group.position.x > 5.2 || b.group.position.x < -5.2) b.vx *= -1;
          b.group.position.y = 1.7 + Math.abs(Math.sin(elapsed * 3 + b.bobOffset)) * 0.6;
          if (b.armorMesh) b.armorMesh.rotation.y += dt * 1.8;
          if (b.camoRing) b.camoRing.rotation.z += dt * 2.2;

          if (b.group.position.z >= 6.1) {
            if (b.entry.isScam) {
              arcadeSfx.error();
              localCombo = 0;
              localLives -= 1;
              setCombo(0);
              setLives(localLives);
              setBanner(`BREACH! Scam link ${b.entry.url} slipped past!`);
              bursts.push(spawnBurst(scene, b.group.position.clone(), 0xf43f5e, 24));
              removeBubble(i);
              if (localLives <= 0) setPhase('gameover');
            } else {
              arcadeSfx.shield();
              localScore += 40;
              setScore(localScore);
              bursts.push(spawnBurst(scene, b.group.position.clone(), 0x34d399, 14));
              removeBubble(i);
            }
          }
        }
      }

      renderer.render(scene, camera);
    });

    return () => {
      stopLoop();
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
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
            Popped: {popped}/{cfg.popGoal}
          </span>
          <span className="px-3 py-1 rounded-lg bg-slate-950/90 border border-amber-400/35 text-xs font-extrabold text-amber-300 font-mono">
            Score: {score} {combo > 1 ? `(${combo}x)` : ''}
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

      {/* Live Feedback & High-Difficulty UV Strip Action */}
      {phase === 'playing' && (
        <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 z-20 pointer-events-none">
          <div className="px-4 py-2 rounded-xl bg-slate-950/90 border border-cyan-400/30 text-xs font-bold text-cyan-100">
            {banner || cfg.tip[language]}
          </div>

          {difficulty === 'high' && (
            <button
              type="button"
              disabled={uvCooldown > 0}
              onClick={() => uvPulseRef.current()}
              className={`pointer-events-auto inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border text-xs font-black shadow-lg cursor-pointer transition-all ${
                uvActiveSec > 0
                  ? 'bg-cyan-500 text-slate-950 border-white'
                  : uvCooldown > 0
                    ? 'bg-slate-900/90 text-slate-400 border-white/15 cursor-not-allowed'
                    : 'bg-gradient-to-r from-cyan-500 to-violet-600 text-white border-cyan-300/60 hover:brightness-110'
              }`}
            >
              <Zap className="w-4 h-4" />
              {uvActiveSec > 0
                ? `UV Active (${uvActiveSec}s)`
                : uvCooldown > 0
                  ? `Recharging (${uvCooldown}s)`
                  : 'UV Strip Pulse (Space)'}
            </button>
          )}
        </div>
      )}

      {/* Ready Overlay */}
      {phase === 'ready' && (
        <div className="absolute inset-0 z-30 flex items-center justify-center p-4 bg-slate-950/80">
          <div className="w-full max-w-lg rounded-2xl bg-[#091533] border border-cyan-400/40 p-6 space-y-5 shadow-2xl">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-violet-500/20 border border-violet-400/40 text-violet-300">
                <Crosshair className="w-7 h-7" />
              </div>
              <div>
                <h2 className="text-xl font-black text-white">Link Pop: 3D Scam Blaster</h2>
                <p className="text-xs text-cyan-300 font-semibold">{cfg.subtitle[language]}</p>
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Select Difficulty Level (New Obstacles Each Tier)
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
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-gradient-to-r from-violet-500 via-blue-600 to-cyan-500 text-white text-sm font-black shadow-xl hover:brightness-110 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-white" />
              Launch {diffLabel[language]} Blaster
            </button>
          </div>
        </div>
      )}

      {/* Victory Overlay */}
      {phase === 'victory' && (
        <div className="absolute inset-0 z-30 flex items-end sm:items-center justify-center p-4 bg-slate-950/40">
          <div className="w-full max-w-md rounded-2xl bg-[#081533]/95 border border-amber-300/60 p-5 space-y-4 shadow-2xl text-center">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-amber-400/20 border border-amber-300/40 text-xs font-black text-amber-200">
              <Sparkles className="w-4 h-4" />
              FIREWALL SECURED
            </div>
            <div className="flex items-center justify-center gap-2">
              <Trophy className="w-7 h-7 text-amber-300" />
              <h3 className="text-xl font-black text-white">
                {diffLabel[language]} Links Neutralized!
              </h3>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-2.5 rounded-xl bg-slate-900/90 border border-cyan-400/25">
                <div className="text-slate-400">Final Score</div>
                <div className="text-lg font-black text-amber-300 font-mono">{score}</div>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-900/90 border border-emerald-400/25">
                <div className="text-slate-400">Popped Traps</div>
                <div className="text-lg font-black text-emerald-300 font-mono">{popped}</div>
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
            <h3 className="text-xl font-black text-rose-300">Phishing Breach!</h3>
            <p className="text-xs text-slate-300">
              Dangerous URLs reached the core. Score: {score} pts.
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

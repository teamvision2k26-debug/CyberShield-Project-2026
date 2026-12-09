import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { arcadeSfx } from '../../../components/games/arcadeAudio';
import { Heart, Shield, Crosshair } from 'lucide-react';

interface ShieldPower3DProps {
  level: number;
  isPaused: boolean;
  onScoreUpdate: (score: number) => void;
  onLivesUpdate: (lives: number) => void;
  onLevelComplete: (finalScore: number, stars: number) => void;
  onGameOver: (finalScore: number) => void;
}

export const ShieldPower3DGame: React.FC<ShieldPower3DProps> = ({
  level,
  isPaused,
  onScoreUpdate,
  onLivesUpdate,
  onLevelComplete,
  onGameOver,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [score, setScore] = useState(0);
  const [coreHp, setCoreHp] = useState(100);

  const scoreRef = useRef(0);
  const hpRef = useRef(100);

  useEffect(() => {
    onScoreUpdate(score);
  }, [score, onScoreUpdate]);

  useEffect(() => {
    onLivesUpdate(Math.max(0, Math.ceil(coreHp / 34)));
  }, [coreHp, onLivesUpdate]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const W = container.clientWidth || 640;
    const H = 400;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a0418);
    scene.fog = new THREE.FogExp2(0x0a0418, 0.03);

    const camera = new THREE.PerspectiveCamera(55, W / H, 0.1, 100);
    camera.position.set(0, 8, 10);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(W, H);
    container.replaceChildren(renderer.domElement);

    const ambient = new THREE.AmbientLight(0xffffff, 0.8);
    scene.add(ambient);

    // Center Database Core
    const coreMat = new THREE.MeshStandardMaterial({ color: 0x06b6d4, emissive: 0x06b6d4, emissiveIntensity: 0.6 });
    const core = new THREE.Mesh(new THREE.SphereGeometry(1.5, 32, 32), coreMat);
    scene.add(core);

    // Orbiting Superhero Shield
    const shieldGeo = new THREE.TorusGeometry(3.2, 0.2, 16, 100);
    const shieldMat = new THREE.MeshStandardMaterial({ color: 0xec4899, emissive: 0xec4899, emissiveIntensity: 0.8 });
    const shieldRing = new THREE.Mesh(shieldGeo, shieldMat);
    shieldRing.rotation.x = Math.PI / 2;
    scene.add(shieldRing);

    // Incoming missiles
    const missileGeo = new THREE.ConeGeometry(0.4, 1.2, 16);
    const missileMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, emissive: 0xf43f5e, emissiveIntensity: 0.9 });
    const missiles: { mesh: THREE.Mesh; angle: number; dist: number }[] = [];

    const spawnMissile = () => {
      const mesh = new THREE.Mesh(missileGeo, missileMat);
      const angle = Math.random() * Math.PI * 2;
      missiles.push({ mesh, angle, dist: 12 });
      scene.add(mesh);
    };

    // Shield rotation angle
    let shieldAngle = 0;
    const handleMouseMove = (e: MouseEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      const x = e.clientX - rect.left - W / 2;
      const y = e.clientY - rect.top - H / 2;
      shieldAngle = Math.atan2(y, x);
    };
    window.addEventListener('mousemove', handleMouseMove);

    let animId = 0;
    let lastSpawn = 0;

    const animate = (time: number) => {
      animId = requestAnimationFrame(animate);
      if (isPaused) return;

      const dt = 0.016;

      // Rotate shield ring according to mouse
      shieldRing.rotation.z = -shieldAngle;

      if (time - lastSpawn > Math.max(600, 1500 - level * 200)) {
        lastSpawn = time;
        spawnMissile();
      }

      // Update missiles
      for (let i = missiles.length - 1; i >= 0; i--) {
        const m = missiles[i];
        m.dist -= (4 + level * 0.8) * dt;
        m.mesh.position.set(Math.cos(m.angle) * m.dist, 0, Math.sin(m.angle) * m.dist);

        // Check shield collision at dist ~ 3.2
        if (Math.abs(m.dist - 3.2) < 0.6) {
          // Check if shield angle matches missile angle
          let diff = Math.abs(m.angle - shieldAngle);
          while (diff > Math.PI) diff = Math.abs(diff - Math.PI * 2);

          if (diff < 0.8) {
            arcadeSfx.shield();
            scene.remove(m.mesh);
            missiles.splice(i, 1);
            scoreRef.current += 100;
            setScore(scoreRef.current);
            continue;
          }
        }

        // Hit Core
        if (m.dist <= 1.5) {
          arcadeSfx.hit();
          scene.remove(m.mesh);
          missiles.splice(i, 1);
          hpRef.current = Math.max(0, hpRef.current - 20);
          setCoreHp(hpRef.current);
          if (hpRef.current <= 0) {
            onGameOver(scoreRef.current);
            return;
          }
        }
      }

      if (scoreRef.current >= level * 800) {
        arcadeSfx.levelUp();
        onLevelComplete(scoreRef.current, hpRef.current > 70 ? 3 : 2);
        return;
      }

      renderer.render(scene, camera);
    };

    animId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('mousemove', handleMouseMove);
      renderer.dispose();
    };
  }, [level, isPaused, onGameOver, onLevelComplete]);

  return (
    <div className="relative w-full flex flex-col items-center select-none">
      <div className="w-full max-w-2xl px-4 py-2.5 rounded-2xl bg-[#09122e]/90 border border-pink-400/25 flex items-center justify-between mb-3 text-sm">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <Heart className="w-4 h-4 text-rose-400 fill-rose-400" />
            <span className="font-extrabold text-white font-mono">Core HP: {coreHp}%</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-xs text-slate-400 uppercase font-bold">Score:</span>
            <span className="font-extrabold text-pink-300 font-mono">{score}</span>
          </div>
        </div>
      </div>

      <div
        ref={containerRef}
        className="relative w-full max-w-2xl h-[400px] rounded-2xl border-2 border-pink-400/35 overflow-hidden shadow-[0_15px_60px_rgba(236,72,153,0.25)] bg-[#030718]"
      />

      <div className="mt-3 text-xs text-slate-400 flex items-center gap-2">
        <Crosshair className="w-3.5 h-3.5 text-pink-400" />
        <span>Move mouse to rotate the 360° Superhero Shield and block incoming malware missiles</span>
      </div>
    </div>
  );
};

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { arcadeSfx } from '../../../components/games/arcadeAudio';
import { Server, Zap, Shield } from 'lucide-react';

interface TowerDefense3DProps {
  level: number;
  isPaused: boolean;
  onScoreUpdate: (score: number) => void;
  onLivesUpdate: (lives: number) => void;
  onLevelComplete: (finalScore: number, stars: number) => void;
  onGameOver: (finalScore: number) => void;
}

export const TowerDefense3DGame: React.FC<TowerDefense3DProps> = ({
  level,
  isPaused,
  onScoreUpdate,
  onLivesUpdate,
  onLevelComplete,
  onGameOver,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [score, setScore] = useState(0);
  const [serverHp, setServerHp] = useState(100);
  const [bytes, setBytes] = useState(250 + level * 50);

  const scoreRef = useRef(0);
  const hpRef = useRef(100);
  const bytesRef = useRef(250 + level * 50);

  useEffect(() => {
    onScoreUpdate(score);
  }, [score, onScoreUpdate]);

  useEffect(() => {
    onLivesUpdate(Math.max(0, Math.ceil(serverHp / 34)));
  }, [serverHp, onLivesUpdate]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const W = container.clientWidth || 640;
    const H = 400;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x030d22);
    scene.fog = new THREE.FogExp2(0x030d22, 0.03);

    const camera = new THREE.PerspectiveCamera(55, W / H, 0.1, 100);
    camera.position.set(0, 12, 10);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(W, H);
    container.replaceChildren(renderer.domElement);

    const ambient = new THREE.AmbientLight(0xffffff, 0.8);
    scene.add(ambient);

    // City Ground Grid
    const groundGeo = new THREE.PlaneGeometry(24, 24);
    const groundMat = new THREE.MeshStandardMaterial({ color: 0x06112b, roughness: 0.6 });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    scene.add(ground);

    // Central Server Core
    const coreMat = new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x10b981, emissiveIntensity: 0.5 });
    const core = new THREE.Mesh(new THREE.BoxGeometry(2, 2, 2), coreMat);
    core.position.set(0, 1, -5);
    scene.add(core);

    // Click to place firewall towers
    const towerGeo = new THREE.BoxGeometry(1, 1.5, 1);
    const towerMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.3 });
    const towers: THREE.Mesh[] = [];

    const handleClick = (e: MouseEvent) => {
      if (isPaused || bytesRef.current < 100) return;
      bytesRef.current -= 100;
      setBytes(bytesRef.current);
      arcadeSfx.turretPlace();

      const tw = new THREE.Mesh(towerGeo, towerMat);
      const rx = (Math.random() - 0.5) * 10;
      const rz = (Math.random() - 0.5) * 8;
      tw.position.set(rx, 0.75, rz);
      scene.add(tw);
      towers.push(tw);
    };

    const domEl = renderer.domElement;
    domEl.addEventListener('click', handleClick);

    // Creeps (Viruses)
    const creepGeo = new THREE.SphereGeometry(0.6, 16, 16);
    const creepMat = new THREE.MeshStandardMaterial({ color: 0xa855f7, emissive: 0xa855f7, emissiveIntensity: 0.6 });
    const creeps: { mesh: THREE.Mesh; hp: number }[] = [];

    const spawnCreep = () => {
      const mesh = new THREE.Mesh(creepGeo, creepMat);
      mesh.position.set((Math.random() - 0.5) * 10, 0.6, 10);
      scene.add(mesh);
      creeps.push({ mesh, hp: 50 });
    };

    let animId = 0;
    let lastSpawn = 0;

    const animate = (time: number) => {
      animId = requestAnimationFrame(animate);
      if (isPaused) return;

      const dt = 0.016;

      if (time - lastSpawn > 1200) {
        lastSpawn = time;
        spawnCreep();
      }

      // Update creeps towards server
      for (let i = creeps.length - 1; i >= 0; i--) {
        const cr = creeps[i];
        cr.mesh.position.z -= (3 + level * 0.5) * dt;

        // Check tower shots
        for (const tw of towers) {
          if (Math.hypot(tw.position.x - cr.mesh.position.x, tw.position.z - cr.mesh.position.z) < 4) {
            cr.hp -= 35 * dt;
          }
        }

        if (cr.hp <= 0) {
          arcadeSfx.explosion();
          scene.remove(cr.mesh);
          creeps.splice(i, 1);
          scoreRef.current += 150;
          setScore(scoreRef.current);
          bytesRef.current += 30;
          setBytes(bytesRef.current);
          continue;
        }

        // Reached server
        if (cr.mesh.position.z <= -4) {
          arcadeSfx.hit();
          scene.remove(cr.mesh);
          creeps.splice(i, 1);
          hpRef.current = Math.max(0, hpRef.current - 20);
          setServerHp(hpRef.current);
          if (hpRef.current <= 0) {
            onGameOver(scoreRef.current);
            return;
          }
        }
      }

      if (scoreRef.current >= level * 1000) {
        arcadeSfx.levelUp();
        onLevelComplete(scoreRef.current, hpRef.current > 70 ? 3 : 2);
        return;
      }

      renderer.render(scene, camera);
    };

    animId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animId);
      domEl.removeEventListener('click', handleClick);
      renderer.dispose();
    };
  }, [level, isPaused, onGameOver, onLevelComplete]);

  return (
    <div className="relative w-full flex flex-col items-center select-none">
      <div className="w-full max-w-2xl px-4 py-2.5 rounded-2xl bg-[#09122e]/90 border border-emerald-400/25 flex items-center justify-between mb-3 text-sm">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <Server className="w-4 h-4 text-emerald-400" />
            <span className="font-extrabold text-white font-mono">Server HP: {serverHp}%</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Zap className="w-4 h-4 text-cyan-400" />
            <span className="font-extrabold text-cyan-300 font-mono">{bytes} Bytes</span>
          </div>
        </div>
      </div>

      <div
        ref={containerRef}
        className="relative w-full max-w-2xl h-[400px] rounded-2xl border-2 border-emerald-400/35 overflow-hidden shadow-[0_15px_60px_rgba(16,185,129,0.25)] bg-[#030718]"
      />

      <div className="mt-3 text-xs text-slate-400 flex items-center gap-2">
        <Shield className="w-3.5 h-3.5 text-emerald-400" />
        <span>Click on the digital city grid to place Firewall Towers (costs 100 bytes)</span>
      </div>
    </div>
  );
};

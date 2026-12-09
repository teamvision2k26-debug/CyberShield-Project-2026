import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { arcadeSfx } from '../../../components/games/arcadeAudio';
import { Heart, Building2, Sparkles } from 'lucide-react';

interface CityRescue3DProps {
  level: number;
  isPaused: boolean;
  onScoreUpdate: (score: number) => void;
  onLivesUpdate: (lives: number) => void;
  onLevelComplete: (finalScore: number, stars: number) => void;
  onGameOver: (finalScore: number) => void;
}

export const CityRescue3DGame: React.FC<CityRescue3DProps> = ({
  level,
  isPaused,
  onScoreUpdate,
  onLivesUpdate,
  onLevelComplete,
  onGameOver,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [terminalsLeft, setTerminalsLeft] = useState(level + 1);

  const targetTerminals = level + 1;
  const scoreRef = useRef(0);
  const livesRef = useRef(3);
  const terminalsRef = useRef(targetTerminals);

  useEffect(() => {
    onScoreUpdate(score);
  }, [score, onScoreUpdate]);

  useEffect(() => {
    onLivesUpdate(lives);
  }, [lives, onLivesUpdate]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const W = container.clientWidth || 640;
    const H = 400;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x02071a);
    scene.fog = new THREE.FogExp2(0x02071a, 0.03);

    const camera = new THREE.PerspectiveCamera(60, W / H, 0.1, 100);
    camera.position.set(0, 10, 8);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(W, H);
    container.replaceChildren(renderer.domElement);

    const ambient = new THREE.AmbientLight(0xffffff, 0.8);
    scene.add(ambient);

    // City Ground
    const groundGeo = new THREE.PlaneGeometry(24, 24);
    const groundMat = new THREE.MeshStandardMaterial({ color: 0x07112d, roughness: 0.6 });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    scene.add(ground);

    // Hover Drone (Player)
    const droneMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.3 });
    const drone = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.4, 1.0), droneMat);
    drone.position.set(0, 1.5, 6);
    scene.add(drone);

    // Infected Terminals to rescue/repair
    const termGeo = new THREE.BoxGeometry(0.8, 1.4, 0.8);
    const termMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, emissive: 0xf43f5e, emissiveIntensity: 0.7 });
    const terminalsPool: THREE.Mesh[] = [];

    for (let i = 0; i < targetTerminals; i++) {
      const t = new THREE.Mesh(termGeo, termMat);
      t.position.set((Math.random() - 0.5) * 14, 0.7, (Math.random() - 0.5) * 10);
      scene.add(t);
      terminalsPool.push(t);
    }

    // Controls
    const keys: Record<string, boolean> = {};
    const handleKeyDown = (e: KeyboardEvent) => {
      keys[e.key] = true;
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      keys[e.key] = false;
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    let animId = 0;

    const animate = () => {
      animId = requestAnimationFrame(animate);
      if (isPaused) return;

      const dt = 0.016;
      const speed = 7;

      if (keys['ArrowUp'] || keys['w'] || keys['W']) drone.position.z -= speed * dt;
      if (keys['ArrowDown'] || keys['s'] || keys['S']) drone.position.z += speed * dt;
      if (keys['ArrowLeft'] || keys['a'] || keys['A']) drone.position.x -= speed * dt;
      if (keys['ArrowRight'] || keys['d'] || keys['D']) drone.position.x += speed * dt;

      drone.position.x = Math.max(-10, Math.min(10, drone.position.x));
      drone.position.z = Math.max(-10, Math.min(10, drone.position.z));

      // Camera follow
      camera.position.x = drone.position.x;
      camera.position.z = drone.position.z + 8;
      camera.lookAt(drone.position.x, 0, drone.position.z);

      // Check terminals rescue
      for (let i = terminalsPool.length - 1; i >= 0; i--) {
        const t = terminalsPool[i];
        if (Math.hypot(drone.position.x - t.position.x, drone.position.z - t.position.z) < 1.2) {
          arcadeSfx.shield();
          scene.remove(t);
          terminalsPool.splice(i, 1);
          scoreRef.current += 400;
          setScore(scoreRef.current);
          terminalsRef.current--;
          setTerminalsLeft(terminalsRef.current);

          if (terminalsRef.current === 0) {
            arcadeSfx.levelUp();
            onLevelComplete(scoreRef.current + 500, livesRef.current === 3 ? 3 : 2);
            return;
          }
        }
      }

      renderer.render(scene, camera);
    };

    animId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      renderer.dispose();
    };
  }, [level, isPaused, targetTerminals, onLevelComplete]);

  return (
    <div className="relative w-full flex flex-col items-center select-none">
      <div className="w-full max-w-2xl px-4 py-2.5 rounded-2xl bg-[#09122e]/90 border border-sky-400/25 flex items-center justify-between mb-3 text-sm">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <Heart className="w-4 h-4 text-rose-400 fill-rose-400" />
            <span className="font-extrabold text-white font-mono">{lives}/3</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Building2 className="w-4 h-4 text-sky-400" />
            <span className="font-extrabold text-sky-300 font-mono">
              Terminals Left: {terminalsLeft}
            </span>
          </div>
        </div>
      </div>

      <div
        ref={containerRef}
        className="relative w-full max-w-2xl h-[400px] rounded-2xl border-2 border-sky-400/35 overflow-hidden shadow-[0_15px_60px_rgba(14,165,233,0.25)] bg-[#030718]"
      />

      <div className="mt-3 text-xs text-slate-400 flex items-center gap-2">
        <Sparkles className="w-3.5 h-3.5 text-sky-400" />
        <span>Controls: Arrow Keys or WASD to pilot Drone · Fly over infected red terminals to repair them</span>
      </div>
    </div>
  );
};

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { arcadeSfx } from '../../../components/games/arcadeAudio';
import { Key, Heart, Sparkles, Compass } from 'lucide-react';

interface CyberMaze3DProps {
  level: number;
  isPaused: boolean;
  onScoreUpdate: (score: number) => void;
  onLivesUpdate: (lives: number) => void;
  onLevelComplete: (finalScore: number, stars: number) => void;
  onGameOver: (finalScore: number) => void;
}

export const CyberMaze3DGame: React.FC<CyberMaze3DProps> = ({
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
  const [keysLeft, setKeysLeft] = useState(level + 1);

  const targetKeys = level + 1;
  const scoreRef = useRef(0);
  const livesRef = useRef(3);
  const keysRef = useRef(targetKeys);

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
    scene.background = new THREE.Color(0x07041a);
    scene.fog = new THREE.FogExp2(0x07041a, 0.035);

    const camera = new THREE.PerspectiveCamera(60, W / H, 0.1, 100);
    camera.position.set(0, 10, 8);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(W, H);
    container.replaceChildren(renderer.domElement);

    // Lights
    const ambient = new THREE.AmbientLight(0xffffff, 0.7);
    scene.add(ambient);

    // Floor
    const floorGeo = new THREE.PlaneGeometry(24, 24);
    const floorMat = new THREE.MeshStandardMaterial({ color: 0x0f0b2e, roughness: 0.6 });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);

    // Player (Cyber Bot)
    const botMat = new THREE.MeshStandardMaterial({ color: 0x8b5cf6, roughness: 0.3 });
    const bot = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.8, 0.8), botMat);
    bot.position.set(0, 0.4, 6);
    scene.add(bot);

    // Keys
    const keyGeo = new THREE.OctahedronGeometry(0.4);
    const keyMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xfacc15, emissiveIntensity: 0.8 });
    const keysPool: THREE.Mesh[] = [];

    for (let i = 0; i < targetKeys; i++) {
      const k = new THREE.Mesh(keyGeo, keyMat);
      k.position.set((Math.random() - 0.5) * 14, 0.4, (Math.random() - 0.5) * 10);
      scene.add(k);
      keysPool.push(k);
    }

    // Portal Exit
    const portalGeo = new THREE.CylinderGeometry(1.2, 1.2, 0.2, 32);
    const portalMat = new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x10b981, emissiveIntensity: 0.9 });
    const portal = new THREE.Mesh(portalGeo, portalMat);
    portal.position.set(0, 0.1, -8);
    scene.add(portal);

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

      if (keys['ArrowUp'] || keys['w'] || keys['W']) bot.position.z -= speed * dt;
      if (keys['ArrowDown'] || keys['s'] || keys['S']) bot.position.z += speed * dt;
      if (keys['ArrowLeft'] || keys['a'] || keys['A']) bot.position.x -= speed * dt;
      if (keys['ArrowRight'] || keys['d'] || keys['D']) bot.position.x += speed * dt;

      bot.position.x = Math.max(-10, Math.min(10, bot.position.x));
      bot.position.z = Math.max(-10, Math.min(10, bot.position.z));

      // Camera follow
      camera.position.x = bot.position.x;
      camera.position.z = bot.position.z + 8;
      camera.lookAt(bot.position.x, 0, bot.position.z);

      // Check keys collection
      for (let i = keysPool.length - 1; i >= 0; i--) {
        const k = keysPool[i];
        k.rotation.y += dt * 3;
        if (Math.hypot(bot.position.x - k.position.x, bot.position.z - k.position.z) < 1.0) {
          arcadeSfx.coin();
          scene.remove(k);
          keysPool.splice(i, 1);
          scoreRef.current += 300;
          setScore(scoreRef.current);
          keysRef.current--;
          setKeysLeft(keysRef.current);
        }
      }

      // Check portal exit
      if (keysRef.current === 0) {
        portal.rotation.y += dt * 5;
        if (Math.hypot(bot.position.x - portal.position.x, bot.position.z - portal.position.z) < 1.2) {
          arcadeSfx.levelUp();
          onLevelComplete(scoreRef.current + 500, livesRef.current === 3 ? 3 : 2);
          return;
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
  }, [level, isPaused, targetKeys, onLevelComplete]);

  return (
    <div className="relative w-full flex flex-col items-center select-none">
      <div className="w-full max-w-2xl px-4 py-2.5 rounded-2xl bg-[#09122e]/90 border border-purple-400/25 flex items-center justify-between mb-3 text-sm">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <Heart className="w-4 h-4 text-rose-400 fill-rose-400" />
            <span className="font-extrabold text-white font-mono">{lives}/3</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Key className="w-4 h-4 text-amber-400" />
            <span className="font-extrabold text-amber-300 font-mono">
              Keys Left: {keysLeft}
            </span>
          </div>
        </div>
      </div>

      <div
        ref={containerRef}
        className="relative w-full max-w-2xl h-[400px] rounded-2xl border-2 border-purple-400/35 overflow-hidden shadow-[0_15px_60px_rgba(168,85,247,0.25)] bg-[#030617]"
      />

      <div className="mt-3 text-xs text-slate-400 flex items-center gap-2">
        <Compass className="w-3.5 h-3.5 text-purple-400" />
        <span>Controls: Arrow Keys or WASD to navigate · Collect golden keys and step on the green portal</span>
      </div>
    </div>
  );
};

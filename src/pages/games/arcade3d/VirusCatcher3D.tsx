import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { arcadeSfx } from '../../../components/games/arcadeAudio';
import { Heart, Sparkles, Zap, Shield } from 'lucide-react';

interface VirusCatcher3DProps {
  level: number;
  isPaused: boolean;
  onScoreUpdate: (score: number) => void;
  onLivesUpdate: (lives: number) => void;
  onLevelComplete: (finalScore: number, stars: number) => void;
  onGameOver: (finalScore: number) => void;
}

export const VirusCatcher3DGame: React.FC<VirusCatcher3DProps> = ({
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
  const [empCharge, setEmpCharge] = useState(0);

  const targetScore = level * 400;

  const scoreRef = useRef(0);
  const livesRef = useRef(3);
  const empRef = useRef(0);

  // Sync to parent
  useEffect(() => {
    onScoreUpdate(score);
  }, [score, onScoreUpdate]);

  useEffect(() => {
    onLivesUpdate(lives);
  }, [lives, onLivesUpdate]);

  const triggerEmp = useCallback(() => {
    if (empRef.current < 100 || isPaused) return;
    arcadeSfx.explosion();
    empRef.current = 0;
    setEmpCharge(0);
    scoreRef.current += 300;
    setScore(scoreRef.current);
  }, [isPaused]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const W = container.clientWidth || 640;
    const H = 400;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x050816);
    scene.fog = new THREE.FogExp2(0x050816, 0.025);

    const camera = new THREE.PerspectiveCamera(55, W / H, 0.1, 100);
    camera.position.set(0, 7, 12);
    camera.lookAt(0, 1, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(W, H);
    container.replaceChildren(renderer.domElement);

    // Lights
    const ambient = new THREE.AmbientLight(0xffffff, 0.8);
    scene.add(ambient);
    const dirLight = new THREE.DirectionalLight(0x06b6d4, 1.5);
    dirLight.position.set(5, 10, 7);
    scene.add(dirLight);

    // Floor Circuit Grid
    const gridGeo = new THREE.PlaneGeometry(30, 30, 20, 20);
    const gridMat = new THREE.MeshStandardMaterial({
      color: 0x071130,
      roughness: 0.5,
      metalness: 0.2,
      wireframe: true,
    });
    const floor = new THREE.Mesh(gridGeo, gridMat);
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);

    // Cute Robot Character
    const robotGroup = new THREE.Group();
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x06b6d4, roughness: 0.3 });
    const headMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.2 });
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

    const body = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.4, 0.8), bodyMat);
    body.position.y = 0.9;
    robotGroup.add(body);

    const head = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.9, 0.9), headMat);
    head.position.y = 1.9;
    robotGroup.add(head);

    const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 0.2), eyeMat);
    eyeL.position.set(-0.25, 2.0, 0.46);
    robotGroup.add(eyeL);

    const eyeR = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 0.2), eyeMat);
    eyeR.position.set(0.25, 2.0, 0.46);
    robotGroup.add(eyeR);

    scene.add(robotGroup);

    // Objects pool (Crystals & Viruses)
    const objects: { mesh: THREE.Mesh; type: 'crystal' | 'virus'; speed: number }[] = [];
    const objectGeo = new THREE.BoxGeometry(0.8, 0.8, 0.8);
    const crystalMat = new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x10b981, emissiveIntensity: 0.6 });
    const virusMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, emissive: 0xf43f5e, emissiveIntensity: 0.7 });

    const spawnObject = () => {
      const type = Math.random() < 0.6 ? 'crystal' : 'virus';
      const mesh = new THREE.Mesh(objectGeo, type === 'crystal' ? crystalMat : virusMat);
      mesh.position.set((Math.random() - 0.5) * 8, 15, (Math.random() - 0.5) * 4);
      scene.add(mesh);
      objects.push({ mesh, type, speed: 4 + Math.random() * (2 + level) });
    };

    // Controls
    const keys: Record<string, boolean> = {};
    const handleKeyDown = (e: KeyboardEvent) => {
      keys[e.key] = true;
      if (e.key === ' ' || e.key === 'Enter') triggerEmp();
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      keys[e.key] = false;
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    let animId = 0;
    let lastSpawn = 0;

    const animate = (time: number) => {
      animId = requestAnimationFrame(animate);
      if (isPaused) return;

      const dt = 0.016;

      // Move robot
      if (keys['ArrowLeft'] || keys['a'] || keys['A']) {
        robotGroup.position.x -= 7 * dt;
      }
      if (keys['ArrowRight'] || keys['d'] || keys['D']) {
        robotGroup.position.x += 7 * dt;
      }
      robotGroup.position.x = Math.max(-4.5, Math.min(4.5, robotGroup.position.x));

      // Spawn objects
      if (time - lastSpawn > Math.max(500, 1400 - level * 150)) {
        lastSpawn = time;
        spawnObject();
      }

      // Update objects
      for (let i = objects.length - 1; i >= 0; i--) {
        const obj = objects[i];
        obj.mesh.position.y -= obj.speed * dt;
        obj.mesh.rotation.x += dt * 2;
        obj.mesh.rotation.y += dt * 2;

        // Collision with robot
        const dist = Math.hypot(obj.mesh.position.x - robotGroup.position.x, obj.mesh.position.z - robotGroup.position.z);
        if (dist < 1.1 && obj.mesh.position.y < 1.8 && obj.mesh.position.y > 0.2) {
          scene.remove(obj.mesh);
          objects.splice(i, 1);

          if (obj.type === 'crystal') {
            arcadeSfx.coin();
            scoreRef.current += 100;
            setScore(scoreRef.current);
            empRef.current = Math.min(100, empRef.current + 15);
            setEmpCharge(empRef.current);
          } else {
            arcadeSfx.hit();
            livesRef.current = Math.max(0, livesRef.current - 1);
            setLives(livesRef.current);
            if (livesRef.current <= 0) {
              onGameOver(scoreRef.current);
              return;
            }
          }
          continue;
        }

        // Out of bounds
        if (obj.mesh.position.y < -2) {
          scene.remove(obj.mesh);
          objects.splice(i, 1);
        }
      }

      // Check level complete
      if (scoreRef.current >= targetScore) {
        arcadeSfx.levelUp();
        onLevelComplete(scoreRef.current, livesRef.current === 3 ? 3 : 2);
        return;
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
  }, [level, isPaused, targetScore, onGameOver, onLevelComplete]);

  return (
    <div className="relative w-full flex flex-col items-center select-none">
      <div className="w-full max-w-2xl px-4 py-2.5 rounded-2xl bg-[#09122e]/90 border border-cyan-400/25 flex items-center justify-between mb-3 text-sm">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <Heart className="w-4 h-4 text-rose-400 fill-rose-400" />
            <span className="font-extrabold text-white font-mono">{lives}/3</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-xs text-slate-400 uppercase font-bold">Goal:</span>
            <span className="font-extrabold text-cyan-300 font-mono">
              {score} / {targetScore}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={triggerEmp}
          disabled={empCharge < 100}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
            empCharge >= 100
              ? 'bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 shadow-lg animate-bounce'
              : 'bg-slate-800 text-slate-400 opacity-60'
          }`}
        >
          <Zap className="w-3.5 h-3.5" />
          <span>EMP {empCharge}%</span>
        </button>
      </div>

      <div
        ref={containerRef}
        className="relative w-full max-w-2xl h-[400px] rounded-2xl border-2 border-cyan-400/35 overflow-hidden shadow-[0_15px_60px_rgba(6,182,212,0.25)] bg-[#030718]"
      />

      <div className="mt-3 text-xs text-slate-400 flex items-center gap-2">
        <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
        <span>Controls: Arrow Keys / A-D to guide Robot · Catch green crystals, avoid red viruses</span>
      </div>
    </div>
  );
};

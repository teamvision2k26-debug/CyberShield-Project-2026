import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  SkipBack,
  SkipForward,
  Subtitles,
  Globe,
} from 'lucide-react';
import type { SupportedLanguage } from '../../types';
import {
  THREE_D_VIDEO_SCRIPTS,
  buildThreeDSceneForTopic,
  type AwarenessTopicId,
} from './threeDVideoScenes';
import {
  speakMultilingualText,
  prefetchSpeechAudio,
  pauseSpeech,
  resumeSpeech,
  cancelSpeech,
} from '../../utils/speechService';

interface ThreeDAwarenessVideoPlayerProps {
  topicId: AwarenessTopicId;
  language: SupportedLanguage;
  autoPlaySignal: number;
  onVideoComplete?: (topicId: AwarenessTopicId) => void;
}

const VIDEO_LANGUAGES: { code: SupportedLanguage; label: string }[] = [
  { code: 'en', label: 'English' },
  { code: 'kn', label: 'ಕನ್ನಡ' },
  { code: 'hi', label: 'हिन्दी' },
];

const isSoftwareGlEnv = (() => {
  if (typeof document === 'undefined') return false;
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
})();

export const ThreeDAwarenessVideoPlayer: React.FC<ThreeDAwarenessVideoPlayerProps> = ({
  topicId,
  language,
  autoPlaySignal,
  onVideoComplete,
}) => {
  const script = THREE_D_VIDEO_SCRIPTS[topicId];
  const mountRef = useRef<HTMLDivElement | null>(null);

  const [topicLanguages, setTopicLanguages] = useState<Partial<Record<AwarenessTopicId, SupportedLanguage>>>({});
  const videoLang: SupportedLanguage = topicLanguages[topicId] ?? language;

  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [hasEnded, setHasEnded] = useState(false);
  const [sceneIndex, setSceneIndex] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [showCaptions, setShowCaptions] = useState(true);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [webglFallback, setWebglFallback] = useState(false);

  const videoLangRef = useRef<SupportedLanguage>(videoLang);
  const isPlayingRef = useRef(false);
  const isMutedRef = useRef(false);
  const sceneIndexRef = useRef(0);
  const sceneElapsedRef = useRef(0);
  const speechFinishedRef = useRef(true);
  const needsRespeakOnResumeRef = useRef(false);
  const globalTimeRef = useRef(0);
  const onVideoCompleteRef = useRef(onVideoComplete);

  videoLangRef.current = videoLang;
  isPlayingRef.current = isPlaying;
  isMutedRef.current = isMuted;
  sceneIndexRef.current = sceneIndex;
  onVideoCompleteRef.current = onVideoComplete;

  // Sync per-video overrides when the global header language changes
  useEffect(() => {
    setTopicLanguages({});
    videoLangRef.current = language;
  }, [language]);

  const totalDuration = script.scenes.reduce((sum, s) => sum + s.durationSec, 0);

  const getPrefixDuration = useCallback(
    (idx: number) => {
      let sum = 0;
      for (let i = 0; i < idx; i++) {
        sum += script.scenes[i].durationSec;
      }
      return sum;
    },
    [script]
  );

  const prefetchTopicScenes = useCallback(
    (activeLang: SupportedLanguage, startIdx = 0) => {
      if (isMutedRef.current) return;
      for (let offset = 0; offset < script.scenes.length; offset++) {
        const idx = (startIdx + offset) % script.scenes.length;
        prefetchSpeechAudio(script.scenes[idx].narration[activeLang], activeLang);
      }
    },
    [script]
  );

  // Pre-fetch natural AI narration when topic or selected video language changes
  useEffect(() => {
    prefetchTopicScenes(videoLang, 0);
  }, [prefetchTopicScenes, videoLang]);

  const speakScene = useCallback(
    (idx: number, langOverride?: SupportedLanguage) => {
      if (isMutedRef.current) {
        speechFinishedRef.current = true;
        return;
      }
      const activeLang = langOverride || videoLangRef.current;
      prefetchTopicScenes(activeLang, idx);
      const line = script.scenes[idx].narration[activeLang];
      speechFinishedRef.current = false;
      needsRespeakOnResumeRef.current = false;

      void speakMultilingualText({
        text: line,
        language: activeLang,
        preferNeuralAiVoice: true,
        onEnd: () => {
          speechFinishedRef.current = true;
        },
        onError: () => {
          speechFinishedRef.current = true;
        },
        onVoiceUnavailable: () => {
          speechFinishedRef.current = true;
        },
      });
    },
    [script, prefetchTopicScenes]
  );

  const startFromScene = useCallback(
    (targetIdx: number, langOverride?: SupportedLanguage) => {
      const clamped = Math.max(0, Math.min(script.scenes.length - 1, targetIdx));
      sceneIndexRef.current = clamped;
      sceneElapsedRef.current = 0;
      setSceneIndex(clamped);
      setElapsedSeconds(getPrefixDuration(clamped));
      setHasEnded(false);
      setIsPaused(false);
      setIsPlaying(true);
      isPlayingRef.current = true;
      speakScene(clamped, langOverride);
    },
    [script, getPrefixDuration, speakScene]
  );

  const stopAndReset = useCallback(() => {
    cancelSpeech();
    setIsPlaying(false);
    isPlayingRef.current = false;
    setIsPaused(false);
    setHasEnded(false);
    setSceneIndex(0);
    sceneIndexRef.current = 0;
    sceneElapsedRef.current = 0;
    speechFinishedRef.current = true;
    needsRespeakOnResumeRef.current = false;
    setElapsedSeconds(0);
  }, []);

  // Switch/autoplay video cleanly when topic or autoPlaySignal changes
  const prevSignalRef = useRef<number>(autoPlaySignal);
  useEffect(() => {
    if (autoPlaySignal > 0 && autoPlaySignal !== prevSignalRef.current) {
      prevSignalRef.current = autoPlaySignal;
      startFromScene(0, videoLangRef.current);
    } else {
      stopAndReset();
    }
  }, [topicId, autoPlaySignal, startFromScene, stopAndReset]);

  // Switch language for the active video immediately (updates subtitles + audio cleanly)
  const handleSelectVideoLanguage = (nextLang: SupportedLanguage) => {
    setTopicLanguages((prev) => ({ ...prev, [topicId]: nextLang }));
    videoLangRef.current = nextLang;
    if (isPlayingRef.current && !isMutedRef.current) {
      speakScene(sceneIndexRef.current, nextLang);
    } else if (isPaused) {
      cancelSpeech();
      speechFinishedRef.current = true;
      needsRespeakOnResumeRef.current = true;
    }
  };

  useEffect(() => {
    return () => {
      cancelSpeech();
    };
  }, []);

  // Three.js WebGL Lifecycle & 3D Scene Loop (kept stable across language switches)
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGlEnv,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFallback(true);
      return;
    }

    setWebglFallback(false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(
      isSoftwareGlEnv ? 1 : Math.min(window.devicePixelRatio || 1, 2)
    );

    const initW = Math.max(320, container.clientWidth);
    const initH = Math.max(180, container.clientHeight);
    renderer.setSize(initW, initH);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFallback(true);
    };
    const handleContextRestored = () => {
      setWebglFallback(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, initW / initH, 0.1, 60);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    const builtScene = buildThreeDSceneForTopic(topicId, scene, camera);

    if (!isSoftwareGlEnv) {
      renderer.compile(scene, camera);
    }

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(240, Math.floor(entry.contentRect.width));
        const h = Math.max(135, Math.floor(entry.contentRect.height));
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    });
    resizeObserver.observe(container);

    let disposed = false;
    let frameId = 0;
    let lastNow = performance.now();

    function afterDraw(cb: () => void) {
      try {
        const gl = renderer.getContext() as WebGL2RenderingContext;
        if (!gl || typeof gl.fenceSync !== 'function') {
          frameId = window.setTimeout(cb, 80);
          return;
        }
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) return;
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } catch {
        frameId = window.setTimeout(cb, 80);
      }
    }

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
      lastNow = now;

      globalTimeRef.current += isPlayingRef.current ? dt : dt * 0.25;

      if (isPlayingRef.current) {
        const curIdx = sceneIndexRef.current;
        const curScene = script.scenes[curIdx];
        sceneElapsedRef.current += dt;

        const progressTotal =
          getPrefixDuration(curIdx) + Math.min(curScene.durationSec, sceneElapsedRef.current);
        setElapsedSeconds(Math.floor(progressTotal));

        const visualDone = sceneElapsedRef.current >= curScene.durationSec;
        const speechTimedOut = sceneElapsedRef.current >= curScene.durationSec + 6;
        const audioDone = isMutedRef.current || speechFinishedRef.current || speechTimedOut;

        if (visualDone && audioDone) {
          if (curIdx + 1 < script.scenes.length) {
            const nextIdx = curIdx + 1;
            sceneIndexRef.current = nextIdx;
            sceneElapsedRef.current = 0;
            setSceneIndex(nextIdx);
            speakScene(nextIdx, videoLangRef.current);
          } else {
            cancelSpeech();
            isPlayingRef.current = false;
            setIsPlaying(false);
            setIsPaused(false);
            setHasEnded(true);
            setElapsedSeconds(totalDuration);
            onVideoCompleteRef.current?.(topicId);
          }
        }
      }

      const curIdx = sceneIndexRef.current;
      const curDur = script.scenes[curIdx].durationSec;
      const sceneProgress = Math.min(1, sceneElapsedRef.current / Math.max(1, curDur));

      builtScene.update(globalTimeRef.current, dt, curIdx, sceneProgress);
      renderer.render(scene, camera);

      if (isSoftwareGlEnv) {
        afterDraw(tick);
      } else {
        frameId = window.requestAnimationFrame(tick);
      }
    };

    if (isSoftwareGlEnv) {
      frameId = window.setTimeout(tick, 16);
    } else {
      frameId = window.requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);
      builtScene.dispose();
      envTex.dispose();
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh || (obj as THREE.Points).isPoints) {
          const item = obj as THREE.Mesh | THREE.Points;
          item.geometry?.dispose();
          if (Array.isArray(item.material)) {
            item.material.forEach((m) => m.dispose());
          } else {
            item.material?.dispose();
          }
        }
      });
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [topicId, script, getPrefixDuration, speakScene, totalDuration]);

  const handlePlayPause = () => {
    if (hasEnded) {
      startFromScene(0, videoLangRef.current);
      return;
    }
    if (!isPlaying && !isPaused) {
      startFromScene(sceneIndexRef.current, videoLangRef.current);
      return;
    }
    if (isPlaying) {
      setIsPlaying(false);
      isPlayingRef.current = false;
      setIsPaused(true);
      if (!isMutedRef.current) {
        pauseSpeech();
      }
    } else {
      setIsPlaying(true);
      isPlayingRef.current = true;
      setIsPaused(false);
      if (!isMutedRef.current) {
        if (needsRespeakOnResumeRef.current) {
          speakScene(sceneIndexRef.current, videoLangRef.current);
        } else {
          resumeSpeech();
        }
      }
    }
  };

  const handleToggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    isMutedRef.current = nextMuted;
    if (nextMuted) {
      cancelSpeech();
      speechFinishedRef.current = true;
    } else if (isPlayingRef.current) {
      speakScene(sceneIndexRef.current, videoLangRef.current);
    }
  };

  const activeScene = script.scenes[sceneIndex];
  const formatTime = (sec: number) => {
    const s = Math.max(0, Math.round(sec));
    const mins = Math.floor(s / 60);
    const rem = s % 60;
    return `${mins}:${rem < 10 ? '0' : ''}${rem}`;
  };

  const ui = {
    playVideo:
      videoLang === 'kn' ? '3D ವಿಡಿಯೋ ಪ್ಲೇ' : videoLang === 'hi' ? '3D वीडियो चलाएं' : 'Play 3D Video',
    replay: videoLang === 'kn' ? 'ಮತ್ತೆ ನೋಡಿ' : videoLang === 'hi' ? 'दोबारा देखें' : 'Replay',
    pause: videoLang === 'kn' ? 'ನಿಲ್ಲಿಸಿ' : videoLang === 'hi' ? 'रोकें' : 'Pause',
    play: videoLang === 'kn' ? 'ಪ್ಲೇ' : videoLang === 'hi' ? 'चलाएं' : 'Play',
    captions: videoLang === 'kn' ? 'ಸಬ್‌ಟೈಟಲ್' : videoLang === 'hi' ? 'सबटाइटल' : 'Subtitles',
    audioOn: videoLang === 'kn' ? 'ಧ್ವನಿ ಆನ್' : videoLang === 'hi' ? 'आवाज़ चालू' : 'Voice On',
    muted: videoLang === 'kn' ? 'ಮ್ಯೂಟ್' : videoLang === 'hi' ? 'म्यूट' : 'Muted',
  };

  return (
    <div className="rounded-2xl overflow-hidden bg-[#040B22] border border-cyan-400/35 shadow-[0_14px_40px_rgba(2,8,28,0.8)]">
      {/* 16:9 Three.js 3D Animated Viewport */}
      <div className="relative aspect-video w-full bg-[#03081A] select-none">
        {webglFallback ? (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#061336] to-[#03081A]">
            <p className="text-sm font-bold text-cyan-200">{activeScene.label[videoLang]}</p>
            <p className="text-xs text-slate-300 mt-2 max-w-md">{activeScene.subtitle[videoLang]}</p>
          </div>
        ) : (
          <div
            ref={mountRef}
            onClick={handlePlayPause}
            className="w-full h-full cursor-pointer"
          />
        )}

        {/* Top-Left Scene Label Overlay */}
        <div className="pointer-events-none absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-[#040A1E]/85 border border-cyan-400/30 text-[11px] font-bold text-cyan-200">
          0{sceneIndex + 1} · {activeScene.label[videoLang]}
        </div>

        {/* Center Play Overlay when idle/ended */}
        {!isPlaying && (
          <button
            type="button"
            onClick={handlePlayPause}
            aria-label={hasEnded ? ui.replay : ui.playVideo}
            className="absolute inset-0 flex flex-col items-center justify-center gap-2.5 bg-[#03081A]/40 hover:bg-[#03081A]/20 transition-colors cursor-pointer group"
          >
            <span className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-gradient-to-br from-blue-500 to-cyan-400 text-slate-950 flex items-center justify-center shadow-[0_8px_30px_rgba(34,211,238,0.45)] transition-transform duration-200 group-hover:scale-105">
              {hasEnded ? (
                <RotateCcw className="w-7 h-7" />
              ) : (
                <Play className="w-7 h-7 fill-slate-950 ml-0.5" />
              )}
            </span>
            <span className="px-3.5 py-1 rounded-lg bg-[#040A1E]/90 border border-cyan-400/35 text-xs font-bold text-white">
              {hasEnded ? ui.replay : ui.playVideo} ({script.totalDurationLabel})
            </span>
          </button>
        )}

        {/* Subtitles Contrast Scrim */}
        {showCaptions && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 pt-10 pb-3 px-4 bg-gradient-to-t from-[#030716]/95 via-[#030716]/80 to-transparent flex justify-center">
            <p className="max-w-xl text-center text-xs sm:text-sm font-semibold text-white leading-snug drop-shadow">
              {activeScene.subtitle[videoLang]}
            </p>
          </div>
        )}
      </div>

      {/* Scene Chapters, Language Selection & Playback Bar */}
      <div className="p-3 sm:p-3.5 bg-[#06102D] border-t border-cyan-400/20 space-y-2.5">
        <div className="grid grid-cols-4 gap-1.5">
          {script.scenes.map((sc, idx) => {
            const isCurrent = idx === sceneIndex;
            const isDone = idx < sceneIndex || hasEnded;
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => startFromScene(idx, videoLangRef.current)}
                className={`text-left px-2 py-1.5 rounded-lg border transition-all cursor-pointer ${
                  isCurrent
                    ? 'bg-cyan-500/20 border-cyan-300/75 text-white'
                    : isDone
                    ? 'bg-[#0B1B48] border-blue-400/35 text-cyan-200'
                    : 'bg-[#040B22] border-white/10 text-slate-400 hover:text-white'
                }`}
              >
                <div className="text-[11px] font-bold truncate">
                  0{idx + 1}. {sc.label[videoLang]}
                </div>
                <div
                  className={`mt-1 h-1 rounded-full ${
                    isCurrent
                      ? 'bg-gradient-to-r from-blue-400 to-cyan-300'
                      : isDone
                      ? 'bg-cyan-400/60'
                      : 'bg-slate-700'
                  }`}
                />
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handlePlayPause}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-blue-500 to-cyan-400 hover:from-blue-400 hover:to-cyan-300 text-slate-950 text-xs font-extrabold whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-slate-950" />}
              <span>{isPlaying ? ui.pause : ui.play}</span>
            </button>

            <button
              type="button"
              onClick={() => startFromScene(Math.max(0, sceneIndex - 1), videoLangRef.current)}
              aria-label="Previous Scene"
              className="p-1.5 rounded-lg bg-[#0A183D] hover:bg-[#112456] text-slate-200 border border-cyan-400/20 cursor-pointer"
            >
              <SkipBack className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() =>
                startFromScene(Math.min(script.scenes.length - 1, sceneIndex + 1), videoLangRef.current)
              }
              aria-label="Next Scene"
              className="p-1.5 rounded-lg bg-[#0A183D] hover:bg-[#112456] text-slate-200 border border-cyan-400/20 cursor-pointer"
            >
              <SkipForward className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() => startFromScene(0, videoLangRef.current)}
              aria-label={ui.replay}
              className="p-1.5 rounded-lg bg-[#0A183D] hover:bg-[#112456] text-slate-200 border border-cyan-400/20 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>

            <span className="ml-1 text-xs font-mono tabular-nums text-slate-300">
              {formatTime(elapsedSeconds)} / {script.totalDurationLabel}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {/* Per-Video 3-Language Selector for Narration & Subtitles */}
            <div
              role="group"
              aria-label="Video Language"
              className="inline-flex items-center gap-0.5 rounded-lg bg-[#040B22] border border-cyan-400/25 p-0.5"
            >
              <Globe className="w-3.5 h-3.5 text-cyan-300/80 ml-1.5 mr-0.5 shrink-0" aria-hidden="true" />
              {VIDEO_LANGUAGES.map((langItem) => {
                const active = videoLang === langItem.code;
                return (
                  <button
                    key={langItem.code}
                    type="button"
                    onClick={() => handleSelectVideoLanguage(langItem.code)}
                    aria-pressed={active}
                    className={`px-2 py-1 rounded-md text-[11px] font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      active
                        ? 'bg-cyan-500/25 text-cyan-200 border border-cyan-400/45'
                        : 'text-slate-400 hover:text-white border border-transparent'
                    }`}
                  >
                    {langItem.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleToggleMute}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold border whitespace-nowrap shrink-0 cursor-pointer ${
                isMuted
                  ? 'bg-rose-500/20 border-rose-400/45 text-rose-200'
                  : 'bg-[#0A183D] hover:bg-[#112456] border-cyan-400/25 text-cyan-200'
              }`}
            >
              {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
              <span>{isMuted ? ui.muted : ui.audioOn}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowCaptions((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold border whitespace-nowrap shrink-0 cursor-pointer ${
                showCaptions
                  ? 'bg-blue-500/25 border-cyan-400/45 text-cyan-200'
                  : 'bg-[#0A183D] hover:bg-[#112456] border-white/15 text-slate-400'
              }`}
            >
              <Subtitles className="w-3.5 h-3.5" />
              <span>{ui.captions}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

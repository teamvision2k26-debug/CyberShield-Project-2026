import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  SkipBack,
  SkipForward,
  Subtitles,
  AlertTriangle,
} from 'lucide-react';
import type { SupportedLanguage } from '../../types';
import {
  AWARENESS_VIDEOS,
  type AwarenessVideoTopic,
} from '../../data/awarenessVideos';
import {
  speakMultilingualText,
  pauseSpeech,
  resumeSpeech,
  cancelSpeech,
} from '../../utils/speechService';
import { getVideoTheme } from './videoThemes';
import {
  CANVAS_W,
  CANVAS_H,
  renderTopicVideoFrame,
} from './videoCanvasRenderer';

interface AwarenessVideoPlayerProps {
  guideId: string;
  topic?: AwarenessVideoTopic;
  language: SupportedLanguage;
  autoPlaySignal?: number;
  onVideoComplete?: (guideId: string) => void;
}

export const AwarenessVideoPlayer: React.FC<AwarenessVideoPlayerProps> = ({
  guideId,
  topic: topicProp,
  language,
  autoPlaySignal,
  onVideoComplete,
}) => {
  const topic = topicProp ?? AWARENESS_VIDEOS[guideId];
  const theme = getVideoTheme(topic?.guideId || guideId);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const backdropImgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    if (!theme.imageSrc) {
      backdropImgRef.current = null;
      return;
    }
    const img = new Image();
    img.referrerPolicy = 'no-referrer';
    img.src = theme.imageSrc;
    backdropImgRef.current = img;
  }, [theme.imageSrc]);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [hasEnded, setHasEnded] = useState(false);
  const [sceneIndex, setSceneIndex] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [showCaptions, setShowCaptions] = useState(true);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);

  const isPlayingRef = useRef(false);
  const isMutedRef = useRef(false);
  const sceneIndexRef = useRef(0);
  const sceneElapsedRef = useRef(0);
  const speechFinishedRef = useRef(false);
  const globalTimeRef = useRef(0);
  const lastFrameTimeRef = useRef<number | null>(null);

  isPlayingRef.current = isPlaying;
  isMutedRef.current = isMuted;
  sceneIndexRef.current = sceneIndex;

  const totalDuration = topic
    ? topic.scenes.reduce((acc, s) => acc + s.durationSec, 0)
    : 28;

  const getPrefixDuration = useCallback(
    (idx: number) => {
      if (!topic) return 0;
      let sum = 0;
      for (let i = 0; i < idx; i++) {
        sum += topic.scenes[i].durationSec;
      }
      return sum;
    },
    [topic]
  );

  const speakScene = useCallback(
    (idx: number) => {
      if (!topic) return;
      if (isMutedRef.current) {
        speechFinishedRef.current = true;
        return;
      }
      const line = topic.scenes[idx].narration[language];
      speechFinishedRef.current = false;
      setVoiceNotice(null);

      void speakMultilingualText({
        text: line,
        language,
        onEnd: () => {
          speechFinishedRef.current = true;
        },
        onError: (msg) => {
          speechFinishedRef.current = true;
          if (msg) setVoiceNotice(msg);
        },
        onVoiceUnavailable: (msg) => {
          speechFinishedRef.current = true;
          setVoiceNotice(msg);
        },
      });
    },
    [topic, language]
  );

  const stopAndReset = useCallback(() => {
    cancelSpeech();
    setIsPlaying(false);
    setIsPaused(false);
    setHasEnded(false);
    setSceneIndex(0);
    sceneIndexRef.current = 0;
    sceneElapsedRef.current = 0;
    speechFinishedRef.current = true;
    setElapsedSeconds(0);
    setVoiceNotice(null);
  }, []);

  // Reset when topic or language changes
  useEffect(() => {
    stopAndReset();
  }, [guideId, language, stopAndReset]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      cancelSpeech();
    };
  }, []);

  const startFromScene = useCallback(
    (targetIdx: number) => {
      if (!topic) return;
      const clamped = Math.max(0, Math.min(topic.scenes.length - 1, targetIdx));
      sceneIndexRef.current = clamped;
      sceneElapsedRef.current = 0;
      setSceneIndex(clamped);
      setElapsedSeconds(getPrefixDuration(clamped));
      setHasEnded(false);
      setIsPaused(false);
      setIsPlaying(true);
      isPlayingRef.current = true;
      speakScene(clamped);
    },
    [topic, getPrefixDuration, speakScene]
  );

  // Trigger autoplay when parent requests watching this topic video
  const prevSignalRef = useRef<number | undefined>(autoPlaySignal);
  useEffect(() => {
    if (
      autoPlaySignal !== undefined &&
      autoPlaySignal > 0 &&
      autoPlaySignal !== prevSignalRef.current
    ) {
      prevSignalRef.current = autoPlaySignal;
      startFromScene(0);
    }
  }, [autoPlaySignal, startFromScene]);

  const handlePlayPause = () => {
    if (!topic) return;
    if (hasEnded) {
      startFromScene(0);
      return;
    }
    if (!isPlaying && !isPaused) {
      startFromScene(sceneIndexRef.current);
      return;
    }
    if (isPlaying) {
      setIsPlaying(false);
      setIsPaused(true);
      if (!isMutedRef.current) {
        pauseSpeech();
      }
    } else {
      setIsPlaying(true);
      setIsPaused(false);
      if (!isMutedRef.current) {
        resumeSpeech();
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
      speakScene(sceneIndexRef.current);
    }
  };

  // Main 60fps canvas animation & scene advancement loop
  useEffect(() => {
    if (!topic) return;
    let rafId = 0;

    const tick = (now: number) => {
      if (lastFrameTimeRef.current === null) {
        lastFrameTimeRef.current = now;
      }
      const dt = Math.min(0.05, (now - lastFrameTimeRef.current) / 1000);
      lastFrameTimeRef.current = now;

      globalTimeRef.current += isPlayingRef.current ? dt : dt * 0.25;

      if (isPlayingRef.current) {
        const curIdx = sceneIndexRef.current;
        const curScene = topic.scenes[curIdx];
        sceneElapsedRef.current += dt;

        const progressTotal =
          getPrefixDuration(curIdx) + Math.min(curScene.durationSec, sceneElapsedRef.current);
        setElapsedSeconds(Math.floor(progressTotal));

        const visualDone = sceneElapsedRef.current >= curScene.durationSec;
        const audioDone = isMutedRef.current || speechFinishedRef.current;

        if (visualDone && audioDone) {
          if (curIdx + 1 < topic.scenes.length) {
            const nextIdx = curIdx + 1;
            sceneIndexRef.current = nextIdx;
            sceneElapsedRef.current = 0;
            setSceneIndex(nextIdx);
            speakScene(nextIdx);
          } else {
            cancelSpeech();
            isPlayingRef.current = false;
            setIsPlaying(false);
            setIsPaused(false);
            setHasEnded(true);
            setElapsedSeconds(totalDuration);
            onVideoComplete?.(topic.guideId);
          }
        }
      }

      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const curIdx = sceneIndexRef.current;
          const curDur = topic.scenes[curIdx].durationSec;
          const frac = Math.min(1, sceneElapsedRef.current / Math.max(1, curDur));
          renderTopicVideoFrame(
            ctx,
            topic,
            theme,
            curIdx,
            frac,
            globalTimeRef.current,
            language,
            backdropImgRef.current
          );
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      lastFrameTimeRef.current = null;
    };
  }, [topic, theme, language, getPrefixDuration, speakScene, totalDuration, onVideoComplete]);

  if (!topic) return null;

  const activeScene = topic.scenes[sceneIndex];

  const formatTime = (sec: number) => {
    const s = Math.max(0, Math.round(sec));
    const mins = Math.floor(s / 60);
    const rem = s % 60;
    return `${mins}:${rem < 10 ? '0' : ''}${rem}`;
  };

  const ui = {
    watchVideo:
      language === 'kn'
        ? 'ವಿಡಿಯೋ ಪ್ಲೇ ಮಾಡಿ'
        : language === 'hi'
        ? 'वीडियो चलाएं'
        : 'Play Video',
    replayVideo:
      language === 'kn'
        ? 'ಮತ್ತೆ ನೋಡಿ'
        : language === 'hi'
        ? 'फिर से देखें'
        : 'Replay',
    sceneWord: language === 'kn' ? 'ಭಾಗ' : language === 'hi' ? 'भाग' : 'Scene',
    captionsLabel:
      language === 'kn' ? 'ಸಬ್‌ಟೈಟಲ್' : language === 'hi' ? 'कैप्शन' : 'Captions',
    muteLabel:
      language === 'kn'
        ? isMuted
          ? 'ಧ್ವನಿ ಆನ್'
          : 'ಮ್ಯೂಟ್'
        : language === 'hi'
        ? isMuted
          ? 'आवाज़ चालू'
          : 'म्यूट'
        : isMuted
        ? 'Unmute'
        : 'Mute',
  };

  return (
    <div className="rounded-2xl overflow-hidden bg-[#040B24] border border-cyan-400/25 shadow-[0_12px_36px_rgba(2,6,23,0.75)]">
      {/* 16:9 Animated Video Viewport */}
      <div className="relative aspect-video w-full bg-[#060F2E] select-none">
        <canvas
          ref={canvasRef}
          width={CANVAS_W}
          height={CANVAS_H}
          onClick={handlePlayPause}
          className="w-full h-full block cursor-pointer"
        />

        {/* Center Play Overlay when idle or ended */}
        {!isPlaying && (
          <button
            type="button"
            onClick={handlePlayPause}
            aria-label={hasEnded ? ui.replayVideo : ui.watchVideo}
            className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#03081C]/35 hover:bg-[#03081C]/20 transition-colors cursor-pointer group"
          >
            <span
              className="w-16 h-16 sm:w-20 sm:h-20 rounded-full text-white flex items-center justify-center shadow-2xl transition-transform group-hover:scale-105 border-2 border-cyan-200/40"
              style={{ backgroundColor: theme.primary }}
            >
              {hasEnded ? (
                <RotateCcw className="w-8 h-8 sm:w-9 sm:h-9" />
              ) : (
                <Play className="w-8 h-8 sm:w-9 sm:h-9 fill-white ml-1" />
              )}
            </span>
            <span className="px-4 py-1.5 rounded-full bg-[#050E2A]/90 text-white text-xs sm:text-sm font-bold border border-cyan-400/35 shadow-md">
              {hasEnded ? ui.replayVideo : ui.watchVideo} ({topic.totalDurationLabel})
            </span>
          </button>
        )}

        {/* Subtitles / Captions Scrim Overlay (Contrast >= 4.5:1) */}
        {showCaptions && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 pt-10 pb-3 px-4 bg-gradient-to-t from-[#03081C]/95 via-[#03081C]/75 to-transparent flex justify-center">
            <p className="max-w-2xl text-center text-xs sm:text-sm md:text-base font-bold text-white leading-snug drop-shadow">
              {activeScene.subtitle[language]}
            </p>
          </div>
        )}
      </div>

      {/* Video Transport & Chapter Controls Bar */}
      <div className="p-3 sm:p-4 bg-[#050E2B] border-t border-cyan-400/20 space-y-3 text-white">
        {/* 4 Clickable Scene Chapters Scrubber */}
        <div className="grid grid-cols-4 gap-1.5">
          {topic.scenes.map((sc, idx) => {
            const isCurrent = idx === sceneIndex;
            const isCompleted = idx < sceneIndex || hasEnded;
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => startFromScene(idx)}
                className={`group text-left p-2 rounded-xl border transition-all cursor-pointer ${
                  isCurrent
                    ? 'bg-gradient-to-r from-cyan-500/20 to-purple-500/20 border-cyan-400/70 text-white shadow-[0_0_16px_rgba(34,211,238,0.18)]'
                    : isCompleted
                    ? 'bg-[#0A163D]/90 border-purple-400/30 text-cyan-200 hover:border-cyan-400/50'
                    : 'bg-[#07102E]/70 border-white/10 text-slate-400 hover:text-white hover:border-cyan-400/35'
                }`}
              >
                <div className="flex items-center justify-between gap-1 text-[11px] font-bold">
                  <span className="truncate">
                    {idx + 1}. {sc.badgeEmoji}
                  </span>
                  <span className="text-[10px] font-mono opacity-80">{sc.durationSec}s</span>
                </div>
                <div
                  className={`mt-1.5 h-1 rounded-full transition-all ${
                    isCurrent
                      ? 'bg-gradient-to-r from-cyan-400 to-purple-400'
                      : isCompleted
                      ? 'bg-cyan-500/70'
                      : 'bg-slate-700'
                  }`}
                />
              </button>
            );
          })}
        </div>

        {/* Transport Buttons Row */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={handlePlayPause}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-400 hover:to-purple-400 text-slate-950 text-xs font-extrabold transition-all whitespace-nowrap shrink-0 cursor-pointer shadow-md"
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-slate-950" />}
              <span>
                {isPlaying
                  ? language === 'kn'
                    ? 'ನಿಲ್ಲಿಸಿ'
                    : language === 'hi'
                    ? 'रोकें'
                    : 'Pause'
                  : language === 'kn'
                  ? 'ಪ್ಲೇ'
                  : language === 'hi'
                  ? 'चलाएं'
                  : 'Play'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => startFromScene(Math.max(0, sceneIndex - 1))}
              className="p-2 rounded-xl bg-[#0B1740] hover:bg-[#112158] text-slate-200 border border-cyan-400/20 cursor-pointer"
              title="Previous Scene"
              aria-label="Previous Scene"
            >
              <SkipBack className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => startFromScene(Math.min(topic.scenes.length - 1, sceneIndex + 1))}
              className="p-2 rounded-xl bg-[#0B1740] hover:bg-[#112158] text-slate-200 border border-cyan-400/20 cursor-pointer"
              title="Next Scene"
              aria-label="Next Scene"
            >
              <SkipForward className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => startFromScene(0)}
              className="p-2 rounded-xl bg-[#0B1740] hover:bg-[#112158] text-slate-200 border border-cyan-400/20 cursor-pointer"
              title={ui.replayVideo}
              aria-label={ui.replayVideo}
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            <span className="ml-1 text-xs font-mono tabular-nums text-slate-300">
              {formatTime(elapsedSeconds)} / {topic.totalDurationLabel}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleToggleMute}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isMuted
                  ? 'bg-rose-500/20 border-rose-500/50 text-rose-200'
                  : 'bg-[#0B1740] hover:bg-[#112158] border-cyan-400/25 text-cyan-200'
              }`}
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              <span>{ui.muteLabel}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowCaptions((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                showCaptions
                  ? 'bg-purple-500/20 border-purple-400/60 text-purple-200'
                  : 'bg-[#0B1740] hover:bg-[#112158] border-white/15 text-slate-400'
              }`}
            >
              <Subtitles className="w-4 h-4" />
              <span>{ui.captionsLabel}</span>
            </button>
          </div>
        </div>

        {/* Voice status alert if TTS unavailable or blocked */}
        {voiceNotice && (
          <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-amber-950/70 border border-amber-500/40 text-amber-200 text-xs">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
              <span>{voiceNotice}</span>
            </div>
            <button
              type="button"
              onClick={() => speakScene(sceneIndex)}
              className="px-2.5 py-1 rounded-lg bg-amber-500 text-slate-950 font-bold text-[11px] whitespace-nowrap shrink-0 cursor-pointer"
            >
              {ui.replayVideo}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

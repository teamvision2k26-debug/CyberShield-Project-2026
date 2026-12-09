// Procedural Web Audio API sound effects + looping futuristic synth background music
// Zero external asset dependencies; safe across desktop & mobile browsers.

export type MusicTheme = 'city' | 'arena' | 'vault' | 'detective' | 'space';

class Cyber3DAudioEngine {
  private ctx: AudioContext | null = null;
  private musicTimer: number | null = null;
  private musicStep = 0;
  private activeTheme: MusicTheme | null = null;
  public muted = false;
  public musicEnabled = true;

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.09,
    endFreq?: number,
    delay = 0
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(25, freq), now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(25, endFreq), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    if (muted) {
      this.stopMusic();
    } else if (this.musicEnabled && this.activeTheme) {
      this.startMusic(this.activeTheme);
    }
  }

  setMusicEnabled(enabled: boolean) {
    this.musicEnabled = enabled;
    if (!enabled) {
      this.stopMusic();
    } else if (!this.muted && this.activeTheme) {
      this.startMusic(this.activeTheme);
    }
  }

  startMusic(theme: MusicTheme) {
    this.activeTheme = theme;
    if (this.muted || !this.musicEnabled || typeof window === 'undefined') return;
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }

    const patterns: Record<MusicTheme, { bpmMs: number; notes: number[]; bass: number[]; wave: OscillatorType }> = {
      city: {
        bpmMs: 210,
        notes: [261.63, 329.63, 392.0, 523.25, 392.0, 329.63, 293.66, 392.0],
        bass: [65.41, 65.41, 73.42, 82.41],
        wave: 'triangle',
      },
      arena: {
        bpmMs: 175,
        notes: [220.0, 261.63, 329.63, 440.0, 392.0, 329.63, 293.66, 246.94],
        bass: [55.0, 55.0, 65.41, 73.42],
        wave: 'sawtooth',
      },
      vault: {
        bpmMs: 195,
        notes: [293.66, 349.23, 440.0, 523.25, 440.0, 392.0, 349.23, 329.63],
        bass: [73.42, 73.42, 87.31, 65.41],
        wave: 'triangle',
      },
      detective: {
        bpmMs: 250,
        notes: [220.0, 261.63, 311.13, 392.0, 311.13, 261.63, 246.94, 196.0],
        bass: [55.0, 61.74, 65.41, 55.0],
        wave: 'sine',
      },
      space: {
        bpmMs: 190,
        notes: [246.94, 329.63, 493.88, 659.25, 493.88, 392.0, 329.63, 293.66],
        bass: [61.74, 61.74, 73.42, 82.41],
        wave: 'sine',
      },
    };

    const p = patterns[theme];
    this.musicStep = 0;

    this.musicTimer = window.setInterval(() => {
      if (this.muted || !this.musicEnabled) return;
      const ctx = this.ensureContext();
      if (!ctx || ctx.state !== 'running') return;

      const leadFreq = p.notes[this.musicStep % p.notes.length];
      this.playTone(leadFreq, 0.16, p.wave, 0.022);

      if (this.musicStep % 2 === 0) {
        const bassFreq = p.bass[Math.floor(this.musicStep / 2) % p.bass.length];
        this.playTone(bassFreq, 0.34, 'triangle', 0.032);
      }

      this.musicStep = (this.musicStep + 1) % 64;
    }, p.bpmMs);
  }

  stopMusic() {
    if (this.musicTimer !== null && typeof window !== 'undefined') {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  click() {
    this.playTone(620, 0.045, 'sine', 0.06, 440);
  }

  jump() {
    this.playTone(280, 0.15, 'triangle', 0.085, 680);
  }

  dash() {
    this.playTone(340, 0.16, 'sawtooth', 0.05, 860);
  }

  laser() {
    this.playTone(840, 0.09, 'sawtooth', 0.055, 240);
  }

  slash() {
    this.playTone(960, 0.08, 'sawtooth', 0.065, 310);
    this.playTone(1380, 0.06, 'triangle', 0.05, 640, 0.02);
  }

  shieldBlock() {
    this.playTone(460, 0.12, 'triangle', 0.085, 920);
  }

  collectCoin() {
    this.playTone(987.77, 0.08, 'sine', 0.09);
    this.playTone(1318.51, 0.14, 'sine', 0.09, undefined, 0.065);
  }

  collectKey() {
    this.playTone(659.25, 0.08, 'triangle', 0.09);
    this.playTone(880, 0.1, 'triangle', 0.09, undefined, 0.07);
    this.playTone(1174.66, 0.18, 'sine', 0.1, undefined, 0.14);
  }

  repair() {
    this.playTone(440, 0.1, 'sine', 0.08, 660);
    this.playTone(660, 0.14, 'triangle', 0.09, 990, 0.08);
  }

  checkpoint() {
    this.playTone(523.25, 0.1, 'sine', 0.09);
    this.playTone(659.25, 0.1, 'sine', 0.09, undefined, 0.08);
    this.playTone(1046.5, 0.22, 'triangle', 0.1, undefined, 0.16);
  }

  scanPing() {
    this.playTone(920, 0.1, 'sine', 0.075, 1480);
    this.playTone(1480, 0.12, 'sine', 0.055, 920, 0.09);
  }

  hit() {
    this.playTone(190, 0.14, 'square', 0.08, 70);
  }

  explosion() {
    this.playTone(150, 0.24, 'sawtooth', 0.095, 42);
    this.playTone(95, 0.26, 'square', 0.07, 36, 0.02);
  }

  bossRoar() {
    this.playTone(130, 0.35, 'sawtooth', 0.09, 55);
    this.playTone(180, 0.3, 'square', 0.06, 75, 0.05);
  }

  victory() {
    this.playTone(523.25, 0.1, 'triangle', 0.1);
    this.playTone(659.25, 0.1, 'triangle', 0.1, undefined, 0.09);
    this.playTone(783.99, 0.1, 'triangle', 0.1, undefined, 0.18);
    this.playTone(1046.5, 0.32, 'triangle', 0.12, undefined, 0.27);
  }

  gameOver() {
    this.playTone(349.23, 0.14, 'sawtooth', 0.085, 293.66);
    this.playTone(293.66, 0.16, 'sawtooth', 0.085, 220, 0.14);
    this.playTone(196, 0.3, 'square', 0.08, 110, 0.28);
  }
}

export const cyber3dAudio = new Cyber3DAudioEngine();

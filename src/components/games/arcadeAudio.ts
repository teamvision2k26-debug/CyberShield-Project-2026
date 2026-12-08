// Synthesized Web Audio API arcade sound effects (zero external assets, mobile-safe)

class ArcadeSoundEngine {
  private ctx: AudioContext | null = null;
  public muted = false;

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
    volume = 0.12,
    endFreq?: number,
    delay = 0
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  laser() {
    this.playTone(760, 0.09, 'sawtooth', 0.06, 220);
  }

  coin() {
    this.playTone(987.77, 0.08, 'sine', 0.1);
    this.playTone(1318.51, 0.16, 'sine', 0.1, undefined, 0.07);
  }

  hit() {
    this.playTone(210, 0.12, 'square', 0.09, 75);
  }

  shield() {
    this.playTone(440, 0.1, 'triangle', 0.09, 880);
  }

  error() {
    this.playTone(200, 0.16, 'sawtooth', 0.08, 110);
  }

  levelUp() {
    this.playTone(523.25, 0.1, 'triangle', 0.11, undefined, 0);
    this.playTone(659.25, 0.1, 'triangle', 0.11, undefined, 0.09);
    this.playTone(783.99, 0.1, 'triangle', 0.11, undefined, 0.18);
    this.playTone(1046.5, 0.25, 'triangle', 0.13, undefined, 0.27);
  }

  click() {
    this.playTone(600, 0.04, 'sine', 0.05, 400);
  }

  jump() {
    this.playTone(300, 0.14, 'triangle', 0.09, 720);
  }

  slide() {
    this.playTone(380, 0.11, 'sine', 0.08, 140);
  }

  boost() {
    this.playTone(260, 0.22, 'sawtooth', 0.07, 680);
    this.playTone(520, 0.24, 'triangle', 0.08, 980, 0.03);
  }

  turretPlace() {
    this.playTone(420, 0.07, 'square', 0.07, 620);
    this.playTone(840, 0.12, 'sine', 0.09, 1080, 0.06);
  }

  explosion() {
    this.playTone(150, 0.22, 'sawtooth', 0.11, 42);
    this.playTone(95, 0.26, 'square', 0.08, 35, 0.02);
  }

  scanPing() {
    this.playTone(880, 0.08, 'sine', 0.08, 1240);
    this.playTone(1240, 0.12, 'sine', 0.07, 1560, 0.08);
  }

  missionComplete() {
    this.playTone(587.33, 0.1, 'triangle', 0.11, undefined, 0);
    this.playTone(739.99, 0.1, 'triangle', 0.11, undefined, 0.1);
    this.playTone(880.0, 0.12, 'triangle', 0.12, undefined, 0.2);
    this.playTone(1174.66, 0.3, 'triangle', 0.14, undefined, 0.32);
  }

  slash() {
    this.playTone(940, 0.08, 'sawtooth', 0.07, 320);
    this.playTone(1420, 0.06, 'triangle', 0.06, 620, 0.02);
  }

  freeze() {
    this.playTone(1240, 0.18, 'sine', 0.08, 620);
    this.playTone(1680, 0.22, 'triangle', 0.07, 940, 0.04);
  }

  crack() {
    this.playTone(320, 0.07, 'square', 0.09, 140);
    this.playTone(680, 0.05, 'triangle', 0.06, 290, 0.03);
  }
}

export const arcadeSfx = new ArcadeSoundEngine();


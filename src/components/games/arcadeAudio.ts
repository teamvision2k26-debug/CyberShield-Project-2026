// Synthesized Web Audio API retro arcade sound effects (zero external assets, mobile-safe)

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
    this.playTone(760, 0.09, 'sawtooth', 0.07, 220);
  }

  coin() {
    this.playTone(987.77, 0.08, 'sine', 0.11);
    this.playTone(1318.51, 0.16, 'sine', 0.11, undefined, 0.07);
  }

  hit() {
    this.playTone(210, 0.12, 'square', 0.09, 75);
  }

  shield() {
    this.playTone(440, 0.1, 'triangle', 0.1, 880);
  }

  error() {
    this.playTone(200, 0.16, 'sawtooth', 0.09, 110);
  }

  levelUp() {
    this.playTone(523.25, 0.1, 'triangle', 0.12, undefined, 0);
    this.playTone(659.25, 0.1, 'triangle', 0.12, undefined, 0.09);
    this.playTone(783.99, 0.1, 'triangle', 0.12, undefined, 0.18);
    this.playTone(1046.5, 0.25, 'triangle', 0.14, undefined, 0.27);
  }

  click() {
    this.playTone(600, 0.04, 'sine', 0.06, 400);
  }
}

export const arcadeSfx = new ArcadeSoundEngine();

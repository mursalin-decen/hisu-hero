/**
 * Funny sound effects, synthesised with WebAudio — no audio files.
 * The context is created/resumed on the first user tap (iOS rule).
 */

class SoundFX {
  private ctx: AudioContext | null = null;
  muted = false;

  /** Call from any pointer handler so iOS unlocks audio. */
  unlock(): void {
    if (!this.ctx) {
      const AC = window.AudioContext || (window as any).webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === "suspended") void this.ctx.resume();
  }

  private tone(freq: number, dur: number, type: OscillatorType, vol: number, slideTo?: number, delay = 0): void {
    if (this.muted || !this.ctx) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  private noise(dur: number, vol: number, filterFreq: number, delay = 0): void {
    if (this.muted || !this.ctx) return;
    const t0 = this.ctx.currentTime + delay;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = filterFreq;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    src.connect(filter).connect(gain).connect(this.ctx.destination);
    src.start(t0);
  }

  click(): void {
    this.tone(660, 0.07, "triangle", 0.12, 880);
  }

  /** Rising whistle while the stream flies. */
  streamStart(): void {
    this.noise(0.9, 0.05, 2600);
    this.tone(500, 0.55, "sine", 0.05, 980);
  }

  splash(): void {
    this.noise(0.35, 0.16, 1200);
    this.tone(220, 0.25, "sine", 0.08, 90);
  }

  /** Happy plip when droplets land in the bowl. */
  plip(): void {
    this.tone(700 + Math.random() * 300, 0.09, "sine", 0.07, 1200);
  }

  miss(): void {
    this.tone(320, 0.35, "sawtooth", 0.05, 140);
  }

  /** Desperate squeak when pressure maxes out. */
  squeak(): void {
    this.tone(900, 0.16, "square", 0.05, 1400);
    this.tone(1100, 0.16, "square", 0.05, 1500, 0.18);
    this.tone(900, 0.22, "square", 0.05, 600, 0.36);
  }

  catMeow(): void {
    this.tone(620, 0.28, "sawtooth", 0.045, 980);
    this.tone(980, 0.2, "sawtooth", 0.04, 520, 0.24);
  }

  /** Door knock from the queue outside. */
  knock(): void {
    this.tone(150, 0.09, "sine", 0.22, 80);
    this.tone(150, 0.09, "sine", 0.22, 80, 0.16);
    this.tone(170, 0.11, "sine", 0.24, 85, 0.34);
  }

  fanWhoosh(): void {
    this.noise(0.6, 0.04, 700);
  }

  success(perfect: boolean): void {
    const notes = perfect ? [523, 659, 784, 1047, 1319] : [523, 659, 784, 1047];
    notes.forEach((n, i) => this.tone(n, 0.28, "triangle", 0.14, undefined, i * 0.11));
    this.noise(0.5, 0.05, 4000, 0.1);
  }

  star(i: number): void {
    this.tone(880 + i * 220, 0.22, "sine", 0.13, 1320 + i * 220);
  }
}

export const sfx = new SoundFX();

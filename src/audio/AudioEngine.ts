import { morseTimeline } from '../engine/morse';

type Ctor = typeof AudioContext;

function getContextCtor(): Ctor | undefined {
  if (typeof window === 'undefined') return undefined;
  return window.AudioContext ?? (window as unknown as { webkitAudioContext?: Ctor }).webkitAudioContext;
}

export interface NoiseLevels {
  /** 0..1 amount of static in the mix. */
  noise: number;
  /** When true, a steady carrier hum plays (silent station). */
  carrier?: boolean;
}

/**
 * Wraps the Web Audio graph for the radio: looping filtered static, a tuning whistle,
 * a Morse beeper and an analyser for the waveform display. Speech uses the browser's
 * built-in speechSynthesis, which needs no API key.
 *
 * Every method is safe to call when audio is unavailable (tests, old browsers).
 */
export class AudioEngine {
  private ctx?: AudioContext;
  private master?: GainNode;
  private noiseGain?: GainNode;
  private noiseFilter?: BiquadFilterNode;
  private carrierGain?: GainNode;
  private beepGain?: GainNode;
  private analyser?: AnalyserNode;
  private sources: AudioScheduledSourceNode[] = [];
  private volume = 0.6;
  private morseTimers: number[] = [];
  private lastChirp = 0;
  private speechTokens = 0;
  private assetEl?: HTMLAudioElement;

  get available(): boolean {
    return getContextCtor() !== undefined;
  }

  get speechAvailable(): boolean {
    return typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
  }

  getAnalyser(): AnalyserNode | undefined {
    return this.analyser;
  }

  /** Must be called from a user gesture. */
  async start(): Promise<boolean> {
    const Ctx = getContextCtor();
    if (!Ctx) return false;
    try {
      if (!this.ctx) this.build(new Ctx());
      await this.ctx?.resume();
      return true;
    } catch {
      return false;
    }
  }

  private build(ctx: AudioContext): void {
    this.ctx = ctx;
    const master = ctx.createGain();
    master.gain.value = this.volume;
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 1024;
    master.connect(analyser);
    analyser.connect(ctx.destination);
    this.master = master;
    this.analyser = analyser;

    // Static: looping noise buffer through a wobbling band-pass.
    const length = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.97 * b0 + 0.03 * white; // low-passed component gives body to the hiss
      data[i] = white * 0.6 + b0 * 4;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 2200;
    filter.Q.value = 0.6;
    const noiseGain = ctx.createGain();
    noiseGain.gain.value = 0;
    noise.connect(filter).connect(noiseGain).connect(master);
    noise.start();

    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.35;
    const lfoDepth = ctx.createGain();
    lfoDepth.gain.value = 900;
    lfo.connect(lfoDepth).connect(filter.frequency);
    lfo.start();

    // Carrier hum for silent stations.
    const carrier = ctx.createOscillator();
    carrier.type = 'sine';
    carrier.frequency.value = 440;
    const carrierGain = ctx.createGain();
    carrierGain.gain.value = 0;
    carrier.connect(carrierGain).connect(master);
    carrier.start();

    const beepGain = ctx.createGain();
    beepGain.gain.value = 0;
    beepGain.connect(master);

    this.noiseFilter = filter;
    this.noiseGain = noiseGain;
    this.carrierGain = carrierGain;
    this.beepGain = beepGain;
    this.sources.push(noise, lfo, carrier);
  }

  setVolume(v: number): void {
    this.volume = Math.min(1, Math.max(0, v));
    if (this.ctx && this.master) this.master.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.03);
  }

  setLevels({ noise, carrier }: NoiseLevels): void {
    if (!this.ctx || !this.noiseGain || !this.carrierGain) return;
    const t = this.ctx.currentTime;
    this.noiseGain.gain.setTargetAtTime(Math.min(1, Math.max(0, noise)) * 0.35, t, 0.05);
    this.carrierGain.gain.setTargetAtTime(carrier ? 0.05 : 0, t, 0.1);
  }

  /** A short rising/falling whistle as the dial moves. Throttled. */
  chirp(frequencyMHz: number): void {
    if (!this.ctx || !this.master) return;
    const now = this.ctx.currentTime;
    if (now - this.lastChirp < 0.05) return;
    this.lastChirp = now;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = 300 + frequencyMHz * 60;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.04, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
    osc.connect(gain).connect(this.master);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  /** Plays Morse code (dot-dash notation). Returns total duration in ms; `onEnd` fires when finished. */
  playMorse(code: string, onEnd?: () => void): number {
    this.stopMorse();
    const { beeps, total } = morseTimeline(code);
    if (this.ctx && this.beepGain) {
      const start = this.ctx.currentTime + 0.1;
      for (const b of beeps) {
        const osc = this.ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.value = 650;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0, start + b.start);
        g.gain.linearRampToValueAtTime(0.5, start + b.start + 0.008);
        g.gain.setValueAtTime(0.5, start + b.start + b.duration - 0.008);
        g.gain.linearRampToValueAtTime(0, start + b.start + b.duration);
        osc.connect(g).connect(this.master as GainNode);
        osc.start(start + b.start);
        osc.stop(start + b.start + b.duration + 0.01);
        this.sources.push(osc);
      }
    }
    const ms = Math.round((total + 0.3) * 1000);
    this.morseTimers.push(window.setTimeout(() => onEnd?.(), ms));
    return ms;
  }

  stopMorse(): void {
    this.morseTimers.forEach((t) => window.clearTimeout(t));
    this.morseTimers = [];
    // Scheduled beeps finish naturally; they are short. Disconnecting isn't needed.
  }

  /**
   * Reads lines aloud with speechSynthesis. If speech is unavailable, lines advance on a timer
   * so the transcript still tracks the "recording".
   */
  speak(
    lines: string[],
    handlers: { onLine?: (i: number) => void; onEnd?: () => void },
    assetUrls: ReadonlyArray<string | undefined> = [],
  ): void {
    this.stopSpeech();
    const token = ++this.speechTokens;
    const advance = (i: number) => {
      if (token !== this.speechTokens) return;
      if (i >= lines.length) {
        handlers.onEnd?.();
        return;
      }
      handlers.onLine?.(i);
      const url = assetUrls[i];
      if (url && this.playAsset(url, () => advance(i + 1), () => speakLine(i))) return;
      speakLine(i);
    };
    const speakLine = (i: number) => {
      if (token !== this.speechTokens) return;
      if (this.speechAvailable) {
        const u = new SpeechSynthesisUtterance(lines[i]);
        u.rate = 0.85;
        u.pitch = 0.8;
        u.volume = Math.min(1, this.volume + 0.2);
        u.onend = () => advance(i + 1);
        u.onerror = () => advance(i + 1);
        window.speechSynthesis.speak(u);
      } else {
        window.setTimeout(() => advance(i + 1), Math.max(1800, lines[i].length * 55));
      }
    };
    advance(0);
  }

  /**
   * Plays one recorded line through the master gain. Returns false if it cannot start at all.
   * `onFail` runs if loading or playback fails later, so the caller can fall back to speech.
   */
  private playAsset(url: string, onDone: () => void, onFail: () => void): boolean {
    if (typeof Audio === 'undefined') return false;
    try {
      const el = new Audio(url);
      el.preload = 'auto';
      if (this.ctx && this.master) {
        this.ctx.createMediaElementSource(el).connect(this.master);
      } else {
        el.volume = Math.min(1, this.volume + 0.2);
      }
      this.assetEl = el;
      el.onended = () => onDone();
      el.onerror = () => onFail();
      const p = el.play();
      if (p) p.catch(() => onFail());
      return true;
    } catch {
      return false;
    }
  }

  private stopAsset(): void {
    const el = this.assetEl;
    this.assetEl = undefined;
    if (!el) return;
    el.onended = null;
    el.onerror = null;
    el.pause();
  }

  stopSpeech(): void {
    this.stopAsset();
    this.speechTokens++;
    if (this.speechAvailable) window.speechSynthesis.cancel();
  }

  stopAllPlayback(): void {
    this.stopMorse();
    this.stopSpeech();
  }

  async shutdown(): Promise<void> {
    this.stopAllPlayback();
    this.setLevels({ noise: 0 });
    await this.ctx?.suspend();
  }

  /** Whether the noise bed should brighten on poor reception. */
  setTone(strength: number): void {
    if (!this.ctx || !this.noiseFilter) return;
    this.noiseFilter.frequency.setTargetAtTime(1200 + strength * 1800, this.ctx.currentTime, 0.1);
  }
}

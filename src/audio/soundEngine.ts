import { Howl, Howler } from 'howler';

type SoundKey =
  | 'bgm_mystery'
  | 'ambience_rain'
  | 'sfx_footstep'
  | 'sfx_door'
  | 'sfx_clue'
  | 'sfx_contradiction'
  | 'sfx_terminal'
  | 'sfx_ending_true'
  | 'sfx_ending_false';

function encodeWavDataUri(samples: Float32Array, sampleRate = 22050): string {
  const numSamples = samples.length;
  const buffer = new ArrayBuffer(44 + numSamples * 2);
  const view = new DataView(buffer);

  const writeString = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeString(0, 'RIFF');
  view.setUint32(4, 36 + numSamples * 2, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeString(36, 'data');
  view.setUint32(40, numSamples * 2, true);

  let offset = 44;
  for (let i = 0; i < numSamples; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    offset += 2;
  }

  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return `data:audio/wav;base64,${btoa(binary)}`;
}

function buildMysteryLoop(): string {
  const sr = 22050;
  const duration = 6.0;
  const len = Math.floor(sr * duration);
  const out = new Float32Array(len);
  const notes = [146.83, 174.61, 220.0, 207.65, 164.81, 146.83]; // D minor noir motif
  for (let i = 0; i < len; i++) {
    const t = i / sr;
    const noteIdx = Math.floor((t / duration) * notes.length) % notes.length;
    const noteT = (t % (duration / notes.length)) / (duration / notes.length);
    const freq = notes[noteIdx];
    const env = Math.sin(Math.PI * noteT) * 0.14;
    const drone = Math.sin(2 * Math.PI * 73.42 * t) * 0.08;
    const pad = Math.sin(2 * Math.PI * freq * t) * env + Math.sin(2 * Math.PI * freq * 0.5 * t) * (env * 0.5);
    out[i] = pad + drone;
  }
  return encodeWavDataUri(out, sr);
}

function buildRainLoop(): string {
  const sr = 22050;
  const duration = 3.0;
  const len = Math.floor(sr * duration);
  const out = new Float32Array(len);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    // Soft low-pass rain texture
    last = last * 0.88 + white * 0.12;
    const fade =
      i < 1000 ? i / 1000 : i > len - 1000 ? (len - i) / 1000 : 1;
    out[i] = last * 0.22 * fade;
  }
  return encodeWavDataUri(out, sr);
}

function buildTone(
  freqs: number[],
  stepSec: number,
  wave: 'sine' | 'square' | 'triangle' = 'sine',
  gain = 0.25,
): string {
  const sr = 22050;
  const totalSec = freqs.length * stepSec;
  const len = Math.floor(sr * totalSec);
  const out = new Float32Array(len);
  for (let i = 0; i < len; i++) {
    const t = i / sr;
    const idx = Math.min(freqs.length - 1, Math.floor(t / stepSec));
    const localT = (t - idx * stepSec) / stepSec;
    const f = freqs[idx];
    const env = Math.exp(-localT * 4.5) * gain;
    let val = 0;
    const phase = 2 * Math.PI * f * t;
    if (wave === 'sine') val = Math.sin(phase);
    else if (wave === 'square') val = Math.sin(phase) >= 0 ? 0.6 : -0.6;
    else val = (2 / Math.PI) * Math.asin(Math.sin(phase));
    out[i] = val * env;
  }
  return encodeWavDataUri(out, sr);
}

function buildFootstep(): string {
  const sr = 22050;
  const len = Math.floor(sr * 0.08);
  const out = new Float32Array(len);
  for (let i = 0; i < len; i++) {
    const env = Math.exp(-(i / len) * 6);
    const thud = Math.sin(2 * Math.PI * 110 * (i / sr));
    const grit = (Math.random() * 2 - 1) * 0.25;
    out[i] = (thud * 0.35 + grit) * env * 0.35;
  }
  return encodeWavDataUri(out, sr);
}

class SoundEngine {
  private sounds: Partial<Record<SoundKey, Howl>> = {};
  private initialized = false;
  private muted = false;
  private masterVolume = 0.7;
  private musicVolume = 0.45;
  private sfxVolume = 0.75;
  private bgmPlaying = false;

  private ensureInit() {
    if (this.initialized || typeof window === 'undefined') return;
    this.initialized = true;

    this.sounds.bgm_mystery = new Howl({
      src: [buildMysteryLoop()],
      loop: true,
      volume: this.musicVolume,
    });
    this.sounds.ambience_rain = new Howl({
      src: [buildRainLoop()],
      loop: true,
      volume: this.musicVolume * 0.65,
    });
    this.sounds.sfx_footstep = new Howl({
      src: [buildFootstep()],
      volume: this.sfxVolume * 0.4,
    });
    this.sounds.sfx_door = new Howl({
      src: [buildTone([190, 140], 0.09, 'triangle', 0.3)],
      volume: this.sfxVolume,
    });
    this.sounds.sfx_clue = new Howl({
      src: [buildTone([440, 554.37, 659.25, 880], 0.11, 'sine', 0.28)],
      volume: this.sfxVolume,
    });
    this.sounds.sfx_contradiction = new Howl({
      src: [buildTone([311.13, 293.66, 220, 440], 0.12, 'square', 0.22)],
      volume: this.sfxVolume,
    });
    this.sounds.sfx_terminal = new Howl({
      src: [buildTone([780, 980], 0.045, 'square', 0.16)],
      volume: this.sfxVolume,
    });
    this.sounds.sfx_ending_true = new Howl({
      src: [buildTone([293.66, 349.23, 440, 587.33], 0.24, 'sine', 0.3)],
      volume: this.musicVolume,
    });
    this.sounds.sfx_ending_false = new Howl({
      src: [buildTone([220, 207.65, 174.61, 146.83], 0.26, 'triangle', 0.3)],
      volume: this.musicVolume,
    });

    this.applySettings();
  }

  public updateSettings(opts: {
    muted: boolean;
    masterVolume: number;
    musicVolume: number;
    sfxVolume: number;
  }) {
    this.muted = opts.muted;
    this.masterVolume = opts.masterVolume;
    this.musicVolume = opts.musicVolume;
    this.sfxVolume = opts.sfxVolume;
    this.applySettings();
  }

  private applySettings() {
    Howler.mute(this.muted);
    Howler.volume(this.masterVolume);
    this.sounds.bgm_mystery?.volume(this.musicVolume);
    this.sounds.ambience_rain?.volume(this.musicVolume * 0.65);
    this.sounds.sfx_footstep?.volume(this.sfxVolume * 0.4);
    this.sounds.sfx_door?.volume(this.sfxVolume);
    this.sounds.sfx_clue?.volume(this.sfxVolume);
    this.sounds.sfx_contradiction?.volume(this.sfxVolume);
    this.sounds.sfx_terminal?.volume(this.sfxVolume);
  }

  public startAmbience() {
    this.ensureInit();
    if (this.bgmPlaying) return;
    this.bgmPlaying = true;
    this.sounds.bgm_mystery?.play();
    this.sounds.ambience_rain?.play();
  }

  public play(key: SoundKey) {
    this.ensureInit();
    if (!this.bgmPlaying && (key === 'bgm_mystery' || key === 'ambience_rain')) {
      this.startAmbience();
      return;
    }
    this.sounds[key]?.play();
  }
}

export const soundEngine = new SoundEngine();

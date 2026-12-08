/**
 * Tiny WebAudio synth. No audio files, no licensing, and the game still runs
 * silently if the browser has no AudioContext (or blocks it).
 *
 * Every sound is a few oscillator blips described as data in `SOUNDS`.
 * The mute flag is persisted, and `M` toggles it (see GameScene).
 */

const MUTE_KEY = 'decodify.muted.v1';

interface Blip {
  /** Start frequency in Hz. */
  from: number;
  /** End frequency in Hz (a glide). */
  to: number;
  /** Duration in seconds. */
  dur: number;
  /** Start offset in seconds. */
  at?: number;
  type?: OscillatorType;
  gain?: number;
}

export type SfxName =
  | 'jump'
  | 'coin'
  | 'stomp'
  | 'hurt'
  | 'spring'
  | 'shard'
  | 'unlock'
  | 'crumble'
  | 'shatter'
  | 'locked'
  | 'win';

const SOUNDS: Record<SfxName, Blip[]> = {
  jump: [{ from: 280, to: 620, dur: 0.14, type: 'square', gain: 0.07 }],
  coin: [
    { from: 880, to: 880, dur: 0.07, type: 'square', gain: 0.07 },
    { from: 1320, to: 1320, dur: 0.12, at: 0.07, type: 'square', gain: 0.07 },
  ],
  stomp: [{ from: 220, to: 70, dur: 0.16, type: 'triangle', gain: 0.18 }],
  hurt: [{ from: 420, to: 90, dur: 0.35, type: 'sawtooth', gain: 0.1 }],
  spring: [{ from: 200, to: 900, dur: 0.22, type: 'sine', gain: 0.14 }],
  shard: [
    { from: 660, to: 990, dur: 0.1, type: 'triangle', gain: 0.14 },
    { from: 990, to: 1480, dur: 0.1, at: 0.09, type: 'triangle', gain: 0.14 },
    { from: 1480, to: 1980, dur: 0.18, at: 0.18, type: 'triangle', gain: 0.12 },
  ],
  unlock: [
    { from: 392, to: 392, dur: 0.12, type: 'square', gain: 0.07 },
    { from: 523, to: 523, dur: 0.12, at: 0.12, type: 'square', gain: 0.07 },
    { from: 659, to: 659, dur: 0.12, at: 0.24, type: 'square', gain: 0.07 },
    { from: 784, to: 1046, dur: 0.3, at: 0.36, type: 'square', gain: 0.08 },
  ],
  crumble: [{ from: 160, to: 55, dur: 0.3, type: 'sawtooth', gain: 0.09 }],
  shatter: [
    { from: 1800, to: 500, dur: 0.12, type: 'square', gain: 0.07 },
    { from: 1200, to: 300, dur: 0.14, at: 0.04, type: 'triangle', gain: 0.1 },
  ],
  locked: [{ from: 180, to: 150, dur: 0.18, type: 'square', gain: 0.07 }],
  win: [
    { from: 523, to: 523, dur: 0.12, type: 'triangle', gain: 0.14 },
    { from: 659, to: 659, dur: 0.12, at: 0.12, type: 'triangle', gain: 0.14 },
    { from: 784, to: 784, dur: 0.12, at: 0.24, type: 'triangle', gain: 0.14 },
    { from: 1046, to: 1046, dur: 0.35, at: 0.36, type: 'triangle', gain: 0.16 },
  ],
};

let ctx: AudioContext | null = null;
let muted = readMuted();

function readMuted(): boolean {
  try {
    return typeof localStorage !== 'undefined' && localStorage.getItem(MUTE_KEY) === '1';
  } catch {
    return false;
  }
}

function getContext(): AudioContext | null {
  if (ctx) return ctx;
  try {
    const Ctor =
      typeof window !== 'undefined'
        ? (window.AudioContext ??
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext)
        : undefined;
    if (!Ctor) return null;
    ctx = new Ctor();
  } catch {
    ctx = null;
  }
  return ctx;
}

/** Play a named sound. Never throws: audio is optional. */
export function playSfx(name: SfxName): void {
  if (muted) return;
  try {
    const audio = getContext();
    if (!audio) return;
    if (audio.state === 'suspended') void audio.resume();

    const start = audio.currentTime;
    for (const blip of SOUNDS[name]) {
      const t0 = start + (blip.at ?? 0);
      const osc = audio.createOscillator();
      const amp = audio.createGain();
      osc.type = blip.type ?? 'square';
      osc.frequency.setValueAtTime(blip.from, t0);
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, blip.to), t0 + blip.dur);
      amp.gain.setValueAtTime(blip.gain ?? 0.1, t0);
      amp.gain.exponentialRampToValueAtTime(0.0001, t0 + blip.dur);
      osc.connect(amp).connect(audio.destination);
      osc.start(t0);
      osc.stop(t0 + blip.dur + 0.02);
    }
  } catch {
    // Sound is a nicety. Swallow anything the browser throws.
  }
}

export function isMuted(): boolean {
  return muted;
}

/** Flip mute, persist it, and return the new value. */
export function toggleMute(): boolean {
  muted = !muted;
  try {
    localStorage.setItem(MUTE_KEY, muted ? '1' : '0');
  } catch {
    // ignore storage errors (private mode etc.)
  }
  return muted;
}

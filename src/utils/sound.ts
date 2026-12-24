/**
 * Pure Web Audio API Sound Synthesizer
 * Generates tactile card flips, slot ticks, timer alerts, and festive sleigh-bell chimes
 * without any external audio files.
 */

let sharedCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedCtx) {
    sharedCtx = new AudioCtx();
  }
  if (sharedCtx.state === 'suspended') {
    sharedCtx.resume().catch(() => {});
  }
  return sharedCtx;
}

function playNote(
  ctx: AudioContext,
  freq: number,
  startOffset: number,
  duration: number,
  type: OscillatorType = 'triangle',
  peakGain = 0.14
) {
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(peakGain, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.02);
}

/** Synthesize crisp filtered noise burst (used for paper card flip & sleigh bell shimmer) */
function playNoiseBurst(
  ctx: AudioContext,
  startOffset: number,
  duration: number,
  filterFreq: number,
  q = 2,
  peakGain = 0.06
) {
  const sampleRate = ctx.sampleRate;
  const frameCount = Math.max(1, Math.floor(sampleRate * duration));
  const buffer = ctx.createBuffer(1, frameCount, sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < frameCount; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (frameCount * 0.35));
  }

  const source = ctx.createBufferSource();
  source.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(filterFreq, ctx.currentTime + startOffset);
  filter.Q.setValueAtTime(q, ctx.currentTime + startOffset);

  const gain = ctx.createGain();
  const now = ctx.currentTime + startOffset;
  gain.gain.setValueAtTime(peakGain, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  source.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  source.start(now);
}

export function playCardFlipSound(enabled: boolean) {
  if (!enabled) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    playNoiseBurst(ctx, 0, 0.065, 2100, 1.4, 0.075);
    playNote(ctx, 392.0, 0.0, 0.09, 'triangle', 0.09); // G4
    playNote(ctx, 523.25, 0.045, 0.13, 'triangle', 0.11); // C5
  } catch {
    // Ignore Web Audio autoplay blocks silently
  }
}

export function playSlotTickSound(enabled: boolean, step = 0) {
  if (!enabled) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const scale = [330, 392, 440, 523.25, 587.33];
    const freq = scale[step % scale.length];
    playNote(ctx, freq, 0, 0.055, 'square', 0.045);
  } catch {
    // Ignore
  }
}

export function playSlotLandSound(enabled: boolean) {
  if (!enabled) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    playNote(ctx, 523.25, 0, 0.16, 'triangle', 0.13); // C5
    playNote(ctx, 659.25, 0.07, 0.18, 'triangle', 0.13); // E5
    playNote(ctx, 783.99, 0.14, 0.28, 'sine', 0.14); // G5
    playNote(ctx, 1046.5, 0.21, 0.35, 'sine', 0.1); // C6
  } catch {
    // Ignore
  }
}

export function playHintSound(enabled: boolean) {
  if (!enabled) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    playNote(ctx, 587.33, 0, 0.14, 'sine', 0.1); // D5
    playNote(ctx, 880.0, 0.08, 0.24, 'sine', 0.09); // A5
  } catch {
    // Ignore
  }
}

/** Festive Christmas sleigh-bell + glockenspiel arpeggio when revealing answers */
export function playRevealSound(enabled: boolean, isChristmas: boolean) {
  if (!enabled) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    if (isChristmas) {
      // Bright Christmas bell arpeggio (E5 - E5 - E5 / C5 - E5 - G5 - C6) + sleigh shimmer
      const bells = [
        { f: 659.25, t: 0.0, d: 0.25 },
        { f: 783.99, t: 0.07, d: 0.25 },
        { f: 1046.5, t: 0.14, d: 0.38 },
        { f: 1318.5, t: 0.21, d: 0.45 },
        { f: 1567.98, t: 0.28, d: 0.55 },
      ];
      bells.forEach(({ f, t, d }) => {
        playNote(ctx, f, t, d, 'sine', 0.11);
        playNote(ctx, f * 2, t, d * 0.65, 'triangle', 0.035);
      });
      // Delicate metallic sleigh-bell jingle bursts
      playNoiseBurst(ctx, 0.02, 0.12, 6200, 4.5, 0.065);
      playNoiseBurst(ctx, 0.16, 0.16, 7400, 5.0, 0.07);
    } else {
      // Crisp editorial chord
      playNote(ctx, 523.25, 0, 0.22, 'triangle', 0.11);
      playNote(ctx, 659.25, 0.06, 0.24, 'triangle', 0.11);
      playNote(ctx, 783.99, 0.12, 0.34, 'sine', 0.12);
    }
  } catch {
    // Ignore
  }
}

export function playTimerTickSound(enabled: boolean, urgent: boolean) {
  if (!enabled) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    if (urgent) {
      playNote(ctx, 987.77, 0, 0.09, 'square', 0.085); // B5
      playNote(ctx, 1318.51, 0.1, 0.11, 'sine', 0.09); // E6
    } else {
      playNote(ctx, 660, 0, 0.045, 'triangle', 0.04);
    }
  } catch {
    // Ignore
  }
}

export function playTimerFinishSound(enabled: boolean) {
  if (!enabled) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    // Resonant double-chime time-up bell
    playNote(ctx, 880, 0, 0.35, 'sine', 0.14);
    playNote(ctx, 1174.66, 0, 0.35, 'triangle', 0.06);
    playNote(ctx, 659.25, 0.22, 0.55, 'sine', 0.14);
    playNote(ctx, 880, 0.22, 0.55, 'triangle', 0.06);
    playNoiseBurst(ctx, 0.22, 0.18, 6500, 4.2, 0.055);
  } catch {
    // Ignore
  }
}

export function playSoftClickSound(enabled: boolean) {
  if (!enabled) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    playNote(ctx, 480, 0, 0.04, 'triangle', 0.05);
  } catch {
    // Ignore
  }
}

export function playScoreUpSound(enabled: boolean, delta: number = 1) {
  if (!enabled) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    if (delta >= 2) {
      playNote(ctx, 659.25, 0, 0.14, 'triangle', 0.13); // E5
      playNote(ctx, 880.0, 0.06, 0.16, 'triangle', 0.13); // A5
      playNote(ctx, 1174.66, 0.12, 0.28, 'sine', 0.14); // D6
      playNoiseBurst(ctx, 0.08, 0.1, 6800, 4.5, 0.05);
    } else {
      playNote(ctx, 587.33, 0, 0.11, 'triangle', 0.12); // D5
      playNote(ctx, 880.0, 0.055, 0.2, 'sine', 0.13); // A5
    }
  } catch {
    // Ignore
  }
}

export function playScoreDownSound(enabled: boolean) {
  if (!enabled) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    playNote(ctx, 349.23, 0, 0.09, 'triangle', 0.08); // F4
    playNote(ctx, 293.66, 0.05, 0.12, 'triangle', 0.07); // D4
  } catch {
    // Ignore
  }
}

export function playPodiumFanfare(enabled: boolean) {
  if (!enabled) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const notes = [
      { f: 523.25, t: 0.0, d: 0.18 },
      { f: 659.25, t: 0.09, d: 0.18 },
      { f: 783.99, t: 0.18, d: 0.22 },
      { f: 1046.5, t: 0.28, d: 0.55 },
    ];
    notes.forEach(({ f, t, d }) => {
      playNote(ctx, f, t, d, 'triangle', 0.12);
      playNote(ctx, f * 2, t, d * 0.6, 'sine', 0.035);
    });
    playNoiseBurst(ctx, 0.28, 0.18, 7000, 4.5, 0.06);
  } catch {
    // Ignore
  }
}


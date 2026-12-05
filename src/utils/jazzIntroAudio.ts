/**
 * Single-instance, invisible Christmas Jazz lounge arrangement
 * (felt piano chords, walking upright bass, brushed percussion, Jingle Bells jazz motif).
 * Zero visible UI controls: tries autoplay on entrance, falls back once to first user interaction
 * if autoplay is blocked while entrance animation is still active, stops when animation completes,
 * and stops immediately when the user navigates away. Never overlaps.
 */

interface JazzPlaybackHandle {
  stop: () => void;
}

const NOTE_FREQ: Record<string, number> = {
  C2: 65.41,
  D2: 73.42,
  E2: 82.41,
  F2: 87.31,
  G2: 98.0,
  A2: 110.0,
  B2: 123.47,
  C3: 130.81,
  D3: 146.83,
  E3: 164.81,
  F3: 174.61,
  G3: 196.0,
  A3: 220.0,
  B3: 246.94,
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  G4: 392.0,
  A4: 440.0,
  B4: 493.88,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99,
};

let activeAudioContext: AudioContext | null = null;
let activeMasterGain: GainNode | null = null;
let activeEndTimer: number | null = null;
let activeFallbackCleanup: (() => void) | null = null;

export function stopActiveChristmasJazz(): void {
  if (activeFallbackCleanup) {
    activeFallbackCleanup();
    activeFallbackCleanup = null;
  }
  if (activeEndTimer !== null && typeof window !== 'undefined') {
    window.clearTimeout(activeEndTimer);
    activeEndTimer = null;
  }
  if (activeAudioContext && activeMasterGain) {
    const closing = activeAudioContext;
    const gain = activeMasterGain;
    activeAudioContext = null;
    activeMasterGain = null;
    try {
      gain.gain.cancelScheduledValues(closing.currentTime);
      gain.gain.setTargetAtTime(0.0001, closing.currentTime, 0.045);
    } catch {
      // ignore teardown errors
    }
    if (typeof window !== 'undefined') {
      window.setTimeout(() => {
        closing.close().catch(() => {});
      }, 150);
    }
  } else if (activeAudioContext) {
    const closing = activeAudioContext;
    activeAudioContext = null;
    closing.close().catch(() => {});
  }
}

function scheduleLoungeChristmasJazz(
  audioCtx: AudioContext,
  master: GainNode,
  durationSec: number
) {
  const t0 = audioCtx.currentTime + 0.03;

  const warmFilter = audioCtx.createBiquadFilter();
  warmFilter.type = 'lowpass';
  warmFilter.frequency.setValueAtTime(2350, t0);
  warmFilter.Q.setValueAtTime(0.7, t0);
  warmFilter.connect(master);

  const playFeltPianoNote = (freq: number, startOffset: number, dur: number, vel = 0.24) => {
    if (startOffset >= durationSec - 0.08) return;
    const start = t0 + startOffset;
    const osc1 = audioCtx.createOscillator();
    const osc2 = audioCtx.createOscillator();
    const noteGain = audioCtx.createGain();

    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, start);
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 1.002, start);

    noteGain.gain.setValueAtTime(0.0001, start);
    noteGain.gain.linearRampToValueAtTime(vel, start + 0.018);
    noteGain.gain.exponentialRampToValueAtTime(vel * 0.45, start + Math.min(0.16, dur * 0.45));
    noteGain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    osc1.connect(noteGain);
    osc2.connect(noteGain);
    noteGain.connect(warmFilter);

    osc1.start(start);
    osc2.start(start);
    osc1.stop(start + dur + 0.04);
    osc2.stop(start + dur + 0.04);
  };

  const playUprightBass = (freq: number, startOffset: number, dur: number, vel = 0.28) => {
    if (startOffset >= durationSec - 0.08) return;
    const start = t0 + startOffset;
    const osc = audioCtx.createOscillator();
    const bassFilter = audioCtx.createBiquadFilter();
    const gain = audioCtx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, start);

    bassFilter.type = 'lowpass';
    bassFilter.frequency.setValueAtTime(340, start);
    bassFilter.frequency.exponentialRampToValueAtTime(140, start + dur);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(vel, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    osc.connect(bassFilter);
    bassFilter.connect(gain);
    gain.connect(master);

    osc.start(start);
    osc.stop(start + dur + 0.03);
  };

  const playBrushTap = (startOffset: number, vol = 0.036) => {
    if (startOffset >= durationSec - 0.08) return;
    const start = t0 + startOffset;
    const bufSize = Math.floor(audioCtx.sampleRate * 0.09);
    const buffer = audioCtx.createBuffer(1, bufSize, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufSize * 0.35));
    }
    const src = audioCtx.createBufferSource();
    src.buffer = buffer;

    const hp = audioCtx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.setValueAtTime(3600, start);
    hp.Q.setValueAtTime(1.1, start);

    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(vol, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.085);

    src.connect(hp);
    hp.connect(gain);
    gain.connect(master);
    src.start(start);
  };

  const bars = Math.max(1, Math.ceil(durationSec / 4.4));
  for (let bar = 0; bar < bars; bar++) {
    const base = bar * 4.4;
    const chords: [number, number, string[]][] = [
      [0.0, 1.05, ['E3', 'G3', 'B3', 'D4']],
      [1.1, 1.05, ['E3', 'G3', 'C4', 'D4']],
      [2.2, 1.05, ['F3', 'A3', 'C4', 'E4']],
      [3.3, 1.05, ['E3', 'G3', 'B3', 'D4']],
    ];
    chords.forEach(([at, dur, notes]) => {
      notes.forEach((n, idx) => {
        playFeltPianoNote(NOTE_FREQ[n], base + at + idx * 0.015, dur, 0.082);
      });
    });

    const bassWalk: [number, keyof typeof NOTE_FREQ, number, number][] = [
      [0.0, 'C2', 0.55, 0.27],
      [0.55, 'G2', 0.52, 0.24],
      [1.1, 'A2', 0.55, 0.26],
      [1.65, 'E2', 0.52, 0.22],
      [2.2, 'D2', 0.55, 0.26],
      [2.75, 'G2', 0.52, 0.24],
      [3.3, 'C2', 0.55, 0.27],
      [3.85, 'G2', 0.52, 0.23],
    ];
    bassWalk.forEach(([at, note, dur, vel]) => {
      playUprightBass(NOTE_FREQ[note], base + at, dur, vel);
    });

    [0.0, 0.36, 0.55, 0.92, 1.1, 1.46, 1.65, 2.0, 2.2, 2.56, 2.75, 3.12, 3.3, 3.68, 3.85, 4.2].forEach(
      (beat, i) => {
        playBrushTap(base + beat, i % 2 === 0 ? 0.026 : 0.04);
      }
    );

    const melody: [number, number, keyof typeof NOTE_FREQ, number][] = [
      [0.0, 0.26, 'E5', 0.20],
      [0.32, 0.26, 'E5', 0.19],
      [0.64, 0.44, 'E5', 0.22],
      [1.14, 0.26, 'E5', 0.20],
      [1.46, 0.26, 'E5', 0.19],
      [1.78, 0.42, 'E5', 0.22],
      [2.24, 0.24, 'E5', 0.21],
      [2.52, 0.24, 'G5', 0.23],
      [2.80, 0.24, 'C5', 0.20],
      [3.08, 0.22, 'D5', 0.20],
      [3.34, 0.65, 'E5', 0.24],
    ];
    melody.forEach(([at, dur, note, vel]) => {
      playFeltPianoNote(NOTE_FREQ[note], base + at, dur, vel);
    });
  }

  master.gain.setValueAtTime(0.15, t0);
  master.gain.setValueAtTime(0.15, t0 + Math.max(0.4, durationSec - 0.5));
  master.gain.exponentialRampToValueAtTime(0.0001, t0 + durationSec + 0.08);
}

async function startSingleInstanceJazz(durationSec: number): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return false;

  // Never play overlapping streams
  if (activeAudioContext) return true;

  try {
    const ctx = new AudioCtx();
    if (ctx.state === 'suspended') {
      await ctx.resume().catch(() => {});
    }
    if (ctx.state !== 'running') {
      await ctx.close().catch(() => {});
      return false;
    }

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.15, ctx.currentTime);
    master.connect(ctx.destination);

    activeAudioContext = ctx;
    activeMasterGain = master;

    scheduleLoungeChristmasJazz(ctx, master, durationSec);

    activeEndTimer = window.setTimeout(() => {
      stopActiveChristmasJazz();
    }, Math.round((durationSec + 0.15) * 1000));

    return true;
  } catch {
    return false;
  }
}

export function playSyncedHeroJazzIntro(durationSec = 5.5): JazzPlaybackHandle {
  let cancelled = false;
  let startedOnce = false;
  const startedAtMs = typeof performance !== 'undefined' ? performance.now() : Date.now();

  const cleanupFallback = () => {
    if (typeof window === 'undefined') return;
    window.removeEventListener('pointerdown', onFirstInteraction);
    window.removeEventListener('keydown', onFirstInteraction);
    window.removeEventListener('touchstart', onFirstInteraction);
  };

  const onFirstInteraction = () => {
    cleanupFallback();
    activeFallbackCleanup = null;
    if (cancelled || startedOnce) return;
    const elapsedSec =
      ((typeof performance !== 'undefined' ? performance.now() : Date.now()) - startedAtMs) / 1000;
    const remainingSec = durationSec - elapsedSec;
    if (remainingSec > 0.65) {
      startedOnce = true;
      startSingleInstanceJazz(remainingSec);
    }
  };

  startSingleInstanceJazz(durationSec).then((played) => {
    if (cancelled) return;
    if (played) {
      startedOnce = true;
    } else if (typeof window !== 'undefined') {
      activeFallbackCleanup = cleanupFallback;
      window.addEventListener('pointerdown', onFirstInteraction, { once: true, passive: true });
      window.addEventListener('keydown', onFirstInteraction, { once: true });
      window.addEventListener('touchstart', onFirstInteraction, { once: true, passive: true });
    }
  });

  return {
    stop: () => {
      cancelled = true;
      cleanupFallback();
      stopActiveChristmasJazz();
    },
  };
}

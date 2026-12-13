/**
 * ============================================================================
 * PROJECT NOVA — 16-BIT RETRO WEB AUDIO SYNTHESIZER ENGINE (LOOP 1)
 * Zero external audio assets • Zero npm dependencies • Native Web Audio API
 * ============================================================================
 */

export const MUTE_STORAGE_KEY = 'nova_mute_audio';

// ============================================================================
// AGENT 1: AudioContext Singleton & Auto-Unlock Handler
// ============================================================================
let audioCtx: AudioContext | null = null;
let isUnlockHooked = false;

/**
 * Returns the lazily-initialized AudioContext singleton.
 * Safe for SSR, headless browser, and environments where AudioContext is restricted.
 */
export function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;

  try {
    if (!audioCtx) {
      const AudioContextClass =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;

      if (AudioContextClass) {
        audioCtx = new AudioContextClass();
      }
    }

    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }

    return audioCtx;
  } catch {
    return null;
  }
}

/**
 * Automatically hook user interaction (pointerdown / keydown / touchstart)
 * to unlock and resume the Web Audio context in compliance with browser autoplay policies.
 */
function setupAutoUnlock(): void {
  if (typeof window === 'undefined' || isUnlockHooked) return;
  isUnlockHooked = true;

  const unlockAudio = () => {
    try {
      const ctx = getAudioContext();
      if (ctx) {
        const removeListeners = () => {
          window.removeEventListener('pointerdown', unlockAudio);
          window.removeEventListener('keydown', unlockAudio);
          window.removeEventListener('touchstart', unlockAudio);
        };
        if (ctx.state === 'running') {
          removeListeners();
        } else if (ctx.state === 'suspended') {
          ctx.resume()
            .then(() => {
              if (ctx.state === 'running') {
                removeListeners();
              }
            })
            .catch(() => {});
        }
      }
    } catch {
      // AudioContext unlock attempt failed silently
    }
  };

  window.addEventListener('pointerdown', unlockAudio, { passive: true });
  window.addEventListener('keydown', unlockAudio, { passive: true });
  window.addEventListener('touchstart', unlockAudio, { passive: true });
}

// Hook unlock listeners on module initialization
setupAutoUnlock();

// ============================================================================
// AGENT 2: Mute State Persistence (nova_mute_audio)
// ============================================================================

/**
 * Checks whether audio output is currently muted.
 * Default is false (unmuted).
 */
export function isAudioMuted(): boolean {
  if (typeof window === 'undefined' || !window.localStorage) return false;
  try {
    return localStorage.getItem(MUTE_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

/**
 * Explicitly sets the audio mute state and broadcasts a custom update event.
 */
export function setAudioMuted(muted: boolean): boolean {
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      localStorage.setItem(MUTE_STORAGE_KEY, String(muted));
      window.dispatchEvent(
        new CustomEvent('nova-audio-mute-changed', {
          detail: { muted },
        })
      );
    } catch {
      // localStorage write error ignored
    }
  }
  return muted;
}

/**
 * Toggles the audio mute state and returns the new value.
 */
export function toggleAudioMute(): boolean {
  const nextState = !isAudioMuted();
  return setAudioMuted(nextState);
}

// ============================================================================
// AGENT 3: 16-Bit Waveform Synthesizer Functions
// ============================================================================

/**
 * Helper to create a single oscillator voice with gain envelope.
 */
function playToneVoice(
  ctx: AudioContext,
  startTime: number,
  duration: number,
  freqStart: number,
  freqEnd: number,
  peakGain: number,
  type: OscillatorType = 'triangle'
): void {
  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;

    // Frequency Envelope
    osc.frequency.setValueAtTime(Math.max(1, freqStart), startTime);
    if (freqStart !== freqEnd) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(1, freqEnd), startTime + duration);
    }

    // Amplitude Envelope (attack-decay with exponential ramp)
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(peakGain, startTime + Math.min(0.005, duration * 0.2));
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(startTime);
    osc.stop(startTime + duration);
  } catch {
    // Web Audio voice creation failed safely
  }
}

/**
 * 1. playUiTick
 * Subtle 20ms triangle-wave micro-click (600Hz -> 420Hz, gain 0.06)
 * For sidebar tabs, difficulty pills, and back arrows.
 */
export function playUiTick(): void {
  if (isAudioMuted()) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    playToneVoice(ctx, t, 0.02, 600, 420, 0.06, 'triangle');
  } catch {
    // safe fallback
  }
}

/**
 * 2. playChipSnap
 * Crisp 45ms square/triangle 2-note upward blip (520Hz -> 780Hz, gain 0.10)
 * When snapping a code token into a slot.
 */
export function playChipSnap(): void {
  if (isAudioMuted()) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const t = ctx.currentTime;

    // Note 1: 520Hz upward pulse (22ms, triangle body)
    playToneVoice(ctx, t, 0.022, 520, 600, 0.1, 'triangle');
    // Note 2: 780Hz square snap blip (23ms, crisp square transient)
    playToneVoice(ctx, t + 0.022, 0.023, 640, 780, 0.08, 'square');
  } catch {
    // safe fallback
  }
}

/**
 * 3. playChipPop
 * Soft 40ms triangle downward pop (440Hz -> 260Hz, gain 0.08)
 * When removing a placed token back to the dock or clearing slots.
 */
export function playChipPop(): void {
  if (isAudioMuted()) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    playToneVoice(ctx, t, 0.04, 440, 260, 0.08, 'triangle');
  } catch {
    // safe fallback
  }
}

/**
 * 4. playSuccess
 * Bright 4-note emerald arpeggio (C5 523.25Hz -> E5 659.25Hz -> G5 783.99Hz -> C6 1046.50Hz)
 * 60ms per note, triangle/square blend, gain 0.12.
 * When a puzzle or Practice drill validates as correct.
 */
export function playSuccess(): void {
  if (isAudioMuted()) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const noteDuration = 0.06;

    const notes = [
      { freq: 523.25, time: t }, // C5
      { freq: 659.25, time: t + noteDuration }, // E5
      { freq: 783.99, time: t + noteDuration * 2 }, // G5
      { freq: 1046.5, time: t + noteDuration * 3 }, // C6
    ];

    notes.forEach((n, idx) => {
      // Sustained bell ring for final note
      const duration = idx === notes.length - 1 ? 0.14 : noteDuration;
      // Triangle foundation
      playToneVoice(ctx, n.time, duration, n.freq, n.freq, 0.12, 'triangle');
      // Subtle square harmonic for retro 16-bit brilliance
      playToneVoice(ctx, n.time, duration * 0.75, n.freq, n.freq, 0.05, 'square');
    });
  } catch {
    // safe fallback
  }
}

/**
 * 5. playError
 * Low 160ms double sawtooth/square buzz (155Hz -> 115Hz, gain 0.11)
 * When validation fails or a locked World card is clicked.
 */
export function playError(): void {
  if (isAudioMuted()) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const t = ctx.currentTime;

    // Buzz pulse 1: 155Hz -> 130Hz (65ms)
    playToneVoice(ctx, t, 0.065, 155, 130, 0.11, 'sawtooth');
    playToneVoice(ctx, t, 0.065, 155, 130, 0.06, 'square');

    // Buzz pulse 2 (after brief 20ms pause): 140Hz -> 115Hz (75ms)
    const t2 = t + 0.085;
    playToneVoice(ctx, t2, 0.075, 140, 115, 0.11, 'sawtooth');
    playToneVoice(ctx, t2, 0.075, 140, 115, 0.06, 'square');
  } catch {
    // safe fallback
  }
}

/**
 * 6. playBossClear
 * Triumphant 16-bit 5-note victory fanfare (C5 -> E5 -> G5 -> B5 -> C6 with warm sustained final chord)
 * ~450ms total, gain 0.14.
 * When Step 5 of any World is cleared.
 */
export function playBossClear(): void {
  if (isAudioMuted()) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const stepTime = 0.065;

    // Fanfare melodic ascent
    const notes = [
      { freq: 523.25, time: t }, // C5
      { freq: 659.25, time: t + stepTime }, // E5
      { freq: 783.99, time: t + stepTime * 2 }, // G5
      { freq: 987.77, time: t + stepTime * 3 }, // B5
    ];

    notes.forEach((n) => {
      playToneVoice(ctx, n.time, stepTime, n.freq, n.freq, 0.12, 'triangle');
      playToneVoice(ctx, n.time, stepTime * 0.7, n.freq, n.freq, 0.06, 'square');
    });

    // Sustained triumph chord on final C6 (starts at stepTime * 4, holds ~250ms)
    const chordTime = t + stepTime * 4;
    const chordDuration = 0.26;

    // C6 root (1046.50 Hz)
    playToneVoice(ctx, chordTime, chordDuration, 1046.5, 1046.5, 0.14, 'triangle');
    playToneVoice(ctx, chordTime, chordDuration * 0.8, 1046.5, 1046.5, 0.07, 'square');

    // G5 5th harmony (783.99 Hz)
    playToneVoice(ctx, chordTime, chordDuration, 783.99, 783.99, 0.09, 'triangle');

    // E6 major 3rd sparkle (1318.51 Hz)
    playToneVoice(ctx, chordTime, chordDuration * 0.9, 1318.51, 1318.51, 0.06, 'triangle');
  } catch {
    // safe fallback
  }
}

// Default export object for flexible consumption
const SoundEngine = {
  getAudioContext,
  isAudioMuted,
  setAudioMuted,
  toggleAudioMute,
  playUiTick,
  playChipSnap,
  playChipPop,
  playSuccess,
  playError,
  playBossClear,
};

export default SoundEngine;


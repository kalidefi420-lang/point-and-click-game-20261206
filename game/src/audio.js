// Tiny synthesised sounds: no audio files, no network. Every blip is a
// short WebAudio oscillator burst, created lazily on the first user gesture
// (browsers block audio before one) and silent when audio is unavailable.
let context = null;
let muted = false;

/** Create (or reuse) the audio context; safe to call before any gesture. */
function ensureContext() {
  if (context) return context;
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return null;
    context = new AudioContext();
  } catch {
    return null;
  }
  return context;
}

/** One short tone: frequency in Hz, length in seconds, soft volume. */
function tone(frequency, duration, type, volume, when = 0) {
  const ctx = ensureContext();
  if (!ctx || muted) return;
  try {
    if (ctx.state === 'suspended') void ctx.resume();
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = type;
    oscillator.frequency.value = frequency;
    const start = ctx.currentTime + when;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(gain);
    gain.connect(ctx.destination);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.05);
  } catch {
    // Sound is garnish: a failure here must never break the game.
  }
}

/** A soft click when a hotspot answers. */
export function playClick() {
  tone(620, 0.07, 'triangle', 0.12);
}

/** A warm two-note chime when something is picked up. */
export function playPickup() {
  tone(523, 0.12, 'sine', 0.14);
  tone(784, 0.18, 'sine', 0.12, 0.09);
}

/** A low knock when something is locked or cannot be used yet. */
export function playLocked() {
  tone(140, 0.14, 'square', 0.07);
}

/** A bright rising arpeggio for the lamp lighting and the win. */
export function playWin() {
  tone(523, 0.16, 'sine', 0.14);
  tone(659, 0.16, 'sine', 0.14, 0.12);
  tone(784, 0.2, 'sine', 0.14, 0.24);
  tone(1047, 0.34, 'sine', 0.12, 0.36);
}

/** A low falling tone for the storm arriving or the wick failing. */
export function playLose() {
  tone(220, 0.3, 'sawtooth', 0.06);
  tone(147, 0.5, 'sawtooth', 0.06, 0.22);
}

/** Toggle sound on and off (Esc menu). */
export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}

// Garden Seasons — sound: tiny WebAudio tones, generated at run time.
// No audio files, no network — a soft pluck for every garden action.

let audioCtx = null;

function ctx() {
  if (!audioCtx) {
    try {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    } catch {
      audioCtx = null;
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

function tone(state, freq, dur, type = 'sine', gain = 0.08, when = 0) {
  if (!state.sound) return;
  const ac = ctx();
  if (!ac) return;
  const t0 = ac.currentTime + when;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g);
  g.connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function playPlant(state) { tone(state, 392, 0.18, 'triangle'); tone(state, 523, 0.22, 'triangle', 0.06, 0.07); }
export function playWater(state) { tone(state, 660, 0.12, 'sine', 0.05); tone(state, 520, 0.14, 'sine', 0.05, 0.09); tone(state, 440, 0.16, 'sine', 0.05, 0.18); }
export function playHarvest(state) { tone(state, 523, 0.15, 'triangle'); tone(state, 659, 0.15, 'triangle', 0.07, 0.08); tone(state, 784, 0.25, 'triangle', 0.07, 0.16); }
export function playCoin(state) { tone(state, 988, 0.1, 'square', 0.04); tone(state, 1319, 0.18, 'square', 0.04, 0.08); }
export function playClick(state) { tone(state, 440, 0.07, 'sine', 0.04); }
export function playShoo(state) { tone(state, 220, 0.15, 'sawtooth', 0.04); tone(state, 330, 0.12, 'sawtooth', 0.04, 0.08); }
export function playFestival(state) {
  [523, 659, 784, 1047].forEach((f, i) => tone(state, f, 0.3, 'triangle', 0.07, i * 0.12));
}

const KEY = 'alc.sound';
let ctx = null;

export function isSoundOn() {
  try {
    return localStorage.getItem(KEY) === 'on';
  } catch {
    return false;
  }
}

export function setSoundOn(on) {
  try {
    localStorage.setItem(KEY, on ? 'on' : 'off');
  } catch {
    /* storage unavailable: sound just stays off */
  }
}

function audio() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  if (!ctx) ctx = new AC();
  return ctx;
}

// Call this from a tap or click so phones allow sound a moment later.
export function primeSound() {
  try {
    const c = audio();
    if (c && c.state === 'suspended') c.resume();
  } catch {
    /* ignore */
  }
}

function bell(c, freq, start, peak = 0.16, length = 1.6) {
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = 'sine';
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(peak, start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
  osc.connect(gain);
  gain.connect(c.destination);
  osc.start(start);
  osc.stop(start + length + 0.05);
}

// kind: 'christmas' (four warm bells) | 'newyear' (a rising sparkle)
export function playChime(kind = 'christmas') {
  if (!isSoundOn()) return;
  try {
    const c = audio();
    if (!c) return;
    if (c.state === 'suspended') c.resume();
    const t = c.currentTime + 0.02;
    const notes =
      kind === 'newyear'
        ? [523.25, 659.25, 783.99, 1046.5, 1318.51]
        : [783.99, 987.77, 1174.66, 1567.98];
    notes.forEach((f, i) => {
      bell(c, f, t + i * 0.13);
      bell(c, f * 2, t + i * 0.13, 0.04, 1.1); // a quiet overtone makes it bell-like
    });
  } catch {
    /* sound is a bonus; never break the page */
  }
}
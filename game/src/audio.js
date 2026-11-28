// All of Gobble Dash's sounds are synthesized with WebAudio — no audio
// files, no network. A tiny helper builds each effect out of oscillators
// and filtered noise, and a mute toggle (M) silences everything.
export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, seconds, type, gain, when, slideTo) {
    const ac = ensure();
    if (!ac || muted) return;
    const t0 = ac.currentTime + (when || 0);
    const osc = ac.createOscillator();
    const amp = ac.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + seconds);
    amp.gain.setValueAtTime(0.0001, t0);
    amp.gain.exponentialRampToValueAtTime(gain || 0.12, t0 + 0.015);
    amp.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds);
    osc.connect(amp).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + seconds + 0.05);
  }

  function noise(seconds, gain, filterFreq, when) {
    const ac = ensure();
    if (!ac || muted) return;
    const t0 = ac.currentTime + (when || 0);
    const length = Math.max(1, Math.floor(ac.sampleRate * seconds));
    const buffer = ac.createBuffer(1, length, ac.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const src = ac.createBufferSource();
    src.buffer = buffer;
    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = filterFreq || 1200;
    const amp = ac.createGain();
    amp.gain.setValueAtTime(gain || 0.1, t0);
    amp.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds);
    src.connect(filter).connect(amp).connect(ac.destination);
    src.start(t0);
  }

  return {
    // A gobble: four quick descending clucks.
    gobble() {
      [620, 520, 460, 380].forEach((f, i) => tone(f, 0.09, 'square', 0.05, i * 0.085, f * 0.7));
    },
    // Wings flapping on a jump.
    flap() {
      noise(0.14, 0.09, 900);
    },
    // A corn cob collected: two bright notes.
    chime(combo) {
      const base = 660 + Math.min(combo || 0, 8) * 40;
      tone(base, 0.1, 'sine', 0.1);
      tone(base * 1.5, 0.16, 'sine', 0.1, 0.07);
    },
    // A stumble: a dull thud plus a squawk.
    thud() {
      tone(140, 0.18, 'sine', 0.16, 0, 55);
      tone(300, 0.12, 'sawtooth', 0.06, 0.02, 180);
      noise(0.1, 0.08, 500);
    },
    // The oven's whoosh when its flame jet fires.
    whoosh() {
      noise(0.35, 0.06, 2400);
    },
    // Escaped! A little four-note fanfare.
    fanfare() {
      [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, 'triangle', 0.12, i * 0.13));
      tone(1319, 0.4, 'triangle', 0.1, 0.55);
    },
    // Caught: a sad two-note fall.
    caught() {
      tone(392, 0.25, 'triangle', 0.11, 0, 330);
      tone(262, 0.45, 'triangle', 0.11, 0.24, 196);
    },
    unlock() {
      ensure();
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    get muted() {
      return muted;
    },
  };
}

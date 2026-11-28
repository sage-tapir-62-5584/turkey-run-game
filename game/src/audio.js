// All sound is synthesised live with WebAudio: no audio files, no network. The
// context is created on the first user gesture, so a silent page load stays silent.
export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (ctx === null) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        ctx = new AC();
      } catch {
        ctx = null;
      }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  function tone(freq, start, duration, type, volume, slideTo) {
    const ac = ensure();
    if (ac === null || muted) return;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ac.currentTime + start);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + start + duration);
    gain.gain.setValueAtTime(0.0001, ac.currentTime + start);
    gain.gain.exponentialRampToValueAtTime(volume, ac.currentTime + start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + start + duration);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(ac.currentTime + start);
    osc.stop(ac.currentTime + start + duration + 0.05);
  }

  return {
    /** Call on the first gesture so later sounds are allowed to play. */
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
    /** The turkey's gobble: a burst of low clucks. */
    gobble() {
      for (let i = 0; i < 5; i += 1) tone(220 - i * 12, i * 0.07, 0.09, 'square', 0.08);
      tone(520, 0.36, 0.12, 'sine', 0.06, 700);
    },
    jump() {
      tone(300, 0, 0.16, 'sine', 0.09, 620);
    },
    pickup() {
      tone(660, 0, 0.09, 'sine', 0.08);
      tone(990, 0.07, 0.14, 'sine', 0.08);
    },
    hit() {
      tone(160, 0, 0.25, 'sawtooth', 0.14, 60);
      tone(90, 0, 0.3, 'square', 0.1, 45);
    },
    level() {
      tone(523, 0, 0.1, 'triangle', 0.08);
      tone(784, 0.09, 0.16, 'triangle', 0.08);
    },
    escaped() {
      [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.22, 'triangle', 0.1));
    },
    caught() {
      [392, 330, 262, 196].forEach((f, i) => tone(f, i * 0.14, 0.22, 'sawtooth', 0.08));
    },
  };
}

/* SpellCaster racing SFX kit — classic script, synthesized on the fly. */
(() => {
  'use strict';
  const MASTER = 0.16;
  let ctx, out, noise;

  function audio() {
    if (ctx && ctx.state !== 'closed') return ctx;
    const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!AC) return null;
    const c = new AC(), g = c.createGain();
    g.gain.value = MASTER;
    g.connect(c.destination);
    ctx = c; out = g; noise = null;
    return c;
  }

  // One enveloped oscillator; f0 bends toward f1 over the note.
  function tone(c, type, f0, f1, at, dur, vol) {
    const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + at;
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(1e-4, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(1e-4, t + dur);
    o.connect(g); g.connect(out);
    o.start(t); o.stop(t + dur + 0.02);
  }

  // Mellow square + triangle blend for a tiny arcade brass lead.
  function brass(c, f, at, dur, vol) {
    tone(c, 'square', f, f, at, dur, vol * 0.42);
    tone(c, 'triangle', f, f, at, dur, vol);
  }

  function seq(c, type, notes, at) {
    for (const [f, offset, dur, vol] of notes) tone(c, type, f, f, at + offset, dur, vol);
  }

  // One-shot band-pass noise swept into a whoosh, with a short engine rev.
  function whoosh(c, at) {
    if (!noise) {
      noise = c.createBuffer(1, Math.ceil(c.sampleRate * 0.6), c.sampleRate);
      const d = noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime + at;
    s.buffer = noise;
    f.type = 'bandpass';
    f.Q.value = 1.1;
    f.frequency.setValueAtTime(360, t);
    f.frequency.exponentialRampToValueAtTime(2600, t + 0.15);
    f.frequency.exponentialRampToValueAtTime(640, t + 0.5);
    g.gain.setValueAtTime(1e-4, t);
    g.gain.exponentialRampToValueAtTime(0.42, t + 0.13);
    g.gain.exponentialRampToValueAtTime(1e-4, t + 0.5);
    s.connect(f); f.connect(g); g.connect(out);
    s.start(t); s.stop(t + 0.52);
  }

  const kit = {
    start(c, t) {
      tone(c, 'sawtooth', 72, 132, t, 0.04, 0.26);
      tone(c, 'square', 88, 208, t + 0.04, 0.04, 0.16);
      tone(c, 'sawtooth', 118, 338, t + 0.08, 0.06, 0.22);
    },
    boost(c, t) {
      whoosh(c, t);
      tone(c, 'sawtooth', 68, 242, t, 0.17, 0.2);
      tone(c, 'sawtooth', 242, 156, t + 0.17, 0.32, 0.13);
      tone(c, 'triangle', 520, 1560, t + 0.02, 0.26, 0.075);
    },
    clean(c, t) {
      seq(c, 'triangle', [[1046.5, 0, 0.12, 0.25], [1318.5, 0.058, 0.12, 0.26], [1568, 0.116, 0.12, 0.27]], t);
      tone(c, 'square', 2093, 2093, t + 0.174, 0.22, 0.2);
      seq(c, 'sine', [[2637, 0.25, 0.16, 0.085], [3136, 0.31, 0.14, 0.055]], t);
    },
    fix(c, t) {
      tone(c, 'triangle', 392, 392, t, 0.17, 0.25);
      tone(c, 'sine', 196, 196, t, 0.16, 0.1);
      tone(c, 'triangle', 523.25, 523.25, t + 0.16, 0.32, 0.27);
      tone(c, 'sine', 261.63, 261.63, t + 0.16, 0.3, 0.1);
    },
    recover(c, t) {
      [[392, 0, 0.11, 0.27], [523.25, 0.085, 0.12, 0.28], [659.25, 0.17, 0.13, 0.29], [783.99, 0.26, 0.27, 0.3]]
        .forEach(([f, o, d, v]) => brass(c, f, t + o, d, v));
      tone(c, 'triangle', 1046.5, 1046.5, t + 0.36, 0.24, 0.22);
      tone(c, 'sine', 2093, 2093, t + 0.41, 0.2, 0.07);
    },
    win(c, t) {
      [[392, 0, 0.11, 0.25], [523.25, 0.104, 0.11, 0.26], [659.25, 0.208, 0.11, 0.27], [783.99, 0.312, 0.16, 0.28],
       [659.25, 0.48, 0.11, 0.25], [783.99, 0.59, 0.11, 0.27], [1046.5, 0.7, 0.34, 0.3]]
        .forEach(([f, o, d, v]) => brass(c, f, t + o, d, v));
      seq(c, 'triangle', [[523.25, 0.7, 0.36, 0.14], [659.25, 0.7, 0.35, 0.12], [783.99, 0.7, 0.34, 0.12]], t);
      tone(c, 'sine', 2093, 2093, t + 0.76, 0.28, 0.06);
    },
    finish(c, t) {
      seq(c, 'triangle', [[659.25, 0, 0.13, 0.25], [783.99, 0.11, 0.13, 0.26], [880, 0.22, 0.14, 0.26],
        [783.99, 0.34, 0.16, 0.24], [1046.5, 0.48, 0.34, 0.28]], t);
      seq(c, 'triangle', [[523.25, 0.48, 0.36, 0.12], [783.99, 0.48, 0.35, 0.1]], t);
      tone(c, 'sine', 1568, 1568, t + 0.55, 0.28, 0.045);
    }
  };

  globalThis.sfx = function sfx(name) {
    try {
      if (!Object.prototype.hasOwnProperty.call(kit, name)) return false;
      const c = audio();
      if (!c) return false;
      try {
        const p = c.state !== 'running' && c.resume && c.resume();
        if (p && p.catch) p.catch(() => {});
      } catch (_) {}
      kit[name](c, 0.012);
      return true;
    } catch (_) {
      return false;
    }
  };
})();

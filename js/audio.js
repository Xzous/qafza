// Procedural music (maqam Hijaz over a maqsum rhythm) and sound effects.
const Sound = (() => {
  let ac, master, music, timer, next = 0, step = 0, on = true, noise;
  const D = 146.83, HIJAZ = [0, 1, 4, 5, 7, 8, 10, 12, 13, 16];
  // Scale degrees, one per eighth note. -1 is a rest.
  const TUNE = [
    0, -1, 2, 1, 0, -1, 1, 2, 3, -1, 2, 3, 4, -1, -1, -1, 4, 5, 4, 3, 2, -1, 3, 2, 1, 2, 1, 0, 0, -1, -1, -1,
    7, -1, 6, 5, 4, -1, 5, 6, 7, 8, 7, 6, 5, 4, -1, -1, 4, 3, 2, 3, 4, 3, 2, 1, 2, 1, 0, 1, 0, -1, -1, -1];
  const DRUM = 'DT-TD-T-';

  function init() {
    if (ac) { ac.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ac = new AC();
    master = ac.createGain(); master.connect(ac.destination);
    music = ac.createGain(); music.gain.value = on ? .5 : 0; music.connect(master);
    noise = ac.createBuffer(1, ac.sampleRate * .3, ac.sampleRate);
    const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    next = ac.currentTime + .1;
    timer = setInterval(tick, 60);
  }
  function env(at, peak, len, out) {
    const g = ac.createGain();
    g.gain.setValueAtTime(.0001, at); g.gain.exponentialRampToValueAtTime(peak, at + .006); g.gain.exponentialRampToValueAtTime(.0001, at + len);
    g.connect(out); return g;
  }
  function tone(f, at, len, peak, type, out, to) {
    const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, at);
    if (to) o.frequency.exponentialRampToValueAtTime(to, at + len);
    o.connect(env(at, peak, len, out)); o.start(at); o.stop(at + len + .02);
  }
  function pluck(f, at) { // oud-like double course
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.connect(music);
    lp.frequency.setValueAtTime(2600, at); lp.frequency.exponentialRampToValueAtTime(500, at + .4);
    tone(f, at, .6, .2, 'sawtooth', lp); tone(f * 1.004, at + .012, .5, .13, 'triangle', lp);
  }
  function hiss(at, f, len, peak, out) {
    const s = ac.createBufferSource(), b = ac.createBiquadFilter();
    s.buffer = noise; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = 1.2;
    s.connect(b); b.connect(env(at, peak, len, out)); s.start(at); s.stop(at + len);
  }
  function tick() {
    if (ac.state !== 'running') return;
    if (next < ac.currentTime - .5) next = ac.currentTime + .05; // tab was asleep
    while (next < ac.currentTime + .2) {
      const n = TUNE[step % TUNE.length], d = DRUM[step % 8];
      if (n >= 0) pluck(D * 2 ** (HIJAZ[n] / 12), next);
      if (step % 16 === 0) tone(D / 2, next, 1.8, .16, 'triangle', music);
      if (d === 'D') tone(130, next, .22, .5, 'sine', music, 60);
      if (d === 'T') hiss(next, 3200, .07, .28, music);
      step++; next += .235;
    }
  }
  const fx = {
    jump: t => tone(300, t, .13, .13, 'square', master, 520),
    bounce: t => tone(170, t, .32, .3, 'triangle', master, 700),
    coin: t => { tone(988, t, .09, .13, 'square', master); tone(1319, t + .08, .22, .13, 'square', master); },
    die: t => { tone(360, t, .4, .22, 'sawtooth', master, 70); hiss(t, 900, .25, .25, master); },
    check: t => [0, 4, 7, 12].forEach((s, i) => tone(D * 2 * 2 ** (s / 12), t + i * .08, .35, .18, 'triangle', master)),
    win: t => [0, 4, 5, 7, 12, 7, 12, 16].forEach((s, i) => tone(D * 2 * 2 ** (s / 12), t + i * .13, .5, .2, 'triangle', master)),
    crumble: t => hiss(t, 500, .22, .3, master)
  };
  return {
    init, play: n => { if (ac && ac.state === 'running') fx[n](ac.currentTime); },
    setMusic(v) { on = v; if (ac) music.gain.value = v ? .5 : 0; }
  };
})();

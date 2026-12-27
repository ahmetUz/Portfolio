/* ================= SON : tout est fabriqué ici, aucun fichier ================= */
const SON = { on: true, c: null, m: null, r: null, ca: 0 };
function reveiller() {
  if (SON.c || !SON.on) return;
  const A = window.AudioContext || window.webkitAudioContext;
  if (!A) return;
  try {
    const c = (SON.c = new A()),
      m = (SON.m = c.createGain()),
      k = c.createDynamicsCompressor();
    m.gain.value = 0;
    m.connect(k);
    k.connect(c.destination);
    m.gain.linearRampToValueAtTime(0.75, c.currentTime + 1.2);
    const n = (c.sampleRate * 1.5) | 0,
      b = c.createBuffer(2, n, c.sampleRate);
    for (let h = 0; h < 2; h++) {
      const d = b.getChannelData(h);
      let p = 0;
      for (let i = 0; i < n; i++) {
        const u = i / n;
        p += (Math.random() * 2 - 1 - p) * (0.55 - 0.42 * u);
        d[i] = p * Math.pow(1 - u, 3.2);
      }
    }
    SON.r = c.createConvolver();
    SON.r.buffer = b;
    const rg = c.createGain();
    rg.gain.value = 0.55;
    SON.r.connect(rg);
    rg.connect(m);
    // la nappe : le calme de l'atelier, le soir
    const f = c.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 260;
    f.Q.value = 0.6;
    const g = c.createGain();
    g.gain.value = 0.013;
    f.connect(g);
    g.connect(m);
    g.connect(SON.r);
    SON.f = f;
    for (const [h, v, d] of [
      [73.4, 1, 0],
      [110, 0.55, 4],
      [146.8, 0.28, -5],
      [220, 0.1, 3],
    ]) {
      const o = c.createOscillator(),
        q = c.createGain();
      o.type = h < 100 ? 'sine' : 'triangle';
      o.frequency.value = h;
      o.detune.value = d;
      q.gain.value = v;
      o.connect(q);
      q.connect(f);
      o.start();
    }
    const w = c.createBuffer(1, c.sampleRate * 2, c.sampleRate),
      wd = w.getChannelData(0);
    let p = 0;
    for (let i = 0; i < wd.length; i++) {
      p += (Math.random() * 2 - 1 - p) * 0.06;
      wd[i] = p * 2.2;
    }
    SON.br = w;
    const s = c.createBufferSource(),
      sg = c.createGain();
    s.buffer = w;
    s.loop = true;
    sg.gain.value = 0.026;
    s.connect(sg);
    sg.connect(m);
    s.start();
  } catch (e) {
    SON.c = null;
  }
}
const jouer = (f) => {
  if (SON.c && SON.on && SON.c.state !== 'closed' && !SON.muet)
    try {
      f(SON.c, SON.c.currentTime);
    } catch (e) {}
};
const env = (c, t, v, a, d, vers = [SON.m, SON.r]) => {
  const g = c.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(v, t + a);
  g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
  for (const x of vers) g.connect(x);
  return g;
};
const GAMME = [293.7, 349.2, 392, 440, 523.3, 587.3, 698.5];
/* une goutte : la hauteur grimpe très vite */
const sGoutte = (f = 600, v = 0.16, r = 0) =>
  jouer((c, t) => {
    t += r;
    const o = c.createOscillator(),
      g = env(c, t, v, 0.003, 0.2);
    o.frequency.setValueAtTime(f * 0.55, t);
    o.frequency.exponentialRampToValueAtTime(f * 1.55, t + 0.075);
    o.connect(g);
    o.start(t);
    o.stop(t + 0.3);
  });
const sNote = (i, v = 0.07, r = 0, d = 2.2) =>
  jouer((c, t) => {
    t += r;
    const f = GAMME[((i % 7) + 7) % 7] * (i > 6 ? 2 : 1);
    for (const [h, k] of [
      [1, 1],
      [2, 0.22],
      [3.01, 0.07],
    ]) {
      const o = c.createOscillator(),
        g = env(c, t, v * k, 0.012, d / h);
      o.frequency.value = f * h;
      o.connect(g);
      o.start(t);
      o.stop(t + d + 0.1);
    }
  });
const bruit = (f0, f1, v, d, q = 0.8, ty = 'bandpass', r = 0) =>
  jouer((c, t) => {
    t += r;
    const s = c.createBufferSource(),
      b = c.createBuffer(1, Math.ceil(c.sampleRate * d), c.sampleRate),
      x = b.getChannelData(0);
    let k = 1;
    for (let i = 0; i < x.length; i++) {
      if (i % 90 === 0) k = ty === 'bandpass' ? Math.random() ** 2 * 1.6 : 1;
      x[i] = (Math.random() * 2 - 1) * k;
    }
    s.buffer = b;
    const f = c.createBiquadFilter();
    f.type = ty;
    f.Q.value = q;
    f.frequency.setValueAtTime(f0, t);
    f.frequency.exponentialRampToValueAtTime(f1, t + d);
    const g = env(c, t, v, 0.01, d);
    s.connect(f);
    f.connect(g);
    s.start(t);
  });
const sPapier = (v = 0.1, d = 0.32) => bruit(2600 + Math.random() * 900, 5200, v, d, 0.7),
  sPlouf = (v = 0.3) => {
    bruit(900, 160, v, 0.75, 0.7, 'lowpass');
    sGoutte(230, v * 0.7, 0.02);
    sGoutte(420, v * 0.35, 0.12);
  },
  sClic = () => {
    bruit(3800, 1800, 0.2, 0.05, 1.2);
    bruit(900, 500, 0.14, 0.08, 1, 'bandpass', 0.03);
  };
/* sa voix : un petit fredonnement */
const sVoix = (n = [0, 2], v = 0.075) =>
  jouer((c, t) => {
    const o = c.createOscillator(),
      f = c.createBiquadFilter(),
      g = c.createGain(),
      l = c.createOscillator(),
      lg = c.createGain();
    o.type = 'triangle';
    f.type = 'bandpass';
    f.frequency.value = 520;
    f.Q.value = 1.1;
    l.frequency.value = 5.2;
    lg.gain.value = 3.5;
    l.connect(lg);
    lg.connect(o.frequency);
    g.gain.setValueAtTime(0, t);
    n.forEach((k, i) => {
      const h = GAMME[k % 7] * 0.5,
        a = t + i * 0.2;
      i ? o.frequency.linearRampToValueAtTime(h, a) : o.frequency.setValueAtTime(h, a);
      g.gain.linearRampToValueAtTime(v * (i % 2 ? 0.8 : 1), a + 0.05);
    });
    const e = t + n.length * 0.2;
    g.gain.linearRampToValueAtTime(0, e + 0.22);
    o.connect(f);
    f.connect(g);
    g.connect(SON.m);
    g.connect(SON.r);
    o.start(t);
    l.start(t);
    o.stop(e + 0.3);
    l.stop(e + 0.3);
  });
function volume(on) {
  SON.on = on;
  if (on) {
    reveiller();
    SON.c?.resume?.();
    SON.m?.gain.linearRampToValueAtTime(0.75, SON.c.currentTime + 0.4);
  } else if (SON.c) {
    SON.m.gain.cancelScheduledValues(SON.c.currentTime);
    SON.m.gain.setTargetAtTime(0, SON.c.currentTime, 0.08);
  }
}

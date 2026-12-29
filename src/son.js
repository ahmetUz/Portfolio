/* ================= SON : l'ambiance du tunnel est une boucle ; tout le reste est fabriqué ici ================= */
/* debut, duree : la boucle, en secondes. Le fichier déborde un peu de chaque côté, pour un raccord inaudible */
const BOUCLE = { debut: 0.25, duree: 48, force: 0.4 };
/* p : la présence, un volume à part qui s'efface quand on quitte la page et remonte quand on revient */
const SON = { on: true, c: null, m: null, r: null, a: null, p: null, essai: -1e9, bloque: false };
/* dans la chambre, on entend le tunnel de loin, étouffé dans l'ordi ; il s'ouvre quand on entre */
function sLieu(vite = 0.9) {
  if (!SON.a) return;
  const dehors = scene === 'haut',
    t = SON.c.currentTime;
  SON.a.f.frequency.setTargetAtTime(dehors ? 420 : 9000, t, vite);
  SON.a.g.gain.setTargetAtTime(BOUCLE.force * (dehors ? 0.45 : 1), t, vite);
}
/* l'écho et la boucle se préparent pendant le chargement : au premier toucher, il n'y a plus qu'à les copier */
const SOUFFLE = { r: [], b: null };
function preparerSon() {
  if (SOUFFLE.b) return;
  const n = 72000; // une seconde et demie à 48 kHz
  for (let h = 0; h < 2; h++) {
    const d = (SOUFFLE.r[h] = new Float32Array(n));
    let p = 0;
    for (let i = 0; i < n; i++) {
      const u = i / n;
      // un écho sombre : les aigus s'éteignent d'abord, sans souffle
      p += (Math.random() * 2 - 1 - p) * (0.2 - 0.15 * u);
      d[i] = p * Math.pow(1 - u, 3.2) * Math.min(1, i / 400);
    }
  }
  const b = atob(AMBIANCE),
    o = (SOUFFLE.b = new Uint8Array(b.length));
  for (let i = 0; i < b.length; i++) o[i] = b.charCodeAt(i);
}
function ambiance(c, m) {
  c.decodeAudioData(
    SOUFFLE.b.buffer.slice(0),
    (buffer) => {
      if (c !== SON.c) return; // le moteur a été refait entre-temps
      const s = c.createBufferSource(),
        f = c.createBiquadFilter(),
        g = c.createGain();
      Object.assign(s, { buffer, loop: true, loopStart: BOUCLE.debut, loopEnd: BOUCLE.debut + BOUCLE.duree });
      f.type = 'lowpass';
      f.frequency.value = 420;
      g.gain.value = 0;
      s.connect(f);
      f.connect(g);
      g.connect(m);
      s.start(0, BOUCLE.debut);
      SON.a = { f, g };
      sLieu();
    },
    () => {},
  );
}
function reveiller() {
  if (SON.c || !SON.on) return;
  const A = window.AudioContext || window.webkitAudioContext;
  if (!A) return;
  try {
    preparerSon();
    const c = (SON.c = new A({ latencyHint: 'balanced' })),
      m = (SON.m = c.createGain()),
      k = c.createDynamicsCompressor(),
      p = (SON.p = c.createGain());
    SON.essai = performance.now();
    m.gain.value = 0;
    m.connect(k);
    k.connect(p);
    p.connect(c.destination);
    m.gain.linearRampToValueAtTime(0.75, c.currentTime + 1.2);
    const n = (c.sampleRate * 1.5) | 0,
      b = c.createBuffer(2, n, c.sampleRate);
    for (let h = 0; h < 2; h++) b.copyToChannel(SOUFFLE.r[h].subarray(0, n), h);
    SON.r = c.createConvolver();
    SON.r.buffer = b;
    const rg = c.createGain();
    rg.gain.value = 0.55;
    SON.r.connect(rg);
    rg.connect(m);
    ambiance(c, m);
  } catch (e) {
    SON.c = null;
  }
}
/* on quitte la page : le son s'efface en un clin d'œil, puis le moteur s'arrête. L'arrêter net ferait claquer le haut-parleur */
let dodo = 0;
function presence(v, d) {
  const g = SON.p.gain,
    t = SON.c.currentTime;
  g.cancelScheduledValues(t);
  g.setValueAtTime(g.value, t);
  g.linearRampToValueAtTime(v, t + d);
}
function partirSon() {
  const c = SON.c;
  if (!c || c.state !== 'running') return;
  presence(0, 0.05);
  clearTimeout(dodo);
  dodo = setTimeout(() => document.hidden && c === SON.c && c.suspend().catch(() => {}), 160);
}
/* on revient : il repart. Un téléphone peut refuser tant qu'on n'a pas touché l'écran : le toucher suivant réessaie,
   et si le moteur ne répond toujours pas, on le refait */
function revenirSon(geste) {
  if (!SON.on || !SON.c || document.hidden) return;
  if (geste && SON.bloque) {
    SON.c.close().catch(() => {});
    SON.c = SON.a = null;
    SON.bloque = false;
    return reveiller();
  }
  const c = SON.c,
    t = c.currentTime;
  clearTimeout(dodo);
  presence(1, 0.5);
  if (geste) SON.essai = performance.now();
  if (c.state !== 'running') c.resume().catch(() => {});
  setTimeout(() => {
    if (c === SON.c && SON.on && !document.hidden && c.currentTime === t && (geste || c.state === 'running'))
      SON.bloque = true;
  }, 900);
}
document.addEventListener('visibilitychange', () => (document.hidden ? partirSon() : revenirSon()));
addEventListener('pagehide', partirSon);
addEventListener('pageshow', (e) => e.persisted && revenirSon());
/* le son attend le premier geste : les navigateurs l'exigent. Au doigt, seul le moment où l'on relâche compte */
for (const t of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'])
  addEventListener(
    t,
    () => {
      if (!SON.c) reveiller();
      else if (SON.bloque || SON.c.state !== 'running') revenirSon(true);
    },
    { capture: true, passive: true },
  );
/* un lien mail ou l'agenda ouvre une autre application : au doigt, on baisse le son avant que le téléphone ne le coupe */
addEventListener(
  'click',
  (e) => {
    if (!e.target.closest?.('a[href^="mailto:"],a[target="_blank"]') || !matchMedia('(pointer:coarse)').matches) return;
    partirSon();
    setTimeout(() => revenirSon(), 1500); // finalement, on est resté sur la page
  },
  true,
);

/* moteur arrêté : on ne joue rien, sinon tous les bruitages partiraient d'un coup au retour */
const jouer = (f) => {
  if (
    SON.c &&
    SON.on &&
    !SON.muet &&
    (SON.c.state === 'running' || (SON.c.state === 'suspended' && performance.now() - SON.essai < 600))
  )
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
    for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1;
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
const sPlouf = (v = 0.3) => {
    bruit(900, 160, v, 0.75, 0.7, 'lowpass');
    sGoutte(230, v * 0.7, 0.02);
    sGoutte(420, v * 0.35, 0.12);
  },
  sClic = () => {
    bruit(3800, 1800, 0.2, 0.05, 1.2);
    bruit(900, 500, 0.14, 0.08, 1, 'bandpass', 0.03);
  };
/* sa voix : un petit fredonnement */
const sVoix = (n = [0, 2], v = 0.075) => {
  E.notes = calme ? 0 : n.length; // sa couronne frémit en même temps, même quand le son est coupé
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
};
function volume(on) {
  SON.on = on;
  if (on) {
    reveiller();
    if (!SON.c) return;
    revenirSon(true);
    SON.m.gain.cancelScheduledValues(SON.c.currentTime);
    SON.m.gain.setTargetAtTime(0.75, SON.c.currentTime, 0.15);
  } else if (SON.c) {
    SON.m.gain.cancelScheduledValues(SON.c.currentTime);
    SON.m.gain.setTargetAtTime(0, SON.c.currentTime, 0.08);
  }
}

/* ================= MOTEUR D'IMAGE ================= */
const $ = (i) => document.getElementById(i),
  calme = matchMedia('(prefers-reduced-motion:reduce)').matches,
  cv = $('c'),
  PI = Math.PI;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)),
  mix = (a, b, t) => a + (b - a) * t,
  ss = (a, b, x) => {
    const t = clamp((x - a) / (b - a));
    return t * t * (3 - 2 * t);
  };
let gr = 20261;
const rnd = () => {
    gr = (gr * 1664525 + 1013904223) >>> 0;
    return gr / 4294967296;
  },
  rr = (a, b) => a + (b - a) * rnd();
const gl = cv.getContext('webgl2', {
  antialias: false,
  alpha: false,
  depth: false,
  powerPreference: 'high-performance',
});
/* Windows prépare les images autrement que les autres : voir « Windows » dans shaders.js */
const DX = /Win/.test(navigator.platform || navigator.userAgent);
const P = {};
let W_ = 1,
  H_ = 1,
  cw = 1,
  ch = 1,
  asp = 1;
const prog = (vs, fs) => {
  const p = gl.createProgram();
  for (const [t, s] of [
    [gl.VERTEX_SHADER, vs],
    [gl.FRAGMENT_SHADER, fs],
  ]) {
    const h = gl.createShader(t);
    gl.shaderSource(h, s);
    gl.compileShader(h);
    gl.attachShader(p, h);
    p[t] = h;
  }
  gl.linkProgram(p);
  return p;
};
const finir = (p) => {
  if (!gl.getProgramParameter(p, gl.LINK_STATUS))
    throw Error(
      (gl.getShaderInfoLog(p[gl.VERTEX_SHADER]) || '') +
        (gl.getShaderInfoLog(p[gl.FRAGMENT_SHADER]) || '') +
        gl.getProgramInfoLog(p),
    );
  const u = {},
    a = {};
  for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
    const f = gl.getActiveUniform(p, i);
    u[f.name.replace('[0]', '')] = { l: gl.getUniformLocation(p, f.name), t: f.type };
  }
  for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_ATTRIBUTES); i++) {
    const n = gl.getActiveAttrib(p, i).name;
    a[n] = gl.getAttribLocation(p, n);
  }
  return { p, u, a };
};
const COMMUN = { TN: null };
function uni(k, ...L) {
  const { p, u } = P[k];
  gl.useProgram(p);
  let n = 0;
  if (u.TN) L.push(COMMUN);
  for (const U of L)
    for (const i in U) {
      const f = u[i];
      if (!f) continue;
      const v = U[i],
        l = f.l;
      switch (f.t) {
        case gl.SAMPLER_2D:
          gl.activeTexture(gl.TEXTURE0 + n);
          gl.bindTexture(gl.TEXTURE_2D, v);
          gl.uniform1i(l, n++);
          break;
        case gl.INT:
          gl.uniform1i(l, v);
          break;
        case gl.FLOAT:
          v.length ? gl.uniform1fv(l, v) : gl.uniform1f(l, v);
          break;
        case gl.FLOAT_VEC2:
          gl.uniform2fv(l, v);
          break;
        case gl.FLOAT_VEC3:
          gl.uniform3fv(l, v);
          break;
        case gl.FLOAT_VEC4:
          gl.uniform4fv(l, v);
          break;
        case gl.FLOAT_MAT3:
          gl.uniformMatrix3fv(l, false, v);
      }
    }
}
const buf = (d, m = gl.STATIC_DRAW) => {
  const b = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, b);
  gl.bufferData(gl.ARRAY_BUFFER, d, m);
  return b;
};
const vao = (k, L) => {
  const v = gl.createVertexArray();
  gl.bindVertexArray(v);
  for (const [n, b, s, st = 0, of = 0] of L) {
    const l = P[k].a[n];
    if (l == null || l < 0) continue;
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.enableVertexAttribArray(l);
    gl.vertexAttribPointer(l, s, gl.FLOAT, false, st * 4, of * 4);
  }
  gl.bindVertexArray(null);
  return v;
};
/* une image de travail : texture + cadre */
function cible(w, h, fi, f, t, fil = gl.LINEAR, o = null) {
  if (o && o.w === w && o.h === h) return o;
  if (o) {
    gl.deleteTexture(o.t);
    gl.deleteFramebuffer(o.f);
    if (o.d) gl.deleteRenderbuffer(o.d);
  }
  const x = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, x);
  gl.texImage2D(gl.TEXTURE_2D, 0, fi, w, h, 0, f, t, null);
  for (const [a, b] of [
    [gl.TEXTURE_MIN_FILTER, fil],
    [gl.TEXTURE_MAG_FILTER, fil],
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
  ])
    gl.texParameteri(gl.TEXTURE_2D, a, b);
  const b = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, b);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, x, 0);
  return { t: x, f: b, w, h };
}
const T_ = {};
let flott = false;
/* deux tailles : cw x ch, ce qu'on affiche (toujours fin) ; iw x ih, ce qu'on calcule (selon la machine).
   Entre les deux, chaque image est décalée d'une fraction de point et s'ajoute aux précédentes : la finesse se reconstruit. */
const TACTILE = matchMedia('(pointer:coarse)').matches;
/* mp : millions de points calculés par image. pas : ms entre deux images. beau : en dessous, on préfère la netteté à la cadence.
   part : ce que la carte peut prendre de ce temps ; un téléphone garde de la marge, sinon il chauffe et ralentit.
   dens : points d'écran par point de page, au plus. tot : la plus grande finesse prévue, qui fixe la taille des images de travail.
   Une image coûte a ms, plus b ms par million de points calculés (voir finesse.js). */
const FIN = {
  mp: 0.5,
  min: TACTILE ? 0.24 : 0.45,
  max: TACTILE ? 1.5 : 2.9,
  beau: TACTILE ? 0.36 : 0.55,
  part: TACTILE ? 0.62 : 0.8,
  plafond: 9,
  pas: 16.7,
  dens: TACTILE ? 2.2 : 2.5,
  tot: 0.75,
  a: 1,
  b: 10,
};
let iw = 1,
  ih = 1,
  nim = 0,
  nba = 0; // nba : images déjà rassemblées
const REMPLI = { r: [1, 1], c: [1, 1], v: [1, 1] }; // la part remplie du reflet, du premier lancer et du mouvement
const CP = [0, 0, 0, 0, 0];
/* la taille de la page. Seul un vrai changement d'écran la fait relire (voir cadrerTout) : sur un iPhone, le clavier fait croire
   que la fenêtre a rétréci. L'image est posée en pixels, comme les textes : la barre en verre et ce qu'on y écrit ne se séparent pas */
function mesurerFenetre() {
  W_ = innerWidth;
  H_ = innerHeight;
  asp = W_ / H_;
  cv.style.width = W_ + 'px';
  cv.style.height = H_ + 'px';
}
function taille(mp = FIN.mp) {
  const d = Math.min(devicePixelRatio || 1, FIN.dens, Math.sqrt(3e6 / (W_ * H_)));
  cw = Math.max(2, Math.round(W_ * d));
  ch = Math.max(2, Math.round(H_ * d));
  if (cv.width !== cw || cv.height !== ch) {
    cv.width = cw;
    cv.height = ch;
  }
  // les images de travail sont faites pour la plus grande finesse prévue. Ensuite, on en remplit une part :
  // changer de finesse ne recrée rien, donc rien ne saute au milieu d'une action
  const part = (m) => {
      const q = Math.min(1, Math.sqrt((m * 1e6) / (cw * ch)));
      return [Math.max(2, Math.round(cw * q)), Math.max(2, Math.round(ch * q))];
    },
    [tw, th] = part(Math.max(mp, FIN.tot)),
    en = (w, h, k) => [Math.ceil(w / k), Math.ceil(h / k)];
  [iw, ih] = part(mp);
  REMPLI.r = en(iw, ih, 2.6);
  REMPLI.c = en(iw, ih, 4);
  REMPLI.v = en(iw, ih, 2);
  T_.c = cible(
    ...en(tw, th, 4),
    flott ? gl.RGBA16F : gl.RGBA8,
    gl.RGBA,
    flott ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE,
    gl.NEAREST,
    T_.c,
  );
  const prof = (k, w, h, f) => {
    if (T_[k] && T_[k].w === w && T_[k].h === h) return;
    T_[k] = cible(w, h, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, gl.LINEAR, T_[k]);
    const b = gl.createRenderbuffer();
    gl.bindRenderbuffer(gl.RENDERBUFFER, b);
    gl.renderbufferStorage(gl.RENDERBUFFER, f, w, h);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, b);
    T_[k].d = b;
  };
  prof('r', ...en(tw, th, 2.6), gl.DEPTH_COMPONENT16);
  // la profondeur de l'image se relit ensuite, pour suivre le mouvement : c'est une texture
  if (!T_.s || T_.s.w !== tw || T_.s.h !== th) {
    if (T_.s) gl.deleteTexture(T_.s.z);
    T_.s = cible(tw, th, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, gl.LINEAR, T_.s);
    const z = (T_.s.z = gl.createTexture());
    gl.bindTexture(gl.TEXTURE_2D, z);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, tw, th, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
    for (const [a, b] of [
      [gl.TEXTURE_MIN_FILTER, gl.NEAREST],
      [gl.TEXTURE_MAG_FILTER, gl.NEAREST],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    ])
      gl.texParameteri(gl.TEXTURE_2D, a, b);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, z, 0);
  }
  T_.v = cible(...en(tw, th, 2), flott ? gl.RG16F : gl.RG8, gl.RG, flott ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE, gl.NEAREST, T_.v);
  for (const k of ['h0', 'h1']) {
    const a = T_[k];
    T_[k] = cible(cw, ch, gl.RGB10_A2, gl.RGBA, gl.UNSIGNED_INT_2_10_10_10_REV, gl.LINEAR, a);
    if (a !== T_[k]) {
      nba = 0;
      RM.cle = '';
    }
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
}
const halton = (i, b) => {
    let f = 1,
      r = 0;
    while (i > 0) {
      f /= b;
      r += f * (i % b);
      i = Math.floor(i / b);
    }
    return r;
  },
  jeter = (...a) => gl.invalidateFramebuffer(gl.FRAMEBUFFER, a);
/* rassembler, puis afficher un peu plus net */
function rassembler(j) {
  const N = [C.x, C.y, C.z - avz, C.shx, C.sh],
    b =
      (Math.hypot(
        (N[0] - CP[0]) * 0.3,
        (N[1] - CP[1]) * 0.3,
        (N[2] - CP[2]) * 0.06,
        N[3] - CP[3],
        N[4] - CP[4],
      ) *
        ih) /
      2;
  N.forEach((v, i) => (CP[i] = v));
  gl.disable(gl.BLEND);
  gl.disable(gl.DEPTH_TEST);
  gl.viewport(0, 0, cw, ch);
  gl.bindFramebuffer(gl.FRAMEBUFFER, T_.h1.f);
  RM.cle = ''; // la chambre rangée là est effacée
  jeter(gl.COLOR_ATTACHMENT0);
  uni('ras', {
    N: T_.s.t,
    H: T_.h0.t,
    MV: T_.v.t,
    sm_: REMPLI.v,
    jt: j,
    si: [iw, ih],
    nb: nba,
    amin: clamp(0.075 * Math.pow(FIN.pas / 16.7, 0.55) + 0.06 * b, 0, 0.5),
    time: T % 60,
  });
  gl.bindVertexArray(V.ras);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  [T_.h0, T_.h1] = [T_.h1, T_.h0];
  nba = Math.min(99, nba + 1);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  uni('net', { N: T_.h0.t, net_: iw < cw * 0.98 ? 0.42 : 0.24, time: T % 60 });
  gl.bindVertexArray(V.net);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}

/* l'eau : 18 x 27 mètres de surface simulée */
const DOM = [-9, -17, 18, 27],
  EW = 224,
  EH = 336,
  TX = [1 / EW, 1 / EH],
  SP = new Float32Array(48),
  SD = new Float32Array(24);
/* avz : les mètres parcourus dans le tunnel (voir traversee.js). eauZ : ceux que l'eau a déjà rattrapés, par points entiers */
let avz = 0,
  eauZ = 0,
  ie = 0,
  isd = 0,
  eau = [];
const domEau = () => [DOM[0], DOM[1] + avz - eauZ, DOM[2], DOM[3]];
const onde = (x, z, r, f) => {
    SP.set([x, z, r, f], ie * 4);
    ie = (ie + 1) % 12;
  },
  teinte = (x, z, r, f) => {
    SD.set([x, z, r, f], isd * 4);
    isd = (isd + 1) % 6;
  }; // f>0 lait, f<0 encre
function pasEau(dt, t) {
  if (!flott) return;
  gl.disable(gl.BLEND);
  gl.disable(gl.DEPTH_TEST);
  gl.viewport(0, 0, EW, EH);
  const n = clamp(Math.round(dt * 120), 1, 5),
    pt = DOM[3] / EH,
    k = Math.floor((avz - eauZ) / pt);
  eauZ += k * pt;
  const dom = domEau();
  for (let i = 0; i < n; i++) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, eau[1].f);
    jeter(gl.COLOR_ATTACHMENT0);
    uni('fond', {
      T: eau[0].t,
      tx: TX,
      dom,
      dec: i ? 0 : -k / EH,
      sp: SP,
      sd: SD,
      dt: 1 / 120,
      dte: i === n - 1 ? n / 120 : 0,
      time: t,
    });
    gl.bindVertexArray(V.fond);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    eau.reverse();
  }
  SP.fill(0);
  SD.fill(0);
}
let V = {};
/* la chambre : ses images se décodent pendant qu'on écrit sur la feuille */
const PLQ = {};
function plaque(k, src) {
  return new Promise((ok, ko) => {
    const i = new Image();
    i.onerror = ko;
    i.onload = () => {
      const t = (PLQ[k] = gl.createTexture());
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB8, gl.RGB, gl.UNSIGNED_BYTE, i);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.BROWSER_DEFAULT_WEBGL);
      gl.generateMipmap(gl.TEXTURE_2D);
      for (const [a, b] of [
        [gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR],
        [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
        [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
        [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
      ])
        gl.texParameteri(gl.TEXTURE_2D, a, b);
      ok();
    };
    i.src = src;
  });
}
/* un téléphone tenu droit a sa propre image, plus serrée ; l'autre se charge après, s'il se couche */
const plaques = (v) =>
    Promise.all(
      Object.keys(PLAQUES)
        .filter((k) => !PLQ[k] && (!v || v.includes(k[0])))
        .map((k) => plaque(k, PLAQUES[k])),
    ),
  droit = () => innerWidth / innerHeight < 0.7 && !!PLAQUES.pf;
/* Sous Windows, chaque sculpture des projets a son petit programme, et le géant arrive en deux fois : seul d'abord, pour qu'on puisse
   entrer, puis avec tout ce qu'il devient. Il faut pour ça que le navigateur prépare en parallèle ; sinon la page se figerait
   pendant la visite, et le géant complet vient tout de suite */
const enDeux = () => DX && !!gl.getExtension('KHR_parallel_shader_compile');
let complet = false; // tant que c'est faux, ce qu'il devient (maison, oiseau, horloge...) attend sous l'eau
/* la chambre d'abord ; tout le reste se prépare pendant qu'on la regarde */
const LOURD = () => ({
  ras: [VS, FRAS],
  net: [VS, FNET],
  mou: [VS, FMOU],
  gly: [VGLY, FGLY],
  lieu: [VS, FLIEU],
  etr: [VETR, enDeux() ? seule(FETR, 0) : FETR],
  ...Object.fromEntries(SCULPTEES().map(([k, fs]) => [k, [VETR, fs]])), // voir sculptures.js
  fond: [VS, FOND],
  bil: [VBIL, FBIL],
  pou: [VPOU, FPOU],
  voi: [VS, FVOI],
  ver: [VQUA, FVER],
});
/* 128 x 128 nombres au hasard, qui se répètent : la matière de la pierre, de l'eau et de l'encre */
function grains() {
  const N = 128,
    V_ = new Uint8Array(N * N),
    d = new Uint8Array(N * N * 2);
  let g = 7919;
  for (let i = 0; i < V_.length; i++) {
    g = (Math.imul(g, 1664525) + 1013904223) >>> 0;
    V_[i] = g >>> 24;
  }
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      d[(y * N + x) * 2] = V_[y * N + x];
      d[(y * N + x) * 2 + 1] = V_[((y + 17) % N) * N + ((x + 37) % N)];
    }
  const t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG8, N, N, 0, gl.RG, gl.UNSIGNED_BYTE, d);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  return t;
}
let tri, car;
function installerPiece() {
  COMMUN.TN = grains();
  flott = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'));
  tri = buf(new Float32Array([-1, -1, 3, -1, -1, 3]));
  car = buf(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]));
  P.chb = finir(prog(VS, FCHB));
  V.chb = vao('chb', [['q', tri, 2]]);
  V.rien = gl.createTexture();
  mesurerFenetre();
  taille();
  return plaques(droit() ? 'pb' : 'ab');
}
const souffler = (ms = 0) => new Promise((r) => setTimeout(r, ms));
async function installerMonde(avance) {
  const K = gl.getExtension('KHR_parallel_shader_compile'),
    S = LOURD(),
    noms = Object.keys(S),
    poids = (k) => ({ etr: 6, lieu: 3 })[k] || 1,
    total = noms.reduce((s, k) => s + poids(k), 0),
    L = {};
  for (const k of noms) L[k] = prog(...S[k]);
  // la carte prépare les images en parallèle : on suit où elle en est, sans figer la page
  // le plus long finit seul : la barre avance encore un peu, pour ne jamais sembler bloquée
  for (const debut = performance.now(); K; ) {
    const faits = noms.filter((k) => gl.getProgramParameter(L[k], K.COMPLETION_STATUS_KHR)),
      t = performance.now() - debut,
      s = Math.max(faits.reduce((s, k) => s + poids(k), 0) / total, 0.6 * (1 - Math.exp(-t / 1800)));
    avance(s + (1 - s) * 0.8 * (1 - Math.exp(-t / 9000)));
    if (faits.length === noms.length) break;
    await souffler(50);
  }
  let fait = 0;
  for (const k of noms) {
    if (!K) await souffler(20);
    P[k] = finir(L[k]);
    if (!K) avance((fait += poids(k)) / total);
  }
  monter();
  complet = !enDeux();
}
/* la suite, pendant la visite : le géant complet */
async function completer() {
  if (complet && PRES.ok) return;
  const K = gl.getExtension('KHR_parallel_shader_compile');
  if (!K && DX) return; // sans préparation en parallèle, la page se figerait trop longtemps
  // la version habituelle, puis l'autre si la carte ne sait pas la dessiner : voir presence.js
  for (const fs of PRES.ok ? [() => FETR, AUTRE] : [AUTRE]) {
    const p = prog(VETR, fs());
    while (K && !gl.getProgramParameter(p, K.COMPLETION_STATUS_KHR)) await souffler(200);
    // la première image d'un programme neuf peut accrocher : on attend un moment calme, sans attendre toujours
    for (let i = 0; i < 40 && TL.length; i++) await souffler(150);
    const avant = [P.etr, V.etr];
    try {
      P.etr = finir(p);
      V.etr = vao('etr', [['q', car, 2]]);
      if (!estLa()) throw Error('le géant ne se dessine pas avec ce programme');
      gl.deleteProgram(avant[0].p);
      PRES.ok = complet = true;
      return;
    } catch (e) {
      // il garde le programme d'avant : mieux vaut un géant sans ses sculptures que pas de géant du tout
      console.warn(e);
      [P.etr, V.etr] = avant;
      gl.deleteProgram(p);
    }
  }
}
function monter() {
  for (const k of ['lieu', 'fond', 'voi', 'ras', 'net', 'mou']) V[k] = vao(k, [['q', tri, 2]]);
  for (const k of ['etr', 'bil', 'ver', ...SCULPTEES().map(([k]) => k)]) V[k] = vao(k, [['q', car, 2]]);
  V.vide = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, V.vide);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, 1, 1, 0, gl.RED, gl.FLOAT, new Float32Array([50]));
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  if (flott) eau = [0, 1].map(() => cible(EW, EH, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT));
  else eau = [0, 1].map(() => cible(4, 4, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE));
  for (const e of eau) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, e.f);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
  }
  const n = 130,
    d = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) d.set([rr(-5, 5), rr(0.2, 6.6), rr(-9, 5), rr(0.1, 0.5)], i * 4);
  V.bP = buf(d, gl.DYNAMIC_DRAW);
  V.dP = d;
  V.nP = n;
  V.pou = vao('pou', [['aB', V.bP, 4]]);

  // les caractères qui tombent : un petit carré répété
  V.nG = NG;
  V.dG = new Float32Array(NG * 8);
  V.bG = buf(V.dG, gl.DYNAMIC_DRAW);
  V.gly = vao('gly', [
    ['q', car, 2],
    ['gP', V.bG, 4, 8, 0],
    ['gC', V.bG, 4, 8, 4],
  ]);
  gl.bindVertexArray(V.gly);
  for (const n of ['gP', 'gC']) {
    const l = P.gly.a[n];
    if (l >= 0) gl.vertexAttribDivisor(l, 1);
  }
  gl.bindVertexArray(null);
}
const NG = 260;

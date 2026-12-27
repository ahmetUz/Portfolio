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
const P = {};
let W_ = 1,
  H_ = 1,
  cw = 1,
  ch = 1,
  asp = 1,
  qual = 1;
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
function uni(k, ...L) {
  const { p, u } = P[k];
  gl.useProgram(p);
  let n = 0;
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
let iw = 1,
  ih = 1,
  nim = 0,
  nba = 0,
  fin_ = 2.5; // nba : images déjà rassemblées ; fin_ : points d'écran par point de page, au plus
const CP = [0, 0, 0, 0, 0],
  qmin = () => Math.min(1, (0.72 * W_) / cw),
  qmax = () => (TACTILE ? Math.min(1, Math.sqrt(1.25e6 / (cw * ch))) : 1);
function taille(q = 0) {
  W_ = innerWidth;
  H_ = innerHeight;
  asp = W_ / H_;
  const d = Math.min(devicePixelRatio || 1, fin_, Math.sqrt(2.9e6 / (W_ * H_)));
  cw = Math.max(2, Math.round(W_ * d));
  ch = Math.max(2, Math.round(H_ * d));
  if (cv.width !== cw || cv.height !== ch) {
    cv.width = cw;
    cv.height = ch;
  }
  if (!q) q = qual = clamp(qual, qmin(), qmax());
  iw = Math.max(2, Math.round(cw * q));
  ih = Math.max(2, Math.round(ch * q));
  T_.c = cible(
    Math.ceil(iw / 8),
    Math.ceil(ih / 8),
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
  prof('r', Math.ceil(iw / 2.6), Math.ceil(ih / 2.6), gl.DEPTH_COMPONENT16);
  prof('s', iw, ih, gl.DEPTH_COMPONENT24);
  for (const k of ['h0', 'h1']) {
    const a = T_[k];
    T_[k] = cible(cw, ch, gl.RGB10_A2, gl.RGBA, gl.UNSIGNED_INT_2_10_10_10_REV, gl.LINEAR, a);
    if (a !== T_[k]) nba = 0;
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
  const N = [C.x, C.y, C.z, C.shx, C.sh],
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
  jeter(gl.DEPTH_ATTACHMENT);
  gl.disable(gl.BLEND);
  gl.disable(gl.DEPTH_TEST);
  gl.viewport(0, 0, cw, ch);
  gl.bindFramebuffer(gl.FRAMEBUFFER, T_.h1.f);
  jeter(gl.COLOR_ATTACHMENT0);
  uni('ras', {
    N: T_.s.t,
    H: T_.h0.t,
    jt: j,
    si: [iw, ih],
    nb: nba,
    amin: clamp(0.075 + 0.06 * b, 0.075, 0.5),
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
let ie = 0,
  isd = 0,
  eau = [];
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
  const n = clamp(Math.round(dt * 120), 1, 5);
  for (let i = 0; i < n; i++) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, eau[1].f);
    uni('fond', { T: eau[0].t, tx: TX, dom: DOM, sp: SP, sd: SD, dt: 1 / 120, time: t });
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
/* la chambre d'abord ; tout le reste se prépare pendant qu'on la regarde */
const LOURD = () => ({
  ras: [VS, FRAS],
  net: [VS, FNET],
  gly: [VGLY, FGLY],
  lieu: [VS, FLIEU],
  etr: [VETR, FETR],
  fond: [VS, FOND],
  bil: [VBIL, FBIL],
  pou: [VPOU, FPOU],
  voi: [VS, FVOI],
  ver: [VQUA, FVER],
});
let tri, car;
function installerPiece() {
  flott = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'));
  tri = buf(new Float32Array([-1, -1, 3, -1, -1, 3]));
  car = buf(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]));
  P.chb = finir(prog(VS, FCHB));
  V.chb = vao('chb', [['q', tri, 2]]);
  taille();
  return plaques(droit() ? 'pb' : 'ab');
}
function installerMonde(pret, rate) {
  const K = gl.getExtension('KHR_parallel_shader_compile'),
    L = {},
    S = LOURD();
  for (const k in S) L[k] = prog(...S[k]);
  const voir = () => {
    if (K && Object.values(L).some((p) => !gl.getProgramParameter(p, K.COMPLETION_STATUS_KHR)))
      return setTimeout(voir, 60);
    try {
      for (const k in L) P[k] = finir(L[k]);
      monter();
      pret();
    } catch (e) {
      console.error(e);
      rate();
    }
  };
  setTimeout(voir, K ? 30 : 400);
}
function monter() {
  for (const k of ['lieu', 'fond', 'voi', 'ras', 'net']) V[k] = vao(k, [['q', tri, 2]]);
  for (const k of ['etr', 'bil', 'ver']) V[k] = vao(k, [['q', car, 2]]);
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

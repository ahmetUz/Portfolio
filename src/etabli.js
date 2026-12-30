/* ================= L'ÉTABLI : quatre petits géants, leurs outils, et la boule =================
   Quand on lui raconte un projet, il se met en quatre : voir atelier.js. Ici, seulement ce qu'on voit.
   Les outils et la boule ont leur programme à part, comme le Tetris (voir trouvaille.js) : le reste du site n'en dépend pas, et ils se préparent une fois la page ouverte.
   Les petits, eux, passent par le programme du géant, dessiné quatre fois de plus avec d'autres mesures. Il est à la limite de ce qu'un iPhone
   sait préparer (voir README) : on ne lui ajoute rien */

/* ---- les outils ----
   16 une loupe, 17 une longue-vue, 18 un marteau et son bloc (mn_ est son angle : 0, il est droit ; 1, il touche le bloc), 19 une balance.
   mn_ : où en est leur geste ; hr_ : avec quelle force. Les deux viennent de vivreEtabli().
   20 une étoile, ce que devient le projet ; 21 la boule, le projet qui se forme. Ces deux-là ont les encres des quatre étapes : voir quatre() */
const FSCU_O = (() => {
  let S = FSCU;
  const r = (a, b) => {
    if (S.split(a).length !== 2) throw Error('établi : ' + a);
    S = S.replace(a, () => b);
  };
  S =
    S.slice(0, S.indexOf('float cadeau(')) +
    `mat2 tour(float a) {
  return mat2(cos(a), -sin(a), sin(a), cos(a));
}
// un cylindre couché sur x, de a à b
float tube(vec3 p, float a, float b, float r, float c) {
  vec2 q = vec2(length(p.yz)-r, abs(p.x-.5*(a+b))-.5*(b-a))+c;
  return min(max(q.x, q.y), 0.)+length(max(q, 0.))-c;
}
float verre_ = 9.;
float loupe(vec3 p, out float e) {
  p -= vec3(.36, .13, 0.);
  // l'anneau qui la tient : le manche est posé dedans, il ne s'enfonce pas dans le socle
  float an_ = length(vec2(length(p.xz)-.165, p.y+.075))-.055;
  p.xy = tour(.34+.05*sin(ft*1.1)+.16*hr_*sin(mn_))*p.xy;
  p.y -= .03*hr_*(1.+sin(mn_*2.));
  float d = cap(p, vec3(0., 0., 0.), vec3(0., .42, 0.), .125, .085);
  e = min(an_, cap(p, vec3(0., .46, 0.), vec3(0., .56, 0.), .068, .068));
  vec3 q = p-vec3(0., 1.10, 0.);
  float l = length(q.xy);
  d = min(d, length(vec2(l-.53, q.z*.8))-.084);
  verre_ = max(l-.51, abs(q.z)-.020+.03*l*l);
  return d;
}
float longuevue(vec3 p, out float e) {
  vec3 q = p;
  float s = 2.0944, a = atan(q.z, q.x)+.5;
  a = mod(a+s*.5, s)-s*.5;
  q.xz = length(q.xz)*vec2(cos(a), sin(a));
  e = min(cap(q, vec3(.03, 1.0, 0.), vec3(.50, -.1, 0.), .045, .058), length(p-vec3(0., 1.04, 0.))-.125);
  p.y -= 1.20;
  p.xz = tour(-.30+.10*sin(ft*.7)+.42*hr_*sin(mn_))*p.xz;
  p.xy = tour(.38+.04*sin(ft*.9)+.12*hr_*sin(mn_*1.7))*p.xy;
  float d = tube(p, -.74, -.18, .115, .03);
  d = min(d, tube(p, -.30, .34, .155, .03));
  d = min(d, tube(p, .20, .84, .200, .04));
  d = max(d, -tube(p, .72, .99, .150, .02));
  e = min(e, min(tube(p, -.24, -.14, .172, .02), tube(p, .28, .38, .222, .02)));
  e = min(e, tube(p, -.84, -.70, .140, .03));
  return d;
}
float marteau(vec3 p, out float e) {
  // le bloc s'écrase un peu à chaque coup : hr_
  p.x = -p.x;
  float d = bte(p-vec3(-.30, .20-.03*hr_, 0.), vec3(.27+.03*hr_, .26-.04*hr_, .27+.03*hr_), .055);
  p -= vec3(.52, .06, 0.);
  p.xy = tour(mn_)*p.xy;
  e = cap(p, vec3(0., -.12, 0.), vec3(0., 1.04, 0.), .075, .058);
  vec3 q = p-vec3(0., 1.06, 0.);
  d = min(d, bte(q, vec3(.36, .180, .195), .07));
  return min(d, tube(q, -.42, .42, .15, .04));
}
float balance(vec3 p, out float e) {
  float b = .07*sin(ft*1.3)+.30*hr_*sin(mn_), d = 9.;
  e = min(cap(p, vec3(0., -.1, 0.), vec3(0., 1.52, 0.), .090, .055), length(p-vec3(0., 1.68, 0.))-.115);
  vec3 q = p-vec3(0., 1.52, 0.);
  q.xy = tour(b)*q.xy;
  e = min(e, cap(vec3(abs(q.x), q.y-.05*q.x*q.x, q.z), vec3(0.), vec3(.66, 0., 0.), .055, .040));
  for(int i = 0;i<2;i++) {
    float s = i==0?-1.:1.;
    vec3 u = p-vec3(s*.66*cos(b), 1.54+s*.66*sin(b), 0.);
    u.x += .05*sin(ft*1.3+1.)*u.y;
    // le plateau, creux, et ses trois fils
    float l = length(u.xz);
    d = min(d, max(abs(length(vec3(u.x, (u.y+.60)*1.0, u.z)*vec3(1., 1.7, 1.))-.33)-.030, u.y+.62));
    float a = atan(u.z, u.x);
    a = mod(a+1.0472, 2.0944)-1.0472;
    e = min(e, cap(vec3(l*cos(a), u.y, l*sin(a)), vec3(0.), vec3(.31, -.64, 0.), .016, .016));
  }
  return d*.8;
}
uniform vec3 qa_[4], qb_[4];
uniform float nq_; // combien de couleurs dans la boule, de 0 à 4
// la boule : elle ondule quand une goutte la rejoint (hr_), et s'étire quand elle vole (acc.x)
float boule(vec3 p) {
  p.y -= .82;
  float k = sqrt(acc.x);
  p *= vec3(k, 1./acc.x, k);
  return (length(p)-.86+(.012+.075*hr_)*sin(p.x*4.6+mn_)*sin(p.y*4.1+mn_*.8+1.)*sin(p.z*4.3+mn_*.6))*.86;
}
float etoile(vec3 p, out float e) {
  e = cap(p, vec3(0., -.1, 0.), vec3(0., .55, 0.), .11, .07);
  p.y -= 1.14+.05*sin(ft*1.7);
  p.xy = tour(.13*sin(ft*1.15))*p.xy;
  const vec2 k1 = vec2(.809016994, -.587785252), k2 = vec2(-.809016994, -.587785252);
  vec2 q = vec2(abs(p.x), p.y);
  q -= 2.*max(dot(k1, q), 0.)*k1;
  q -= 2.*max(dot(k2, q), 0.)*k2;
  q.x = abs(q.x);
  q.y -= .72;
  vec2 ba_ = .52*vec2(-k1.y, k1.x)-vec2(0., 1.);
  float h = clamp(dot(q, ba_)/dot(ba_, ba_), 0., .72), s = length(q-ba_*h)*sign(q.y*ba_.x-q.x*ba_.y);
  return length(vec2(max(s+.10, 0.), p.z*.80))-.20+.06*smoothstep(.2, .8, length(p.xy));
}
` +
    S.slice(S.indexOf('float sculpture('));
  r('  if(fo>0&&fo<11) {\n    p.xz = mat2(cos(jeu.x), -sin(jeu.x), sin(jeu.x), cos(jeu.x))*p.xz;\n    d = forme(p);\n  } else if(fo>10) {\n    float a = sin(ft*.5)*.26+(fo==11?.52:fo==12?.10:fo==13?-.62:.22);', '  verre_ = 9.;\n  {\n    float a = sin(ft*.5)*(fo==20?.40:.12)+(fo==16?-.10:fo==17?.10:fo==18?-.30:.18);');
  r('d = fo==11?cadeau(p, e):fo==12?panneaux(p, e):fo==13?commode(p, e):parapluie(p, e);', 'd = fo==16?loupe(p, e):fo==17?longuevue(p, e):fo==18?marteau(p, e):fo==19?balance(p, e):fo==20?etoile(p, e):boule(p);');
  r('length(max(c, 0.))-.05, d = 9., e = 9.;', 'length(max(c, 0.))-.05, d = 9., e = 9.;\n  if(fo==21)so = 9.;');
  // les quatre encres, en nappes qui tournent lentement, avec un filet de lait entre deux
  r('void main() {', `vec3 quatre(vec3 q) {
  q.y -= 1.15;
  q.xz = tour(ft*.24)*q.xz;
  vec3 p = q*1.25, w = vec3(vn(p*1.1+vec3(0., ft*.09, 0.)), vn(p*1.1+vec3(5.2, ft*.07, 1.3)), vn(p*1.1+vec3(1.7, 9.2, -ft*.08)))-.5;
  p = p*1.05+w*2.7;
  float n = clamp(nq_, .001, 4.), s = clamp((vn(p+3.1)*.82+vn(p*2.7+4.)*.18-.5)*2.3+.5, 0., .999)*n, i = floor(s), u = s-i;
  int k = int(i);
  float l = min(i>0.?u:1., i+1.<n?1.-u:1.), f = vn(p*3.3+8.)*.62+vn(p*7.5+2.)*.38;
  vec3 c = mix(qa_[k], qb_[k], smoothstep(.40, .74, f));
  c = mix(vec3(.93, .935, .93), c, smoothstep(.03, .10, l));
  return mix(c, vec3(.93, .935, .93), .85*smoothstep(.70, .80, vn(p*1.9+21.)));
}
void main() {`);
  r('m>.5?acc:lait(', 'm>.5?acc:fo>19?quatre(q):lait(');
  r('ma_ = so<min(d, e)?2.:e<d?1.:0.;\n  return min(so, min(d, e));', 'ma_ = so<min(d, e)?2.:e<d?1.:0.;\n  d = min(so, min(d, e));\n  if(verre_<d) {\n    ma_ = 3.;\n    d = verre_;\n  }\n  return d;');
  // la lentille de la loupe : on voit au travers
  r('  o = vec4(ton(c)*al, al);\n}\n', '  if(m>2.5) {\n    float nv_ = abs(dot(n, v)), k_ = .10+.65*pow(1.-nv_, 2.);\n    c = c*.55+enb*.10+vec3(.75)*smoothstep(.06, .0, abs(dot(q.xy, vec2(.6, .8))-1.02))*.5;\n    al *= clamp(k_+.35*dot(c, vec3(.33)), 0., .75);\n  }\n  o = vec4(ton(c)*al, al);\n}\n');
  return S;
})();
const progOutil = (fo) => (DX ? 'outil' + fo : 'outil');
let preparent_ = null;
function preparerOutils() {
  return (preparent_ ||= (async () => {
    const K = gl.getExtension('KHR_parallel_shader_compile');
    for (const [k, fs] of DX ? [16, 17, 18, 19, 20, 21].map((f) => [progOutil(f), seule(FSCU_O, f)]) : [['outil', FSCU_O]]) {
      const p = prog(VETR, fs);
      if (K) while (!gl.getProgramParameter(p, K.COMPLETION_STATUS_KHR)) await souffler(90);
      P[k] = finir(p);
      V[k] = vao(k, [['q', car, 2]]);
    }
    if (scene === 'haut' && !RM.part) enCachette(chauffer);
    else if (ATE.on) chauffer();
  })().catch((e) => console.error(e))); // au pire, les petits travaillent à mains nues
}
/* La première fois qu'une carte dessine quelque chose, elle s'arrête pour le préparer : un téléphone se figeait au milieu du clonage, quand le premier outil sort de l'eau.
   Chaque outil passe donc une fois à l'image avant, grand comme un point : dans la chambre si on y est encore, sinon pendant qu'on lit sa question (voir inviterProjet, dans atelier.js), ou au premier moment calme.
   L'image suivante l'efface aussitôt */
let chauds = false;
function chauffer() {
  const Q = [...ETAB.O, ETAB.E, ETAB.B].filter((S) => P[progScu(S.g)]);
  if (chauds || !Q.length || Q.some((S) => S.vu)) return;
  chauds = true;
  const av = Q.map(({ vu, P: p, s }) => ({ vu, P: p, s })),
    k = DX ? 3 : 1; // sous Windows, chacun a son programme ; ailleurs, un seul pour tous
  for (let i = 0; i < (DX ? Q.length : 1); i += k) {
    Q.forEach((S, j) => Object.assign(S, { vu: j >= i && j < i + k, P: [(j - i) * 0.02, 1.2, C.z - 3], s: 0.004 }));
    dessine();
  }
  Q.forEach((S, j) => Object.assign(S, av[j]));
}

/* ---- les petits ----
   Le même corps que lui, en plus simple : une tête, un ventre, deux bras. Tout est mesuré en h, la taille de sa tête.
   but : là où il va, au ras de l'eau ; sous 0, il est dessous. mains : où il les tend, ou null : elles pendent */
const petit_ = (i) => ({
  i,
  X: [nb(), nb(-4), nb()],
  but: [0, -4, 0],
  h: nb(0.1),
  hb: 0.4,
  rot: [0, 0, 0],
  vrot: [0, 0, 0],
  rc: [0, 0, 0],
  look: [0, 0],
  vlook: [0, 0],
  lc: [0, 0],
  ouv: 0.4,
  vouv: 0,
  oc: 0.4,
  nb: 1 + i * 0.7,
  cl: -1,
  blink: 0,
  wide: nb(1),
  wc: 1,
  joie: 0,
  joieC: 0,
  penche: 0,
  saut: nb(),
  mains: [null, null],
  M: [0, 1].map(() => [nb(), nb(), nb()]),
  ph: i * 1.9 + 0.6,
  enc: [0.02, 0.02, 0.03],
  enb: [0.3, 0.3, 0.4],
  quan: 1,
  A: null,
  neuf: true,
  vu: false,
});
/* la tête vers le monde, en colonnes : comme MR, dans corps.js */
function matrice(y, x, z) {
  const cy = Math.cos(y),
    sy = Math.sin(y),
    cx = Math.cos(x),
    sx = Math.sin(x),
    cz = Math.cos(z),
    sz = Math.sin(z);
  return [cy * cz + sy * sx * sz, cx * sz, -sy * cz + cy * sx * sz, -cy * sz + sy * sx * cz, cx * cz, sy * sz + cy * sx * cz, sy * cx, -sx, cy * cx];
}
const teteDe = (Q) => {
  const h = Q.h.v,
    b = calme ? 0 : 1,
    t = T + Q.ph;
  return [Q.X[0].v + 0.05 * h * Math.sin(t * 1.1) * b, Q.X[1].v + Q.saut.v + (2.02 + 0.03 * Math.sin(t * 1.7) * b) * h, Q.X[2].v + 0.06 * h];
};
/* il tourne la tête et les yeux vers p */
function regarder(Q, p) {
  const t = teteDe(Q),
    x = p[0] - t[0],
    y = p[1] - t[1],
    z = Math.max(p[2] - t[2], 0.5);
  Q.rc[0] = clamp(Math.atan2(x, z) * 0.7, -0.85, 0.85);
  Q.rc[1] = clamp(-Math.atan2(y, Math.hypot(x, z)) * 0.6, -0.4, 0.5);
  Q.rc[2] = Q.penche + (calme ? 0 : 0.05 * Math.sin((T + Q.ph) * 0.9));
  Q.lc[0] = clamp(x / 2.2, -1, 1);
  Q.lc[1] = clamp(y / 2, -1, 1);
}
function vivrePetit(Q, dt) {
  const f = (k) => 1 - Math.exp(-k * dt),
    n = dt > 0.02 ? 2 : 1,
    d = dt / n;
  if (Q.neuf) {
    Q.X.forEach((o, i) => Object.assign(o, { v: Q.but[i], w: 0 }));
    Object.assign(Q.h, { v: Q.hb, w: 0 });
  }
  const h = Q.hb,
    repos_ = (s) => [Q.X[0].v + s * 0.86 * h, Q.X[1].v + 0.06 * h, Q.X[2].v + 0.34 * h];
  for (let k = 0; k < n; k++) {
    res(Q.X[0], Q.but[0], 34, 9.4, d);
    res(Q.X[1], Q.but[1], 60, 9.2, d);
    res(Q.X[2], Q.but[2], 34, 9.4, d);
    res(Q.h, Q.hb, 70, 10, d);
    res(Q.saut, 0, 130, 9.5, d);
    res(Q.wide, Q.wc, 120, 15, d);
    [0, 1].forEach((j) => {
      const c = Q.mains[j] || repos_(j ? 1 : -1);
      Q.M[j].forEach((o, i) => (Q.neuf ? Object.assign(o, { v: c[i], w: 0 }) : res(o, c[i], 90, 13, d)));
    });
  }
  Q.neuf = false;
  amortir(Q.look, Q.lc, Q.vlook, 20, dt);
  amortir(Q.rot, Q.rc, Q.vrot, 10, dt);
  Q.vouv += ((Q.oc * (1 - 0.6 * Math.tanh((Q.X[1].w + Q.saut.w) * 0.14)) - Q.ouv) * 7 - Q.vouv * 1.25) * 7 * dt;
  Q.ouv = Math.min(2.4, Q.ouv + Q.vouv * dt);
  Q.joie += (Q.joieC - Q.joie) * f(9);
  if (Q.notes > 0) {
    const n = Math.floor(Q.notes);
    Q.notes -= dt / 0.2;
    if (Q.notes > 0 && Math.floor(Q.notes) < n) Q.vouv += 2;
  }
  if (Q.cl < 0 && (Q.nb -= dt) < 0) Q.cl = 0;
  if (Q.cl >= 0) {
    Q.cl += dt / 0.28;
    Q.blink = paupiere(Q.cl);
    if (Q.cl >= 1) Object.assign(Q, { cl: -1, nb: rnd() < 0.2 ? 0.16 : 1.8 + rnd() * 3.6 });
  }
  Q.vu = Q.h.v > 0.05 && Q.X[1].v + Q.saut.v > -3.1 * Q.h.v;
}
/* ce que le programme du géant a besoin de savoir sur lui : comme forme_(), dans corps.js */
function formePetit(Q) {
  const h = Math.max(0.05, Q.h.v),
    [x, y0, z] = Q.X.map((o) => o.v),
    y = y0 + Q.saut.v,
    hc = teteDe(Q),
    s = calme ? 0 : Math.sin((T + Q.ph) * 1.7) * 0.02,
    // il se penche du côté où va sa tête
    lx = Math.sin(Q.rot[0]) * 0.1,
    el = [
      [0, 0.04, 0, 0.92, 0.2, 0.8],
      [0, 0.44 + s, -0.02, 0.68, 0.62, 0.6],
      [lx * 0.5, 0.96 + s, -0.04, 0.5, 0.52, 0.46],
      [lx, 1.34 + s, -0.02, 0.38, 0.36, 0.36],
    ],
    B = { ba: [], bb: [], bd: [], be: [], bR: [] },
    M = matrice(Q.rot[0], Q.rot[1], Q.rot[2]);
  let lo = [x - 1.65 * h, Math.min(0, y), z - 1.6 * h],
    hi = [x + 1.65 * h, y + 3.75 * h, z + 1.6 * h];
  for (let j = 0; j < 2; j++) {
    const c = j ? 1 : -1,
      S = [x + (c * 0.44 + lx) * h, y + 1.08 * h, z + 0.04 * h, 0.2 * h],
      m = Q.M[j].map((o) => o.v),
      L_ = Math.hypot(m[0] - S[0], m[1] - S[1], m[2] - S[2]) / h,
      g = clamp(1.5 / Math.max(L_, 0.1), 0.62, 1), // tendu, il s'affine
      plis = (0.34 - 0.12 * Math.min(L_, 2)) * h,
      q = [0, 1, 2].map((i) => mix(S[i], m[i], 0.36)),
      u = [0, 1, 2].map((i) => mix(S[i], m[i], 0.72));
    q[0] += c * plis * 0.7;
    u[0] += c * plis * 0.5;
    q[1] -= plis * 0.8;
    u[1] -= plis * 0.7;
    q.push(0.17 * h * g);
    u.push(0.14 * h * g);
    m.push(0.17 * h);
    const w = q.map((v, i) => (v + u[i]) / 2);
    bras_(B, S, q, w);
    bras_(B, w, u, m);
    lo = lo.map((v, i) => Math.min(v, m[i] - 0.4 * h, q[i] - 0.4 * h));
    hi = hi.map((v, i) => Math.max(v, m[i] + 0.4 * h, q[i] + 0.4 * h));
  }
  return {
    ec: el.flatMap((e) => [x + e[0] * h, y + e[1] * h, z + e[2] * h]),
    ei: el.flatMap((e) => [1 / (e[3] * h), 1 / (e[4] * h), 1 / (e[5] * h)]),
    ...B,
    nbr: 2,
    dr: [0, 0, 0, 0],
    ndr: 0,
    tc: [0, 0, 0, 0],
    tv: [1, 1, 1, 1],
    rt: 1.62 + 0.3 * 1,
    lo,
    hi,
    bc: [0, 0, 0],
    bh: [1, 1, 1],
    gp: 0,
    fg: 0,
    fs: 1,
    fc: [0, -9, 0],
    br: 0.3,
    hc,
    ...eclats({ ouv: Q.ouv, cour: 1, ph: Q.ph }),
    M: [M[0], M[3], M[6], M[1], M[4], M[7], M[2], M[5], M[8]],
    tou: [0, 0, 0, 0],
    kk: 0.42 * h,
    amp: 0.012 * h,
    hk: h,
    ouv: Q.ouv,
    cour: 1,
    fo: 0,
    mn_: 0,
    hr_: 0,
    pos: [x + Q.ph * 7, 0, z],
    enc: Q.enc,
    enb: Q.enb,
    iris: [0.03, 0.035, 0.05],
    quan: Q.quan,
    sepa: 0.5,
    haut: hc[1] + h,
    blink: Q.blink,
    wide: Q.wide.v,
    plis: 0.38,
    pen: 0,
    peine: 0,
    joie: Q.joie,
    look: Q.look,
    // pas de lampe ici : c'est lui qui la dessine
    llo: [0, 0, 900],
    lhi: [1, 1, 901],
  };
}

/* ---- ce qu'on voit à l'image ----
   P : les petits ; O : leurs outils, qui se dessinent comme les sculptures des projets (voir sculptures.js) ; vu : l'un d'eux est hors de l'eau */
const ETAB = {
  P: [0, 1, 2, 3].map(petit_),
  O: ATELIER.etapes.map(({ fo }, i) => ({ ...enSculpture({ fo, outil: true, enc: [0, 0, 0], enb: [0, 0, 0], acc: [0, 0, 0] }), i, X: [nb(), nb(-3), nb()], but: [0, -3, 0], sb: 0.6, q: 1, mn: 0, hr: 0, hb: 0, neuf: true })),
  E: { ...enSculpture({ fo: 20, n: 2, outil: true, enc: [0, 0, 0], enb: [0, 0, 0], acc: [0.9, 0.9, 0.88] }), q: 1, seule: 0 }, // l'étoile, à côté du résumé. seule : depuis quand elle n'a pas bougé d'elle-même
  B: { ...enSculpture({ fo: 21, outil: true, enc: [0, 0, 0], enb: [0, 0, 0], acc: [1, 0, 0] }), X: [nb(), nb(2), nb(-1)], but: [0, 2, -1], r: nb(), rb: 0, n: 0, nc: 0, L: [], q: 1, mn: 0, hr: 0, la: false, tenue: false }, // la boule : voir vivreBoule()
  G: [], // les gouttes en vol
  vu: false,
};
function vivreOutil(S, dt) {
  const n = dt > 0.02 ? 2 : 1,
    f = (k) => 1 - Math.exp(-k * dt);
  for (let k = 0; k < n; k++)
    S.X.forEach((o, i) => (S.neuf ? Object.assign(o, { v: S.but[i], w: 0 }) : res(o, S.but[i], i === 1 ? 46 : 34, i === 1 ? 8.2 : 9.4, dt / n)));
  S.neuf = false;
  vivreSculpture(S, dt);
  S.s += (S.sb - S.s) * f(7);
  S.hr += (S.hb - S.hr) * f(5);
  S.P = S.X.map((o) => o.v);
  S.vu = S.P[1] > -2.42 * S.s;
}
/* ---- la boule ----
   C'est le projet du visiteur. Chaque étape finie lui donne sa couleur, et elle grossit. À la fin, le géant l'attrape : voir finale(), dans atelier.js.
   L : les étapes qu'elle contient, dans l'ordre où elles sont arrivées ; nc : combien ; rb : sa taille ; tenue : c'est lui qui la porte, elle ne flotte plus toute seule */
function vivreBoule(dt) {
  const B = ETAB.B,
    f = (k) => 1 - Math.exp(-k * dt),
    n = dt > 0.02 ? 2 : 1,
    b = calme || B.tenue ? 0 : 1;
  for (let k = 0; k < n; k++) {
    if (!B.tenue) B.X.forEach((o, i) => res(o, B.but[i] + (i ? 0 : 0.05 * b * Math.sin(T * 0.8)) + (i === 1 ? 0.09 * b * Math.sin(T * 1.3) : 0), 26, 7.4, dt / n));
    res(B.r, B.la ? B.rb : 0, 95, 9.5, dt / n);
  }
  B.r.v = Math.max(0, B.r.v);
  B.n += (B.nc - B.n) * f(3.4);
  B.hr *= Math.exp(-dt * 1.9);
  B.mn += dt * 7;
  const v = Math.min(9, Math.abs(B.X[1].w));
  B.g.acc[0] += (1 + v * 0.028 - B.g.acc[0]) * f(12);
  if (!(B.vu = B.r.v > 0.012)) return;
  B.s = B.r.v / 0.86;
  B.P = [B.X[0].v, B.X[1].v - 1.15 * B.s, B.X[2].v];
}
/* les étapes, dans l'ordre de ces outils : pour mélanger leurs couleurs toujours de la même façon */
const parOutil = (...F) => F.map((fo) => ATELIER.etapes.findIndex((e) => e.fo === fo));
/* les encres des étapes, dans l'ordre de la boule ; l'étoile a toujours les quatre */
const encresDe = (S) => {
  const L_ = S.L || parOutil(16, 17, 18, 19),
    e = (k) => [0, 1, 2, 3].flatMap((i) => ATELIER.etapes[L_[i] ?? L_.at(-1) ?? 0][k]);
  return { qa_: e('enc'), qb_: e('enb'), nq_: S.n ?? 4 };
};
/* une fois par image : les mesures des petits servent au reflet et à l'image */
function mesurerPetits() {
  ETAB.vu = false;
  for (const Q of ETAB.P) if (Q.vu) (Q.f = formePetit(Q)), (ETAB.vu = true);
}
function dessinerPetits(U0, UE, mir, h) {
  if (!ETAB.vu) return;
  const { lat, la, lgr, lh, TV, zero, amb, nuit, nacre, soi } = UE,
    commun = { lat, la, lgr, lh, TV, zero, amb, nuit, nacre, soi, mir, passe: 0, precone: 0, px: 2 / (h * C.F), TC: T_.c.t };
  for (const Q of [...ETAB.P].sort((a, b) => a.X[2].v - b.X[2].v)) {
    if (!Q.vu) continue;
    const cad = boite(Q.f.lo, Q.f.hi, mir);
    if (cad[2] <= cad[0] || cad[3] <= cad[1]) continue;
    uni('etr', U0, commun, Q.f, { ft: T + Q.ph * 5, cad });
    carre('etr');
  }
}

/* ---- ce qu'ils font ----
   Chacun se tient à côté de son outil. w : de 0, il attend, à 1, il travaille. Tout est en ressorts : on peut l'interrompre à n'importe quel instant */
const FRAPPE = 0.7; // secondes entre deux coups de marteau
function geste(i, Q, S, dt) {
  const w = Q.w,
    { fo } = S.g, // son outil, quelle que soit sa place
    [x, , z] = S.P,
    s = S.s,
    h = Q.h.v,
    b = calme ? 0 : 1,
    main_ = (p, m = w) => (m > 0.15 ? p : null);
  Q.mains = [null, null];
  if (fo === 16) {
    // la loupe : il passe derrière, et regarde à travers. Son oeil grossit
    S.mn += dt * 2.6;
    const cx = x + (0.36 - 1.1 * Math.sin(0.34 + 0.16 * S.hr * Math.sin(S.mn))) * s - 0.02 * s;
    Q.but = [mix(Q.but[0], cx, w), Q.but[1] + 0.2 * w, mix(Q.but[2], z - 0.66 * s, w)];
    Q.wc = 1 + 0.3 * w;
    Q.mains[1] = main_([x + 0.27 * s, 0.7 * s, z + 0.06]);
    Q.vise = [cx + 1.6 * Math.sin(T * 1.7) * b, 1 + 0.5 * Math.sin(T * 1.1), z + 4];
  } else if (fo === 17) {
    // la longue-vue : il colle un oeil dessus, et la fait tourner
    S.mn += dt * 1.7;
    Q.but = [mix(Q.but[0], x - 0.84 * s - 0.62 * h, w), Q.but[1] + 0.1 * w, mix(Q.but[2], z - 0.04, w)];
    Q.mains[1] = main_([x - 0.16 * s, 1.36 * s, z + 0.24 * s]);
    Q.vise = [x + 3, 2.1, z + 0.5];
  } else if (fo === 18) {
    // le marteau : il le lève, il tape, et des gouttes sautent
    const u = ((Q.t = (Q.t || 0) + dt * (w > 0.4 ? 1 : 0)) % FRAPPE) / FRAPPE,
      a = w < 0.4 ? 0.1 : u < 0.5 ? mix(0.98, 0, ezi(u / 0.5)) : u < 0.6 ? 0 : u < 0.74 ? mix(0, 0.98, Math.pow((u - 0.6) / 0.14, 2)) : 0.98;
    S.mn = calme ? 0.1 : S.mn + (a - S.mn) * (1 - Math.exp(-dt * (w < 0.4 ? 7 : 60)));
    if (w > 0.4 && b && u >= 0.74 && Q.u < 0.74) {
      S.hr = 1;
      Q.saut.w += 1.5;
      bruit(1500, 420, 0.13, 0.07, 1);
      sGoutte(190 + rnd() * 60, 0.13);
      for (let k = 0; k < 3; k++)
        AV.push({ P: [x + 0.26 * s + rr(-0.1, 0.1), 0.72 * s, z + 0.1], V: [rr(-1.6, 1.9), rr(2.2, 3.8), rr(0, 1.3)], r: rr(0.035, 0.07), enc: Q.enc, enb: Q.enb, ph: rnd() * 9, e: [0, 0], m: 'pluie' });
    }
    Q.u = u;
    S.hb = 0;
    Q.but[0] = mix(Q.but[0], x - 0.52 * s - 1.05 * h, w);
    const m = (l) => [x + (-0.52 + l * Math.sin(S.mn)) * s, (0.39 + l * Math.cos(S.mn)) * s, z + 0.1 * s];
    Q.mains = [main_(m(0.34)), main_(m(0.66))];
    Q.vise = [x + 0.25 * s, 0.75 * s, z + 0.9];
  } else {
    // la balance : il dépose, il regarde d'un côté, puis de l'autre
    S.mn += dt * 3.4;
    const a = 0.07 * Math.sin(T * 1.3) + 0.3 * S.hr * Math.sin(S.mn);
    Q.but[0] = mix(Q.but[0], x - 1.0 * s - 0.7 * h, w);
    Q.mains[1] = main_([x - 0.68 * s, (1.3 - 0.66 * Math.sin(a)) * s, z + 0.12]);
    Q.vise = [x + 0.7 * s * Math.sin(S.mn * 0.5), 1.1 * s, z + 1];
  }
  if (fo !== 18) S.hb = w > 0.3 ? 1 : 0;
  // content : les deux bras en l'air
  if (Q.bravo) Q.mains = [-1, 1].map((c) => [Q.X[0].v + c * 0.95 * h, Q.X[1].v + Q.saut.v + 2.75 * h, Q.X[2].v + 0.1]);
}
/* où regarde chacun : ce qu'on écrit, son outil, celui qui travaille, ou nous */
function regardPetit(i, Q) {
  const barre_ = () => mond(...pxp(VB.g[0].x.v + mix(-0.36, 0.3, clamp(VB.lu || 0)) * VB.g[0].w.v, VB.g[0].y.v), 3.4);
  if (Q.w > 0.35) return Q.vise;
  if (Q.bravo) return [Q.X[0].v, 1.6, 9];
  if (frappe > 0) return barre_();
  if (ETAB.G.length) return ETAB.G[0].P;
  const A = ETAB.P[ATE.v],
    n = Math.floor((T + Q.ph * 3) / 2.6) % 5;
  if (ATE.travaille >= 0 && A !== Q && A) return [A.X[0].v + 0.5, 0.9, A.X[2].v + 0.6];
  if (vuP < 3 && !calme) return mond(ptr[0], ptr[1], 3.5);
  if (i === ATE.v) return n < 4 ? [Q.X[0].v * 0.4, 1.4, 9] : barre_();
  return n === 1 ? [ETAB.O[i].P[0], 0.9, Q.X[2].v + 1] : n === 3 && A ? [A.X[0].v, 0.9, A.X[2].v] : [Q.X[0].v * 0.6 + 2 * Math.sin(n * 2.1 + i), 1.3, 9];
}
const ORDRE_ = parOutil(16, 17, 19, 18); // du bleu à l'orange, au violet, au rose : jamais deux voisines
/* les couleurs des quatre étapes, deux à la fois : elles se suivent sur lui. d : de combien on est en avance */
function quatreCouleurs(d = 0) {
  const O_ = ORDRE_,
    e = (j) => ATELIER.etapes[O_[j % 4]],
    t = (((calme ? 0 : T * 0.18) + d) % 4 + 4) % 4,
    i = Math.floor(t),
    u = ss(0.82, 1, t - i),
    m = (j, k) => e(i + j)[k].map((v, c) => mix(v, e(i + j + 1)[k][c], u));
  return { enc: m(0, 'enc'), enb: m(1, 'enb') };
}
/* l'étoile se tient là où se tient la sculpture d'une carte : voir sculpter(), dans sculptures.js */
function vivreEtoile(dt) {
  const S = ETAB.E,
    la = L.id === 'resume',
    { v } = S;
  if (la && E.f === 'panneau' && !L.sort) Object.assign(E, quatreCouleurs());
  if (la || ATE.demande) ENC = { ...quatreCouleurs(), css: ATELIER.css };
  // la boule a éclaté sur lui : ses quatre couleurs lui restent, jusqu'à ce qu'on parle d'autre chose
  if (ATE.teint && (L.id || L.occ || VB.envoi || E.f !== 'corps' || !E.qc)) ATE.teint = false;
  if (ATE.teint) {
    const c = quatreCouleurs();
    for (const k of ['enc', 'enb']) E[k] = E[k].map((v, i) => v + (c[k][i] - v) * (1 - Math.exp(-dt * 5)));
  }
  vivreSculpture(S, dt);
  // on peut la toucher, comme les autres sculptures ; et de temps en temps, elle fait un tour toute seule
  if (!S.vu || S.jeu.but) S.seule = 0;
  else if (!calme && (S.seule += dt) > 4.5) bondir(S, 0.62);
  if (la && !L.sort && E.gp.v > 0.6) res(v, 1, 46, 7.4, dt);
  else if (v.v > 0) res(v, 0, 144, 24, dt);
  v.v = Math.max(0, v.v);
  if (!(S.vu = v.v > 0.02)) return;
  const h = Math.min(1, v.v),
    pose = E.fc[1] > 1 ? (1 - E.gp.v) * 2.02 * E.bh[1] : 0;
  S.s = 0.88 * E.fs.v * (0.25 + 0.75 * v.v) * (1 + 0.04 * S.sur);
  S.P = [E.fc[0], E.fc[1] - pose - (1 - h) * 1.2 * E.fsc, E.fc[2] - (1 - h) * E.recul];
}
const LA0 = [...LA.at]; // la place de la lampe, d'habitude
function vivreEtabli(dt) {
  const { P: PP, O: OO } = ETAB,
    la = ATE.on && L.id === 'atelier',
    f = (k) => 1 - Math.exp(-k * dt);
  if (ATE.on && !la) fermerAtelier(); // on est passé à autre chose
  if (!chauds && repos > 1.2 && scene === 'atelier' && !occupe()) chauffer();
  vivreEtoile(dt);
  vivreBoule(dt);
  // la lampe vient au-dessus de celui qui travaille
  const lb = la ? ATE.L.lampe : [LA0[0], LA0[2]];
  if (Math.abs(LA.at[0] - lb[0]) + Math.abs(LA.at[2] - lb[1]) > 1e-3) {
    LA.at[0] += (lb[0] - LA.at[0]) * f(2.4);
    LA.at[2] += (lb[1] - LA.at[2]) * f(2.4);
  }
  if (la && !ETAB.B.tenue) ETAB.B.but = ATE.L.boule;
  if (!la && !PP.some((Q) => Q.vu) && !OO.some((S) => S.vu)) return;
  const F = file_();
  for (let i = 0; i < 4; i++) {
    const Q = PP[i],
      S = OO[i],
      r = la ? F.indexOf(i) : -1;
    // une place se libère : celui qui attendait derrière la prend, puis le suivant prend la sienne, jusqu'au bout de la file
    if (r < 0 || !Q.la || Q.rg == null || Q.rg < 0) Object.assign(Q, { rg: r, att: 0 });
    else if (r !== Q.rg && (Q.att += dt) > (calme ? 0 : 0.14 * r)) {
      Object.assign(Q, { rg: r, att: 0 });
      if (!calme) Q.saut.w += 5;
      onde(Q.X[0].v, Q.X[2].v, 0.6, 12);
      sGoutte(380 + 60 * i, 0.06);
    }
    const pl = la ? ATE.L.rang[Q.rg] : null;
    if (pl && S.la) {
      // sur un ordinateur, seul celui de devant a son outil : ceux des autres attendent sous l'eau
      const range = Q.rg > 0 && !portrait() && H_ >= 480;
      if (range || (S.range && S.X[1].v < -2)) for (const j of [0, 2]) Object.assign(S.X[j], { v: pl.o[j], w: 0 });
      if (S.range && !range) eclabousser(pl.o, 1);
      Object.assign(S, { range, but: range ? [pl.o[0], -2.9 * pl.s, pl.o[2]] : [...pl.o], sb: pl.s });
    }
    vivreOutil(S, dt);
    if (pl && Q.la) {
      Object.assign(Q, { but: [...pl.p], hb: pl.h });
      Q.w += ((ATE.travaille === i && S.la ? 1 : 0) - Q.w) * f(6);
      Q.wc += (1 - Q.wc) * f(5);
      if (S.la || S.vu) geste(i, Q, S, dt);
      if (i === ATE.v && frappe > 0 && Q.w < 0.2 && !Q.bravo) {
        // on lui écrit : il se penche, une main derrière l'oreille
        const t = teteDe(Q);
        Q.mains[0] = [t[0] - 1.16 * Q.h.v, t[1] + 0.12 * Q.h.v, t[2] + 0.3 * Q.h.v];
        Q.penche = calme ? 0 : -0.16;
      } else Q.penche = 0;
      if (Q.ri > 0) Q.joieC = (Q.ri -= dt) > 0 ? 1 : 0; // on l'a chatouillé
    } else {
      Q.w = 0;
      if (!Q.bravo) Q.mains = [null, null];
    }
    if (Q.la || Q.vu) {
      regarder(Q, regardPetit(i, Q));
      vivrePetit(Q, dt);
      if (Q.vu && Q.la && (Q.on = (Q.on || i * 0.2) + dt) > 0.7) {
        Q.on = 0;
        onde(Q.X[0].v + rr(-0.2, 0.2), Q.X[2].v + 0.3, 0.4, 0.8 + Math.min(4, Math.hypot(Q.X[0].w, Q.X[2].w) * 1.4));
      }
    }
  }
}

/* ---- on peut les toucher ----
   Un petit, ou son outil : il sursaute et il rit */
function petitSous() {
  let m = null,
    n = 1e9;
  if (ATE.on)
    for (const Q of ETAB.P) {
      if (!Q.la) continue;
      const S = ETAB.O[Q.i],
        t = teteDe(Q);
      for (const [p, r] of [[[t[0], t[1] - 0.5 * Q.h.v, t[2]], 1.5 * Q.h.v], ...(S.la ? [[[S.P[0], S.s, S.P[2]], 1 * S.s]] : [])]) {
        const q = pj(p),
          d = Math.hypot(ptr[0] - q[0], ptr[1] - q[1]) / ((r * C.F) / q[2]);
        if (d < 1 && d < n) [m, n] = [Q, d];
      }
    }
  return m;
}
function toucherPetit() {
  const Q = petitSous();
  if (!Q) return false;
  Q.saut.w += 7;
  Q.vouv += 8;
  Q.ri = 1.1;
  Q.joieC = 1;
  gouttes_(Q, 3);
  if (!calme && ETAB.O[Q.i].la) bondir(ETAB.O[Q.i], 0.8); // son outil saute avec lui
  onde(Q.X[0].v, Q.X[2].v + 0.3, 0.6, 12);
  sGoutte(320 + 60 * Q.i, 0.16);
  sVoix([4, 5, 4].map((n) => n - Q.i), 0.06);
  return true;
}

/* ---- le nom de chaque étape, sous le petit qui la porte ---- */
const NOMS_E = ETAPES_NOMS();
function ETAPES_NOMS() {
  const z = $('etabli');
  return ATELIER.etapes.map((e) => {
    const s = document.createElement('span');
    s.textContent = e.nom;
    s.style.setProperty('--c', e.css);
    z.append(s);
    return s;
  });
}
function nommerPetits() {
  const F = ATE.on && L.id === 'atelier' ? file_() : [];
  NOMS_E.forEach((s, i) => {
    const r = F.indexOf(i),
      Q = ETAB.P[i],
      S = ETAB.O[i],
      v = !!(r >= 0 && Q.la && S.la && !ATE.fait[i] && Q.X[1].v > -0.4 && (r === 0 || !portrait()) && H_ >= 480),
      un = r === 0;
    if (v !== !!s.v) s.classList.toggle('in', (s.v = v));
    if (!v) return;
    if (un !== !!s.un) s.classList.toggle('actif', (s.un = un));
    // le dernier attend derrière l'outil du premier : son nom est au-dessus de sa tête, pour ne rien cacher
    const haut = r === 3 && S.range,
      q = pj([S.range ? Q.X[0].v : (Q.X[0].v + S.X[0].v) / 2 + 0.1, haut ? Q.X[1].v + 3.75 * Q.h.v : 0, Math.max(Q.X[2].v, S.X[2].v)]),
      k = `translate(${(((q[0] / asp + 1) / 2) * W_).toFixed(1)}px,${(((1 - q[1]) / 2) * H_ + (haut ? -10 : r ? 12 : 26)).toFixed(1)}px) translate(-50%,0)`;
    if (k !== s.k) s.style.transform = s.k = k;
  });
}

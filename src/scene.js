/* ================= MISE EN SCÈNE ================= */
/* l'heure qu'il est chez le visiteur teinte la fenêtre de la chambre */
const CIEL = [
  [0, 0.3, 0.38, 0.86, 0.3],
  [5.5, 0.38, 0.42, 0.86, 0.38],
  [7, 1, 0.7, 0.6, 0.7],
  [9, 1, 0.94, 0.88, 0.85],
  [16.5, 1, 0.92, 0.8, 0.85],
  [18.3, 1, 0.66, 0.44, 0.76],
  [19.6, 0.66, 0.52, 0.72, 0.48],
  [21, 0.36, 0.42, 0.84, 0.36],
  [24, 0.3, 0.38, 0.86, 0.3],
];
const cielA = (h) => {
    let i = 0;
    while (i < CIEL.length - 2 && h >= CIEL[i + 1][0]) i++;
    const a = CIEL[i],
      b = CIEL[i + 1],
      t = ss(a[0], b[0], h);
    return [1, 2, 3].map((k) => mix(a[k], b[k], t) * mix(a[4], b[4], t));
  },
  heureLa = () => {
    const d = new Date();
    return d.getHours() + d.getMinutes() / 60;
  };
const LUM = {
    code: 0,
    eauC: 0,
    gra: 0.13,
    pt: [0, 0, 0, 0],
    sol: [1, 0.985, 0.955],
    bru: [0.05, 0.053, 0.06],
    soi: 1,
    ecl: 0,
    meca: 0,
    lamp: 0,
    remp: 0.75,
    nacre: 0,
    large: 0,
  },
  LT = { ecl: 0, meca: 0, lamp: 0, remp: 0.75, nacre: 0, large: 0 },
  LV = {};
const C = { x: 0, y: 1.3, z: 10, F: 2.4, shx: 0, sh: 0.4 },
  CT = { ...C },
  CV = {};
let CK = 2.2;
/* la lampe pend de la voûte, au bout d'un long fil qui se perd dans l'ombre. bas : elle est descendue. Sinon elle attend là-haut,
   où on ne la voit pas : c'est le cas pendant toute la plongée, et elle descend quand on arrive. l : la longueur de son fil.
   Sur un écran étroit, une fois allumée, elle passe hors champ, à gauche : sa lumière vient toujours du même endroit,
   mais elle ne gêne plus aucun texte. en : elle est en scène, la vue lui fait de la place */
const LA = { at: [-2.7, 8.3, -2.6], a: 0, w: 0, bas: false, en: false, l: -1.8, vl: 0, m: 0.25, ote: 0 },
  horsChamp = () => Math.min(LA.at[0], 5.25 * (Math.min(C.shx, 0) - asp) - 1.5),
  // sur un téléphone, on la veut entière : elle suit le bord de la page, à la distance m. Tant qu'il nage, elle a plus de place
  pourLui = () => scene === 'atelier' || E.f !== 'nage',
  pend = () =>
    portrait() ? Math.max(LA.at[0], C.x + ((C.z - LA.at[2]) / C.F) * (LA.m - asp)) : LA.at[0],
  // ote : de 0 à 1, elle s'écarte aussi sur un grand écran, pour laisser la place aux fenêtres des projets
  lampeX = () => mix(pend(), horsChamp(), LA.ote),
  // sur un téléphone : d'où l'on regarde quand elle est en scène
  vueLampe = () => 0.42 - Math.max(0, (0.684 - asp) / 0.197),
  // sur une page étroite, le texte passe au-dessus d'elle : où finit-il, en points depuis le haut ?
  etroite = () => asp < 1.55,
  finTexte = () =>
    portrait()
      ? 64 + 2.4 * clamp(W_ * 0.049, 18, 25)
      : clamp(W_ * 0.03, 18, 44) + 72 + 3.5 * clamp(Math.min(W_ * 0.02, H_ * 0.037), 19, 34),
  // la hauteur qu'on voit à y points du haut de la page, là où pend la lampe
  hautLampe = (y, k) => k.y + ((1 - (2 * y) / H_ + k.sh) * (k.z - LA.at[2])) / k.F,
  // la longueur de fil qu'il faut. Tant qu'il nage, la vue est plus basse : elle descend jusque sous le texte
  filLampe = () =>
    !LA.bas
      ? -1.8
      : etroite() && !pourLui()
        ? Math.max(2.8, LA.at[1] + 0.14 - hautLampe(finTexte() + 46, CT))
        : 2.8,
  balance = () => LA.a * 0.6,
  CORDE = () => {
    const c = Math.cos(balance()),
      s = Math.sin(balance()),
      x = -0.3,
      y = -LA.l - 1.88;
    return [lampeX() + c * x - s * y, LA.at[1] + s * x + c * y, LA.at[2] + 0.1];
  };
const L = { id: '', genre: '', R: null, dim: [500, 380], occ: false, r: null };
const X0 = () => 0,
  vous = (y) => [0, y, 9];
/* la chambre : m grossit quand on s'approche de l'écran */
const SCR = [0.1545, 0, 0.1576, 0.0909],
  // la lampe de bureau : du bord de son pied au bord de son abat-jour, et le milieu de l'abat-jour (voir blender/chambre.py)
  LAMPE = { g: -0.156, d: -0.037, abat: [-0.077, 0.004] },
  // vise : la souris est sur l'ordinateur ; vu : la même chose, en douceur ; onde : depuis quand
  RM = { m: 1, m0: 1, c0: [0, 0], fl: 0, rip: [0, 9, 0], lamp: 1, al: 1, voile: 0, ciel: null, vise: false, vu: 0, onde: 9 };
let vue = 'parle',
  scene = 'haut',
  T = 0,
  ptr = [0, 0],
  vuP = 99,
  repos = 0,
  seuls = 0,
  cibleR = null;
/* le temps de la scène : tout passe par ici.
   fil : la réaction dont fait partie ce qu'on programme. Si on lui demande autre chose entre-temps, tout ce fil s'arrête : voir couper() */
let TL = [],
  fil = 0,
  fils = 0;
const anim = (d, f, e, r = 0) => {
    const a = { t: -r, d, f, e, fil };
    TL.push(a);
    return a;
  },
  apres = (s, e) => anim(0, null, e, s);
function avance(dt) {
  fil = 0;
  for (const a of [...TL]) {
    if (!TL.includes(a)) continue;
    a.t += dt;
    if (a.t < 0) continue;
    fil = a.fil;
    a.f?.(a.d ? clamp(a.t / a.d) : 1);
    if (a.t >= a.d) {
      const i = TL.indexOf(a);
      if (i >= 0) TL.splice(i, 1);
      a.e?.();
    }
    fil = 0;
  }
}
/* une réaction commence */
function occuper() {
  L.occ = true;
  L.sort = false;
  L.fil = fil = ++fils;
}
const suivre = (o, c, v, k, w, dt) => {
    const x = o[k] - c[k],
      b = v[k] || 0,
      n = (b + w * x) * dt,
      e = Math.exp(-w * dt);
    v[k] = (b - w * n) * e;
    o[k] = c[k] + (x + n) * e;
  },
  ezc = (u) => 1 - Math.pow(1 - u, 3),
  ezi = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2),
  ezb = (u) => {
    const c = 1.4;
    return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2);
  };
const pj = (p, k = C) => {
    const d = k.z - p[2];
    return [((p[0] - k.x) * k.F) / d - k.shx, ((p[1] - k.y) * k.F) / d - k.sh, d];
  },
  mond = (x, y, z, k = C) => {
    const d = (k.z - z) / k.F;
    return [(x + k.shx) * d + k.x, (y + k.sh) * d + k.y, z];
  },
  pxp = (x, y) => [((x / W_) * 2 - 1) * asp, 1 - (2 * y) / H_];
const portrait = () => asp < 0.95;
function etat(s) {
  scene = s;
  document.body.dataset.s = s;
  $('nom').tabIndex = s === 'haut' ? -1 : 0; // dans la chambre, son nom est un titre, pas un bouton
  sLieu(s === 'chambre' ? 0.5 : 0.9);
  if (s === 'chambre' || s === 'atelier') lireCreneaux(); // voir rdv.js
  if (s === 'atelier') placerParole(); // son nom prend sa taille d'ici, même quand on arrive tout droit sur une carte
}

/* ---- où regarder ---- */
/* chez les projets : la vue est au ras de l'eau, il nage à côté de la fenêtre, et les suivants flottent au loin devant la lumière */
function cadreNage() {
  LT.large = 0;
  const p = portrait(),
    bas = mesurerSites(),
    // la ligne d'eau, au loin. Sur un téléphone, la lumière commence juste sous le texte de la fenêtre : il reste sur du noir
    eau = p ? clamp(bas + Math.max(W_ * 0.4, H_ * 0.152 + 6), H_ * 0.6, H_ - 206) : H_ * (H_ < 480 ? 0.6 : 0.68);
  Object.assign(CT, { x: 0, y: VOY.y, z: p ? 10.6 : 10, F: 2.4, shx: 0, sh: (2 * eau) / H_ - 1 });
  VOY.hk = p ? 1.12 : 1.26;
  let x = W_ / 2 + Math.min(W_ * 0.17, 90);
  // la sculpture du projet : devant, au bord de la lumière. ls : la moitié de sa largeur à l'écran
  VOY.ss = p ? 0.62 : 0.86;
  const ls = (0.95 * VOY.ss * CT.F * H_) / (2 * (CT.z + 1)),
    sx = p ? 12 + ls : etapeBord() + 10 + ls;
  if (!p) {
    // sur un grand écran, la lumière du fond se lève entre la sculpture et lui : elle ne passe derrière aucun texte
    const R = ((10.5 * CT.F) / (CT.z + 62)) * H_ * 0.5,
      l = clamp(etapeBord() + R + 14 + ls * 1.1, W_ * 0.5, W_ * 0.68);
    CT.shx = -pxp(l, 0)[0];
    x = clamp(l + R + H_ * 0.06, W_ * 0.6, W_ - H_ * 0.17);
  }
  const place = (x, z) => mond(pxp(x, 0)[0], 0, z, CT)[0];
  VOY.x = place(x, -3);
  VOY.sx = place(sx, -1);
  VOY.sxn = place(p ? Math.max(sx, 118) : sx, -1); // son nom est plus large
  maisons();
}
function cadreAtelier() {
  if (vue === 'projets') return cadreNage();
  LT.large = 0;
  const p = portrait();
  Object.assign(CT, {
    x: p ? (LA.en ? vueLampe() : 0.42) : asp < 1.45 ? mix(0.9, 0, (asp - 0.95) / 0.5) : 0,
    y: 1.3,
    z: p ? 10.6 : 10,
    F: 2.4,
    shx: 0,
    sh: 0.3,
  });
  if (!p && asp < 1.3) CT.z = 10.6;
  // sur un téléphone, sa tête commence sous le titre
  if (p) CT.sh = clamp((4.92 * 2.4) / 12.8 - (1 - (2 * (74 + W_ * 0.24)) / H_), 0.12, 0.62);
  maisons();
}
function cadreEau() {
  Object.assign(CT, { x: 0, y: 1.05, z: 9.4, F: 2.4, shx: 0, sh: portrait() ? 0.02 : 0.1 });
}
/* le composant est dessiné en pixels, puis lui se met exactement derrière */
function cadreComp() {
  const p = portrait(),
    F = 2.4,
    zp = -3,
    d = 13 - 0.28,
    ppu = ((F / 13) * H_) / 2,
    k = { x: 0, y: p ? 4.9 : 1.3, z: 10, F, shx: 0, sh: 0 };
  let [w, h] = L.dim,
    gx,
    bas;
  gx = p ? (W_ - w) / 2 : W_ - Math.max(24, W_ * 0.052) - w;
  bas = basDe(sousReponse());
  k.sh = -(1 - (2 * (bas + (p ? 10 : H_ * 0.028))) / H_) - (k.y * F) / 13;
  const top = bas - h,
    R = { gx, top, w, h };
  if (!p) {
    const sx = pxp(gx * 0.5, 0)[0];
    k.shx = -sx * 0.94;
  }
  Object.assign(CT, k);
  L.r = R;
  const c = mond(...pxp(gx + w / 2, top + h / 2), zp + 0.28, k);
  E.bcT = [c[0], c[1], zp];
  E.bhT = [((w / H_) * d) / F, ((h / H_) * d) / F, 0.28];
  LT.large = p ? 0 : clamp(E.bcT[0] + E.bhT[0] - 5.4, 0, 5) * 1.25; // les anneaux de devant s'écartent pour lui faire de la place

  if (p) {
    const f = mond(...pxp(gx + w * 0.755, top), zp, k),
      H = Math.min(top * 0.6, 170);
    E.fcT = [f[0], f[1] - 0.16, zp - 0.06];
    E.fsT = H / (2.05 * ppu);
    E.recul = 1.5;
    E.hpos = [-0.46, 0];
  } else {
    const f = mond(pxp(gx * 0.5, 0)[0], 0, zp, k),
      H = Math.min(H_ * 0.52, gx * 0.86);
    E.fcT = [f[0], 0, zp];
    E.fsT = H / (2.12 * ppu);
    E.recul = 0;
    E.hpos = [-0.6, 0];
  }
  // sur un grand écran tout en hauteur, sa tête ne grossit pas plus que la carte : la sculpture garde sa place
  E.hkT = clamp((top - (p ? 6 : 30 + sousMenu())) / (2.72 * ppu), 0.58, p ? Math.min(1.26, (0.27 * w) / ppu) : 1.26);
}
/* la ligne d'eau quand il est au sol : au-dessus de la barre et des suggestions */
const eauSol = () => (portrait() ? H_ * 0.7 : Math.min(H_ * 0.8, H_ - (H_ < 480 ? 112 : 160))),
  cadreSol = () =>
    Object.assign(CT, { x: 0, y: 1.3, z: 10, F: 2.4, shx: 0, sh: -(1 - (2 * eauSol()) / H_) - (1.3 * 2.4) / 13 });
/* le mot tient debout sur le plancher, la tête posée sur ses lettres */
function cadreMot(t, parole = 0) {
  const p = portrait(),
    m = graver(t),
    F = 2.4,
    zp = -3,
    d = 13,
    ppu = ((F / d) * H_) / 2,
    eau = eauSol(),
    k = cadreSol(),
    lw = m.w - 2 * m.B,
    u = Math.min(
      (p ? W_ - 44 : Math.min(W_ * (H_ < 480 ? 0.54 : 0.66), 1100)) / ppu / lw,
      (p ? H_ * (m.n > 1 ? 0.25 : 0.2) : H_ * 0.325) / ppu / m.A,
    );
  LT.large = 0;
  const ds = DESSINS[t],
    hx = (m.w * u) / 2,
    hy = (m.h * u) / 2,
    x = mond(p ? 0 : pxp(W_ * (H_ < 480 ? 0.67 : 0.53), 0)[0], 0, zp, k)[0],
    R = ds ? clamp(34 * u, 0.2, 0.95) : clamp(13 * u, 0.09, 0.46),
    vise = ds ? m.w / 2 : m.w * (lw / m.A > 5 ? 0.8 : p ? 0.6 : 0.66),
    col = (c) => m.top[clamp(Math.round(c), 0, m.w - 1)] || 0,
    haut = (c, r) => {
      let h = 0;
      for (let i = -r; i <= r; i += 2) h = Math.max(h, col(c + i));
      return h;
    };
  // une boule qui roule sur le mot : on garde l'endroit où elle tient, sans couvrir un point ni un accent
  let K = Math.min(1.26, 0.6 + ((0.31 * m.A) / m.n) * u) / u,
    b = -1e9,
    bx = vise,
    ht = 0;
  const appui = (c) => {
    let h = 0;
    for (let i = -0.96; i < 0.97; i += 0.08) {
      const y = col(c + i * K);
      if (y) h = Math.max(h, y - K * (1 - Math.sqrt(1 - i * i)));
    }
    return h;
  };
  for (let c = ds ? vise : m.B + 4; c < (ds ? vise + 1 : m.w - m.B - 4); c += 3) {
    const h = appui(c),
      v = Math.max(0, h - haut(c, K * 0.3));
    let n = 0,
      cache = 0;
    for (let i = -0.6; i < 0.61; i += 0.08) n += col(c + i * K) > h - 0.2 * K ? 1 / 16 : 0;
    // un point ou une grande lettre ne doit pas lui passer devant les yeux
    for (let i = -0.9; i < 0.91; i += 0.06) cache = Math.max(cache, (col(c + i * K) - h) / K);
    const s =
      (-Math.abs(c - vise) / m.w) * 2.4 -
      (1 - Math.min(1, n)) * 1.3 -
      (v / K) * 3 -
      Math.max(0, cache - 0.28) * 5 +
      (h / m.A) * 0.35;
    if (s > b) {
      b = s;
      bx = c;
      ht = h;
    }
  }
  const e_ = clamp(((m.A / m.n) * u) / 2.1, 0.28, 1),
    sol = 0.34 * mix(0.42, 1, e_);
  E.tt = {
    c: [x, sol + hy - (m.B + m.b) * u, zp],
    h: [hx, hy],
    u,
    R,
    top: sol + ht * u,
    px: (bx - m.w / 2) * u,
  };
  E.hkT = Math.min(
    clamp((eau - E.tt.top * ppu - (p ? Math.max(110, parole + 14) : 18)) / (2.72 * ppu), 0.5, 1.26),
    0.6 + ((0.31 * m.A) / m.n) * u,
  );
  E.tt.e = e_;
  E.tt.pose = ds ? 0.96 : mix(1.04, 0.86, ss(1.1, 2.3, m.A * u));
  K = E.hkT / u;
  E.tt.br = [-1, 1].map((s) => {
    const a = haut(bx + s * 0.84 * K, 4),
      c = haut(bx + s * 1.1 * K, 4);
    return {
      a: (a - ht) * u,
      b: (c - ht) * u,
      ok: Math.min(a - ht, c - ht) > -0.42 * K && Math.max(a - ht, c - ht) < 0.62 * K,
    };
  });
}
function placer(d = 0) {
  const a = { bc: [...E.bc], bh: [...E.bh], fc: [...E.fc] },
    f = (u) => {
      const e = ezi(u);
      for (let i = 0; i < 3; i++) {
        E.bc[i] = mix(a.bc[i], E.bcT[i], e);
        E.bh[i] = mix(a.bh[i], E.bhT[i], e);
        E.fc[i] = mix(a.fc[i], E.fcT[i], e);
      }
    };
  E.fsc = E.fsT;
  E.hkc = E.hkT;
  d ? anim(d, f) : f(1);
}

/* ---- les gouttes d'encre ---- */
const NOIR = { enc: [0.004, 0.004, 0.006], enb: [0.03, 0.016, 0.05] },
  NUIT = { enc: [0.1, 0.008, 0.3], enb: [0.95, 0.2, 0.1] };
/* les étapes de son parcours : celle d'un projet prend sa sculpture et ses couleurs */
const JALONS = PARCOURS.map((e) => {
  const i = PROJETS.findIndex((p) => p.t === e.projet),
    { fo, enc, enb, css } = PROJETS[i] || {};
  return { fo, enc, enb, css, ...e, carte: i < 0 ? '' : 'p' + i };
});
/* son premier Tetris ne rejoint les projets qu'une fois trouvé, et le navigateur s'en souvient : voir trouvaille.js */
const trouve = { v: false };
try {
  trouve.v = localStorage.getItem('trouve') === 'tetris';
} catch {}
const GT = [
  ...PROJETS.map((p, i) => ({ id: 'p' + i, nom: p.t, ...p })),
  { id: 'tetris', nom: TROUVE.t, ...TROUVE, jeu: true },
  { id: 'noir', nom: 'Votre problème', ...NOIR, noir: 1, fo: 8, css: '#17141d', n: 5 },
  {
    id: 'parcours',
    nom: 'Parcours',
    enc: JALONS[0].enc,
    enb: JALONS[0].enb,
    css: JALONS[0].css,
    fo: JALONS[0].fo,
    n: 1,
    jalons: JALONS,
  },
  { id: 'rdv', nom: 'Rendez-vous', ...NUIT, fo: 7, css: '#3b1596', n: 4 },
  { id: 'question', nom: '', ...NUIT, fo: 0, css: '#3b1596', n: 3 },
  { id: 'resume', nom: ATELIER.titre, enc: ATELIER.etapes[1].enc, enb: ATELIER.etapes[2].enb, css: ATELIER.css, fo: 0, n: 2, resume: true }, // voir atelier.js
];
GT.forEach((g, i) =>
  Object.assign(g, {
    P: [0, 9, -1],
    V: [0, 0, 0],
    r: 0,
    rc: 0,
    h: [0, 9, -1],
    m: 'absent',
    ph: i * 1.7,
    sur: 0,
    o: 0,
    e: [0, 0],
  }),
);
const gde = (i) => GT.find((g) => g.id === i),
  noire = gde('noir'),
  FEN = GT.filter((g) => g.q && (!g.jeu || trouve.v)), // les projets : des gouttes, et une fenêtre là où il s'arrête (voir traversee.js et ui.js)
  visibles = [...FEN, noire];
let vitrine = FEN[0]; // celui qui est en fenêtre
/* pl : la place de sa fenêtre à l'écran, voir mesurerSites() ; h : la même, dans le tunnel. rh : sa taille en goutte */
function maisons() {
  const p = portrait();
  for (const g of GT) {
    g.h = g.pl ? mond(...pxp(...g.pl), -1, CT) : [LA.at[0] + 1.2, 9, -1];
    g.rh = g.q ? (p ? 0.4 : 0.46) : g === noire ? (p ? 0.56 : 0.72) : 0.35;
  }
  // la dernière étape, « Votre problème » : là où est l'étoile. Voir montree(), dans sculptures.js
  noire.h = [VOY.sxn, 0.33 * VOY.ss + noire.rh + 0.14, -1];
}
function vol(g, d, e) {
  const a = [...g.P],
    h = () => versMonde([0.02, 1.55, 0.12]),
    b = () => versMonde([0, 0.62, 0.05]);
  g.m = 'vol';
  g.rc = Math.min(g.rh, 0.42); // ce qu'il peut avaler
  g.va = anim(
    d * 0.66,
    (u) => {
      const q = h(),
        v = ezi(u);
      for (let i = 0; i < 3; i++) {
        const n = mix(a[i], q[i], v) + (i === 1 ? Math.sin(u * PI) * 0.55 : 0);
        g.V[i] = (n - g.P[i]) * 30;
        g.P[i] = n;
      }
    },
    () => {
      const s = [...g.P];
      g.va = anim(
        d * 0.34,
        (u) => {
          const q = b(),
            v = u * u;
          for (let i = 0; i < 3; i++) {
            const n = mix(s[i], q[i], v);
            g.V[i] = (n - g.P[i]) * 30;
            g.P[i] = n;
          }
        },
        () => {
          g.m = 'dedans';
          g.r = 0;
          g.rc = 0;
          e();
        },
      );
    },
  );
}
function rendre(g) {
  g.P = versMonde([0, 0.8, 0.1]);
  g.V = [-1.5, 5.5, 1];
  g.r = 0.02;
  g.rc = 0;
  g.D = null; // elle retrouve son chemin d'elle-même
  g.cache = false;
  g.m = visibles.includes(g) ? 'libre' : 'part';
}

/* ---- lui, quand on lui confie quelque chose ---- */
function boire(g) {
  if (E.quan > 0.04) teindre(g, 0.5); // il lui reste de la couleur : elle vire à la nouvelle, sans sauter
  else {
    E.enc = [...g.enc];
    E.enb = [...g.enb];
    E.sepa = g.noir ? 0.35 : 0.5;
    E.plis = g.noir ? 0.95 : 0.38;
  }
  E.qv = 0.95;
  E.qc = 1;
  E.haut = HD[1].v + 1;
  E.agit = Math.max(E.agit, 0.8);
  E.saut.w -= 4.2;
  E.wc = 1.16;
  gouttes(3, versMonde([0, 0.9, 0]), 0.7);
  sGoutte(420, 0.2);
  [0, 2, 4].forEach((k, i) => sNote(g.n + k, 0.055, 0.12 + i * 0.13));
  apres(0.9, () => (E.wc = 1));
  if (g.noir) assombrir();
}
function assombrir() {
  LT.nacre = 1;
  LT.ecl = 1;
  LT.lamp = 0;
  LT.remp = 0.72;
  sClic();
  E.irT = [0.26, 0.25, 0.34];
}
function fondre() {
  E.f = 'flaque';
  E.agit = 1;
  LT.meca += 1;
  sPlouf(0.26);
  for (let i = 0; i < 5; i++) {
    const a = i * 1.3;
    onde(E.x + 2 + Math.cos(a) * 1.8, E.z + Math.sin(a) * 1.2, 0.7, 9);
  }
  const s = E.quan > 0.5 ? -1 : 1;
  teinte(E.x + 1.6, E.z + 0.6, 1.7, 5 * s);
  teinte(E.x - 1, E.z + 0.9, 1.1, 4 * s);
  teinte(E.x + 3.4, E.z + 0.4, 1.2, 3);
}
function teindre(g, d) {
  const a = [...E.enc],
    b = [...E.enb],
    s = E.sepa,
    p = E.plis,
    q = g.plis ?? (g.noir ? 0.95 : 0.38);
  anim(d, (u) => {
    for (let i = 0; i < 3; i++) {
      E.enc[i] = mix(a[i], g.enc[i], u);
      E.enb[i] = mix(b[i], g.enb[i], u);
    }
    E.sepa = mix(s, g.noir ? 0.35 : 0.5, u);
    E.plis = mix(p, q, u);
  });
}
function jour() {
  LT.ecl = 0;
  LT.lamp = 1;
  LT.remp = 1.25;
  LT.nacre = 0;
  E.irT = null;
  sClic();
}
/* un geste (il danse, il éternue...) : tout ce qu'il programme porte le même fil. On peut donc l'arrêter n'importe quand */
const GESTE = { fil: 0, fin: null }; // fin : ce qu'il faut remettre en place, en plus de lui, s'il ne va pas au bout
function faire(geste) {
  cesser();
  const av = fil;
  GESTE.fin = null;
  GESTE.fil = fil = ++fils;
  geste();
  fil = av;
}
/* il s'arrête au milieu de son geste, et se remet droit, d'où qu'il soit */
function cesser() {
  const n = TL.length;
  TL = TL.filter((a) => a.fil !== GESTE.fil);
  if (!GESTE.fil || TL.length === n) return void (GESTE.fil = 0); // il avait déjà fini
  GESTE.fil = 0;
  const av = fil,
    { oy } = E,
    { tire } = LA;
  fil = 0;
  finConte();
  cibleR = null;
  Object.assign(E, { danse: 0, penche: 0, tourne: 0, hoche: 0, vif: 1, oc: 0.6, cc: 1, wc: 1, pc: 0, closC: 0, bras: null });
  if (oy) anim(0.4 + 0.08 * Math.abs(oy), (u) => (E.oy = mix(oy, 0, ezi(u))));
  if (tire) anim(0.2, (u) => (LA.tire = tire * (1 - u)));
  if (LA.en) montrerLampe(false);
  if (LT.ecl) jour();
  GESTE.fin?.();
  fil = av;
}
/* il rend la couleur de ce qu'il a bu */
const rincer = (v = 0.7) => Object.assign(E, { qv: v, qc: 0, haut: 6 });
/* il obéit au dernier ordre : ce qu'il était en train de faire s'arrête là, et la suite repart d'où il est */
function couper() {
  cesser();
  Object.assign(ATE, { demande: false, rapide: -1 });
  if (ATE.invite) {
    // il attendait un oui : sa question s'efface avec ses deux réponses
    ATE.invite = null;
    taire();
    proposer(suitesDe('probleme'));
    inviter();
  }
  if (!L.occ) return;
  TL = TL.filter((a) => a.fil !== L.fil);
  fil = 0;
  L.occ = L.sort = false;
  cibleR = null;
  Object.assign(E, { oc: 0.6, wc: 1, penche: 0 });
  if (LT.ecl) jour();
  for (const g of GT)
    if (g.m === 'vol' || g.m === 'lancee') Object.assign(g, { m: 'part', V: [rr(-1, 1), 2, 0] }); // la goutte lui échappe
    else if (g.m === 'dedans') Object.assign(g, { m: 'absent', r: 0 });
  if (E.f === 'corps' || E.f === 'nage') {
    // il n'avait pas encore fondu : c'est comme s'il n'avait rien commencé
    if (L.id) laisser();
    compo(false);
    apres(2.4, () => {
      if (!L.id && !L.occ && !GESTE.fil && E.qc) rincer(); // on ne lui a rien demandé d'autre
    });
  } else if (E.f === 'flaque') {
    Object.assign(E, { fgc: 0, tgc: 0, gpc: 0 });
    VOY.carte = '';
    cacher();
    L.id = L.genre = 'attente';
    L.R = { id: 'attente', genre: 'attente', g: gde('question') };
  }
}
/* il quitte ce qu'il montrait sans reprendre sa pose : on sait déjà où il va, et la suite lui donne aussitôt sa forme */
function laisser() {
  const g = L.R?.g;
  cacher();
  taire();
  Object.assign(E, { fgc: 0, tgc: 0, gpc: 0, agit: 1 });
  VOY.carte = '';
  if (LUM.ecl > 0.1) jour();
  if (g) Object.assign(g, { m: 'absent', r: 0 });
  L.id = L.genre = '';
  L.R = null;
  marque();
}
/* de ce qu'il montrait à son corps, d'une traite : pour danser, sauter, chanter */
function debout() {
  laisser();
  Object.assign(E, { f: 'corps', x: 0, z: -3, hkc: 1.26 });
  cadreAtelier();
  barre('centre');
  compo(false);
  sPlouf(0.2);
  gouttes(3, [1, 1, E.z], 1);
}
/* l'IA cherche : il attend en flaque, et la flaque remue. Dès que la réponse arrive, elle en sort */
function patienter(g) {
  if (L.id) laisser();
  vue = 'parle';
  L.id = L.genre = 'attente';
  L.R = { id: 'attente', genre: 'attente', g };
  E.x = 0;
  E.z = -3;
  fondre();
  cadrer(L.R);
  E.hkc = E.hkT;
  barre('bas');
  compo(true);
  dire('Laissez-moi chercher…');
  L.occ = false;
  L.flaque = T;
  remuer();
}
function remuer() {
  if (L.genre !== 'attente' || L.occ || calme) return;
  Object.assign(HUM, { n: 'curieux', t: 1 }); // il cherche : ça se voit sur son visage
  E.agit = Math.max(E.agit, 0.75);
  onde(E.x + rr(-2.2, 2.2), E.z + rr(-0.5, 0.9), 0.6, rr(6, 11));
  teinte(E.x + rr(-1.8, 1.8), E.z + rr(-0.2, 0.7), 1.1, 4);
  sGoutte(rr(260, 420), 0.05);
  apres(0.38, remuer);
}
/* le rythme. Tout ce qui s'ouvre met environ une seconde et demie, qu'on clique une carte, qu'on pose une question ou qu'on entre chez les projets :
   de quoi admirer, jamais de quoi attendre. Les autres durées se règlent sur celle-ci : une goutte, de la barre jusqu'à lui */
const GOUTTE = 0.42;
/* un seul chemin pour tout ce qu'il devient.
   R = {id, genre:'fiche' (un panneau) | 'mot' (des lettres géantes) | 'geste', g : la goutte qu'il boit, v, d, fo, act...} */
function devenir(R) {
  if (scene !== 'atelier' || L.occ || (L.id && L.id === R.id && R.genre === 'fiche' && !R.corps))
    return false;
  repos = 0;
  finConte();
  const av = L.id ? L.genre : '',
    g = R.g,
    v = calme ? 0.2 : GOUTTE; // tout s'ouvre au même rythme : une carte, un mot géant, la première fois comme les suivantes
  occuper();
  indice('');
  taire();
  if (av) {
    cacher();
    E.fgc = 0;
    VOY.carte = '';
    E.tgc = 0;
    if (!g.noir && LUM.ecl > 0.1) jour();
    const o = L.R?.g;
    if (o && o !== g) {
      o.m = 'absent';
      o.r = 0;
    }
  }
  L.id = R.id;
  L.genre = R.genre;
  L.R = R;
  marque();
  // en refermant, on retrouve la fenêtre du projet qu'on vient de lire. Pendant ce temps, le tunnel avance jusqu'à lui
  const f = gde(R.id);
  if (f?.q) vitrine = f;
  if (f?.j != null && f.j !== VOY.vise) reprendre(f.j);
  if (R.genre !== 'geste') barre(R.genre === 'fiche' && H_ < 480 && !portrait() ? 'partie' : 'bas');
  if (g.m !== 'libre') {
    if (g.m !== 'lancee') {
      g.P = av ? [HD[0].v - 1.2, Math.min(HD[1].v + 4, 8.4), -1] : [LA.at[0] + 1.3, 8.2, -1];
      g.r = 0.05;
    }
  }
  if (R.genre === 'mot') setTimeout(() => carte(R.v), 90); // prêt avant qu'il en ait besoin
  if (R.bu) {
    g.m = 'absent';
    arriver(R, av, v);
    return true;
  }
  E.oc = 1.5;
  cibleR = () => g.P;
  sNote(g.n, 0.06);
  vol(g, (av ? 0.72 : 0.95) * v, () => arriver(R, av, v));
  return true;
}
function arriver(R, av, v) {
  const g = R.g;
  cibleR = null;
  E.oc = 0.6;
  if (R.genre === 'geste') {
    if (R.bu) teindre(g, 0.4);
    else boire(g);
    if (g.plis != null) E.plis = g.plis;
    apres(0.28, () => {
      ressentir(R.hum);
      if (R.fait) faire(R.fait);
      if (R.d) dire(R.d, R.act);
    });
    apres(0.75, () => {
      if (L.R === R) {
        L.id = '';
        L.genre = '';
        L.R = null;
        L.occ = false;
        marque();
      }
    });
    g.m = 'absent';
    if (!R.garde)
      apres(R.duree || 4.6, () => {
        if (!L.id && !L.occ && E.qc && dernier === R) rincer();
      });
    dernier = R;
    return;
  }
  if (!av) {
    boire(g);
    apres(0.62 * v, () => {
      fondre();
      cadrer(R);
      compo(true);
    });
    apres(1.16 * v, () => {
      lever(R, 0);
      E.agit = 0.8;
      gouttes(4, [R.genre === 'mot' ? E.tt.c[0] : E.bc[0], 1, -3], 1);
      sPlouf(0.14);
    });
    apres(1.16 * v + (R.genre === 'fiche' ? 0.63 : 0.72), () => {
      montrer(R);
      L.occ = false;
    });
  } else {
    E.agit = 1;
    E.saut.w -= 2.5;
    sGoutte(420, 0.18);
    [0, 2].forEach((k, i) => sNote(g.n + k, 0.05, 0.1 + i * 0.12));
    if (g.noir) assombrir();
    else LT.nacre = 0;
    teindre(g, 0.5);
    teinte((av === 'mot' ? E.tt.c[0] : E.bc[0]) - 1, -2.1, 1.2, -4);
    cadrer(R);
    const deja = av === 'attente', // il est déjà en flaque : le mot en sort, une fois qu'elle s'est étalée
      reste = calme ? 0 : Math.max(0, 0.3 - (T - (L.flaque ?? -9)));
    if (av !== R.genre && !deja) {
      fondre();
      if (R.genre === 'mot') E.gpc = 0;
    }
    apres(deja ? 0.1 + reste : av !== R.genre ? 0.38 : 0.22, () => {
      lever(R, av === R.genre ? 0.45 : 0);
      E.agit = 0.7;
    });
    apres(deja ? 0.82 + reste : av !== R.genre ? 1.08 : R.genre === 'fiche' ? 0.88 : 0.94, () => {
      montrer(R);
      L.occ = false;
    });
  }
}
let dernier = null;
function cadrer(R) {
  if (R.genre === 'atelier') cadreEtabli();
  else if (R.genre === 'attente') {
    cadreSol();
    E.hkT = 1.12;
  } else if (R.genre === 'mot') cadreMot(R.v, hauteurParole(R));
  else {
    L.dim = R.dim || mesure(R);
    R.dim = null;
    cadreComp();
  }
}
function lever(R, d) {
  if (R.genre === 'mot') {
    const a = E.plis;
    anim(0.5, (u) => (E.plis = mix(a, 0.86, u)));
    E.f = 'mot';
    E.gpc = 0;
    E.fgc = 0;
    E.hkc = E.hkT;
    apres(0.08, () => {
      E.tgc = 1;
      sNote(R.g.n + 2, 0.05);
    });
  } else {
    const a = E.plis,
      b = R.g.noir ? 0.95 : 0.38;
    anim(0.5, (u) => (E.plis = mix(a, b, u)));
    placer(d);
    E.f = 'panneau';
    E.tgc = 0;
    apres(d ? 0 : 0.16, () => {
      E.gpc = 1;
    });
    apres(d ? 0.12 : 0.44, () => {
      sNote(R.g.n + 2, 0.05);
      const de = gde(R.id),
        carte = de?.q ? R.id : de?.jalons?.[0].carte; // un projet, ou un parcours qui commence par un projet
      if (de?.resume) return; // son étoile : voir etabli.js
      if (carte) return void (VOY.carte = carte); // sa sculpture à lui : voir sculptures.js
      E.fo = R.fo ?? R.g.fo;
      E.fgc = 1;
      if (E.fo === 7) reglerHorloge(10, 10);
    });
  }
}
/* la sculpture s'enfonce et ressort sous une autre forme, dans une autre encre.
   On peut défiler aussi vite qu'on veut : elle ne remonte que pour la dernière demandée */
let plonge_ = null;
function resculpter(s) {
  const R = L.R;
  teindre(s, 0.8);
  if (plonge_?.R === R) return void (plonge_.s = s);
  const c = (plonge_ = { R, s });
  E.fgc = 0;
  VOY.carte = '';
  sGoutte(300, 0.09);
  onde(E.fc[0], E.fc[2] + 1, 0.7, 6);
  apres(0.3, () => {
    if (plonge_ === c) plonge_ = null;
    if (L.R !== R || L.occ) return; // on a refermé pendant qu'elle était sous l'eau
    E.neuve = 1.3;
    if (c.s.carte) VOY.carte = c.s.carte;
    else {
      E.fo = c.s.fo;
      E.fgc = 1;
      if (E.fo === 7) reglerHorloge(10, 10);
    }
    sNote(JALONS.indexOf(c.s), 0.05);
    onde(E.fc[0], E.fc[2] + 1, 0.8, 8);
  });
}
function ouvrir(id) {
  if (['noir', 'atelier', 'resume'].includes(id)) return commencer(); // pas de formulaire : on en parle. Voir atelier.js
  if (L.id === id && !L.sort) return false; // il y va déjà, ou il y est
  entendu();
  couper();
  if (L.id === id) laisser(); // elle se refermait : elle se rouvre
  oublier();
  const p = PROJETS[id.slice(1)],
    projet = !!gde(id)?.q,
    k = p && id[0] === 'p' ? ['projet', id.slice(1)] : [FICHES[id] || id];
  const R = { id, genre: 'fiche', g: gde(id), fo: gde(id).fo };
  LUES.add(cleDe(...k));
  // un projet : deux pastilles sous la barre mènent aux voisins
  R.pas = projet;
  proposer(R.pas && enVerre() ? PAS_ : suitesDe(...k));
  if (R.pas && (R.dem = enVerre())) R.dim = mesure(R);
  return devenir(R);
}
function fermer(suite) {
  if (!L.id || L.sort) return;
  RET.recule = true; // fermer, c'est déjà revenir : voir retour.js
  if (L.genre === 'atelier') return quitterAtelier(suite);
  if (L.genre === 'attente' || VB.envoi) oublier();
  if (L.occ) {
    couper();
    if (!L.id) return reprendrePose();
  }
  occuper();
  L.sort = true;
  feuillette = false;
  sansPas();
  repos = 0;
  const R = L.R,
    g = R.g;
  cacher();
  taire();
  E.fgc = 0;
  VOY.carte = '';
  E.tgc = 0;
  apres(0.06, () => {
    E.gpc = 0;
    E.agit = 1;
  });
  apres(0.17, () => {
    fondre();
    cadreAtelier();
    E.hkc = vue === 'projets' ? VOY.hk : 1.26;
    if (LUM.ecl > 0.1) jour();
  });
  apres(0.55, () => {
    if (vue === 'projets') Object.assign(E, { f: 'nage', x: placeX(VOY.l), z: -3 });
    else Object.assign(E, { f: 'corps', x: 0, z: -3 });
    E.agit = 0.6;
    gouttes(3, [1, 1, E.z], 1);
    barre(vue === 'projets' ? 'bas' : 'centre');
  });
  apres(0.8, () => {
    E.qv = 1.15;
    E.qc = 0;
    E.oc = 1.5;
    E.haut = 6;
  });
  apres(1.05, () => {
    E.oc = 0.6;
    rendre(g);
    sGoutte(640, 0.14);
    sVoix([2, 0], 0.05);
    L.id = '';
    L.genre = '';
    L.R = null;
    L.occ = L.sort = false;
    marque();
    compo(false);
    apres(1.1, retour_);
    if (R.id === 'resume' && enCours()) proposer(suitesDe('probleme')); // refermée sans l'envoyer
    if (typeof suite === 'function') suite();
    else if (g.q && vue === 'projets' && !E.invite) {
      E.invite = 1;
      apres(1.2, () => {
        if (!L.id && scene === 'atelier')
          direEnBas('On continue\u00a0? L’étoile, tout au bout, attend votre problème.', 'On continue\u00a0?');
      });
    } else devise();
  });
}
/* on l'a arrêté avant qu'il ne fonde : il se remet, simplement */
function reprendrePose() {
  if (E.qc) Object.assign(E, { qv: 1.15, qc: 0, haut: 6 });
  cadreAtelier();
  if (vue === 'parle') seRelever();
  rangerGouttes();
  barre(vue === 'projets' ? 'bas' : 'centre');
  devise();
}
/* une demande part de p : ses lettres remontent vers Ahmet, là-haut */
function envoler(p) {
  ECR.msg = true;
  for (let i = 0; i < 46; i++)
    apres(i * 0.03, () => {
      lettre(
        p[0] + rr(-1.6, 1.6),
        p[1] + rr(-1, 1),
        p[2] + rr(-0.3, 0.6),
        rr(0.26, 0.46),
        rr(3.5, 8.5),
        1,
        -1,
      );
      if (i % 6 === 0) sNote((i / 6) | 0, 0.05);
    });
}
/* le mail est prêt dans une autre application */
function envoyer() {
  if (L.occ) return;
  const p = L.genre === 'fiche' ? [E.bc[0], E.bc[1], E.bc[2] + 0.8] : [HD[0].v, HD[1].v + 1, HD[2].v + 0.6],
    go = () => {
      sVoix([0, 1, 3], 0.07);
      cibleR = () => [p[0], 8, 2];
      envoler(p);
      apres(2.2, () => {
        cibleR = null;
      });
      apres(0.9, () => dire('Envoyez le mail qui vient de s’ouvrir, et je le transmets à Ahmet.'));
    };
  if (L.id) fermer(go);
  else go();
}
/* les gouttes ne sortent de l'eau que si l'on demande les projets, la plus proche d'abord */
function rangerGouttes() {
  const v = vue === 'projets' && !L.id;
  for (const g of visibles) {
    if (v) {
      if (g.m === 'absent' || g.m === 'part' || g.cache)
        Object.assign(g, {
          m: 'libre',
          D: [0, -1.5, 0],
          V: [0, 0, 0],
          r: 0,
          rc: 0,
          nait: 0.12 + 0.1 * Math.abs(g.j - VOY.vise),
        });
      g.cache = false;
    } else if (g.m === 'libre') g.cache = true;
  }
}
function compo(v) {
  document.body.classList.toggle('compo', v);
  rangerGouttes();
}
/* vers : celui qu'on veut voir. Sinon, on entre par le premier */
function voirProjets(vers) {
  if (scene !== 'atelier') return;
  entendu();
  couper();
  finConte();
  repos = 0;
  if (vue === 'projets' && !L.id) return;
  if (vue === 'projets' && L.genre !== 'attente') return fermer();
  const la = vue === 'projets'; // on l'arrête pendant qu'il ouvrait une carte : il revient à ce projet-là
  if (L.id) {
    laisser();
    body.classList.remove('compo');
  }
  vue = 'projets';
  LUES.add('projets');
  proposer(suitesDe('projets'));
  if (E.qc) Object.assign(E, { qv: 1.15, qc: 0, haut: 6 }); // il rend la couleur de ce qu'il avait bu
  if (LA.ote < 0.5) LA.w += 0.7;
  if (!la) vitrine = vers?.q ? vers : FEN[0]; // on entre toujours par le premier, même si on en a déjà vu d'autres
  reprendre((la ? vitrine : vers || vitrine).j);
  cadreAtelier();
  barre('bas');
  rangerGouttes();
  plongerNage();
  VOY.entre = la || !etape().q ? 0 : 4;
  visibles.forEach((g, i) => i < 7 && sNote(i, 0.045, 0.3 + i * 0.12));
  marque();
  sVoix([0, 2], 0.05);
  taire(); // rien d'écrit : les sculptures et les noms suffisent
}
/* sous la fenêtre d'un projet. Sur un petit écran, il en dit moins ; sur un téléphone couché, il n'y a pas la place */
function direEnBas(t, court) {
  if (H_ < 480) return taire();
  dire(H_ < 600 ? court : t, [], true);
}

/* ---- son bureau, d'abord ---- */
let monde = false,
  attend = null,
  court = false,
  apresPlongee = null;
/* sur un téléphone, l'écran prend presque toute la largeur et se glisse entre le texte et le bouton : son code reste entier et lisible.
   Le bord de la page ne coupe jamais la lampe : on la voit en entier sur une grande tablette, sinon seule sa lumière se voit */
const cadreChambre = () => {
    const p = portrait();
    RM.vb = -9;
    if (!p) {
      RM.c0 = [asp < 1.3 ? 0.05 : 0, 0];
      RM.m0 = 1;
      return;
    }
    const t = $('titre').offsetTop,
      h = $('phrase'),
      y0 = t + h.offsetTop + h.offsetHeight,
      y1 = t + $('entrer').offsetTop,
      tout = W_ >= 1000 && asp >= 0.7,
      w = Math.min(W_ * 0.88, (y1 - y0 - 34) * 1.72, tout ? 620 : Math.max(620, W_ * 0.83)),
      k = w / (2 * SCR[2] * 1.2 * H_),
      l = (w * SCR[3]) / SCR[2],
      Y = clamp(H_ * 0.47, y0 + 18 + l / 2, Math.max(y0 + 18 + l / 2, y1 - 26 - l / 2)),
      v = 1 / (2.4 * k),
      x = tout ? (LAMPE.g + SCR[0] + SCR[2]) / 2 : Math.max(SCR[0], LAMPE.d + asp * v);
    RM.m0 = k;
    RM.c0 = [x, clamp(SCR[1] - (1 - (2 * Y) / H_) * v, -0.403 + v, Math.max(0.473 - v, -0.403 + v))];
    RM.vb = 1 - (2 * y0) / H_;
  },
  centreVue = () => {
    const k = Math.pow(RM.m / RM.m0, 1.3);
    return [SCR[0] + (RM.c0[0] - SCR[0]) / k, SCR[1] + (RM.c0[1] - SCR[1]) / k];
  },
  dansVue = (x, y) => {
    const c = centreVue();
    return [(x - c[0]) * 2.4 * RM.m, (y - c[1]) * 2.4 * RM.m];
  };
function bureau() {
  etat('haut');
  cadreChambre();
  RM.m = RM.m0 * 1.1;
  RM.voile = 0.62;
  anim(calme ? 0.01 : 2.6, (u) => {
    if (scene === 'haut' && !RM.part) RM.m = RM.m0 * mix(1.1, 1, ezc(u));
  });
}
/* on entre : l'écran ondule comme de l'eau, puis on passe au travers */
function plongerDans(suite) {
  if (scene !== 'haut' || RM.part) return;
  reveiller();
  if (suite) apresPlongee = suite;
  if (!monde) {
    attend = true;
    $('entrer').firstElementChild.textContent = 'On entre dès que je suis prêt…';
    return;
  }
  attend = null;
  body.classList.add('monde');
  RM.part = true;
  ECR.yc = 0;
  if (ECR.joie < 9) Object.assign(ECR, { joie: 9, n: Math.max(ECR.n, 230) }); // la fête est finie, on y va
  sPlouf(0.25);
  [0, 2, 4].forEach((n, i) => sNote(n, 0.06, i * 0.09));
  RM.rip = [1, 0, 0];
  anim(2.6, (u) => (RM.rip = [1 - ss(0.35, 1, u), u * 2.6, 0]));
  if (calme) {
    RM.part = false;
    return direct();
  }
  apres(0.3, () => plonger(dejaVu));
}
let dejaVu = false;
/* on traverse l'écran */
function plonger(c) {
  court = c;
  etat('chambre');
  const v0 = RM.voile,
    m0 = RM.m;
  body.classList.add('dedans');
  bruit(180, 1500, 0.16, 1.7, 0.7, 'bandpass');
  jouer((c, t) => {
    const o = c.createOscillator(),
      g = env(c, t, 0.22, 1.1, 1.1);
    o.frequency.setValueAtTime(46, t);
    o.frequency.exponentialRampToValueAtTime(150, t + 1.5);
    o.connect(g);
    o.start(t);
    o.stop(t + 2.3);
  });
  let av = m0;
  anim(
    1.65,
    (u) => {
      const e = Math.pow(u, 2.1);
      RM.m = m0 * Math.exp(Math.log(5.2 / m0) * e);
      RM.voile = v0 * (1 - ss(0, 0.4, u));
      RM.fl = clamp((1 - av / RM.m) * 3.2, 0, 0.3);
      av = RM.m;
    },
    () => {
      RM.fl = 0;
      voler();
    },
  );
}
/* le code : on vole entre les accolades ; elles deviennent des arches, les lettres tombent et deviennent l'eau */
const VOL = (() => {
  const N = 240,
    D = 5.3,
    S = [0];
  for (let i = 0; i < N; i++) {
    const t = (i / N) * D,
      v = t < 0.62 ? 1.1 + 7 * t * t : Math.max(0.02, (3.8 + 32 * ss(0.62, 1.6, t)) * (1 - ss(1.7, D, t)));
    S.push(S[i] + (v * D) / N);
  }
  return { N, D, S, L: S[N] };
})();
function voler() {
  etat('plongee');
  nba = 0;
  avz = eauZ = 0;
  reprendre(vitrine.j);
  const Z = 10 + VOL.L,
    D0 = 2.2;
  Object.assign(LUM, { code: 1, eauC: 1, gra: 0, lamp: 0, soi: 0.45, ecl: 0 });
  LT.ecl = 0;
  LT.lamp = 0;
  LT.remp = 0.75;
  LT.nacre = 0;
  Object.assign(LA, { a: 0, w: 0, bas: false, en: false, l: -1.8, vl: 0 });
  Object.assign(E, {
    f: 'nage',
    x: -0.5,
    z: -19,
    oy: -9,
    hk: 1.26,
    hkc: 1.26,
    cc: 0,
    cour: 0,
    oc: 0.12,
    ouv: 0.12,
    quan: 0,
    qc: 0,
    wc: 1,
    penche: 0,
  });
  neuf = true;
  const ky = 2.4 / (D0 * 2 * 2.4 * 5.2 * SCR[3]),
    a = { x: 0, y: 3.25, F: 2.4, shx: 0 };
  Object.assign(CT, { ...a, z: Z, sh: 0 });
  Object.assign(C, CT);
  for (const q in CV) CV[q] = 0;
  const V_ = apresPlongee ? 3.2 : court ? 1.5 : 1; // on sait où il va : on y file
  LUM.pt = [Z - D0, ky, 1, 1];
  anim(
    VOL.D / V_,
    (u) => {
      const i = u * VOL.N,
        j = Math.min(VOL.N - 1, i | 0),
        d = mix(VOL.S[j], VOL.S[j + 1], i - j),
        t = u * VOL.D,
        z = Z - d,
        fin = ss(0.7, 1, u);
      Object.assign(CT, {
        x: 0,
        y: mix(3.25, 1.05, ss(0.42, 0.95, u)),
        z: mix(z, z - 0.6, fin),
        F: 2.4,
        shx: 0.1 * Math.sin(t * 0.9) * ss(0.8, 1.8, t) * (1 - fin),
        sh: mix(0, portrait() ? 0.02 : 0.1, ss(0.1, 0.5, u)),
      });
      Object.assign(C, CT);
      for (const q in CV) CV[q] = 0;
      LUM.pt = [Z - D0, ky, d < D0 + 0.2 ? 1 : 0, 1 - ss(0, 0.45, t)];
      LUM.code = 1 - ss(0.4, 0.8, u);
      LUM.eauC = 1 - ss(0.5, 0.92, u);
      LUM.gra = 0.13 * ss(0.55, 0.95, u);
      LUM.soi = mix(0.45, 1, ss(0.35, 0.95, u));
      if (u > 0.9 && !LA.bas) descendre();
      if (t > 1.3 && u < 0.86) {
        const n = t > 2.2 ? 2 : 1;
        for (let i = 0; i < n; i++)
          if (Math.random() < 0.75) {
            const zz = C.z - rr(6.5, 27);
            if (zz > -27)
              lettre(
                rr(-1, 1) * Math.min(6.2, (C.z - zz) * 0.62),
                rr(5.4, 8.2),
                zz,
                rr(0.28, 0.62),
                -rr(1, 5),
                1,
              );
          }
      }
    },
    () => {
      LUM.code = LUM.eauC = 0;
      LUM.gra = 0.13;
      LUM.soi = 1;
      LUM.pt = [0, 0, 0, 0];
      CK = 2.2;
      cadreEau();
      etat('eau');
      NAISSANCE = Date.now();
      RM.part = false;
      if (apresPlongee) surgir();
      else if (court) grandir();
      else rencontre();
    },
  );
  for (let i = 0; i < 9; i++)
    apres((0.5 + i * 0.42) / V_, () => sNote([0, 2, 4, 5, 4, 2, 0, 3, 1][i], 0.05, 0, 1.4));
  apres(1.0 / V_, () => bruit(700, 240, 0.13, 2.6, 0.6, 'lowpass'));
  apres((VOL.D * 0.62) / V_, () => bruit(300, 900, 0.1, 2.2, 0.5, 'lowpass'));
}
/* on a demandé quelque chose dès l'accueil : sa tête sort de l'eau, la lampe s'allume, et il s'en occupe. La rencontre attendra */
function surgir() {
  Object.assign(E, { f: 'nage', x: 0, z: -3, oy: -2.6, cc: 1, cour: 1, oc: 0.6, hk: 1.26, hkc: 1.26 });
  neuf = true;
  cibleR = null;
  Object.assign(LA, { bas: true, en: false, vl: 0, l: 2.8, m: 0.19, ote: portrait() ? 1 : 0 });
  allumer();
  anim(0.5, (u) => (E.oy = mix(-2.6, 0, ezc(u))));
  sPlouf(0.3);
  gouttes(5, [0.4, 0.4, -1.8], 1.2);
  for (let i = 0; i < 3; i++) onde(rr(-1.4, 1.4), rr(-3.6, -1.6), 0.8, 13);
  ouvert();
}
/* quelqu'un vit là-dessous */
function rencontre() {
  dejaVu = true;
  E.oy = -2.6;
  neuf = true;
  cibleR = () => [0, 1.2, 8];
  apres(0.15, () => {
    anim(0.9, (u) => (E.oy = mix(-2.6, 0, ezc(u))));
    onde(-0.5, -16.5, 0.8, 10);
    sGoutte(300, 0.1);
    E.oc = 0.12;
    E.cc = 0;
  });
  apres(1.1, () => {
    E.nb = 0;
    sVoix([0, 2], 0.05);
  });
  anim(
    1.9,
    (u) => {
      const e = ezi(u);
      E.z = mix(-19, -4.6, e);
      E.x = mix(-0.5, portrait() ? 0.9 : 1.5, e) + Math.sin(u * PI) * (portrait() ? 0.2 : 0.5);
    },
    null,
    0.75,
  );
  apres(2.6, () => {
    E.penche = 0.24;
  });
  apres(3.0, () => {
    E.penche = -0.2;
    E.nb = 0;
  });
  apres(3.5, () => (E.penche = 0.06));
  apres(4.6, () => {
    E.penche = 0;
    anim(0.55, (u) => (E.oy = mix(0, -3, u * u)), grandir);
    onde(E.x, -4.6, 0.8, 12);
    sGoutte(220, 0.16);
  });
}
/* puis il se lève, immense */
function grandir() {
  Object.assign(E, { f: 'corps', x: 0, z: -3, oy: -7.0, cc: 1, oc: 0.6, hk: 1.26, hkc: 1.26 });
  neuf = true;
  cibleR = null;
  CK = 1.55;
  montrerLampe(true);
  LT.meca += 1;
  LT.remp = 0.85;
  sPlouf(0.1);
  jouer((c, t) => {
    const o = c.createOscillator(),
      g = env(c, t, 0.32, 0.9, 1.6);
    o.frequency.setValueAtTime(38, t);
    o.frequency.linearRampToValueAtTime(62, t + 1.9);
    o.connect(g);
    o.start(t);
    o.stop(t + 2.7);
  });
  anim(
    2.05,
    (u) => {
      E.oy = mix(-7.0, 0, ezb(u));
      E.agit = Math.max(E.agit, 0.75 * (1 - u));
      if (u < 0.75 && rnd() < 0.5) {
        const a = rnd() * 6.28;
        onde(3.2 + Math.cos(a) * 2.2, -3 + Math.sin(a) * 1.7, 0.5, (1 - u) * 13);
      }
      if (u > 0.1 && !E.v1) {
        E.v1 = 1;
        sPlouf(0.4);
        gouttes(6, [0.3, 0.3, -1.8], 1.4);
        teinte(3, -2, 1.8, 4);
        teinte(0.5, -2, 1, 4);
      }
    },
    () => {
      E.v1 = 0;
      CK = 2.2;
      apres(0.35, () => tirer(true, () => apres(0.25, ouvert)));
    },
  );
  apres(1.4, () => (cibleR = () => CORDE())); // il remarque la lampe
}
/* la plongée se termine : la lampe descend de la voûte, au bout de son fil */
function descendre() {
  Object.assign(LA, { bas: true, en: true, ote: 0, m: 0.25, w: portrait() ? 0.14 : 0.22 });
  bruit(260, 170, 0.05, 1.2, 3);
}
/* sur un téléphone, la vue s'écarte pour montrer la lampe, puis revient sur lui */
function montrerLampe(v) {
  LA.en = v;
  if (vue === 'parle' && (!L.id || L.genre === 'geste')) cadreAtelier();
}
/* elle hésite, comme une vieille ampoule, puis elle prend. Sans fil : elle s'allume jusqu'au bout, même s'il passe à autre chose */
function allumer() {
  const av = fil;
  fil = 0;
  LT.remp = 1.25;
  for (const [t, v] of calme ? [[0, 1]] : [[0, 0.6], [0.07, 0.1], [0.2, 0.8], [0.28, 0.35], [0.4, 1]])
    apres(t, () => {
      if (!LT.ecl) LT.lamp = v;
    });
  fil = av;
}
/* là où est sa main : son bras se tend toujours à partir de là, et retombe sans lâcher d'un coup */
const mainLa = () => AB[0][3].slice(0, 3).map((v) => v.v),
  baisser = (B) =>
    anim(
      0.45,
      (u) => (B.m = 1 - ezi(u)),
      () => {
        if (E.bras?.[0] === B) E.bras = null;
      },
    );
/* il tire sur la lampe */
function tirer(on, fin) {
  montrerLampe(true);
  cibleR = () => CORDE();
  const B = { i: 0, p: CORDE(), m: 0, r: 0.19 };
  apres(0.15, () => {
    const a = mainLa();
    E.bras = [B];
    anim(
      0.85,
      (u) => {
        const q = CORDE();
        const e = ezi(u);
        B.p = [mix(a[0], q[0], e), mix(a[1], q[1], e) - Math.sin(u * PI) * 0.15, mix(a[2], q[2] + 0.1, e)];
        B.m = e;
      },
      () => {
        anim(
          0.22,
          (u) => {
            const q = CORDE();
            B.p = [q[0], q[1] - 0.38 * Math.sin(u * PI), q[2] + 0.1];
            LA.tire = Math.sin(u * PI) * 0.16;
          },
          () => {
            LA.tire = 0;
            LA.w = portrait() ? -0.34 : -0.62; // sur un téléphone, elle n'a pas la place de se balancer autant
            sClic();
            if (on) allumer();
            else Object.assign(LT, { lamp: 0, remp: 0.55 });
            apres(1, () => montrerLampe(false));
            baisser(B);
            cibleR = null;
            E.nb = 0;
            E.agit = 0.5;
            fin?.();
          },
        );
      },
    );
  });
}
/* la parole est à vous */
function ouvert() {
  etat('atelier');
  CK = 3.3;
  repos = 0;
  vue = 'parle';
  VB.sug = false;
  maisons();
  rangerGouttes();
  marque();
  body.classList.remove('compo');
  body.classList.add('dedans');
  const libre = () => !L.id && !L.occ && scene === 'atelier' && !L.parle;
  L.parle = false;
  if (apresPlongee) {
    const f = apresPlongee;
    apresPlongee = null;
    RET.route = T + 0.6; // il n'est pas encore là où il va : voir retour.js
    apres(calme ? 0 : 0.2, () => {
      RET.route = 0;
      if (!L.id && vue === 'parle') f();
    });
    apres(0.2, () => barre('bas'));
    VB.sug = true;
    return;
  }
  apres(calme ? 0.2 : 0.5, () => barre('centre'));
  apres(calme ? 0.5 : 1.5, () => {
    VB.sug = true;
    sGoutte(700, 0.08);
  });
  if (court) return devise();
  apres(0.5, () => {
    if (libre()) {
      dire(ESPRIT.repos); // jusque-là, il n'a rien dit
      E.agit = Math.max(E.agit, 0.3);
      E.saut.w += 3;
    }
  });
}
/* ce qui reste écrit quand personne ne parle */
function devise() {
  apres(1.4, () => {
    if (
      !L.id &&
      !L.occ &&
      scene === 'atelier' &&
      vue === 'parle' &&
      !enConte &&
      !$('dire').classList.contains('in')
    )
      dire(ESPRIT.repos, [], false, '', true);
  });
}
/* sans animation : on arrive directement devant lui */
function direct() {
  enPlace();
  ouvert();
}
/* tout est à sa place, sans un geste : lui debout, la lampe allumée */
function enPlace() {
  scene = 'atelier';
  avz = eauZ = 0;
  reprendre(vitrine.j);
  dejaVu = true;
  RM.part = false;
  nba = 0;
  Object.assign(LUM, { code: 0, eauC: 0, gra: 0.13, soi: 1, pt: [0, 0, 0, 0] });
  Object.assign(E, { f: 'corps', x: 0, z: -3, oy: 0, cc: 1, cour: 1, oc: 0.6, hk: 1.26, hkc: 1.26 });
  neuf = true;
  cadreAtelier();
  Object.assign(C, CT);
  LUM.lamp = LT.lamp = 1;
  LUM.remp = LT.remp = 1.25;
  Object.assign(LA, { bas: true, en: false, vl: 0, l: 2.8, m: 0.19, ote: portrait() ? 1 : 0 });
}
/* il quitte les projets, la carte ou sa réponse, et se remet face au chat */
function auRepos() {
  RET.recule = true;
  entendu();
  if (vue === 'projets' && !L.id) {
    couper();
    vue = 'parle';
    Object.assign(VOY, { route: false, attend: 0, entre: 0, doigt: null, mot: false, seuil: calme ? 0 : 1 }); // le tunnel recule d'un pas
    cadreAtelier();
    seRelever();
    rangerGouttes();
    barre('centre');
    taire();
    marque();
    devise();
    return;
  }
  if (L.sort && vue === 'parle') return; // il y va déjà
  vue = 'parle';
  if (L.id) {
    L.sort = false; // la carte se refermait sur les projets : elle se referme sur lui
    return fermer();
  }
  oublier();
  couper();
  reprendrePose();
}
/* son nom, en haut : la page d'accueil. D'abord au repos ; s'il y est déjà, ou s'il y va, jusqu'à la chambre */
function remonter() {
  if (scene !== 'atelier') return;
  const pose = vue === 'parle' && !VB.envoi && (L.sort || (!L.id && !L.occ));
  pose ? sortir() : auRepos();
}
/* remonter : on ressort par l'écran, dans la chambre */
function sortir() {
  if (scene !== 'atelier') return;
  couper();
  finConte();
  if (L.id) laisser();
  etat('remonte');
  vue = 'parle';
  apresPlongee = null;
  taire();
  barre('partie');
  for (const g of GT) {
    g.cache = true;
    g.m = 'absent';
    g.r = g.o = 0;
  }
  TL = [];
  sansPas();
  oublier();
  AV = [];
  E.bras = null;
  LA.bas = LA.en = false; // la lampe remonte dans l'ombre
  E.danse = 0;
  E.saut.w = 0;
  E.qv = 1.6;
  E.qc = 0;
  cibleR = () => [0, 2, 9];
  bruit(900, 200, 0.12, 1.4, 0.6, 'bandpass');
  const haut = () => {
    Object.assign(LUM, { code: 0, eauC: 0 });
    cadreChambre();
    etat('haut');
    body.classList.remove('dedans', 'compo');
    ECR.yc = 0;
    RM.voile = 0;
    RM.rip = [0, 9, 0];
    if (calme) {
      RM.m = RM.m0;
      RM.voile = 0.62;
      ECR.yc = 1;
      return;
    }
    anim(
      1.15,
      (u) => {
        RM.m = RM.m0 * Math.exp(Math.log(5.2 / RM.m0) * (1 - ezc(u)));
        RM.voile = 0.62 * ss(0.4, 1, u);
        RM.fl = 0.2 * (1 - ss(0, 0.5, u));
      },
      () => {
        RM.m = RM.m0;
        RM.fl = 0;
      },
    );
    RM.rip = [0.8, 0, 0];
    anim(1.8, (u) => (RM.rip = [0.8 * (1 - u), u * 2.2, 0]));
    apres(0.95, () => (ECR.yc = 1));
  };
  if (calme) return haut();
  const z = C.z;
  CK = 9;
  anim(
    1,
    (u) => {
      const e = u * u;
      CT.z = mix(z, z + 30, e * u);
      CT.sh = mix(C.sh, 0, u * 0.2);
      LUM.code = ss(0.15, 0.75, u);
      LUM.eauC = ss(0.05, 0.6, u);
      LUM.pt = [0, 0, 0, 0];
    },
    haut,
  );
}

/* ---- chaque image ---- */
function vieDesGouttes(dt) {
  const s = portrait() ? 0.8 : 1;
  for (const g of GT) {
    if (g.m === 'absent' || g.m === 'dedans') {
      g.r = g.o = 0;
      continue;
    }
    // son vol a été interrompu : elle lui échappe et s'en va, au lieu de rester en l'air
    if (g.m === 'vol' && !TL.includes(g.va)) Object.assign(g, { m: 'part', V: [0, 2, 0] });
    // o : de 0, une goutte, à 1, une fenêtre. Elle s'ouvre quand la vue arrive devant elle
    const la = g.m === 'libre' && !g.cache && vue === 'projets' && !L.id,
      but = la && g.q && (g === etape() || VOY.doigt != null) ? ss(0.36, 0.12, Math.abs(g.j - VOY.p)) : 0;
    g.o += (but - g.o) * (1 - Math.exp(-dt * (but > g.o ? 7.5 : g.m === 'vol' ? 5 : 10)));
    g.sur += ((g === surv ? 1 : 0) - g.sur) * (1 - Math.exp(-dt * 9));
    if (g.m === 'libre' && g.j != null && (vue === 'projets' || g.cache)) surChemin(g, dt);
    else if (g.m === 'libre') {
      // celle qui descend quand il s'ennuie : voir seul()
      const h = [
        g.h[0] + Math.sin(T * 0.7 + g.ph) * 0.07,
        g.h[1] + Math.sin(T * 1.05 + g.ph * 1.3) * 0.1,
        -1,
      ];
      for (let i = 0; i < 3; i++) {
        g.V[i] += ((h[i] - g.P[i]) * 15 - g.V[i] * 4.6) * dt;
        g.P[i] += g.V[i] * dt;
      }
    } else if (g.m === 'part') {
      g.V[1] += 6 * dt;
      for (let i = 0; i < 3; i++) g.P[i] += g.V[i] * dt;
      if (g.P[1] > 9.5) {
        g.m = 'absent';
        g.r = 0;
      }
    }
    const r = g.m === 'libre' && (g.cache || g.nait > 0) ? 0 : (g.rc || g.rh) * (1 + 0.22 * g.sur);
    g.r += (r * (1 - ss(0.1, 0.6, g.o)) - g.r) * (1 - Math.exp(-dt * (g.cache ? 5 : 9)));
    const d = C.z - g.P[2],
      m = g.m === 'vol' ? 0.05 : 0.1;
    for (let i = 0; i < 2; i++)
      g.e[i] += (clamp(g.V[i] * m, -0.75, 0.75) - g.e[i]) * (1 - Math.exp(-dt * 14));
  }
}
/* ---- il est là avant le clic ----
   La souris survole quelque chose qui se clique : il se tourne vers lui et se penche. On tape : il s'approche et tend l'oreille */
const ATT = { p: [0, 0, 0], r: 0, o: 0, w: 0 };
let guet = null; // ce qu'on survole : sa place à l'écran
function attention(dt) {
  const k = 1 - Math.exp(-dt * 3.2),
    b = VB.g[0],
    A = { p: [0, 0, 0], r: 0, o: 0, w: 0 },
    H = HUM.t > 0 ? HUMEURS[HUM.n] : null;
  if (!calme && scene === 'atelier' && !L.occ) {
    if (document.activeElement === champQ && (VB.mode === 'centre' || VB.mode === 'bas')) {
      const e = frappe > 0 || champQ.value ? 1 : 0.5,
        x = mond(...pxp(b.x.v, b.y.v), HD[2].v)[0] - HD[0].v;
      Object.assign(A, { p: [clamp(x * 0.14, -0.3, 0.3) * e, -0.14 * e, 0.55 * e], r: 0.17 * e, o: 0.4 * e, w: 0.05 * e });
    } else if (guet) {
      const q = mond(...pxp(...guet), HD[2].v),
        x = q[0] - HD[0].v,
        y = q[1] - HD[1].v,
        n = Math.max(1, Math.hypot(x, y));
      Object.assign(A, { p: [(0.36 * x) / n, Math.max(-0.08, (0.24 * y) / n), 0.12], r: (-0.13 * x) / n, o: 0.35, w: 0.06 });
    }
  }
  A.o += 0.9 * TIRE.n; // on tire sur sa carte : sa couronne s'ouvre, prête à avaler la suivante
  if (H) {
    A.p[1] += H.y || 0;
    A.p[2] += H.z || 0;
    A.r += H.r || 0;
    A.o += H.o || 0;
    A.w += H.w || 0;
  }
  for (let i = 0; i < 3; i++) ATT.p[i] += (A.p[i] - ATT.p[i]) * k;
  for (const i of ['r', 'o', 'w']) ATT[i] += (A[i] - ATT[i]) * k;
}
/* ---- ses humeurs : il réagit au sens de ce qu'on se dit ----
   joie : ses yeux sourient ; peine : ses paupières tombent ; w : ses yeux s'ouvrent ; o : sa couronne aussi ; r : il penche la tête ; y, z : il se redresse, s'approche */
const HUMEURS = {
  content: { joie: 1, o: 0.4, r: 0.12, saut: 2.4, n: [2, 4, 5], d: 4 },
  fier: { joie: 0.5, o: 0.5, y: 0.12, menton: 0.2, saut: 1.2, n: [0, 2, 4], d: 5 },
  curieux: { w: 0.12, o: 0.3, r: 0.2, z: 0.25, n: [1, 3], d: 3.5 },
  triste: { peine: 1, r: -0.1, y: -0.1, n: [2, 0], d: 5 },
  emu: { peine: 0.42, r: 0.1, y: -0.05, n: [4, 2, 0], d: 24 }, // devant le premier projet d'Ahmet : voir passe.js
};
const HUM = { n: '', t: 0 };
function ressentir(n) {
  const h = HUMEURS[n];
  if (!h) return void (HUM.t = 0);
  Object.assign(HUM, { n, t: h.d });
  if (!calme) E.saut.w += h.saut || 0;
  sVoix(h.n, 0.05);
}
function humeur(dt) {
  HUM.t -= dt;
  const h = HUM.t > 0 ? HUMEURS[HUM.n] : {};
  E.joieC = h.joie || 0;
  E.peineC = (L.id && E.f === 'panneau' && L.R?.g.triste) ? 1 : h.peine || 0;
}
/* on clique, on lui parle : il a entendu. Un battement de paupières et une onde sur l'eau, rien de brusque */
let compris = -9;
function entendu() {
  if (calme || scene !== 'atelier' || T - compris < 1.2) return;
  compris = T;
  E.nb = Math.min(E.nb, 0.05);
  onde(E.f === 'corps' ? E.x + 3.2 : HD[0].v, HD[2].v - 0.6, 0.9, 10);
}
/* ---- son allure ----
   Il prend son temps, sans à-coup. C'est ici qu'on le presse ou qu'on le ralentit partout d'un coup */
const ALLURE = { v: 1, pose: 0.82, carte: 0.86, b: null }; // v : combien de secondes passent pour lui en une seconde ; pose : pendant qu'il fait quelque chose ; carte : la même chose chez les projets, et pour une carte, comme le parcours ou le contact ; b : le dernier bouton touché
const occupe = () => scene === 'remonte' || (scene === 'atelier' && (L.occ || VB.envoi || ATE.rite || (ATE.on && !ATE.pret) || (vue === 'projets' && !L.id && (VOY.attend > 0 || VOY.route))));
function allure(s) {
  const c = !calme && (L.occ || ATE.rite || ATE.on || VOY.attend > 0 || scene === 'remonte') ? (L.genre === 'fiche' || vue === 'projets' ? ALLURE.carte : ALLURE.pose) : 1;
  ALLURE.v += (c - ALLURE.v) * (1 - Math.exp(-s * 9));
  return ALLURE.v;
}
/* ---- ses yeux vivent ----
   Personne ne fixe un point sans bouger : ses yeux vont et viennent un peu autour de ce qu'il regarde, et de temps en temps il les lève vers le visiteur.
   Quand son regard change franchement de direction, il cligne, comme nous */
const OEIL = { x: 0, y: 0, t: 1, vous: 5, fixe: 0, ouvert: 0, lx: 0, ly: 0 }; // fixe : depuis quand il regarde le même point ; ouvert : depuis quand il n'a pas cligné ; vous : quand il lèvera les yeux
function vivreYeux(dt) {
  const [x, y] = E.lc,
    d = Math.hypot(x - OEIL.lx, y - OEIL.ly);
  OEIL.lx = x;
  OEIL.ly = y;
  if (calme) return;
  OEIL.ouvert = Math.max(E.blink, E.clos) > 0.1 ? 0 : OEIL.ouvert + dt;
  if (d > 0.5 && OEIL.ouvert > 0.8 && E.nb > 0.2) E.nb = 0.02;
  OEIL.fixe = d > 0.02 ? 0 : OEIL.fixe + dt;
  if (OEIL.fixe < 0.4) OEIL.x = OEIL.y = 0;
  else if ((OEIL.t -= dt) < 0) Object.assign(OEIL, { t: rr(0.5, 2.4), x: rr(-0.36, 0.36), y: rr(-0.22, 0.22) });
  E.lc[0] += OEIL.x;
  E.lc[1] += OEIL.y;
}
const leveLesYeux = (dt) => {
  if (calme || L.occ || (OEIL.vous -= dt) > 0) return false;
  if (OEIL.vous < -2) OEIL.vous = rr(6, 12);
  return true;
};
/* l'IA cherche, et lui aussi : ses yeux vont d'une idée à l'autre, là-haut, puis reviennent vers nous */
const IDEES = [[-3.4, 3.2], [-1.9, 4.1], [3.1, 3.7], [0, 0.6], [2.2, 4.2], [-2.8, 3.6], [0, 0.6]];
function chercheDesYeux() {
  const [x, y] = IDEES[Math.floor(Math.max(0, T - (L.flaque ?? 0)) / 1.35) % IDEES.length];
  return [HD[0].v + x, HD[1].v + y, x ? 3.5 : 9];
}
function regard(dt) {
  let c;
  attention(dt);
  if (cibleR) c = cibleR();
  else if (frappe > 0)
    c = mond(...pxp(VB.g[0].x.v + mix(-0.36, 0.3, clamp(VB.lu || 0)) * VB.g[0].w.v, VB.g[0].y.v), 3.2);
  // on vient de toucher une sculpture : il la regarde
  else if (AMUSE.t > 0) c = AMUSE.ou();
  // une sculpture vient de sortir : il la regarde
  else if (E.neuve > 0) c = [E.fc[0], E.fc[1] + E.fs.v, E.fc[2] + 1.2];
  // un projet qui ne s'est pas terminé : il le regarde, puis lève les yeux vers le visiteur
  else if (E.peineC && L.R?.g.triste)
    c = T % 10 < 6.2 ? [E.bc[0], E.bc[1] - 0.2 * E.bh[1], 2.2] : [HD[0].v * 0.4, HD[1].v - 0.6, C.z];
  else if (surv) c = surv.P;
  else if (VOY.voit > 0.9 && vue === 'projets') c = etape().P; // ce qui vient de s'ouvrir, puis nous
  else if (VOY.voit > 0) c = [0, 1.6, 9];
  else if (L.genre === 'attente' && !calme && vuP > 0.8) c = chercheDesYeux();
  else if (vuP < 4.5) c = mond(ptr[0], ptr[1], 3.5);
  // pas de curseur à suivre : il regarde le chat ; tant que le chat n'est pas là, il regarde le visiteur
  else
    c =
      VB.mode === 'absente' || VB.mode === 'partie' || leveLesYeux(dt) ? vous(2) : mond(...pxp(VB.g[0].x.v, VB.g[0].y.v), 3.2);
  frappe -= dt;
  E.neuve = Math.max(0, E.neuve - dt);
  regarde(c);
  vivreYeux(dt);
  if (HUM.t > 0) E.rc[1] -= HUMEURS[HUM.n].menton || 0; // fier, il lève le menton
  E.rc[2] = (E.f === 'corps' ? 0.1 : 0) + ATT.r + E.penche + (calme ? 0 : Math.sin(T * 0.43) * 0.03);
  if (E.f === 'nage' && VOY.n > 0.01) {
    // il regarde où il va, et se balance à peine
    E.rc[0] = mix(E.rc[0], VOY.cap, ss(0, 0.3, VOY.n));
    E.rc[1] = mix(E.rc[1], 0, VOY.n);
    E.rc[2] += 0.05 * VOY.n * Math.sin(T * 3.1);
  }
  if (E.f === 'corps') {
    E.rc[1] = Math.min(0.52, E.rc[1] + 0.2);
    E.lc[1] = Math.min(1, E.lc[1] + 0.35);
  }
  // le geste s'ajoute à son regard : sa tête tourne ou se baisse, ses yeux restent sur ce qu'il regardait
  E.rc[0] += E.tourne;
  E.rc[1] += E.hoche;
  E.lc[0] -= E.tourne * 1.4;
  E.lc[1] += E.hoche * 0.8;
}
let surv = null,
  frappe = 0,
  acc = 0;
function pas(dt, eauAussi = true) {
  vivreEclat(dt); // voir passer.js
  T += dt;
  vuP += dt;
  avance(dt);
  if (enHaut()) {
    ecranD_Ahmet(dt);
    if (scene === 'haut' && !RM.part) {
      // il suit la souris. Sans elle, il lit ce qui s'écrit ; quand c'est fini, il nous regarde, et relit de temps en temps
      const v = vuP < 5 ? ptr : [0, 0],
        q = dansVue(SCR[0] + 0.09, SCR[1] - 0.07),
        lit = !calme && vuP >= 5 && ECR.joie > ROULE.joie && (ECR.n < PROG_L || T % 11 > 8.4),
        c = lit
          ? [clamp((ECR.cur[0] - 930) / 560, -1, 1), clamp((ECR.cur[1] - 600) / 400, -1, 1)]
          : [clamp((v[0] - q[0]) * 1.6, -1, 1), clamp(-(v[1] - q[1]) * 1.6, -1, 1)];
      amortir(ECR.rg, c, ECR.vrg, 13, dt);
    }
    RM.lampe = (RM.lampe ?? 1) + (RM.lamp - (RM.lampe ?? 1)) * (1 - Math.exp(-dt * 9));
    // la souris est sur l'ordinateur : il s'éclaire. Arrivé, on ne bouge plus rien : la pièce n'est redessinée que si elle change
    const vu = RM.vise && !RM.part ? 1 : 0;
    RM.vu += (vu - RM.vu) * (1 - Math.exp(-dt * 9));
    if (Math.abs(vu - RM.vu) < 0.01) RM.vu = vu;
    RM.onde += dt;
    return;
  }
  if (scene !== 'haut' && scene !== 'chambre')
    lettresQuiTombent(dt);
  for (const k in CT) suivre(C, CT, CV, k, CK, dt);
  const f = (k) => 1 - Math.exp(-k * dt);
  LUM.ecl += clamp(LT.ecl - LUM.ecl, -dt * 0.62, dt * 0.5);
  LUM.lamp += (LT.lamp - LUM.lamp) * f(9);
  LUM.remp += (LT.remp - LUM.remp) * f(2.4);
  LUM.nacre += (LT.nacre - LUM.nacre) * f(3);
  LUM.large += (LT.large - LUM.large) * f(3.2);
  {
    const v = LV.m || 0;
    LV.m = v + ((LT.meca - LUM.meca) * 16 - v * 5.4) * dt;
    LUM.meca += LV.m * dt;
  }
  LA.w += ((-9.8 / 2.3) * Math.sin(LA.a) - LA.w * 0.42) * dt;
  LA.a += LA.w * dt;
  LA.ote += (((portrait() ? !LA.en : vue === 'projets' && !L.id) ? 1 : 0) - LA.ote) * f(2.4);
  LA.m += ((pourLui() ? 0.19 : 0.25) - LA.m) * f(2);
  // elle descend avec un peu d'élan, et remonte plus vite
  LA.vl += LA.bas ? ((filLampe() - LA.l) * 7.5 - LA.vl * 4) * dt : ((filLampe() - LA.l) * 18 - LA.vl * 8) * dt;
  LA.l += LA.vl * dt;
  doux('hk', E.hkc ?? E.hk, 8.5, dt);
  {
    const i = E.irT || [0.03, 0.035, 0.05];
    for (let j = 0; j < 3; j++) E.iris[j] += (i[j] - E.iris[j]) * f(2);
  }
  vivrePasse(dt);
  humeur(dt);
  vider(dt);
  voyager(dt);
  regard(dt);
  const n = dt > 0.02 ? 3 : 2,
    pose = etats(T);
  for (let i = 0; i < n; i++) vivre(dt / n, pose);
  vieDesGouttes(dt);
  sculpter(dt);
  vivreEtabli(dt);
  tombe(dt);
  if (E.f === 'nage' && E.oy > -1 && (E.sil = (E.sil || 0) + dt) > 0.12) {
    E.sil = 0;
    onde(HD[0].v, HD[2].v + 0.7, 0.6, 1.2 + Math.min(4, Math.hypot(HD[0].w, HD[2].w) * 1.1));
  }
  if (E.f === 'corps' && E.oy > -1 && (E.sil = (E.sil || 0) + dt) > 0.5) {
    E.sil = 0;
    onde(rr(1.2, 6), -1.2, 0.6, 0.8);
    onde(AB[0][3][0].v, AB[0][3][2].v, 0.4, 1);
  }
  if (scene === 'atelier' && !L.id && !L.occ && !ATE.demande && !ATE.invite && !ATE.rite && !document.hidden) {
    repos += dt;
    if (repos > (seuls ? 26 : 20) && !calme && !$('q').value) {
      repos = 0;
      seul();
    }
  } else if (scene === 'atelier' && L.genre === 'mot' && !L.occ && !document.hidden) {
    repos += dt;
    if (repos > 32 && !$('q').value) {
      repos = 0;
      fermer();
    }
  }
  vieDuVerre(Math.min(dt, 0.02));
  if (dt > 0.02) vieDuVerre(dt - 0.02);
  for (let i = 0; i < V.nP; i++) {
    const d = V.dP,
      o = i * 4;
    d[o] += Math.sin(T * 0.3 + i) * 0.05 * dt;
    d[o + 1] += (0.03 + 0.03 * Math.sin(i)) * dt;
    d[o + 2] += Math.cos(T * 0.2 + i * 2) * 0.05 * dt;
    if (d[o + 1] > 6.8) d[o + 1] = 0.2;
  }
  acc += dt;
  if (eauAussi && acc > 1 / 70) {
    pasEau(Math.min(acc, 1 / 24), T);
    acc = 0;
  }
}
/* seul un moment, il se sert lui-même : un projet descend, il l'attrape. Chez les projets, il nage jusqu'au suivant */
function seul() {
  if (L.id || L.occ) return;
  if (vue === 'projets') return void (VOY.vise < FEN.length - 1 && aller(VOY.vise + 1));
  const g = FEN[seuls++ % FEN.length];
  taire();
  if (g.m !== 'libre' || g.cache)
    (Object.assign(g, {
      m: 'libre',
      cache: false,
      h: mond(portrait() ? -0.3 : -0.7, portrait() ? -0.5 : -0.1, -1, CT),
      r: 0.05,
      rc: 0.32,
      nait: 0,
    }),
      (g.P = [g.h[0], ((1.3 + CT.sh) * (CT.z + 1)) / CT.F + CT.y, -1]),
      (g.V = [0, -2, 0]));
  cibleR = () => g.P;
  sVoix([1, 2], 0.05);
  apres(0.9, () => {
    if (L.id || L.occ || g.m !== 'libre') {
      cibleR = null;
      return;
    }
    const B = { i: 0, p: mainLa(), m: 0, r: 0.21 },
      a = B.p;
    E.bras = [B];
    anim(
      0.95,
      (u) => {
        const e = ezi(u);
        B.p = [
          mix(a[0], g.P[0] + 0.12, e),
          mix(a[1], g.P[1] - 0.3, e) - Math.sin(u * PI) * 0.15,
          mix(a[2], -1.15, e),
        ];
        B.m = e;
      },
      () => {
        if (L.id || L.occ || g.m !== 'libre') {
          E.bras = null;
          cibleR = null;
          return;
        }
        ouvrir(g.id);
        anim(
          0.62,
          (u) => {
            B.p = [g.P[0] + 0.12, g.P[1] - 0.3, g.P[2] - 0.15];
          },
          () => baisser(B),
        );
      },
    );
  });
}

/* ---- dessin ---- */
const BRUME_ = [0.075, 0.08, 0.09]; // la couleur du tunnel, au loin
function boite(lo, hi, mir) {
  let a = [9, 9],
    b = [-9, -9];
  for (let i = 0; i < 8; i++) {
    const p = [i & 1 ? hi[0] : lo[0], i & 2 ? hi[1] : lo[1], i & 4 ? hi[2] : lo[2]];
    if (mir) p[1] = -p[1];
    const q = pj([p[0], p[1], Math.min(p[2], C.z - 0.3)]);
    a = [Math.min(a[0], q[0]), Math.min(a[1], q[1])];
    b = [Math.max(b[0], q[0]), Math.max(b[1], q[1])];
  }
  return [Math.max(a[0], -asp), Math.max(a[1], -1), Math.min(b[0], asp), Math.min(b[1], 1)];
}
/* une averse : des gouttes légères, qui jouent une note en touchant l'eau */
let AV = [];
const averse = (n, toutes, d = 4.4) => {
  for (let i = 0; i < n; i++)
    apres(0.15 + (i * d) / n + rr(0, 0.1), () => {
      const k = toutes ? PAL[(Math.random() * PAL.length) | 0] : E,
        z = rr(-7, 1.4),
        l = ((C.z - z) / C.F) * asp * 0.95;
      AV.push({
        P: [C.x + (C.shx * (C.z - z)) / C.F + rr(-l, l), ((1.2 + C.sh) * (C.z - z)) / C.F + C.y, z],
        V: [0, -3, 0],
        r: rr(0.09, 0.19),
        enc: [...k.enc],
        enb: [...k.enb],
        ph: rnd() * 9,
        e: [0, 0],
        m: 'pluie',
      });
    });
};
function tombe(dt) {
  if (!AV.length) return;
  for (const g of AV) {
    g.V[1] -= 9.2 * dt;
    for (let i = 0; i < 3; i++) g.P[i] += g.V[i] * dt;
    g.e = [clamp(g.V[0] * 0.055, -0.3, 0.3), clamp(g.V[1] * 0.055, -0.62, 0.3)];
    if (g.P[1] < 0) {
      g.fin = 1;
      const f = Math.min(1, g.r / 0.09); // les éclats du marteau sont bien plus petits que la pluie
      onde(g.P[0], g.P[2], 0.34, -17 * f);
      teinte(g.P[0], g.P[2], 0.55 * f, -5);
      sGoutte(320 + rnd() * 520, 0.08 * f);
      if (rnd() < 0.6) sNote((rnd() * 7) | 0, 0.04);
    }
  }
  AV = AV.filter((g) => !g.fin);
}
const enHaut = () => scene === 'chambre' || scene === 'haut';
/* de l'image d'avant à celle-ci, chaque morceau de lui a bougé : le shader « mou » en déduit d'où vient chaque point */
let HIER = null;
function suivreMouvement(f, U0, sh0) {
  const c = { f, cam: U0.cam, F: U0.F, sh: sh0, avz },
    a = HIER && HIER.f.nbr === f.nbr ? HIER : c;
  HIER = c;
  gl.disable(gl.BLEND);
  gl.disable(gl.DEPTH_TEST);
  gl.bindFramebuffer(gl.FRAMEBUFFER, T_.v.f);
  gl.viewport(0, 0, ...REMPLI.v);
  if (!flott || !nba) {
    gl.clearColor(0, 0, 0, 0);
    return gl.clear(gl.COLOR_BUFFER_BIT);
  }
  jeter(gl.COLOR_ATTACHMENT0);
  uni('mou', U0, f, {
    ZP: T_.s.z,
    si: [iw, ih],
    sh0,
    dav: avz - a.avz,
    shv: a.sh,
    camv: a.cam,
    Fv: a.F,
    hcv: a.f.hc,
    hkv: a.f.hk,
    Mv: a.f.M,
    bcv: a.f.bc,
    fcv: a.f.fc,
    fsv: a.f.fs,
    ecv: a.f.ec,
    eiv: a.f.ei,
    bav: a.f.ba,
    bev: a.f.be,
    ...sculpturesMobiles(),
  });
  plein('mou');
}
const plein = (k) => {
    gl.bindVertexArray(V[k]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  },
  carre = (k) => {
    gl.bindVertexArray(V[k]);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
function dessine() {
  gl.colorMask(true, true, true, true);
  if (enHaut()) {
    const J = RM.ciel || cielA(heureLa()),
      lpo = [-3.2, 3.2, 5.5],
      U0 = { cam: [C.x, C.y, C.z], F: 2.4, asp, sh: [C.shx, C.sh], mir: 0, time: T % 600, A: [asp, 1] };
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    RM.pl = (asp < 0.7 && PLQ.pf) || !PLQ.af ? 'p' : 'a';
    const UC = {
      AF: PLQ[RM.pl + 'f'],
      AL: PLQ[RM.pl + 'l'],
      AE: PLQ[RM.pl + 'e'],
      BF: PLQ.bf,
      BL: PLQ.bl,
      BE: PLQ.be,
      TS: ECR.t,
      vb: RM.vb ?? -9,
      za: RM.pl === 'p' ? [-0.045, -0.405, 1 / 0.4, 1 / 0.88] : [-1, -0.52, 1 / 2, 1 / 1.12],
      zb: [-0.86, -0.54, 1 / 1.72, 1 / 1.08],
      ec: SCR,
      ce: centreVue(),
      m: RM.m,
      mz: Math.max(1, RM.m0),
      jour: J,
      lamp: RM.lampe ?? 1,
      ecr: 1 + 0.8 * RM.vu, // la souris est dessus : l'écran s'éclaire, et la chambre avec lui
      rip: RM.part || calme || RM.rip[0] > 0.001 || RM.onde > 1.4 ? RM.rip : [0.34 * (1 - RM.onde / 1.4), 0.25 + RM.onde * 1.6, 0],
      flou_: RM.fl,
      voile_: RM.voile,
      al: 1,
    };
    // la pièce : on ne la recalcule que si elle change. Quand on fonce, elle est floue : la moitié des points suffit
    const q = RM.fl > 0.002 ? 0.5 : 1,
      w = Math.ceil(cw * q),
      h = Math.ceil(ch * q),
      cle = [w, h, RM.pl, RM.m, RM.fl, ...UC.ce, ...[...J, UC.lamp, UC.ecr].map((v) => v.toFixed(3))].join();
    if (cle !== RM.cle) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, T_.h1.f);
      jeter(gl.COLOR_ATTACHMENT0);
      gl.viewport(0, 0, w, h);
      uni('chb', U0, UC, { etape: 1, TP: V.rien });
      plein('chb');
      RM.cle = cle;
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, cw, ch);
    uni('chb', U0, UC, { etape: 0, TP: T_.h1.t, ech: [w / cw, h / ch] });
    plein('chb');
    return;
  }
  // un léger décalage, différent à chaque image
  nim = (nim % 16) + 1;
  const jx = halton(nim, 2) - 0.5,
    jy = halton(nim, 3) - 0.5,
    C0 = [C.shx, C.sh],
    [rw, rh] = REMPLI.r,
    [dw, dh] = REMPLI.c,
    JM = [((2 * jx) / iw) * asp, (2 * jy) / ih],
    JR = [((2 * jx) / rw) * asp, (2 * jy) / rh];
  C.shx += JM[0];
  C.sh += JM[1];
  const cam = [C.x, C.y, C.z],
    la = balance(),
    l = LA.l + (LA.tire || 0),
    lx0 = lampeX(),
    // la hauteur où le fil a fini de se perdre dans l'ombre ; sur une page étroite, il s'efface avant de passer derrière le texte
    lh = etroite() ? Math.min(8, hautLampe(finTexte() + 4, C)) : 8,
    // remontée, elle ne se dessine pas du tout
    lampe = LA.at[1] - l - 2 < lh,
    lpo = [LA.at[0] + Math.sin(la) * (l + 0.42), LA.at[1] - Math.cos(la) * (l + 0.42), LA.at[2]],
    ldi = [Math.sin(la), -Math.cos(la), 0],
    tr = C.F / (C.z + 62),
    U0 = {
      cam,
      F: C.F,
      asp,
      sh: [C.shx, C.sh],
      mir: 0,
      time: T,
      A: [asp, 1],
      sol: PS.n && PS.lue ? LUM.sol.map((v, i) => mix(v, PS.lue[i] * 0.42 + [0.95, 0.47, 0.17][i], PS.n)) : LUM.sol, // un soleil couchant, teinté par la pièce qui tombe
      bru: PS.n ? LUM.bru.map((v, i) => mix(v, [0.078, 0.052, 0.04][i], PS.n)) : LUM.bru,
      lpo,
      ldi,
      soi: LUM.soi + ECLAT.s,
      ecl: LUM.ecl,
      meca: LUM.meca,
      lamp: LUM.lamp,
      remp: LUM.remp,
      large: LUM.large,
      code: LUM.code,
      gra: LUM.gra * (1 - 0.55 * LUM.ecl),
      eauC: LUM.eauC,
      avz,
      TK: V.tkp || V.tk, // dans le passé, les murs portent un autre code (voir passe.js)
      vieux: PS.n,
      TS: ECR.t || V.tk,
      pt: LUM.pt,
    },
    so = (LUM.soi + ECLAT.s) * (1 - 0.86 * LUM.ecl);
  mesurerPetits();
  const f = forme_(),
    lx = Math.sin(la) * (l + 2.1),
    llo = lampe ? [lx0 + Math.min(0, lx) - 0.95, LA.at[1] - l - 2.2, LA.at[2] - 0.85] : [0, 0, 900],
    lhi = lampe ? [lx0 + Math.max(0, lx) + 0.95, lh, LA.at[2] + 0.85] : [1, 1, 901],
    UE = {
      ...f,
      llo,
      lhi,
      lat: [lx0, LA.at[1], LA.at[2]],
      la,
      lgr: l,
      lh: [lh - (etroite() ? 0.45 : 0.9), lh],
      TV: MOT.tex || V.vide,
      ft: T + MODELE.av, // on a touché sa sculpture : elle s'emballe un instant (voir sculptures.js)
      zero: 0,
      amb: 1,
      nuit: LUM.ecl,
      nacre: LUM.nacre,
      soi: so,
    },
    sous = f.hi[1] < -0.05, // il est tout entier sous l'eau (voir atelier.js) : il ne reste que la lampe à dessiner
    R = (m) => {
      const a = sous ? [0, 0, 0, 0] : boite(f.lo, f.hi, m);
      if (!lampe) return a;
      const b = boite(llo, lhi, m);
      if (sous) return b;
      return [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])];
    };
  const lettres = (mir) => {
      if (!V.nL) return;
      if (!mir) {
        gl.bindBuffer(gl.ARRAY_BUFFER, V.bG);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, V.dG, 0, V.nL * 8);
      }
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      uni('gly', U0, { mir, TG: V.tg });
      gl.bindVertexArray(V.gly);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, V.nL);
    },
    encres = (mir, h) => {
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      // les plus lointaines d'abord : elles se perdent dans la brume, et celles qu'on dépasse s'effacent tout près de nous
      const E_ = (AV.length || ETAB.G.length ? GT.concat(AV, ETAB.G) : GT).filter(
        (g) => g.r > 0.01 && g.m !== 'absent' && g.m !== 'dedans' && !(g === noire && g.m === 'libre' && etoileAuBout()) && g.P[2] < C.z - 0.9 && g.P[2] > -58,
      );
      for (const g of E_.sort((a, b) => a.P[2] - b.P[2])) {
          const d = C.z - g.P[2],
            loin = 1 - Math.exp(-Math.max(0, d - 12) * 0.03),
            c = g.noir ? [0.006, 0.005, 0.009] : g.enc.map((v, i) => mix(v, g.enb[i], 0.22) * 1.25);
          uni('bil', U0, {
            mir,
            bil: [...g.P, g.r],
            col: c,
            noir: g.noir ? 1 : 0.1,
            ldl: [lpo[0] - g.P[0], lpo[1] - g.P[1], lpo[2] - g.P[2] + 3],
            ph: g.ph,
            al: g.j != null ? ss(1.2, 3.6, d) * ss(58, 46, -g.P[2]) : 1,
            pxl: 2 / h,
            eti: g.e,
            soi: so,
            prof: g.prof || (g.j != null && g.m === 'libre') ? 1 : 0,
            brb: [...BRUME_, loin],
          });
          carre('bil');
        }
    };
  gl.disable(gl.BLEND);
  gl.enable(gl.DEPTH_TEST);
  gl.depthMask(true);
  gl.depthFunc(gl.LEQUAL);
  // 1. ce que l'eau reflète
  gl.bindFramebuffer(gl.FRAMEBUFFER, T_.r.f);
  gl.viewport(0, 0, rw, rh);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  U0.sh = [C0[0] + JR[0], C0[1] + JR[1]];
  dessinerSculptures(U0, UE, 1, rh, false);
  uni('etr', U0, UE, { mir: 1, passe: 0, precone: 0, px: 2 / (rh * C.F), cad: R(1), TC: T_.c.t });
  carre('etr');
  dessinerPetits(U0, UE, 1, rh);
  dessinerSculptures(U0, UE, 1, rh, true);
  encres(1, rh);
  gl.depthMask(false);
  dessinerOri(U0, 1, rh);
  lettres(1);
  gl.depthMask(true);
  U0.sh = [C.shx, C.sh];
  jeter(gl.DEPTH_ATTACHMENT);
  // 2. un premier lancer grossier, pour aller vite ensuite
  gl.disable(gl.BLEND);
  if (flott) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, T_.c.f);
    gl.viewport(0, 0, dw, dh);
    gl.clearColor(1e4, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.disable(gl.DEPTH_TEST);
    uni('etr', U0, UE, {
      passe: 1,
      precone: 0,
      px: 2 / (ih * C.F),
      cone: (2 / (dh * C.F)) * 1.1,
      cad: [-asp, -1, asp, 1],
      TC: T_.r.t,
    });
    carre('etr');
  }
  // 3. le lieu et l'eau, puis lui, puis l'encre et les lettres
  gl.bindFramebuffer(gl.FRAMEBUFFER, T_.s.f);
  gl.viewport(0, 0, iw, ih);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.disable(gl.DEPTH_TEST);
  const q = pj([lpo[0] - LA.at[0] + lx0, lpo[1], lpo[2]]),
    le = [q[0], q[1]];
  const tunnel = PS.n > 0 && P.voute ? 'voute' : 'lieu'; // dans le passé, un autre tunnel : voir passe.js
  uni(tunnel, U0, {
    tw_: TX,
    enc: E.enc,
    enb: E.enb,
    sepa: E.sepa,
    amb: 1,
    voile: 0,
    dom: domEau(),
    TW: eau[0].t,
    TR: T_.r.t,
    trs: [rw / T_.r.w, rh / T_.r.h],
    dr_: [(JM[0] - JR[0]) / (2 * asp), (JM[1] - JR[1]) / 2],
    lec: le,
    ldc: [ldi[0], ldi[1]],
    lk: C.F / q[2],
    TJ: V.vide,
    ...refletJeu(),
  });
  plein(tunnel);
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  dessinerSculptures(U0, UE, 0, ih, false);
  uni('etr', U0, UE, { passe: 0, precone: flott ? 1 : 0, px: 2 / (ih * C.F), cad: R(0), TC: T_.c.t, tcs: [dw, dh] });
  carre('etr');
  dessinerPetits(U0, UE, 0, ih);
  dessinerSculptures(U0, UE, 0, ih, true);
  gl.depthMask(false);
  encres(0, ih);
  lettres(0);
  if (ORI.al > 0.004) {
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    dessinerOri(U0, 0, ih);
  }
  // 4. poussière et halo
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE);
  gl.bindBuffer(gl.ARRAY_BUFFER, V.bP);
  gl.bufferSubData(gl.ARRAY_BUFFER, 0, V.dP);
  uni('pou', U0, {
    hau: ih,
    tei: [0.16 * (0.25 + LUM.lamp), 0.155 * (0.25 + LUM.lamp), 0.15 * (0.25 + LUM.lamp)],
  });
  gl.bindVertexArray(V.pou);
  gl.drawArrays(gl.POINTS, 0, V.nP);
  gl.disable(gl.DEPTH_TEST);
  uni('voi', U0, { so: [-C.x * tr - C.shx, (1.5 - C.y) * tr - C.sh], lec: le, lk: 1 });
  plein('voi');
  gl.depthMask(true);
  [C.shx, C.sh] = C0;
  suivreMouvement(f, U0, C0);
  rassembler([jx / iw, jy / ih]);
  dessinerVerre();
  dessinerBoutons();
}

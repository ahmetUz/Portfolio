/* ================= LUI : porcelaine fendue, lait vivant ================= */
const nb = (v = 0) => ({ v, w: 0 }),
  res = (o, c, k, d, dt) => {
    o.w += ((c - o.v) * k - o.w * d) * dt;
    o.v += o.w * dt;
  };
const E = {
  x: 0,
  z: -3,
  oy: 0,
  f: 'corps',
  hk: 1.26,
  rot: [0, 0, 0],
  rc: [0, 0, 0],
  look: [0, 0],
  lc: [0, 0],
  blink: 0,
  nb: 2, // dans combien de temps il cligne
  cl: -1, // où en est ce clignement, de 0 à 1 ; -1 : ses yeux sont ouverts
  clos: 0, // il garde les yeux fermés, de 0 à 1
  closC: 0,
  wide: 1,
  wc: 1,
  pen: 0,
  pc: 0,
  peine: 0, // le regard triste, de 0 à 1
  peineC: 0,
  joie: 0, // les yeux qui sourient, de 0 à 1
  joieC: 0,
  elan: [0, 0, 0], // sa tête suit le mouvement avec un léger retard : lacet, tangage, roulis
  tourne: 0, // ce qu'un geste ajoute à son regard : il tourne la tête (non), la hoche, la penche
  hoche: 0,
  penche: 0,
  vif: 1, // au-dessus de 1, sa tête bouge plus vite : un sursaut, un éternuement
  ouv: 0.35,
  oc: 0.35,
  cour: 0,
  cc: 0,
  quan: 0,
  qc: 0,
  qv: 0.8,
  haut: 5.6,
  sepa: 0,
  plis: 0.35,
  enc: [0.02, 0.02, 0.03],
  enb: [0.02, 0.02, 0.03],
  iris: [0.03, 0.035, 0.05],
  agit: 0, // ce qui le remue, et ce qu'on en voit
  remous: 0,
  tou: [0, 0, 0, 0], // là où on le touche
  creux: [0, 0, 0, 0],
  fo: 0,
  fg: nb(),
  fgc: 0,
  neuve: 0, // tant qu'il regarde la sculpture qui vient de sortir
  recul: 0, // sur un téléphone, elle s'enfonce derrière la carte, jamais à travers le texte
  fs: nb(1.5),
  fsc: 1.5,
  fc: [0, 0, 0],
  gp: nb(),
  gpc: 0,
  bc: [2, 3, -3],
  bh: [2.6, 2.2, 0.26],
  br: 0.34,
  bras: null,
  lent: 1,
  paume: null, // [x, y, z, rayon]
  heure: [0, 0],
  saut: nb(),
  resp: 1,
  tg: nb(),
  tgc: 0,
  tt: { c: [0, 1, -3], h: [1, 1], u: 0.02, R: 0.3, top: 1, px: 0 },
  gh: 2,
  danse: 0, // de combien il se balance, et où il en est dans la mesure
  rythme: 0,
  notes: 0, // les notes qu'il lui reste à dire : voir sVoix, dans son.js
};
const EL = [...Array(4)].map(() => [...Array(6)].map(() => nb())),
  AB = [...Array(3)].map(() => [...Array(4)].map(() => [...Array(4)].map(() => nb()))),
  HD = [nb(), nb(), nb()],
  GO = [...Array(6)].map(() => ({ p: [0, 0, 0], v: [0, 0, 0], r: 0 }));
let MR = [1, 0, 0, 0, 1, 0, 0, 0, 1],
  neuf = true; // MR : tête -> monde, en colonnes
/* ce qui bouge chez lui part doucement et se pose doucement : on garde donc la vitesse de chaque chose.
   doux : elle rejoint c sans le dépasser, w dit à quelle allure. amortir : pareil, pour chaque nombre d'un tableau, v garde les vitesses.
   flotte : elle le dépasse un peu, et revient. C'est pour les éclats de sa couronne */
const VIT = {
    wide: 0,
    pen: 0,
    peine: 0,
    joie: 0,
    clos: 0,
    ouv: 0,
    cour: 0,
    remous: 0,
    hk: 0,
    look: [0, 0],
    rot: [0, 0, 0],
    elan: [0, 0, 0],
    creux: [0, 0, 0, 0],
    f: '', // la forme qu'il a, et depuis quand
    tf: 9,
  },
  // sa tête prend du retard sur son cou : [quel axe la pousse, combien, jusqu'où], pour le lacet, le tangage et le roulis
  ELAN = [
    [0, 0.05, 0.14],
    [1, 0.03, 0.12],
    [0, 0.07, 0.17],
  ],
  elanC = [0, 0, 0],
  doux = (k, c, w, dt) => {
    const x = E[k] - c,
      n = (VIT[k] + w * x) * dt,
      e = Math.exp(-w * dt);
    VIT[k] = (VIT[k] - w * n) * e;
    E[k] = c + (x + n) * e;
  },
  amortir = (o, c, v, w, dt) => {
    const e = Math.exp(-w * dt);
    for (let i = 0; i < o.length; i++) {
      const x = o[i] - c[i],
        n = (v[i] + w * x) * dt;
      v[i] = (v[i] - w * n) * e;
      o[i] = c[i] + (x + n) * e;
    }
  },
  flotte = (k, c, w, dt) => {
    VIT[k] += ((c - E[k]) * w - VIT[k] * 1.25) * w * dt;
    E[k] += VIT[k] * dt;
  },
  // un battement, de 0 à 1 : la paupière tombe vite, reste close un instant, et remonte plus doucement
  paupiere = (u) => ss(0, 0.3, u) * (1 - ss(0.42, 1, u));
const versMonde = (q) => [
  HD[0].v + E.hk * (MR[0] * q[0] + MR[3] * q[1] + MR[6] * q[2]),
  HD[1].v + E.hk * (MR[1] * q[0] + MR[4] * q[1] + MR[7] * q[2]),
  HD[2].v + E.hk * (MR[2] * q[0] + MR[5] * q[1] + MR[8] * q[2]),
];
/* dans le tunnel vers le passé, il est tout petit : l'eau qui l'entoure rapetisse avec lui, sinon elle lui monterait sur la tête.
   Tout se règle ici. Le programme FETR (shaders.js) est à la limite de ce qu'un iPhone ou un Mac sait préparer : y ajouter une seule variable l'a fait échouer */
const petit = () => (scene === 'passe' && E.f === 'nage' ? Math.min(1, E.hk / 1.26) : 1);
/* il se clone : sa tête rentre dans son corps, ça remue là-dedans, puis il se sépare en quatre morceaux qui s'étalent en flaques. Voir diviser(), dans atelier.js.
   Tout va de 0 à 1. r : sa tête rentre ; b : ça remue ; e : les morceaux s'écartent ; a : ils s'étalent ; d : ce que chaque petit a déjà bu de sa flaque.
   P : où retombe chaque morceau, en mètres ; k : sa taille */
const CLONE = { r: 0, b: 0, e: 0, a: 0, d: [0, 0, 0, 0], P: [[0, 0], [2, 0], [-2, 0], [0, -4]], k: [1, 1, 1, 1] };
/* les états d'une même matière. Tout est relatif à (x,oy,z). */
function etats(t) {
  const o = calme ? 0 : 1,
    b = Math.sin(t * 1.15) * 0.03 * o * E.resp,
    b2 = Math.sin(t * 1.15 - 0.7) * 0.03 * o * E.resp,
    da = E.danse || 0,
    sw = Math.sin(t * 0.53) * 0.07 * o + Math.cos(E.rythme + 1.38) * 0.42 * da * o, // 1.38 : son corps suit avec un quart de temps de retard
    r = {};
  if (E.f === 'corps') {
    r.el = [
      [4.05, 0.3, -0.2, 2.55, 1.0 + b * 0.4, 2.0],
      [3.85 + sw * 0.2, 2.35 + b * 0.6, -0.3, 2.25 * (1 - b * 0.5), 2.15 * (1 + b), 1.8],
      [3.0 + sw * 0.6, 4.45 + b, -0.25, 1.85 * (1 + b2), 1.55, 1.45],
      [1.6 + sw, 5.1 + b, 0.02, 1.2, 0.92, 1.0],
    ];
    r.hd = [0.22 + sw * 1.25, 4.38 + b * 1.5 + Math.sin(t * 0.9) * 0.03 * o, 0.8];
    const g = Math.sin(t * 0.7) * 0.1 * o,
      d = Math.sin(t * 0.6 + 1.7) * 0.09 * o;
    r.ab = [
      [
        [2.25, 3.8 + b, 0.4, 0.66],
        [1.34 + g * 0.4, 2.95, 0.95, 0.42],
        [0.8 + g, 1.6, 1.35, 0.3],
        [0.6 + g * 0.6, 0.02, 1.5, 0.4],
      ],
      // les deux autres sont rentrés dans le corps : sans épaisseur, ils ne coûtent rien (voir forme_)
      [
        [3.6, 3.4 + b, 0.1, 0],
        [3.7, 2.8, 0.2, 0],
        [3.8, 2.2, 0.2, 0],
        [3.9, 1.6, 0.2, 0],
      ],
      [
        [3.2, 1.2, -0.4, 0],
        [3.3, 1.2, -0.4, 0],
        [3.4, 1.2, -0.4, 0],
        [3.5, 1.2, -0.4, 0],
      ],
    ];
    r.k = 62;
    r.d = 8.2;
  } else if (E.f === 'flaque') {
    const w = Math.sin(t * 3) * 0.05 * o;
    r.el = [
      [0, 0.05, 0, 2.7, 0.42 + w, 2.0],
      [-1.3 + w, 0.02, 0.35, 1.7, 0.3, 1.25],
      [1.35, 0.02, 0.25, 1.7, 0.32 - w, 1.25],
      [0, 0.18, -0.1, 1.35, 0.52, 1.15],
    ];
    // quand il attend une réponse, il garde la tête hors de la flaque, et cherche des yeux
    const a = L.genre === 'attente' ? 1 : 0;
    r.hd = [Math.sin(t * (a ? 1.3 : 2)) * (a ? 0.3 : 0.1) * o, (a ? 1.04 : 0.62) * E.hk + w * (a ? 2 : 1), 0.15];
    r.ab = [
      [
        [-0.9, 0.1, 0.2, 0.3],
        [-1.7, 0.06, 0.5, 0.26],
        [-2.5, 0.02, 0.8, 0.22],
        [-3.2, 0, 1.1, 0.18],
      ],
      [
        [0.9, 0.1, 0.2, 0.3],
        [1.7, 0.06, 0.5, 0.26],
        [2.5, 0.02, 0.8, 0.22],
        [3.2, 0, 1.1, 0.18],
      ],
      [
        [0, 0.1, -0.3, 0.3],
        [0.3, 0.1, -0.6, 0.26],
        [0.2, 0.05, -1, 0.24],
        [0.4, 0, -1.4, 0.2],
      ],
    ];
    r.k = 74;
    r.d = 9;
  } else if (E.f === 'quatre') {
    const { b: q, e, a } = CLONE,
      v = o * Math.sin(q * PI), // ça remue de plus en plus, puis il se ramasse avant de se séparer
      place = [0.5, 0, 1, -0.5]; // devant, à droite, à gauche, derrière
    r.el = CLONE.P.map((p, i) => {
      const w = place[i] * PI, // chacun reste du côté où il partira
        t = q * 3 * PI + i * 2.4,
        R = 0.5 + 0.35 * v + 1.05 * v * Math.max(0, Math.sin(t)), // des bosses poussent, d'un côté puis de l'autre
        g = 1 - 0.2 * v,
        k = CLONE.k[i],
        d = CLONE.d[i],
        ici = [R * Math.cos(w), 1.1 + 0.95 * v * (0.3 + Math.sin(t * 0.9 + 1)), 0.7 * R * Math.sin(w), 1.6 * g, 1.75 * g * (1 + 0.22 * v * Math.sin(q * 9)), 1.45 * g],
        la = [p[0] - E.x, mix(0.62 * k, 0.03, a), p[1] - E.z, mix(1, 1.4, a) * k, mix(0.92, 0.21, a) * k, mix(0.95, 1.08, a) * k];
      return ici.map((c, j) => {
        const x = mix(c, la[j], e) + (j === 1 ? 1.1 * Math.sin(e * PI) : 0);
        return j > 2 ? x * (1 - d) : j === 1 ? x - 0.4 * d : x;
      });
    });
    // son corps vient sous elle, et elle s'y enfonce. Une fois dedans, elle attend sous l'eau
    r.hd = [mix(0.22, 0, CLONE.r), mix(mix(4.38, 1.1, CLONE.r), -3.4, ss(0, 0.5, q)), mix(0.8, 0, CLONE.r)];
    const n = [0, 0.8, 0, 0];
    r.ab = [0, 1, 2].map(() => [n, n, n, n]);
    // pendant que ça remue, il suit de près : sinon, rien ne se verrait
    r.k = 118 + 250 * v;
    r.d = 13 + 9 * v;
  } else if (E.f === 'nage') {
    const q = E.hk / 1.26,
      s = petit(),
      m = 0.15 * (1 - s), // l'eau remonte autour de lui de 15 cm, quelle que soit sa taille : petit, il lui en faut moins dessous
      w = Math.sin(t * 1.6) * 0.05 * o * s;
    r.el = [
      [0, -1.5 - m * 6, 0, 1.4, 0.9, 1.2],
      [0, (-0.42 + w) * q, 0, 1.15 * q - m, 0.55 * q, 1.05 * q - m],
      [0, -1.2 - m * 6, 0, 0.9, 0.6, 0.8],
      [0, (-0.12 + w) * q, -0.05 * s, 0.98 * q - m, 0.42 * q, 0.92 * q - m],
    ];
    r.hd = [0, 0.66 * E.hk + w, 0];
    r.ab = [
      [
        [-0.5, -1, 0, 0.2],
        [-0.6, -1.2, 0, 0.2],
        [-0.7, -1.4, 0, 0.2],
        [-0.8, -1.6, 0, 0.2],
      ],
      [
        [0.5, -1, 0, 0.2],
        [0.6, -1.2, 0, 0.2],
        [0.7, -1.4, 0, 0.2],
        [0.8, -1.6, 0, 0.2],
      ],
      [
        [0, -1, 0, 0.2],
        [0, -1.2, 0, 0.2],
        [0, -1.4, 0, 0.2],
        [0, -1.6, 0, 0.2],
      ],
    ];
    r.k = 70;
    r.d = 9;
  } else if (E.f === 'mot') {
    // il est devenu un mot : la tête est posée sur les lettres
    const X = E.tt.c[0] - E.x,
      Z = E.tt.c[2] - E.z,
      hx = Math.max(0.6, E.tt.h[0] - 30 * E.tt.u),
      g = clamp(E.tg.v, 0, 1.1),
      y = Math.max(0.2, E.tt.top * g),
      a = X + E.tt.px,
      b = Math.sin(t * 1.2) * 0.02 * o;
    const fl = mix(0.42, 1, E.tt.e || 1);
    r.el = [
      [X, 0.02 * fl, Z - 0.1, hx + 0.62 * fl, 0.27 * fl, 0.95],
      [X - hx * 0.55, 0, Z + 0.34, hx * 0.5 + 0.38 * fl, 0.17 * fl, 0.8],
      [X + hx * 0.55, 0, Z + 0.2, hx * 0.5 + 0.38 * fl, 0.18 * fl, 0.85],
      [X, 0.05 * fl, Z - 0.45, hx * 0.6, 0.22 * fl, 0.5],
    ];
    r.hd = [
      a,
      y + E.hk * mix(0.55, E.tt.pose || 0.82, Math.min(1, g)) + b * 2,
      Z - mix(0.88, 0.36, ss(0.3, 1, E.tt.e || 1)) * E.hk,
    ];
    const q = E.tt.e || 1,
      k = E.hk,
      z = Z + E.tt.R,
      bras = (s) => {
        const B = E.tt.br?.[s > 0 ? 1 : 0],
          n = [a + s * 0.3, 0.02, Z - 0.2, 0];
        return B?.ok
          ? [
              [a + s * 0.4 * k, y + 0.02, Z - 0.1, 0.26 * q],
              [a + s * 0.84 * k, y + B.a * g + 0.07 * q, Z + 0.04, 0.2 * q],
              [a + s * 1.1 * k, y + B.b * g + 0.06 * q, mix(Z, z, 0.8), 0.155 * q],
              [a + s * 1.13 * k, y + B.b * g - (0.18 + s * b * 3) * q, z + 0.05 * q, 0.12 * q],
            ]
          : [n, n, n, n];
      };
    r.ab = [
      bras(-1),
      bras(1),
      [
        [a, 0.02, Z - 0.2, 0],
        [a, 0.02, Z - 0.2, 0],
        [a, 0.02, Z - 0.2, 0],
        [a, 0.02, Z - 0.2, 0],
      ],
    ];
    r.k = 70;
    r.d = 9.2;
  } else {
    // panneau : il tient le composant, la sculpture pousse à côté
    const X = E.bc[0] - E.x,
      Y = E.bc[1] - E.oy,
      Z = E.bc[2] - E.z,
      hx = E.bh[0],
      hy = E.bh[1],
      fx = E.fc[0] - E.x,
      fz = E.fc[2] - E.z,
      h = E.hpos || [-0.6, 0],
      b = Math.sin(t * 1.2) * 0.02 * o,
      g = clamp(E.gp.v, 0, 1.12),
      bas = Y - hy,
      haut = Math.max(0.35, Y + hy * (2.02 * g - 1.02)),
      y = (f) => Math.max(0.12, bas + (haut - bas) * f);
    // tout monte avec le panneau : la tête est posée dessus, les bras l'entourent
    r.el = [
      [X, 0.06, Z - 0.1, hx * 0.86 + 0.4, 0.46, 1.0],
      [fx, 0.1, fz, 1.0 * E.fsc * 0.62 + 0.35, 0.42, 1.0 * E.fsc * 0.45 + 0.35],
      [(X + fx) / 2, 0.05, (Z + fz) / 2 + 0.1, Math.abs(X - fx) * 0.42 + 0.4, 0.26, 0.85],
      [X, Math.max(0.3, bas * 0.6), Z - 0.12, hx * 0.55, Math.max(0.4, bas + 0.25), 0.34],
    ];
    const cx = X + h[0] * hx;
    r.hd = [cx, haut + E.hk * mix(0.62, 0.8, Math.min(1, g)) + h[1] + b * 2, Z + 0.05];
    r.ab = [
      [
        [cx - 0.45, y(1) + 0.02, Z - 0.3, 0.42],
        [X - hx - 0.06, y(0.9), Z - 0.16, 0.36],
        [X - hx - 0.16, y(0.61), Z + 0.06, 0.29],
        [X - hx + 0.02, y(0.35) + b * 3, Z + 0.26, 0.27],
      ],
      [
        [cx + 0.55, y(1) + 0.02, Z - 0.28, 0.36],
        [X + hx * 0.72, y(1) + 0.04, Z - 0.16, 0.28],
        [X + hx + 0.02, y(0.9), Z - 0.04, 0.25],
        [X + hx + 0.05, y(0.63) - b * 3, Z + 0.1, 0.15],
      ],
      [
        [cx, y(0.95), Z - 0.3, 0],
        [cx, y(0.8), Z - 0.34, 0],
        [X, y(0.3), Z - 0.34, 0],
        [X, 0.3, Z - 0.3, 0],
      ],
    ];
    r.k = 66;
    r.d = 9.4;
  }
  if (E.bras)
    for (const B of E.bras) {
      const a = r.ab[B.i],
        s = a[0],
        p = [B.p[0] - E.x, B.p[1] - E.oy, B.p[2] - E.z],
        f = clamp(3.4 / Math.hypot(p[0] - s[0], p[1] - s[1], p[2] - s[2]), 0.55, 1),
        q = [0, 1, 2].map((i) => mix(s[i], p[i], 0.36)),
        u = [0, 1, 2].map((i) => mix(s[i], p[i], 0.74));
      const cr = B.c ?? -1.3 - 0.5 * Math.max(0, p[1] + E.oy - 2.6);
      q[1] += cr;
      u[1] += cr * 0.62;
      // m : de 0, le bras pend, à 1, il est tendu vers p
      [
        [s[0], s[1] - 0.35, s[2], s[3]],
        [...q, 0.4 * f],
        [...u, 0.29 * f],
        [...p, (B.r ?? 0.2) * mix(1, f, 0.5)],
      ].forEach((v, i) => (a[i] = a[i].map((c, j) => mix(c, v[j], B.m ?? 1))));
    }
  return r;
}
/* r : ce que rend etats(). Une image avance en deux ou trois petits pas, mais on ne le calcule qu'une fois */
function vivre(dt, r) {
  // quand il change de forme, sa matière met un instant à prendre son élan : il ne part jamais d'un coup
  if (E.f !== VIT.f) {
    VIT.f = E.f;
    VIT.tf = 0;
  }
  VIT.tf += dt;
  // lent : en dessous de 1, sa matière prend son temps pour changer de forme
  const raide = r.k * E.lent * E.lent * mix(0.3, 1, ss(0, 0.2, VIT.tf)),
    frein = r.d * E.lent,
    O = [E.x, E.oy + E.saut.v, E.z];
  res(E.saut, 0, 120, 9, dt);
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 6; j++) {
      const c = r.el[i][j] + (j < 3 ? O[j] : 0),
        o = EL[i][j];
      if (neuf) {
        o.v = c;
        o.w = 0;
      } else res(o, c, j < 3 ? raide * (1 - i * 0.1) : raide * 0.9, j < 3 ? frein * 0.92 : frein * 0.72, dt);
      if (j > 2) o.v = Math.max(o.v, 0.06);
    }
  const tendu = E.bras ? (E.bras[0].m ?? 1) : 0; // un bras tendu est plus ferme
  for (let a = 0; a < 3; a++)
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 4; j++) {
        const c = r.ab[a][i][j] + (j < 3 ? O[j] : 0),
          o = AB[a][i][j];
        if (neuf) {
          o.v = c;
          o.w = 0;
        } else
          res(
            o,
            c,
            j < 3 ? raide * (0.95 - i * 0.14) * (a ? 1 : 1 + 1.3 * tendu) : raide,
            j < 3 ? frein * (0.88 - i * 0.05) * (a ? 1 : 1 + 0.75 * tendu) : frein,
            dt,
          );
        if (j > 2) o.v = Math.max(o.v, 0.05);
      }
  for (let j = 0; j < 3; j++) {
    const c = r.hd[j] + O[j] + ATT.p[j] * (E.f === 'corps' ? 1 : 0.5 * petit());
    if (neuf) {
      HD[j].v = c;
      HD[j].w = 0;
    } else res(HD[j], c, raide * 0.92, frein * 0.95, dt);
  }
  res(E.gp, E.gpc, 54, 8.6, dt);
  res(E.fg, complet ? E.fgc : 0, 46, 7.0, dt); // complet : voir completer(), dans gl.js
  res(E.fs, E.fsc, 60, 8, dt);
  res(E.tg, E.tgc, 52, 7.6, dt);
  amortir(E.look, E.lc, VIT.look, 20, dt); // les yeux d'abord, la tête ensuite
  amortir(E.rot, E.rc, VIT.rot, 9.2 * E.vif, dt);
  doux('wide', E.wc + ATT.w, 15, dt);
  doux('pen', E.pc, 11, dt);
  doux('peine', E.peineC, 4.6, dt);
  doux('joie', E.joieC, 12, dt);
  doux('clos', E.closC, 26, dt);
  // il n'a pas de bouche : quand il parle, sa couronne frémit à chaque note
  if (E.notes > 0) {
    const n = Math.floor(E.notes);
    E.notes -= dt / 0.2;
    if (E.notes > 0 && Math.floor(E.notes) < n) VIT.ouv += 1.8;
  }
  // ses éclats ne sont pas collés : quand il tombe, ils se soulèvent ; quand il monte, ils se tassent
  flotte('ouv', Math.min(2.6, (E.oc + ATT.o) * (1 - 0.6 * Math.tanh(HD[1].w * 0.12))), 7, dt);
  flotte('cour', E.cc, 5.4, dt);
  E.quan += clamp(E.qc - E.quan, -E.qv * dt, E.qv * dt);
  E.agit *= Math.exp(-dt * 2.1);
  doux('remous', E.agit, 18, dt);
  // le doigt s'enfonce en lui, sans marche d'escalier ; d'une touche à l'autre, le creux glisse
  E.tou[3] *= Math.exp(-dt * 2.6);
  if (E.creux[3] < 0.02) for (let i = 0; i < 3; i++) E.creux[i] = E.tou[i];
  amortir(E.creux, E.tou, VIT.creux, 28, dt);
  // un clignement commencé va toujours au bout : en demander un autre ne le fait ni sauter, ni rester à moitié fermé
  if (E.cl < 0 && (E.nb -= dt) < 0) E.cl = 0;
  if (E.cl >= 0) {
    E.cl += dt / (0.28 + 0.3 * E.peine); // triste, il cligne lentement
    E.blink = paupiere(E.cl);
    if (E.cl >= 1) {
      E.cl = -1;
      E.nb = rnd() < 0.18 ? 0.16 : 2.2 + rnd() * 3.8;
    }
  }
  // rotation de la tête : lacet, tangage, roulis, plus un peu d'inertie
  // même lancée, elle ne penche jamais de plus d'une dizaine de degrés, et jamais d'un coup
  for (let i = 0; i < 3; i++) {
    const a = ELAN[i];
    elanC[i] = a[2] * Math.tanh((HD[a[0]].w * a[1]) / a[2]);
  }
  amortir(E.elan, elanC, VIT.elan, 13, dt);
  const y = E.rot[0] + E.elan[0],
    x = E.rot[1] - E.elan[1],
    z = E.rot[2] - E.elan[2],
    cy = Math.cos(y),
    sy = Math.sin(y),
    cx = Math.cos(x),
    sx = Math.sin(x),
    cz = Math.cos(z),
    sz = Math.sin(z);
  MR = [
    cy * cz + sy * sx * sz,
    cx * sz,
    -sy * cz + cy * sx * sz,
    -cy * sz + sy * sx * cz,
    cx * cz,
    sy * sz + cy * sx * cz,
    sy * cx,
    -sx,
    cy * cx,
  ];
  for (const g of GO)
    if (g.r > 0.002) {
      g.v[1] -= 9.2 * dt;
      for (let j = 0; j < 3; j++) g.p[j] += g.v[j] * dt;
      if (g.p[1] < 0) {
        onde(g.p[0], g.p[2], 0.28, ((14 * g.r) / 0.12) * 0.5);
        teinte(g.p[0], g.p[2], 0.35, E.quan > 0.5 ? -5 : 5);
        g.r = 0;
      }
    }
  neuf = false;
}
function gouttes(n, o, f = 1) {
  let k = 0;
  for (const g of GO)
    if (g.r < 0.003 && k < n) {
      const a = rnd() * 2 * PI;
      g.p = [o[0] + Math.cos(a) * 0.5, o[1] + rnd() * 0.4, o[2] + Math.sin(a) * 0.4 + 0.3];
      g.v = [Math.cos(a) * rr(1, 2.4) * f, rr(2.2, 4.6) * f, Math.sin(a) * 1.2 * f + 0.6];
      g.r = rr(0.07, 0.16);
      k++;
    }
}
const regarde = (p, d = 1) => {
  const x = p[0] - HD[0].v,
    y = p[1] - HD[1].v,
    z = Math.max(p[2] - HD[2].v, 1.2);
  E.rc[0] = clamp(Math.atan2(x, z) * 0.62, -0.62, 0.62) * d;
  E.rc[1] = clamp(-Math.atan2(y, Math.hypot(x, z)) * 0.55, -0.4, 0.42) * d;
  E.lc[0] = clamp(x / 6, -1, 1);
  E.lc[1] = clamp(y / 5, -1, 1);
};
/* boîte englobante et uniformes */
/* les quatre éclats de porcelaine : leur place ne dépend que de l'instant, on la calcule ici plutôt qu'à chaque point.
   Q : sa tête, ou celle d'un petit (voir etabli.js) */
function eclats(Q = E) {
  const { sin, cos } = Math,
    { cour, ph = 0 } = Q,
    ouv = Math.max(0.03, Q.ouv), // même tassés, ils ne rentrent pas dans la tête
    eA = [],
    eB = [];
  for (let i = 0; i < 4; i++) {
    const f = i * 1.5708 + 0.55 + 0.22 * sin(i * 2.7),
      h = 0.75 + 0.05 * sin(i * 5.1),
      bob = sin((T + ph) * (0.6 + 0.12 * i) + i * 2.1),
      ecart = (0.055 + 0.045 * cos(i * 2.2 + 0.5)) * ouv + cour * (0.15 + 0.05 * sin(i * 3.1)),
      haut =
        (0.16 + 0.08 * sin(i * 2.4 + 0.4) + 0.035 * bob) * ouv +
        0.012 +
        cour * (0.03 + 0.05 * sin(i * 1.9)),
      a = (0.025 * bob - 0.11 - 0.1 * sin(i * 2.3)) * ouv - cour * (0.78 + 0.16 * sin(i * 2.9 + 1));
    eA.push(cos(f), sin(f), ecart, haut);
    eB.push(cos(a), sin(a), cos(h), sin(h));
  }
  return { eA, eB };
}
/* un bras : deux arcs qui se suivent. Départ, départ -> milieu, courbure, corde (et l'inverse de sa longueur au carré),
   puis R : à quelle distance de la corde le bras peut encore se trouver */
function bras_(B, p, q, r) {
  const [a, b, c] = [p, q, r],
    A = [0, 1, 2].map((i) => b[i] - a[i]),
    K = [0, 1, 2].map((i) => a[i] - 2 * b[i] + c[i]),
    e = [0, 1, 2].map((i) => c[i] - a[i]);
  B.ba.push(a[0], a[1], a[2], a[3]);
  B.bb.push(...A, b[3]);
  B.bd.push(...K, c[3]);
  B.be.push(...e, 1 / Math.max(e[0] * e[0] + e[1] * e[1] + e[2] * e[2], 1e-5));
  B.bR.push(Math.hypot(...K) / 4 + Math.max(a[3], b[3], c[3]));
}
function forme_() {
  const lo = [1e3, 0, 1e3],
    hi = [-1e3, -1e3, -1e3],
    g = (x, y, z, r, ry = r, rz = r) => {
      lo[0] = Math.min(lo[0], x - r);
      lo[2] = Math.min(lo[2], z - rz);
      hi[0] = Math.max(hi[0], x + r);
      hi[1] = Math.max(hi[1], y + ry);
      hi[2] = Math.max(hi[2], z + rz);
    };
  const ec = [],
    ei = [],
    B = { ba: [], bb: [], bd: [], be: [], bR: [] },
    dr = [];
  let nbr = 0;
  for (const e of EL) {
    ec.push(e[0].v, e[1].v, e[2].v);
    ei.push(1 / e[3].v, 1 / e[4].v, 1 / e[5].v);
    g(e[0].v, e[1].v, e[2].v, e[3].v + 0.55, e[4].v + 0.35, e[5].v + 0.55);
  }
  for (const a of AB) {
    // un bras rentré dans le corps, ou resté sous l'eau, ne se voit pas : on ne le calcule pas
    if (a.every((p) => p[3].v < 0.07) || a.every((p) => p[1].v + p[3].v < -0.7)) continue;
    const p = a.map((q) => q.map((v) => v.v)),
      m = p[1].map((v, i) => (v + p[2][i]) / 2);
    bras_(B, p[0], p[1], m);
    bras_(B, m, p[2], p[3]);
    for (const q of p) g(q[0], q[1], q[2], q[3] + 0.25);
    nbr++;
  }
  // sa main, une boule au bout de son bras, quand il tend la main vers nous : voir passe.js
  if (E.paume) {
    dr.push(...E.paume);
    g(...E.paume.slice(0, 3), E.paume[3] + 0.1);
  }
  for (const d of GO)
    if (d.r > 0.004 && dr.length < 24) {
      dr.push(...d.p, d.r);
      g(...d.p, d.r + 0.1);
    }
  if (!nbr) bras_(B, [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]);
  const ndr = dr.length / 4;
  if (!ndr) dr.push(0, 0, 0, 0);
  const k = E.hk * (1.45 + 0.55 * E.cour);
  g(HD[0].v, HD[1].v, HD[2].v, k);
  const gp = clamp(E.gp.v, 0, 1.3),
    bh = [Math.max(0.05, E.bh[0] * mix(0.25, 1, gp)), Math.max(0.05, E.bh[1] * gp), E.bh[2]],
    bc = [E.bc[0], E.bc[1] - (1 - gp) * E.bh[1] * 1.02, E.bc[2]];
  if (gp > 0.01) g(...bc, bh[0] + 0.3, bh[1] + 0.3, bh[2] + 0.3);
  const fg = clamp(E.fg.v, 0, 1.4),
    fs = Math.max(0.02, E.fs.v * (0.25 + 0.75 * fg)),
    sous = 1 - Math.min(fg, 1),
    fc = [E.fc[0], E.fc[1] - sous * 1.2 * E.fsc, E.fc[2] - sous * E.recul];
  if (fg > 0.02) g(fc[0], fc[1] + fs, fc[2], fs * 1.2 + 0.2, fs * 1.6 + 0.2);
  const tg = clamp(E.tg.v, 0, 1.12),
    tt = E.tt;
  if (tg > 0.02) g(tt.c[0], tt.c[1], tt.c[2], tt.h[0] + 0.2, tt.h[1] + 0.3, tt.R + 0.35);
  return {
    tc: [...tt.c, tg],
    tv: [...tt.h, tt.u, tt.R],
    ec,
    ei,
    ...B,
    nbr,
    dr,
    ndr,
    rt: 1.62 + 0.3 * E.cour,
    lo,
    hi,
    bc,
    bh,
    gp,
    fg,
    fs,
    fc,
    br: Math.min(E.br, Math.min(...bh) * 0.98),
    hc: [HD[0].v, HD[1].v, HD[2].v],
    ...eclats(),
    M: [MR[0], MR[3], MR[6], MR[1], MR[4], MR[7], MR[2], MR[5], MR[8]],
    tou: E.creux,
    kk: E.f === 'corps' ? 1.05 : E.f === 'quatre' ? mix(1.05 - 0.4 * Math.sin(CLONE.b * PI), 0.3, CLONE.e) : E.f === 'mot' ? 0.36 : 0.5 * petit(),
    amp: (0.014 + E.remous * 0.11) * petit(),
    hk: E.hk,
    ouv: E.ouv,
    cour: E.cour,
    fo: E.fo,
    mn_: E.heure[1],
    hr_: E.heure[0],
    pos: [E.x, 0, E.z],
    enc: E.enc,
    enb: E.enb,
    iris: E.iris,
    quan: E.quan,
    sepa: E.sepa,
    haut: E.haut,
    blink: clamp(Math.max(E.blink, E.clos)),
    wide: E.wide * (1 + 0.1 * E.peine),
    plis: E.plis,
    pen: E.pen,
    peine: E.peine,
    joie: E.joie,
    look: E.look,
  };
}

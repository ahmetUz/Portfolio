/* ================= SON PREMIER TETRIS =================
   Écrit en C, avec la SDL. Ici, le même jeu, traduit fonction par fonction : mêmes règles, mêmes couleurs, mêmes textes,
   mêmes petits défauts (une pièce qui tourne peut effacer ce qu'elle touche). Seul ajout : les murs ne s'effacent jamais.
   P : le plateau, bordures comprises. 0 vide, 1 mur, 2 à 8 la pièce, 9 posé, 10 l'ombre de la pièce au sol */
const RECORD = 7300; // celui de sa mère, gardé dans son fichier score_max.txt
function tetris(de = () => (Math.random() * 7) | 0, murs = true) {
  const LI = 12,
    CO = 22,
    LN = 9,
    CN = 6;
  // les quatre cases de chaque pièce autour de la première, et sa couleur : O, I, S, Z, L, J, T
  const FORMES_T = {
    2: [[1, 0], [0, 1], [1, 1], [205, 0, 0]],
    3: [[-1, 0], [-2, 0], [1, 0], [0, 0, 164]],
    4: [[1, 0], [0, 1], [-1, 1], [0, 196, 0]],
    5: [[-1, 0], [0, 1], [1, 1], [249, 242, 0]],
    6: [[1, 0], [-1, 0], [-1, 1], [101, 0, 202]],
    7: [[-1, 0], [1, 0], [1, 1], [236, 19, 198]],
    8: [[-1, 0], [0, 1], [1, 0], [255, 131, 0]],
  };
  const plan = (li, co) =>
      [...Array(co)].map((_, i) => [...Array(li)].map((_, j) => +(!i || !j || i === co - 1 || j === li - 1))),
    lire = (P, y, x) => P[y]?.[x] ?? 1,
    ecrire_ = (P, y, x, v) => {
      if (!P[y] || x < 0 || x >= P[y].length) return;
      if (murs && (!x || !y || x === P[y].length - 1 || y === P.length - 1)) return;
      P[y][x] = v;
    };
  const nom = [0, 0],
    J = { P: null, N: null, f: null, sol: null, next: null, score: 0, max: RECORD, fini: false, pose: 0, lignes: 0 };
  function nomForme(next) {
    if (!nom[0] && !nom[1]) {
      nom[0] = 2 + de();
      nom[1] = 2 + de();
      return nom[0];
    }
    if (next === 1) {
      nom[0] = nom[1];
      nom[1] = 2 + de();
      return nom[0];
    }
    return next === 2 ? nom[0] : nom[1];
  }
  function initForme(next) {
    const n = nomForme(next),
      [a, b, c, rvb] = FORMES_T[n];
    return { n, rvb, x: [4, 4 + a[0], 4 + b[0], 4 + c[0]], y: [3, 3 + a[1], 3 + b[1], 3 + c[1]], rot: 1, tombe: true };
  }
  /* rien ne gêne la forme à dx, dy : vide, elle-même, ou son ombre. L'ombre se cherche toujours à une case, comme dans l'original */
  const libre = (f, dx, dy, ox = dx) =>
    f.x.every((x, i) => {
      const v = lire(J.P, f.y[i] + dy, x + dx);
      return v === 0 || v === f.n || lire(J.P, f.y[i] + dy, x + ox) === 10;
    });
  const verifTombe = (f) => {
      if (!libre(f, 0, 1)) f.tombe = false;
    },
    droite_ = (f, d = 1) => libre(f, d, 0, 1),
    gauche_ = (f, d = 1) => libre(f, -d, 0, -1),
    bouge = (f, dx) => (f.x = f.x.map((x) => x + dx)),
    tombe_ = (f) => f.tombe && (f.y = f.y.map((y) => y + 1)),
    marque_ = (f, P, v) => f.x.forEach((x, i) => ecrire_(P, f.y[i], x, v));
  function ombreAuSol() {
    const s = J.sol;
    s.n = J.f.n;
    verifTombe(s);
    while (s.tombe) {
      tombe_(s);
      verifTombe(s);
    }
    s.tombe = true;
    s.n = 10;
  }
  const ombreY = () => {
    const s = J.sol,
      y = s.y[0];
    s.y = s.y.map((v) => v - y + J.f.y[0]);
  };
  /* pour éviter qu'une forme sorte du mur en tournant */
  function verifRotation(f) {
    if (!gauche_(f)) {
      if (f.rot === 2) bouge(f, 1);
      if (f.n === 3) bouge(f, 1);
    }
    if (!droite_(f)) {
      if (f.n === 3 || f.rot === 4) bouge(f, -1);
      if ((f.n === 4 || f.n === 5) && f.rot === 2) bouge(f, -1);
    }
    if (f.n === 3 && f.rot === 2 && !gauche_(f, 2)) bouge(f, 1);
  }
  function rotation(f) {
    verifRotation(f);
    const [X, Y] = [f.x[0], f.y[0]];
    if (f.n !== 2 && f.n !== 3)
      for (let i = 1; i < 4; i++) {
        const x = f.x[i],
          y = f.y[i];
        let a = 0,
          b = 0;
        if (y === Y + 1) a = X + 1;
        if (y === Y - 1) a = X - 1;
        if (x === X - 1) b = Y + 1;
        if (x === X + 1) b = Y - 1;
        f.x[i] = a || X;
        f.y[i] = b || Y;
      }
    if (f.n === 3) {
      if (f.x[3] === X + 1) {
        f.y = [Y, Y - 2, Y - 1, Y + 1];
        f.x = [X, X, X, X];
      } else if (f.y[3] === Y + 1) {
        f.x = [X, X - 2, X - 1, X + 1];
        f.y = [Y, Y, Y, Y];
      }
    }
  }
  function nbRotation(f) {
    if (f.n === 2) return;
    f.rot++;
    if (f.n > 2 && f.n < 6 && f.rot > 2) f.rot = 1;
    if (f.rot > 4) f.rot = 1;
  }
  function lignesPleines() {
    const { P, f } = J;
    for (let i = 1; i < CO - 1; i++) {
      if (P[i].slice(1, LI - 1).some((v) => v === 0 || v === 10)) continue;
      J.score += 100;
      J.lignes++;
      for (let j = 1; j < LI - 1; j++) P[i][j] = 0;
      for (; i > 1; i--)
        for (let j = 1; j < LI - 1; j++) if (P[i - 1][j] !== f.n && P[i][j] !== f.n) P[i][j] = P[i - 1][j];
    }
  }
  function commencer() {
    J.score = 0;
    J.fini = false;
    J.f = initForme(1);
    J.next = initForme(0);
    J.sol = initForme(2);
    J.P = plan(LI, CO);
    J.N = plan(LN, CN);
    ombreAuSol();
    dessinable();
  }
  /* la pièce descend d'une case ; posée, la suivante arrive */
  function pas_() {
    if (J.fini) return;
    const { P, N } = J;
    if (J.f.tombe) {
      marque_(J.f, P, 0);
      tombe_(J.f);
      verifTombe(J.f);
      ombreY();
      ombreAuSol();
    }
    if (!J.f.tombe) {
      if (J.f.n !== 10) marque_(J.f, P, 9);
      lignesPleines();
      J.pose++;
      J.f = initForme(1);
      J.sol = initForme(2);
      ombreAuSol();
      marque_(J.next, N, 0);
      J.next = initForme(0);
      verifTombe(J.f);
      if (!J.f.tombe && !gauche_(J.f) && !droite_(J.f)) J.fini = true;
    }
    dessinable();
  }
  /* k : gauche, droite, bas (deux cases d'un coup) ou tourne */
  function touche_(k) {
    const { P, f, sol } = J;
    if (J.fini || !f.tombe) return;
    if (k === 'bas') {
      marque_(f, P, 0);
      for (let i = 0; i < 2; i++) {
        tombe_(f);
        verifTombe(f);
      }
    } else if (k === 'tourne') {
      if (f.n === 2) return;
      marque_(f, P, 0);
      rotation(f);
      nbRotation(f);
      verifTombe(f);
      marque_(sol, P, 0);
      ombreY();
      sol.n = f.n;
      rotation(sol);
      nbRotation(sol);
      ombreAuSol();
    } else {
      const d = k === 'droite' ? 1 : -1;
      if (!(d > 0 ? droite_(f) : gauche_(f))) return;
      marque_(f, P, 0);
      bouge(f, d);
      verifTombe(f);
      marque_(sol, P, 0);
      ombreY();
      bouge(sol, d);
      ombreAuSol();
    }
    dessinable();
  }
  /* on pose l'ombre et la pièce sur le plateau, comme avant chaque image de l'original */
  function dessinable() {
    marque_(J.sol, J.P, J.sol.n);
    marque_(J.f, J.P, J.f.n);
    marque_(J.next, J.N, J.next.n);
    if (J.score > J.max) J.max = J.score;
  }
  /* le temps entre deux chutes, en millisecondes : de plus en plus court avec le score */
  const attente = () =>
    1000 - [[1000, 500], [2500, 100], [5000, 100], [7500, 50], [10000, 50]].reduce((s, [p, v]) => s + (J.score > p ? v : 0), 0);
  return Object.assign(J, { commencer, pas: pas_, touche: touche_, attente });
}

/* ---- le dessin : son écran de 1920 × 1080, au point près. Sur un téléphone, les mêmes morceaux, rangés en hauteur ---- */
const rvb_ = (r, v, b) => `rgb(${r},${v},${b})`,
  POLICE_T = 'FreeSans,"Liberation Sans",Helvetica,Arial,sans-serif';
/* les boutons de ses menus, à leur place d'origine */
const MENUS_T = {
  debut: [
    ['commencer', 'Commencer', 540, 360, 840, 230, 800, 450],
    ['quitter', 'Quitter', 685, 660, 552, 180, 870, 710],
  ],
  pause: [
    ['commencer', 'Recommencer', 750, 220, 420, 120, 800, 250],
    ['reprendre', 'Reprendre', 750, 420, 420, 120, 840, 450],
    ['quitter', 'Quitter', 750, 620, 420, 120, 880, 650],
  ],
};
const TAILLE_T = (haut) => (haut ? [640, 1336] : [1920, 1080]);
/* un même menu, recentré quand l'écran est en hauteur */
const menuT = (m, haut) =>
  MENUS_T[m].map(([id, t, x, y, w, h, tx, ty]) =>
    haut
      ? { id, t, x: 320 - Math.min(w, 460) / 2, y: y + 130, w: Math.min(w, 460), h, ty: y + 130 + h / 2 - 29 }
      : { id, t, x, y, w, h, tx, ty },
  );
function peindreT(x, J, { haut, menu, sur, k }) {
  const fin_ = Math.max(1, 1 / k), // un trait fait toujours au moins un point de l'écran
    rect = (X, Y, w, h, c) => {
      x.fillStyle = c;
      x.fillRect(X, Y, w, h);
    },
    trait = (X, Y, w, h, c) => {
      x.strokeStyle = c;
      x.lineWidth = fin_;
      x.strokeRect(X + fin_ / 2, Y + fin_ / 2, w - fin_, h - fin_);
    },
    mot_ = (t, X, Y, c = 0, s = 50) => {
      x.font = `${s}px ${POLICE_T}`;
      x.textAlign = c ? 'center' : 'left';
      x.textBaseline = 'alphabetic';
      x.fillStyle = '#fff';
      x.fillText(t, X, Y + s * 0.9);
    },
    grille = (P, f, X, Y, c = 49) =>
      P.forEach((l, i) =>
        l.forEach((v, j) => {
          const [a, b] = [X + c * j, Y + c * i],
            m = (c * 2) / 49;
          if (v < 2) return trait(a, b, c, c, v ? rvb_(30, 30, 30) : rvb_(130, 130, 130));
          const e = v === 9 ? rvb_(146, 173, 182) : rvb_(...f.rvb);
          v === 10 ? trait(a + m, b + m, c - 2 * m, c - 2 * m, e) : rect(a + m, b + m, c - 2 * m, c - 2 * m, e);
        }),
      );
  const [L_, H] = TAILLE_T(haut),
    nuit = (b, r = 11, v = 8) => rvb_(r, v, b);
  if (menu) {
    const B = menuT(menu, haut);
    rect(0, 0, L_, H, menu === 'debut' ? nuit(22, 11, 11) : nuit(24));
    if (menu === 'debut') {
      const [X, Y, w, h] = haut ? [40, 300, 560, 740] : [380, 170, 1160, 740];
      rect(X, Y, w, h, '#000');
      rect(X + 10, Y + 10, w - 20, h - 20, nuit(44));
    } else haut ? rect(40, 230, 560, 760, nuit(34)) : rect(640, 100, 640, 880, nuit(34));
    for (const b of B) {
      if (menu === 'debut') rect(b.x - 10, b.y - 10, b.w + 20, b.h + 20, '#000');
      rect(b.x, b.y, b.w, b.h, nuit(sur === b.id ? 70 : menu === 'debut' ? 40 : 26));
      if (menu === 'pause' && b.id === 'reprendre' && J.fini) x.globalAlpha = 0.35;
      haut ? mot_(b.t, 320, b.ty, 1) : mot_(b.t, b.tx, b.ty);
      x.globalAlpha = 1;
    }
    return;
  }
  const cadre = (X, Y, w, h) => {
    trait(X, Y, w, h, '#000');
    rect(X + 5, Y + 5, w - 10, h - 10, nuit(24));
  };
  if (haut) {
    rect(0, 0, L_, H, nuit(24));
    rect(26, 240, 588, 1078, '#000');
    for (const [Y, t, v] of [
      [18, 'SCORE MAX :', J.max],
      [124, 'SCORE Player :', J.score],
    ]) {
      cadre(26, Y, 236, 98);
      mot_(t, 144, Y + 11, 1, 27);
      mot_(String(v), 144, Y + 47, 1, 36);
    }
    cadre(274, 18, 208, 204);
    mot_('NEXT :', 378, 26, 1, 27);
    rect(284, 72, 189, 126, '#000');
    grille(J.N, J.next, 284, 72, 21);
    cadre(494, 18, 120, 204);
    mot_('Rotation', 554, 30, 1, 27);
    mot_('nb :', 554, 62, 1, 27);
    mot_(String(J.f.rot), 554, 122, 1, 50);
    return grille(J.P, J.f, 26, 240);
  }
  rect(0, 0, 1920, 1080, '#000');
  rect(0, 0, 665, 1080, nuit(24));
  rect(1256, 0, 664, 1080, nuit(24));
  rect(50, 50, 567, 1000, nuit(29));
  rect(1300, 50, 570, 1000, nuit(34));
  cadre(100, 65, 470, 250);
  cadre(100, 560, 470, 250);
  trait(1350, 205, 460, 310, '#000');
  cadre(1355, 75, 450, 100);
  rect(1360, 213, 441, 294, '#000');
  cadre(1350, 580, 470, 210);
  trait(1530, 700, 50, 60, '#000');
  grille(J.P, J.f, 667, 0);
  grille(J.N, J.next, 1360, 213);
  mot_('SCORE MAX :', 180, 100);
  mot_('NEXT :', 1470, 100);
  mot_('SCORE Player :', 150, 600);
  mot_('Rotation nb :', 1410, 600);
  const centre = (n) => 330 - String(n).length * 15;
  mot_(String(J.max), centre(J.max), 200);
  mot_(String(J.score), centre(J.score), 700);
  mot_(String(J.f.rot), 1540, 700);
}

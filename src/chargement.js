/* ================= CHARGEMENT : sa tête roule sur l'écran, et son trajet fait la barre ================= */
/* de x0 à x1, posée sur la ligne ; joie : durée de la fête quand tout est prêt */
const ROULE = { x0: 212, x1: 988, sol: 562, r: 116, joie: 1.8 },
  PAROLES = [
    [0, 'Deux secondes, j’arrive.'],
    [0.42, 'Je range le code…'],
    [0.78, 'Presque prêt.'],
    [9, 'C’est prêt, on commence ?'],
  ],
  MIETTES = [];

/* la tête à plat : une boule de porcelaine fêlée, deux grands yeux. La lumière reste en place quand elle roule */
function tete2D(x, X, Y, r, { tour = 0, sx = 1, sy = 1, regard = [0, 0], cligne = 0, grand = 1 } = {}) {
  x.save();
  x.translate(X, Y);
  x.scale((sx * r) / 122, (sy * r) / 122);
  const g = x.createRadialGradient(-46, -46, 10, 0, 0, 140);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(1, '#b9b8c4');
  x.fillStyle = g;
  x.beginPath();
  x.ellipse(0, 0, 122, 116, 0, 0, 7);
  x.fill();
  x.rotate(tour);
  x.strokeStyle = '#77758a';
  x.lineWidth = 3;
  x.beginPath();
  x.moveTo(-30, -112);
  x.lineTo(-20, -84);
  x.lineTo(-34, -62);
  x.moveTo(34, -110);
  x.lineTo(26, -90);
  x.stroke();
  for (const s of [-1, 1]) {
    const a = s * 42 + regard[0] * 12,
      b = -14 + regard[1] * 8;
    x.fillStyle = '#08080d';
    x.beginPath();
    x.ellipse(a, b, 20 * grand, Math.max(2.5, 31 * grand * (1 - cligne)), 0, 0, 7);
    x.fill();
    if (cligne < 0.5) {
      x.fillStyle = '#fff';
      x.beginPath();
      x.ellipse(a - 7 + regard[0] * 3, b - 12, 5.5 * grand, 8 * grand, -0.2, 0, 7);
      x.fill();
    }
  }
  x.restore();
}

/* il sème derrière lui des miettes de code */
function miettes(x, X, vitesse, dt) {
  if (Math.random() < vitesse * 34 * dt)
    MIETTES.push({
      x: X - 50,
      y: ROULE.sol - 16,
      vx: -rr(40, 190),
      vy: -rr(170, 400),
      t: 0,
      a: rr(-1, 1),
      s: '{}();=<>/+'[(Math.random() * 10) | 0],
      c: TINT[(Math.random() * 6) | 0],
    });
  x.textAlign = 'center';
  x.font = '700 38px ' + POLICE;
  for (const m of MIETTES) {
    m.t += dt;
    m.vy += 820 * dt;
    m.x += m.vx * dt;
    m.y += m.vy * dt;
    x.save();
    x.translate(m.x, m.y);
    x.rotate(m.a * m.t * 5);
    x.globalAlpha = clamp(1.5 - m.t * 1.6);
    x.fillStyle = m.c;
    x.fillText(m.s, 0, 12);
    x.restore();
  }
  while (MIETTES.length && MIETTES[0].t > 1) MIETTES.shift();
  x.textAlign = 'left';
}

/* une image du chargement. E_.charge : où l'on en est vraiment ; E_.vue : où il en est, lui, avec son élan */
function rouler(E_, x, dt) {
  const { x0, x1, sol, r } = ROULE;
  E_.vit += ((E_.charge - E_.vue) * 26 - E_.vit * 8.5) * dt;
  E_.vit = clamp(E_.vit, 0, 0.95);
  E_.vue = Math.min(E_.charge, E_.vue + E_.vit * dt);
  E_.temps += dt;
  if (monde && E_.vue > 0.985) E_.joie += dt;
  if (E_.joie > 0) body.classList.add('monde'); // le bouton s'allume quand il arrive au bout
  const j = E_.joie,
    plonge = clamp((j - 1.24) / 0.56),
    v = clamp(E_.vit * 2.2);
  let X = mix(x0, x1, E_.vue),
    haut = 0,
    tour = E_.vue * 4 * PI + Math.sin(E_.temps * 3.2) * 0.07 * (1 - v),
    sx = 1 + 0.07 * v,
    sy = 1 - 0.07 * v,
    grand = 1,
    regard = [0.7 * v, 0];
  haut = Math.abs(Math.sin(tour * 1.5)) * 20 * v;
  if (j > 0) {
    // il se ramasse, saute en faisant un tour complet, atterrit mollement, se ramasse encore et plonge sous l'écran
    E_.tour0 ??= tour; // il finit son tour d'où il en était
    const roule = 1 - ss(0, 0.12, j),
      saut = clamp((j - 0.15) / 0.58),
      mou = clamp((j - 0.73) / 0.24),
      e = Math.sin(saut * PI),
      m = Math.sin(mou * PI) + 0.62 * Math.sin(clamp(j / 0.15) * PI) + 0.5 * Math.sin(clamp((j - 1.06) / 0.18) * PI);
    haut = haut * roule + e * 132;
    tour = mix(E_.tour0, 4 * PI, ss(0, 0.15, j)) + 2 * PI * ezi(saut);
    sx = 1 + 0.07 * v * roule - 0.09 * e + 0.17 * m;
    sy = 1 - 0.07 * v * roule + 0.11 * e - 0.2 * m;
    grand = 1 + 0.16 * ss(0.6, 0.9, j);
    regard = [regard[0] * roule, -0.3 * ss(0.7, 1, j)];
    if (plonge > 0) {
      haut = 330 * plonge - 700 * plonge * plonge;
      X = mix(X, 930, ezi(plonge));
      sy = 1 + 0.1 * plonge;
      sx = 1 - 0.07 * plonge;
    }
  }
  // la ligne : ce qui est fait prend ses couleurs
  x.save();
  x.globalAlpha = 1 - plonge;
  x.lineCap = 'round';
  x.lineWidth = 16;
  x.strokeStyle = '#25243a';
  x.beginPath();
  x.moveTo(108, sol + 8);
  x.lineTo(1092, sol + 8);
  x.stroke();
  const g = x.createLinearGradient(108, 0, 1092, 0);
  [TINT[0], TINT[4], TINT[1], TINT[3]].forEach((c, i) => g.addColorStop(i / 3, c));
  x.strokeStyle = g;
  x.beginPath();
  x.moveTo(108, sol + 8);
  x.lineTo(mix(108, 1092, E_.vue), sol + 8);
  x.stroke();
  // ce qu'il dit
  const i = j > 0 ? 3 : PAROLES.findLastIndex((p) => E_.vue >= p[0]);
  if (i !== E_.mot) Object.assign(E_, { mot: i, motT: 0 });
  E_.motT += dt;
  const a = ezc(clamp(E_.motT * 4));
  x.globalAlpha = a * (1 - plonge);
  x.fillStyle = '#f4f4f8';
  x.textAlign = 'center';
  x.font = '800 56px Syne,Arial,sans-serif';
  x.fillText(PAROLES[i][1], 600, 160 + (1 - a) * 18);
  x.fillStyle = '#8d8aa3';
  x.font = '700 34px ' + POLICE;
  x.globalAlpha = 1 - plonge;
  x.fillText(Math.round(E_.vue * 100) + ' %', 600, sol + 72);
  x.restore();
  miettes(x, X, v, dt);
  x.save();
  x.beginPath();
  x.rect(0, 34, 1200, 658);
  x.clip();
  tete2D(x, X, sol - r * 0.95 * sy - haut, r, { tour, sx, sy, grand, regard, cligne: E_.cli });
  x.restore();
}

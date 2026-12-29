/* ================= LE CODE : celui de cette page, à l'écran, sur les murs, et qui tombe ================= */
const TINT = ['#ff9d5c', '#a98bff', '#f4f4f8', '#6f97ff', '#ff7d9c', '#ffcf86'];
const texCode = (k, rep) => {
  const t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, k);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  gl.generateMipmap(gl.TEXTURE_2D);
  for (const [a, b] of [
    [gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR],
    [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
    [gl.TEXTURE_WRAP_S, rep ? gl.REPEAT : gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_WRAP_T, rep ? gl.REPEAT : gl.CLAMP_TO_EDGE],
  ])
    gl.texParameteri(gl.TEXTURE_2D, a, b);
  const e = gl.getExtension('EXT_texture_filter_anisotropic');
  if (e) gl.texParameterf(gl.TEXTURE_2D, e.TEXTURE_MAX_ANISOTROPY_EXT, 8);
  return t;
};
/* chaque mot prend sa couleur, comme dans un éditeur */
const mots_ =
  /(\/\*.*?\*\/|'[^']*'|\b(?:const|let|function|return|if|else|for|of|new|int|Forme|Bool|while)\b|\b\d+(?:\.\d+)?\b|[A-Za-z_$][\w$]*(?=\()|[{}()[\]]|[^\s\w])/g;
function ligne(x, t, X, Y) {
  let i = 0;
  const px = x.measureText('m').width;
  for (const m of t.matchAll(mots_)) {
    if (m.index > i) {
      x.fillStyle = TINT[2];
      x.fillText(t.slice(i, m.index), X + i * px, Y);
    }
    const s = m[0];
    x.fillStyle = /^\/\*/.test(s)
      ? '#7d7a92'
      : /^'/.test(s)
        ? TINT[5]
        : /^\d/.test(s)
          ? TINT[4]
          : /^(const|let|function|return|if|else|for|of|new|int|Forme|Bool|while)$/.test(s)
            ? TINT[1]
            : /^[{}()[\]]$/.test(s)
              ? TINT[0]
              : /^\w/.test(s)
                ? TINT[3]
                : '#b9b6cc';
    x.fillText(s, X + m.index * px, Y);
    i = m.index + s.length;
  }
  if (i < t.length) {
    x.fillStyle = TINT[2];
    x.fillText(t.slice(i), X + i * px, Y);
  }
}
const POLICE = 'ui-monospace,Menlo,Consolas,"DejaVu Sans Mono",monospace';
/* les murs : 26 lignes, 1024 pixels de large, qui se répètent. texte : un autre code que celui de la page, pour le passé */
function texteMurs(texte) {
  const k = document.createElement('canvas');
  k.width = k.height = 1024;
  const x = k.getContext('2d');
  x.fillStyle = '#000';
  x.fillRect(0, 0, 1024, 1024);
  x.font = '700 27px ' + POLICE;
  x.textBaseline = 'middle';
  const px = x.measureText('m').width,
    n = Math.floor(1024 / px),
    t = texte || vivre + '' + boire + distances + comprendre + pas + calcul + dire,
    s = (t + (texte ? ' ' + t : '')).replace(/\s+/g, ' ');
  for (let i = 0, o = 0; i < 26; i++) {
    const l = Math.round(n * (0.45 + 0.55 * (((i * 37) % 17) / 17))),
      r = ((i * 5) % 4) * 3;
    ligne(x, s.substr(o, Math.min(l, n - r)), r * px, ((i + 0.5) * 1024) / 26);
    o += l + 61;
  }
  return texCode(k, true);
}
/* les lettres qui tombent : 64 signes sur une grille de 8 */
const SIGNES = '{}()[];=>+*/<&|!?%#01abcdefgxyzifletnewvarconst.,:~^$_{}();=>01'.split('').slice(0, 64);
function alphabet() {
  const k = document.createElement('canvas');
  k.width = k.height = 512;
  const x = k.getContext('2d');
  x.fillStyle = '#000';
  x.fillRect(0, 0, 512, 512);
  x.fillStyle = '#fff';
  x.font = '700 54px ' + POLICE;
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  SIGNES.slice(0, 63).forEach((c, i) => x.fillText(c, ((i % 8) + 0.5) * 64, (((i / 8) | 0) + 0.5) * 64 + 2));
  x.fillRect(7 * 64 + 3, 7 * 64 + 13, 58, 38); // le dernier est un carré plein : l'écran du passé se construit avec (voir passe.js)
  const t = texCode(k, false);
  gl.bindTexture(gl.TEXTURE_2D, t);
  return t;
}
/* l'écran d'Ahmet : son programme s'écrit tout seul ; en bas, quelqu'un regarde par-dessus le code */
const PROG = [
  '/* ahmet.js */',
  '',
  'const ahmet = {',
  "  metier: 'ingénieur informatique',",
  "  aime: ['les gens', 'les problèmes'],",
  '};',
  '',
  'function aider(personne) {',
  '  const probleme = ecouter(personne);',
  '  let solution = null;',
  '',
  '  while (!solution) {',
  '    const idee = chercher(probleme);',
  '    solution = essayer(idee);',
  '  }',
  '',
  '  personne.vie = simplifier(solution);',
  '  return merci;',
  '}',
  '',
  'aider(vous);',
];
const PROG_L = PROG.join(' ').length;
// charge, vue, vit, joie, temps, mot : le chargement, voir chargement.js
// lu : où le visiteur a fait défiler le code (null : l'écran suit ce qui s'écrit), elan : ce qui reste du geste
const ECR = {
  lu: null,
  elan: 0,
  max: 0,
  k: null,
  x: null,
  t: null,
  n: 0,
  der: -1,
  yeux: 0, // de 0, caché sous l'écran, à 1 ; vy : sa vitesse
  yc: 1,
  vy: 0,
  cli: 0,
  nb: 2,
  rg: [0, 0], // où il regarde, et à quelle vitesse ses yeux y vont
  vrg: [0, 0],
  cur: [92, 92], // là où s'écrit le programme : il le suit des yeux
  charge: 0,
  vue: 0,
  vit: 0,
  joie: 0,
  temps: 0,
  mot: -1,
  motT: 0,
};
function versEcran(E_) {
  if (E_.t) {
    gl.bindTexture(gl.TEXTURE_2D, E_.t);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, E_.k);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.generateMipmap(gl.TEXTURE_2D);
  } else E_.t = texCode(E_.k, false);
}
function ecranD_Ahmet(dt) {
  const E_ = ECR;
  if (!E_.k) {
    E_.k = document.createElement('canvas');
    E_.k.width = 1200;
    E_.k.height = 692;
    E_.x = E_.k.getContext('2d');
  }
  const allume = E_.joie > ROULE.joie;
  if (allume) {
    E_.n = Math.min(E_.n + dt * 38, 2000);
    // il passe la tête, un peu trop haut, et se pose
    E_.vy += ((E_.yc - E_.yeux) * 81 - E_.vy * 11) * dt;
    E_.yeux = Math.max(0, E_.yeux + E_.vy * dt);
  }
  E_.nb -= dt;
  E_.cli = E_.nb < 0 ? paupiere(-E_.nb / 0.28) : 0;
  if (E_.nb < -0.28) E_.nb = 1.6 + Math.random() * 3;
  const cle =
    (E_.n | 0) +
    '/' +
    (E_.def || 0).toFixed(1) +
    '/' +
    (E_.lu == null ? '' : E_.lu.toFixed(1)) +
    '/' +
    (((T * 2.4) | 0) % 2) +
    '/' +
    E_.yeux.toFixed(2) +
    '/' +
    E_.cli.toFixed(1) +
    '/' +
    E_.rg.map((v) => v.toFixed(1)) +
    !!E_.msg;
  if (allume && cle === E_.der && E_.t) return;
  E_.der = cle;
  const x = E_.x;
  x.fillStyle = '#0b0b12';
  x.fillRect(0, 0, 1200, 692);
  x.fillStyle = '#14141d';
  x.fillRect(0, 0, 1200, 34);
  ['#ff7d5c', '#ffcf86', '#8d8aa3'].forEach((c, i) => {
    x.fillStyle = c;
    x.beginPath();
    x.arc(24 + i * 24, 17, 6, 0, 7);
    x.fill();
  });
  x.textBaseline = 'alphabetic';
  // tant que tout n'est pas prêt, c'est lui qui fait patienter
  if (!allume) {
    rouler(E_, x, dt);
    return versEcran(E_);
  }
  x.font = '700 40px ' + POLICE;
  const px = x.measureText('m').width,
    LH = 50;
  let r = E_.n | 0,
    nl = 0;
  for (let q = r; nl < PROG.length - 1 && q > PROG[nl].length; nl++) q -= PROG[nl].length + 1;
  const D_ = Math.max(0, nl - 7) * LH;
  E_.max = D_;
  if (E_.lu != null) {
    if (E_.elan) {
      E_.lu += E_.elan * dt;
      E_.elan *= Math.exp(-dt * 4);
      if (Math.abs(E_.elan) < 8) E_.elan = 0;
    }
    if (E_.lu >= D_ && E_.elan >= 0 && !E_.tient) E_.lu = null; // revenu en bas : il se remet à suivre
    else E_.lu = clamp(E_.lu, 0, D_);
  }
  E_.def =
    E_.def == null ? D_ : E_.def + ((E_.lu ?? D_) - E_.def) * (1 - Math.exp(-dt * (E_.lu == null ? 7 : 24)));
  let Y = 92 - E_.def,
    cx = 0,
    cy = Y;
  x.save();
  x.beginPath();
  x.rect(0, 54, 1200, 638);
  x.clip();
  for (let i = 0; i < PROG.length; i++) {
    const l = PROG[i];
    if (r <= 0 && i) break;
    if (Y > 20 && Y < 760) {
      x.fillStyle = '#4a4860';
      x.fillText(String(i + 1).padStart(2, ' '), 18, Y);
      ligne(x, l.slice(0, Math.max(0, r)), 92, Y);
    }
    cx = 92 + Math.min(l.length, Math.max(0, r)) * px;
    cy = Y;
    r -= l.length + 1;
    Y += LH;
  }
  E_.cur = [cx, cy];
  if (((T * 2.4) | 0) % 2) {
    x.fillStyle = '#fff';
    x.fillRect(cx + 4, cy - 34, 20, 42);
  }
  x.restore();
  // une barre fine : il y a du code plus haut
  if (D_ > 0) {
    const h = 622,
      b = Math.max(70, (h * 638) / (638 + D_));
    x.fillStyle = '#4a4860';
    x.beginPath();
    x.roundRect(1184, 62 + (h - b) * clamp(E_.def / D_), 8, b, 4);
    x.fill();
  }
  if (E_.yeux > 0.02) {
    const X = 930,
      B = 692 + 128 - E_.yeux * 196;
    x.save();
    x.beginPath();
    x.rect(0, 34, 1200, 658);
    x.clip();
    tete2D(x, X, B, 122, { regard: E_.rg, cligne: E_.cli });
    x.restore();
  }
  if (E_.msg) {
    x.fillStyle = '#f3ead2';
    x.fillRect(616, 56, 560, 146);
    x.fillStyle = '#b93705';
    x.fillRect(616, 56, 16, 146);
    x.fillStyle = '#17171f';
    x.font = '800 46px Syne,Arial,sans-serif';
    x.fillText('Un message', 662, 118);
    x.font = '700 32px Syne,Arial,sans-serif';
    x.fillText('monté du tunnel, à l’instant', 662, 170);
  }
  versEcran(E_);
}
/* ce qui tombe : [x,y,z,taille | signe,couleur,lettre (1) ou goutte (0),opacité] */
const GLY = [...Array(NG)].map(() => ({ on: 0, x: 0, y: 0, z: 0, s: 0, v: 0, c: 0, k: 0, m: 1, a: 0 }));
let glR = 0;
const lettre = (x, y, z, s = 0.42, v = -3, a = 1, sens = 1) => {
  const g = GLY.find((g) => !g.on);
  if (g)
    Object.assign(g, {
      on: 1,
      x,
      y,
      z,
      s,
      v,
      a,
      sens,
      c: (Math.random() * 63) | 0,
      k: [2, 2, 2, 2, 2, 0, 0, 1, 1, 3][(Math.random() * 10) | 0],
      m: 1,
    });
};
function lettresQuiTombent(dt) {
  const d = V.dG;
  let n = 0;
  glR -= dt;
  // sur un téléphone, rien ne tombe devant une réponse qu'on est en train de lire
  if (glR < 0 && LUM.eauC < 0.02 && scene !== 'haut' && !(portrait() && L.id)) {
    glR = rr(0.35, 1.1);
    const z = rr(-24, 1);
    lettre(rr(-1, 1) * Math.min(6, (10 - z) * 0.42), 7.2, z, rr(0.26, 0.4), -1.5, 0.75);
  }
  for (const g of GLY) {
    if (!g.on) continue;
    g.v -= 8.5 * dt * (g.sens < 0 ? -0.25 : 1);
    g.y += g.v * dt;
    if (g.sens < 0 && g.y > 9) {
      g.on = 0;
      continue;
    }
    g.m += ((g.sens > 0 && g.y < 2.4 && LUM.eauC < 0.75 ? 0 : 1) - g.m) * (1 - Math.exp(-dt * 7));
    if (g.y < 0) {
      g.on = 0;
      if (g.z > -16.5 && g.z < 9) {
        onde(g.x, g.z, 0.3, -13);
        if (Math.random() < 0.35) sGoutte(420 + Math.random() * 700, 0.035);
      }
      continue;
    }
    const o = n * 8;
    d[o] = g.x;
    d[o + 1] = g.y;
    d[o + 2] = g.z;
    d[o + 3] = g.s;
    d[o + 4] = g.c;
    d[o + 5] = g.k;
    d[o + 6] = g.m;
    d[o + 7] = g.a;
    n++;
  }
  V.nL = poserBlocs(d, n);
}

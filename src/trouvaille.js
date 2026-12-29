/* ================= LA TROUVAILLE : le premier Tetris rejoint les projets =================
   Tant qu'on ne l'a pas trouvé, rien ne le montre. La première fois qu'on arrive devant l'écran géant (voir passe.js), il devient un projet
   comme les autres, juste avant la goutte noire : une goutte, une fenêtre, une carte, une sculpture. Le navigateur s'en souvient.
   Devant sa fenêtre et dans sa carte, un raccourci, « Jouer » : le portail s'ouvre tout de suite, et en quittant on revient ici.
   Ses textes et ses couleurs : TROUVE, dans src/contenu.js */
const TETRIS = gde('tetris');

/* ---- sa sculpture : quatre rangées de pièces, une colonne vide au milieu ----
   Une barre y descend cran par cran, les complète, puis le temps repart en arrière. Le même programme que les autres sculptures (FSCU),
   avec une autre forme. Il est à part, et ne se prépare que si on a trouvé le jeu */
const FSCU_T = (() => {
  let S = FSCU;
  const r = (a, b) => {
    if (S.split(a).length !== 2) throw Error('trouvaille : ' + a);
    S = S.replace(a, () => b);
  };
  S =
    S.slice(0, S.indexOf('float cadeau(')) +
    `float mi_ = 1.;
// où en est la barre, de 0, en haut, à 1, posée
float descente() {
  float t = mod(ft, 9.), n = t/.6;
  return min(floor(n)+smoothstep(0., .5, fract(n)), 4.)*.25*(1.-smoothstep(6.4, 8.2, t));
}
float pieces(vec3 p, out float e) {
  float k = .32, x = abs(p.x), i = clamp(floor(x/k+.5), 1., 2.), j = clamp(floor(p.y/k), 0., 3.);
  vec3 h = vec3(k*.488, k*.488, k*.54);
  float b = bte(vec3(x-i*k, p.y-(j+.5)*k, p.z), h, .042), d = 9.;
  // de chaque côté, deux pièces emboîtées : l'une prend la rangée du bas et le bord, l'autre le reste
  bool bas = i>1.5?j<2.5:j<.5;
  e = 9.;
  if(bas==(p.x<0.)) {
    e = b;
    mi_ = bas?1.:3.;
  } else d = b;
  float y = p.y-2.4*k*(1.-descente());
  b = bte(vec3(p.x, y-(clamp(floor(y/k), 0., 3.)+.5)*k, p.z), h, .042);
  if(b<min(d, e)) {
    e = b;
    mi_ = 4.;
  }
  return d;
}
` +
    S.slice(S.indexOf('float sculpture('));
  r('float a = sin(ft*.5)*.26+(fo==11?.52:fo==12?.10:fo==13?-.62:.22);', 'float a = sin(ft*.5)*.26+.40;');
  r('d = fo==11?cadeau(p, e):fo==12?panneaux(p, e):fo==13?commode(p, e):parapluie(p, e);', 'd = pieces(p, e);');
  r('ma_ = so<min(d, e)?2.:e<d?1.:0.;', 'ma_ = so<min(d, e)?2.:e<d?mi_:0.;');
  r('enc, enb, acc;', 'enc, enb, acc, acc2;');
  r('a = m>1.5?', 'a = m>3.5?vec3(.93, .92, .90):m>2.5?acc2:m>1.5?');
  r('ao, m>1.5?.75:.45)', 'ao, m>1.5&&m<2.5?.75:.45)');
  // les rangées sont pleines : elles s'éclairent un instant
  r('  c *= mix(1., .72, exp(-max(P.y, 0.)*5.));\n', '  c *= mix(1., .72, exp(-max(P.y, 0.)*5.));\n  float ec_ = mod(ft, 9.)-2.35;\n  if(ec_>0.&&(m<1.5||m>2.5))c += a*.55*exp(-ec_*2.6)*(1.-exp(-ec_*30.));\n');
  return seule(S, 15);
})();
let prepare_ = null;
function preparerTrouvaille() {
  return (prepare_ ||= (async () => {
    const K = gl.getExtension('KHR_parallel_shader_compile'),
      p = prog(VETR, FSCU_T);
    if (K) while (!gl.getProgramParameter(p, K.COMPLETION_STATUS_KHR)) await souffler(120);
    const q = finir(p),
      k = progScu(TETRIS);
    P[k] = q;
    V[k] = vao(k, [['q', car, 2]]);
  })().catch((e) => console.error(e))); // au pire, elle attend sans sa sculpture
}

/* ---- on l'a trouvé : il prend sa place, l'avant-dernière ---- */
function trouver() {
  if (trouve.v) return false;
  trouve.v = true;
  try {
    localStorage.setItem('trouve', 'tetris');
  } catch {}
  const g = TETRIS,
    i = ETAPES.indexOf(noire);
  FEN.push(g);
  ETAPES.splice(i, 0, g);
  ETAPES.forEach((g, j) => (g.j = j));
  SCU.splice(i, 0, enSculpture(g));
  poserGoutte(g);
  poserSite(g);
  poserRepere(g, noire.i);
  REPERES.style.setProperty('--n', ETAPES.length);
  SITES.l = 0; // les fenêtres se mesurent à nouveau : la sienne compte
  maisonsSur();
  preparerTrouvaille();
  return true;
}
/* la première fois qu'on revient : la goutte sort de sa cachette et vient à lui. Il la garde */
function recuperer() {
  const g = TETRIS;
  placerIndice();
  const [x, , z] = ORI.P;
  Object.assign(g, { m: 'lancee', cache: false, P: [x, 0.1, z], V: [0, 3, 0], r: 0.04, rh: 0.42, rc: 0.42, e: [0, 0.3] });
  sPlouf(0.2);
  for (let i = 0; i < 3; i++) onde(x + rr(-0.3, 0.3), z + rr(-0.3, 0.3), 0.5, 12);
  gouttes(4, [x, 0.2, z], 0.9);
  [0, 2, 4, 7].forEach((n, i) => sNote(n, 0.05, 0.1 + i * 0.12, 2));
  devenir({ id: 'trouve', genre: 'geste', g, d: PREMIER.trouve, act: [['Le revoir', 'trouvaille']], hum: 'fier', duree: 8 });
}
/* chez les projets, droit devant sa fenêtre */
function voirTrouvaille() {
  oublier();
  if (vue === 'projets' && !L.id) return aller(TETRIS.j);
  voirProjets(TETRIS);
}

/* ---- le raccourci ----
   Sa goutte vient au milieu, s'ouvre, et on y va. Le voyage est court : on connaît déjà le chemin */
function rejouer() {
  if (scene !== 'atelier' || !trouve.v) return;
  const g = TETRIS,
    p = portrait(),
    de = L.id ? [E.bc[0], E.bc[1], E.bc[2] + 0.7] : g.m === 'libre' && !g.cache ? [...g.P] : [0, 1.6, -1];
  couper();
  oublier();
  finConte();
  if (L.id) laisser();
  feuillette = false;
  sansPas();
  if (!ORI.pret) installerOri(prog(VETR, FORI));
  vue = 'parle';
  repos = fil = 0;
  TL = [];
  AV = [];
  compo(false);
  for (const g of GT) if (g.m !== 'absent') g.cache = true;
  Object.assign(E, { danse: 0, penche: 0, bras: null, cc: 1, pc: 0, oy: 0, qc: 0, qv: 1.4 });
  taire();
  barre('partie');
  etat('passe');
  marque();
  Object.assign(PS, { etape: 'goutte', par: 'projets', dit: false, joue: false, bat: false, J: null, menu: 'debut', sur: '', neuf: true });
  montrerLampe(false);
  LA.bas = LA.en = false;
  Object.assign(LT, { lamp: 0, remp: 0.6, ecl: 0, nacre: 0 });
  VOY.n = 0;
  if (calme) return arriver_(true);
  const R = (p ? 0.86 : 1.18) * 1.12,
    but = [0, R * 0.91, -2.6],
    k = { x: 0, y: 1.3, z: 10, F: 2.4, shx: 0, sh: p ? 0.06 : 0.04 },
    a = [p ? 1.42 : 2.6, p ? -0.9 : -1.6]; // à côté, pour ne pas cacher ce qui s'ouvre
  Object.assign(ORI, { P: [...de], y0: de[1], R: 0.3, ou: 0, ag: 0.12, al: 1, ec: 1, ecC: 1, fond: 0 });
  Object.assign(E, { f: 'nage', x: a[0], z: a[1], hkc: 0.8, agit: 1, oc: 0.6 });
  cibleR = () => [ORI.P[0], ORI.P[1], ORI.P[2] + 1.6];
  sVoix([2, 4], 0.05);
  sGoutte(380, 0.16);
  bruit(90, 700, 0.16, 1.7, 0.8, 'bandpass');
  [0, 2, 3, 5].forEach((n, i) => sNote(n, 0.05, 0.15 + i * 0.2, 2.6));
  anim(1, (u) => {
    const e = ezi(u);
    ORI.P = de.map((v, i) => mix(v, but[i], e) + (i === 1 ? Math.sin(u * PI) * 0.4 : 0));
    ORI.y0 = ORI.P[1];
    ORI.R = mix(0.3, R, e);
    PS.soi = mix(1, 0.16, e);
    for (const q in k) {
      C[q] = CT[q] = mix(C[q], k[q], u);
      CV[q] = 0;
    }
  });
  anim(0.6, (u) => (ORI.ag = mix(0.12, 0.8, ezi(u))));
  anim(
    1.05,
    (u) => {
      ORI.ou = ezb(u);
      ORI.ag = mix(0.8, 0.16, ss(0.2, 1, u));
    },
    () => {
      E.wc = 1.2;
      apres(0.12, plongerPasse);
    },
    0.6,
  );
}
/* devant sa fenêtre, une pastille en verre : voir GV, dans passe.js */
$('rejouer').onclick = rejouer;
function montrerRejouer() {
  const v = trouve.v && enVoyage() && etape() === TETRIS && Math.abs(VOY.p - TETRIS.j) < 0.12;
  if (v !== PS.rejoue) body.classList.toggle('rejoue', (PS.rejoue = v));
}
/* on quitte le jeu : on est de nouveau chez les projets, et il nage jusqu'à sa fenêtre */
function revenirChezLui() {
  vite = 1;
  body.classList.remove('rentre');
  cibleR = null;
  PS.par = '';
  etat('atelier');
  compo(false);
  marque();
  proposer(suitesDe('projets'));
  barre('bas');
  repos = 0;
  Object.assign(VOY, { attend: 0, entre: 0, route: true, n: 0, mot: false });
  amorcer(TETRIS.s);
}

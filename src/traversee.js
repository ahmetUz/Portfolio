/* ================= LA TRAVERSÉE : les projets, l'un derrière l'autre dans le tunnel =================
   Chaque projet est une goutte posée au-dessus de l'eau, à PAS mètres de la précédente. On fait défiler : sa tête glisse
   sur l'eau jusqu'à la suivante, la vue le suit, et la goutte où il s'arrête s'ouvre en fenêtre (voir ui.js). Un clic, et il l'avale : c'est sa carte.
   Tout au bout attend la goutte noire : « Votre problème ». Et à l'entrée, c'est lui, debout : on recule encore devant le premier projet,
   et on le retrouve ; on avance depuis là, et on revient au premier projet.
   Lui et la caméra restent à leur place : c'est le tunnel qui défile, avec l'eau et les gouttes. avz, dans gl.js : les mètres parcourus */
const PAS = 8, // deux fois l'écart entre deux anneaux : à l'arrêt, le décor retombe toujours à la même place
  ETAPES = visibles,
  VOY = {
    vise: 0, // l'étape où l'on va
    p: 0, // où en est la vue, en étapes, et sa vitesse
    v: 0,
    l: 0, // où il en est, lui : il part devant
    vl: 0,
    z0: 0, // les mètres parcourus à l'étape 0
    seuil: 0, // 1 : on est sorti des projets, et la vue a reculé d'un pas
    doigt: null, // où le doigt tient la vue pendant qu'il glisse
    attend: 0, // le temps de plonger, avant de partir
    entre: 0, // il vient d'entrer : tant que la fenêtre du premier projet n'est pas ouverte (4 secondes au plus), un geste le presse, sans la sauter
    route: false,
    n: 0, // de 0, il flotte, à 1, il nage à pleine vitesse
    cap: 0, // vers où il est tourné
    sens: -1, // de quel côté il se retourne
    x: 2.6, // sa place, à côté de la fenêtre
    sx: -1, // et celle de la sculpture ; ss : sa taille ; sxn : la place du socle vide
    ss: 0.8,
    sxn: -1,
    carte: '', // le projet dont la carte est ouverte, et sa sculpture à côté
    hk: 1.26,
    elan: 1, // la vitesse du geste : une molette lancée le fait filer, jusqu'à deux fois plus vite
    voit: 0, // combien de temps il regarde encore ce qui vient de s'ouvrir
    geste: 0, // le geste de défilement en cours, et s'il a commencé ici : l'élan d'un geste fait dans une carte ne compte pas
    ici: false,
    y: 1.3,
  };
ETAPES.forEach((g, j) => (g.j = j));
const enVoyage = () =>
    vue === 'projets' && scene === 'atelier' && !L.id && !L.occ && VOY.attend <= 0 && $('texte').hidden,
  etape = () => ETAPES[VOY.vise],
  // l'accueil : lui debout, face au chat, et rien d'ouvert. Le premier projet est juste devant
  auSeuil = () => vue === 'parle' && scene === 'atelier' && !L.id && !L.occ && !VB.envoi && $('texte').hidden && !body.classList.contains('menu'),
  // il reste du côté libre, et serpente un peu en chemin
  placeX = (j) => VOY.x - 0.45 * Math.sin((j - Math.floor(j)) * PI) ** 2;

/* où flotte une goutte : de loin, au-dessus de sa sculpture ; quand on arrive, elle la quitte pour la place de sa fenêtre */
function chemin(g) {
  const u = g.j - VOY.p,
    k = ss(0.04, 0.94, u),
    b = calme ? 0 : 1;
  return [
    mix(g.h[0], fileX(g, u), k) + Math.sin(T * 0.7 + g.ph) * 0.04 * b,
    mix(g.h[1], g.noir ? g.h[1] : 2.3 * VOY.ss + g.rh + 0.12, k) + Math.sin(T * 1.05 + g.ph * 1.3) * 0.05 * b,
    -1 - PAS * u,
  ];
}
/* D : son écart à ce chemin, quand elle sort de l'eau ou qu'il vient de la rendre. Il se referme comme un ressort */
function surChemin(g, dt) {
  if (g.cache) {
    // on quitte les projets : elle s'envole et disparaît
    g.V[1] += 5 * dt;
    for (let i = 0; i < 3; i++) g.P[i] += g.V[i] * dt;
    if (g.r < 0.02) g.m = 'absent';
    return;
  }
  const h = chemin(g);
  g.D ||= h.map((v, i) => g.P[i] - v);
  if (g.nait > 0) g.nait -= dt;
  else
    for (let i = 0; i < 3; i++) {
      g.V[i] += (-g.D[i] * 30 - g.V[i] * 6.6) * dt;
      g.D[i] += g.V[i] * dt;
    }
  for (let i = 0; i < 3; i++) g.P[i] = h[i] + g.D[i];
}

/* ---- le voyage ---- */
const tirer_ = (x, v, c, w, m, dt) => {
  v = clamp(v + ((c - x) * w * w - 2 * w * v) * dt, -m, m);
  return [x + v * dt, v];
};
/* tout ce qui flotte dans le tunnel recule quand on avance */
function defileLieu(d) {
  if (!d) return;
  for (const g of GO) if (g.r > 0.002) g.p[2] += d;
  for (const g of AV) g.P[2] += d;
  for (const g of GLY) if (g.on) g.z += d;
  for (let i = 0; i < V.nP; i++) {
    const o = i * 4 + 2;
    V.dP[o] += d;
    while (V.dP[o] > 7) V.dP[o] -= 16;
    while (V.dP[o] < -9) V.dP[o] += 16;
  }
}
function voyager(dt) {
  const but = VOY.doigt ?? VOY.vise - VOY.seuil,
    au = VOY.doigt != null, // sous le doigt, tout suit de près
    e = au || calme ? 1 : VOY.elan,
    m = clamp(1.4 + 0.5 * Math.abs(but - VOY.p), 2.1, 6) * e; // d'un bout à l'autre, il file
  if (VOY.entre > 0) VOY.entre = (!VOY.route && etape().o > 0.9 ? Math.min(VOY.entre, 0.3) : VOY.entre) - dt;
  if (VOY.attend > 0) VOY.attend -= dt;
  else {
    [VOY.l, VOY.vl] = tirer_(VOY.l, VOY.vl, but, au ? 9 : 4.6 * e, m * 1.1, dt);
    [VOY.p, VOY.v] = tirer_(VOY.p, VOY.v, but, au ? 9 : 2.9 * e, m, dt);
  }
  const z = VOY.z0 + PAS * VOY.p;
  defileLieu(z - avz);
  avz = z;
  const la = E.f === 'nage' && vue === 'projets' && !L.id,
    vit = Math.abs(VOY.vl),
    n = la ? ss(0.14, 0.75, vit) : 0;
  VOY.n += (n - VOY.n) * (1 - Math.exp(-dt * (n > VOY.n ? 8 : 4)));
  if (!la) return;
  // le cap suit sa trajectoire
  const x = placeX(VOY.l),
    dx = clamp((x - E.x) / Math.max(dt, 1e-3), -9, 9),
    a = Math.atan2(dx, PAS * Math.max(vit, 0.3));
  E.x = x;
  E.z = -3 - PAS * (VOY.l - VOY.p);
  if (vit > 0.14) VOY.cap = VOY.vl > 0 ? VOY.sens * PI - a : a;
  sillage(dt, vit);
  // plus il va vite, plus la vue s'ouvre et se rapproche de l'eau
  if (!L.occ) {
    const q = calme ? 0 : ss(0, 1.5, Math.abs(VOY.v));
    CT.y = VOY.y - 0.34 * q;
    CT.F = 2.4 - 0.22 * q;
  }
  if (VOY.voit > 0) VOY.voit -= dt;
  if (VOY.route && !au && Math.abs(VOY.vise - VOY.l) < 0.06 && vit < 0.35) {
    VOY.route = false;
    accoster(etape());
  }
}
/* comme à la rencontre, seule sa tête glisse sur l'eau. Derrière lui, elle s'ouvre, et un peu de lait s'y perd */
function sillage(dt, vit) {
  if (vit < 0.1) return;
  const s = VOY.vl > 0 ? 1 : -1, // derrière lui
    f = Math.min(1, vit) * VOY.n * VOY.elan ** 1.6, // plus il file, plus il fait de vagues
    q = E.hk / 1.26;
  for (const c of [-1, 1]) teinte(HD[0].v + c * (0.55 + rr(-0.16, 0.16)) * q, HD[2].v + s * 1.2 * q, 0.26, 22 * f);
  if ((VOY.si = (VOY.si || 0) + dt) < 0.05) return;
  VOY.si = 0;
  // quand il revient vers nous, il fait moins de vagues : elles passeraient sous le menu
  onde(HD[0].v + rr(-0.25, 0.25), HD[2].v + s * 0.8, 0.45, (s > 0 ? 9 : 3) * f);
  if (VOY.elan > 1.45 && vit > 1.2 && rnd() < 0.35) gouttes(1, [HD[0].v + rr(-0.7, 0.7), 0.25, HD[2].v + s * 0.5], 0.8);
}
/* il se retourne et regarde ce qui s'ouvre */
function accoster(g) {
  VOY.voit = 2.4;
  E.nb = 0.25;
  E.saut.w += 2;
  sGoutte(520, 0.1);
  [0, 2].forEach((k, i) => sNote(g.n + k, 0.045, i * 0.09));
  if (g.noir) {
    dire('Le prochain, c’est peut-être le vôtre.', [[enCours() ? texteDe('probleme') : 'Raconter mon problème', 'noir']]);
    VOY.mot = true;
  }
  if (clavier && VOY.clavier) (g.s || g.b).focus({ preventScroll: true });
  VOY.clavier = false;
}
/* vers une étape. Au bout, on ne va pas plus loin : l'eau résiste */
function aller(j, elan = 1) {
  const b = clamp(j, 0, ETAPES.length - 1),
    d = b - VOY.vise;
  repos = 0;
  if (!d) {
    if (j !== b && VOY.doigt == null) VOY.vl += (j - b) * 1.1;
    return false;
  }
  // il se retourne du côté du chemin
  if (VOY.n < 0.2) VOY.sens = E.x > 0 ? -1 : 1;
  VOY.vise = b;
  VOY.route = true;
  VOY.elan = elan;
  VOY.voit = VOY.entre = 0;
  const g = etape(),
    f = document.activeElement;
  VOY.clavier = clavier && !!f?.closest?.('.site,.goutte,#etapes');
  if (g.q) {
    vitrine = g;
    amorcer(g.s);
  }
  surv = null;
  if (VOY.mot || $('dire').classList.contains('in')) taire();
  VOY.mot = false;
  bruit(260, 900, 0.1, 1.1, 0.6, 'lowpass');
  sGoutte(300, 0.12);
  marquerEtape();
  if (calme) {
    VOY.p = VOY.l = b;
    VOY.v = VOY.vl = 0;
  }
  return true;
}
/* ce pas-là fait entrer chez les projets, ou en fait sortir */
const passeLeSeuil = (s) => (vue === 'projets' ? s < 0 && !VOY.vise : s > 0);
/* un geste, une étape. Pendant qu'il arrive au premier projet, le geste ne fait que le presser : on ne saute pas ce qu'on n'a pas encore vu */
function unPas(s, elan = 1) {
  repos = 0;
  if (passeLeSeuil(s)) vue === 'projets' ? auRepos() : voirProjets();
  else if (vue !== 'projets') return;
  else if (VOY.entre > 0) VOY.elan = Math.max(VOY.elan, elan, 1.6);
  else aller(VOY.vise + s, elan);
}
/* les gouttes sont cachées : on se replace une étape avant, sans que le tunnel ne saute, et on n'a plus qu'un pas à faire */
function reprendre(j, avant = 1) {
  VOY.vise = j;
  VOY.seuil = 0;
  VOY.p = VOY.l = calme ? j : j - avant;
  VOY.v = VOY.vl = 0;
  VOY.doigt = null;
  VOY.z0 = avz - PAS * VOY.p;
  marquerEtape();
}
/* il se laisse glisser dans l'eau : il ne reste que sa tête, et il part vers le premier projet */
function plongerNage() {
  E.f = 'nage';
  E.hkc = VOY.hk;
  E.agit = 1;
  E.oc = 0.6;
  E.penche = 0;
  VOY.attend = calme ? 0 : 0.55;
  VOY.route = true;
  VOY.sens = VOY.x > 0 ? -1 : 1;
  sPlouf(0.34);
  gouttes(5, [2.2, 0.6, -1.6], 1.2);
  for (let i = 0; i < 4; i++) onde(rr(0.8, 4.6), rr(-3.4, -1), 0.8, 15);
  teinte(2.6, -2.2, 1.4, 5);
  amorcer(etape().s);
}
/* et il se redresse quand on quitte les projets */
function seRelever() {
  if (E.f !== 'nage') return;
  Object.assign(E, { f: 'corps', x: 0, z: -3, hkc: 1.26, agit: 1 });
  VOY.n = 0;
  sPlouf(0.26);
  gouttes(5, [1.6, 0.4, -1.6], 1.2);
  for (let i = 0; i < 4; i++) onde(rr(0.8, 5), rr(-3.4, -1), 0.8, 13);
  teinte(2.6, -2, 1.5, 4);
}

/* ---- la molette, le doigt, les flèches ---- */
/* un cran de molette, ou un geste sur le pavé tactile, fait une étape. Voir molette.js */
function pasRoue(seuil) {
  const elan = clamp(0.9 + 0.35 * ROUE.v, 1, 2); // un cran tranquille : son allure habituelle
  const s = Math.sign(ROUE.s);
  if (VOY.route) VOY.elan = Math.max(VOY.elan, elan); // on relance pendant qu'il nage : il accélère
  if (ROUE.pris || Math.abs(ROUE.s) < seuil || !(VOY.ici || VOY.entre > 0)) return;
  // entrer ou sortir demande un vrai geste : ni la fin d'un autre, ni deux doigts qui hésitent
  if (passeLeSeuil(s) && !ROUE.net && Math.abs(ROUE.s) < 60) return;
  if (vue !== 'projets' && s < 0) return;
  prendre();
  unPas(s, elan);
}
addEventListener(
  'wheel',
  () => {
    if (!ROUE.d) return;
    const ici = enVoyage() || auSeuil();
    if (VOY.geste !== ROUE.n) Object.assign(VOY, { geste: ROUE.n, ici });
    if (ici) pasRoue(20);
  },
  { passive: true },
);
/* un petit cran de souris, sur un Mac, ne fait que quatre pixels : il compte aussi. Deux doigts posés qui bougent à peine, non */
ROUE.fini = () => (enVoyage() || auSeuil()) && pasRoue(3.5 * ROUE.H.length);
let tire = null;
/* a : l'axe du geste, choisi au premier mouvement. Vers le haut ou vers la gauche, on avance. seuil : il part de l'accueil */
addEventListener(
  'pointerdown',
  (e) => {
    VOY.bouge = false;
    const seuil = auSeuil(),
      doigt = e.pointerType !== 'mouse' && document.activeElement !== champQ;
    if (!(seuil || enVoyage()) || e.button || !e.isPrimary) return;
    // un doigt peut partir de la barre du chat ou d'une suggestion : elles prennent le milieu d'un téléphone
    if (!e.target.closest?.('canvas,.site,.goutte' + (doigt ? ',#chat,.sug,#indice' : ''))) return;
    tire = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp, j: seuil ? VOY.p : VOY.vise, seuil, a: '', d: 0, v: 0 };
  },
  true,
);
addEventListener('pointermove', (e) => {
  if (!tire || e.pointerId !== tire.id) return;
  const x = tire.x - e.clientX,
    y = tire.y - e.clientY;
  if (!tire.a) {
    if (Math.hypot(x, y) < 9) return;
    tire.a = Math.abs(x) > Math.abs(y) ? 'x' : 'y';
    tire.vain = !tire.seuil && VOY.entre > 0;
    if (tire.vain) unPas(0);
  }
  VOY.bouge = true;
  if (!(tire.seuil ? auSeuil() : enVoyage())) return lacher(0);
  const d = tire.a === 'x' ? x : y,
    dt = Math.max(1, e.timeStamp - tire.t);
  tire.v = mix(tire.v, (d - tire.d) / dt, 0.5);
  Object.assign(tire, { d, t: e.timeStamp });
  if (tire.vain) return;
  repos = 0;
  const k = clamp(d / (H_ * 0.5), -1, 1);
  // de l'accueil, le tunnel ne s'ouvre que devant ; devant le premier projet, on sent qu'on peut encore reculer
  VOY.doigt = tire.seuil ? tire.j + clamp(k, -0.04, 1) * 0.6 : clamp(tire.j + k, -0.5, ETAPES.length - 0.84);
});
/* s : le pas que fait le geste. Sans pas, ce n'était qu'un appui : le clic qui suit compte */
function lacher(s) {
  const { j, seuil, vain } = tire;
  tire = null;
  VOY.doigt = null;
  if (!s) VOY.bouge = false;
  if (seuil || j + s < 0) return s && unPas(s);
  if (!vain) aller(j + s);
}
for (const t of ['pointerup', 'pointercancel'])
  addEventListener(t, (e) => {
    if (!tire || e.pointerId !== tire.id) return;
    if (!VOY.bouge) return (tire = null);
    const { d, v } = tire,
      vif = e.timeStamp - tire.t < 80 && Math.abs(v) > 0.3 && v * d > 0;
    lacher(Math.abs(d) > H_ * 0.09 || vif ? Math.sign(d) : 0);
  });
addEventListener('keydown', (e) => {
  const seuil = auSeuil();
  if (!(seuil || enVoyage()) || e.ctrlKey || e.metaKey || e.altKey) return;
  if (seuil && (!/^(ArrowDown|PageDown)$/.test(e.key) || VIEUX_CODE.i > 1)) return; // haut, haut, bas : quelqu'un tape un vieux code (voir dialogue.js)
  const a = document.activeElement;
  if (/^(INPUT|TEXTAREA)$/.test(a?.tagName) && (a.value || !/^(Arrow|Page)(Up|Down)$/.test(e.key))) return;
  const s = { ArrowDown: 1, ArrowRight: 1, PageDown: 1, ArrowUp: -1, ArrowLeft: -1, PageUp: -1 }[e.key];
  if (!s && e.key !== 'Home' && e.key !== 'End') return;
  e.preventDefault();
  if (s) (!e.repeat || !passeLeSeuil(s)) && unPas(s); // une touche qu'on garde enfoncée s'arrête au premier projet
  else aller(e.key === 'Home' ? 0 : ETAPES.length - 1);
});

/* ---- les repères, au bord : où l'on en est, et un raccourci vers chaque projet ---- */
const REPERES = $('etapes');
REPERES.style.setProperty('--n', ETAPES.length);
/* avant : le repère devant lequel il se place */
function poserRepere(g, avant = null) {
  const b = document.createElement('button');
  b.type = 'button';
  b.innerHTML = `<span>${ech(g.nom)}</span><i></i>`;
  b.onclick = () => enVoyage() && aller(g.j);
  g.i = b;
  REPERES.insertBefore(b, avant);
}
ETAPES.forEach((g) => poserRepere(g));
function marquerEtape() {
  for (const g of ETAPES)
    g === etape() ? g.i.setAttribute('aria-current', 'true') : g.i.removeAttribute('aria-current');
}
marquerEtape();

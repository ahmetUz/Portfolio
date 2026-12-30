/* ================= L'ATELIER : on lui raconte un projet, et il se met en quatre =================
   Un problème, une idée, un projet : le chat le reconnaît (« probleme », dans cerveau.js et serveur/consignes.mjs) et ouvre l'atelier. Pas de formulaire.
   1. il fond, et il se divise : quatre petits sortent de la flaque, un par étape de la méthode STAR. Chacun a sa couleur, et son outil sort de l'eau à côté de lui
   2. le premier vient devant. C'est lui qui écoute, et qui parle. On répond dans la barre : nos mots partent en goutte vers lui, et il se met au travail aussitôt.
      L'attente de l'IA, c'est ça. Puis il redit le besoin avec les mots du visiteur
   3. l'étape est claire : son outil replonge, il rentre sous l'eau, et sa couleur rejoint la boule, au milieu. Le suivant vient devant poser la question d'après
   4. la boule a les quatre couleurs : c'est le projet du visiteur. Le géant ressort de l'eau, entier, l'attrape et se la jette dessus. « Je peux le transmettre à Ahmet ? »
   5. oui : la carte montre le projet, avec les mots du visiteur, et il laisse son mail. Tout part vers Ahmet : voir api/projet.mjs
   Ses textes sont dans ATELIER, dans src/contenu.js ; ce qu'on voit, dans etabli.js ; ce que dit l'IA, dans serveur/atelier.mjs.
   Rien n'est enregistré : tout s'efface quand on quitte la page */
const ETAPES_ = ATELIER.etapes,
  ATE = {
    on: false,
    fil: 0, // tout ce qu'il programme ici s'arrête quand on part : voir couper(), dans scene.js
    pret: false, // il a fini de se mettre en quatre
    i: 0, // l'étape dont on parle, de 0 à 3 ; 4 : tout est dit
    v: 0, // celui qui est devant : le même, une fois que celui d'avant est rentré sous l'eau
    T: ['', '', '', ''], // ce qu'on a compris, avec les mots du visiteur
    fait: [false, false, false, false], // les étapes claires, et vus : ceux qui sont déjà rentrés sous l'eau
    vus: [false, false, false, false],
    tours: 0, // combien de fois de suite on a parlé de cette étape
    dits: [], // ce que le visiteur vient d'écrire, et qu'on n'a pas encore compris
    moi: 0, // la réponse attendue : un nouveau message l'annule
    cherche: false,
    travaille: -1, // le petit qui se sert de son outil
    question: '', // la dernière qu'il a posée
    H: [], // les derniers échanges, pour l'IA
    L: null, // qui se tient où : voir cadreEtabli()
    rite: false, // il ressort de l'eau, et se jette la boule dessus
    demande: false, // il attend un oui
    teint: false, // il porte les quatre couleurs
    part: false, // le projet est en route
    rate: false, // il n'est pas arrivé : on propose la messagerie du visiteur
    envoye: false,
    dehors: null, // la phrase qui nous a fait sortir d'ici
  };
/* un projet commencé, et pas encore envoyé : voir suites.js */
const enCours = () => !ATE.envoye && ATE.T.some(Boolean);
/* ce qu'on programme d'ici porte le même fil */
const ici_ = (f) => {
  const av = fil;
  fil = ATE.fil;
  f();
  fil = av;
};
const parler_ici = () => L.id === 'atelier' || L.id === 'resume';

/* ---- qui se tient où ----
   Tout se place en points d'écran, puis on cherche où c'est dans le tunnel : ça tombe juste sur n'importe quel écran.
   rang : devant, sous la lampe, puis ceux qui attendent, de plus en plus loin. p : le petit ; o : son outil ; h et s : leurs tailles */
function cadreEtabli() {
  LT.large = 0;
  const p = portrait(),
    bas = H_ < 480,
    // sous le petit de devant, il reste la place du nom de l'étape, puis la barre
    eau = p ? Math.min(H_ * 0.5, H_ * 0.7556 - 188) : bas ? H_ * 0.55 : Math.min(H_ * 0.5, H_ * 0.76 - 190),
    k = p ? clamp(asp / 0.5, 0.86, 1.5) : clamp(asp / 1.68, 0.6, 1.1);
  // sur un grand écran, on regarde d'un peu plus haut : la file se lit dans la profondeur
  Object.assign(CT, { x: 0, y: p ? 2.2 : bas ? 1.3 : 1.9, z: p ? 10.6 : 10, F: 2.4, shx: 0, sh: (2 * eau) / H_ - 1 });
  // celui de devant est au milieu du tunnel. Les autres attendent derrière, à droite, à gauche, de plus en plus loin, comme les projets
  const jour_ = p ? 0.5 : bas ? 0.83 : 0.5;
  if (!p) CT.shx = -pxp(W_ * jour_, 0)[0];
  const rang = (p
    ? [[0.265, -0.2, 0.66, 0.96], [0.79, -6, 0.46, 0.7], [0.52, -10.5, 0.46, 0.7], [0.85, -15, 0.46, 0.7]]
    : bas
      ? [[0.468, 0.5, 0.82, 1.16], [0.715, -5, 0.48, 0.75], [0.812, -8.5, 0.48, 0.75], [0.893, -12, 0.48, 0.75]]
      : // ici, les places sont en mètres dans le tunnel, pas sur l'écran : à moins de 3,6 du milieu, personne ne touche les parois.
        // droite, gauche, droite, de plus en plus loin. Tous de la même taille : c'est la distance qui les rapetisse
        [[-0.9, 0.5, 0.82, 1.16], [3.4, -2, 0.76, 1.08], [-3.4, -4.5, 0.76, 1.08], [3.4, -7.5, 0.76, 1.08]]
  ).map(([x, z, h, s]) => {
    const a = p || bas ? mond(pxp(x * W_, 0)[0], 0, z, CT)[0] : x;
    return { p: [a, 0, z], o: [a + (0.92 * h + 0.79 * s + 0.12) * k, 0, z + 0.1], h: h * k, s: s * k };
  });
  // la boule flotte dans la lumière du fond, au-dessus de l'eau
  const boule = mond(...pxp(W_ * (p || bas ? jour_ : 0.55), eau - H_ * (p ? 0.062 : bas ? 0.125 : 0.2)), -1, CT);
  ATE.L = { rang, boule, k, lampe: [rang[0].p[0] + (p || bas ? 0.8 : 0.1) * k, rang[0].p[2] - 0.9] };
}

/* ---- il se met en quatre ----
   mots : ce que le visiteur a déjà raconté */
const TAILLES_ = [0, 0.27, 0.36, 0.44, 0.52]; // la boule grossit à chaque étape
// « j'ai un projet », « reprendre mon projet » : ça ouvre l'atelier, ça ne dit encore rien
const VIDE_ = /^((bonjour|bonsoir|salut|hello)\W+)?(((j ai|on a|j aurais|nous avons) )?(un |une |des |d autres |besoin d )?((petite?s?|grosse?s?|gros|autres?|nouve\w+) )*(problemes?|projets?|idees?|besoins?|soucis?|aide)|(\w+ )*(raconter|reprendre|transmettre|envoyer|continuer|parler de) (mon|ma|notre) (projet|probleme|idee))\W*$/,
  AUTRE_ = /\b(autres?|nouve\w+)\b/;
/* un projet dont on ne sait encore rien */
const vierge = () => ({ i: 0, v: 0, T: ['', '', '', ''], fait: [false, false, false, false], vus: [false, false, false, false], tours: 0, H: [], question: '', envoye: false });
function commencer(mots = '') {
  mots = mots.trim();
  if (scene !== 'atelier') return;
  if (mots === ATE.dehors) mots = ''; // il vient de sortir de l'atelier avec cette phrase : elle n'y revient pas
  if (L.id === 'atelier') return mots && parler(mots);
  if (ATE.envoye || (VIDE_.test(plat(mots)) && AUTRE_.test(plat(mots)))) Object.assign(ATE, vierge()); // un autre projet
  if (enCours() && ATE.i > 3) return ouvrirEnvoi(); // tout est dit, il ne reste qu'à l'envoyer
  entendu();
  couper();
  oublier();
  finConte();
  preparerOutils();
  repos = 0;
  feuillette = false;
  // au bout du tunnel, ou après le dernier projet, il y a la goutte noire : c'est « Votre problème »
  const noir = !calme && (noire.m === 'lancee' || (noire.m === 'libre' && !noire.cache && vue === 'projets' && etape() === noire));
  if (noir) noire.m = 'dedans';
  if (L.id) laisser();
  taire();
  vue = 'parle';
  VOY.n = 0;
  for (const g of GT) if (g.m === 'lancee' || g.m === 'vol') Object.assign(g, { m: 'part', V: [0, 2, 0] });
  const reprend = ATE.T.some(Boolean),
    vide = !mots || VIDE_.test(plat(mots)),
    dit = [...ATE.dits, ...(vide ? [] : [mots])].join('\n');
  Object.assign(ATE, { on: true, pret: false, v: ATE.i, vus: [...ATE.fait], tours: 0, dits: [], travaille: -1, cherche: false, note: '', neufs: null, vous: '', fil: ++fils });
  LUES.add('probleme');
  L.id = L.genre = 'atelier';
  L.R = { id: 'atelier', genre: 'atelier', g: gde('question') };
  ENC = ETAPES_[ATE.i];
  marque();
  compo(true);
  cadreEtabli();
  barre('bas');
  proposer([]);
  dire((/\b(projet|idee|appli|site|creer|lancer)/.test(plat(mots)) || reprend ? 'Un projet' : 'Un problème') + NB + '? ' + ATELIER.quatre);
  if (dit) parler(dit); // l'IA commence à lire pendant qu'il se divise
  ici_(() => {
    if (!noir) return diviser();
    Object.assign(noire, { r: noire.rh * 0.9, cache: false });
    E.oc = 1.5;
    cibleR = () => noire.P;
    vol(noire, 0.72, () => {
      cibleR = null;
      noire.m = 'absent';
      E.agit = 1;
      sGoutte(300, 0.2);
      diviser();
    });
  });
  if (!matchMedia('(pointer:coarse)').matches) champQ.focus({ preventScroll: true });
}
function diviser() {
  const deja = E.f === 'flaque', // l'IA vient de reconnaître un projet : il avait déjà fondu
    d = calme || deja ? 0 : 0.32,
    F = file_(),
    e = ETAPES_[ATE.i];
  Object.assign(ETAB.B, { L: [0, 1, 2, 3].filter((i) => ATE.vus[i]), tenue: false });
  E.oc = 1.7;
  E.wc = 1.14;
  if (!deja) {
    E.saut.w -= 6;
    sVoix([2, 4, 5], 0.06);
  }
  apres(d, () => {
    if (E.f !== 'nage') E.x = 0;
    fondre();
    E.agit = 1;
  });
  // les petits sortent de la flaque l'un après l'autre, et il n'en reste rien : il s'enfonce sous l'eau
  const x0 = () => (E.f === 'flaque' ? EL[0][0].v : 0);
  F.forEach((i, r) =>
    apres(d + (calme ? 0 : 0.2 + 0.13 * r), () => {
      const Q = ETAB.P[i],
        S = ETAB.O[i],
        c = ETAPES_[i],
        a = [x0() + 0.75 * (r - (F.length - 1) / 2), -1.2, E.z + 0.7];
      Object.assign(Q, { la: true, neuf: true, but: a, hb: 0.1, enc: c.enc, enb: c.enb, quan: 1, joieC: 0, bravo: false, w: 0, oc: 1.6, wc: 1.15, A: null });
      vivrePetit(Q, 1e-3);
      Q.saut.w += 9;
      Object.assign(S.g, { enc: c.enc, enb: c.enb, acc: c.enb.map((v, j) => mix(v, c.enc[j], 0.35)) });
      Object.assign(S, { la: false, neuf: true, A: null, hb: 0, mn: i === 2 ? 0.1 : 0 });
      sPlouf(0.13);
      sNote(r * 2, 0.06);
      gouttes(2, [a[0], 0.3, a[2]], 0.8);
      onde(a[0], a[2], 0.6, 14);
      apres(calme ? 0 : 0.66, () => {
        Object.assign(Q, { oc: 0.45, wc: 1 });
        // et chacun sort son outil de l'eau
        const o = ATE.L.rang[file_().indexOf(i)]?.o;
        if (!o) return;
        Object.assign(S, { la: true, but: [o[0], -2.6 * S.sb, o[2]] });
        vivreOutil(S, 1e-3);
        S.but = [...o];
        eclabousser(o, 1);
        sPlouf(0.12);
      });
    }),
  );
  apres(d + (calme ? 0 : 0.42), () => {
    const y = E.oy;
    anim(calme ? 0.01 : 0.6, (u) => (E.oy = mix(y, SOUS, u * u)));
  });
  // on reprend : la boule ressort avec ce qu'on avait déjà trouvé
  if (ETAB.B.L.length)
    apres(d + (calme ? 0 : 0.9), () => {
      const S = ETAB.B,
        [x, , z] = ATE.L.boule;
      Object.assign(S, { la: true, nc: S.L.length, n: S.L.length, hr: 1, rb: TAILLES_[S.L.length] * ATE.L.k });
      S.X.forEach((o, j) => Object.assign(o, { v: [x, -0.8, z][j], w: 0 }));
      eclabousser([x, 0, z], 1);
    });
  apres(d + (calme ? 0 : 1.7), () => {
    ATE.pret = true;
    if (ATE.cherche) return void (ATE.travaille = ATE.i); // on lui a déjà raconté quelque chose : le premier s'y met
    const suite = ATE.T.some(Boolean) || ATE.fait.some(Boolean);
    poser_(suite ? `On en était ${e.ou}.` : '', ATE.question && suite ? ATE.question : e.demande, e.idees);
  });
}
const SOUS = -4.2; // là où est le géant tant que ses petits travaillent
const eclabousser = (p, f) => {
  onde(p[0], p[2], 0.7, 16 * f);
  onde(p[0] + rr(-0.4, 0.4), p[2] + rr(-0.3, 0.3), 0.5, 10 * f);
};
/* l'étape en cours, puis les suivantes, tant que leur outil n'a pas replongé */
const file_ = () => {
  const R = [0, 1, 2, 3].filter((i) => !ATE.vus[i]);
  return R.includes(ATE.v) ? [ATE.v, ...R.filter((i) => i !== ATE.v)] : R;
};

/* ---- ce qu'on lit ----
   vous : ce que le visiteur vient d'écrire, en petit ; redit : le géant le reprend ; question : ce qu'il demande ensuite */
function poser_(redit, question, idees = [], retard = 0) {
  ATE.question = question || ATE.question;
  ecrireAtelier({ vous: ATE.vous, redit, question, retard });
  apres(retard, () => proposer(idees.slice(0, 3).map((t) => ({ t, ia: true }))));
}
/* retard : la question se laisse attendre, le temps que celui qui la pose arrive */
function ecrireAtelier({ vous, redit, question, act, retard = 0 }) {
  const e = $('dire');
  dire('', act, false, '', true);
  e.classList.add('atelier');
  e.classList.toggle('long', (redit || '').length + (question || '').length > 170);
  let n = 0;
  const p = (cl, t) => {
    const p = document.createElement('p');
    p.className = cl;
    t.split(' ').forEach((m, i, M) => {
      const s = document.createElement('span');
      s.textContent = m;
      s.style.animationDelay = (calme ? 0 : n++ * 0.034).toFixed(3) + 's';
      p.append(s, i < M.length - 1 ? ' ' : '');
    });
    return p;
  };
  const P_ = [];
  if (vous) {
    const v = document.createElement('p');
    v.className = 'vous';
    v.setAttribute('aria-hidden', 'true'); // il vient de l'écrire
    v.textContent = `«${NB}${vous}${NB}»`;
    P_.push(v);
  }
  if (redit) P_.push(p('redit', redit));
  if (redit && !calme) n = Math.max(n, retard / 0.034);
  if (question) P_.push(p('question', question));
  e.querySelector('p').replaceWith(...P_);
  const m = Math.min(7, Math.ceil(((redit || '') + ' ' + (question || '')).split(' ').length / 3)),
    Q = ETAB.P[ATE.v];
  if (redit || question) sVoix([...Array(m)].map((_, i) => [0, 2, 1, 3, 2, 4, 1][(i + m) % 7]), 0.05);
  if (Q && !calme) Q.notes = m; // sa couronne frémit pendant qu'il parle
}

/* ---- on lui parle ----
   Tout part tout de suite : ses mots s'écrivent, la goutte s'envole, le petit travaille. La réponse arrive pendant ce temps */
function parler(q, de) {
  repos = 0;
  if (L.id === 'resume') return corriger_(q);
  ATE.dits.push(q);
  ATE.vous = ATE.dits.join(' ');
  const moi = ++ATE.moi,
    dits = [...ATE.dits],
    debut = T,
    ia = IA_ ? demanderAtelier(dits.join('\n')) : null;
  ATE.cherche = true;
  proposer([]);
  if (ATE.pret) {
    ecrireAtelier({ vous: ATE.vous, redit: ETAPES_[ATE.i].attend });
    ici_(() => porter(de));
  }
  (async () => {
    const x = await ia;
    while (ATE.on && moi === ATE.moi && (!ATE.pret || T - debut < (calme ? 0 : 1.5))) await souffler(40);
    if (moi !== ATE.moi || !ATE.on || scene !== 'atelier') return;
    Object.assign(ATE, { cherche: false, travaille: -1, dits: [] });
    ici_(() => recevoir(x || sansIA(dits), dits));
  })();
}
/* nos mots partent de la barre en goutte, et le petit de devant l'avale. Il n'attend pas qu'elle arrive pour s'y mettre
   de : l'endroit de l'écran d'où elle part, si ce n'est pas la barre */
function porter(de) {
  const i = ATE.i,
    Q = ETAB.P[i],
    e = ETAPES_[i],
    q = VB.q,
    a = mond(...pxp(...(de || [q.x, q.y])), 3),
    g = { P: a, V: [0, 0, 0], r: 0.02, enc: e.enc, enb: e.enb, ph: 2, e: [0, 0.3], m: 'passe' };
  apres(0.1, () => ATE.cherche && (ATE.travaille = i));
  if (!Q.la) return;
  if (!de) {
    q.r = 2;
    projeter(q.x, q.y - 12, 3);
    VB.g[0].y.w += 330;
    VB.g[0].w.w -= 420;
    VB.g[0].r = 5;
  }
  sGoutte(520, 0.16);
  ETAB.G.push(g);
  anim(
    calme ? 0.02 : 0.62,
    (u) => {
      const t = teteDe(Q),
        b = [t[0], t[1] + 1.15 * Q.h.v, t[2]],
        v = ezi(u);
      g.P = [0, 1, 2].map((j) => mix(a[j], b[j], v) + (j === 1 ? Math.sin(u * PI) * 0.7 : 0));
      g.r = 0.3 * Q.h.v * ss(0, 0.2, u) * (1 - 0.5 * ss(0.85, 1, u));
    },
    () => {
      ETAB.G = ETAB.G.filter((x) => x !== g);
      Q.saut.w -= 3.4;
      Q.vouv += 7;
      sGoutte(420, 0.16);
      [0, 2].forEach((k, j) => sNote(i * 2 + k, 0.045, 0.05 + j * 0.1));
    },
  );
}

/* ---- ce qu'on a compris ----
   x : { ecrit: [[étape, texte]], corrige, redit, question, demande, idees, ailleurs }. Il vient de l'IA, ou de sansIA() */
function recevoir(x, dits) {
  const q = dits.join(' ');
  if (x.ailleurs) {
    ATE.dehors = q;
    quitterAtelier(() => {});
    return demander(q, 'ia');
  }
  for (const [i, t] of x.ecrit) ATE.T[i] = t;
  if (x.ecrit.some(([i]) => ATE.vus[i])) ETAB.B.hr = 1; // un détail de plus sur une étape finie : la boule frémit
  const avant = ATE.i,
    // on ne revient pas à une étape finie, et rien ne reste vide à la fin
    va = x.demande < 4 && ATE.fait[x.demande] ? ([0, 1, 2, 3].find((i) => !ATE.fait[i] && !ATE.T[i]) ?? 4) : x.demande;
  if (va > 3) ATE.T = ATE.T.map((t) => t || ATELIER.plus_tard);
  const finis = [0, 1, 2, 3].filter((i) => !ATE.fait[i] && ATE.T[i] && i !== va);
  ATE.tours = va === avant ? ATE.tours + 1 : 0;
  ATE.i = va;
  ATE.H.push({ q: q.slice(0, 240), r: [x.redit, x.question].filter(Boolean).join(' ').slice(0, 340) });
  if (ATE.H.length > 4) ATE.H.shift();
  finis.forEach((i, k) => {
    ATE.fait[i] = true;
    apres(k * 0.55, () => reussir(i));
  });
  if (va > 3) {
    ATE.question = '';
    ecrireAtelier({ vous: ATE.vous, redit: x.redit }); // la boule reçoit ses dernières couleurs, puis le géant ressort : voir nourrir()
  } else poser_(x.redit, x.question, x.idees, finis.length && !calme ? 0.7 + (finis.length - 1) * 0.55 : 0);
}
/* l'étape est claire. Il fête ça, son outil replonge, il rentre sous l'eau, et le suivant vient devant */
function reussir(i) {
  const Q = ETAB.P[i],
    S = ETAB.O[i],
    d = calme ? 0 : 1;
  Object.assign(Q, { joieC: 1, bravo: true });
  Q.saut.w += 6.5;
  Q.vouv += 6;
  sNote(i * 2, 0.07);
  sNote(i * 2 + 2, 0.06, 0.1);
  apres(0.48 * d, () => {
    S.la = false;
    S.but = [S.X[0].v, -2.7 * S.s, S.X[2].v];
    eclabousser(S.but, -1.2);
    sPlouf(0.2);
  });
  apres(0.68 * d, () => {
    Q.saut.w += 5; // il prend son élan
    Q.bravo = false;
  });
  apres(0.84 * d, () => {
    Object.assign(Q, { la: false, but: [Q.X[0].v, -3.9 * Q.h.v, Q.X[2].v] });
    ATE.vus[i] = true;
    ATE.v = Math.min(ATE.i, 3);
    if (ATE.i < 4) ENC = ETAPES_[ATE.i]; // la goutte de la barre prend la couleur du suivant
  });
  apres(0.98 * d, () => {
    eclabousser([Q.X[0].v, 0, Q.X[2].v], -1.5);
    gouttes_(Q, 5);
    sPlouf(0.22);
    nourrir(i);
  });
}
/* des gouttes à sa couleur, là où il vient de plonger */
function gouttes_(Q, n) {
  if (calme) return;
  for (let k = 0; k < n; k++) {
    const a = rr(0, 6.28);
    AV.push({ P: [Q.X[0].v + Math.cos(a) * 0.3, 0.15, Q.X[2].v + 0.2 + Math.sin(a) * 0.2], V: [Math.cos(a) * rr(0.6, 1.6), rr(2, 3.8), Math.sin(a) * 0.8 + 0.4], r: rr(0.045, 0.1), enc: Q.enc, enb: Q.enb, ph: rnd() * 9, e: [0, 0], m: 'pluie' });
  }
}
/* sa couleur sort de l'eau là où il a plongé, et rejoint la boule. La quatrième arrivée, c'est fini */
function nourrir(i) {
  const S = ETAB.B,
    { enc, enb } = ETAPES_[i],
    a = ETAB.P[i].X.map((o) => o.v),
    g = { P: [a[0], 0, a[2]], V: [0, 0, 0], r: 0.02, enc, enb, ph: i, e: [0, 0.3], m: 'passe' };
  ETAB.G.push(g);
  anim(
    calme ? 0.02 : 0.66,
    (u) => {
      const b = S.la ? S.X.map((o) => o.v) : ATE.L.boule,
        v = ezi(u);
      g.P = [a[0], 0, a[2]].map((c, j) => mix(c, b[j], v) + (j === 1 ? Math.sin(u * PI) * 1.1 : 0));
      g.r = 0.2 * ATE.L.k * ss(0, 0.14, u);
    },
    () => {
      ETAB.G = ETAB.G.filter((x) => x !== g);
      if (!S.la) {
        // la première goutte devient la boule
        S.X.forEach((o, j) => Object.assign(o, { v: g.P[j], w: 0 }));
        Object.assign(S.r, { v: g.r, w: 0 });
        Object.assign(S, { la: true, n: 0.98, L: [] });
      }
      S.L.push(i);
      S.nc = S.L.length;
      S.rb = TAILLES_[S.nc] * ATE.L.k;
      S.hr = 1;
      S.r.w += 1.6;
      S.X[0].w -= 1.5;
      sGoutte(420, 0.16);
      [0, 2, 4].slice(0, S.nc).forEach((n, j) => sNote(S.nc + n, 0.055, j * 0.09));
      if (!calme)
        for (let k = 0; k < 4; k++) AV.push({ P: S.X.map((o) => o.v), V: [rr(-1.8, 1.8), rr(1, 3), rr(0, 1)], r: rr(0.03, 0.07), enc, enb, ph: rnd() * 9, e: [0, 0], m: 'pluie' });
      if (S.nc > 3) apres(calme ? 0 : 0.75, finale);
    },
  );
}

/* ---- la fin ----
   Les quatre sont sous l'eau, et la boule a leurs couleurs : c'est le projet du visiteur. Le géant ressort, entier, l'attrape, et se la jette dessus.
   C'est un geste, comme quand il danse : on peut l'interrompre à n'importe quel instant (voir faire(), dans scene.js) */
function finale() {
  if (!ATE.on || L.id !== 'atelier') return;
  RET.recule = true; // pour « Retour », on a quitté l'atelier : voir retour.js
  fermerAtelier(true);
  laisser();
  R_.mots = enBref(); // s'il prend rendez-vous, son projet part avec
  Object.assign(E, { f: 'corps', x: 0, z: -3, oy: calme ? 0 : FOND_, hkc: 1.26, oc: 0.6, cc: 1, wc: 1, agit: 1, qv: 9, qc: 0 });
  cadreAtelier();
  proposer([]);
  ATE.rite = true;
  barre('bas');
  compo(false);
  faire(attraper);
}
const FOND_ = -7.4; // de là, rien de lui ne dépasse de l'eau
function attraper() {
  const S = ETAB.B,
    p = portrait(),
    M = { i: 0, p: [0, 0, 0], m: 0, r: 0.26 }, // sa main
    paume = () => [S.X[0].v + 0.12, S.X[1].v - S.r.v - 0.1, S.X[2].v - 0.08],
    // la boule et la main vont ensemble jusqu'en b
    mener = (d, b, f = ezi, e) => {
      const a = S.X.map((o) => o.v);
      anim(
        d,
        (u) => {
          S.X.forEach((o, j) => (o.v = mix(a[j], b[j], f(u))));
          M.p = paume();
        },
        e,
      );
    };
  GESTE.fin = () => {
    // on lui a demandé autre chose : la boule retombe à l'eau
    Object.assign(ATE, { rite: false });
    if (S.la) eclabousser([S.X[0].v, 0, S.X[2].v], -1);
    Object.assign(S, { la: false, tenue: false, but: [S.X[0].v, -1, S.X[2].v] });
  };
  if (calme) {
    eclater();
    return demanderOui();
  }
  // là où il la prend, sous la lampe, puis là où il nous la montre
  const A_ = p ? [-0.96, 2.4, 0.1] : [-1.75, 2.5, -0.1],
    B_ = p ? [-0.98, 2.95, 0.3] : [-1.7, 3.3, 0];
  S.but = A_;
  cibleR = () => S.X.map((o) => o.v);
  // il sort de l'eau
  let v1 = false;
  anim(
    1.3,
    (u) => {
      E.oy = mix(FOND_, 0, ezb(u));
      E.agit = Math.max(E.agit, 0.8 * (1 - u));
      if (u < 0.7 && rnd() < 0.55) {
        const a = rnd() * 6.28;
        onde(3.2 + Math.cos(a) * 2.2, -3 + Math.sin(a) * 1.7, 0.5, (1 - u) * 13);
      }
      if (u > 0.12 && !v1) {
        v1 = true;
        sPlouf(0.42);
        gouttes(6, [0.3, 0.3, -1.8], 1.4);
        teinte(3, -2, 1.8, 4);
        teinte(0.5, -2, 1, 4);
      }
    },
    null,
    0.1,
  );
  // sa main passe dessous
  apres(0.75, () => {
    const a = mainLa();
    E.bras = [M];
    anim(
      0.55,
      (u) => {
        const q = paume(),
          e = ezi(u);
        M.p = [mix(a[0], q[0], e), mix(a[1], q[1], e) - Math.sin(u * PI) * 0.12, mix(a[2], q[2], e)];
        M.m = e;
      },
      () => {
        S.tenue = true;
        S.hr = 0.7;
        sNote(4, 0.06);
        ressentir('curieux');
        const [x, y, z] = S.X.map((o) => o.v);
        mener(0.16, [x, y - 0.16, z], (u) => Math.sin((u * PI) / 2)); // elle pèse un peu
        apres(0.16, () => mener(0.6, B_)); // il la lève, et la regarde
      },
    );
  });
  // il prend son élan, et la jette en l'air
  apres(2.3, () => {
    E.saut.w -= 3;
    E.oc = 2.1;
    mener(0.24, [B_[0] - 0.05, B_[1] - 0.62, B_[2] + 0.1], ezi, () => {
      sVoix([2, 5], 0.07);
      mener(0.17, [B_[0] + 0.3, B_[1] + 1.15, B_[2] - 0.35], (u) => u * u, () => {
        const a = S.X.map((o) => o.v);
        S.hr = 0.8;
        bruit(500, 1500, 0.05, 0.3, 1);
        baisser(M);
        anim(
          0.78,
          (u) => {
            const b = versMonde([0.02, 1.0, 0.12]);
            S.X.forEach((o, j) => {
              const n = mix(a[j], b[j], j === 1 ? u : ss(0, 1, u)) + (j === 1 ? 4 * (p ? 2 : 1.75) * u * (1 - u) : 0);
              o.w = (n - o.v) * 40;
              o.v = n;
            });
          },
          () => {
            eclater();
            apres(0.95, demanderOui);
          },
        );
      });
    });
  });
}
/* elle éclate sur sa tête : ses quatre couleurs giclent, et coulent sur lui */
function eclater() {
  const S = ETAB.B,
    [x, y, z] = S.X.map((o) => o.v);
  Object.assign(S, { la: false, tenue: false, nc: 0, L: [] });
  Object.assign(S.r, { v: 0, w: 0 });
  ATE.teint = true;
  cibleR = null;
  boire({ ...quatreCouleurs(), n: 1 });
  E.qv = 1.7;
  E.oc = 0.6;
  E.nb = 0;
  if (calme) return;
  E.saut.w -= 5.5;
  sPlouf(0.34);
  [0, 2, 4, 7].forEach((n, i) => sNote(n, 0.07, i * 0.08));
  for (let i = 0; i < 4; i++) onde(rr(-1.5, 1.5), rr(-2.6, -0.8), 0.7, 13);
  for (let i = 0; i < 30; i++) {
    const e = ETAPES_[i % 4],
      a = rr(0, 6.28),
      v = rr(1.4, 4.6);
    AV.push({ P: [x + Math.cos(a) * 0.4, y + rr(-0.1, 0.3), z + Math.sin(a) * 0.4 + 0.3], V: [Math.cos(a) * v, rr(1.6, 5.6), Math.sin(a) * v * 0.5 + 0.9], r: rr(0.06, 0.16), enc: e.enc, enb: e.enb, ph: rnd() * 9, e: [0, 0], m: 'pluie' });
  }
  apres(0.4, () => ressentir('content'));
}

/* ---- « Je peux le transmettre à Ahmet ? » ---- */
function demanderOui(t) {
  ATE.rite = false;
  if (L.id || L.occ || scene !== 'atelier') return;
  ATE.demande = true;
  dire(typeof t === 'string' ? t : ATELIER.tout, H_ < 480 ? [[ATELIER.reponses[0], 'envoi']] : []);
  proposer(ATELIER.reponses.map((t) => ({ t })));
  inviter();
}
const OUI_ = /^(oui|ouais|ouaip|yes|yep|ok|okay|d accord|dac|dacc?ord|vas y|allez|allez y|go|bien sur|volontiers|avec plaisir|carrement|absolument|exactement|parfait|c est (bon|ca|parfait|juste)|(je )?(veux|voudrais) bien|transmet\w*|envoi\w*|envoy\w*|bien entendu|evidemment|certainement|pourquoi pas|si)\b/,
  NON_ = /^(non|nan|nope|no|pas (maintenant|encore|tout de suite|la peine|besoin)|plus tard|attend\w*|une (minute|seconde)|surtout pas|laisse\w*)( (merci|stp|svp|s il (te|vous) plait|pas maintenant|plus tard|pas encore|laisse\w*|tomber))*$/,
  RELIRE_ = /\b(relis|relire|relisons|revoir|voir|montre\w*|verifi\w*|lire|regarder)\b/;
/* ce qu'on lui répond : oui, non, ou un mot à changer. Rend faux si on lui parle d'autre chose */
function repondreAuGeant(q, sur, de) {
  if (!ATE.demande || L.id || L.occ) return false;
  const t = plat(q).replace(/[^a-z0-9]+/g, ' ').trim(),
    court = t.split(' ').length < 7 && !/\b(mais|sauf|plutot|sans|avec)\b/.test(t.replace('avec plaisir', ''));
  if (OUI_.test(t) && court) ouvrirEnvoi(de, true);
  else if (RELIRE_.test(t) && court) ouvrirEnvoi(de);
  else if (NON_.test(t)) {
    entendu();
    dire(ATELIER.non);
  } else if (sur === true || evident(comprendre(q), q)) return false; // « ses projets », « danse »
  else changer(q, de);
  return true;
}
/* il a encore quelque chose à dire : le géant avale ses mots, les garde tels quels, et redemande */
async function changer(q, de) {
  const moi = ++ATE.moi,
    g = gde('question'),
    x = corrections(q);
  ATE.demande = false;
  proposer([]);
  Object.assign(g, { ...quatreCouleurs(), css: ETAPES_[0].css, noir: 0, fo: 0, n: 2, plis: 0.38, q: null });
  occuper();
  lancer({ g }, de);
  E.oc = 1.5;
  cibleR = () => g.P;
  await new Promise((r) => (g.m === 'lancee' ? vol(g, calme ? 0.05 : 0.7, r) : r()));
  if (moi !== ATE.moi || L.id) return;
  cibleR = null;
  g.m = 'absent';
  E.oc = 0.6;
  boire(g);
  L.occ = false;
  const y = await x;
  if (moi !== ATE.moi || L.id || scene !== 'atelier') return;
  if (!y) return demander(q, 'ia'); // ça ne parlait pas du projet
  for (const [i, t] of y) ATE.T[i] = t;
  R_.mots = enBref();
  demanderOui(ATELIER.garde + ' ' + ATELIER.redemande);
}
/* ce que cette phrase change dans le projet : [[étape, ses mots]], ou null si elle parle d'autre chose */
async function corrections(q) {
  const x = IA_ ? await demanderAtelier(q, true) : null;
  if (x) return !x.ailleurs && x.ecrit.length ? x.ecrit : null;
  const t = plat(q),
    M = (s) => new Set(plat(s).split(/[^a-z0-9]+/).filter((m) => m.length > 3)),
    mots = M(q),
    communs = (s) => [...M(s)].filter((m) => mots.has(m)).length,
    nom = ETAPES_.findIndex((e) => t.includes(plat(e.nom)));
  // sans l'IA : l'étape qu'il nomme, sinon celle qui a le plus de mots en commun avec sa phrase, sinon la dernière
  let i = nom;
  if (i < 0) {
    if (/\?\s*$/.test(q)) return null;
    const N = ATE.T.map(communs),
      n = Math.max(...N);
    i = n ? N.indexOf(n) : 3;
  }
  const s = sesMots(nom < 0 ? q : q.replace(new RegExp('^\\W*(la |l.|le |les )?' + ETAPES_[i].nom + '\\w*[\\s,:]*(c.est)?\\s*', 'i'), ''));
  return s ? [[i, s]] : null;
}

/* ---- sans l'IA ----
   Pas de serveur, pas de clé, ou une panne : l'échange continue. Il ne reformule pas, il garde les mots tels quels */
const CORRIGE_ = /^(ah |euh |mais |enfin )*(non|nan|nope|pas (exactement|tout a fait|vraiment|du tout|ca)|c est pas|ce n est pas|plutot|en fait|je voulais dire|je veux dire|correction|j ai mal)\b/,
  SAIS_PAS_ = /\b(sais pas|aucune idee|pas encore|je ne sais|j sais pas|on verra|jsp)\b/;
/* « non, c'est plutôt deux heures » : on enlève le « non », le reste lui appartient */
const sesMots = (t) => {
  const s = t
    .replace(/\s+/g, ' ')
    .replace(/^\s*((ah|euh|mais|enfin|non|nan)[\s,.!;:]+)+/i, '')
    .replace(/^(c['’]est pas (ça|ca)|ce n['’]est pas (ça|ca)|pas (exactement|tout à fait|vraiment|du tout))[\s,.!;:]+/i, '')
    .trim();
  return s ? majuscule(s) + (/[.!?…]$/.test(s) ? '' : '.') : '';
};
function sansIA(dits) {
  const q = dits.join('. ').replace(/([.!?…])\. /g, '$1 '),
    t = plat(q),
    i = ATE.i,
    suivante = (de) => [0, 1, 2, 3].find((j) => j >= de && !ATE.fait[j] && !ATE.T[j]) ?? 4,
    poser = (j) => (j > 3 ? { demande: 4, question: '', idees: [] } : { demande: j, question: ETAPES_[j].demande, idees: ETAPES_[j].idees }),
    dernier = i - 1;
  // il corrige ce qu'on vient d'écrire : on prend ses mots à la place
  if (CORRIGE_.test(t) && dernier >= 0 && ATE.T[dernier] && t.split(' ').length > 1)
    return { ecrit: [[dernier, sesMots(q)]], corrige: true, redit: ATELIER.garde, ...poser(i) };
  if (/\?\s*$/.test(q)) {
    const r = comprendre(q),
      rep = r.id === 'inconnu' || r.id === 'probleme' ? null : REP[r.id]?.(r.arg, q);
    return { ecrit: [], redit: rep?.d || 'Ça, je le demanderai à Ahmet.', demande: i, question: ETAPES_[i].demande, idees: ETAPES_[i].idees };
  }
  if (SAIS_PAS_.test(t) && t.split(' ').length < 9)
    return { ecrit: [[i, ATELIER.plus_tard]], redit: ATELIER.sais_pas, ...poser(suivante(i + 1)) };
  // trop court pour une situation : on demande une fois d'en dire plus
  if (i === 0 && !ATE.tours && t.split(' ').length < 4) return { ecrit: [], redit: '', demande: 0, question: ETAPES_[0].encore, idees: ETAPES_[0].idees };
  const texte = sesMots(q);
  return { ecrit: [[i, texte]], redit: ATELIER.note[(i + ATE.H.length) % ATELIER.note.length], ...poser([0, 1, 2, 3].find((j) => j !== i && !ATE.fait[j] && !ATE.T[j]) ?? 4) };
}

/* ---- avec l'IA : voir serveur/atelier.mjs. Rend null si elle n'est pas là */
async function demanderAtelier(q, relire_ = false) {
  const c = new AbortController(),
    t = setTimeout(() => c.abort(), 9000);
  ATE.appel?.abort(); // il a ajouté quelque chose : on relit tout
  ATE.appel = c;
  try {
    const r = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ q: q.slice(0, 600), avant: ATE.H, projet: { etape: ATE.i, textes: ATE.T, tours: ATE.tours, question: ATE.question, relire: relire_ } }),
      signal: c.signal,
    });
    if ([404, 405, 501, 503].includes(r.status)) IA_ = false;
    if (!r.ok) return null;
    const j = await r.json();
    if (!Array.isArray(j.ecrit)) return null; // un serveur d'avant l'atelier
    return {
      ecrit: j.ecrit.filter(([i, t]) => i >= 0 && i < 4 && t).map(([i, t]) => [i, String(t)]),
      corrige: !!j.corrige,
      ailleurs: !!j.ailleurs,
      redit: (j.corrige ? ATELIER.garde + ' ' : '') + String(j.redit || ''),
      question: String(j.question || ''),
      demande: Number.isInteger(j.demande) ? clamp(j.demande, 0, 4) : ATE.i,
      idees: (Array.isArray(j.idees) ? j.idees : []).map(String),
    };
  } catch {
    return null;
  } finally {
    clearTimeout(t);
  }
}

/* ---- on s'en va ----
   Ce qu'on a compris reste là : on reprend où on en était */
function quitterAtelier(suite) {
  const dit = enCours() || ATE.dits.length;
  fermerAtelier();
  laisser();
  Object.assign(E, { f: 'corps', x: 0, z: -3, hkc: 1.26, wc: 1, oc: 0.6, agit: 1 });
  cadreAtelier();
  barre('centre');
  compo(false);
  rincer(1.2);
  sPlouf(0.2);
  gouttes(3, [1, 1, E.z], 1);
  proposer(suitesDe('probleme'));
  if (typeof suite === 'function') return suite();
  if (dit) apres(0.5, () => !L.id && !L.occ && dire(ATELIER.pause));
  else devise();
}
/* « on recommence » : tous replongent, et il se divise à nouveau */
function recommencer() {
  Object.assign(ATE, vierge());
  fermerAtelier();
  L.id = L.genre = '';
  taire();
  proposer([]);
  apres(calme ? 0 : 0.7, () => !L.id && !L.occ && commencer());
}
/* les petits et leurs outils replongent, et plus rien de ce qui était prévu n'arrive. garde : la boule, elle, reste là */
function fermerAtelier(garde = false) {
  ATE.on = ATE.pret = ATE.cherche = false;
  E.oy = 0; // il ressort de l'eau, sous la forme qu'on lui demande
  ENC = encreAuHasard();
  ATE.travaille = -1;
  ATE.moi++;
  ATE.appel?.abort();
  TL = TL.filter((a) => a.fil !== ATE.fil);
  ETAB.G = [];
  for (const Q of ETAB.P) {
    if (Q.la) eclabousser([Q.X[0].v, 0, Q.X[2].v], -0.8);
    Object.assign(Q, { la: false, bravo: false, but: [Q.X[0].v, -3.6 * Q.h.v - 0.2, Q.X[2].v] });
  }
  for (const S of ETAB.O) Object.assign(S, { la: false, hb: 0, but: [S.X[0].v, -2.7 * S.s, S.X[2].v] });
  const S = ETAB.B;
  if (!garde && S.la) Object.assign(S, { la: false, but: [S.X[0].v, -1, S.X[2].v] });
}

/* ---- la carte : son projet, et son mail ----
   Le géant tient la carte, comme celle d'un projet d'Ahmet, et l'étoile est posée à côté. On corrige en parlant, dans la barre */
const RESUME = gde('resume'),
  texteDuResume = (i) => ATE.T[i] || ATELIER.plus_tard;
/* de : l'endroit d'où part la goutte ; vite : il a dit oui, le curseur l'attend dans le champ */
function ouvrirEnvoi(de, vite = false) {
  if (scene !== 'atelier' || L.id === 'resume') return;
  entendu();
  couper();
  oublier();
  finConte();
  repos = 0;
  vue = 'parle';
  VOY.n = 0;
  Object.assign(ATE, { demande: false, note: '', neufs: null, rate: false, vite });
  Object.assign(RESUME, { ...quatreCouleurs(), css: ETAPES_[0].css, n: 2, noir: 0, m: 'absent', r: 0 });
  LUES.add('probleme');
  proposer([]);
  const R = { id: 'resume', genre: 'fiche', g: RESUME };
  R.dim = mesure(R);
  rangerGouttes();
  lancer(R, de);
  if (RESUME.m !== 'lancee') R.bu = true;
  devenir(R);
}
/* note : ce qu'il répond quand on corrige ; neufs : ce qui vient de changer */
function contenuResume(h, lire) {
  const c = ETAPES_[0].css;
  return (
    `<div class="defile" tabindex="0">${h(ATELIER.titre, c)}<p class="note" role="status"${ATE.note ? '' : ' hidden'}>${fr_(ATE.note || '')}</p>` +
    ETAPES_.map((e, i) => `<section class="point${ATE.neufs?.includes(i) ? ' neuf' : ''}" style="--c:${e.css}"><h3>${e.nom}</h3><p>${fr_(texteDuResume(i))}</p></section>`).join('') +
    `</div>${lire('Lire la suite', `style="--c:${c}" `)}<form id="projet" class="envoi" style="--encre:${c};--c:${c}" novalidate>` +
    (ATE.rate
      ? `<p class="note" role="alert">${fr_(ATELIER.rate)}</p>`
      : `<label class="champ" for="pmail"><span>${ATELIER.mail}</span><input id="pmail" type="email" name="email" autocomplete="email" inputmode="email" autocapitalize="off" spellcheck="false" maxlength="254" enterkeyhint="send" value="${ech(RDV.mail)}"></label><p class="sr" id="pnote" role="alert"></p>`) +
    `<div class="actes">${ATE.rate ? `<a class="a" data-a="messagerie" href="${ech(lienResume())}">${ATELIER.messagerie}</a>` : `<button class="a" type="submit">${ATELIER.envoyer}</button>`}<button type="button" data-a="corriger">${ATELIER.corriger}</button></div></form>`
  );
}
const lettreResume = () => [ATELIER.bonjour, ...ETAPES_.map((e, i) => `${e.nom}\n${texteDuResume(i)}`)].join('\n\n'),
  lienResume = () => `mailto:${MAIL}?subject=${encodeURIComponent(ATELIER.objet)}&body=${encodeURIComponent(lettreResume().replace(/\n/g, '\r\n'))}`,
  /* le même, assez court pour accompagner un rendez-vous : voir rdv.js */
  enBref = () => {
    const P_ = ETAPES_.map((e, i) => [e.nom, ATE.T[i]]).filter(([, t]) => t && t !== ATELIER.plus_tard),
      n = Math.floor(580 / Math.max(1, P_.length)) - 14;
    return P_.map(([a, t]) => `${a}, ${t.length > n ? t.slice(0, n - 1).replace(/\s\S*$/, '') + '…' : t}`).join('\n');
  };
/* la carte est affichée : le curseur attend dans le champ, sauf sur un téléphone, où le clavier la cacherait */
function montrerResume() {
  if (ATE.vite && !ATE.rate && !enTrainDEcrire() && !matchMedia('(pointer:coarse)').matches) $('pmail')?.focus({ preventScroll: true });
}
/* devant la carte, ce qu'on écrit dans la barre corrige le projet, avec les mots du visiteur */
async function corriger_(q) {
  const moi = ++ATE.moi;
  E.agit = Math.max(E.agit, 0.8);
  E.saut.w -= 3;
  sVoix([2, 1], 0.06);
  const x = await corrections(q);
  if (moi !== ATE.moi || L.id !== 'resume') return;
  if (!x) return demander(q, 'ia');
  for (const [i, t] of x) ATE.T[i] = t;
  Object.assign(ATE, { note: ATELIER.garde, neufs: x.map(([i]) => i) });
  R_.mots = enBref();
  refaireResume();
}
/* la carte se réécrit sur place : elle change de taille s'il le faut, sans se refermer */
async function refaireResume() {
  while (L.occ) await souffler(60);
  if (L.id !== 'resume') return;
  const R = L.R,
    y = comp.querySelector('.defile')?.scrollTop || 0,
    ecrit = document.activeElement?.id === 'pmail';
  L.dim = mesure(R);
  cadreComp();
  placer(calme ? 0 : 0.35);
  comp.innerHTML = contenu(R);
  poserFiche();
  const d = comp.querySelector('.defile'),
    n = d.querySelector('.neuf');
  d.scrollTop = n && n.offsetTop + n.offsetHeight > d.clientHeight ? n.offsetTop - 60 : y;
  bords(d);
  if (ecrit) $('pmail')?.focus({ preventScroll: true });
  E.agit = Math.max(E.agit, 0.6);
  sNote(4, 0.06);
}
/* rend 'ok', ou ce qui n'a pas marché : 'mail', 'doucement', 'absent' */
async function transmettre(mail) {
  const c = new AbortController(),
    t = setTimeout(() => c.abort(), 25e3);
  try {
    const r = await fetch('/api/projet', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ mail, projet: ATE.T.map((t, i) => t || texteDuResume(i)) }),
        signal: c.signal,
      }),
      j = await r.json();
    return j.ok ? 'ok' : j.erreur === 'mail' ? 'mail' : 'absent';
  } catch {
    return 'absent';
  } finally {
    clearTimeout(t);
  }
}
async function envoyerProjet() {
  if (ATE.part || L.occ || L.id !== 'resume') return;
  const champ = $('pmail'),
    b = $('projet').querySelector('[type=submit]'),
    mail = (RDV.mail = champ.value.trim()),
    // l'erreur prend la place du titre du champ : rien d'autre ne bouge
    rater = (k) => {
      champ.previousElementSibling.textContent = $('pnote').textContent = RATES[k];
      champ.setAttribute('aria-invalid', 'true');
      champ.focus({ preventScroll: true });
      E.saut.w -= 3;
      sVoix([2, 1], 0.06);
    },
    e = verifier(mail);
  if (e) return rater(e);
  ATE.part = b.disabled = true;
  b.textContent = ATELIER.envoi;
  if (matchMedia('(pointer:coarse)').matches) document.activeElement?.blur?.();
  E.agit = 1;
  sVoix([0, 1, 2], 0.06);
  const r = await transmettre(mail);
  while (L.occ && scene === 'atelier') await souffler(60);
  ATE.part = false;
  if (r === 'ok') return transmis();
  if (L.id !== 'resume') return !L.id && scene === 'atelier' ? dire(ATELIER.rate, [[ATELIER.messagerie, lienResume()]]) : undefined;
  if (r === 'mail') {
    b.disabled = false;
    b.textContent = ATELIER.envoyer;
    return rater('mail');
  }
  ATE.rate = true;
  refaireResume();
}
/* c'est parti : ses mots remontent vers Ahmet, et il devient le mot de la fin */
function transmis() {
  const la = L.id === 'resume',
    r = comp.getBoundingClientRect();
  ATE.envoye = true;
  R_.mots = '';
  if (scene !== 'atelier') return;
  if (la) envoler([E.bc[0], E.bc[1], E.bc[2] + 0.8]);
  proposer(suitesDe('probleme'));
  repondre({ ...ATELIER.parti, hum: 'content', ink: { ...quatreCouleurs(), css: ETAPES_[0].css }, de: la ? [r.left + r.width / 2, r.top + r.height * 0.6] : null });
}
/* sans serveur : le mail est prêt dans l'application du visiteur, il n'a plus qu'à l'envoyer */
function parMessagerie() {
  if (L.id !== 'resume' || L.occ) return;
  const p = [E.bc[0], E.bc[1], E.bc[2] + 0.8];
  ATE.envoye = true;
  fermer(() => {
    sVoix([0, 1, 3], 0.07);
    cibleR = () => [p[0], 8, 2];
    envoler(p);
    apres(2.2, () => (cibleR = null));
    apres(0.9, () => {
      dire('Envoyez le mail qui vient de s’ouvrir, et je le transmets à Ahmet.', [[ATELIER.copier, 'copier']]);
      proposer(suitesDe('probleme'));
    });
  });
}
async function copierResume() {
  try {
    await navigator.clipboard.writeText(lettreResume());
    dire(ATELIER.copie);
  } catch {
    dire(`Écrivez-lui à ${MAIL}.`);
  }
}

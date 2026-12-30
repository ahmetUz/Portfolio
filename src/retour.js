/* ================= RETOUR : l'écran d'avant =================
   Une seule règle : chaque écran où l'on arrive s'ajoute à la pile, et « Retour » ramène à celui d'avant, un par un, jusqu'à la chambre.
   La flèche du site, celle du navigateur et le geste d'un téléphone font la même chose : la pile est aussi l'historique du navigateur.
   Fermer une carte, ou reculer devant le premier projet, c'est déjà revenir : l'écran qu'on quitte s'oublie. Faire défiler ne compte pas.
   Personne n'a rien à annoncer : à chaque image, suivreEcrans() regarde où l'on est. Un nouvel écran se nomme dans ecran(), et se rouvre dans rejoindreEcran() */
const RET = {
  pile: [{ k: 'haut' }], // la chambre est toujours au fond
  i: 0, // l'écran où l'on est
  nav: 0, // le même, pour le navigateur : il recule avec un peu de retard
  attend: 0, // jusqu'à quand on attend qu'il ait fini ; 0 : il a fini
  muet: false, // pas d'historique ici : la flèche du site marche quand même
  recule: false, // on vient de fermer quelque chose
  vers: null, // l'écran où l'on va
  parti: false, // on a déjà demandé à quitter le jeu
  route: 0, // jusqu'à quand il est en route vers ce qu'on a demandé depuis la chambre
  visite: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
};

/* où l'on est. null : il cherche une réponse, on ne sait pas encore ce qu'on va voir */
function ecran() {
  if (!$('texte').hidden) return { k: 'texte' };
  if (scene === 'passe') return { k: 'passe' };
  if (scene === 'remonte' || (scene === 'haut' && !RM.part)) return { k: 'haut' };
  if (scene !== 'atelier' || T < RET.route) return { k: 'entree' }; // on traverse l'écran de l'ordi
  if (ATE.invite) return null; // il demande s'il peut s'occuper d'un projet : « Retour » ramène à ce qu'on regardait avant
  if (!L.id || L.sort || L.genre === 'geste') return vue === 'projets' ? { k: 'projets', j: VOY.vise } : { k: 'repos' };
  if (L.genre === 'attente') return null;
  // t : l'heure choisie. Le calendrier, puis le formulaire : deux écrans
  return { k: L.genre === 'mot' ? 'mot' : 'carte', id: L.id, vue, pas: !!L.R.pas, t: L.id === 'rdv' ? RDV.t : 0, R: L.R, suite: VB.suite };
}
/* deux réponses du chat ne sont jamais le même écran ; deux fois la même carte, si */
const memeEcran = (a, b) =>
    a.k === b.k && a.id === b.id && !a.t === !b.t && (a.R === b.R || (a.k !== 'mot' && a.id !== 'libre')),
  /* ce qu'il a répondu dans le chat garde sa couleur : la goutte des questions, elle, en change à chaque fois */
  garderEcran = (e) => {
    const g = e.R?.g;
    if (g && g === gde('question')) {
      const { enc, enb, css, noir, fo, n, plis } = g;
      e.encre = { enc: [...enc], enb: [...enb], css, noir, fo, n, plis };
    }
    return e;
  };

/* ---- à chaque image : a-t-on changé d'écran ? ---- */
function suivreEcrans() {
  if (RET.attend) {
    if (performance.now() < RET.attend) return;
    nommerEntree(); // le navigateur n'a rien répondu : il n'avait nulle part où aller
  }
  if (RET.vers) return rejoindreEcran();
  const e = ecran(),
    la = RET.pile[RET.i],
    recule = RET.recule;
  RET.recule = false;
  if (!e) return;
  if (memeEcran(e, la)) {
    if (e.R !== la.R) garderEcran(Object.assign(la, { encre: null }, e));
    else Object.assign(la, e); // le projet devant lequel on s'est arrêté, les questions sous la barre
    return;
  }
  if (RET.nav !== RET.i) return accorderNavigateur();
  // on a fermé, on est ressorti du jeu ou de la version texte, on est remonté : on retrouve l'écran qui était dessous
  const sort = recule || la.k === 'passe' || la.k === 'texte' || e.k === 'haut',
    i = sort ? RET.pile.findLastIndex((x, i) => i < RET.i && memeEcran(x, e)) : -1;
  if (i >= 0) {
    Object.assign(RET.pile[i], e);
    RET.i = i;
    return accorderNavigateur();
  }
  garderEcran(e);
  // il a fini d'entrer, ou rien n'était dessous : cet écran prend la place du précédent
  if (sort || la.k === 'entree') return void RET.pile.splice(RET.i, Infinity, e);
  RET.pile.splice(++RET.i, Infinity, e); // un nouvel écran ; ceux qu'on avait quittés en revenant s'oublient
  if (RET.muet) return void (RET.nav = RET.i);
  try {
    history.pushState({ visite: RET.visite, i: RET.i }, '');
    RET.nav = RET.i;
  } catch {
    RET.muet = true;
  }
}

/* ---- le navigateur ---- */
/* il nous suit, un trajet à la fois : on n'écrit rien tant qu'il n'est pas arrivé */
function accorderNavigateur() {
  if (RET.muet) RET.nav = RET.i;
  if (RET.attend || RET.nav === RET.i) return;
  RET.attend = performance.now() + 800;
  history.go(RET.i - RET.nav);
}
function nommerEntree() {
  RET.attend = 0;
  RET.nav = RET.i;
  try {
    history.replaceState({ visite: RET.visite, i: RET.i }, '');
  } catch {
    RET.muet = true;
  }
}
addEventListener('popstate', ({ state }) => {
  const i = state?.visite === RET.visite ? state.i : -1,
    nous = RET.attend; // c'est nous qui l'avions demandé
  if (i < 0) return nommerEntree(); // une entrée d'avant le rechargement de la page
  RET.nav = i;
  RET.attend = 0;
  if (nous || !RET.pile[i]) return accorderNavigateur();
  // sur un téléphone, le retour ferme d'abord le menu
  if (body.classList.contains('menu')) {
    ouvrirMenu(false);
    return accorderNavigateur();
  }
  if (i === RET.i) return;
  RET.i = i;
  partirVers();
});
/* la page est rechargée au milieu d'une visite : tout repart de la chambre, et l'historique aussi */
try {
  const n = history.state?.visite ? history.state.i : 0;
  if (n) {
    RET.attend = performance.now() + 800;
    history.go(-n);
  } else nommerEntree();
} catch {
  RET.muet = true;
}

/* ---- revenir ---- */
/* la flèche du site */
function revenir() {
  if (scene !== 'atelier') return;
  if (!RET.attend && !RET.vers) suivreEcrans(); // l'écran qu'on voit est bien noté
  const e = ecran();
  // il cherchait encore sa réponse, ou cet écran vient à peine d'arriver : on revient là d'où on l'a demandé
  if (RET.vers || (e && memeEcran(e, RET.pile[RET.i]))) RET.i = Math.max(0, RET.i - 1);
  partirVers();
  accorderNavigateur();
}
function partirVers() {
  Object.assign(RET, { vers: RET.pile[RET.i], parti: false });
  rejoindreEcran();
}
/* on va à l'écran demandé. S'il est trop tôt, parce qu'il plonge, que la vue remonte ou qu'on voyage, on réessaie à l'image suivante */
function rejoindreEcran() {
  const t = RET.vers;
  if (t.k !== 'texte' && !$('texte').hidden) texte(false);
  const e = ecran();
  if (e && memeEcran(e, t)) return void (RET.vers = null);
  if (t.k === 'texte') return texte(true);
  if (scene === 'passe') {
    const avant = body.classList.contains('avant');
    if (PS.etape === 'voyage') passer();
    if (RET.parti || !(avant || PS.etape === 'jeu')) return;
    RET.parti = true;
    return avant ? annulerPasse() : quitter_();
  }
  if (scene === 'haut') return RM.part ? undefined : plongerDans(t.k === 'repos' ? null : () => {});
  if (scene !== 'atelier' || T < RET.route) {
    if (t.k === 'haut' && scene !== 'remonte') passer(); // il plonge encore, et on veut déjà ressortir
    return;
  }
  if (t.id === 'rdv' && L.id === 'rdv' && !L.sort) {
    if (L.occ) return; // la carte change de contenu : dès qu'elle a fini
    RET.vers = null;
    return t.t ? prendreHeure(t.t) : changerHeure();
  }
  RET.vers = null;
  if (t.k === 'haut') sortir();
  else if (t.k === 'repos') auRepos();
  else if (t.k === 'projets') revoirProjets(ETAPES[Math.min(t.j, ETAPES.length - 1)]);
  else if (t.k === 'passe') trouve.v ? rejouer() : versLePasse();
  else rouvrir(t);
  RET.recule = false;
  // ce n'est pas tout à fait ce qu'on avait quitté (l'heure choisie n'est plus libre) : on note ce qui est là
  const f = ecran();
  if (!f || memeEcran(f, t)) return;
  RET.pile[RET.i] = garderEcran(f);
  if (!RET.i || !memeEcran(f, RET.pile[RET.i - 1])) return;
  RET.i--; // le même que celui d'avant : un seul suffit, sinon « Retour » ne ferait rien
  accorderNavigateur();
}
/* le tunnel, devant le projet g */
function revoirProjets(g) {
  if (vue !== 'projets' || !L.id || L.sort || L.genre === 'attente') return voirProjets(g);
  // une carte est posée devant lui : il suffit de la refermer
  if (g.j !== VOY.vise) {
    if (g.q) vitrine = g;
    reprendre(g.j);
  }
  fermer();
}
/* une carte, ou une réponse du chat, telle qu'on l'avait laissée */
function rouvrir({ id, vue: v, pas, t, R, encre, suite }) {
  const g = gde(id);
  couper();
  finConte();
  if (L.id === id) laisser(); // elle se refermait : elle se rouvre
  if (v === 'projets' && vue !== v && g?.j != null) reprendre(g.j);
  vue = v;
  feuillette = pas && v !== 'projets';
  rangerGouttes();
  if (id === 'rdv') RDV.t = RDV.C.includes(t) ? t : 0;
  if (!encre || id === 'atelier') return ouvrir(id);
  // il l'avait dite dans le chat : la même réponse, dans la même couleur, avec les mêmes questions dessous
  entendu();
  oublier();
  Object.assign(R.g, encre, { q: null });
  R.bu = false;
  if (R.genre === 'fiche') R.dim = mesure(R);
  proposer(suite || suitesDe(''));
  devenir(R);
}

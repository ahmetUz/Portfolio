const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ s: scene === 'atelier' ? 'atelier' : '', k: L.id, m: R_.mots }));
let parti = false;
const partir = (d) => {
  if (parti) return;
  parti = true;
  const go = () => {
    try {
      demarrer(d);
    } catch (e) {
      console.error(e);
      perdu();
    }
  };
  (document.fonts?.load
    ? Promise.race([
        Promise.all(
          ['500 20px Syne', '700 20px Syne', '800 20px Syne', '400 20px "Titan One"'].map((p) =>
            document.fonts.load(p),
          ),
        ),
        new Promise((r) => setTimeout(r, 900)),
      ])
    : Promise.resolve()
  ).then(go, go);
};
if (hot?.ready) {
  hot.ready(partir);
  setTimeout(partir, 1200);
} else partir(hot?.data);
window.lui = {
  get pret() {
    return lui_;
  },
  tenir(v) {
    tenir = v;
  },
  pas(s, d = 1 / 50, n = 12) {
    for (let i = 0; i < Math.round(s / d); i++) {
      pas(d);
      if (!n) dessine();
    }
    for (let i = 0; i < (enHaut() ? 1 : n); i++) dessine();
    etiquettes();
  },
  sortir,
  ouvrir,
  fermer,
  envoyer,
  demander,
  comprendre,
  evident,
  VB,
  MOT,
  dire,
  barre,
  E,
  L,
  C,
  CT,
  LT,
  GT,
  RM,
  ECR,
  LUM,
  PS,
  ORI,
  versLePasse,
  RET,
  SCU,
  amuser,
  ecran,
  survoler,
  dansVue,
  revenir,
  trouve,
  trouver,
  rejouer,
  voirProjets,
  voirTrouvaille,
  aller,
  ETAPES,
  VOY,
  annulerPasse,
  choisirT,
  jouerT,
  GLY,
  ETAB,
  ATE,
  commencer,
  CLONE,
  ECLAT,
  passer,
  lireInvite,
  lancerAtelier,
  casDe,
  R_,
  sousLesYeux,
  parleDeCeQuOnLit,
  ECHANGES,
  chauffer,
  HD,
  EL,
  auRepos,
  finale,
  demanderVite,
  ouvrirEnvoi,
  parler,
  preparerOutils,
  P,
  plongerDans,
  lieu(s) {
    etat(s);
  },
  main(x, y) {
    ptr = [x, y];
    vuP = 0;
  },
  get scene() {
    return scene;
  },
  set mp(v) {
    FIN.mp = v;
    taille();
  },
  FIN,
  choisir,
  get img() {
    return { cw, ch, iw, ih, nba, pl: RM.pl, ecran: ECRAN.e, lent, temps: TEMPS.map(Math.round), ...FIN };
  },
  get etat() {
    return [scene, E.f, L.id, L.occ, TL.length, +(iw / cw).toFixed(2)];
  },
  repos(v) {
    repos = v;
  },
};

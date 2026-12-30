/* ================= CE QU'ON PEUT DEMANDER ENSUITE =================
   Sous la barre du chat, des questions qui prolongent ce qu'on vient de lire.
   Celles d'ici sont écrites d'avance, et leur réponse aussi : elle vient tout de suite. Quand l'IA répond elle-même, c'est elle qui les propose.
   À gauche, le nom de la réponse : voir REP, dans dialogue.js. À droite, la question, courte, comme le visiteur la poserait */
const QUESTIONS = {
  ahmet: 'Qui est Ahmet ?',
  poste: 'Son métier ?',
  projets: 'Ses projets',
  cv: 'Son parcours',
  outils: 'Ses outils ?',
  methode: 'Comment il travaille ?',
  atout: 'Ses points forts ?',
  motif: 'Pourquoi ce métier ?',
  savoir_ia: 'Il fait de l’IA ?',
  rdv: 'Il est dispo quand ?',
  situation: 'Il cherche un poste ?',
  contact: 'Son mail ?',
  linkedin: 'Son LinkedIn ?',
  github: 'Son GitHub ?',
  langues: 'Il parle anglais ?',
  habite: 'Il habite où ?',
  age_ahmet: 'Quel âge a-t-il ?',
  tarif: 'Combien ça coûte ?',
  probleme: 'J’ai un problème',
  qui: 'Qui es-tu ?',
  histoire: 'Ton histoire ?',
  tete: 'Pourquoi cette fêlure ?',
  lieu: 'Où est-on ?',
  danse: 'Danse',
  chante: 'Chante',
  saute: 'Saute',
  pluie: 'Il pleut',
  fete: 'Fais la fête',
  blague: 'Une blague ?',
  tetris: 'On joue ?',
};
/* après telle réponse, telles questions : la plus naturelle d'abord. « projet:2 » et « techno:Git » précisent de quoi l'on parle ;
   après un « ? », la question part à l'IA, qui sait de quoi on vient de parler */
const SUITES = {
  ahmet: ['poste', 'projets', 'atout'],
  poste: ['atout', 'outils', 'situation'],
  atout: ['projets', 'methode', 'rdv'],
  motif: ['methode', 'projets', 'age_ahmet'],
  methode: ['projets', 'tarif', 'rdv'],
  cv: ['atout', 'outils', 'rdv'],
  projets: ['atout', 'outils', 'cv'],
  combien: ['projets', 'atout', 'cv'],
  outils: ['savoir_ia', 'projets', 'cv'],
  savoir_ia: () => ['projet:' + Math.max(0, PROJETS.findIndex((p) => p.avec?.some((o) => /claude|openai/i.test(o)))), 'outils', 'atout'],
  projet: (i) => ['?Avec quels outils ?', 'projet:' + ((+i + 1) % PROJETS.length), 'rdv'],
  techno: (a) => [...voisins(a), 'projets', 'outils'],
  situation: ['rdv', 'atout', 'cv'],
  mission: ['rdv', 'atout', 'cv'],
  statut: ['rdv', 'cv', 'contact'],
  salaire: ['rdv', 'atout', 'contact'],
  tarif: ['probleme', 'methode', 'rdv'],
  // devant le calendrier, deux façons de lui parler d'une date
  rdv: () => [
    ...(RDV.C.some((t) => dansJours(t) === 1) ? ['dit:Demain'] : []),
    ...(RDV.C.some((t) => dansJours(t) > 7) ? ['dit:La semaine prochaine'] : []),
    'contact',
    'atout',
    'cv',
  ],
  contact: ['linkedin', 'rdv', 'github'],
  telephone: ['contact', 'rdv', 'linkedin'],
  linkedin: ['github', 'cv', 'contact'],
  github: ['outils', 'projets', 'linkedin'],
  langues: ['habite', 'cv', 'situation'],
  habite: ['situation', 'langues', 'rdv'],
  permis: ['habite', 'situation', 'langues'],
  age_ahmet: ['cv', 'poste', 'habite'],
  probleme: ['methode', 'tarif', 'contact'],
  qui: ['histoire', 'tete', 'ahmet'],
  histoire: ['tete', 'projets', 'ahmet'],
  tete: ['histoire', 'danse', 'ahmet'],
  lieu: ['histoire', 'qui', 'pluie'],
  ia: ['qui', 'savoir_ia', 'blague'],
  code: ['outils', 'github', 'qui'],
  age: ['age_ahmet', 'histoire', 'qui'],
  danse: ['chante', 'saute', 'blague'],
  chante: ['danse', 'fete', 'blague'],
  saute: ['danse', 'chante', 'blague'],
  pluie: ['danse', 'fete', 'lieu'],
  fete: ['danse', 'chante', 'ahmet'],
  blague: ['danse', 'chante', 'ahmet'],
  secret: ['tetris', 'pluie', 'danse'],
};
/* ce qu'il ressent en répondant : voir HUMEURS, dans scene.js. Quand l'IA répond, c'est elle qui choisit */
const HUMEUR_DE = {};
for (const [h, l] of Object.entries({
  content: 'salut merci compliment coeur bye ca_va blague situation danse fete chante',
  fier: 'ahmet poste atout cv combien techno methode savoir_ia projet motif github code',
  curieux: 'probleme bug rdv inconnu calcul hasard age',
  triste: 'insulte',
}))
  for (const id of l.split(' ')) HUMEUR_DE[id] = h;
// en arrivant, et quand il ne reste rien de plus précis à proposer
const D_ABORD = ['ahmet', 'projets', 'rdv', 'probleme', 'cv', 'atout', 'outils', 'langues', 'histoire', 'danse'];

/* deux autres outils de la même famille, en commençant par ceux qui suivent */
function voisins(a) {
  const n = serre(saitFaire(a) || outilDe(a)?.nom || ''),
    F = OUTILS.find(([, o]) => o.some((x) => serre(x) === n))?.[1];
  if (!F) return ['outils'];
  const i = F.findIndex((x) => serre(x) === n);
  return [...F.slice(i + 1), ...F.slice(0, i)]
    .filter((x) => x !== 'C') // « Et C ? » ne se comprend pas
    .slice(0, 2)
    .map((x) => 'techno:' + x);
}
const LUES = new Set(), // ce qu'il a déjà raconté : on ne le repropose pas
  FICHES = { parcours: 'cv', noir: 'probleme' }, // les cartes qui n'ont pas le nom de leur réponse
  cleDe = (id, x) =>
    id === 'techno' ? 'techno:' + serre(saitFaire(x) || outilDe(x)?.nom || String(x)) : id === 'projet' ? 'projet:' + x : FICHES[id] || id;
function texteDe(k) {
  const [id, x] = k.split(':');
  if (id === 'dit') return x; // une phrase, telle quelle
  if (id === 'probleme' && enCours()) return ATE.i > 3 ? ATELIER.transmettre : ATELIER.reprendre; // voir atelier.js
  return id === 'projet' ? `C’est quoi, ${PROJETS[x]?.t} ?` : id === 'techno' ? `Et ${x} ?` : QUESTIONS[id];
}
/* ce qu'ouvre un bouton, dit comme une question */
const cleActe = (k) =>
  k.startsWith('q:')
    ? comprendre(k.slice(2)).id
    : k.startsWith('mailto:')
      ? 'contact'
      : /^p\d/.test(k)
        ? 'projet:' + k.slice(1)
        : ['linkedin', 'github'].find((x) => k === SUR_LUI[x]) || FICHES[k] || k;
/* quatre questions : celles qui suivent la réponse id, puis les plus larges.
   act : ses actions. La première est son bouton, on ne la repropose pas ici ; la deuxième passe ici */
function suitesDe(id, x, act = []) {
  const s = SUITES[id],
    [un, deux] = act.map((a) => cleActe(a[1])),
    S = (typeof s === 'function' ? s(x) : s) || [],
    projet = enCours(), // il a commencé à raconter un projet : on peut toujours y revenir
    P = [...(projet ? ['probleme'] : []), ...S.slice(0, 1), ...(texteDe(deux || '') ? [deux] : []), ...S.slice(1), ...D_ABORD],
    vu = (k) => !(projet && k === 'probleme') && LUES.has(k.startsWith('techno:') ? cleDe('techno', k.slice(7)) : k),
    V = [...new Set(P)].filter((k) => k !== un),
    R = [...V.filter((k) => !vu(k)), ...V.filter(vu)]; // s'il a tout lu, on recommence
  return R.slice(0, 4).map((k) => (k[0] === '?' ? { t: k.slice(1), ia: true } : { t: texteDe(k), k }));
}
/* « Précédent » et « Suivant » : sur un téléphone, deux flèches suffisent */
function ecrireSug(s) {
  const f = s.q?.d && portrait();
  s.e.classList.toggle('fleche', !!f);
  f ? s.e.setAttribute('aria-label', s.q.t) : s.e.removeAttribute('aria-label');
  if (f) s.e.innerHTML = `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="${s.q.d < 0 ? 'M12.4 4.2 6.6 10l5.8 5.8' : 'M7.6 4.2l5.8 5.8-5.8 5.8'}"/></svg>`;
  else s.e.textContent = s.q ? s.q.t.replace(/ ([?!])$/, NB + '$1') : '';
}
/* elles rentrent dans la barre, et en ressortent avec les nouvelles questions */
function proposer(L_) {
  const S = VB.g.slice(1).filter((s) => s.e);
  VB.sug = false;
  VB.suite = L_;
  apres(calme ? 0 : 0.26, () => {
    if (VB.suite !== L_) return;
    S.forEach((s, i) => {
      s.q = L_[i] || null;
      ecrireSug(s);
    });
    mesurerVerre();
    VB.sug = true;
  });
}
/* sous la carte d'un projet, deux pastilles à la place des questions. Toujours les mêmes, au même endroit : on feuillette sans bouger la souris */
const PAS_ = [
    { t: 'Précédent', d: -1 },
    { t: 'Suivant', d: 1 },
  ],
  enVerre = () => H_ >= (portrait() ? 480 : 640),
  sansPas = () => VB.suite === PAS_ && proposer(suitesDe('projets'));
/* une suggestion se resserre en boule et part droit vers lui */
function bouler(s) {
  if (scene !== 'atelier' || !s.q || s.boule) return;
  const { t, ia, d } = s.q,
    w = s.w.v,
    h = s.h.v,
    B = VB.g[0],
    va = () => {
      const de = [s.x.v, s.y.v];
      s.boule = false;
      Object.assign(s.x, { v: B.x.v, w: 0 });
      Object.assign(s.y, { v: B.y.v, w: 0 });
      s.w.v = s.h.v = 20;
      projeter(de[0], de[1], 3, 0.8);
      d ? feuilleter(d, de) : demander(t, ia ? 'ia' : true, de);
    };
  repos = 0;
  VB.sug = false;
  sGoutte(560, 0.14);
  if (calme) return va();
  s.boule = true;
  anim(
    0.3,
    (u) => {
      s.w.v = mix(w, 30, ezi(u));
      s.h.v = mix(h, 30, ezi(u));
      s.w.w = s.h.w = 0;
    },
    va,
  );
}
VB.g.slice(1, 5).forEach((s, i) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'sug';
  b.tabIndex = -1;
  b.onclick = () => {
    retourDe = b;
    bouler(s);
  };
  b.onpointerenter = () => {
    s.surC = 1;
    s.r = 2;
    sNote(i, 0.022, 0, 1);
  };
  b.onpointerleave = () => (s.surC = 0);
  b.onfocus = () => (s.surC = 1);
  b.onblur = () => (s.surC = 0);
  s.e = b;
  s.q = { t: QUESTIONS[D_ABORD[i]], k: D_ABORD[i] };
  ecrireSug(s);
  $('suggestions').append(b);
});

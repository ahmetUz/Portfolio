/* Fabriqué par construire.py à partir de src/contenu.js : ne pas modifier ici. */
/* ================= CONTENU : tout ce qui est à vous se change ici ================= */
const NOM = 'Ahmet Uzun',
  METIER = 'Ingénieur informatique, expert en architecture';
const MAIL = 'pro.ahmetuzn@gmail.com'; // l'adresse qui reçoit les demandes
const BIO =
  'Ahmet Uzun est ingénieur informatique, expert en architecture (RNCP niveau 7). Il aime résoudre les problèmes des gens et leur faciliter la vie.';
const TARIF = '',
  TARIF_NOTE = 'par jour'; // par exemple '450 €' : il deviendra ce prix. Vide : il répond que ça dépend.
const OUTILS = ['JavaScript', 'WebGL', 'HTML', 'CSS']; // ce que vous maîtrisez : il répond oui à ceux-là

/* ce qu'on lit en arrivant devant son bureau : c'est lui qui parle */
const DEVISE = 'Dites-moi ce qui vous pèse. Vous repartirez plus léger.';

/* QUI EST-IL ? Un compagnon, pas Ahmet. Il est né du premier problème qu'on a confié à Ahmet, et il est resté dans l'ordi.
   Lui écoute, prend la couleur de ce qu'on lui confie et le remonte ; Ahmet, là-haut, trouve la solution.
   Partout sur le site, « je », c'est lui ; Ahmet, c'est « il ». Tout texte ajouté doit suivre cette histoire */
const ESPRIT = {
  recit: [
    'Vous entrez dans l’ordi d’Ahmet.', // pendant qu'on traverse le code
    'Plus bas, sous le code, quelqu’un vous écoute.', // il sort de l'eau et vous découvre
    'Je suis né du premier problème qu’on a confié à Ahmet.', // il a allumé la lampe
    'Depuis, j’écoute. Dites-moi ce qui vous pèse.',
  ],
  repos: 'Confiez-moi ce qui vous pèse. J’en prends la couleur, et je le remonte à Ahmet.', // ce qui reste écrit ensuite
  bio: 'Je suis né du premier problème qu’on a confié à Ahmet. Depuis, j’écoute. Lui, là-haut, trouve la solution.',
  histoire: [
    'Au début, il n’y avait que du code. Bien rangé, tout sec.',
    'Puis quelqu’un a confié un premier problème à Ahmet. Il a coulé jusqu’ici, et je suis né dedans.',
    'Depuis, j’accueille les suivants, et chacun me donne sa couleur.',
    'Là-haut, Ahmet les résout. Les gens repartent plus légers, et moi, un peu plus grand.',
  ],
};

/* encre : deux couleurs par projet, sa sculpture, et la couleur du titre. À REMPLACER : ces quatre projets sont des exemples */
const PROJETS = [
  {
    t: 'Marché de nuit',
    q: 'Nos artisans ne vendent que le samedi.',
    d: 'C’est devenu une boutique en ligne, ouverte même quand les étals sont rangés.',
    fo: 1,
    enc: [0.86, 0.17, 0.01],
    enb: [0.05, 0.025, 0.26],
    css: '#b93705',
    n: 0,
  },
  {
    t: 'Migration',
    q: 'On rentre tous seuls, chacun dans sa voiture.',
    d: 'C’est devenu une application de trajets partagés entre collègues.',
    fo: 2,
    enc: [0.012, 0.03, 0.42],
    enb: [0.3, 0.42, 0.95],
    css: '#1c2fb8',
    n: 2,
  },
  {
    t: 'Racines',
    q: 'Mes voisins ne se connaissent pas.',
    d: 'C’est devenu une plateforme d’entraide à l’échelle d’une rue.',
    fo: 3,
    enc: [0.55, 0.008, 0.16],
    enb: [0.95, 0.42, 0.5],
    css: '#b3104a',
    n: 3,
  },
  {
    t: 'Orbite',
    q: 'J’ai des chiffres partout et je ne vois rien.',
    d: 'C’est devenu un tableau de bord où tout tourne autour d’une seule question.',
    fo: 4,
    enc: [0.14, 0.015, 0.4],
    enb: [0.95, 0.5, 0.04],
    css: '#5a1aa8',
    n: 4,
  },
];
const PARCOURS = [
  'Votre premier déclic : ce qui vous a mis devant un écran.',
  'Votre poste ou votre mission la plus marquante.',
  'Ce que vous construisez en ce moment, et avec quels outils.',
]; // À REMPLACER
const METHODE = [
  'D’abord, il écoute. Sans proposer de solution.',
  'Il redit le problème avec vos mots, jusqu’à ce que ce soit le bon.',
  'Il montre vite une première version, puis vous l’améliorez ensemble.',
];
const HEURES = [
  ['10 h', 10, 0],
  ['14 h', 14, 0],
  ['16 h 30', 16, 30],
];

/* vos propres réponses : si la question contient un de ces mots, il devient « v » et dit « d » */
const REPONSES = [
  {
    mots: ['cafe', 'the', 'tasse'],
    v: 'Café',
    d: 'Celui d’Ahmet est là-haut, sur son bureau. Encore chaud.',
  },
];

export { NOM, METIER, MAIL, BIO, TARIF, TARIF_NOTE, OUTILS, DEVISE, ESPRIT, PROJETS, PARCOURS, METHODE, HEURES, REPONSES };

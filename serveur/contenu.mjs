/* Fabriqué par construire.py à partir de src/contenu.js : ne pas modifier ici. */
/* ================= CONTENU : tout ce qui est à vous se change ici ================= */
const NOM = 'Ahmet Uzun',
  METIER = 'Ingénieur informatique, expert en architecture';
const MAIL = 'pro.ahmetuzn@gmail.com'; // l'adresse qui reçoit les demandes
const AGENDA = 'https://calendar.app.google/nDZJ39EcBwswfwx79'; // la page de rendez-vous : les créneaux se règlent dans Google Agenda
// la même page, faite pour s'afficher dans le site : Google Agenda, « Partager », « Intégrer au site Web », l'adresse après src=
const AGENDA_CADRE =
  'https://calendar.google.com/calendar/appointments/schedules/AcZssZ1cU8mdv0CSbf88_uj55efwCqEJxjrsGE5W4Y17mKzdB7xlUJ-3FQpBJvIewQ1WTdYdNPWK_sw4?gv=true';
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

/* UN PROJET se montre deux fois : d'abord une fenêtre avec son site, puis la carte qu'on fait défiler.
   t : son nom ; adr : ce qu'on lit en haut de la fenêtre ; lien : son site, s'il est public
   img : le nom de sa capture dans src/images/projets/ (unicse.webp, .jpg ou .png). Sans capture, la fenêtre montre son nom
   film : une courte vidéo muette de la page, en boucle, dans films/. Elle recouvre la capture quand la fenêtre est ouverte
   q : le problème ; d : ce que c'est devenu ; chiffres : [le nombre, ce qu'il compte]
   suite : ce qu'on lit en faisant défiler, autant de parties qu'on veut : [titre, texte] ou [titre, [liste]]
   avec : les outils. Si on lui demande « il connaît React ? », il répond avec les projets qui l'ont dans cette liste
   mots : les autres noms sous lesquels on peut le demander
   encre : deux couleurs, sa sculpture (fo), et la couleur du titre. Jamais de vert : voir sa réponse dans src/dialogue.js */
const PROJETS = [
  {
    t: 'UniCSE',
    adr: 'uni-cse.fr',
    lien: 'https://www.uni-cse.fr',
    img: 'unicse',
    film: 'films/unicse.mp4',
    q: 'Réunir au même endroit les avantages et les chèques cadeaux des CSE.',
    d: 'C’est la plateforme UniCSE. Ahmet a travaillé à sa refonte, puis sur son back-office, là où circule l’argent.',
    chiffres: [
      ['+1 000 000', 'de salariés'],
      ['+1 500', 'CSE, PME et collectivités'],
      ['+500 000', 'offres'],
    ],
    suite: [
      [
        'Son rôle',
        'Développeur full-stack chez Goodwave, de septembre 2024 à avril 2026.',
      ],
      [
        'Ce qu’il a fait',
        [
          'La refonte de la plateforme, une application mobile Flutter et une API NestJS, hébergées sur AWS.',
          'Le back-office Next.js des parties sensibles : chèques cadeaux, réductions, comptabilité, comptes boutique, rayons produits.',
          'Des revues de code, dans une équipe de six.',
          'Des rendez-vous avec les clients, pour comprendre ce dont ils ont besoin.',
        ],
      ],
      ['Qui s’en sert', 'De grands comptes comme Amazon, SwissLife et l’IGESA.'],
    ],
    avec: ['Flutter', 'Dart', 'NestJS', 'Node.js', 'Next.js', 'React', 'TypeScript', 'MongoDB', 'Mongoose', 'AWS EC2'],
    mots: ['unice', 'uni cse', 'goodwave'],
    fo: 4,
    enc: [0.16, 0.006, 0.56], // le violet et le rouge de leur logo
    enb: [0.8, 0.012, 0.05],
    css: '#6a08d4',
    n: 0,
  },
  {
    t: 'Nesil France',
    adr: 'nesil-france-signaletique.com',
    lien: 'https://www.nesil-france-signaletique.com', // l'accueil, public ; jamais la page de connexion
    img: 'nesil',
    film: 'films/nesil.mp4',
    q: 'Préparer un bon à tirer prenait environ deux heures.',
    d: 'Il en faut maintenant 10 à 20 minutes. C’est l’épreuve que le client valide avant l’impression : une erreur, et il faut réimprimer.',
    chiffres: [
      ['2 h', 'avant'],
      ['10 à 20 min', 'aujourd’hui'],
    ],
    suite: [
      [
        'Son rôle',
        'Développeur full-stack pour Nesil France, spécialiste du montage de stands, depuis 2025.',
      ],
      [
        'Ce qu’il a fait',
        [
          'L’application entière, en autonomie : l’espace client et le back-office, de l’architecture à la mise en production.',
          'Une interface assez simple pour que tous les commerciaux puissent s’en charger.',
          'Un cahier des charges guidé, avec le budget et le catalogue Nesil. Le PDF de brief en sort tout prêt.',
          'Les mails aux clients, le bon à tirer prêt à imprimer et l’archive de production se font tout seuls.',
          'Le client dépose lui-même ses fichiers en taille réelle, même s’ils pèsent plusieurs Go.',
          'Deux files de traitement convertissent les fichiers en arrière-plan, et reprennent seules en cas d’échec.',
        ],
      ],
      [
        'Et maintenant',
        'Ahmet travaille toujours avec Nesil. Il ajoute des fonctionnalités, et ils pensent ensemble aux prochains projets.',
      ],
      [
        'Accès',
        'La page d’accueil est ouverte à tous. L’application, elle, est réservée à Nesil et à ses clients.',
      ],
    ],
    avec: [
      'NestJS',
      'Node.js',
      'TypeScript',
      'Prisma',
      'PostgreSQL',
      'AWS S3',
      'BullMQ',
      'Redis',
      'Sharp',
      'Next.js',
      'React',
    ],
    mots: ['nesil', 'bon a tirer', 'bons a tirer', 'signaletique'],
    fo: 7,
    enc: [0.13, 0.034, 0.01], // le brun et le cuivre de leur logo
    enb: [0.6, 0.3, 0.17],
    css: '#5d321c',
    n: 2,
  },
  {
    t: 'Lignum',
    triste: true, // il ne s'est pas terminé : quand on l'ouvre, le géant a le regard triste
    adr: 'Projet personnel, arrêté',
    img: 'lignum',
    film: 'films/lignum.mp4',
    q: 'Un client décrit son meuble avec ses mots. À quel prix ?',
    d: 'Lignum transformait cette phrase en meuble, pièce par pièce, puis en prix. Il était fait pour les ateliers d’agencement sur mesure.',
    suite: [
      [
        'Ce qu’il a fait',
        [
          'Une IA traduit la demande écrite en plan structuré. Elle appelle elle-même les outils dont elle a besoin.',
          'Le prix, lui, ne vient pas de l’IA : un moteur de calcul le déduit, de la plus petite pièce au meuble entier.',
          'Un optimiseur range les pièces sur les panneaux, pour perdre moins de bois.',
          'L’IA relit aussi les plans et les devis du projet, et cite la page où elle a trouvé une cote.',
        ],
      ],
      [
        'Pourquoi il s’est arrêté',
        'Il y avait du potentiel. Mais la charge de travail augmentait de façon exponentielle, sans les fonds ni le temps pour suivre. Il faut savoir s’arrêter au bon moment.',
      ],
    ],
    avec: [
      'Python',
      'FastAPI',
      'Pydantic',
      'PostgreSQL',
      'pgvector',
      'VoyageAI',
      'API Claude',
      'React',
      'TypeScript',
    ],
    mots: ['menuiserie', 'menuisier'],
    fo: 3,
    enc: [0.86, 0.17, 0.01],
    enb: [0.05, 0.025, 0.26],
    css: '#b93705',
    n: 3,
  },
  {
    t: 'ESTER',
    adr: 'esterfinance.com',
    lien: 'https://www.esterfinance.com',
    img: 'ester',
    film: 'films/ester.mp4',
    q: 'Les taux et les devises bougent sans arrêt. Comment s’en protéger ?',
    d: 'ESTER conseille les entreprises et les investisseurs sur ces risques. Ahmet développe les outils que ses équipes utilisent en interne.',
    suite: [
      ['Son rôle', 'Développeur full-stack .NET chez ESTER.'],
      [
        'Ce qu’il a fait',
        [
          'L’historique des données de marché et les courbes de taux.',
          'Le calcul des prix : swaps, caps, swaptions et change. Et les termsheets qui vont avec.',
          'Les outils du quotidien : la relation client, les congés et le suivi des temps.',
          'Une IA qui transcrit et résume les appels. Elle tourne sur une machine de l’entreprise.',
          'Des compléments pour Excel, Outlook et PowerPoint, là où les équipes travaillent déjà.',
          'Des tâches qui se font toutes seules : rapports, mails, mise à jour du site.',
        ],
      ],
      ['Accès', 'Le site est ouvert à tous. Les outils, eux, sont réservés aux équipes d’ESTER.'],
    ],
    avec: [
      'C#',
      '.NET',
      'WPF',
      'SQL Server',
      'EF Core',
      'Power BI',
      'Excel-DNA',
      'VBA',
      'ASP.NET',
      'React',
      'TypeScript',
      'Vite',
      'whisper.cpp',
      'llama.cpp',
      'Azure OpenAI',
      'PowerShell',
    ],
    mots: ['ester', 'esterfinance', 'ester finance'],
    fo: 5, // des barres qui montent
    enc: [0.004, 0.17, 0.62], // le bleu et la nuit de leur logo
    enb: [0.006, 0.012, 0.045],
    css: '#0b5fa5',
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

/* vos propres réponses : si la question contient un de ces mots, il devient « v » et dit « d » */
const REPONSES = [
  {
    mots: ['cafe', 'the', 'tasse'],
    v: 'Café',
    d: 'Celui d’Ahmet est là-haut, sur son bureau. Encore chaud.',
  },
];

export { NOM, METIER, MAIL, AGENDA, AGENDA_CADRE, BIO, TARIF, TARIF_NOTE, OUTILS, DEVISE, ESPRIT, PROJETS, PARCOURS, METHODE, REPONSES };

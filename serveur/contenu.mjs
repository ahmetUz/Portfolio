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
  'Ahmet Uzun est ingénieur informatique, expert en architecture (RNCP niveau 7). Son métier, c’est de simplifier le vôtre.';
const TARIF = '',
  TARIF_NOTE = 'par jour'; // par exemple '450 €' : il deviendra ce prix. Vide : il répond que ça dépend.
/* ce qu'il maîtrise, par famille : le chat répond oui à tout ce qui est ici, et aux outils des projets */
const OUTILS = [
  ['Langages', ['TypeScript', 'JavaScript', 'Python', 'C', 'C++', 'C#', 'Dart', 'VBA', 'PowerShell']],
  ['Interfaces', ['React', 'Next.js', 'Flutter', 'WPF', 'WebGL', 'HTML', 'CSS']],
  ['Serveur', ['Node.js', 'NestJS', 'FastAPI', '.NET', 'ASP.NET']],
  ['Données', ['PostgreSQL', 'SQL Server', 'MongoDB', 'Redis', 'pgvector', 'Prisma', 'Drizzle', 'Mongoose', 'EF Core', 'Power BI']],
  ['IA', ['API Claude', 'RAG', 'VoyageAI', 'PyTorch', 'Azure OpenAI', 'whisper.cpp', 'llama.cpp']],
  ['Mise en ligne', ['Docker', 'Git', 'AWS', 'Vercel', 'Railway', 'Cloudflare R2', 'Neon']],
];
/* ce qu'on demande souvent sur lui. Le chat ne dit rien de plus : son téléphone, son statut, son salaire, il en parle lui-même */
const SUR_LUI = {
  age: 23, // à changer à chaque anniversaire
  lieu: 'en région parisienne',
  langues: 'Français, sa langue maternelle, turc couramment, et anglais, niveau intermédiaire.',
  permis: 'Il a le permis B.',
  situation: 'Il est en poste, mais toujours ouvert à la discussion.',
  linkedin: 'https://www.linkedin.com/in/ahmet-uzun-631905238',
  github: 'https://github.com/ahmetUz',
};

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
   fo : sa sculpture. 11 un cadeau, 12 des panneaux, 13 une commode, 14 un parapluie ; ou une forme plus simple, de 1 à 10,
        parmi celles du parcours, plus bas. Voir src/sculptures.js
   encre : enc et enb, ses deux couleurs ; acc, facultative, celle des détails de la sculpture ; css, celle du titre.
        Jamais de vert : voir sa réponse dans src/dialogue.js */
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
    fo: 11, // un cadeau : les chèques cadeaux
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
        'Ingénieur informatique full-stack pour Nesil France, spécialiste du montage de stands, depuis 2025.',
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
    fo: 12, // des panneaux : la signalétique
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
    fo: 13, // une commode, et ses tiroirs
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
      ['Son rôle', 'Ingénieur informatique full-stack .NET chez ESTER.'],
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
    fo: 14, // un parapluie : la couverture contre les marchés
    acc: [0.9, 0.9, 0.88],
    enc: [0.004, 0.17, 0.62], // le bleu et la nuit de leur logo
    enb: [0.006, 0.012, 0.045],
    css: '#0b5fa5',
    n: 4,
  },
];

/* SON PARCOURS se lit en faisant défiler, du début à aujourd'hui. À chaque étape, la sculpture d'à côté change.
   quand : les dates ; t : le lieu ; q : ce qu'il y a été, ou ce qu'il en a rapporté ; d : ce qu'il y a fait, en deux ou trois phrases
   projet : le nom d'un projet de la liste au-dessus. L'étape prend alors sa sculpture et ses couleurs, et un bouton l'ouvre
   sinon, comme pour un projet : deux couleurs, la couleur du titre (css) et la sculpture (fo) :
   1 maison, 2 oiseau, 3 arbre, 4 planète, 5 barres qui montent, 6 galets, 7 horloge, 8 matière qui bouge, 9 livre et jeune pousse, 10 le nombre 42 */
const PARCOURS = [
  {
    quand: '2018 – 2021',
    t: 'Le lycée',
    q: 'Tout commence par un bac général, maths et informatique.',
    d: 'Au lycée François Truffaut, avec la spécialité NSI : numérique et sciences informatiques.',
    fo: 9,
    enc: [0.03, 0.032, 0.04],
    enb: [0.35, 0.36, 0.38],
    css: '#2a2c31',
  },
  {
    quand: '2022 – 2026',
    t: 'École 42',
    q: 'Il en sort avec son titre d’expert en architecture informatique, RNCP niveau 7 (bac+5).',
    d: 'D’abord les fondations : C, C++, algorithmes, mémoire, réseaux. Puis l’IA : un réseau de neurones écrit de zéro, et un autre qui reconnaît les maladies d’une plante à ses feuilles.',
    fo: 10,
    enc: [0.9, 0.3, 0.02],
    enb: [0.8, 0.03, 0.24],
    css: '#b44300',
  },
  {
    quand: 'Sept. 2024 – avril 2026',
    t: 'Goodwave',
    q: 'Développeur full-stack sur UniCSE, la plateforme d’avantages des salariés.',
    d: 'Dans une équipe de six : la refonte, l’application mobile, puis le back-office, là où circule l’argent. Plus d’un million de salariés y ont leurs avantages.',
    projet: 'UniCSE',
  },
  {
    quand: 'Depuis 2025',
    t: 'Nesil France',
    q: 'Ingénieur informatique full-stack, de l’architecture à la mise en production.',
    d: 'Il a construit en autonomie l’application qui prépare leurs bons à tirer. Ce qui prenait environ deux heures ne prend plus que 10 à 20 minutes.',
    projet: 'Nesil France',
  },
  {
    quand: 'Aujourd’hui',
    t: 'ESTER',
    q: 'Ingénieur informatique full-stack .NET.',
    d: 'Il construit les outils que les équipes utilisent en interne : données de marché, calcul des prix, relation client.',
    projet: 'ESTER',
  },
];
const METHODE = [
  'D’abord, il écoute. Sans proposer de solution.',
  'Il redit le problème avec vos mots, jusqu’à ce que ce soit le bon.',
  'Il montre vite une première version, puis vous l’améliorez ensemble.',
];

/* SON TOUT PREMIER PROJET, caché : une goutte bizarre flotte dans le tunnel, à l'écart, et il nous y emmène (voir src/passe.js).
   an : l'année écrite au bout du voyage ; goutte : ce qu'il dit devant elle, avant de plonger ; arrivee : devant l'écran géant
   souvenir : ce qu'il en raconte quand la partie est finie ; battu : si on a battu le record d'Ahmet ; retour : une fois revenu ; trouve : la même chose, la première fois, quand il récupère la goutte ;
   encore : quand on revient jouer par le raccourci ; annule : si on renonce avant d'entrer dans le portail
   code : un vrai morceau de ce Tetris, écrit en C. C'est lui qu'on lit sur les murs du passé */
const PREMIER = {
  quand: 'Avril 2021',
  an: 2021,
  goutte: ['La toute première goutte. Je suis né dedans.', 'Elle se souvient de tout. Venez.'],
  arrivee: ['Avril 2021. Son tout premier projet.', 'Un Tetris, écrit en C. Allez-y, moi, je regarde.'],
  battu: 'Vous avez battu son record. Je ne lui dirai rien.',
  souvenir: [
    'C’est par ces petits carrés que tout a commencé.',
    'Il était encore au lycée. Moi, je n’existais pas.',
    'Depuis, il a fait bien plus grand. Mais c’est celui-là que je viens revoir.',
  ],
  retour: 'Vous êtes l’un des rares à l’avoir vu.',
  trouve: 'Vous êtes l’un des rares à l’avoir vu. Je le garde avec ses projets.',
  encore: 'Encore une partie ? Je regarde.',
  annule: 'Une autre fois, alors.',
  code: `int init_nom_hasard(void) { int nom_hasard = 2+ rand()%7; return nom_hasard; } Forme rotation(Forme f, int plateforme[][TAILLE_LIGNE]) { if(verif_forme_vide(f)) { fprintf(stderr,"La rotation ne peut être efféctué il n y a pas de forme !"); exit(EXIT_FAILURE); } f = verif_rotation( f, plateforme); int i; int tabx[3] = {f->x1, f->x2, f->x3}; int taby[3] = {f->y1, f->y2, f->y3}; int tmptabx[3] = {0}; int tmptaby[3] = {0}; if(f->nom_forme != 2 && f->nom_forme != 3) { for(i = 0; i < 3; i++) { if(taby[i] == f->yi + 1) { tmptabx[i] = f->xi + 1; } if(taby[i] == f->yi - 1) { tmptabx[i] = f->xi - 1; } if(tabx[i] == f->xi - 1) { tmptaby[i] = f->yi + 1; } if(tabx[i] == f->xi + 1) { tmptaby[i] = f->yi - 1; } if(tmptabx[i] == 0) { tmptabx[i] = f->xi; } if(tmptaby[i] == 0) { tmptaby[i] = f->yi; } tabx[i] = tmptabx[i]; taby[i] = tmptaby[i]; } f->x1 = tabx[0]; f->x2 = tabx[1]; f->x3 = tabx[2]; f->y1 = taby[0]; f->y2 = taby[1]; f->y3 = taby[2]; } if(f->nom_forme == 3) { if(tabx[2]== f->xi + 1 ) { f->y1 = f->yi - 2; f->y2 = f->yi - 1; f->y3 = f->yi + 1; f->x1 = f->x2 = f->x3 = f->xi; return f; } if(taby[2]== f->yi + 1) { f->x1 = f->xi - 2; f->x2 = f->xi - 1; f->x3 = f->xi + 1; f->y1 = f->y2 = f->y3 = f->yi; } } return f; } Forme verif_tombe(Forme f, int plateforme[][TAILLE_LIGNE]) { if(verif_forme_vide(f)) { return nouvelle_forme(); } if(plateforme[f->yi +1][f->xi] != 0 && plateforme[f->yi +1][f->xi] != f->nom_forme && plateforme[f->yi +1][f->xi] != 10) { f->tombe = false; } else if(plateforme[f->y1 +1][f->x1] != 0 && plateforme[f->y1 +1][f->x1] != f->nom_forme && plateforme[f->y1 +1][f->x1] != 10) { f->tombe = false; } else if(plateforme[f->y2 +1][f->x2] != 0 && plateforme[f->y2 +1][f->x2] != f->nom_forme && plateforme[f->y2 +1][f->x2] != 10) { f->tombe = false; } else if(plateforme[f->y3 +1][f->x3] != 0 && plateforme[f->y3 +1][f->x3] != f->nom_forme && plateforme[f->y3 +1][f->x3] != 10) { f->tombe = false; } return f; } Forme tombe(Forme f) { if(verif_forme_vide(f)) { return nouvelle_forme(); } if(f->tombe == false) { return f; } else { (f->yi)++; (f->y1)++; (f->y2)++; (f->y3)++; return f; } } int supression_ligne_ajout_score(Forme f, int plateforme[][TAILLE_LIGNE], int score) { int i, j; for( i = 1; i < TAILLE_COLONNE - 1; i++) { Bool sup = true; for( j = 1; j < TAILLE_LIGNE - 1; j++) { if(plateforme[i][j] == 0 || plateforme[i][j] == 10) { sup = false; } } if(sup == true) { score = score + 100; int col_sup = i; for( j = 1; j < TAILLE_LIGNE - 1; j++) { plateforme[col_sup][j] = 0; } for(i = col_sup; 1 < i; i--) { for( j = 1; j < TAILLE_LIGNE - 1; j++) { if(plateforme[i-1][j] != f->nom_forme && plateforme[i][j] != f->nom_forme ) { plateforme[i][j] = plateforme[i-1][j]; } } } } } return score; } int lvl(int score_joueur, int lvl_actu) { if(score_joueur > 1000) { lvl_actu = lvl_actu - 500; } if(score_joueur > 2500) { lvl_actu = lvl_actu - 100; } if(score_joueur > 5`,
};

/* LE MÊME, UNE FOIS TROUVÉ : il rejoint les projets, juste avant la goutte noire (voir src/trouvaille.js). Il s'écrit comme un projet.
   fo : 15, des pièces empilées. acc et acc2 : les couleurs des pièces unies */
const TROUVE = {
  t: 'Tetris',
  adr: 'Son tout premier projet',
  img: 'tetris',
  film: 'films/tetris.mp4',
  q: 'Par quoi commencer, quand on apprend à programmer ?',
  d: 'Ahmet, lui, a commencé par un Tetris. C’était en avril 2021, il était au lycée. Vous l’avez retrouvé au fond du tunnel.',
  chiffres: [
    ['1 654', 'lignes de C'],
    ['7 300', 'points, son record'],
  ],
  suite: [
    [
      'Ce qu’il y a dedans',
      [
        'Les sept pièces, celle qui arrive ensuite, et l’ombre qui montre où la pièce va tomber.',
        'Un score, et des pièces qui tombent de plus en plus vite.',
        'Un menu, une pause, et le record gardé dans un petit fichier texte.',
      ],
    ],
    [
      'Et ici',
      'C’est le même jeu. Son code a été repris fonction par fonction pour tourner dans votre navigateur, avec les mêmes règles et les mêmes petits défauts.',
    ],
  ],
  avec: ['C', 'SDL2'],
  fo: 15,
  enc: [0.86, 0.012, 0.2], // les couleurs de la goutte où il attendait
  enb: [0.95, 0.27, 0.012],
  acc: [0.95, 0.3, 0.014],
  acc2: [0.1, 0.014, 0.42],
  css: '#b0104f',
  n: 5,
};

/* vos propres réponses : si la question contient un de ces mots, il devient « v » et dit « d » */
const REPONSES = [
  {
    mots: ['cafe', 'the', 'tasse'],
    v: 'Café',
    d: 'Celui d’Ahmet est là-haut, sur son bureau. Encore chaud.',
  },
];

export { NOM, METIER, MAIL, AGENDA, AGENDA_CADRE, BIO, TARIF, TARIF_NOTE, OUTILS, SUR_LUI, DEVISE, ESPRIT, PROJETS, PARCOURS, METHODE, PREMIER, TROUVE, REPONSES };

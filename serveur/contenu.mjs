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
  'Ahmet Uzun est ingénieur informatique, expert en architecture (RNCP niveau 7). Son métier, c’est de simplifier le vôtre.';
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
const DEVISE = 'J’écoute, je comprends, et on crée ensemble.';

/* QUI EST-IL ? Un compagnon, pas Ahmet. Il n'a pas de nom, et il ne sait pas ce qu'il est. Il a seulement une hypothèse : il serait né du
   premier projet d'Ahmet, le Tetris caché dans le tunnel. Depuis, il récupère les problèmes, prend leur couleur, et les sculpte : ils deviennent des projets.
   Quand on arrive, il se tait, puis pose une seule question : ce qu'on veut savoir sur Ahmet. Ce qu'il est, il n'en parle que si on le lui demande.
   Partout sur le site, « je », c'est lui ; Ahmet, c'est « il ». Il ne le vante pas. Tout texte ajouté doit suivre cette histoire.

   COMMENT ON ÉCRIT ICI. Des phrases courtes et claires : la réponse d'abord. Jamais de deux-points dans un texte affiché.
   Un seul mot par idée : « problème », « message », « transmettre ». Le rendez-vous ne se propose que si on en parle */
const ESPRIT = {
  repos: 'Que voulez-vous savoir sur Ahmet\u00a0?', // sa seule phrase quand on arrive, et ce qui reste écrit ensuite
  bio: 'Ce que je suis, je ne le sais pas moi-même. Je crois que je suis né du premier projet d’Ahmet.', // seulement si on lui demande qui il est
  histoire: [
    'D’où je viens\u00a0? Je ne sais pas vraiment.',
    'Mais j’ai une hypothèse. Je serais né du premier projet d’Ahmet.',
    'Depuis, je récupère les problèmes. Et je prends leur couleur.',
    'Puis je les sculpte, et ils deviennent des projets.',
  ],
};

/* UN PROJET se montre deux fois : d'abord une fenêtre avec son site, puis la carte qu'on fait défiler.
   t : son nom ; etat : s'il ne continue pas (« arrêté »), écrit entre parenthèses à côté du nom
   adr : ce qu'on lit en haut de la fenêtre ; lien : son site, s'il est public
   img : le nom de sa capture dans src/images/projets/ (unicse.webp, .jpg ou .png). Sans capture, la fenêtre montre son nom
   film : une courte vidéo muette de la page, en boucle, dans films/. Elle recouvre la capture quand la fenêtre est ouverte
   La carte suit la méthode STAR : la situation, l'objectif, les actions, le résultat. Pas de phrase en « Ahmet a fait » : on va droit au fait
   debut : le titre de la première partie, si ce n'est pas « Situation »
   q : la situation, en une phrase, qu'on lit aussi sous la fenêtre ; d : la suite de la situation, si elle en a besoin
   suite : les parties d'après, dans l'ordre : [titre, texte] ou [titre, [liste]]
   chiffres : [le nombre, ce qu'il compte]. Ils se lisent sous « Résultat » : seulement ce qui a changé grâce au projet
   reperes : pareil, mais pour les chiffres d'avant le projet. Ils se lisent sous « Situation »
   aussi : ce que le chat sait en plus, et que la carte ne montre pas : son poste, l'accès, les détails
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
    q: 'UniCSE n’avait pas la main sur son ancienne plateforme.',
    d: 'Elle avait pourtant déjà ses clients, dont de grands comptes comme Amazon, SwissLife et l’IGESA.',
    reperes: [
      ['+1 000 000', 'de salariés'],
      ['+1 500', 'CSE, PME et collectivités'],
      ['+500 000', 'offres'],
    ],
    suite: [
      ['Objectif', 'Une plateforme qui lui appartient, une application mobile, et un back-office plus simple à gérer.'],
      [
        'Actions',
        [
          'Refonte de la plateforme, avec une API en NestJS hébergée sur AWS.',
          'Application mobile en Flutter.',
          'Back-office des parties sensibles, comme les chèques cadeaux, les réductions et la comptabilité.',
          'Rendez-vous avec les clients, pour comprendre leurs besoins.',
        ],
      ],
      ['Résultat', 'UniCSE a sa propre plateforme, son application mobile et un back-office refait.'],
    ],
    aussi: [
      'UniCSE réunit les avantages et les chèques cadeaux des CSE. Elle a fait appel à Goodwave pour cette refonte.',
      'Il y était développeur full-stack, chez Goodwave, de septembre 2024 à avril 2026, dans une équipe de six, avec des revues de code.',
      'Le back-office, en Next.js, gère aussi les comptes boutique et les rayons produits.',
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
    d: 'C’est l’épreuve que le client valide avant l’impression. Une erreur, et il faut réimprimer.',
    suite: [
      ['Objectif', 'Gagner du temps, limiter les erreurs, et permettre à tous les commerciaux de s’en charger.'],
      [
        'Actions',
        [
          'Application complète, avec un espace client et un back-office, de l’architecture à la mise en production.',
          'Dépôt des fichiers par le client, en taille réelle, même s’ils pèsent plusieurs Go.',
          'Mails, bon à tirer et archive de production créés automatiquement.',
          'Interface simple, pensée pour les commerciaux.',
        ],
      ],
      ['Résultat', 'La collaboration continue, avec de nouvelles fonctionnalités et d’autres projets en réflexion.'],
    ],
    chiffres: [
      ['2 h', 'avant'],
      ['10 à 20 min', 'aujourd’hui'],
    ],
    aussi: [
      'Il en est l’ingénieur informatique full-stack depuis 2025, et il a tout fait en autonomie. Nesil France est spécialiste du montage de stands.',
      'Un cahier des charges guidé, avec le budget et le catalogue Nesil. Le PDF de brief en sort tout prêt.',
      'Deux files de traitement convertissent les fichiers en arrière-plan, et reprennent seules en cas d’échec.',
      'La page d’accueil est ouverte à tous. L’application, elle, est réservée à Nesil et à ses clients.',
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
    etat: 'arrêté', // entre parenthèses, à côté du titre
    triste: true, // il ne s'est pas terminé : quand on l'ouvre, le géant a le regard triste
    adr: 'Projet personnel',
    img: 'lignum',
    film: 'films/lignum.mp4',
    q: 'Un client décrit son meuble avec ses mots. Combien va-\u2060t-\u2060il coûter\u00a0?',
    suite: [
      ['Objectif', 'Transformer cette phrase en meuble, pièce par pièce, puis en prix, pour les ateliers d’agencement sur mesure.'],
      [
        'Actions',
        [
          'IA qui traduit la demande en plan structuré, et choisit elle-même ses outils.',
          'Moteur de calcul pour le prix, sans passer par l’IA, de la plus petite pièce au meuble entier.',
          'Optimiseur qui range les pièces sur les panneaux, pour perdre moins de bois.',
          'Lecture des plans et des devis par l’IA, avec la page où elle a trouvé chaque cote.',
        ],
      ],
      [
        'Résultat',
        'Projet arrêté. Il y avait du potentiel, mais la charge de travail augmentait trop vite, sans les fonds ni le temps pour suivre. Il faut savoir s’arrêter au bon moment.',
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
    q: 'Des outils internes déjà là, à améliorer en continu.',
    d: 'ESTER conseille les entreprises et les investisseurs sur les taux et les devises.',
    suite: [
      ['Objectif', 'Comprendre le métier, améliorer chaque processus, et garder les données en interne.'],
      [
        'Actions',
        [
          'Échanges avec les consultants, pour comprendre leur métier.',
          'Amélioration des outils de données de marché et de calcul des prix, pour les swaps, les caps, les swaptions et le change.',
          'Modèles d’IA installés en interne, pour transcrire et résumer les appels en limitant les sorties de données.',
          'Compléments pour Excel, Outlook et PowerPoint, et tâches automatisées comme les rapports et les mails.',
        ],
      ],
      ['Résultat', 'Toujours en cours.'],
    ],
    aussi: [
      'Il y est ingénieur informatique full-stack .NET. La plupart des outils existaient déjà : il les fait évoluer.',
      'L’historique des données de marché, les courbes de taux, et les termsheets.',
      'Les outils du quotidien, pour la relation client, les congés et le suivi des temps.',
      'Le site est ouvert à tous. Les outils, eux, sont réservés aux équipes d’ESTER.',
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

/* SON PARCOURS se lit en faisant défiler, du plus récent au plus ancien. À chaque étape, la sculpture d'à côté change.
   accroche : pour une étape qui a son projet. Comme un titre de vidéo, elle donne envie de cliquer sur « Voir … ».
              Elle s'écrit en gros dans la carte, à la place de d ; la version texte et le chat, eux, gardent d
   aussi : ce que le chat sait en plus, et qui ne s'affiche pas
   quand : les dates ; t : le lieu ; q : ce qu'il y a été, ou ce qu'il en a rapporté ; d : ce qu'il y a fait, en deux ou trois phrases
   projet : le nom d'un projet de la liste au-dessus. L'étape prend alors sa sculpture et ses couleurs, et un bouton l'ouvre
   sinon, comme pour un projet : deux couleurs, la couleur du titre (css) et la sculpture (fo) :
   1 maison, 2 oiseau, 3 arbre, 4 planète, 5 barres qui montent, 6 galets, 7 horloge, 8 matière qui bouge, 9 livre et jeune pousse, 10 le nombre 42 */
const PARCOURS = [
  {
    quand: 'Aujourd’hui',
    t: 'ESTER',
    q: 'Ingénieur informatique full-stack .NET.',
    accroche: 'Coder pour la finance sans être financier.',
    d: 'Il fait évoluer les outils internes des équipes, des données de marché au calcul des prix.',
    projet: 'ESTER',
  },
  {
    quand: 'Depuis 2025',
    t: 'Nesil France',
    q: 'Ingénieur informatique full-stack, de l’architecture à la mise en production.',
    accroche: 'Comment deux heures de travail sont devenues 10\u00a0à\u00a020\u00a0minutes.',
    d: 'Deux heures de travail sont devenues 10 à 20 minutes.',
    projet: 'Nesil France',
  },
  {
    quand: 'Sept. 2024 – avril 2026',
    t: 'Goodwave',
    q: 'Développeur full-stack sur UniCSE, la plateforme d’avantages des salariés.',
    accroche: 'Un million de salariés, une équipe de six, une plateforme à refaire.',
    d: 'Dans une équipe de six, pour plus d’un million de salariés.',
    projet: 'UniCSE',
  },
  {
    quand: '2022 – 2026',
    t: 'École 42',
    q: 'Il en sort avec son titre d’expert en architecture informatique, RNCP niveau 7 (bac+5).',
    d: 'D’abord le C, les algorithmes et les réseaux. Puis l’IA, avec un réseau de neurones écrit de zéro.',
    aussi: 'Aussi le C++, la gestion de la mémoire, et un réseau de neurones qui reconnaît les maladies d’une plante à ses feuilles.',
    fo: 10,
    enc: [0.9, 0.3, 0.02],
    enb: [0.8, 0.03, 0.24],
    css: '#b44300',
  },
  {
    quand: '2018 – 2021',
    t: 'Le lycée',
    q: 'Tout a commencé par un bac général, maths et informatique.',
    d: 'Au lycée François Truffaut. Son tout premier projet date de là, et il est caché quelque part ici.',
    aussi: 'Spécialité NSI, numérique et sciences informatiques.',
    fo: 9,
    enc: [0.03, 0.032, 0.04],
    enb: [0.35, 0.36, 0.38],
    css: '#2a2c31',
  },
];
/* sa façon de travailler : pas de section pour elle, le géant le dit si on le lui demande */
const METHODE = 'Il écoute d’abord. Une première version arrive vite, puis vous l’améliorez ensemble.';

/* L'ATELIER : quand un visiteur parle d'un problème ou d'un projet, le géant se met en quatre. Un petit par étape, chacun avec son outil et sa couleur.
   La situation, le problème, l'impact, le résultat. On demande de quel projet il s'agit, jamais comment le construire : ça, c'est le travail d'Ahmet.
   On demande ce que le visiteur sait par coeur : son projet, ce qui coince aujourd'hui, ce que ça lui fait perdre, et ce que ça changerait si c'était réglé. Voir src/atelier.js.
   Une question se comprend du premier coup, et n'en pose qu'une. Son exemple montre quoi répondre.
   Avec l'IA, c'est elle qui pose les questions, avec les mots du visiteur. Celles d'ici servent à commencer, et quand l'IA ne répond pas.
   nom : écrit sous le petit, et dans le résumé ; ou : où on en est, quand on reprend
   demande : la question de l'étape ; encore : pour en savoir un peu plus ; idees : des réponses à toucher, pour se lancer. Courtes : sur un téléphone, il n'y a qu'une ligne
   outil : les mêmes, quand il vient améliorer un outil qui existe déjà. Ce qui n'y est pas ne change pas
   attend : ce qu'il dit pendant que le petit travaille ; fo : son outil (voir src/etabli.js)
   enc et enb : ses deux couleurs ; css : la même, pour le texte. Jamais de vert */
const ATELIER = {
  /* on ouvre « Votre problème » sans rien raconter : il demande ce qui nous amène.
     quoi : projet et outil, il se met en quatre ; renfort, deux questions, et le calendrier s'ouvre */
  ouvre: {
    demande: 'Je vous pose quelques questions, puis je transmets à Ahmet. Qu’est-ce qui vous amène\u00a0?',
    choix: [
      { t: 'Un projet à lancer', quoi: 'projet' },
      { t: 'Un outil à améliorer', quoi: 'outil' },
      { t: 'Un renfort dans l’équipe', quoi: 'renfort' },
    ],
  },
  // on lui a déjà raconté quelque chose : il demande seulement s'il peut continuer. Rien ne commence sans un oui
  invite: 'Je vous pose quelques questions pour bien comprendre, puis je transmets à Ahmet. On s’y met\u00a0?',
  oui_non: ['Oui, on y va', 'Pas maintenant'],
  champ_oui: 'Oui, ou racontez déjà', // dans la barre
  clone: 'Parfait, je me clone pour aller plus vite.', // c'est vrai : voir diviser(), dans atelier.js
  reclone: 'On reprend. Je me clone pour aller plus vite.',
  pas: 'Pas de souci. Je suis là si vous changez d’avis.',
  css: '#1c2fb8', // la carte de la fin, et ce qu'on y touche
  etapes: [
    {
      nom: 'Situation',
      ou: 'à votre projet',
      fo: 18, // un marteau
      demande: 'C’est quoi, votre projet\u00a0? Par exemple, « un outil pour gérer nos réservations ».',
      encore: 'Et ce serait pour qui, vos clients ou votre équipe\u00a0?',
      attend: 'Je m’y mets.',
      idees: ['Une appli', 'Un site', 'Un outil interne'],
      outil: {
        ou: 'à votre outil',
        demande: 'C’est quel outil\u00a0? Par exemple, « notre logiciel de commandes ».',
        encore: 'Et au quotidien, qui s’en sert\u00a0?',
        idees: ['Notre site', 'Notre appli', 'Un outil interne'],
      },
      enc: [0.72, 0.01, 0.22],
      enb: [0.97, 0.36, 0.3],
      css: '#b0104f',
    },
    {
      nom: 'Problème',
      ou: 'à ce qui coince aujourd’hui',
      fo: 16, // une loupe
      demande: 'Et aujourd’hui, vous faites comment\u00a0? Par exemple, « on note tout dans un tableau Excel ».',
      encore: 'Et c’est quoi, le plus pénible\u00a0?',
      attend: 'Je regarde de près.',
      idees: ['Sur Excel', 'Par mail', 'Rien n’existe'],
      outil: {
        demande: 'Et qu’est-ce qui coince avec\u00a0? Par exemple, « il rame, et on ressaisit tout à la main ».',
        encore: 'Et ça bloque à quel moment\u00a0?',
        idees: ['Il est lent', 'Il a vieilli', 'Il y a des bugs'],
      },
      enc: [0.012, 0.03, 0.42],
      enb: [0.3, 0.42, 0.95],
      css: '#1c2fb8',
    },
    {
      nom: 'Impact',
      ou: 'à ce que ça vous fait perdre',
      fo: 19, // une balance
      demande: 'Et ça vous fait perdre quoi\u00a0? Par exemple, « une journée par semaine ».',
      encore: 'À peu près combien, par semaine\u00a0?',
      attend: 'Je pèse chaque mot.',
      idees: ['Du temps', 'De l’argent', 'Des clients'],
      enc: [0.16, 0.01, 0.5],
      enb: [0.62, 0.3, 0.92],
      css: '#5a1aa8',
    },
    {
      nom: 'Résultat',
      ou: 'à ce que ça changerait',
      fo: 17, // une longue-vue
      demande: 'Et si c’était prêt demain, ça changerait quoi\u00a0? Par exemple, « l’équipe s’occupe des clients, pas des tableaux ».',
      encore: 'Et la première chose qui changerait, ce serait quoi\u00a0?',
      attend: 'Je regarde plus loin.',
      idees: ['Moins d’erreurs', 'On va plus vite', 'Plus de clients'],
      outil: { demande: 'Et si c’était réglé demain, ça changerait quoi\u00a0? Par exemple, « l’équipe s’occupe des clients, pas des tableaux ».' },
      enc: [0.86, 0.17, 0.01],
      enb: [0.97, 0.5, 0.05],
      css: '#b44300',
    },
  ],
  /* avant de transmettre, deux questions qu'on règle d'un doigt. Toutes leurs réponses se voient, et on peut aussi l'écrire. Déjà dit en route : il ne redemande pas.
     nom : écrit dans le résumé et dans le mail ; si : ce qu'il répond à « pourquoi ? » ou « c'est obligatoire ? » */
  rapides: [
    {
      nom: 'Délai',
      demande: 'Merci, j’ai bien compris. C’est pour quand\u00a0?',
      si: 'C’est pour qu’Ahmet s’organise. À peu près, ça suffit.',
      choix: ['Dès que possible', 'D’ici 3 mois', 'Rien ne presse'],
    },
    {
      nom: 'Budget',
      demande: 'Et côté budget, vous pensez à combien\u00a0? Même à la louche.',
      si: 'Le prix dépend du projet, et il se discute avec Ahmet. Votre idée l’aide à viser juste.',
      choix: ['Moins de 2\u00a0000\u00a0€', '2\u00a0000 à 10\u00a0000\u00a0€', 'Plus de 10\u00a0000\u00a0€', 'Je ne sais pas'],
    },
  ],
  champ_rapide: 'Ou avec vos mots', // dans la barre, quand toutes les réponses sont dessous
  /* il cherche quelqu'un pour son équipe : deux questions, puis le calendrier s'ouvre, et ses réponses partent avec le rendez-vous.
     nom : devant sa réponse, dans le message */
  renfort: {
    objet: 'Un renfort dans l’équipe.',
    questions: [
      { nom: 'Mission', demande: 'Pour travailler sur quoi\u00a0? Par exemple, « reprendre notre appli mobile, en Flutter ».', choix: ['Une appli', 'Un site', 'Un outil interne'] },
      { nom: 'Début', demande: 'Et à partir de quand\u00a0?', choix: ['Dès que possible', 'D’ici 3 mois', 'Rien ne presse'] },
    ],
    rdv: 'Le mieux, c’est d’en parler avec Ahmet. Choisissez un moment, je joins vos réponses.',
  },
  champ: ['Avec vos mots, même si c’est flou', 'Avec vos mots'], // dans la barre vide ; à droite, sur un petit téléphone
  note: ['C’est noté.', 'Je vois.', 'D’accord.', 'Bien reçu.'], // quand l'IA n'est pas là pour reformuler
  garde: 'Pas de souci, je garde vos mots.', // quand on le corrige
  sais_pas: 'Pas grave, vous le verrez avec Ahmet.', // « je ne sais pas » est une bonne réponse
  plus_tard: 'À voir avec Ahmet.', // et ce qui s'écrit alors dans le résumé
  // à la fin, le géant ressort de l'eau avec le projet dans la main
  tout: 'J’ai tout ce qu’il me faut. Je peux le transmettre à Ahmet\u00a0?',
  reponses: ['Oui', 'Je relis d’abord'],
  redemande: 'Je peux le transmettre à Ahmet\u00a0?', // après une correction
  non: 'Pas de souci, je le garde ici. Un mot à changer\u00a0? Dites-le-moi.',
  // la carte : le projet, et le mail du visiteur
  titre: 'Votre projet',
  mail: 'Votre mail, pour la réponse',
  envoyer: 'Envoyer à Ahmet',
  envoi: 'J’envoie…',
  corriger: 'Corriger',
  relire: ['Un mot à corriger\u00a0? Dites-le-moi', 'Un mot à corriger\u00a0?'], // dans la barre
  corrige: 'Dites-moi ce qui n’est pas juste',
  parti: { v: 'Transmis', d: 'Ahmet a votre projet. Il vous répondra par mail.' },
  // si le serveur ne répond pas : le même texte part de la messagerie du visiteur
  rate: 'Je n’arrive pas à joindre Ahmet d’ici. Envoyez-lui depuis votre messagerie, tout est déjà écrit.',
  messagerie: 'Ouvrir ma messagerie',
  objet: 'Mon projet, en quatre points',
  // l'IA remet au propre ce qu'il raconte. Ses phrases à lui partent aussi, avec la question à laquelle il répondait
  exact: 'Vos réponses partent aussi, mot pour mot.', // sur la carte
  mot_pour_mot: 'Ses réponses, mot pour mot', // dans le mail
  avant: 'Au départ', // ce qu'il a raconté avant la première question
  apres: 'En relisant', // et ce qu'il a changé à la fin
  bonjour: 'Bonjour Ahmet,\n\nVoici mon projet.',
  copier: 'Rien ne s’ouvre\u00a0? Copier le texte',
  copie: 'C’est copié. Collez-le dans un mail à ' + MAIL + '.',
  // quand on part, et quand on revient
  pause: 'On reprend quand vous voulez.',
  reprendre: 'Reprendre mon projet',
  transmettre: 'Transmettre mon projet',
};

/* SON TOUT PREMIER PROJET, caché : une goutte bizarre flotte dans le tunnel, à l'écart, et il nous y emmène (voir src/passe.js).
   an : l'année écrite au bout du voyage ; goutte : ce qu'il dit devant elle, avant de plonger ; arrivee : devant l'écran géant
   souvenir : ce qu'il en raconte quand la partie est finie ; battu : si on a battu le record, celui de sa mère ; retour : une fois revenu ; trouve : la même chose, la première fois, quand il récupère la goutte ;
   encore : quand on revient jouer par le raccourci ; annule : si on renonce avant d'entrer dans le portail
   code : un vrai morceau de ce Tetris, écrit en C. C'est lui qu'on lit sur les murs du passé */
const PREMIER = {
  quand: 'Avril 2021',
  an: 2021,
  goutte: ['Cette goutte, je la connais. Je crois que je suis né dedans.', 'Venez, on va voir.'],
  arrivee: ['Avril 2021. Son tout premier projet, un Tetris.', 'Le score max, c’est sa mère. Elle est trop forte.', 'Allez-y, essayez. Moi, je regarde.'],
  battu: 'Vous avez battu le record de sa mère. Je ne lui dirai rien.',
  souvenir: [
    'C’est par ces petits carrés que tout a commencé.',
    'Il était encore au lycée.',
    'Depuis, il en a fait d’autres. Mais c’est toujours celui-là que je viens revoir.',
  ],
  retour: 'Vous êtes l’un des rares à l’avoir vu.',
  trouve: 'Vous êtes l’un des rares à l’avoir vu. Je le garde avec ses projets.',
  encore: 'Encore une partie ? Je regarde.',
  annule: 'Une autre fois, alors.',
  code: `int init_nom_hasard(void) { int nom_hasard = 2+ rand()%7; return nom_hasard; } Forme rotation(Forme f, int plateforme[][TAILLE_LIGNE]) { if(verif_forme_vide(f)) { fprintf(stderr,"La rotation ne peut être efféctué il n y a pas de forme !"); exit(EXIT_FAILURE); } f = verif_rotation( f, plateforme); int i; int tabx[3] = {f->x1, f->x2, f->x3}; int taby[3] = {f->y1, f->y2, f->y3}; int tmptabx[3] = {0}; int tmptaby[3] = {0}; if(f->nom_forme != 2 && f->nom_forme != 3) { for(i = 0; i < 3; i++) { if(taby[i] == f->yi + 1) { tmptabx[i] = f->xi + 1; } if(taby[i] == f->yi - 1) { tmptabx[i] = f->xi - 1; } if(tabx[i] == f->xi - 1) { tmptaby[i] = f->yi + 1; } if(tabx[i] == f->xi + 1) { tmptaby[i] = f->yi - 1; } if(tmptabx[i] == 0) { tmptabx[i] = f->xi; } if(tmptaby[i] == 0) { tmptaby[i] = f->yi; } tabx[i] = tmptabx[i]; taby[i] = tmptaby[i]; } f->x1 = tabx[0]; f->x2 = tabx[1]; f->x3 = tabx[2]; f->y1 = taby[0]; f->y2 = taby[1]; f->y3 = taby[2]; } if(f->nom_forme == 3) { if(tabx[2]== f->xi + 1 ) { f->y1 = f->yi - 2; f->y2 = f->yi - 1; f->y3 = f->yi + 1; f->x1 = f->x2 = f->x3 = f->xi; return f; } if(taby[2]== f->yi + 1) { f->x1 = f->xi - 2; f->x2 = f->xi - 1; f->x3 = f->xi + 1; f->y1 = f->y2 = f->y3 = f->yi; } } return f; } Forme verif_tombe(Forme f, int plateforme[][TAILLE_LIGNE]) { if(verif_forme_vide(f)) { return nouvelle_forme(); } if(plateforme[f->yi +1][f->xi] != 0 && plateforme[f->yi +1][f->xi] != f->nom_forme && plateforme[f->yi +1][f->xi] != 10) { f->tombe = false; } else if(plateforme[f->y1 +1][f->x1] != 0 && plateforme[f->y1 +1][f->x1] != f->nom_forme && plateforme[f->y1 +1][f->x1] != 10) { f->tombe = false; } else if(plateforme[f->y2 +1][f->x2] != 0 && plateforme[f->y2 +1][f->x2] != f->nom_forme && plateforme[f->y2 +1][f->x2] != 10) { f->tombe = false; } else if(plateforme[f->y3 +1][f->x3] != 0 && plateforme[f->y3 +1][f->x3] != f->nom_forme && plateforme[f->y3 +1][f->x3] != 10) { f->tombe = false; } return f; } Forme tombe(Forme f) { if(verif_forme_vide(f)) { return nouvelle_forme(); } if(f->tombe == false) { return f; } else { (f->yi)++; (f->y1)++; (f->y2)++; (f->y3)++; return f; } } int supression_ligne_ajout_score(Forme f, int plateforme[][TAILLE_LIGNE], int score) { int i, j; for( i = 1; i < TAILLE_COLONNE - 1; i++) { Bool sup = true; for( j = 1; j < TAILLE_LIGNE - 1; j++) { if(plateforme[i][j] == 0 || plateforme[i][j] == 10) { sup = false; } } if(sup == true) { score = score + 100; int col_sup = i; for( j = 1; j < TAILLE_LIGNE - 1; j++) { plateforme[col_sup][j] = 0; } for(i = col_sup; 1 < i; i--) { for( j = 1; j < TAILLE_LIGNE - 1; j++) { if(plateforme[i-1][j] != f->nom_forme && plateforme[i][j] != f->nom_forme ) { plateforme[i][j] = plateforme[i-1][j]; } } } } } return score; } int lvl(int score_joueur, int lvl_actu) { if(score_joueur > 1000) { lvl_actu = lvl_actu - 500; } if(score_joueur > 2500) { lvl_actu = lvl_actu - 100; } if(score_joueur > 5`,
};

/* LE MÊME, UNE FOIS TROUVÉ : il rejoint les projets, juste avant l'étoile du bout (voir src/trouvaille.js). Il s'écrit comme un projet.
   fo : 15, des pièces empilées. acc et acc2 : les couleurs des pièces unies */
const TROUVE = {
  t: 'Tetris',
  adr: 'Son tout premier projet',
  img: 'tetris',
  film: 'films/tetris.mp4',
  debut: 'L’idée', // pas de méthode STAR ici : c'est un souvenir, on en rit
  q: 'Apprendre à coder en C. Autant commencer par un Tetris.',
  d: 'Avril 2021, encore au lycée. Vous l’avez retrouvé au fond du tunnel.',
  reperes: [
    ['1 654', 'lignes de C'],
    ['7 300', 'points, par sa mère'],
    ['1', 'PC retourné pour le retrouver'],
  ],
  suite: [
    ['Le code', 'Moche, mais c’est de l’art. La preuve, un morceau est gravé sur les murs, là où on joue.'],
    [
      'Ce qu’il y a dedans',
      [
        'Les sept pièces, la suivante, et l’ombre qui montre où ça va tomber.',
        'Un score, et des pièces qui accélèrent dès qu’on commence à y croire.',
        'Un menu, une pause, et le record gardé dans un fichier texte. On pouvait tricher, mais sa mère n’en a pas eu besoin.',
      ],
    ],
    ['Et ici', 'Le même jeu, repris fonction par fonction pour votre navigateur. Avec les mêmes bugs, par respect.'],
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

export { NOM, METIER, MAIL, AGENDA, AGENDA_CADRE, BIO, TARIF, TARIF_NOTE, OUTILS, SUR_LUI, DEVISE, ESPRIT, PROJETS, PARCOURS, METHODE, ATELIER, PREMIER, TROUVE, REPONSES };

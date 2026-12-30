/* ================= CE QU'IL COMPREND =================
   Pas d'intelligence artificielle ici (elle est dans dialogue.js et api/chat.mjs) : des règles, lues dans l'ordre, et un peu de tolérance aux fautes.
   comprendre('t dispo qand ?') rend {id:'rdv'} */
const plat = (s) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/œ/g, 'oe')
    .replace(/[’'`´]/g, ' ')
    .replace(/[!…;"«»]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
const ABR = {
  c: 'c est',
  koi: 'quoi',
  kwa: 'quoi',
  kel: 'quel',
  kelle: 'quelle',
  ki: 'qui',
  pk: 'pourquoi',
  pq: 'pourquoi',
  pkoi: 'pourquoi',
  pourkoi: 'pourquoi',
  slt: 'salut',
  bjr: 'bonjour',
  bsr: 'bonsoir',
  cc: 'coucou',
  mrc: 'merci',
  rdv: 'rendez vous',
  dispo: 'disponible',
  dispos: 'disponible',
  g: 'j ai',
  jai: 'j ai',
  ya: 'y a',
  kan: 'quand',
  qd: 'quand',
  kand: 'quand',
  ds: 'dans',
  stp: '',
  svp: '',
  cb: 'combien',
  cmb: 'combien',
  cmt: 'comment',
  tel: 'telephone',
  tu: 'tu',
  pb: 'probleme',
  bcp: 'beaucoup',
  site: 'site',
  tkt: '',
  ptdr: '',
  mdr: '',
  lol: '',
};
const COULEURS = {
  rouge: 350,
  rose: 325,
  fuchsia: 315,
  magenta: 315,
  violet: 272,
  mauve: 275,
  bleu: 232,
  indigo: 250,
  orange: 20,
  jaune: 34,
  dore: 34,
  or: 34,
  noir: -1,
  gris: -2,
  blanc: -3,
};
const FORMES = {
  maison: 1,
  boutique: 1,
  oiseau: 2,
  avion: 2,
  arbre: 3,
  plante: 3,
  planete: 4,
  saturne: 4,
  escalier: 5,
  graphique: 5,
  galet: 6,
  galets: 6,
  cairn: 6,
  horloge: 7,
  montre: 0,
};
/* les autres noms d'un outil */
const ALIAS = {
  cpp: 'C++',
  csharp: 'C#',
  langagec: 'C',
  net: '.NET',
  dotnet: '.NET',
  asp: 'ASP.NET',
  js: 'JavaScript',
  ts: 'TypeScript',
  node: 'Node.js',
  nest: 'NestJS',
  next: 'Next.js',
  postgres: 'PostgreSQL',
  postgre: 'PostgreSQL',
  mongo: 'MongoDB',
  torch: 'PyTorch',
  powerbi: 'Power BI',
  mssql: 'SQL Server',
  sql: 'PostgreSQL et SQL Server',
  cloudflare: 'Cloudflare R2',
  claude: 'API Claude',
  whisper: 'whisper.cpp',
  llama: 'llama.cpp',
};
const LISTE = OUTILS.flatMap(([, o]) => o),
  serre = (s) => plat(s).replace(/[^a-z0-9+#]/g, '');
/* un outil de sa liste, ou '' */
const saitFaire = (m) => LISTE.find((o) => serre(o) === m && m !== 'c') || ALIAS[m] || '';
const TECHNOS =
  'javascript typescript react vue angular svelte next nuxt node python django flask php laravel symfony wordpress shopify java kotlin swift flutter ruby rails go rust docker aws azure sql mysql postgres mongodb graphql figma photoshop three threejs webgl html css sass tailwind bootstrap unity cpp csharp gcp firebase electron arduino svelte remix kubernetes k8s terraform jenkins kafka elasticsearch spark tensorflow keras pandas numpy scala perl haskell elixir spring hibernate symfony jquery redux solidity blockchain sap salesforce oracle mariadb sqlite cobol matlab blender unreal git github gitlab linux'.split(
    ' ',
  );
/* les projets où il s'est servi d'un outil : « nest », « nestjs » et « nest.js » se valent */
function outilDe(m) {
  let nom = '';
  const ou = [];
  PROJETS.forEach((p, i) => {
    const o = p.avec?.find((o) => {
      const M = plat(o)
          .split(/[^a-z0-9+#]+/)
          .filter(Boolean),
        k = M.join('');
      return k === m || k === m + 'js' || (m.length > 2 && m !== 'api' && M.includes(m));
    });
    if (o) {
      nom ||= o;
      ou.push(i);
    }
  });
  return nom ? { nom, ou } : null;
}
/* calcul, sans eval : une petite grammaire suffit */
function calcul(t) {
  let s = ' ' + t.replace(/(\d),(\d)/g, '$1.$2').replace(/(\d) (?=\d{3}\b)/g, '$1') + ' ';
  s = s
    .replace(/racine (carree )?(de )?(\d+(\.\d+)?)/g, ' ($3)^0.5 ')
    .replace(/(\d+(\.\d+)?) ?(%|pour ?cents?) de (\d+(\.\d+)?)/g, ' $1/100*$4 ')
    .replace(/(\d) ?(fois|x|×|multiplie par) ?(?=[\d(])/g, '$1*')
    .replace(/ (divise par|sur|÷) /g, '/')
    .replace(/(\d) ?: ?(?=\d)/g, '$1/')
    .replace(/ plus /g, '+')
    .replace(/ moins /g, '-')
    .replace(/ au carre/g, '^2')
    .replace(/ au cube/g, '^3')
    .replace(/ (puissance|exposant) /g, '^')
    .replace(
      /\b(combien|font|fait|fais|ca|calcule|calculer|c est|quoi|egal|egale|est|le resultat de|resultat|tu peux|peux tu|et|donc)\b/g,
      ' ',
    )
    .replace(/[=?]/g, ' ')
    .replace(/\s+/g, '');
  if (!/^[\d.+\-*/()^]+$/.test(s) || !/\d[)]?[+\-*/^][(\-]?\d/.test(s)) return null;
  let i = 0;
  const n = () => {
      if (s[i] === '(') {
        i++;
        const v = a();
        if (s[i++] !== ')') throw 0;
        return v;
      }
      if (s[i] === '-') {
        i++;
        return -n();
      }
      const m = /^\d+(\.\d+)?/.exec(s.slice(i));
      if (!m) throw 0;
      i += m[0].length;
      return +m[0];
    },
    p = () => {
      const b = n();
      if (s[i] === '^') {
        i++;
        return Math.pow(b, p());
      }
      return b;
    },
    m = () => {
      let v = p();
      while (s[i] === '*' || s[i] === '/') {
        const o = s[i++],
          w = p();
        v = o === '*' ? v * w : v / w;
      }
      return v;
    },
    a = () => {
      let v = m();
      while (s[i] === '+' || s[i] === '-') {
        const o = s[i++],
          w = m();
        v = o === '+' ? v + w : v - w;
      }
      return v;
    };
  try {
    const v = a();
    if (i < s.length) return null;
    const mm = /(\d+(?:[.,]\d+)?) ?(?:%|pour ?cents?) de (\d+(?:[.,]\d+)?)/.exec(t),
      rq = /^\D*racine (?:carree )?(?:de )?(\d+(?:[.,]\d+)?)\D*$/.exec(t);
    if (mm) return { v, e: mm[1] + ' % de ' + mm[2] };
    if (rq) return { v, e: '√' + rq[1] };
    return {
      v,
      e: s
        .replace(/\^0\.5/g, '^½')
        .replace(/\*/g, ' × ')
        .replace(/\//g, ' ÷ ')
        .replace(/\+/g, ' + ')
        .replace(/(\d|\))-/g, '$1 − ')
        .replace(/\^2/g, '²')
        .replace(/\^3/g, '³')
        .replace(/\./g, ','),
    };
  } catch (e) {
    return null;
  }
}
/* distance d'édition, lettres inversées comprises */
function ecart(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return 9;
  let p = [],
    q = [...Array(b.length + 1).keys()],
    r;
  for (let i = 1; i <= a.length; i++) {
    r = [i];
    for (let j = 1; j <= b.length; j++) {
      r[j] = Math.min(q[j] + 1, r[j - 1] + 1, q[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1])
        r[j] = Math.min(r[j], p[j - 2] + 1);
    }
    p = q;
    q = r;
  }
  return q[b.length];
}
/* le moment demandé. « mardi à 16 h 30 » rend {j: 2, h: 16.5}, « demain matin » {dans: 1, part: [0, 12]}, « le 12 janvier » {le: [12, 0, null]},
   « la semaine prochaine » {sem: 1}, « fin janvier » {mois: [0, 21, 31]}, « mardi prochain » {j: 2, apres: 1}. null : on n'en a pas parlé */
const JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'],
  MOIS = ['janvier', 'fevrier', 'mars', 'avril', 'mai', 'juin', 'juillet', 'aout', 'septembre', 'octobre', 'novembre', 'decembre'],
  NOMBRES = { un: 1, une: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 7, 8: 7, dix: 10, quinze: 14, 15: 14 }, // « dans quinze jours » : deux semaines
  UN_MOIS = '(janv(?:ier)?|fevr?(?:ier)?|mars|avr(?:il)?|mai|juin|juil(?:let)?|aout|sept(?:embre)?|oct(?:obre)?|nov(?:embre)?|dec(?:embre)?)',
  LE_JOUR = new RegExp('\\b(\\d{1,2}|1er|premier) ' + UN_MOIS + '\\b(?: (20\\d\\d))?'),
  DANS_LE_MOIS = new RegExp('\\b(debut|mi|fin|en|courant|mois de|mois d) ' + UN_MOIS + '\\b');
const quand = (txt) => {
  const t = txt.replace(/([a-z])-(?=[a-z])/g, '$1 '), // « après-midi », « mi-janvier »
    // « dans 2 heures » n'est pas « à 2 heures »
    h = /(dans |pendant )?\b(\d{1,2}) ?(?:h|heures?|:(?=[0-5]\d))(?: ?([0-5]\d))?\b/.exec(t),
    j = JOURS.findIndex((d) => t.includes(d)),
    n = (x) => (/^(1er|premier)$/.test(x) ? 1 : +x),
    m = (x) => MOIS.findIndex((y) => y.startsWith(x)),
    ecrit = LE_JOUR.exec(t),
    chiffres = /(?:\b(?:le|du|au) |^)(\d{1,2})[/.-](\d{1,2})(?:[/.-](?:20)?(\d\d))?(?! ?h|[\d/])/.exec(t),
    nu = /\ble (\d{1,2}|1er|premier)\b(?! ?(?:h\b|heures?|euros?|%|[/.:-]\d))/.exec(t),
    le = ecrit
      ? [n(ecrit[1]), m(ecrit[2]), ecrit[3] ? +ecrit[3] : null]
      : chiffres && +chiffres[2] < 13 && !/24.7/.test(chiffres[0])
        ? [+chiffres[1], chiffres[2] - 1, chiffres[3] ? 2000 + +chiffres[3] : null]
        : nu
          ? [n(nu[1]), null, null]
          : null,
    dans = /\bdans (\d{1,2}|une?|deux|trois|quatre|cinq|six|sept|huit|dix|quinze) (jour|semaine)/.exec(t),
    nb = dans && (NOMBRES[dans[1]] || +dans[1]),
    mois = !le && DANS_LE_MOIS.exec(t);
  return {
    h:
      h && !h[1] && h[2] < 24
        ? +h[2] + (h[3] ? h[3] / 60 : 0)
        : /\bmidi\b/.test(t) && !/apres midi/.test(t)
          ? 12
          : null,
    j: j < 0 ? null : j,
    dans: /apres demain/.test(t)
      ? 2
      : /demain/.test(t)
        ? 1
        : /aujourd ?hui|ce (soir|matin|midi)|cet apres midi/.test(t)
          ? 0
          : dans?.[2] === 'jour'
            ? nb
            : null,
    le: le && le[0] > 0 && le[0] < 32 ? le : null,
    sem: dans?.[2] === 'semaine' ? nb : /\bsemaine (prochaine|pro|suivante|d apres|qui vient)\b/.test(t) ? 1 : /\bcette semaine\b/.test(t) ? 0 : null,
    mois: mois ? [m(mois[2]), ...({ debut: [1, 10], mi: [11, 20], fin: [21, 31] }[mois[1]] || [1, 31])] : null,
    part: /\bapres midi\b|\baprem\b/.test(t) ? [12, 18] : /\bmatin(ee)?\b/.test(t) ? [0, 12] : /\bsoir(ee)?\b|\bfin de journee\b/.test(t) ? [16.5, 24] : null,
    apres: j >= 0 && /\b(prochaine?|pro|suivant)\b/.test(t) && !/semaine/.test(t) ? 1 : null,
  };
};
/* « je cherche un dev pour mon site » raconte un besoin, pas une offre d'emploi */
const SON_PROJET = /\b(mon|ma|mes|notre|nos) (site|appli\w*|boutique|commerce|projet|logiciel|outil|idee|asso\w*|restaurant|magasin)\b/;
/* les règles, de la plus précise à la plus large */
const REGLES = [
  // sur Ahmet : ce qu'un recruteur ou un client demande. « il », « Ahmet » ou « vous » ; « tu », c'est le géant
  [
    'age_ahmet',
    /\b(quel age (a t il|a ahmet|il a|ahmet a|avez vous)|(il|ahmet|vous) (a|avez) quel age|son age|l age (d ahmet|de ton)|ahmet a combien d ans|il a combien d ans|(il|ahmet) est ne (quand|en))\b/,
  ],
  [
    'langues',
    /\blangues?\b|\b(il|ahmet|vous) (parle|parlez|comprend|comprenez|ecrit) (bien |couramment |t il )*(le |l |en )?(anglais|turc|francais|espagnol|arabe|allemand|italien)\b|\bparle t (il|ahmet)\b|\b(son|niveau (d |en |de )?|bon en |a l aise en )(l )?(anglais|turc)\b|\b(bilingue|trilingue)\b/,
  ],
  ['permis', /\b((le|un|son|ton|votre) permis|permis (b|de conduire)|(il|ahmet) (sait )?condui(t|re)|conduit il)\b/],
  ['telephone', /\b(telephone|numero|whatsapp|sms|portable)\b/],
  ['linkedin', /\blinkedin\b/],
  ['github', /\b(son|le|un|ton) github\b(?! du site)|^ github $|\bgithub d ahmet\b/],
  [
    'salaire',
    /\b(salaires?|remunerations?|pretentions?( salariales?)?|(il|ahmet) gagne|gagne t il)\b/,
  ],
  [
    'savoir_ia',
    /\b(il|ahmet|vous|sait il|connait|experience|competences?|travaille|integre[rz]?)\b.*\b(l ia|d ia|en ia|ia|intelligence artificielle|machine learning|deep learning|llm|rag|agents?|neurones?)\b|^ (machine learning|deep learning|llms?|rag|neurones?) $/,
  ],
  [
    'situation',
    /\b(cherch\w+|recherch\w+|besoin d) ?(un |une |des )?(dev|devs|developpeu\w+|ingenieurs?|profils?)\b|\b(il|ahmet|vous) (cherche|cherchez|recherche|recherchez|est a l ecoute|etes a l ecoute|est en poste)\b|\b(re)?cherche t (il|ahmet)\b|\best il (en poste|a l ecoute|ouvert|libre|recrutable)\b|\b(a l ecoute du marche|preavis|recruter|embaucher|embauche|recrutement|recrute)\b|\b(disponible|libre|ouvert) (pour|a) (un |une |des |du |de )?(nouve\w+ |autres? )?(cdi|cdd|poste|missions?|emploi|job|travail|opportunites?|projets?|alternance|stage|freelance|offres?|propositions?)\b|\b(un |une |des )(cdi|cdd|poste|missions?|offres?|opportunites?)\b.*\b(lui|pour ahmet|proposer|propose)\b|\b(proposer|propose) (a ahmet |lui )?(un |une |des )(cdi|cdd|poste|missions?|emploi|job|offre|travail)\b/,
  ],
  [
    'statut',
    /\b(freelance|independant|auto ?entrepreneur|micro ?entreprise|salarie|alternan(ce|t)|stagiaire|en stage|son statut|quel statut|type de contrat|quel contrat|portage)\b/,
  ],
  [
    'habite',
    /\b(il|ahmet) (habite|vit|reside|est base|est situe)\b|\bou (habite|vit|reside|est base|habitez|etes) (t )?(il|ahmet|vous)\b|\bou (il|ahmet) (habite|vit)\b|\b(sa ville|quelle (ville|region)|teletravail|remote|full remote|a distance|presentiel|sur site|se deplacer?|deplacements?|mobilite|localisation|base ou)\b/,
  ],
  [
    'poste',
    /\b(il|ahmet) (travaille|bosse) (ou|chez qui|pour qui|en ce moment|actuellement)\b|\b(ou|chez qui|pour qui) (travaille|bosse) (t )?(il|ahmet)\b|\b(son|quel est son) (poste|metier|travail|entreprise|job|employeur)( actuel)?\b|\b(il|ahmet) (fait|fais) quoi (dans la vie|comme (metier|travail|boulot)|en ce moment|actuellement)\b|\bque fait (il|ahmet)\b|\bemployeur\b/,
  ],
  [
    'atout',
    /\b(pourquoi (le |l |vous )?(choisir|prendre|embaucher|recruter|lui|engager|travailler avec)|(ses|quels? sont ses|quelles? sont ses|son|quel est son|vos) (points? forts?|qualites?|forces?|atouts?|valeur ajoutee|specialites?|principale? (force|qualite))|(il est|est il) (bon|fort|doue|competent|serieux|fiable|autonome)|qu est ce qui le (differencie|distingue)|il apporte quoi|que (peut|sait) il (faire|apporter))\b/,
  ],
  // son tout premier projet, caché : voir passe.js
  [
    'tetris',
    /\b(tetris|(un|le|ton|son|au|aux|des|les|ses) (mini )?jeux?|jouer|jouons|on joue|(son|le|ton|tout) premier (projet|jeu|programme|code|truc)|(remonter?|voyager?|voyage|retour) (le temps|dans le (temps|passe))|dans le passe|la goutte bizarre|goutte (originelle|d origine)|machine a remonter)\b/,
  ],
  ['bouh', /^ (bou+h*|boo+|surprise) $/],
  ['atchoum', /\b(atchou+m|atchoo+|eternue[rsz]?|enrhumee?)\b/],
  ['pluie', /\b(pleut|pleuvoir|pluie|averse|orage|meteo|quel temps)\b/],
  [
    'ciel',
    /\b(mode (clair|jour|light|blanc|sombre|dark|noir|nuit|auto)|light mode|dark mode|theme (clair|sombre|noir|blanc)|fais (qu il fasse |le |la )?(jour|nuit|matin|soir)|(qu il fasse|passe a|mets) (la |le )?(jour|nuit|matin|soir)|leve le soleil|couche le soleil|coucher de soleil|lever de soleil)\b/,
  ],
  [
    'ahmet',
    /\b((c est|qui est|c est qui|parles?z?( moi)? (d|de)|presente( moi)?|connais tu) (qui )?ahmet|qui est il|ahmet( uzun)? (c est qui|est qui|c est quoi)|parle moi de lui|a propos( de lui| d ahmet)?|(c est qui|qui est) (le dev|le developpeur|ce mec|ce gars))\b|^ (ahmet|ahmet uzun) $/,
  ],
  [
    'motif',
    /\bpourquoi\b.*\b(metiers?|travail|boulot|develop[a-z]*|dev|codes?|coder|site|ca)\b|\b(passions?|motivations?|motive|vocation|raison d etre|(il|tu|vous) (aime|aimes|aimez) (quoi|son metier|ton metier|ce metier))\b/,
  ],
  [
    'grand',
    /\b(tu es|t es|il est|es tu|est il|pourquoi|si|trop|aussi)\b.*\b(grande?|geante?|enorme|immense|grosse?|gros|courbe|voute|penche)\b|\buzun\b|\b(tu|il) (mesures?|fait|fais|pese|peses) combien\b/,
  ],
  [
    'humain',
    /\b(es tu|tu es|t es|vous etes|etes vous) (un |une |vraiment |bien )?(humaine?|vivante?|reel|vrai|vraie|une personne|quelqu un)\b/,
  ],
  [
    'ou_est',
    /\b(ou (est|es|se trouve|se cache) (il|ahmet|passe|le dev|le developpeur|le patron)|(il|ahmet) est ou|ahmet est (la|ici)|(t|tu|es) (es |tu )?ou ahmet|est ce qu (il|ahmet) est la|personne ici|tu es (tout )?seul|t es (tout )?seul)\b/,
  ],
  [
    'remonter',
    /\b(remonter?|remonte|la haut|sa chambre|son bureau|la chambre|le bureau|voir ahmet|ressortir|sors moi)\b/,
  ],
  ['eau', /\b(eau|flaques?|riviere|mouille|inonde)\b/],
  ['egout', /\b(egouts?|tuyaux?|canalisations?)\b/],
  ['murs', /\b(murs?|arches?|anneaux|accolades?|lettres|caracteres|symboles?|gravures?|pluie de lettres)\b/],
  [
    'coeur',
    /\b(je (t|vous) (aime|adore|kiffe)|coeurs?|love you|bisous?|calins?|epouse moi|amoureux|amoureuse)\b/,
  ],
  ['reponse42', /^ 42 $|\bsens de la vie\b/],
  ['page404', /^ ((erreur|error|page) )?404 $/],
  ['sudo', /\b(sudo|rm rf|chmod)\b/],
  ['monde', /^ (le monde|monde|world) $/],
  ['fete', /\b(fete|party|disco)\b/],
  ['secret', /\b(easter|eggs?|oeufs? de paques|secrets?|trucs? caches?|choses? cachees?)\b/],
  ['hasard', /\b(pile ou face|au hasard|aleatoire|lances?( |r )?(moi )?(un|le|les|des) des?\b|jette un de)/],
  [
    'rdv',
    /\b(rendez vous|disponibles?|disponibilites?|creneaux?|agenda|calendrier|planning|visio|se (voir|parler|rencontrer|capter|call))\b/,
  ],
  ['heure', /\b(quelle heure|l heure|heure (est il|il est))\b/],
  ['date', /\b(quel jour|quelle date|la date|on est (le )?combien|on est quel)\b/],
  [
    'age',
    /\b(quel age|ton age|votre age|tu as quel age|t as quel age|es tu ne quand|ne quand|date de naissance|anniversaire)\b/,
  ],
  [
    'histoire',
    /\b(raconte[szr]?( moi)?( une| ton| ta| votre| l| la)? ?(histoire|legende|vie)|(une|ton|son|votre|l|quelle est l) histoire|(ton|votre|son) origine|il etait une fois|d ou (tu |vous |il |elle |ca |c est )?(que tu )?(viens|venez|vient|sors|sortez|sort)|(tu|vous|il|elle|ca) (viens|venez|vient|sors|sortez|sort) d ou|(tu es|t es|es tu|il est|vous etes) ne|ta naissance)\b/,
  ],
  [
    'ia',
    /\b(es tu|tu es|t es|c est|vous etes|etes vous) (un |une |vraiment |bien )?(ia|robot|bot|chatbot|intelligence|gpt|claude|chatgpt)\b|\b(chatgpt|gpt|intelligence artificielle)\b/,
  ],
  ['vert', /\b(verte?s?|green)\b/],
  [
    'son_non',
    /\b((coupe|couper|arrete|enleve|stoppe|eteins|baisse)s? (moi )?(le |la |ce |cette )?(son|musique|bruit|volume)|silence|mute|tais toi|chut)\b/,
  ],
  [
    'son_oui',
    /\b((mets?|remets?|active|allume|rallume)s? (moi )?(le |la |du |de la )?(son|musique|bruit|volume))\b/,
  ],
  ['fenetre', /\b(soleil|lune|fenetres?|verriere|dehors|(lumiere|blanc|truc) au fond|au bout)\b/],
  ['eteins', /\b(eteins?|eteindre|eteint|coupe la (lumiere|lampe)|trop de lumiere)\b/],
  ['allume', /\b(allumes?|allumer|rallume|lumiere|lampe|il fait (trop )?(noir|sombre))\b/],
  [
    'danse',
    /\b(danses?|danser|bouge|remue|dance|fais (un truc|quelque chose|le fou|la fete)|amuse moi|surprends moi|etonne moi|epate moi)\b/,
  ],
  ['saute', /\b(sautes?|sauter|saut|jump|hop)\b/],
  ['chante', /\b(chantes?|chanter|chanson|chantonne|fredonne|siffle|dis quelque chose|parle)\b/],
  ['plonge', /\b(plonges?|plonger|cache toi|disparais|nage|nager|va te cacher)\b/],
  ['remonter', /\b(accueil|quitter?|sortir|retour|au debut|revenir|recommence)\b/],
  ['fermer', /^(ferme|fermer|ferme ca|ferme le|stop|annule|efface)$/],
  ['tete', /\b(tete|crane|visage|fissure|fele|felure|casse|cassee|brisee?|petales?|couronne|yeux)\b/],
  [
    'lieu',
    /\b(ou (on est|sommes nous|suis je|es tu|tu es|est on|vis tu|tu vis|tu habites|habites tu)|(on est|tu es|t es|tu vis|tu habites|c est) ou|cet endroit|tunnel|decor|ce lieu|grotte|univers)\b/,
  ],
  ['encre', /\b(encre|gouttes?)\b/],
  ['blanc', /\bpourquoi\b.*\bblanc\b/],
  [
    'auteur',
    /\b(qui (a|t a|vous a|as) (fait|cree|code|developpe|dessine|construit|invente|imagine)|(ton|votre) (createur|patron|maitre|chef|boss|papa|pere|auteur|inventeur)|l auteur|(le|la|du|ce|un) (developpeur|developpeuse|dev|createur)|a propos|qui est derriere|c est le site de qui|a qui est ce site)\b/,
  ],
  [
    'combien',
    /\bcombien (de |d |y a |il y a |as tu |tu as |t as |a )?.*\b(projets?|sites?|applis?|realisations?|clients?)\b/,
  ],
  [
    'tarif',
    /\b(tarifs?|prix|couts?|coutes?|couter|coutent|budget|devis|tjm|factures?|cher|chere|payer|paie)\b|\bcombien (ca|tu|vous|pour|il|prends|prend|demande)\b/,
  ],
  [
    'cv',
    /\b(parcours|cv|curriculum|experiences?|etudes?|etudie|ecoles?|lycee|formations?|diplomes?|carriere|depuis (quand|combien)|annees d)\b/,
  ],
  [
    'aide',
    /\b(aide|aider|help|que (sais|peux|peut|sait) tu|(tu|vous) (sais|peux|savez|pouvez) (faire )?quoi|qu est ce que (tu|vous) (sais|peux|savez|pouvez)|je (dis|demande|tape|fais|mets) quoi|quoi (faire|demander|dire|te demander)|comment (ca|tu|vous) (marche|marches|fonctionne|fonctionnes|fonctionnez)|ca (marche|sert) (comment|a quoi)|tu sers a quoi|a quoi (tu sers|sers tu|ca sert)|ca sert a|je te demande quoi|te (poser|demander) quoi)\b/,
  ],
  [
    'code',
    /\b(code source|le code|ton code|ce code|github du site|comment (c est|tu es|t es|est|ca a ete|as tu ete|tu as ete) (fait|fabrique|code|cree|construit|developpe)|(c est|tu es|t es) (fait|code|developpe|programme) (en|avec|comment|sur)|fait (avec|en|comment) ?(quoi|quel|quelle)?|quelle taille|combien (tu )?peses?|poids|moteur|animation)\b/,
  ],
  [
    'methode',
    /\b(methodes?|process|processus|etapes|comment (tu |vous |il |on |elle |ca )?(travaille|travailles|travaillez|bosse|bosses|procede|procedes|se passe|se deroule)|ca se passe comment|deroule|facon de travailler|maniere de travailler)\b/,
  ],
];
const FLOUES = [
  [
    'contact',
    /\b(mail|mails|email|e mail|contact|contacts|contacter|joindre|adresse|telephone|numero|linkedin|github|reseaux?|instagram|ecrire|message)\b/,
  ],
  [
    'outils',
    /\b(technos?|technologies?|stack|langages?|frameworks?|outils?|competences?|maitrises?|connais|connait|connaissez|sais (tu )?(coder|faire du|utiliser)|sait (il )?(coder|faire)|utilises?)\b/,
  ],
  [
    'projets',
    /\b(projets?|realisations?|travaux|boulot|creations?|portfolio|sites?|applis?|applications?|oeuvres?|exemples?|references?|qu as tu (fait|cree)|t as fait quoi|tu as fait quoi|montre)\b/,
  ],
  ['rdv', /\b(quand|horaires?|appel|appeler|rencontrer|demain|lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche)\b/],
  ['probleme', /\b(collaborer|collaboration|collaborons|collabore|partenariat|partenaire|(travailler|travaillons|bosser) (ensemble|avec (vous|toi|lui|ahmet|nous)))\b/],
  [
    'mission',
    /\b(recrut[a-z]*|embauch[a-z]*|freelance|mission|poste|cdi|cdd|stage|alternance|travailler (avec|ensemble)|collaborer|collaboration|dispo(nible)? pour)\b/,
  ],
  ['blague', /\b(blagues?|drole|fais moi rire|humour|rigole)\b/],
  [
    'qui',
    /\b((tu|vous) (fais|faites) quoi|que (fais tu|faites vous)|qu est ce que (tu es|c est|vous etes)|qui (es|est|etes|tu|vous|suis)|(tu es|t es|tes|c est|vous etes|es) (qui|quoi)|quoi ca|ton nom|votre nom|t appelles?|vous appelez|ton prenom|(ton|son|l) histoire|d ou|tu viens|tu sors|es tu|bonhommes?|personnages?|creature|monstre|fantome|animal|bestiole|esprit|ame|toi)\b/,
  ],
  ['ca_va', /\b(ca va|cava|comment (tu )?vas|la forme|bien ou bien|quoi de neuf)\b/],
  ['merci', /\b(merci|thanks|thank you|sympa|gentil)\b/],
  [
    'compliment',
    /\b(bravo|beau|belle|mignon|mignonne|magnifique|genial|geniale|incroyable|j aime|j adore|joli|jolie|super|top|cool|stylee?|trop bien|excellent|wow|waouh|fort)\b/,
  ],
  ['bug', /\b(bugs?|bugue|bugge|bogue)\b/],
  [
    'insulte',
    /\b(nul|nulle|moche|bete|idiot|con|connard|merde|debile|stupide|degage|laid|pourri|chiant|bouffon|ta gueule|tg)\b/,
  ],
  ['bye', /\b(au revoir|a bientot|bye|ciao|adieu|bonne (journee|soiree|nuit)|a plus|tchao)\b/],
  ['anglais', /\b(english|anglais|anglaise|do you|what|who|hello how|speak)\b/],
];
const BESOIN =
  /\b(j ai (un |des |une |plein |trop |du |enormement )?(d )?(projets?|problemes?|besoin|soucis?|idees?|mal|envie)|je (cherche|voudrais|souhaite|souhaiterais|aimerais|dois|galere|perds|passe|reve|recopie|vends|gere|lance|monte|n arrive|ne (trouve|sais|peux|vois|comprends)|n ai)|je veux (un|une|que|creer|faire|lancer|refaire|avoir|automatiser)|il (me|nous) faut|on (a besoin|cherche|veut|voudrait|aimerait|perd|galere|n arrive|passe|recopie)|nous (avons|cherchons|voulons|perdons|sommes|voudrions)|mon (site|appli|application|client|equipe|entreprise|projet|probleme|commerce|magasin|restaurant|association|chef|stock)|ma (boite|boutique|societe|startup|page|clientele|compta)|mes (clients|ventes|equipes|mails|commandes|employes|factures|stocks|chiffres|donnees)|notre|nos|personne ne|plus personne|impossible de|problemes?|bloquee?|besoins?|soucis?)\b/;
/* il dit clairement qu'il a un projet, une idée ou un problème, ou qu'il veut collaborer : le géant lui propose ses questions tout de suite, sans demander à l'IA (voir atelier.js).
   « Mon site est lent », « je perds deux heures par jour » : là, c'est l'IA qui tranche */
const A_LUI = '(j ai|j aurais|on a|on aurait|nous avons|nous aurions) ',
  UN_ = '(un |une |des |d autres |deux )(petite?s? |grosse?s? |gros |nouve\\w+ |autres? |vrai )*',
  // « j'ai un projet », « on a une idée d'appli », et tout ce qui suit
  IL_A = [
    new RegExp(`^${A_LUI}${UN_}(projets?|idees?)\\b`),
    // un problème, tout court, ou avec quelque chose qu'un outil peut aider
    new RegExp(`^(${A_LUI})?${UN_}(problemes?|soucis?)( (avec|sur|dans) (mon|ma|mes|notre|nos) (site|appli\\w*|outils?|logiciels?|boutique|commerce|entreprise|boite|projet|clients?|stocks?|factures?|devis|commandes?|mails?|excel|tableaux?|planning|donnees)\\b.*)?$`),
    /\b(reprendre|transmettre|envoyer|raconter|(vous |te )?parler de) (mon|notre) (projet|probleme|idee)\b/,
  ],
  IL_VEUT = [
    // « un projet », « une idée d'appli »
    new RegExp(`^${UN_}(projets?|idees?)( (d |de |pour |a |qui |sur |web|informatique|perso|pro).*)?$`),
    // « je voudrais créer un site », « il nous faut un outil », « besoin d'une appli »
    /\b(je (voudrais|veux|souhaite\w*|aimerais|cherche)|j (aimerais|ai (envie|besoin)|aurais (envie|besoin))|on (voudrait|veut|aimerait|cherche|a besoin)|nous (voudrions|voulons|souhaitons|aimerions|cherchons|avons besoin)|il (me|nous) (faut|faudrait)|^besoin)\b.*\b(cree\w*|faire faire|realiser|lancer|developper|refaire|construire|automatiser|moderniser|(un|une|mon|ma|notre|nos|mes) (\w+ )?(sites?|appli\w*|outils?|logiciels?|boutique|projets?))\b/,
    // « une appli pour mes clients », « projet de site », « une refonte »
    new RegExp(`^(${UN_}(site|appli|application|logiciel|outil|plateforme|boutique|chatbot|saas|mvp|prototype)|(${UN_})?refonte|(nouveau )?projet (d|de|pour|web|mobile|digital|informatique))\\b`),
    // « créer un site », « refaire notre appli », « automatiser mes devis »
    /^((creer|refaire|faire( faire)?|developper|lancer|monter|construire|realiser|concevoir|ameliorer) (un|une|mon|ma|notre|nos|mes) (\w+ )?(sites?|appli\w*|outils?|logiciels?|boutique|plateforme|chatbot|saas|mvp)|automatiser|digitaliser|numeriser|moderniser)\b/,
  ],
  // il parle d'Ahmet, d'un poste ou d'un rendez-vous : ce n'est pas un projet à lui
  PAS_LE_SIEN = /\b(ses|son|sa|ton|tes|votre|vos|ce|lui|ahmet|rendez vous|poste|cdi|cdd|stage|alternance|equipe|recrut\w+|embauch\w+|voir|jouer)\b/,
  // le nom d'un de ses projets, sauf si on parle des siens à soi : « un site pour ma menuiserie »
  UN_DES_SIENS = (u) => !/\b(mon|ma|mes|notre|nos)\b/.test(u) && PROJETS.some((p) => [plat(p.t), ...(p.mots || [])].some((m) => ` ${u} `.includes(` ${m} `))),
  /* « projet », « un souci », « on collabore ? », « travailler avec vous » : il le dit, et c'est tout.
     On retire les mots qui le disent, puis ceux qui n'ajoutent rien : il ne doit rien rester. « Projets », « ses projets », « le projet » : ce sont ceux d'Ahmet */
  ENSEMBLE_ = /\b((collab|collaboration|collaborer|collaborons|collabore)( avec (vous|toi|lui|ahmet|nous|moi))?|s associer|partenariats?|partenaire|mission|prestation|prestataire|proposition|opportunite|(travailler|travaillons|travaille|bosser|bossons|bosse|associer|associons) (ensemble|avec (vous|toi|lui|ahmet|nous|moi)))\b/,
  LE_SIEN_ = /\b(projet|problemes?|soucis?|idees?|besoins?|difficultes?|galeres?|defis?|challenges?|demande|bloquee?s?|coincee?s?)\b/,
  DE_TROP = new Set(
    'je j on nous vous te t m me s moi un une des du de d mon ma mes notre nos ai a avons aurais aurait aurions suis sommes est serait veux veut voulons voudrais voudrait voudrions souhaite souhaiterais souhaitons aimerais aimerait aimerions cherche cherchons propose proposer proposons parler parlons discuter confier soumettre faire lance lancer demarrer commencer monter creer avoir peut peux pouvons pourrait pourrais pourrions possible envie aide coup main pour avec ensemble comment ce qu que y nouveau nouvelle petit petite gros grosse autre vrai super beau belle futur future eventuel eventuelle bonjour bonsoir salut hello svp stp merci si et'.split(' '),
  ),
  aPeineDit = (t) => {
    const u = t.replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim(),
      v = [ENSEMBLE_, LE_SIEN_].reduce((s, r) => s.replace(new RegExp(r.source, 'g'), ' '), u);
    return (
      v !== u &&
      !/^(tu|te|vous (?!confier|proposer|parler|soumettre))\b/.test(u) &&
      v.split(' ').every((m) => !m || DE_TROP.has(m)) &&
      (!/\?\s*$/.test(t) || ENSEMBLE_.test(u) || /\b(je|j|on|nous|mon|notre)\b/.test(u)) // « une idée ? » lui en demande une
    );
  },
  projetNet = (t) => {
    const u = t.replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
    return IL_A.some((r) => r.test(u)) || aPeineDit(t) || (!/\?\s*$/.test(t) && !PAS_LE_SIEN.test(u) && IL_VEUT.some((r, i) => r.test(u) && (i < 2 || !UN_DES_SIENS(u))));
  };
const VOCAB = [
    ...new Set(
      (
        REGLES.concat(FLOUES)
          .map((r) => r[1].source)
          .join(' ') +
        ' ' +
        Object.keys(COULEURS).join(' ') +
        ' ' +
        Object.keys(FORMES).join(' ') +
        ' ' +
        TECHNOS.join(' ')
      )
        .replace(/\\b|\\/g, ' ')
        .replace(/([a-z]+)([a-z])\?/g, '$1 $1$2 ')
        .match(/[a-z]{4,}/g),
    ),
  ],
  CONNUS = new Set([
    ...VOCAB,
    ...'avec sans pour dans plus moins faire fait cette votre notre leur leurs elle nous vous mais tres bien tout tous toute toutes autre autres entre quel quelle quels quelles sont etre avoir peut peux veux veut dire dois doit rien chez comme alors donc aussi encore jamais toujours beaucoup petit petite grand grande gros grosse avant apres sous vers mettre mets prendre prends donne donner change changer deviens devient passe transforme temps jour jours fois chose choses gens gros bonne suis'.split(
      ' ',
    ),
  ]);
const corriger = (t) =>
  t
    .split(' ')
    .map((m) => {
      if (m.length < 4 || CONNUS.has(m) || /\d/.test(m)) return m;
      const max = m.length > 7 ? 2 : 1;
      let b = m,
        e = max + 1;
      for (const v of VOCAB) {
        const d = ecart(m, v, max);
        if (d < e) {
          e = d;
          b = v;
        }
      }
      return b;
    })
    .join(' ');
function regles(t, brut) {
  const n = t.split(' ').length,
    q =
      /\?/.test(brut) ||
      /^(qui|que|quoi|quel|quelle|quels|quelles|ou|quand|comment|combien|pourquoi|est ce|qu est|c est (quoi|qui)|tu|t|vous|es tu|peux|sais|montre|as tu|a quoi|d ou|il est)\b/.test(
        t,
      );
  const c = calcul(t);
  if (c) return { id: 'calcul', arg: c };
  const u =
    ' ' +
    t
      .replace(/[^a-z0-9+# ]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim() +
    ' ';
  for (const r of REPONSES)
    if (r.mots.some((m) => u.includes(' ' + m + ' ')) && n < 9) return { id: 'perso', arg: r };
  const recit = !q && n >= 5 && BESOIN.test(u);
  // une couleur ou une forme demandée
  const vc =
    /\b(deviens?|devient|mets|passe|change|couleurs?|colore|transforme|fais|sois|prends|dessine|montre|en)\b/.test(
      u,
    );
  if (/\b(verte?s?|green)\b/.test(u) && (vc || n < 4)) return { id: 'vert' };
  if (vc || n < 3) {
    for (const k in COULEURS)
      if (new RegExp('\\b' + k + 'e?s?\\b').test(u) && !(k === 'noir' && /il fait/.test(u)))
        return { id: 'couleur', arg: k };
    if (/\b(couleurs?|colore)\b/.test(u)) return { id: 'couleur', arg: null };
  }
  if (!recit && (vc || n < 4))
    for (const k in FORMES)
      if (FORMES[k] && new RegExp('\\b' + k + 's?\\b').test(u)) return { id: 'forme', arg: k };
  // le nom d'un projet, ou un autre de ses noms
  const p = PROJETS.findIndex((p) => {
    if (p.mots?.some((m) => u.includes(' ' + m + ' '))) return true;
    const w = plat(p.t)
      .split(' ')
      .filter((m) => m.length > 3);
    return (
      w.length && w.every((m) => u.split(' ').some((x) => x === m || (x.length > 4 && ecart(x, m, 1) <= 1)))
    );
  });
  if (p >= 0) return { id: 'projet', arg: p };
  // « il est dispo mardi pour une mission ? » demande un moment, pas une situation
  const moment = quand(t),
    date_ = /\b(quand|creneaux?|rendez vous)\b/.test(u) || [moment.h, moment.j, moment.dans, moment.le, moment.sem].some((x) => x != null);
  for (const [id, r] of REGLES)
    if (r.test(u) && !(id === 'situation' && (date_ || SON_PROJET.test(u)))) {
      if (
        recit &&
        !(
          ['rdv', 'heure', 'date', 'situation'].includes(id) ||
          (id === 'tarif' && /\b(tarifs?|(un|le|son|votre) devis|tjm|combien)\b/.test(u)) // « recopier des devis » raconte un problème
        )
      )
        break;
      return { id, arg: id === 'rdv' ? quand(t) : null };
    }
  // « le 12 janvier à 14 h », « la semaine prochaine » : un moment, tout seul, demande un rendez-vous
  if (!recit && (moment.le || moment.sem != null || (moment.mois && /\blibre\b/.test(u))) && !/\b(nee?|naissance|anniversaire|depuis)\b/.test(u)) return { id: 'rdv', arg: moment };
  const T_ = u.trim().split(' '),
    // « sql server », « power bi » : deux mots collés passent avant un seul
    tk =
      T_.map((m, i) => m + (T_[i + 1] || '')).find((m) => m.length > 4 && LISTE.some((o) => serre(o) === m)) ||
      T_.find((m) => TECHNOS.includes(m) || saitFaire(m) || outilDe(m));
  if (tk && !recit) return { id: 'techno', arg: tk };
  if (BESOIN.test(u) && !(q && /\b(tes|ton|vos|votre|ta)\b/.test(u))) return { id: 'probleme' };
  for (const [id, r] of FLOUES) if (r.test(u) && !(id === 'probleme' && /\b(il|elle)\b/.test(u))) return { id, arg: id === 'rdv' ? quand(t) : null };
  return null;
}
/* sans accent, sans abréviation : « c koi » devient « c est quoi » */
const deplier = (brut) =>
  plat(brut)
    // « c++ » et « c# » ne sont pas « c'est »
    .replace(/\bc ?\+\+/g, 'cpp')
    .replace(/\bc ?#|\bc ?sharp\b/g, 'csharp')
    .replace(/\b(langage|en|du|le) c(?= ?([?.,]|$|et |ou ))/g, '$1 langagec')
    .split(/([^a-z0-9]+)/)
    .map((m) => ABR[m] ?? m)
    .join('')
    .replace(/\bc est est\b/g, 'c est')
    .replace(/\bj ai ai\b/g, 'j ai')
    .replace(/\bt (es|as|a|appelles?)\b/g, 't $1')
    .replace(/\bt (disponible|qui|ou|quoi)\b/g, 't es $1')
    .replace(/-/g, (m, i, s) => (/\d ?$/.test(s.slice(0, i)) ? '-' : ' '))
    .replace(/\s+/g, ' ')
    .trim();
function comprendre(brut) {
  let t = deplier(brut);
  if (!/[a-z0-9]/.test(t))
    return /[❤♥💕💖💘🥰😘]/u.test(brut)
      ? { id: 'coeur' }
      : /[😍👏🔥]/u.test(brut)
        ? { id: 'compliment' }
        : /[🌧☔🌦]/u.test(brut)
          ? { id: 'pluie' }
          : /👋/u.test(brut)
            ? { id: 'salut' }
            : /\?/.test(brut)
              ? { id: 'aide' }
              : { id: 'vide' };
  if (/^(oui|ouais|ok|okay|yes|vas y|d accord|volontiers|go|carrement|bien sur)\W*$/.test(t))
    return { id: 'oui' };
  if (/^(non|nan|nope|no|laisse|pas maintenant)\W*$/.test(t)) return { id: 'non' };
  const s = /^(bonjour|bonsoir|salut|hello|hey|hi|coucou|yo|wesh|allo)\b[ ,.!]*/.exec(t);
  if (s) {
    const r = t.slice(s[0].length).replace(/^(ahmet|toi|a toi|tout le monde)\b[ ,.!]*/, '');
    if (!/[a-z0-9]{2}/.test(r) || (/^(ca va|cava)?\W*$/.test(r) && !r)) return { id: 'salut' };
    t = r;
  }
  if (projetNet(t)) return { id: 'probleme', net: true };
  let r = regles(t, brut);
  const n = t.split(' ').length;
  if (!r && n < 9) {
    r = regles(
      corriger(
        t
          .replace(/[?.,!]/g, ' ')
          .replace(/\s+/g, ' ')
          .trim(),
      ),
      brut,
    );
    if (r) r.devine = true; // compris en corrigeant une faute : moins sûr
    if (/^(remonter|son_non|son_oui)$/.test(r?.id)) r = null; // on ne quitte pas la scène sur une devinette
  }
  if (r) return r;
  return !/\?/.test(brut) && n >= 6 ? { id: 'probleme' } : { id: 'inconnu' };
}

/* ---- a-t-il tout compris ? ----
   Un mot-clé ne suffit pas : « ses langues » demande ses langues, « quelle langue il préfère » demande autre chose.
   On retire ce que la règle a reconnu, puis les mots qui ne changent rien. S'il en reste un, la réponse toute faite tomberait peut-être à côté : c'est pour l'IA */
const desMots = (s) => new Set(s.split(' ')),
  BANALS = desMots(
    'le la les l un une des du de d son sa ses ton ta tes votre vos il ahmet uzun vous tu toi moi je j me m s se est es etes c ce que qu quel quelle quels quelles sont a as ai avez t y voir vois montre montrer montrez ouvre ouvrir affiche donne donner donnez veux voudrais peux peut puis pouvez savoir avoir stp svp plait alors euh sinon et',
  ),
  FAIRE = 'fais fait faire encore pour nous un peu hop',
  EN_PLUS = {
    outils: 'utilise utilisent utiliser technique techniques tous principaux quoi avec',
    habite: 'ou dans quelle ville region',
    langues: 'parle parler parlees combien',
    age_ahmet: 'ans',
    permis: 'conduire voiture',
    telephone: 'appeler tel',
    salaire: 'combien quoi',
    statut: 'actuel actuellement en ce moment',
    contact: 'comment contacter par lui prendre',
    projets: 'tous toutes autres faits',
    cv: 'professionnel complet',
    rdv: 'rendez vous dispo disponible libre prendre reserver on peut se parler appel visio call meet reunion ca va possible serait etre pour vers entre au plutot non oui ok heure heures h midi matin matinee soir soiree apres aprem demain prochain prochaine semaine jour jours mois debut fin mi courant en dans cette suivant suivante quand 1er premier',
    couleur: 'deviens devient mets passe change couleur couleurs colore transforme fais sois prends en',
    forme: 'deviens devient mets passe change transforme fais sois prends dessine en forme',
    techno: 'connait connaissez connais sait savez utilise utilisez utiliser maitrise maitrisez deja coder code en fait faites faire du bien',
    compliment: 'trop tres vraiment c est ca',
    merci: 'beaucoup bien a c',
    danse: FAIRE,
    saute: FAIRE,
    chante: FAIRE,
    plonge: FAIRE,
    pluie: FAIRE,
    fete: FAIRE,
  };
for (const k in EN_PLUS) EN_PLUS[k] = desMots(EN_PLUS[k]);
function resteAComprendre(r, q) {
  let u = ` ${deplier(q).replace(/[^a-z0-9+# ]/g, ' ').replace(/\s+/g, ' ').trim()} `;
  const tout = u;
  for (const [id, x] of REGLES.concat(FLOUES)) if (id === r.id) u = u.replace(new RegExp(x.source, 'g'), ' ');
  const nom =
    r.id === 'techno'
      ? serre(r.arg + ' ' + (saitFaire(r.arg) || '') + ' ' + (outilDe(r.arg)?.nom || ''))
      : r.id === 'projet'
        ? serre(plat(PROJETS[r.arg].t) + ' ' + (PROJETS[r.arg].mots || []).join(' '))
        : r.id === 'couleur' || r.id === 'forme'
          ? String(r.arg)
          : '';
  // une négation dans la règle elle-même change tout : « il connaît pas Docker »
  // seule exception, un outil de sa liste : « il connaît pas Docker ? », si, il le connaît
  const si = r.id === 'techno' && (saitFaire(r.arg) || outilDe(r.arg));
  if (si) u = u.replace(/ (ne |n )?(connait|connaissez|sait|utilise|maitrise) (pas|jamais) /, ' ');
  else if (/ (pas|aucune?|jamais|sauf|sans) /.test(tout) && !/^(vert|perso|non)$/.test(r.id)) return true;
  return u
    .split(' ')
    .filter(Boolean)
    .some(
      (m) =>
        !BANALS.has(m) &&
        !EN_PLUS[r.id]?.has(m) &&
        !(nom && (nom.includes(m) || (nom.length > 2 && m.startsWith(nom)))) &&
        !(r.id === 'rdv' && (/^\d+h?\d*$/.test(m) || JOURS.includes(m) || MOIS.some((x) => m.length > 2 && x.startsWith(m)))),
    );
}

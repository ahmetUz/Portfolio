/* ================= CE QUE LE VISITEUR A SOUS LES YEUX =================
   Avec sa question, la page dit où il en est (ou) et les mots qu'il peut lire (lu) : voir src/lecture.js. « C'était quand ? » se comprend grâce à eux.
   L'endroit est vérifié ici, et nommé avec les textes du site. Les mots viennent du navigateur : ils servent à comprendre la question, jamais de source sur Ahmet.
   Seule exception, les jours et les heures libres du calendrier : l'IA ne les connaît pas autrement, et le visiteur les a devant lui. */
import { PROJETS, PARCOURS } from './contenu.mjs';
import { propre } from './gardes.mjs';

const LU_MAX = 900;
const ETAPE = (e) => `« ${e.t} » (${e.quand})`;
/* rend [en long, en court], ou null si l'endroit n'existe pas */
export function lieuDe(ou) {
  const [k, i] = String(ou ?? '').split(':'),
    p = /^\d{1,2}$/.test(i || '') ? PROJETS[i] : null,
    e = /^\d{1,2}$/.test(i || '') ? PARCOURS[i] : null;
  if (k === 'projet' && p) return [`la carte du projet « ${p.t} » (projet:${i})`, `la carte « ${p.t} »`];
  if (k === 'tunnel' && p)
    return [`la fenêtre du projet « ${p.t} » (projet:${i}) : son site, son nom et une phrase. Il n’a pas encore ouvert sa carte`, `le projet « ${p.t} »`];
  if (k === 'parcours' && e) {
    // la liste va du plus récent au plus ancien
    const avant = PARCOURS[+i + 1],
      apres = PARCOURS[+i - 1];
    return [
      `le parcours d’Ahmet, à l’étape ${ETAPE(e)}. ${avant ? `Avant elle, il y a ${ETAPE(avant)}` : 'C’est la plus ancienne'}. ${apres ? `Après elle, ${ETAPE(apres)}` : 'C’est la plus récente'}`,
      `son parcours, à « ${e.t} »`,
    ];
  }
  const AUTRES = {
      contact: ['le panneau « Contact » : les moments libres d’Ahmet pour un appel, et son mail', 'le calendrier'],
      tetris: ['son tout premier projet, le Tetris', 'son premier Tetris'],
      bout: ['le bout du tunnel des projets : une étoile et un bouton, « Collaborer », pour raconter son projet', 'le bout des projets'],
      page: ['une page du site', 'une page du site'],
    };
  return Object.hasOwn(AUTRES, k) && !i ? AUTRES[k] : null;
}
/* le bloc à mettre avant la question. '' : rien de particulier sous les yeux */
export function direEcran(e) {
  const l = e && typeof e === 'object' ? lieuDe(e.ou) : null;
  if (!l) return '';
  const lu = String(typeof e.lu === 'string' ? e.lu : '')
    .slice(0, LU_MAX * 2)
    .split('\n')
    .map((x) =>
      propre(x)
        .replace(/[<>]/g, ' ')
        .replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, '(une adresse mail)'),
    )
    .filter(Boolean)
    .join('\n')
    .slice(0, LU_MAX);
  return `<sous_les_yeux>\nLe visiteur regarde ${l[0]}.${lu ? `\nCe qu’il peut lire à cet instant :\n${lu}` : ''}\n</sous_les_yeux>\n`;
}

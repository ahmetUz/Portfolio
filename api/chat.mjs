/* ================= LE CHAT, CÔTÉ SERVEUR =================
   Fonction Vercel : POST /api/chat {q, avant, ecran} -> l'IA choisit qui répond. avant : les derniers échanges, [{q, r, ou}] ;
   ecran : ce que le visiteur a sous les yeux, {ou, lu}, voir serveur/ecran.mjs :
   {choix: 'danse'}                       une réponse toute faite du site
   {choix: 'ia_repond', v, d, action, humeur, suites}  elle répond elle-même ; suites : ce qu'on peut demander ensuite
   {choix: 'ne_sait_pas', v, d, suites}   l'information sur Ahmet manque ; d : ce qu'elle sait de plus proche
   La page règle seule les messages évidents : voir evident() dans src/dialogue.js.
   Avec « projet » en plus, le visiteur est en train de raconter le sien : ce qu'on envoie, et ce qu'on reçoit, est dans serveur/atelier.mjs.
   Tous les garde-fous sont ici : rien de ce que fait le navigateur ne peut les enlever.
   Réglage Vercel : ANTHROPIC_API_KEY, dans Settings > Environment Variables. */
import { CONSIGNES, SCHEMA, ACTIONS, CHOIX, HUMEURS } from '../serveur/consignes.mjs';
import { TARIF } from '../serveur/contenu.mjs';
import { CONSIGNES_ATELIER, SCHEMA_ATELIER, MESSAGE_MAX, lireProjet, direProjet, relireAtelier } from '../serveur/atelier.mjs';
import { direEcran, lieuDe } from '../serveur/ecran.mjs';
import { rendre, propre, sansMail, memeSite, adresse } from '../serveur/gardes.mjs';

export const maxDuration = 30; // secondes
const MODELE = 'claude-haiku-5-5';
const QUESTION_MAX = 240, // comme le champ de la page
  CORPS_MAX = 8000,
  AVANT_MAX = 4, // échanges gardés en mémoire
  REPONSE_MAX = 340, // caractères, pour chacun
  MOT_MAX = 16, // caractères, sur 3 mots au plus
  PHRASE_MAX = 320,
  SUITE_MAX = 30, // au-delà, elle ne tiendrait pas sous la barre d'un téléphone
  ATTENTE = 8000, // ms
  ATTENTE_ATELIER = 12000; // il cherche une bonne question : on lui laisse le temps

/* ---- limites d'usage ----
   Gardées en mémoire : elles freinent un visiteur trop pressé, mais chaque instance de Vercel a son compteur
   et il repart à zéro avec elle. La vraie limite se règle dans le pare-feu Vercel : voir README. */
const MINUTE = 60e3,
  JOUR = 864e5,
  PAR_MINUTE = 10,
  PAR_JOUR = 80,
  TOTAL_JOUR = 1500;
const passages = new Map();
let total = { n: 0, fin: 0 };
function tropDeQuestions(ip, t = Date.now()) {
  if (t > total.fin) total = { n: 0, fin: t + JOUR };
  if (passages.size > 5000) for (const [k, l] of passages) if (t - l.at(-1) > JOUR) passages.delete(k);
  const l = (passages.get(ip) || []).filter((x) => t - x < JOUR);
  if (total.n >= TOTAL_JOUR || l.length >= PAR_JOUR || l.filter((x) => t - x < MINUTE).length >= PAR_MINUTE)
    return true;
  l.push(t);
  passages.set(ip, l);
  total.n++;
  return false;
}

/* le mot géant : le sujet de la question. Trop long, il perd sa fin, puis son déterminant ; '' s'il n'en reste rien */
const DETERMINANT = /^(l[ea]s?|une?|des?|du|son|sa|ses|mon|ma|mes|ton|ta|tes|votre|vos|notre|nos|leurs?|ce|cet|cette|ces|au|aux|à|et|ou|en|de|pour|avec|d['’](un|une|en))$/i;
const PHRASE = /^(il|elle|on|je|tu|nous|vous|ils|elles|qui|que|quoi|comment|pourquoi|combien|est-ce|[jt]['’].*)$/i; // un morceau de phrase, pas un sujet
export function motGeant(s) {
  let M = propre(s)
    .replace(/[«»"“”.,;:!?…()]/g, ' ')
    .split(' ')
    .filter(Boolean);
  const tient = () => M.length <= 3 && M.join(' ').length <= MOT_MAX;
  // « Seul ou en équipe » : sans ses petits mots, il garde ses deux côtés
  if (!tient() && M.some((m) => /^(ou|et)$/i.test(m))) M = M.filter((m) => !/^(en|de|du|des|l[ea]s?|une?|au|aux)$/i.test(m));
  if (!tient()) M = M.filter((m) => !/^plus$/i.test(m)); // « Son plus gros projet »
  // en anglais, le nom vient à la fin : « His biggest project » garde « His project »
  if (!tient() && M.length > 2 && /^(the|his|her|its|their|your|my|our)$/i.test(M[0])) M = [M[0], M.at(-1)];
  while (M.length > 2 && !tient()) M.pop();
  while (M.length > 1 && DETERMINANT.test(M.at(-1))) M.pop();
  if (!tient() && DETERMINANT.test(M[0])) M.shift();
  if (!tient() && M.length === 2) M = [M.find((m, i) => i && m.length <= MOT_MAX) || M[0]]; // « Expérience finance » : le plus précis
  if (!M.length || PHRASE.test(M[0]) || !tient() || DETERMINANT.test(M[0]) && M.length === 1) return '';
  const v = M.join(' ');
  if (/^(oui|non|réponse|question|inconnu)$/i.test(v) || !/^[\p{L}\p{N}+#' ’-]+$/u.test(v)) return '';
  return v[0].toLocaleUpperCase('fr') + v.slice(1);
}

/* une phrase relue : pas de lien, d'adresse, ni de prix qui ne vienne pas du site ; coupée à la fin d'une phrase. null si elle ne passe pas */
const ADRESSE = /https?:|www\.|@|\b(?!(?:asp|vb|ado)\.net\b)[\w-]+\.(com|fr|net|org|io|dev|app)\b/i; // « ASP.NET » n'est pas une adresse
export function phrase(x, v = '') {
  let d = propre(x).replace(/\s*[:;]\s+/g, ', '); // ici, jamais de deux-points dans un texte affiché : la consigne le dit, ceci le garantit
  if (!d || ADRESSE.test(v + ' ' + d)) return null;
  const prix = (v + ' ' + d).match(/\d[\d\s.,]*\s?(€|\$|£|k€|euros?|dollars?)/gi) || [],
    plat = (s) => s.replace(/\s/g, '');
  if (prix.some((p) => !TARIF || !plat(TARIF).includes(plat(p)))) return null;
  // son téléphone ne sort jamais, même si un visiteur le souffle
  if (/(\+33|\b0)[\s.]?[1-9]([\s.-]?\d{2}){4}\b/.test(d)) return null;
  if (d.length > PHRASE_MAX) {
    const c = d.slice(0, PHRASE_MAX),
      i = Math.max(c.lastIndexOf('. '), c.lastIndexOf('? '), c.lastIndexOf('! '));
    if (i < 40) return null;
    d = c.slice(0, i + 1);
  }
  return d;
}
/* les questions proposées ensuite : trois au plus, courtes, relues comme une réponse. Ni celle qu'on vient de poser, ni deux fois la même */
const reduit = (s) =>
  propre(s)
    .normalize('NFD')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}+#]/gu, '');
export function questions(l, q = '') {
  const vues = new Set([reduit(q)]),
    R = [];
  for (const x of Array.isArray(l) ? l : []) {
    const t = phrase(x)?.replace(/^(?:[-•]|\d[.)])\s+/, '').replace(/[.…]+$/, ''),
      k = t && reduit(t);
    if (!k || t.length > SUITE_MAX || /[<>«»"]/.test(t) || vues.has(k)) continue;
    vues.add(k);
    R.push(t[0].toLocaleUpperCase('fr') + t.slice(1));
  }
  return R.slice(0, 3);
}
/* on relit la réponse avant de l'envoyer */
export function relire(r, q) {
  if (!r || !CHOIX.includes(r.choix)) return null;
  if (r.choix === 'ne_sait_pas') {
    const d = phrase(r.d);
    return { choix: r.choix, v: motGeant(r.v) || '?', ...(d && { d }), suites: questions(r.suites, q) };
  }
  if (r.choix !== 'ia_repond') return { choix: r.choix };
  const v = motGeant(r.v) || 'Voilà',
    d = phrase(r.d, v);
  return (
    d && {
      choix: 'ia_repond',
      v,
      d,
      action: ACTIONS.includes(r.action) ? r.action : 'aucune',
      humeur: HUMEURS.includes(r.humeur) ? r.humeur : 'neutre',
      suites: questions(r.suites, q),
    }
  );
}

/* les derniers échanges, tels que la page les envoie : on ne garde que du texte court, sans balise */
const sansBalise = (s, n) => sansMail(propre(s)).replace(/[<>]/g, ' ').slice(0, n);
export const souvenirs = (l) =>
  (Array.isArray(l) ? l : [])
    .slice(-AVANT_MAX)
    .filter((e) => typeof e?.q === 'string' && typeof e?.r === 'string')
    .map((e) => `Visiteur${lieuDe(e.ou) ? `, devant ${lieuDe(e.ou)[1]}` : ''} : ${sansBalise(e.q, QUESTION_MAX)}\nToi : ${sansBalise(e.r, REPONSE_MAX)}`)
    .join('\n');

/* consignes : toujours le même texte, gardé en mémoire par l'API ; message : ce que dit le visiteur, entre balises.
   reflechir : Claude décide lui-même, à chaque question, s'il a besoin de réfléchir avant de répondre. Sans ça, il lui arrivait de dire qu'Ahmet ne connaît pas Docker */
async function demanderClaude({ consignes, schema, message, max = 500, reflechir = false, attente = ATTENTE }, cle) {
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    signal: AbortSignal.timeout(attente),
    headers: { 'content-type': 'application/json', 'x-api-key': cle, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({
      model: MODELE,
      max_tokens: max,
      thinking: { type: reflechir ? 'adaptive' : 'disabled' },
      // toujours le même texte : gardé 5 minutes, il coûte dix fois moins et la réponse part plus vite
      system: [{ type: 'text', text: consignes, cache_control: { type: 'ephemeral' } }],
      messages: [{ role: 'user', content: message }],
      output_config: { effort: reflechir ? 'medium' : 'low', format: { type: 'json_schema', schema } },
    }),
  });
  if (!r.ok) throw Error(`API ${r.status} ${(await r.text()).slice(0, 300)}`);
  const m = await r.json();
  if (m.stop_reason !== 'end_turn') return null; // refus, ou réponse coupée
  return JSON.parse(m.content.find((b) => b.type === 'text')?.text ?? 'null');
}

export async function POST(req) {
  const cle = process.env.ANTHROPIC_API_KEY;
  if (!cle) return rendre({ erreur: 'ANTHROPIC_API_KEY manque' }, 503);
  if (!memeSite(req)) return rendre({ erreur: 'origine' }, 403);
  if (!/^application\/json\b/i.test(req.headers.get('content-type') || '')) return rendre({ erreur: 'format' }, 415);
  if (+req.headers.get('content-length') > CORPS_MAX) return rendre({ erreur: 'trop long' }, 413);
  let q, avant, projet, ecran;
  try {
    const t = await req.text();
    if (t.length > CORPS_MAX) return rendre({ erreur: 'trop long' }, 413);
    ({ q, avant, projet, ecran } = JSON.parse(t) || {});
  } catch {
    return rendre({ erreur: 'format' }, 400);
  }
  if (typeof q !== 'string') return rendre({ erreur: 'format' }, 400);
  q = sansMail(propre(q).replace(/[<>]/g, ' ')); // le visiteur ne peut pas refermer la balise qui entoure sa question
  projet = lireProjet(projet);
  if (q.length < 2 || q.length > (projet ? MESSAGE_MAX : QUESTION_MAX)) return rendre({ erreur: 'longueur' }, 400);
  if (tropDeQuestions(adresse(req))) return rendre({ erreur: 'doucement' }, 429);
  try {
    const S = souvenirs(avant);
    if (projet) {
      const r = await demanderClaude({ consignes: CONSIGNES_ATELIER, schema: SCHEMA_ATELIER, message: direProjet(q, projet, S), max: 3000, reflechir: !projet.relire, attente: ATTENTE_ATELIER }, cle),
        x = relireAtelier(r, q, projet, (Array.isArray(avant) ? avant : []).map((e) => propre(e?.q)).join('\n'));
      return x ? rendre(x) : rendre({ erreur: 'indisponible' }, 502); // la page continue avec ses règles à elle
    }
    const message = `${S ? `<echanges_precedents>\n${S}\n</echanges_precedents>\n` : ''}${direEcran(ecran)}<question_du_visiteur>\n${q}\n</question_du_visiteur>`;
    return rendre(relire(await demanderClaude({ consignes: CONSIGNES, schema: SCHEMA, message, max: 2500, reflechir: true }, cle), q) || { choix: 'ne_sait_pas', v: '?' });
  } catch (e) {
    console.error('chat :', e.message); // jamais la question du visiteur
    return rendre({ erreur: 'indisponible' }, 502);
  }
}

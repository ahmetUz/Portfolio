/* ================= LE CHAT, CÔTÉ SERVEUR =================
   Fonction Vercel : POST /api/chat {q} -> l'IA choisit qui répond :
   {choix: 'danse'}                       une réponse toute faite du site
   {choix: 'ia_repond', v, d, action}     elle répond elle-même
   {choix: 'ne_sait_pas', v}              l'information sur Ahmet manque
   La page règle seule les messages évidents : voir evident() dans src/dialogue.js.
   Tous les garde-fous sont ici : rien de ce que fait le navigateur ne peut les enlever.
   Réglage Vercel : ANTHROPIC_API_KEY, dans Settings > Environment Variables. */
import { CONSIGNES, SCHEMA, ACTIONS, CHOIX } from '../serveur/consignes.mjs';
import { TARIF } from '../serveur/contenu.mjs';

const MODELE = 'claude-haiku-5-5';
const QUESTION_MAX = 240, // comme le champ de la page
  CORPS_MAX = 2000,
  MOT_MAX = 16, // caractères, sur 3 mots au plus
  PHRASE_MAX = 240,
  ATTENTE = 8000; // ms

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

const rendre = (corps, status = 200) =>
  Response.json(corps, { status, headers: { 'cache-control': 'no-store' } });
const propre = (s) =>
  String(s ?? '')
    .replace(/[\p{Cc}\p{Cf}\u2028\u2029]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();

/* seules les pages du même site peuvent demander */
function memeSite(req) {
  const o = req.headers.get('origin'),
    h = req.headers.get('x-forwarded-host') || req.headers.get('host') || new URL(req.url).host;
  try {
    return !!o && new URL(o).host === h;
  } catch {
    return false;
  }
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
  while (M.length > 2 && !tient()) M.pop();
  while (M.length > 1 && DETERMINANT.test(M.at(-1))) M.pop();
  if (!tient() && DETERMINANT.test(M[0])) M.shift();
  if (!M.length || PHRASE.test(M[0]) || !tient() || DETERMINANT.test(M[0]) && M.length === 1) return '';
  const v = M.join(' ');
  if (/^(oui|non|réponse|question|inconnu)$/i.test(v) || !/^[\p{L}\p{N}+#' ’-]+$/u.test(v)) return '';
  return v[0].toLocaleUpperCase('fr') + v.slice(1);
}

/* on relit la réponse avant de l'envoyer : pas de lien, d'adresse, ni de prix qui ne vienne pas du site */
export function relire(r) {
  if (!r || !CHOIX.includes(r.choix)) return null;
  if (r.choix === 'ne_sait_pas') return { choix: r.choix, v: motGeant(r.v) || '?' };
  if (r.choix !== 'ia_repond') return { choix: r.choix };
  const v = motGeant(r.v) || 'Voilà';
  let d = propre(r.d);
  if (!d) return null;
  if (/https?:|www\.|@|\b[\w-]+\.(com|fr|net|org|io|dev|app)\b/i.test(v + ' ' + d)) return null;
  const prix = (v + ' ' + d).match(/\d[\d\s.,]*\s?(€|\$|£|k€|euros?|dollars?)/gi) || [],
    plat = (s) => s.replace(/\s/g, '');
  if (prix.some((p) => !TARIF || !plat(TARIF).includes(plat(p)))) return null;
  if (d.length > PHRASE_MAX) {
    const c = d.slice(0, PHRASE_MAX),
      i = Math.max(c.lastIndexOf('. '), c.lastIndexOf('? '), c.lastIndexOf('! '));
    if (i < 40) return null;
    d = c.slice(0, i + 1);
  }
  return { choix: 'ia_repond', v, d, action: ACTIONS.includes(r.action) ? r.action : 'aucune' };
}

async function demanderClaude(q, cle) {
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    signal: AbortSignal.timeout(ATTENTE),
    headers: { 'content-type': 'application/json', 'x-api-key': cle, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({
      model: MODELE,
      max_tokens: 400,
      thinking: { type: 'disabled' }, // une phrase courte, tout de suite
      system: CONSIGNES,
      messages: [{ role: 'user', content: `<question_du_visiteur>\n${q}\n</question_du_visiteur>` }],
      output_config: { effort: 'low', format: { type: 'json_schema', schema: SCHEMA } },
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
  let q;
  try {
    const t = await req.text();
    if (t.length > CORPS_MAX) return rendre({ erreur: 'trop long' }, 413);
    q = JSON.parse(t)?.q;
  } catch {
    return rendre({ erreur: 'format' }, 400);
  }
  if (typeof q !== 'string') return rendre({ erreur: 'format' }, 400);
  q = propre(q).replace(/[<>]/g, ' '); // le visiteur ne peut pas refermer la balise qui entoure sa question
  if (q.length < 2 || q.length > QUESTION_MAX) return rendre({ erreur: 'longueur' }, 400);
  const ip = req.headers.get('x-real-ip') || req.headers.get('x-forwarded-for')?.split(',')[0].trim() || '?';
  if (tropDeQuestions(ip)) return rendre({ erreur: 'doucement' }, 429);
  try {
    return rendre(relire(await demanderClaude(q, cle)) || { choix: 'ne_sait_pas', v: '?' });
  } catch (e) {
    console.error('chat :', e.message); // jamais la question du visiteur
    return rendre({ erreur: 'indisponible' }, 502);
  }
}

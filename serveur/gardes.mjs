/* ce que partagent les fonctions du serveur : api/chat.mjs, api/rdv.mjs et api/projet.mjs */
export const rendre = (corps, status = 200) =>
  Response.json(corps, { status, headers: { 'cache-control': 'no-store' } });
/* l'adresse d'un visiteur ne part jamais vers l'IA */
export const sansMail = (s) => s.replace(/[^\s@<>()[\],;:"«»]+@[^\s@<>()[\],;:"«»]+\.[a-z]{2,}/gi, '(son mail)');
export const propre = (s) =>
  String(s ?? '')
    .replace(/[\p{Cc}\p{Cf}\u2028\u2029]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();

/* seules les pages du même site peuvent demander */
export function memeSite(req) {
  const o = req.headers.get('origin'),
    h = req.headers.get('x-forwarded-host') || req.headers.get('host') || new URL(req.url).host;
  try {
    return !!o && new URL(o).host === h;
  } catch {
    return false;
  }
}
export const adresse = (req) =>
  req.headers.get('x-real-ip') || req.headers.get('x-forwarded-for')?.split(',')[0].trim() || '?';

/* un premier frein, gardé en mémoire : il repart à zéro avec chaque instance de Vercel. Rend une fonction qui dit si cette adresse en fait trop */
export function frein(parHeure) {
  const passages = new Map(),
    HEURE = 36e5;
  return (ip, t = Date.now()) => {
    if (passages.size > 5000) passages.clear();
    const l = (passages.get(ip) || []).filter((x) => t - x < HEURE);
    if (l.length >= parHeure) return true;
    passages.set(ip, [...l, t]);
    return false;
  };
}
/* une demande de la page : le même site, du JSON, pas trop long. Rend [ce qu'elle contient], ou [null, le refus] */
export async function lireDemande(req, max) {
  if (!memeSite(req)) return [null, rendre({ erreur: 'origine' }, 403)];
  if (!/^application\/json\b/i.test(req.headers.get('content-type') || '')) return [null, rendre({ erreur: 'format' }, 415)];
  if (+req.headers.get('content-length') > max) return [null, rendre({ erreur: 'trop long' }, 413)];
  try {
    const t = await req.text();
    return t.length > max ? [null, rendre({ erreur: 'trop long' }, 413)] : [JSON.parse(t) || {}];
  } catch {
    return [null, rendre({ erreur: 'format' }, 400)];
  }
}

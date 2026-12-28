/* ce que partagent les fonctions du serveur, api/chat.mjs et api/rdv.mjs */
export const rendre = (corps, status = 200) =>
  Response.json(corps, { status, headers: { 'cache-control': 'no-store' } });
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

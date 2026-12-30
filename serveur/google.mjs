/* ================= LE SCRIPT GOOGLE D'AHMET =================
   agenda/Code.gs, installé dans son compte : il lit et remplit son agenda, et lui envoie ses mails. Voir README, « Les rendez-vous ».
   Réglage Vercel : AGENDA_SCRIPT, l'adresse de ce script. Elle reste secrète. */
import { propre } from './gardes.mjs';

export const MAIL = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[a-z0-9-]{2,}$/i;

/* l'adresse du script, ou '' : celle qu'on veut finit par /exec */
export function script() {
  const a = (process.env.AGENDA_SCRIPT || '').trim();
  if (!a) return '';
  if (/^https:\/\/script\.google\.com\/\S+\/exec$/.test(a)) return a;
  console.error('AGENDA_SCRIPT doit commencer par https://script.google.com/ et finir par /exec');
  return '';
}
/* attente : en millisecondes */
export async function demanderAuScript(demande, attente) {
  const r = await fetch(script(), {
      method: 'POST',
      signal: AbortSignal.timeout(attente),
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(demande),
    }),
    t = await r.text();
  // un script mal déployé répond par une page de Google
  if (!r.ok || t[0] !== '{') throw Error(`le script répond ${r.status} : ${propre(t).slice(0, 160)}`);
  return JSON.parse(t);
}

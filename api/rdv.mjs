/* ================= LES RENDEZ-VOUS, CÔTÉ SERVEUR =================
   Fonction Vercel, entre la page et l'agenda d'Ahmet :
   GET  /api/rdv                      -> {creneaux, duree} : les débuts libres, en millisecondes, et la durée en minutes
   POST /api/rdv {debut, mail, mot}   -> {ok: true}, ou {erreur} : pris, mail, doucement, attente, indisponible
   L'agenda est lu et rempli par agenda/Code.gs, installé dans son compte Google : voir README.
   Réglage Vercel : AGENDA_SCRIPT, l'adresse de ce script. Elle reste secrète.
   Sans ce réglage, la page montre l'agenda Google. */
import { rendre, propre, memeSite, adresse } from '../serveur/gardes.mjs';

export const maxDuration = 30; // secondes
const MOT_MAX = 600, // comme le champ de la page
  CORPS_MAX = 4000,
  MAIL = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[a-z0-9-]{2,}$/i,
  LECTURE = 10e3, // ms
  RESERVATION = 25e3; // Google crée la visio et envoie l'invitation : ça peut prendre quelques secondes

/* ---- limites d'usage ----
   Un premier frein, gardé en mémoire : il repart à zéro avec chaque instance de Vercel.
   Le script, lui, refuse plus de dix rendez-vous par jour et deux par adresse mail. */
const HEURE = 36e5,
  PAR_HEURE = 4;
const passages = new Map();
function tropDeRendezVous(ip, t = Date.now()) {
  if (passages.size > 5000) passages.clear();
  const l = (passages.get(ip) || []).filter((x) => t - x < HEURE);
  if (l.length >= PAR_HEURE) return true;
  passages.set(ip, [...l, t]);
  return false;
}

/* l'adresse du script, ou '' : celle qu'on veut finit par /exec */
function script() {
  const a = (process.env.AGENDA_SCRIPT || '').trim();
  if (!a) return '';
  if (/^https:\/\/script\.google\.com\/\S+\/exec$/.test(a)) return a;
  console.error('rdv : AGENDA_SCRIPT doit commencer par https://script.google.com/ et finir par /exec');
  return '';
}
async function agenda(demande, attente) {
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

let lus = { t: 0, j: null };
export async function GET(req) {
  if (!script()) return rendre({ erreur: 'AGENDA_SCRIPT manque' }, 503);
  const frais = new URL(req.url).searchParams.has('frais'); // un créneau vient d'être pris : on relit vraiment
  try {
    if (!lus.j || Date.now() - lus.t > (frais ? 3e3 : 3e4)) {
      const j = await agenda({ quoi: 'voir' }, LECTURE);
      if (!Array.isArray(j.creneaux)) throw Error(`le script répond ${JSON.stringify(j).slice(0, 160)}`);
      lus = {
        t: Date.now(),
        j: { creneaux: j.creneaux.filter(Number.isFinite).slice(0, 800), duree: +j.duree || 30 },
      };
    }
    // Vercel garde la réponse une minute : le script de Google met une à trois secondes à répondre
    return Response.json(lus.j, {
      headers: {
        'cache-control': frais ? 'no-store' : 'public, max-age=0, s-maxage=60, stale-while-revalidate=240',
      },
    });
  } catch (e) {
    console.error('rdv :', e.message);
    return rendre({ erreur: 'indisponible' }, 502);
  }
}

export async function POST(req) {
  if (!script()) return rendre({ erreur: 'AGENDA_SCRIPT manque' }, 503);
  if (!memeSite(req)) return rendre({ erreur: 'origine' }, 403);
  if (!/^application\/json\b/i.test(req.headers.get('content-type') || '')) return rendre({ erreur: 'format' }, 415);
  if (+req.headers.get('content-length') > CORPS_MAX) return rendre({ erreur: 'trop long' }, 413);
  let d;
  try {
    const t = await req.text();
    if (t.length > CORPS_MAX) return rendre({ erreur: 'trop long' }, 413);
    d = JSON.parse(t);
  } catch {
    return rendre({ erreur: 'format' }, 400);
  }
  const debut = d?.debut,
    mail = propre(d?.mail).toLowerCase(),
    mot = String(d?.mot ?? '')
      .replace(/\r\n?/g, '\n')
      .replace(/[^\P{Cc}\n]|[<>\u202a-\u202e\u2066-\u2069]/gu, ' ')
      .replace(/\n{3,}/g, '\n\n')
      .trim()
      .slice(0, MOT_MAX);
  if (!Number.isInteger(debut)) return rendre({ erreur: 'format' }, 400);
  if (mail.length > 254 || !MAIL.test(mail)) return rendre({ erreur: 'mail' }, 400);
  if (debut < Date.now()) return rendre({ erreur: 'pris' }, 409);
  if (tropDeRendezVous(adresse(req))) return rendre({ erreur: 'doucement' }, 429);
  try {
    const j = await agenda({ quoi: 'reserver', debut, mail, mot }, RESERVATION);
    lus.t = 0; // la liste a changé
    if (j.ok) return rendre({ ok: true });
    if (j.erreur === 'pris') return rendre({ erreur: 'pris' }, 409);
    if (j.erreur === 'trop') return rendre({ erreur: 'doucement' }, 429);
    throw Error(`le script répond ${JSON.stringify(j).slice(0, 160)}`);
  } catch (e) {
    console.error('rdv :', e.message); // jamais le mail ni le mot du visiteur
    // trop long : le rendez-vous est peut-être pris quand même
    return e.name === 'TimeoutError' ? rendre({ erreur: 'attente' }, 504) : rendre({ erreur: 'indisponible' }, 502);
  }
}

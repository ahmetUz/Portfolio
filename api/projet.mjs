/* ================= LES PROJETS, CÔTÉ SERVEUR =================
   Fonction Vercel : POST /api/projet {mail, projet: [situation, objectif, actions, résultat]} -> {ok: true}, ou {erreur} : mail, vide, doucement, indisponible
   Le visiteur a raconté son projet au géant (voir src/atelier.js), et laissé son mail. Ahmet le reçoit par mail, et y répondre écrit au visiteur :
   voir transmettre(), dans agenda/Code.gs. C'est le même script que pour les rendez-vous.
   Réglage Vercel : AGENDA_SCRIPT. Sans lui, ou si le script installé est plus ancien, la page ouvre la messagerie du visiteur. */
import { rendre, propre, adresse, frein, lireDemande } from '../serveur/gardes.mjs';
import { MAIL, script, demanderAuScript } from '../serveur/google.mjs';

export const maxDuration = 30; // secondes
const CORPS_MAX = 8000,
  TEXTE_MAX = 700, // une étape
  ENVOI = 20e3; // ms
const trop = frein(4); // projets par heure, pour une même adresse

export async function POST(req) {
  if (!script()) return rendre({ erreur: 'AGENDA_SCRIPT manque' }, 503);
  const [d, non] = await lireDemande(req, CORPS_MAX);
  if (non) return non;
  const mail = propre(d.mail).toLowerCase(),
    projet = [0, 1, 2, 3].map((i) => (Array.isArray(d.projet) && typeof d.projet[i] === 'string' ? propre(d.projet[i]).replace(/[<>]/g, ' ').slice(0, TEXTE_MAX) : ''));
  if (mail.length > 254 || !MAIL.test(mail)) return rendre({ erreur: 'mail' }, 400);
  if (!projet.some(Boolean)) return rendre({ erreur: 'vide' }, 400);
  if (trop(adresse(req))) return rendre({ erreur: 'doucement' }, 429);
  try {
    const j = await demanderAuScript({ quoi: 'projet', mail, projet }, ENVOI);
    if (j.ok) return rendre({ ok: true });
    if (j.erreur === 'trop') return rendre({ erreur: 'doucement' }, 429);
    throw Error(j.creneaux ? 'le script installé ne sait pas encore envoyer un projet : recopiez agenda/Code.gs, voir README' : `le script répond ${JSON.stringify(j).slice(0, 160)}`);
  } catch (e) {
    console.error('projet :', e.message); // jamais le mail ni le projet du visiteur
    return rendre({ erreur: 'indisponible' }, 502);
  }
}

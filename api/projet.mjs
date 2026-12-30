/* ================= LES PROJETS, CÔTÉ SERVEUR =================
   Fonction Vercel : POST /api/projet {mail, projet: [situation, problème, impact, résultat], plus: [pour quand, budget]} -> {ok: true}, ou {erreur} : mail, vide, doucement, indisponible
   Le visiteur a raconté son projet au géant (voir src/atelier.js), et laissé son mail. Ahmet le reçoit par mail, et y répondre écrit au visiteur :
   voir transmettre(), dans agenda/Code.gs. C'est le même script que pour les rendez-vous.
   Réglage Vercel : AGENDA_SCRIPT. Sans lui, ou si le script installé est plus ancien, la page ouvre la messagerie du visiteur. */
import { ATELIER } from '../serveur/contenu.mjs';
import { rendre, propre, adresse, frein, lireDemande } from '../serveur/gardes.mjs';
import { MAIL, script, demanderAuScript } from '../serveur/google.mjs';

export const maxDuration = 30; // secondes
const CORPS_MAX = 8000,
  TEXTE_MAX = 700, // une étape
  PLUS_MAX = 200, // le délai, ou le budget
  ENVOI = 20e3; // ms
const trop = frein(4); // projets par heure, pour une même adresse
/* le mail, tel qu'Ahmet le lit : les noms des étapes viennent de src/contenu.js. Si on les change un jour, il n'y a rien à refaire dans le script */
const enMail = (projet, plus) =>
  [...ATELIER.etapes.map((e, i) => [e.nom, projet[i] || ATELIER.plus_tard]), ...ATELIER.rapides.map((e, i) => [e.nom, plus[i]])]
    .filter(([, t]) => t)
    .map(([nom, t]) => `${nom.toLocaleUpperCase('fr')}\n${t}`)
    .join('\n\n');
/* un script installé avant le 30 décembre 2026 ne connaît pas « texte ». Il écrit lui-même quatre titres, les anciens : on met le bon nom devant, et le reste à la fin */
const ANCIENS = ['Situation', 'Objectif', 'Actions', 'Résultat'],
  pourAncien = (projet, plus) =>
    projet.map((t, i) => {
      const { nom } = ATELIER.etapes[i],
        s = t && nom !== ANCIENS[i] ? `${nom}. ${t}` : t;
      return i < 3 ? s : [s || ATELIER.plus_tard, ...ATELIER.rapides.map((e, j) => plus[j] && `${e.nom.toLocaleUpperCase('fr')}\n${plus[j]}`)].filter(Boolean).join('\n\n');
    });

export async function POST(req) {
  if (!script()) return rendre({ erreur: 'AGENDA_SCRIPT manque' }, 503);
  const [d, non] = await lireDemande(req, CORPS_MAX);
  if (non) return non;
  const mail = propre(d.mail).toLowerCase(),
    lire = (l, n, max) => [...Array(n)].map((_, i) => (Array.isArray(l) && typeof l[i] === 'string' ? propre(l[i]).replace(/[<>]/g, ' ').slice(0, max) : '')),
    projet = lire(d.projet, 4, TEXTE_MAX),
    plus = lire(d.plus, 2, PLUS_MAX);
  if (mail.length > 254 || !MAIL.test(mail)) return rendre({ erreur: 'mail' }, 400);
  if (!projet.some(Boolean)) return rendre({ erreur: 'vide' }, 400);
  if (trop(adresse(req))) return rendre({ erreur: 'doucement' }, 429);
  try {
    const j = await demanderAuScript({ quoi: 'projet', mail, texte: enMail(projet, plus), projet: pourAncien(projet, plus) }, ENVOI);
    if (j.ok) return rendre({ ok: true });
    if (j.erreur === 'trop') return rendre({ erreur: 'doucement' }, 429);
    throw Error(j.creneaux ? 'le script installé ne sait pas encore envoyer un projet : recopiez agenda/Code.gs, voir README' : `le script répond ${JSON.stringify(j).slice(0, 160)}`);
  } catch (e) {
    console.error('projet :', e.message); // jamais le mail ni le projet du visiteur
    return rendre({ erreur: 'indisponible' }, 502);
  }
}

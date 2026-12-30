/* ================= LES PROJETS, CÔTÉ SERVEUR =================
   Fonction Vercel : POST /api/projet {mail, projet: [situation, problème, impact, résultat], plus: [pour quand, budget], reponses: [[question, ce qu'il a écrit]...]} -> {ok: true}, ou {erreur} : mail, vide, doucement, indisponible
   Le visiteur a raconté son projet au géant (voir src/atelier.js), et laissé son mail. Ahmet le reçoit par mail, et y répondre écrit au visiteur :
   voir transmettre(), dans agenda/Code.gs. C'est le même script que pour les rendez-vous.
   Réglage Vercel : AGENDA_SCRIPT. Sans lui, ou si le script installé est plus ancien, la page ouvre la messagerie du visiteur. */
import { ATELIER } from '../serveur/contenu.mjs';
import { rendre, propre, adresse, frein, lireDemande } from '../serveur/gardes.mjs';
import { MAIL, script, demanderAuScript } from '../serveur/google.mjs';

export const maxDuration = 30; // secondes
const CORPS_MAX = 32000,
  TEXTE_MAX = 700, // une étape
  PLUS_MAX = 200, // le délai, ou le budget
  REPONSES_MAX = 40, // ce qu'il a écrit, message par message
  REPONSE_MAX = 600,
  MAIL_MAX = 7900, // le script Google coupe à 8 000
  ENVOI = 20e3; // ms
const trop = frein(4); // projets par heure, pour une même adresse
/* le mail, tel qu'Ahmet le lit : les noms des étapes viennent de src/contenu.js. Si on les change un jour, il n'y a rien à refaire dans le script */
const enMail = (projet, plus) =>
  [...ATELIER.etapes.map((e, i) => [e.nom, projet[i] || ATELIER.plus_tard]), ...ATELIER.rapides.map((e, i) => [e.nom, plus[i]])]
    .filter(([, t]) => t)
    .map(([nom, t]) => `${nom.toLocaleUpperCase('fr')}\n${t}`)
    .join('\n\n');
/* l'IA a remis ses phrases au propre. À la fin du mail, les voici telles qu'il les a écrites, avec la question à laquelle il répondait. n : la place qu'il reste */
const motPourMot = (R, n) => {
  if (!R.length || n < 200) return '';
  const t = `${ATELIER.mot_pour_mot.toLocaleUpperCase('fr')}\n\n${R.map(([q, r]) => `${q}\n« ${r} »`).join('\n\n')}`;
  return '\n\n' + (t.length > n - 2 ? t.slice(0, n - 3) + '…' : t);
};
/* un script installé avant le 30 décembre 2026 ne connaît pas « texte ». Il écrit lui-même quatre titres, les anciens : on met le bon nom devant, et le reste à la fin */
const ANCIENS = ['Situation', 'Objectif', 'Actions', 'Résultat'],
  pourAncien = (projet, plus, exact) =>
    projet.map((t, i) => {
      const { nom } = ATELIER.etapes[i],
        s = t && nom !== ANCIENS[i] ? `${nom}. ${t}` : t;
      return i < 3 ? s : [s || ATELIER.plus_tard, ...ATELIER.rapides.map((e, j) => plus[j] && `${e.nom.toLocaleUpperCase('fr')}\n${plus[j]}`)].filter(Boolean).join('\n\n') + exact;
    });

export async function POST(req) {
  if (!script()) return rendre({ erreur: 'AGENDA_SCRIPT manque' }, 503);
  const [d, non] = await lireDemande(req, CORPS_MAX);
  if (non) return non;
  const mail = propre(d.mail).toLowerCase(),
    lire = (l, n, max) => [...Array(n)].map((_, i) => (Array.isArray(l) && typeof l[i] === 'string' ? propre(l[i]).replace(/[<>]/g, ' ').slice(0, max) : '')),
    projet = lire(d.projet, 4, TEXTE_MAX),
    plus = lire(d.plus, 2, PLUS_MAX),
    // un numéro de carte ou de sécurité sociale n'a rien à faire dans un mail
    reponses = (Array.isArray(d.reponses) ? d.reponses : [])
      .slice(0, REPONSES_MAX)
      .map((r) => lire(r, 2, REPONSE_MAX).map((t) => t.replace(/\d(?:[ .-]?\d){12,}/g, '(numéro masqué)')))
      .filter(([, r]) => r);
  if (mail.length > 254 || !MAIL.test(mail)) return rendre({ erreur: 'mail' }, 400);
  if (!projet.some(Boolean)) return rendre({ erreur: 'vide' }, 400);
  if (trop(adresse(req))) return rendre({ erreur: 'doucement' }, 429);
  try {
    const resume = enMail(projet, plus),
      exact = motPourMot(reponses, MAIL_MAX - resume.length),
      j = await demanderAuScript({ quoi: 'projet', mail, texte: resume + exact, projet: pourAncien(projet, plus, exact) }, ENVOI);
    if (j.ok) return rendre({ ok: true });
    if (j.erreur === 'trop') return rendre({ erreur: 'doucement' }, 429);
    throw Error(j.creneaux ? 'le script installé ne sait pas encore envoyer un projet : recopiez agenda/Code.gs, voir README' : `le script répond ${JSON.stringify(j).slice(0, 160)}`);
  } catch (e) {
    console.error('projet :', e.message); // jamais le mail ni le projet du visiteur
    return rendre({ erreur: 'indisponible' }, 502);
  }
}

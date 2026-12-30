/* ================= REMPLIR EN PARLANT =================
   Devant un formulaire, on peut tout écrire dans la barre : « lea@gmail.com », « je cherche quelqu'un pour refaire mon site », « réserve ».
   Ses mots se posent dans le bon champ, sur place, et on peut encore les y changer. Une question reste une question */
const MAIL_DEDANS = /[^\s@<>()[\],;:"«»]+@[^\s@<>()[\],;:"«»]+\.[a-z]{2,}/i,
  sansMail = (t) => String(t).replace(new RegExp(MAIL_DEDANS.source, 'gi'), '(son mail)'); // son adresse ne part jamais vers l'IA
const AUTOUR_DU_MAIL = /\b(mon|ma|le|l|adresse|e|mail|email|c|est|voici|voila|tenez|tiens|et|sur|a|met[sz]?|mettez|tu|vous|peux|pouvez|mettre|note[rz]?|contacte[rz]?|ecris|ecrivez|repond\w*|moi|merci|stp|svp|bonjour)\b/g,
  POUR_LE_MOT =
    /^\W*(?:(?:tu peux|peux[- ]tu|vous pouvez|pouvez[- ]vous)\s+)?(?:(?:mets?|mettez|mettre|ajoutez?|ajoutes|ajouter|[ée]cris|[ée]crivez|[ée]crire|notez?|noter)\s+(?:(?:dans|en|comme|pour|au|sur|à)\s+)?(?:le |mon |un |ce |son )?(?:message|mot|champ|note)|(?:mon |le |pour le )?(?:message|mot)(?=\s*[:,]|\s+c['’ ]?est)|(?:dis|dites|dire|pr[ée]cise|pr[ée]cisez)[- ]lui)(?:\s*[:,]|\s+c['’ ]?est|\s+qu(?:e\s|['’]))?\s*/i,
  VAS_Y_ = /^(oui |ok |allez )?(c est (bon|parti|parfait|tout)|reserve[rz]?|reservez|valide[rz]?|confirme[rz]?|envoie[sz]?|envoye[rz]|transmets|transmettez|oui|ouais|ok|vas y|allez y|go|parfait)( (le|la|les|moi|merci|stp|svp|a ahmet|ca|tout|le rendez vous|le rdv|mon projet))*$/,
  UNE_QUESTION = /\?\s*$|^(et|mais|qui|que|quoi|quel\w*|combien|comment|pourquoi|quand|ou|est ce|c est (quoi|long|gratuit|payant|en|ou)|ca|il(?! (me|nous) )|elle|ahmet|tu|vous|peux|peut|on peut|faut)\b/,
  SES_MOTS_A_LUI = /\b(je|j|on|nous|notre|nos|mon|ma|mes|besoin|cherch\w+|projet|pour (un|une|parler|discuter|mon|notre|refaire|creer))\b/;
/* un champ vient d'être rempli : il s'allume un instant, et le géant acquiesce */
function rempli(champ, titre, texte) {
  champ.value = texte;
  champ.removeAttribute('aria-invalid');
  if (titre) champ.previousElementSibling.textContent = titre;
  champ.scrollTop = champ.scrollHeight;
  if (!calme) champ.closest('.champ').animate([{ boxShadow: 'inset 0 0 0 2.5px var(--encre)' }, { boxShadow: 'inset 0 0 0 2.5px transparent' }], { duration: 1600, easing: 'ease-in' });
  E.saut.w -= 3;
  E.agit = Math.max(E.agit, 0.5);
  sVoix([1, 3], 0.06);
}
function remplirMail(mail, prevenir) {
  const rdv = L.id === 'rdv',
    champ = $(rdv ? 'rmail' : 'pmail'),
    e = verifier(mail);
  Object.assign(RDV, { mail, recu: true });
  if (champ) {
    const t = e ? RATES[e] : rdv ? 'C’est noté. Il ne reste qu’à réserver.' : 'C’est noté. Il ne reste qu’à envoyer.';
    rempli(champ, t, mail);
    if (e) champ.setAttribute('aria-invalid', 'true');
    $(rdv ? 'rnote' : 'pnote').textContent = t; // pour un lecteur d'écran
  } else if (rdv && prevenir) {
    RDV.note = 'C’est noté. Il ne reste qu’à choisir un moment.';
    reformer();
  }
}
function remplirMot(t) {
  const s = t.trim().replace(/^[\s,:.;-]+/, '');
  if (!s) return;
  R_.mots = [R_.mots.trim(), majuscule(s)].filter(Boolean).join('\n').slice(0, 600);
  const champ = $('rmot');
  if (champ) return rempli(champ, 'Votre message', R_.mots);
  RDV.note = 'C’est noté, je joins votre message. Il ne reste qu’à choisir un moment.';
  reformer();
}
/* rend vrai si ce qu'on vient d'écrire remplit le formulaire */
function remplirEnParlant(q, sur, de) {
  const rdv = L.id === 'rdv';
  if (sur === true || L.sort || L.occ || !comp.classList.contains('in') || !(rdv || L.id === 'resume') || (rdv && RDV.part) || (!rdv && ATE.part)) return false;
  const t = plat(q).replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim(),
    champ = $(rdv ? 'rmail' : 'pmail'),
    mail = MAIL_DEDANS.exec(q)?.[0];
  if (mail) {
    // « mon mail est lea@... et je voudrais un site » : son message, c'est « je voudrais un site »
    const autour = q
        .replace(new RegExp(`(?:(?:mets?|mettez|mon|l['’]|voici|et|c['’ ]?est|est|sur|à|adresse|e-?mail|mail)[\\s,:]*)*${mail.replace(/[^a-z0-9@]/gi, '\\$&')}[\\s,.;:]*(?:et\\s+)?`, 'i'), ' ')
        .trim(),
      plus = plat(autour).replace(/[^a-z0-9 ]/g, ' ').replace(AUTOUR_DU_MAIL, ' ').split(' ').filter((m) => m.length > 1).length > 1;
    remplirMail(mail, !plus);
    if (plus) rdv ? remplirMot(autour.replace(POUR_LE_MOT, '')) : parler(autour, de);
    return true;
  }
  if (rdv ? RDV.t : champ) {
    if (VAS_Y_.test(t)) return rdv ? reserver() : envoyerProjet(), true;
    if (/^(efface\w*|supprime\w*|enleve\w*|vide\w*|retire\w*) (le |mon |ce )?(mail|adresse|email)$/.test(t)) return (RDV.mail = ''), (RDV.recu = false), rempli(champ, rdv ? VOTRE_MAIL : ATELIER.mail, ''), true;
  }
  if (!rdv) return false; // le reste corrige son projet : voir corriger_(), dans atelier.js
  if (/^(efface\w*|supprime\w*|enleve\w*|vide\w*|retire\w*) (le |mon |ce )?(message|mot)$/.test(t)) {
    R_.mots = '';
    $('rmot') ? rempli($('rmot'), 'Votre message (facultatif)', '') : reformer();
    return true;
  }
  const dit = POUR_LE_MOT.exec(q);
  if (dit && q.slice(dit[0].length).trim()) return remplirMot(q.slice(dit[0].length)), true;
  if (!RDV.t) return false;
  if (/^(change\w*|modifie\w*|une? autre|pas cette|revenir|choisir)\b.*\b(heure|horaire|creneau|jour|date|moment|calendrier)\b/.test(t)) return changerHeure(), true;
  // une vraie phrase à lui, qui n'est ni une question, ni une date, ni un ordre du site : c'est son message
  const n = t.split(' ').length,
    r = comprendre(q),
    compris = r.id !== 'inconnu' && r.id !== 'probleme' && !resteAComprendre(r, q);
  if (n < (r.net ? 5 : 3) || UNE_QUESTION.test(t) || /\?\s*$/.test(q) || compris || suiteRdv(q) || !SES_MOTS_A_LUI.test(t) || /\b(ses|son|sa|ahmet)\b/.test(t)) return false;
  remplirMot(q);
  return true;
}
/* les fins d'adresse les plus courantes, pendant qu'on écrit la sienne. Ses vraies adresses, seul son navigateur les connaît : il les propose quand on touche le champ vide */
const CHEZ = 'gmail.com icloud.com outlook.fr hotmail.fr hotmail.com yahoo.fr orange.fr free.fr live.fr laposte.net sfr.fr outlook.com proton.me'.split(' ');
addEventListener('input', (e) => {
  const c = e.target;
  if (c.type !== 'email') return;
  const [avant, apres_ = '', trop] = c.value.trim().split('@'),
    l = avant.length > 1 && trop == null ? CHEZ.filter((d) => d.startsWith(apres_.toLowerCase()) && d !== apres_) : [];
  $('mails').innerHTML = l.slice(0, 4).map((d) => `<option value="${ech(avant + '@' + d)}">`).join('');
});

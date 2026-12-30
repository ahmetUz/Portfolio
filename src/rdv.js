/* ================= CONTACT : SON MAIL, ET UN MEET À RÉSERVER =================
   En haut, son adresse et un bouton qui la copie. Dessous, un Google Meet : on touche un jour, puis une heure, on laisse son mail, et c'est réservé.
   Le mot qu'on lui a confié part avec. Les moments libres viennent de l'agenda d'Ahmet, par /api/rdv : voir api/rdv.mjs.
   Ou on le lui dit dans le chat, « le 12 janvier à 16 h 30 » : il choisit le moment lui-même. Voir viser(), et quand() dans cerveau.js.
   Sans serveur, ou tant que l'agenda n'est pas branché, le panneau montre la page Google Agenda. */
const RDV = {
  etat: /^https?:$/.test(location.protocol) ? '' : 'absent', // '' pas encore lu · attend · pret · absent
  C: [], // les débuts libres, en millisecondes
  lu: 0, // quand on les a lus
  t: 0, // celui qu'on a choisi
  duree: 30, // en minutes
  j: 0, // le jour choisi, à minuit : ses heures s'affichent
  dit: false, // ce jour, c'est le visiteur qui l'a choisi. Sinon, c'est le premier libre, proposé en ouvrant
  libre: false, // le moment vient du chat : il répond « c'est libre »
  recu: false, // le mail aussi
  voulu: null, // ce qu'on a demandé dans le chat : « mardi à 14 h »
  h: null, // l'heure à montrer sur son horloge
  mail: '',
  sur: '', // une adresse étrange, mais confirmée
  note: '', // ce qui n'a pas marché
  accueil: '', // ce qu'il dit en ouvrant le calendrier lui-même, pour un renfort : voir suiteRenfort(), dans atelier.js
  ecrire: false, // proposer aussi le mail
  part: false, // la demande est en route
  serre: '', // ' serre' : la carte manque de place, tout se rapproche
};
const jourDe = (t) =>
    new Date(t)
      .toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })
      .replace(/ 1 /, ' 1er '),
  heure_ = (h, m) => `${h}${NB}h${m ? NB + String(m).padStart(2, '0') : ''}`,
  heureDe = (t) => heure_(new Date(t).getHours(), new Date(t).getMinutes()),
  enHeures = (t) => new Date(t).getHours() + new Date(t).getMinutes() / 60,
  minuit = (t) => new Date(t).setHours(0, 0, 0, 0),
  plusTard = (t, n) => new Date(t).setDate(new Date(t).getDate() + n), // n jours plus tard, à la même heure
  rang = (t) => (new Date(t).getDay() + 6) % 7, // sa place dans la semaine. Lundi : 0
  dansJours = (t) => Math.round((new Date(t).setHours(0, 0, 0, 0) - new Date().setHours(0, 0, 0, 0)) / 864e5),
  majuscule = (s) => s[0].toUpperCase() + s.slice(1);
/* vrai si l'horloge du visiteur n'est pas celle de Paris */
const ailleurs = (t) => {
  const o = { hour: 'numeric', minute: 'numeric' },
    d = new Date(t);
  return d.toLocaleTimeString('fr-FR', o) !== d.toLocaleTimeString('fr-FR', { ...o, timeZone: 'Europe/Paris' });
};

/* on lit l'agenda dès qu'on entre dans l'ordi : quand on ouvre le panneau, tout est déjà là */
async function lireCreneaux(frais = false) {
  if (RDV.etat === 'absent' || RDV.etat === 'attend' || (!frais && Date.now() - RDV.lu < 6e4)) return;
  const avant = RDV.etat + RDV.C,
    choisi = RDV.t,
    c = new AbortController(),
    t = setTimeout(() => c.abort(), 12e3);
  let r;
  if (!RDV.lu) RDV.etat = 'attend';
  try {
    r = await fetch('/api/rdv' + (frais ? '?frais=' + Date.now() : ''), { signal: c.signal });
    if (!r.ok) throw r.status;
    const d = await r.json();
    RDV.C = d.creneaux.filter((x) => x > Date.now());
    RDV.duree = d.duree || RDV.duree;
    RDV.lu = Date.now();
    RDV.etat = 'pret';
  } catch {
    // pas de serveur ici, ou agenda pas branché : inutile de réessayer. Une panne, si : en ouvrant le panneau
    if (!RDV.lu) RDV.etat = [404, 405, 501, 503].includes(r?.status) || L.id === 'rdv' ? 'absent' : '';
  } finally {
    clearTimeout(t);
  }
  viser();
  if (RDV.part || RDV.etat + RDV.C === avant) return;
  if (choisi && choisi === RDV.t) {
    if (RDV.C.includes(choisi)) return; // on est en train d'écrire son mail : rien ne bouge
    dejaPris();
  }
  reformer();
}
function dejaPris() {
  RDV.note = `${majuscule(heureDe(RDV.t))} vient d’être pris. Voici ce qu’il reste.`;
  Object.assign(RDV, { j: minuit(RDV.t), dit: true, t: 0, libre: false });
}
/* de quand à quand : « le 12 », « dans trois jours », « la semaine prochaine », « fin janvier ». null : n'importe quand */
function entre(a) {
  const auj = minuit(Date.now()),
    [an, mo] = [new Date(auj).getFullYear(), new Date(auj).getMonth()];
  if (a.le) {
    const [d, m, y] = a.le;
    // sans le mois, le prochain 12 ; sans l'année, le prochain 12 janvier
    let t = m == null ? auj : +new Date(y || an, m, d);
    if (m == null) for (let i = 0; i < 62 && new Date(t).getDate() !== d; i++) t = plusTard(t, 1);
    else if (!y && t < auj) t = +new Date(an + 1, m, d);
    return [t, plusTard(t, 1)];
  }
  if (a.dans != null) return [plusTard(auj, a.dans), plusTard(auj, a.dans + 1)];
  if (a.sem != null) {
    const l = plusTard(auj, 7 * a.sem - rang(auj));
    return [l, plusTard(l, 7)];
  }
  if (a.mois) {
    const [m, de, au] = a.mois,
      y = m < mo ? an + 1 : an;
    return [+new Date(y, m, de), Math.min(+new Date(y, m, au + 1), +new Date(y, m + 1, 1))];
  }
  return a.apres ? [plusTard(auj, 2), Infinity] : null; // « mercredi prochain », dit un mardi, n'est pas demain
}
/* « dispo mardi à 14 h ? », « le 12 janvier », « plutôt 15 h » : il choisit lui-même. Si c'est libre, il ne reste que le mail à laisser ;
   un jour sans heure, le calendrier s'y place. « Dispo quand ? » le montre depuis le début. Rend vrai si le panneau a autre chose à montrer */
const precis = (a) => !!a && Object.values(a).some((x) => x != null);
function viser(a = RDV.voulu) {
  RDV.voulu = null;
  if (!a) return false;
  RDV.recu = false;
  if (!precis(a)) {
    const change = !!RDV.t || RDV.dit;
    Object.assign(RDV, { t: 0, j: 0, dit: false, note: '', ecrire: false, libre: false });
    return change;
  }
  RDV.h = a.h;
  if (RDV.etat !== 'pret') {
    if (RDV.etat !== 'absent') RDV.voulu = a; // on regardera quand l'agenda sera là
    return true;
  }
  if (!RDV.C.length) return true;
  const [de, au] = entre(a) || [0, Infinity],
    jour = !!de || a.j != null, // on parle d'un jour
    ici = !jour && (L.id === 'rdv' ? jourVu() : RDV.dit) ? RDV.j : 0, // « plutôt 15 h » : le jour qu'on voit
    seul = !!ici || !!a.le || a.dans != null || a.j != null, // un seul, pas une semaine
    J = RDV.C.filter((t) => (ici ? minuit(t) === ici : t >= de && t < au && (a.le || a.j == null || new Date(t).getDay() === a.j))),
    P = a.part ? J.filter((t) => enHeures(t) >= a.part[0] && enHeures(t) < a.part[1]) : J,
    t = a.h == null ? 0 : J.find((t) => Math.abs(enHeures(t) - a.h) < 0.01) || 0,
    h = a.h == null ? '' : heure_(Math.floor(a.h), Math.round((a.h % 1) * 60)),
    fin = RDV.C.at(-1),
    pris = !!t && (jour || !!ici),
    proche = t || P[0] || J[0] || RDV.C.reduce((x, y) => (Math.abs(y - de) < Math.abs(x - de) ? y : x));
  Object.assign(RDV, { t: pris ? t : 0, j: minuit(proche), dit: pris || (seul && !!J.length), libre: pris, ecrire: false });
  RDV.note =
    t || (P.length && a.h == null)
      ? ''
      : !J.length
        ? de > fin
          ? `Son agenda s’arrête au ${jourDe(fin).replace(/^\S+ /, '')}. Voici ce qui est libre avant.`
          : seul
            ? 'Ce jour-là, il n’est pas libre. Voici le jour le plus proche.'
            : 'Rien de libre à ce moment-là. Voici le jour le plus proche.'
        : a.h == null
          ? 'Pas à ce moment de la journée. Voici ce qu’il reste.'
          : !jour && !ici
            ? `Rien à ${h} en ce moment. Voici ce qui est libre.`
            : seul
              ? `Ce jour-là, ${h} n’est pas libre. Voici ce qu’il reste.`
              : `Rien à ${h} à ce moment-là. Voici ce qu’il reste.`;
  return true;
}
/* le panneau est ouvert : « mardi », « plutôt 16 h 30 », tapés dans la barre, lui parlent du rendez-vous. Son mail et son message : voir remplir.js */
function suiteRdv(q) {
  if (/\b(pas|sauf|jamais|travaille\w*|bosse\w*|commence\w*|depuis|pourquoi|ferme\w*)\b/.test(plat(q))) return null; // « pas mardi », « il travaille le lundi ? » : l'IA
  const a = quand(plat(q));
  return precis(a) && q.split(/\s+/).length < 9 ? { id: 'rdv', arg: a, ici: true } : null;
}

/* ---- le calendrier ----
   Seulement ce qui est libre : les jours sur une ligne qu'on fait glisser, et dessous les heures du jour choisi.
   Des pastilles unies, comme dans les autres cartes ; celle qu'on a choisie prend l'encre du géant */
const joursLibres = () => {
    const J = new Map(); // un jour, à minuit : ses heures libres
    for (const t of RDV.C) J.set(minuit(t), [...(J.get(minuit(t)) || []), t]);
    return J;
  },
  jourVu = () => joursLibres().has(RDV.j),
  enAttente = () => RDV.etat === '' || RDV.etat === 'attend', // l'agenda arrive
  abrege = (t, o) => new Date(t).toLocaleDateString('fr-FR', o); // « jeu. », « janv. »
/* en ouvrant, il propose le premier jour libre */
function accorder(J) {
  if (J.has(RDV.j)) return;
  RDV.dit = false;
  RDV.j = J.size ? [...J.keys()][0] : 0;
}
const joursCal = (J) =>
  J.size
    ? [...J.keys()]
        .map(
          (t) =>
            `<button type="button" data-j="${t}" aria-pressed="${t === RDV.j}" tabindex="${t === RDV.j ? 0 : -1}" aria-label="${jourDe(t)}"><span>${abrege(t, { weekday: 'short' })}</span><b>${new Date(t).getDate()}</b><span>${abrege(t, { month: 'short' })}</span></button>`,
        )
        .join('')
    : '<i></i>'.repeat(9); // l'agenda arrive : la place des jours est déjà là
function heuresCal(J) {
  if (!J.has(RDV.j)) return '<h4>Je regarde l’agenda d’Ahmet…</h4><div class="heures"></div>';
  const T = J.get(RDV.j),
    j = jourDe(T[0]),
    n = dansJours(T[0]);
  return (
    `<h4>${n === 0 ? 'Aujourd’hui, ' + j : n === 1 ? 'Demain, ' + j : majuscule(j)}${ailleurs(T[0]) ? ' <small>à votre heure</small>' : ''}</h4><div class="heures">` +
    T.map((t) => `<button type="button" data-t="${t}" aria-label="${j} à ${heureDe(t)}">${heureDe(t)}</button>`).join('') +
    '</div>'
  );
}
function calendrier(c) {
  const J = joursLibres(),
    fleche = (n, mot, d) => `<button type="button" class="avance" data-g="${n}" tabindex="-1" aria-label="${mot}"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="${d}"/></svg></button>`;
  return (
    `<div class="cal" style="--encre:${c}"><div class="ligne">${fleche(-1, 'Les jours d’avant', 'M12.4 4.2 6.6 10l5.8 5.8')}<div class="jours" role="group" aria-label="Ses jours libres">${joursCal(J)}</div>${fleche(1, 'Les jours d’après', 'M7.6 4.2l5.8 5.8-5.8 5.8')}</div>` +
    `<div class="du" aria-live="polite">${heuresCal(J)}</div></div>`
  );
}
/* le calendrier change, et la carte ne bouge pas */
function refaireCal() {
  const z = comp.querySelector('.cal'),
    J = joursLibres(),
    l = z.querySelector('.jours');
  accorder(J);
  if ([...l.children].map((b) => b.dataset.j).join() !== [...J.keys()].join()) l.innerHTML = joursCal(J);
  for (const b of l.children) {
    b.setAttribute('aria-pressed', +b.dataset.j === RDV.j);
    b.tabIndex = +b.dataset.j === RDV.j ? 0 : -1;
  }
  z.querySelector('.du').innerHTML = heuresCal(J);
  if (!calme) z.querySelector('.heures').classList.add('vague'); // elles se lèvent une à une : à lui de choisir
  comp.querySelector('.meet p').outerHTML = sousMeet();
  montrerJour(true);
  inviter();
}
/* le jour choisi vient au milieu de la ligne */
function montrerJour(doux) {
  const l = comp.querySelector('.jours'),
    b = l?.querySelector('[aria-pressed=true]');
  if (b) l.scrollTo({ left: b.offsetLeft - (l.clientWidth - b.offsetWidth) / 2, behavior: doux && !calme ? 'smooth' : 'auto' });
  bordsJours();
}
/* les flèches ne sont là que s'il y a des jours de ce côté ; et les heures s'effacent en bas tant qu'il en reste dessous */
function bordsJours() {
  const l = comp.querySelector('.jours'),
    h = comp.querySelector('.heures');
  if (!l) return;
  const r = l.scrollWidth - l.clientWidth;
  h.classList.toggle('plus', h.scrollHeight - h.clientHeight - h.scrollTop > 16);
  l.parentNode.classList.toggle('avant', l.scrollLeft > 6);
  l.parentNode.classList.toggle('apres', l.scrollLeft < r - 6);
}
comp.addEventListener('scroll', (e) => e.target.matches('.jours,.heures') && bordsJours(), { capture: true, passive: true });
function glisserJours(n) {
  const l = comp.querySelector('.jours');
  l.scrollBy({ left: n * (l.clientWidth - 90), behavior: calme ? 'auto' : 'smooth' });
  sClic();
}
function choisirJour(j) {
  if (L.occ || !joursLibres().has(j)) return;
  const demande = !RDV.dit;
  Object.assign(RDV, { j, dit: true, note: '' });
  sClic();
  sNote(rang(j), 0.05);
  if (demande) {
    sVoix([0, 2], 0.05);
    E.agit = Math.max(E.agit, 0.5);
  }
  refaireCal();
}
/* au clavier : gauche et droite, le jour libre d'à côté */
comp.addEventListener('keydown', (e) => {
  const j = +e.target.dataset?.j,
    n = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
  if (!j || !n) return;
  e.preventDefault();
  e.stopPropagation();
  const K = [...joursLibres().keys()],
    but = K[K.indexOf(j) + n];
  if (!but) return;
  choisirJour(but);
  comp.querySelector(`[data-j="${but}"]`).focus({ preventScroll: true });
});

/* ---- son mail ----
   En clair : on le touche pour écrire, ou on le copie. m : le mot à mettre dedans */
const adresse = (m = '') =>
  `<div class="adresse"><div><a ${m ? 'id="envoi" ' : ''}href="${m ? ech(lienMail(m)) : 'mailto:' + MAIL}">${MAIL}</a><button type="button" data-a="copier"><svg viewBox="0 0 20 20" aria-hidden="true"><path class="deux" d="M7.4 7.4h8.4v8.4H7.4zM12.6 7.4V4.2H4.2v8.4h3.2"/><path class="fait" d="m4.6 10.6 3.6 3.6 7.4-8"/></svg><span aria-live="polite">Copier</span></button></div></div>`;
async function copierMail(b) {
  const a = b.previousElementSibling;
  let ok = true;
  try {
    await navigator.clipboard.writeText(MAIL);
  } catch {
    // pas le droit, ou un vieux navigateur : on le sélectionne, et on copie comme avant
    getSelection().selectAllChildren(a);
    ok = document.execCommand('copy');
    if (ok) getSelection().removeAllRanges();
  }
  if (!ok) return; // il reste sélectionné : on peut le copier soi-même
  b.classList.add('copie');
  b.lastElementChild.textContent = 'Copié';
  [2, 4].forEach((k, i) => sNote(k, 0.05, i * 0.08));
  E.saut.w += 1.6;
  E.nb = Math.min(E.nb, 0.1);
  clearTimeout(b.fin);
  b.fin = setTimeout(() => {
    b.classList.remove('copie');
    b.lastElementChild.textContent = 'Copier';
  }, 2000);
}

/* ---- le panneau ---- */
/* sous « Ou réservez un Meet » : ce que c'est, ou sa réponse à ce qu'on lui a demandé dans le chat */
const accueil_ = () => (R_.mots.trim() ? RDV.accueil : ''), // il parle de ses réponses : si elles n'y sont plus, il n'en parle pas
  sousMeet = () => (RDV.note ? `<p class="note" role="status">${fr_(RDV.note)}</p>` : `<p>${accueil_() ? fr_(accueil_()) : `${RDV.duree} minutes en visio. Le lien arrive par mail.`}</p>`);
function contenuRdv(co, h, fin) {
  const c = co,
    m = R_.mots.trim(),
    tete = (t) => `<div class="tete">${h(t, c)}${fin()}</div>`;
  if (RDV.t && !RDV.C.includes(RDV.t)) RDV.t = 0;
  if (RDV.t) {
    const d = new Date(RDV.t),
      quand = `${jourDe(d)} à ${heureDe(d)}`;
    return (
      // le jour tient toujours sur une ligne : --n, le nombre de lettres, règle sa taille
      tete(`<span>${majuscule(jourDe(d))}</span> <span>à${NB}${heureDe(d)}</span>`).replace('style="', `class="quand" style="--n:${jourDe(d).length};`) +
      `<div class="meet"><p>Un Meet de ${RDV.duree} minutes avec Ahmet.</p></div><form id="reserver" class="formulaire" style="--encre:${c}" novalidate><div class="champs">` +
      `<label class="champ" for="rmail"><span>${RDV.recu ? 'C’est noté. Il ne reste qu’à réserver.' : RDV.libre ? 'C’est libre. ' + (RDV.mail ? 'Il ne reste qu’à réserver.' : 'Il me manque juste votre mail.') : VOTRE_MAIL}</span><input id="rmail" type="email" name="email" autocomplete="email" inputmode="email" autocapitalize="off" spellcheck="false" maxlength="254" enterkeyhint="send" value="${ech(RDV.mail)}"></label>` +
      `<label class="champ grand" for="rmot"><span>Votre message${m ? '' : ' (facultatif)'}</span><textarea id="rmot" rows="2" maxlength="600">${ech(R_.mots)}</textarea></label></div>` +
      `<p class="sr" id="rnote" role="alert"></p>${RDV.note ? `<p class="note" role="status">${fr_(RDV.note)}</p>` : ''}` +
      `<div class="actes"><button class="a" style="--c:${c}" type="submit">Réserver</button>${RDV.ecrire ? `<a id="envoi" href="${ech(lienMail(m, 'Rendez-vous ' + quand))}">Écrire à Ahmet</a>` : ''}<button type="button" data-a="heure">Changer d’heure</button></div></form>`
    );
  }
  const haut = tete('Contact') + adresse(m) + (m && H_ > 759 && !accueil_() ? `<p class="mot">Je joins votre message <b>«\u00a0${ech(m)}\u00a0»</b></p>` : ''),
    meet = (sous, t = 'Ou réservez un Meet') => `<div class="meet"><h3 style="color:${c}">${t}</h3>${sous}</div>`;
  if (RDV.etat === 'absent' && AGENDA_CADRE)
    return (
      haut +
      meet(`<p>En visio. <a href="${ech(AGENDA)}" target="_blank" rel="noopener">Ouvrir l’agenda à part</a></p>`) +
      `<iframe class="agenda" title="Choisir un créneau dans l’agenda d’Ahmet" src="${ech(AGENDA_CADRE)}"></iframe>`
    );
  if (!RDV.C.length && !enAttente()) return haut + meet('<p>Écrivez à Ahmet, il vous proposera un moment.</p>', 'Aucun Meet libre pour l’instant');
  accorder(joursLibres());
  return haut + meet(sousMeet()) + calendrier(c);
}
/* une fois le panneau affiché : l'horloge, le calendrier sur le bon jour, et le curseur au bon endroit */
function montrerRdv() {
  const d = RDV.t && new Date(RDV.t),
    aig = d ? d.getHours() + d.getMinutes() / 60 : RDV.h;
  if (aig != null && aig !== E.heure_) reglerHorloge(Math.floor(aig), Math.round((aig % 1) * 60));
  RDV.h = null;
  montrerJour();
  // son mail vient du chat : le curseur reste dans la barre, et c'est à lui de toucher « Réserver »
  if (d && !RDV.recu && !enTrainDEcrire() && !matchMedia('(pointer:coarse)').matches) $('rmail').focus({ preventScroll: true });
  lireCreneaux();
}
/* le panneau change de contenu. La carte reste ouverte, et ne bouge que si elle doit changer de taille */
async function reformer() {
  while (L.occ && scene === 'atelier') await souffler(60);
  if (L.id !== 'rdv' || scene !== 'atelier') return;
  const R = L.R,
    [l, h] = L.dim,
    dim = (L.dim = mesure(R)),
    pareil = dim[0] === l && dim[1] === h,
    d = calme ? 0 : pareil ? 0.16 : 0.42,
    suite = () => {
      montrer(R);
      L.occ = false;
    };
  repos = 0;
  if (pareil && !RDV.t && RDV.C.length && comp.querySelector('.cal')) return refaireCal();
  occuper();
  if (pareil) comp.classList.add('change'); // le texte s'efface, et le suivant prend sa place
  else {
    cacher();
    cadreComp();
    placer(d);
    E.agit = Math.max(E.agit, 0.6);
    sGoutte(380, 0.1);
  }
  apres(d + 0.03, suite);
}
function prendreHeure(t) {
  if (L.occ) return;
  const d = new Date(t);
  Object.assign(RDV, { t, j: minuit(t), dit: true, note: '', ecrire: false, libre: false, recu: false });
  comp.querySelector(`[data-t="${t}"]`)?.setAttribute('aria-pressed', 'true');
  reglerHorloge(d.getHours(), d.getMinutes());
  sClic();
  sNote(d.getHours() % 7, 0.06);
  E.tou = [E.fc[0], E.fc[1] + 1.2 * E.fs.v, E.fc[2] + 0.6, 0.35];
  reformer();
}
function changerHeure() {
  if (L.occ) return;
  RET.recule = true; // on revient au calendrier
  Object.assign(RDV, { j: minuit(RDV.t), dit: true, t: 0, note: '', ecrire: false, libre: false, recu: false });
  reformer();
}

/* ---- réserver ---- */
const ADRESSE = /^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/,
  COQUILLE = /@(gmial|gamil|gnail|gmal|gmai|hotmial|hotmal|outlok|yaho)\.|\.(con|cmo|vom)$/i;
/* rend 'ok', ou ce qui n'a pas marché : 'pris', 'mail', 'doucement', 'attente' */
async function demanderRdv(debut, mail, mot) {
  const c = new AbortController(),
    t = setTimeout(() => c.abort(), 32e3);
  try {
    const r = await fetch('/api/rdv', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ debut, mail, mot: mot.trim() }),
        signal: c.signal,
      }),
      j = await r.json();
    return j.ok ? 'ok' : ['pris', 'mail', 'doucement'].includes(j.erreur) ? j.erreur : 'attente';
  } catch {
    return 'attente';
  } finally {
    clearTimeout(t);
  }
}
const VOTRE_MAIL = 'Votre mail, pour l’invitation';
const RATES = {
  vide: 'Il me faut votre mail.',
  mail: 'Il manque un bout à l’adresse.',
  coquille: 'Drôle d’adresse. C’est bien elle ?',
  doucement: 'Ça fait déjà beaucoup de rendez-vous. Écrivez plutôt à Ahmet.',
  attente: 'Je n’ai pas eu de réponse. Si l’invitation arrive, c’est bon. Sinon, écrivez à Ahmet.',
};
function verifier(mail) {
  if (!mail) return 'vide';
  if (!ADRESSE.test(mail)) return 'mail';
  if (COQUILLE.test(mail) && RDV.sur !== mail) {
    RDV.sur = mail;
    return 'coquille';
  }
  return '';
}
async function reserver() {
  if (RDV.part || L.occ || !RDV.t) return;
  const f = $('reserver'),
    champ = $('rmail'),
    b = f.querySelector('[type=submit]'),
    t = RDV.t,
    mail = (RDV.mail = champ.value.trim()),
    // l'erreur prend la place du titre du champ : rien d'autre ne bouge
    rater = (k) => {
      champ.previousElementSibling.textContent = $('rnote').textContent = RATES[k];
      champ.setAttribute('aria-invalid', 'true');
      champ.focus({ preventScroll: true });
      E.saut.w -= 3;
      sVoix([2, 1], 0.06);
    },
    e = verifier(mail);
  if (e) return rater(e);
  RDV.part = true;
  b.disabled = true;
  b.textContent = 'Je réserve…';
  if (matchMedia('(pointer:coarse)').matches) document.activeElement?.blur?.();
  E.agit = 1;
  sVoix([0, 1, 2], 0.06);
  const r = await demanderRdv(t, mail, R_.mots);
  while (L.occ && scene === 'atelier') await souffler(60);
  RDV.part = false;
  const la = L.id === 'rdv' && RDV.t === t; // le formulaire est toujours là
  if (r === 'ok') return reserve(t, la);
  if (r === 'mail' && la) {
    b.disabled = false;
    b.textContent = 'Réserver';
    return rater('mail');
  }
  if (r === 'pris') {
    RDV.C = RDV.C.filter((x) => x !== t);
    RDV.t = t;
    dejaPris();
    lireCreneaux(true);
  } else Object.assign(RDV, { note: RATES[r], ecrire: true });
  if (L.id === 'rdv') reformer();
  else if (!L.id && scene === 'atelier')
    dire('Votre rendez-vous n’est pas encore pris.', [['Réessayer', 'rdv']]);
}
/* c'est réservé : la demande remonte vers Ahmet, et il devient le jour du rendez-vous */
function reserve(t, la) {
  const n = dansJours(t),
    r = comp.getBoundingClientRect();
  RDV.C = RDV.C.filter((x) => x !== t);
  Object.assign(RDV, { t: 0, j: 0, dit: false, libre: false, recu: false, note: '', accueil: '', ecrire: false });
  R_.mots = '';
  if (scene !== 'atelier') return;
  if (la) envoler([E.bc[0], E.bc[1], E.bc[2] + 0.8]);
  repondre({
    v: n === 0 ? 'À très vite' : n === 1 ? 'À demain' : 'À ' + jourDe(t).split(' ')[0],
    d: `C’est réservé, ${jourDe(t)} à ${heureDe(t)}. L’invitation part dans votre boîte mail.`,
    de: la ? [r.left + r.width / 2, r.top + r.height * 0.7] : null,
  });
}
comp.addEventListener('input', (e) => {
  if (e.target.id === 'rmot') {
    R_.mots = e.target.value;
    frappe = 1.2; // il regarde ce qu'on écrit
  }
  if (e.target.id === 'rmail') {
    RDV.mail = e.target.value;
    e.target.removeAttribute('aria-invalid');
    e.target.previousElementSibling.textContent = VOTRE_MAIL;
    $('rnote').textContent = '';
  }
});

/* la version texte : le même agenda, dans un formulaire tout simple */
async function rdvTexte() {
  lireCreneaux();
  while (RDV.etat === 'attend') await souffler(100);
  if (RDV.etat !== 'pret' || !RDV.C.length) return;
  const z = $('texteRdv'),
    J = new Map();
  for (const t of RDV.C) J.set(jourDe(t), [...(J.get(jourDe(t)) || []), t]);
  z.innerHTML =
    `<h2>Réserver un Meet</h2><p>${RDV.duree} minutes en visio. Le lien arrive par mail.</p>` +
    '<form novalidate><label for="tt">Un moment libre</label><select id="tt">' +
    [...J]
      .map(
        ([j, T]) =>
          `<optgroup label="${majuscule(j)}">${T.map((t) => `<option value="${t}">${j} à ${heureDe(t)}</option>`).join('')}</optgroup>`,
      )
      .join('') +
    `</select><label for="tmail">Votre mail, pour l’invitation</label><input id="tmail" name="email" type="email" autocomplete="email" maxlength="254" aria-describedby="tnote" value="${ech(RDV.mail)}">` +
    `<label for="tmot">Votre message (facultatif)</label><textarea id="tmot" rows="4" maxlength="600">${ech(R_.mots)}</textarea>` +
    '<p id="tnote" role="alert"></p><button type="submit">Réserver</button></form>';
  z.querySelector('form').onsubmit = async (e) => {
    e.preventDefault();
    const b = z.querySelector('button'),
      t = +$('tt').value,
      mail = (RDV.mail = $('tmail').value.trim()),
      k = verifier(mail);
    if (b.disabled) return;
    if (k) {
      $('tnote').textContent = RATES[k];
      return $('tmail').focus();
    }
    b.disabled = true;
    b.textContent = 'Un instant…';
    const r = await demanderRdv(t, mail, $('tmot').value);
    b.disabled = false;
    b.textContent = 'Réserver';
    if (r === 'ok' || r === 'pris') RDV.C = RDV.C.filter((x) => x !== t);
    if (r === 'ok') {
      z.innerHTML = `<h2 tabindex="-1">C’est réservé</h2><p>${majuscule(jourDe(t))} à ${heureDe(t)}. L’invitation part à ${ech(mail)}.</p>`;
      return z.firstChild.focus();
    }
    if (r === 'pris') $('tt').selectedOptions[0].remove();
    $('tnote').textContent = r === 'pris' ? 'Ce moment vient d’être pris. Choisissez-en un autre.' : RATES[r];
  };
}

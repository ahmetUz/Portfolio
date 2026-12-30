/* ================= LE RENDEZ-VOUS =================
   Les moments libres viennent de l'agenda d'Ahmet, par /api/rdv : voir api/rdv.mjs.
   Un calendrier : on touche un jour, puis une heure, on laisse son mail, et c'est réservé. Le mot qu'on lui a confié part avec.
   Ou on le lui dit dans le chat, « le 12 janvier à 16 h 30 » : il choisit le moment lui-même. Voir viser(), et quand() dans cerveau.js.
   Sans serveur, ou tant que l'agenda n'est pas branché, le panneau montre la page Google Agenda. */
const RDV = {
  etat: /^https?:$/.test(location.protocol) ? '' : 'absent', // '' pas encore lu · attend · pret · absent
  C: [], // les débuts libres, en millisecondes
  lu: 0, // quand on les a lus
  t: 0, // celui qu'on a choisi
  j: 0, // le jour choisi, à minuit : ses heures s'affichent tant qu'on voit son mois
  dit: false, // ce jour, c'est le visiteur qui l'a choisi. Sinon, c'est le premier libre, proposé en ouvrant
  m: 0, // le mois qu'on feuillette : année x 12 + mois. 0 : celui du jour choisi
  an: 0, // l'année affichée, quand on choisit le mois ; 0 : on voit les jours
  libre: false, // le moment vient du chat : il répond « c'est libre »
  recu: false, // le mail aussi
  voulu: null, // ce qu'on a demandé dans le chat : « mardi à 14 h »
  h: null, // l'heure à montrer sur son horloge
  mail: '',
  sur: '', // une adresse étrange, mais confirmée
  note: '', // ce qui n'a pas marché
  ecrire: false, // proposer aussi le mail
  part: false, // la demande est en route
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
    RDV.C = (await r.json()).creneaux.filter((x) => x > Date.now());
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
  Object.assign(RDV, { j: minuit(RDV.t), dit: true, m: 0, an: 0, t: 0, libre: false });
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
  if (a.mail) {
    Object.assign(RDV, { mail: a.mail, recu: true, note: '' });
    return !!RDV.t;
  }
  RDV.recu = false;
  if (!precis(a)) {
    const change = !!RDV.t || RDV.dit || !!RDV.m || !!RDV.an;
    Object.assign(RDV, { t: 0, j: 0, dit: false, m: 0, an: 0, note: '', ecrire: false, libre: false });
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
  Object.assign(RDV, { t: pris ? t : 0, j: minuit(proche), dit: pris || (seul && !!J.length), m: 0, an: 0, libre: pris, ecrire: false });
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
/* le panneau est ouvert : « mardi », « plutôt 16 h 30 » ou un mail, tapés dans la barre, lui parlent du rendez-vous */
function suiteRdv(q) {
  if (RDV.t && ADRESSE.test(q)) return { id: 'rdv', arg: { mail: q }, ici: true };
  const a = quand(plat(q));
  return precis(a) && q.split(/\s+/).length < 9 ? { id: 'rdv', arg: a, ici: true } : null;
}

/* ---- le calendrier ---- */
const joursLibres = () => {
  const J = new Map(); // un jour, à minuit : ses heures libres
  for (const t of RDV.C) J.set(minuit(t), [...(J.get(minuit(t)) || []), t]);
  return J;
};
const moisDu = (t) => new Date(t).getFullYear() * 12 + new Date(t).getMonth(),
  nomDuMois = (m, o = 'long') => majuscule(new Date(Math.floor(m / 12), m % 12, 1).toLocaleDateString('fr-FR', { month: o })),
  semainesDe = (m) => Math.ceil((rang(new Date(Math.floor(m / 12), m % 12, 1)) + new Date(Math.floor(m / 12), (m % 12) + 1, 0).getDate()) / 7),
  moisLibres = (J) => [...new Set([...J.keys()].map(moisDu))], // ceux où il reste quelque chose
  moisVu = () => RDV.m || moisDu(RDV.j || Date.now()),
  jourVu = () => !!RDV.j && !RDV.an && moisDu(RDV.j) === moisVu(), // le jour choisi est dans le mois affiché
  enAttente = () => RDV.etat === '' || RDV.etat === 'attend'; // l'agenda arrive
/* il demande toujours ce qu'il manque */
const question = () =>
  (enAttente() ? 'On en parle quand' : RDV.an ? 'Quel mois' : !jourVu() ? 'Quel jour' : RDV.dit ? 'À quelle heure' : 'On en parle quand') + '\u00a0?';
/* en ouvrant, il propose le premier jour libre. Dès que le visiteur feuillette, plus rien ne se choisit à sa place */
function accorder(J) {
  if (J.has(RDV.j)) return;
  RDV.dit = false;
  RDV.j = RDV.m || !J.size ? 0 : [...J.keys()][0];
}
/* l'en-tête : le mois et l'année, qu'on touche pour choisir, et deux flèches */
function enTeteCal(J) {
  const v = moisVu(),
    M = moisLibres(J),
    [ici, l] = RDV.an ? [RDV.an, M.map((m) => Math.floor(m / 12))] : [v, M],
    mois = `${nomDuMois(v)} ${Math.floor(v / 12)}`,
    fleche = (n, mot, d) =>
      `<button type="button" class="perle" data-m="${n}" aria-label="${mot}"${l.some((x) => (x - ici) * n > 0) ? '' : ' disabled'}><svg viewBox="0 0 20 20" aria-hidden="true"><path d="${d}"/></svg></button>`;
  return (
    fleche(-1, RDV.an ? 'Année précédente' : 'Mois précédent', 'M12.4 4.2 6.6 10l5.8 5.8') +
    `<button type="button" class="date" data-m="0" aria-label="${RDV.an ? RDV.an + ', revenir aux jours' : mois + ', choisir le mois'}" aria-expanded="${!!RDV.an}"${J.size ? '' : ' disabled'}>${RDV.an || mois}<svg viewBox="0 0 20 20" aria-hidden="true"><path d="${RDV.an ? 'M5 12.6 10 7.6l5 5' : 'M5 7.6l5 5 5-5'}"/></svg></button>` +
    fleche(1, RDV.an ? 'Année suivante' : 'Mois suivant', 'M7.6 4.2l5.8 5.8-5.8 5.8')
  );
}
/* les jours du mois affiché, ou les douze mois de l'année affichée */
function grilleCal(J) {
  const v = moisVu();
  if (RDV.an) {
    const M = new Set(moisLibres(J));
    return `<div class="douze">${[...Array(12).keys()]
      .map((i) => RDV.an * 12 + i)
      .map((m) => (M.has(m) ? `<button type="button" class="perle" data-mois="${m}" aria-pressed="${m === v}">${nomDuMois(m, 'short')}</button>` : `<span>${nomDuMois(m, 'short')}</span>`))
      .join('')}</div>`;
  }
  const an = Math.floor(v / 12),
    mo = v % 12,
    auj = minuit(Date.now()),
    porte = jourVu() ? RDV.j : [...J.keys()].find((t) => moisDu(t) === v); // au clavier, on entre par ce jour
  return (
    `<div class="sem" aria-hidden="true">${[...'LMMJVSD'].map((x) => `<span>${x}</span>`).join('')}</div><div class="jours">` +
    [...Array(new Date(an, mo + 1, 0).getDate()).keys()]
      .map((i) => {
        const t = +new Date(an, mo, i + 1),
          ou = (i ? '' : ` style="grid-column:${rang(t) + 1}"`) + (t === auj ? ' aria-current="date"' : '');
        return J.has(t)
          ? `<button type="button" class="perle" data-j="${t}" aria-pressed="${t === RDV.j}" tabindex="${t === porte ? 0 : -1}" aria-label="${jourDe(t)}"${ou}>${i + 1}</button>`
          : `<span${ou}>${i + 1}</span>`;
      })
      .join('') +
    '</div>'
  );
}
/* sous les jours : les heures du jour choisi. Tant qu'il n'y en a pas dans ce mois, il attend */
function heuresCal(J) {
  if (!jourVu() || !J.has(RDV.j))
    return `<p class="aide">${enAttente() ? 'Je regarde l’agenda d’Ahmet…' : RDV.an ? 'Choisissez un mois pour voir ses jours.' : 'Choisissez un jour pour voir ses heures.'}</p>`;
  const T = J.get(RDV.j),
    j = jourDe(T[0]),
    n = dansJours(T[0]),
    bref = j.split(' ').slice(0, 2).join(' '); // « mardi 5 » : demain, le mois va de soi
  return (
    `<h3>${n === 0 ? 'Aujourd’hui, ' + bref : n === 1 ? 'Demain, ' + bref : majuscule(j)}${ailleurs(T[0]) ? ' <small>à votre heure</small>' : ''}</h3><div class="heures">` +
    T.map((t) => `<button type="button" class="perle" data-t="${t}" aria-label="${j} à ${heureDe(t)}">${heureDe(t)}</button>`).join('') +
    '</div>'
  );
}
/* --n et --l : la place du mois le plus long, et du jour qui a le plus d'heures. La carte garde donc sa taille d'un mois à l'autre,
   et avant même que l'agenda soit là : il va toujours six semaines plus loin */
function calendrier(c) {
  const J = joursLibres(),
    M = [moisDu(Date.now()), moisDu(plusTard(Date.now(), 31)), moisDu(plusTard(Date.now(), 45)), ...moisLibres(J)],
    l = Math.max(1, ...[...J.values()].map((T) => T.length));
  return (
    `<div class="cal plaque ${CAL.mise.c}${ailleurs(RDV.C[0] || Date.now()) ? ' loin' : ''}" style="--encre:${c};--n:${Math.max(...M.map(semainesDe))};--l:${Math.min(2, Math.ceil(l / 4))};--r:${CAL.mise.r}px">` +
    `<div class="entete">${enTeteCal(J)}</div><div class="grille" role="group" aria-label="Ses jours libres">${grilleCal(J)}</div>` +
    `<div class="du" aria-live="polite">${heuresCal(J)}</div></div>`
  );
}
/* la taille d'un jour, et les heures dessous ou à côté : ce qui tient le mieux dans la carte, sur n'importe quel écran.
   On essaie dans la page cachée qui sert à mesurer, avec le mois et la réponse les plus longs : ensuite, plus rien ne bouge.
   haut : la hauteur de la carte, au plus */
function ajusterCal(haut) {
  const z = jauge.querySelector('.cal');
  if (!z) return;
  const [h2, d, e, g, H] = ['.tete h2', '.date', '.entete', '.grille', '.heures'].map((q) => jauge.querySelector(q)),
    tient = (c, r) => {
      habillerCal(z, { c, r });
      return (
        jauge.offsetHeight <= haut &&
        7 * (r + 2) <= g.clientWidth &&
        d.offsetWidth + 2 * e.firstChild.offsetWidth + 6 <= e.clientWidth &&
        (!H || H.scrollWidth <= H.clientWidth)
      );
    };
  h2.className = 'reponse';
  h2.textContent = 'Son agenda s’arrête au 12 septembre. Voici ce qui est libre avant.';
  d.firstChild.data = 'Septembre 2026';
  let mieux = null;
  for (const c of ['', 'cote', 'serre', 'cote serre']) {
    let a = 12,
      b = 44;
    while (a < b) {
      const m = (a + b + 1) >> 1;
      if (tient(c, m)) a = m;
      else b = m - 1;
    }
    // des jours assez grands pour le doigt, d'abord. Ensuite : aéré plutôt que serré, et les heures à côté sur une carte large
    const note = (tient(c, a) ? 0 : -200) + (a < 32 ? 2 * a : 64 + (a - 32) / 2) + (c.includes('serre') ? 0 : 5) + (c.includes('cote') ? (jauge.offsetWidth > 470 ? 4 : -3) : 0);
    if (!mieux || note > mieux.note) mieux = { c, r: a, note };
  }
  habillerCal(z, (CAL.mise = mieux));
}
/* un téléphone qu'on tourne : la carte déjà ouverte prend la nouvelle mesure */
function rhabiller() {
  const f = comp.querySelector('.formulaire'),
    h = comp.querySelector('.page+h2');
  habillerCal(comp.querySelector('.cal'), CAL.mise);
  if (f) f.className = 'formulaire ' + CAL.forme;
  if (h) h.style.fontSize = CAL.titre + 'px';
  if (CAL.z) viserGoutte();
}
function habillerCal(z, { c, r }) {
  if (!z) return;
  for (const k of ['cote', 'serre']) z.classList.toggle(k, c.includes(k));
  z.style.setProperty('--r', r + 'px');
}
/* le même essai pour le mail et le message, dans la carte que le calendrier a taillée */
function ajusterForm(haut) {
  const f = jauge.querySelector('.formulaire');
  // le jour et l'heure, en aussi grand que « Fermer » le permet
  const h = jauge.querySelector('.page+h2');
  for (CAL.titre = 27; CAL.titre > 12; CAL.titre--) {
    h.style.fontSize = CAL.titre + 'px';
    if (h.lastChild.offsetWidth <= h.clientWidth) break;
  }
  for (const c of f.offsetWidth > 330 ? ['', 'serre', 'cote', 'cote serre'] : ['', 'serre']) {
    f.className = 'formulaire ' + (CAL.forme = c);
    if (jauge.offsetHeight <= haut) return;
  }
}
/* le calendrier change, et la carte ne bouge pas. sens : de quel côté arrivent les jours */
function refaireCal(sens = 0) {
  const z = comp.querySelector('.cal'),
    J = joursLibres(),
    g = z.querySelector('.grille');
  accorder(J);
  z.querySelector('.entete').innerHTML = enTeteCal(J);
  g.innerHTML = grilleCal(J);
  z.querySelector('.du').innerHTML = heuresCal(J);
  CAL.vu = moisVu();
  questionner();
  // d'une page à l'autre, la goutte ne se promène pas : elle renaît sur le jour choisi, s'il est là
  Object.assign(CAL, { w: nb(0), h: nb(0) });
  viserGoutte();
  if (!calme) g.animate([{ opacity: 0, transform: sens ? `translateX(${sens * 26}px)` : 'scale(.94)' }, { opacity: 1, transform: 'none' }], { duration: 240, easing: 'cubic-bezier(.2,.9,.3,1)' });
}
/* sa question, ou sa réponse, prend la place du titre */
function questionner() {
  const h = comp.querySelector('.tete h2');
  h.className = RDV.note ? 'reponse' : '';
  h.innerHTML = RDV.note ? fr_(RDV.note) : question();
  inviter();
}
/* on touche un jour : la goutte y glisse, ses heures arrivent, et il demande laquelle */
function choisirJour(j) {
  if (L.occ || !joursLibres().has(j)) return;
  const sens = Math.sign(moisDu(j) - moisVu()),
    demande = !jourVu() || !RDV.dit;
  Object.assign(RDV, { j, dit: true, m: 0, an: 0, note: '' });
  sClic();
  sNote(rang(j), 0.05);
  if (demande) {
    sVoix([0, 2], 0.05);
    E.agit = Math.max(E.agit, 0.5);
  }
  if (sens) return refaireCal(sens);
  const z = comp.querySelector('.cal');
  for (const x of z.querySelectorAll('[data-j]')) {
    x.setAttribute('aria-pressed', +x.dataset.j === j);
    x.tabIndex = +x.dataset.j === j ? 0 : -1;
  }
  z.querySelector('.du').innerHTML = heuresCal(joursLibres());
  if (!calme) z.querySelector('.heures').classList.add('vague'); // elles se lèvent une à une : à lui de choisir
  questionner();
  viserGoutte();
}
/* les flèches passent au mois libre d'à côté, ou à l'année ; le titre montre les douze mois.
   Le jour choisi reste choisi : on le retrouve en revenant à son mois */
function tournerPage(n) {
  if (L.occ) return;
  if (!n) RDV.an = RDV.an ? 0 : Math.floor(moisVu() / 12);
  else if (RDV.an) RDV.an += n;
  else {
    const v = moisVu(),
      M = moisLibres(joursLibres()),
      m = n > 0 ? M.find((x) => x > v) : M.findLast((x) => x < v);
    if (!m) return;
    RDV.m = m;
    sNote(m % 7, 0.05);
  }
  RDV.note = '';
  sClic();
  refaireCal(n);
  // la flèche vient d'être redessinée : au clavier, on reste dessus
  if (clavier) (comp.querySelector(`.entete [data-m="${n}"]:not(:disabled)`) || comp.querySelector('.date')).focus({ preventScroll: true });
}
function choisirMois(m) {
  if (L.occ) return;
  Object.assign(RDV, { m, an: 0, note: '' });
  sClic();
  sNote(m % 7, 0.05);
  refaireCal();
  if (clavier) comp.querySelector('[data-j][tabindex="0"]')?.focus({ preventScroll: true });
}
/* au doigt : on pousse le calendrier de côté, et le mois tourne */
let pousse = null;
comp.addEventListener('pointerdown', (e) => (pousse = e.pointerType === 'touch' && e.target.closest('.cal') ? [e.clientX, e.clientY] : null));
comp.addEventListener('pointerup', (e) => {
  const [x, y] = pousse || [0, 0],
    d = e.clientX - x;
  if (!pousse || Math.abs(d) < 44 || Math.abs(e.clientY - y) > Math.abs(d) * 0.6) return void (pousse = null);
  pousse = null;
  const f = comp.querySelector(`.entete .perle[data-m="${d < 0 ? 1 : -1}"]`);
  if (f && !f.disabled) tournerPage(d < 0 ? 1 : -1);
});
/* au clavier : gauche et droite, le jour libre d'à côté ; haut et bas, la semaine d'avant ou d'après */
comp.addEventListener('keydown', (e) => {
  const j = +e.target.dataset?.j,
    n = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 7, ArrowUp: -7 }[e.key];
  if (!j || !n) return;
  e.preventDefault();
  e.stopPropagation();
  const K = [...joursLibres().keys()],
    i = K.indexOf(j),
    but = Math.abs(n) === 1 ? K[i + n] : n > 0 ? K.find((x) => x >= plusTard(j, 7)) : K.findLast((x) => x <= plusTard(j, -7));
  if (!but) return;
  choisirJour(but);
  comp.querySelector(`[data-j="${but}"]`).focus();
});

/* ---- son verre et sa peinture ----
   Ce qu'on touche est en verre, ce qu'on lit et ce qu'on écrit reste uni. Le calendrier est une plaque pleine de l'encre du géant,
   avec une goutte claire sur ce qu'on a choisi. Le même verre que la barre : voir verser(), dans verre.js.
   En ouvrant, il crache une boule de peinture, et la plaque naît là où elle s'écrase. Une fois l'heure choisie, la carte reste ouverte :
   le calendrier s'abaisse, découvre le mail et le message, et devient le bouton « Réserver ». « Changer d'heure » le fait remonter */
const CAL = {
  mise: { c: '', r: 34 }, // la disposition et la taille des jours : voir ajusterCal()
  forme: '', // celle du formulaire
  titre: 22, // et la taille de son titre
  vu: 0, // le mois qu'on voit
  z: null, // la plaque, dans la page
  k: nb(0), // 0 : là d'où elle part, 1 : à sa place
  de: null, // là d'où elle part : l'endroit de l'impact, ou sa place à l'étape d'avant
  q: null, // où elle est : milieu, largeur, hauteur, échelle
  b: null, // où est la goutte dans la plaque, et sa taille
  x: nb(0),
  y: nb(0),
  w: nb(0),
  h: nb(0),
  r: 0, // la goutte ondule encore un peu en arrivant
  o: 0, // la plaque aussi, après un choc
  mue: false, // elle passe du calendrier au bouton, ou du bouton au calendrier
  boule: null, // la boule en vol
  choc: null, // elle vient de s'écraser
  N: [], // ce qui gicle
  fin: false, // on referme
};
/* la goutte vise ce qu'on a choisi : un jour, un mois, une heure. Rien à montrer : elle disparaît.
   Les distances viennent de la mise en page, pas de l'écran : ce qui glisse encore ne la trompe pas */
function viserGoutte(b = comp.querySelector('.grille [aria-pressed=true]')) {
  const z = (CAL.z = comp.querySelector('.plaque'));
  if (!z || !b) return void (CAL.b = null);
  let x = b.offsetWidth / 2,
    y = b.offsetHeight / 2;
  for (let n = b; n && n !== z; n = n.offsetParent) {
    x += n.offsetLeft;
    y += n.offsetTop - (n.parentNode.scrollTop || 0);
  }
  const rond = !!b.dataset.j, // un jour est dans un rond, le reste garde sa forme
    r = Math.min(b.offsetWidth, b.offsetHeight) + 3;
  if (!CAL.b || Math.hypot(CAL.b[0] - x, CAL.b[1] - y) > 6) {
    CAL.r = 2.4;
    z.classList.remove('posee');
  }
  CAL.b = [x, y, rond ? r : b.offsetWidth + 3, r];
}
const lieuDe = (z) => {
  const q = z.getBoundingClientRect(),
    o = cv.getBoundingClientRect().top; // la page peut être levée par le clavier : voir leverPage()
  return [q.left + q.width / 2, q.top - o + q.height / 2, q.width, q.height, q.width / z.offsetWidth];
};
/* il crache une boule de peinture sur la carte. fin : ce qui arrive quand elle s'écrase */
function cracher(fin) {
  const t = pj([HD[0].v, HD[1].v, HD[2].v]),
    [x, y, , h] = lieuDe(comp.querySelector('.plaque')),
    B = (CAL.boule = { u: 0, de: [((t[0] / asp + 1) / 2) * W_, ((1 - t[1]) / 2) * H_], a: [x, y - h * 0.04] });
  E.oc = 1.8; // sa couronne s'ouvre
  E.agit = Math.max(E.agit, 0.8);
  sVoix([3, 1], 0.06);
  sGoutte(460, 0.13);
  anim(
    0.38,
    (u) => (B.u = u),
    () => {
      CAL.boule = null;
      E.oc = 0.6;
      E.saut.w -= 2;
      sPlouf(0.2);
      sGoutte(210, 0.16);
      Object.assign(CAL, { de: [...B.a, 40, 40], k: nb(0), w: nb(0), h: nb(0), o: 9, mue: false, fin: false });
      CAL.choc = { t: 0, B: [0, 1, 2, 3, 0].map((c) => [c, rr(0.18, 0.82), Math.random()]) };
      gicler(B.a[0], B.a[1], 1);
      fin();
    },
  );
}
/* le calendrier devient le bouton, ou l'inverse : le texte s'efface, puis la plaque change de forme. fin : le nouveau contenu */
function muer(fin) {
  // la goutte claire a sauté sur l'heure qu'on vient de toucher : on lui laisse le temps d'y arriver
  const t = comp.querySelector('.cal [data-t][aria-pressed=true]') ? 0.2 : 0;
  CAL.o = 4;
  apres(t, () => {
    comp.classList.add('change');
    CAL.b = null; // elle se fond dans la peinture
  });
  apres(t + 0.13, () => {
    Object.assign(CAL, { de: plaqueLa(), k: nb(0), w: nb(0), h: nb(0), o: 5, mue: true });
    sGoutte(330, 0.1);
    fin();
    comp.classList.add('mue');
  });
}
/* quelques gouttes partent de tous les côtés, puis retombent */
const gicler = (x, y, f) => {
  const a = rr(0, 6.28);
  CAL.N = [0, 1, 2, 3].map((i) => {
    const b = a + i * 1.57 + rr(-0.5, 0.5),
      v = rr(300, 560) * f;
    return { x: x + Math.cos(b) * 60, y: y + Math.sin(b) * 60, vx: Math.cos(b) * v, vy: Math.sin(b) * v - 220 * f, r: rr(5, 11) };
  });
};
/* où en est la plaque : elle part de l'impact, ou de sa place d'avant, et en refermant, elle coule vers le bas.
   Du calendrier au bouton, elle descend d'abord, et se resserre à la fin. Du bouton au calendrier, elle s'élargit, puis monte */
function plaqueLa() {
  const [x, y, l, h] = CAL.q,
    k = CAL.k.v,
    p = Math.min(1, k),
    d = CAL.de || CAL.q;
  if (CAL.fin) return [x, y + (h / 2) * (1 - p), Math.max(16, l * Math.pow(p, 0.55)), Math.max(12, h * k)];
  const c = !CAL.mue || k <= 0 || k >= 1 ? k : l < d[2] ? Math.pow(k, 2.2) : 1 - Math.pow(1 - k, 2.2);
  return [mix(d[0], x, c), mix(d[1], y, k), Math.max(14, mix(d[2], l, c)), Math.max(12, mix(d[3], h, k))];
}
/* le calendrier ne se voit que dans la plaque qui s'ouvre. Le mail, le message et « Changer d'heure », là où elle vient de partir */
function decouvrir(z) {
  const c = z.matches('.cal') ? z : comp.querySelector('.champs'),
    a = z.nextElementSibling,
    q = lieuDe(c),
    [X, Y, w, t] = plaqueLa(),
    b = (n) => Math.max(0, n / q[4]).toFixed(1) + 'px ',
    [haut, bas] = [q[1] - q[3] / 2, q[1] + q[3] / 2];
  if (c !== z) for (let n = a; n; n = n.nextElementSibling) n.style.opacity = calme || CAL.k.v > 0.985 ? '' : ss(0.9, 0.985, CAL.k.v).toFixed(2);
  c.style.clipPath =
    calme || CAL.k.v > 0.985
      ? ''
      : c === z
        ? `inset(${b(Y - t / 2 - haut + 3)}${b(q[0] + q[2] / 2 - X - w / 2 + 3)}${b(bas - Y - t / 2 + 3)}${b(X - w / 2 - q[0] + q[2] / 2 + 3)}round 24px)`
        : `inset(0 0 ${b(bas - Y + t / 2 + 6)}0)`;
}
function vivreCalendrier(dt) {
  const z = CAL.z,
    vu = !!z && z.isConnected && L.id === 'rdv' && comp.classList.contains('in') && !comp.classList.contains('nue');
  for (const g of CAL.N) {
    g.vy += 1300 * dt;
    g.x += g.vx * dt;
    g.y += g.vy * dt;
    g.r -= dt * 9;
  }
  CAL.N = CAL.N.filter((g) => g.r > 1 && g.y < H_ + 20);
  if (!vu && CAL.k.v < 0.03) {
    if (CAL.q) {
      Object.assign(CAL, { q: null, de: null, b: null, mue: false, choc: null, fin: false });
      Object.assign(RDV, { m: 0, an: 0 }); // en rouvrant, on revient au mois du jour choisi
    }
    CAL.k.v = CAL.k.w = CAL.w.v = CAL.h.v = CAL.w.w = CAL.h.w = 0;
    return;
  }
  const ne = !CAL.q || CAL.w.v < 9; // la goutte naît sur place
  if (vu) {
    CAL.q = lieuDe(z);
    CAL.fin = false;
  } else if (!CAL.fin) {
    // on referme : la peinture coule vers lui
    CAL.fin = true;
    CAL.o = 7;
    if (!calme) gicler(CAL.q[0], CAL.q[1] + CAL.q[3] * 0.3, 0.6);
  }
  const [x, y, l, h, e] = CAL.q,
    b = vu && CAL.b,
    [X, Y] = b ? [x - l / 2 + b[0] * e, y - h / 2 + b[1] * e] : [CAL.x.v, CAL.y.v];
  if (calme || ne) Object.assign(CAL, { x: nb(X), y: nb(Y) });
  if (calme) Object.assign(CAL, { k: nb(+vu), w: nb(b ? b[2] * e : 0), h: nb(b ? b[3] * e : 0) });
  else
    for (let i = 0; i < 2; i++) {
      res(CAL.k, +vu, vu ? (CAL.mue ? 62 : 95) : 130, vu ? (CAL.mue ? 13.4 : 15) : 23, dt / 2);
      res(CAL.x, X, 230, 23, dt / 2);
      res(CAL.y, Y, 230, 23, dt / 2);
      res(CAL.w, b ? b[2] * e : 0, 200, 18, dt / 2);
      res(CAL.h, b ? b[3] * e : 0, 200, 18, dt / 2);
    }
  // le chiffre ne change de couleur que quand la goutte est arrivée dessous
  if (vu) decouvrir(z);
  if (b) z.classList.toggle('posee', Math.hypot(CAL.x.v - X, CAL.y.v - Y) < 9 && CAL.w.v > b[2] * e * 0.72 && CAL.k.v > 0.6);
  CAL.r *= Math.exp(-dt * 3.4);
  CAL.o *= Math.exp(-dt * 3);
  if (CAL.choc && (CAL.choc.t += dt) > 0.85) CAL.choc = null;
}
/* V : la plaque ou la goutte, puis ce qui déborde ; D : ce qui ondule ; N : ce qui gicle */
function poserVerre(V, D, N, o) {
  const b = [1e4, 1e4, -1e4, -1e4],
    voir = (x, y, w, h) => {
      b[0] = Math.min(b[0], x - w);
      b[1] = Math.min(b[1], y - h);
      b[2] = Math.max(b[2], x + w);
      b[3] = Math.max(b[3], y + h);
    };
  for (let i = 0; i < V.length; i += 4) voir(...V.slice(i, i + 4));
  for (const g of N) voir(g.x, g.y, g.r, g.r);
  verser([...V, ...Array(24 - V.length).fill(0)], [D, 0, 0, 0, 0, 0], [...N.flatMap((g) => [g.x, g.y, g.r, 0]), ...Array(16 - 4 * N.length).fill(0)], b, {
    gi: [V[0], V[1], 0, 0],
    fus: 1,
    encre: 0,
    foc: 0,
    plaque: 1,
    ...o,
  });
}
function dessinerCalendrier() {
  const { q, choc: c, boule: B, N } = CAL,
    k = CAL.k.v,
    encre = { enc: E.enc, enb: E.enb };
  if (q && k > 0.03) {
    const e = q[4],
      p = Math.min(1, k),
      u = c ? Math.min(1, c.t / 0.8) : 1;
    const [X, Y, w, t] = plaqueLa(),
      V = [X, Y, w / 2, t / 2];
    // le choc : la peinture gonfle de chaque côté, sans se détacher, puis revient
    if (c && u < 1)
      for (const [cote, f, j] of c.B) {
        const r = (15 + 15 * j) * clamp(Math.min(w, t) / 170, 0.36, 1), // sur un bouton, de plus petites
          d = r * (1.15 - 1.6 * Math.pow(Math.sin(PI * Math.pow(u, 0.6)), 0.9));
        V.push(cote % 2 ? X + (cote === 1 ? 1 : -1) * (w / 2 - d) : X - w / 2 + f * w, cote % 2 ? Y - t / 2 + f * t : Y + (cote ? 1 : -1) * (t / 2 - d), r, r);
      }
    poserVerre(V, CAL.o, N, { ...encre, ray: 26 * e, fus: 1 + 24 * (1 - u) + (CAL.fin ? 14 : 0) });
    // la goutte. En glissant, elle s'étire dans le sens où elle va
    const vx = Math.min(16, Math.abs(CAL.x.w) * 0.016),
      vy = Math.min(16, Math.abs(CAL.y.w) * 0.016),
      gw = (CAL.w.v * p + vx - vy * 0.4) / 2,
      gh = (CAL.h.v * p + vy - vx * 0.4) / 2;
    if (gw > 4 && gh > 4 && k > 0.6 && !CAL.fin) poserVerre([CAL.x.v, CAL.y.v, gw, gh], CAL.r, [], { ...encre, clair: 1 });
  } else if (N.length) poserVerre([-999, -999, 1, 1], 0, N, encre);
  if (!B) return;
  // la boule arrive vers nous, sa traîne derrière elle
  const ou = (u) => [mix(B.de[0], B.a[0], u), mix(B.de[1], B.a[1], u) - Math.sin(PI * u) * H_ * 0.07],
    g = mix(7, 27, Math.pow(B.u, 1.4));
  poserVerre(
    [...ou(B.u), g, g],
    1.6,
    [0.07, 0.15, 0.24].map((r, i) => {
      const [x, y] = ou(Math.max(0, B.u - r));
      return { x, y, r: g * [0.72, 0.46, 0.24][i] };
    }),
    { ...encre, fus: 16 },
  );
}

/* ---- le panneau ---- */
function contenuRdv(co, h, fin) {
  const c = co,
    m = R_.mots.trim(),
    tete = (t) => `<div class="tete">${h(t, c)}${fin()}</div>`,
    note = RDV.note ? `<p class="note" role="status">${fr_(RDV.note)}</p>` : '',
    mail = (t, s = '') =>
      `<a class="a" id="envoi" style="--c:${c}" href="${ech(lienMail(m, s))}">${t}</a>`;
  if (RDV.t && !RDV.C.includes(RDV.t)) RDV.t = 0;
  if (RDV.etat === 'absent' && AGENDA_CADRE)
    return (
      tete('On en parle quand\u00a0?') +
      (m
        ? `<p class="mot"><span>«\u00a0${ech(m)}\u00a0»</span><a id="envoi" href="${ech(lienMail(m))}">Envoyer mon message</a></p>`
        : '') +
      `<iframe class="agenda" title="Choisir un créneau dans l’agenda d’Ahmet" src="${ech(AGENDA_CADRE)}"></iframe>` +
      `<p class="secours">Rien ne s’affiche\u00a0? <a href="${ech(AGENDA)}" target="_blank" rel="noopener">Ouvrir l’agenda à part</a></p>`
    );
  if (!RDV.C.length && !enAttente())
    return (
      tete('On en parle quand\u00a0?') +
      '<p>Je ne vois aucun moment libre pour l’instant. Écrivez à Ahmet, il vous en proposera un.</p>' +
      `<div class="actes">${mail('Lui écrire')}</div>`
    );
  if (RDV.t) {
    const d = new Date(RDV.t),
      quand = `${jourDe(d)} à ${heureDe(d)}`;
    return (
      // le jour touché devient une petite page de calendrier ; à côté, le jour de la semaine et l'heure
      `<div class="tete"><p class="page" style="--encre:${c}" aria-hidden="true"><b>${d.toLocaleDateString('fr-FR', { month: 'short' })}</b>${d.getDate()}</p>` +
      h(`<span class="sr">${majuscule(quand)}</span><span aria-hidden="true">${majuscule(jourDe(d).split(' ')[0])}<br>à${NB}${heureDe(d)}</span>`, c).replace('style="', `style="font-size:${CAL.titre}px;`) +
      `${fin()}</div><form id="reserver" class="formulaire ${CAL.forme}" style="--encre:${c}" novalidate><div class="champs">` +
      `<label class="champ" for="rmail"><span>${RDV.recu ? 'C’est noté. Il ne reste qu’à réserver.' : RDV.libre ? 'C’est libre. ' + (RDV.mail ? 'Il ne reste qu’à réserver.' : 'Il me manque juste votre mail.') : VOTRE_MAIL}</span><input id="rmail" type="email" name="email" autocomplete="email" inputmode="email" autocapitalize="off" spellcheck="false" maxlength="254" enterkeyhint="send" value="${ech(RDV.mail)}"></label>` +
      `<label class="champ grand" for="rmot"><span>Votre message${m ? '' : ' (facultatif)'}</span><textarea id="rmot" rows="2" maxlength="600">${ech(R_.mots)}</textarea></label></div>` +
      `<p class="sr" id="rnote" role="alert"></p>${note}` +
      `<div class="actes"><button class="plaque" type="submit">Réserver</button>${RDV.ecrire ? `<a id="envoi" href="${ech(lienMail(m, 'Rendez-vous ' + quand))}">Écrire à Ahmet</a>` : ''}<button type="button" data-a="heure">Changer d’heure</button></div></form>`
    );
  }
  accorder(joursLibres());
  return (
    // sa réponse prend la place du titre : la carte garde sa taille
    (RDV.note ? tete(fr_(RDV.note)).replace('<h2', '<h2 class="reponse"') : tete(question())) +
    // sur un petit téléphone, son message attend le formulaire, où il se relit
    (m && H_ > 759 ? `<p class="mot"><span>Je joins votre message <b>«\u00a0${ech(m)}\u00a0»</b></span></p>` : '') +
    calendrier(c)
  );
}
/* une fois le panneau affiché : l'horloge, le calendrier sur le bon jour, et le curseur au bon endroit */
function montrerRdv() {
  const d = RDV.t && new Date(RDV.t),
    aig = d ? d.getHours() + d.getMinutes() / 60 : RDV.h;
  if (aig != null && aig !== E.heure_) reglerHorloge(Math.floor(aig), Math.round((aig % 1) * 60));
  RDV.h = null;
  CAL.vu = moisVu();
  viserGoutte();
  // il ne l'a pas encore posé : il crache sa peinture sur la carte, et le calendrier apparaît dedans
  if (CAL.z && !CAL.q && !calme) {
    comp.classList.add('nue');
    cracher(() => comp.classList.remove('nue'));
  }
  if (!d && clavier && document.activeElement !== champQ) comp.querySelector('[data-j][tabindex="0"]')?.focus({ preventScroll: true });
  // son mail vient du chat : le curseur reste dans la barre, et c'est à lui de toucher « Réserver »
  if (d && !RDV.recu && !enTrainDEcrire() && !matchMedia('(pointer:coarse)').matches) $('rmail').focus({ preventScroll: true });
  lireCreneaux();
}
/* le panneau change de contenu. La carte reste ouverte : le calendrier change sur place, et d'une étape à l'autre,
   sa plaque change de forme. Elle ne se referme que si elle doit changer de taille */
async function reformer() {
  while (L.occ && scene === 'atelier') await souffler(60);
  if (L.id !== 'rdv' || scene !== 'atelier') return;
  const R = L.R,
    [l, h] = L.dim,
    dim = (L.dim = mesure(R)),
    z = comp.querySelector('.plaque'),
    d = calme ? 0 : 0.42,
    suite = () => {
      montrer(R);
      L.occ = false;
    };
  repos = 0;
  if (z && !CAL.fin && (RDV.C.length || enAttente()) && dim[0] === l && dim[1] === h) {
    if (z.matches('.cal') && !RDV.t) {
      accorder(joursLibres());
      return refaireCal(Math.sign(moisVu() - CAL.vu));
    }
    occuper();
    if (calme || (!z.matches('.cal') && RDV.t)) return suite();
    return muer(suite);
  }
  occuper();
  cacher();
  cadreComp();
  placer(d);
  E.agit = Math.max(E.agit, 0.6);
  sGoutte(380, 0.1);
  apres(d + 0.05, suite);
}
function prendreHeure(t) {
  if (L.occ) return;
  const d = new Date(t);
  Object.assign(RDV, { t, j: minuit(t), dit: true, m: 0, an: 0, note: '', ecrire: false, libre: false, recu: false });
  const b = comp.querySelector(`[data-t="${t}"]`);
  if (b) {
    b.setAttribute('aria-pressed', 'true');
    viserGoutte(b); // la goutte y saute, puis le calendrier s'abaisse
  }
  reglerHorloge(d.getHours(), d.getMinutes());
  sClic();
  sNote(d.getHours() % 7, 0.06);
  E.tou = [E.fc[0], E.fc[1] + 1.2 * E.fs.v, E.fc[2] + 0.6, 0.35];
  reformer();
}
function changerHeure() {
  if (L.occ) return;
  Object.assign(RDV, { j: minuit(RDV.t), dit: true, m: 0, an: 0, t: 0, note: '', ecrire: false, libre: false, recu: false });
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
  CAL.o = 6; // la peinture remue tant qu'on attend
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
  Object.assign(RDV, { t: 0, j: 0, dit: false, m: 0, an: 0, libre: false, recu: false, note: '', ecrire: false });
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
    '<h2>Prendre rendez-vous</h2><form novalidate><label for="tt">Un moment libre</label><select id="tt">' +
    [...J]
      .map(
        ([j, T]) =>
          `<optgroup label="${majuscule(j)}">${T.map((t) => `<option value="${t}">${j} à ${heureDe(t)}</option>`).join('')}</optgroup>`,
      )
      .join('') +
    `</select><label for="tmail">Votre mail, pour l’invitation</label><input id="tmail" type="email" autocomplete="email" maxlength="254" aria-describedby="tnote" value="${ech(RDV.mail)}">` +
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

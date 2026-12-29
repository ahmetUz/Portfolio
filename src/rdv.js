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
  j: 0, // le jour choisi, à minuit : le calendrier montre ses heures
  m: 0, // le mois affiché : année x 12 + mois
  an: 0, // l'année affichée, quand on choisit le mois ; 0 : on voit les jours
  dit: false, // ce jour, c'est le visiteur qui l'a choisi : « plutôt 15 h » parle de lui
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
  Object.assign(RDV, { j: minuit(RDV.t), t: 0, dit: true, libre: false });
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
    const change = !!RDV.t || RDV.dit;
    Object.assign(RDV, { t: 0, note: '', ecrire: false, dit: false, libre: false });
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
    ici = !jour && RDV.dit ? RDV.j : 0, // « plutôt 15 h » : le jour déjà choisi
    seul = !!ici || !!a.le || a.dans != null || a.j != null, // un seul, pas une semaine
    J = RDV.C.filter((t) => (ici ? minuit(t) === ici : t >= de && t < au && (a.le || a.j == null || new Date(t).getDay() === a.j))),
    P = a.part ? J.filter((t) => enHeures(t) >= a.part[0] && enHeures(t) < a.part[1]) : J,
    t = a.h == null ? 0 : J.find((t) => Math.abs(enHeures(t) - a.h) < 0.01) || 0,
    h = a.h == null ? '' : heure_(Math.floor(a.h), Math.round((a.h % 1) * 60)),
    fin = RDV.C.at(-1),
    pris = !!t && (jour || !!ici),
    proche = t || P[0] || J[0] || RDV.C.reduce((x, y) => (Math.abs(y - de) < Math.abs(x - de) ? y : x));
  Object.assign(RDV, { t: pris ? t : 0, j: minuit(proche), dit: seul && !!J.length, libre: pris, ecrire: false });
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
  semainesDe = (m) => Math.ceil((rang(new Date(Math.floor(m / 12), m % 12, 1)) + new Date(Math.floor(m / 12), (m % 12) + 1, 0).getDate()) / 7);
/* l'en-tête : le mois et l'année, qu'on touche pour choisir, et deux flèches */
function enTeteCal(J) {
  const M = [...new Set([...J.keys()].map(moisDu))], // les mois où il reste quelque chose
    A = M.map((m) => Math.floor(m / 12)),
    [ici, l] = RDV.an ? [RDV.an, A] : [RDV.m, M],
    fleche = (n, mot, d) =>
      `<button type="button" class="perle" data-m="${n}" aria-label="${mot}"${l.some((x) => (x - ici) * n > 0) ? '' : ' disabled'}><svg viewBox="0 0 20 20" aria-hidden="true"><path d="${d}"/></svg></button>`;
  return (
    fleche(-1, RDV.an ? 'Année précédente' : 'Mois précédent', 'M12.4 4.2 6.6 10l5.8 5.8') +
    `<button type="button" class="date" data-m="0" aria-label="${RDV.an ? RDV.an + ', revenir aux jours' : nomDuMois(RDV.m) + ' ' + Math.floor(RDV.m / 12) + ', choisir le mois'}" aria-expanded="${!!RDV.an}">${RDV.an || nomDuMois(RDV.m) + ' ' + Math.floor(RDV.m / 12)}<svg viewBox="0 0 20 20" aria-hidden="true"><path d="${RDV.an ? 'M5 12.6 10 7.6l5 5' : 'M5 7.6l5 5 5-5'}"/></svg></button>` +
    fleche(1, RDV.an ? 'Année suivante' : 'Mois suivant', 'M7.6 4.2l5.8 5.8-5.8 5.8')
  );
}
/* les jours du mois affiché, ou les douze mois de l'année affichée */
function grilleCal(J) {
  if (RDV.an) {
    const M = new Set([...J.keys()].map(moisDu));
    return `<div class="douze">${[...Array(12).keys()]
      .map((i) => RDV.an * 12 + i)
      .map((m) => (M.has(m) ? `<button type="button" class="perle" data-mois="${m}" aria-pressed="${m === RDV.m}">${nomDuMois(m, 'short')}</button>` : `<span>${nomDuMois(m, 'short')}</span>`))
      .join('')}</div>`;
  }
  const an = Math.floor(RDV.m / 12),
    mo = RDV.m % 12,
    auj = minuit(Date.now());
  return (
    `<div class="sem" aria-hidden="true">${[...'LMMJVSD'].map((x) => `<span>${x}</span>`).join('')}</div><div class="jours">` +
    [...Array(new Date(an, mo + 1, 0).getDate()).keys()]
      .map((i) => {
        const t = +new Date(an, mo, i + 1),
          la = t === RDV.j,
          ou = (i ? '' : ` style="grid-column:${rang(t) + 1}"`) + (t === auj ? ' aria-current="date"' : '');
        return J.has(t)
          ? `<button type="button" class="perle" data-j="${t}" aria-pressed="${la}" tabindex="${la ? 0 : -1}" aria-label="${jourDe(t)}"${ou}>${i + 1}</button>`
          : `<span${ou}>${i + 1}</span>`;
      })
      .join('') +
    '</div>'
  );
}
/* les heures d'un jour */
function heuresDe(T) {
  const j = jourDe(T[0]),
    n = dansJours(T[0]),
    bref = j.split(' ').slice(0, 2).join(' '); // « mardi 5 » : demain, le mois va de soi
  return (
    `<h3>${n === 0 ? 'Aujourd’hui, ' + bref : n === 1 ? 'Demain, ' + bref : majuscule(j)}${ailleurs(T[0]) ? ' <small>à votre heure</small>' : ''}</h3><div class="heures">` +
    T.map((t) => `<button type="button" class="perle" data-t="${t}" aria-label="${j} à ${heureDe(t)}">${heureDe(t)}</button>`).join('') +
    '</div>'
  );
}
/* le calendrier change, et la carte ne bouge pas. sens : de quel côté arrivent les jours */
function refaireCal(sens = 0) {
  const z = comp.querySelector('.cal'),
    J = joursLibres(),
    g = z.querySelector('.grille');
  z.querySelector('.entete').innerHTML = enTeteCal(J);
  g.innerHTML = grilleCal(J);
  z.querySelector('.du').innerHTML = heuresDe(J.get(RDV.j));
  if (!calme) g.animate([{ opacity: 0, transform: sens ? `translateX(${sens * 26}px)` : 'scale(.94)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2,.9,.3,1)' });
  viserGoutte();
}
/* on touche un jour : la goutte y glisse, et ses heures arrivent */
function choisirJour(j) {
  if (L.occ || !joursLibres().has(j)) return;
  const sens = Math.sign(moisDu(j) - RDV.m);
  Object.assign(RDV, { j, dit: true, m: moisDu(j), an: 0 });
  sClic();
  sNote(rang(j), 0.05);
  if (sens) return refaireCal(sens);
  const z = comp.querySelector('.cal');
  for (const x of z.querySelectorAll('[data-j]')) {
    x.setAttribute('aria-pressed', +x.dataset.j === j);
    x.tabIndex = +x.dataset.j === j ? 0 : -1;
  }
  z.querySelector('.du').innerHTML = heuresDe(joursLibres().get(j));
  viserGoutte();
}
/* les flèches passent au mois libre d'à côté, ou à l'année ; le titre montre les douze mois. Un mois choisi se place sur son premier jour libre */
function tournerPage(n) {
  if (L.occ) return;
  sClic();
  if (!n) RDV.an = RDV.an ? 0 : Math.floor(RDV.m / 12);
  else if (RDV.an) RDV.an += n;
  else {
    const M = [...new Set([...joursLibres().keys()].map(moisDu))];
    return choisirMois(n > 0 ? M.find((m) => m > RDV.m) : M.findLast((m) => m < RDV.m));
  }
  refaireCal(n);
  if (clavier) comp.querySelector('.cal .date').focus({ preventScroll: true });
}
function choisirMois(m) {
  const j = [...joursLibres().keys()].find((t) => moisDu(t) === m);
  if (!j || L.occ) return;
  const sens = Math.sign(m - RDV.m);
  Object.assign(RDV, { m, an: 0, ...(moisDu(RDV.j) === m ? {} : { j }) });
  sNote(m % 7, 0.05);
  refaireCal(sens);
  if (clavier) comp.querySelector('.cal [data-j][aria-pressed=true]')?.focus({ preventScroll: true });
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

/* ---- son verre : une plaque pleine de l'encre du géant, et une goutte claire sur le jour choisi. Le même verre que la barre : voir verre.js ---- */
const CAL = {
  z: null, // sa place dans la page
  k: nb(0), // 0 : une goutte, 1 : toute la plaque
  q: null, // où est la plaque : milieu, largeur, hauteur
  b: null, // où est la goutte dans la plaque, de 0 à 1, puis sa taille
  x: nb(0),
  y: nb(0),
  w: nb(0),
  h: nb(0),
  r: 0, // elle ondule encore un peu en arrivant
};
/* la goutte vise le jour choisi, ou le mois affiché. Il n'est pas à l'écran : elle disparaît */
function viserGoutte() {
  const z = (CAL.z = comp.querySelector('.cal')),
    b = z?.querySelector('.grille [aria-pressed=true]');
  if (!b) return void (CAL.b = null);
  const Z = z.getBoundingClientRect(),
    q = b.getBoundingClientRect(),
    k = z.offsetWidth / Z.width || 1, // la carte grandit encore
    r = Math.min(b.offsetWidth, b.offsetHeight);
  CAL.b = [(q.left + q.width / 2 - Z.left) * k, (q.top + q.height / 2 - Z.top) * k, RDV.an ? b.offsetWidth : r + 3, r + 3];
  CAL.r = 2.4;
}
function vivreCalendrier(dt) {
  const z = CAL.z,
    vu = !!z && z.isConnected && L.id === 'rdv' && comp.classList.contains('in');
  if (!vu && CAL.k.v < 0.02) {
    if (CAL.q) Object.assign(CAL, { q: null, z: null, b: null });
    CAL.k.v = CAL.k.w = CAL.w.v = CAL.h.v = 0;
    return;
  }
  const ne = !CAL.q || !CAL.w.v; // elle naît sur place
  if (vu) {
    const q = z.getBoundingClientRect();
    CAL.q = [q.left + q.width / 2, q.top + q.height / 2, q.width, q.height, q.width / z.offsetWidth];
  }
  const [x, y, , , e] = CAL.q,
    b = vu && CAL.b,
    [X, Y] = b ? [x - CAL.q[2] / 2 + b[0] * e, y - CAL.q[3] / 2 + b[1] * e] : [CAL.x.v, CAL.y.v];
  if (calme || ne) Object.assign(CAL, { x: nb(X), y: nb(Y) });
  if (calme) Object.assign(CAL, { k: nb(+vu), w: nb(b ? b[2] * e : 0), h: nb(b ? b[3] * e : 0) });
  else
    for (let i = 0; i < 2; i++) {
      res(CAL.k, +vu, vu ? 120 : 240, vu ? 17 : 28, dt / 2);
      res(CAL.x, X, 190, 19, dt / 2);
      res(CAL.y, Y, 190, 19, dt / 2);
      res(CAL.w, b ? b[2] * e : 0, 200, 17, dt / 2);
      res(CAL.h, b ? b[3] * e : 0, 200, 17, dt / 2);
    }
  CAL.r *= Math.exp(-dt * 3.4);
}
function dessinerCalendrier() {
  const k = CAL.k.v;
  if (!CAL.q || k < 0.03) return;
  const [x, y, l, h, e] = CAL.q,
    encre = { enc: E.enc, enb: E.enb, fus: 1, encre: 0, foc: 0, plaque: 1 },
    poser = (x, y, w, h, r, o) => {
      const V = Array(24).fill(0),
        D = Array(6).fill(0);
      V.splice(0, 4, x, y, w, h);
      D[0] = r;
      verser(V, D, Array(16).fill(0), [x - w, y - h, x + w, y + h], { ...encre, gi: [x, y, 0, 0], ...o });
    };
  poser(x, y, Math.max(5, mix(18, l, k) / 2), Math.max(5, mix(14, h, k) / 2), 0, { ray: 26 * e });
  // en glissant, elle s'étire dans le sens où elle va
  const vx = Math.min(16, Math.abs(CAL.x.w) * 0.016),
    vy = Math.min(16, Math.abs(CAL.y.w) * 0.016),
    w = (CAL.w.v * Math.min(1, k) + vx - vy * 0.4) / 2,
    t = (CAL.h.v * Math.min(1, k) + vy - vx * 0.4) / 2;
  if (w > 4 && t > 4 && k > 0.6) poser(CAL.x.v, CAL.y.v, w, t, CAL.r, { clair: 1 });
}

/* ---- le panneau ---- */
function contenuRdv(co, h, fin) {
  const c = R_.css || co,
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
  if (RDV.etat === '' || RDV.etat === 'attend')
    return tete('On en parle quand\u00a0?') + '<p role="status">Je regarde l’agenda d’Ahmet…</p>';
  if (!RDV.C.length)
    return (
      tete('On en parle quand\u00a0?') +
      '<p>Je ne vois aucun moment libre pour l’instant. Écrivez à Ahmet, il vous en proposera un.</p>' +
      `<div class="actes">${mail('Lui écrire')}</div>`
    );
  if (RDV.t) {
    const quand = `${jourDe(RDV.t)} à ${heureDe(RDV.t)}`;
    return (
      tete(majuscule(quand)) +
      `<form id="reserver" style="--c:${c}" novalidate>` +
      `<div><label for="rmail">${RDV.recu ? 'C’est noté. Il ne reste qu’à réserver.' : RDV.libre ? 'C’est libre. ' + (RDV.mail ? 'Il ne reste qu’à réserver.' : 'Il me manque juste votre mail.') : VOTRE_MAIL}</label><input id="rmail" type="email" name="email" autocomplete="email" inputmode="email" autocapitalize="off" spellcheck="false" maxlength="254" enterkeyhint="send" value="${ech(RDV.mail)}"><p class="sr" id="rnote" role="alert"></p></div>` +
      `<div><label for="rmot">Votre message${m ? '' : ' (facultatif)'}</label><textarea id="rmot" rows="3" maxlength="600">${ech(R_.mots)}</textarea></div>` +
      note +
      `<div class="actes"><button class="a" type="submit">Réserver</button>${RDV.ecrire ? `<a id="envoi" href="${ech(lienMail(m, 'Rendez-vous ' + quand))}">Écrire à Ahmet</a>` : ''}<button type="button" data-a="heure">Changer d’heure</button></div></form>`
    );
  }
  const J = joursLibres(),
    T = [...J.values()];
  if (!J.has(RDV.j)) RDV.j = [...J.keys()][0];
  Object.assign(RDV, { m: moisDu(RDV.j), an: 0 });
  return (
    // sa réponse prend la place du titre : la carte garde sa taille
    (RDV.note ? tete(fr_(RDV.note)).replace('<h2', '<h2 class="reponse"') : tete(RDV.dit ? 'À quelle heure\u00a0?' : 'On en parle quand\u00a0?')) +
    // sur un petit téléphone, son message attend le formulaire, où il se relit
    (m && H_ > 759 ? `<p class="mot"><span>Je joins votre message <b>«\u00a0${ech(m)}\u00a0»</b></span></p>` : '') +
    // --n et --l : la place du mois le plus long, et du jour qui a le plus d'heures. La carte ne change donc jamais de taille
    `<div class="cal" style="--encre:${c};--n:${Math.max(...[...J.keys()].map((t) => semainesDe(moisDu(t))))};--l:${Math.min(2, Math.ceil(Math.max(...T.map((l) => l.length)) / 4))}">` +
    `<div class="entete">${enTeteCal(J)}</div><div class="grille" role="group" aria-label="Ses jours libres">${grilleCal(J)}</div>` +
    `<div class="du" aria-live="polite">${heuresDe(J.get(RDV.j))}</div></div>`
  );
}
/* une fois le panneau affiché : l'horloge, le calendrier sur le bon jour, et le curseur au bon endroit */
function montrerRdv() {
  const d = RDV.t && new Date(RDV.t),
    aig = d ? d.getHours() + d.getMinutes() / 60 : RDV.h;
  if (aig != null && aig !== E.heure_) reglerHorloge(Math.floor(aig), Math.round((aig % 1) * 60));
  RDV.h = null;
  viserGoutte();
  if (!d && clavier && document.activeElement !== champQ) comp.querySelector('[data-j][aria-pressed=true]')?.focus({ preventScroll: true });
  // son mail vient du chat : le curseur reste dans la barre, et c'est à lui de toucher « Réserver »
  if (d && !RDV.recu && !enTrainDEcrire() && !matchMedia('(pointer:coarse)').matches) $('rmail').focus({ preventScroll: true });
  lireCreneaux();
}
/* le panneau change de contenu : il se reforme autour */
async function reformer() {
  while (L.occ && scene === 'atelier') await souffler(60);
  if (L.id !== 'rdv' || scene !== 'atelier') return;
  occuper();
  repos = 0;
  cacher();
  const R = L.R,
    d = calme ? 0 : 0.42;
  L.dim = mesure(R);
  cadreComp();
  placer(d);
  E.agit = Math.max(E.agit, 0.6);
  sGoutte(380, 0.1);
  apres(d + 0.05, () => {
    montrer(R);
    L.occ = false;
  });
}
function prendreHeure(t) {
  if (L.occ) return;
  const d = new Date(t);
  Object.assign(RDV, { t, note: '', ecrire: false, libre: false, recu: false });
  reglerHorloge(d.getHours(), d.getMinutes());
  sClic();
  sNote(d.getHours() % 7, 0.06);
  E.tou = [E.fc[0], E.fc[1] + 1.2 * E.fs.v, E.fc[2] + 0.6, 0.35];
  reformer();
}
function changerHeure() {
  if (L.occ) return;
  Object.assign(RDV, { j: minuit(RDV.t), t: 0, dit: true, note: '', ecrire: false, libre: false, recu: false });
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
  Object.assign(RDV, { t: 0, j: 0, dit: false, libre: false, recu: false, note: '', ecrire: false });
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
    taper();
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

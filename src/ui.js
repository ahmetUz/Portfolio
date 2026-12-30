/* ================= INTERFACE ================= */
const body = document.body,
  comp = $('comp'),
  jauge = $('mesure'),
  ech = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const R_ = { mots: '', css: null };
const indice = () => {};

/* ---- ce qui s'affiche sur lui ---- */
/* une espace insécable devant les signes doubles, et après « : ils ne passent jamais seuls à la ligne */
const fr_ = (s) => ech(s).replace(/ (?=[?!:;»])|(?<=«) /g, '\u00a0').replace(/full-stack/g, 'full-\u2060stack'); // ni coupé en deux
/* tout ce qu'on lit d'un projet en faisant défiler : sert à la carte et à la version texte */
const chiffresDe = (l) =>
  l ? `<div class="chiffres">${l.map(([n, t]) => `<p><b>${ech(n)}</b> ${fr_(t)}</p>`).join('')}</div>` : '';
/* une carte se lit comme on raconte un projet : la situation, l'objectif, les actions, le résultat et ses chiffres */
const suiteDe = (g) =>
  `<h3>${ech(g.debut || 'Situation')}</h3><p class="dit">${fr_(g.q)}</p>` +
  (g.d ? `<p>${fr_(g.d)}</p>` : '') +
  chiffresDe(g.reperes) +
  [...(g.suite || []), ...(g.avec ? [['Outils', g.avec.join(', ') + '.']] : [])]
    .map(
      ([t, x]) =>
        `<h3>${fr_(t)}</h3>${t === 'Résultat' ? chiffresDe(g.chiffres) : ''}${Array.isArray(x) ? `<ul>${x.map((y) => `<li>${fr_(y)}</li>`).join('')}</ul>` : `<p>${fr_(x)}</p>`}`,
    )
    .join('');
/* le titre d'un projet, et entre parenthèses ce qu'il est devenu s'il ne continue pas */
const titreDe = (g) => ech(g.t) + (g.etat ? ` <small class="etat">(${ech(g.etat)})</small>` : '');
/* une étape de son parcours. a : avec son accroche, en gros, juste au-dessus du bouton qui ouvre le projet */
const jalonDe = (e, a) =>
  `<h3><small>${ech(e.quand)}</small> ${fr_(e.t)}</h3>` +
  (a && e.accroche ? `<p>${fr_(e.q)}</p><p class="dit">${fr_(e.accroche)}</p>` : `<p class="dit">${fr_(e.q)}</p><p>${fr_(e.d)}</p>`);
/* ces cartes se lisent en faisant défiler : un projet, son parcours */
const longue = (R) => !R.corps && !!(gde(R.id)?.q || gde(R.id)?.jalons);
function contenu(R) {
  const id = R.id,
    g = gde(id) || R.g,
    co = R.g.css,
    h = (t, c = co) => `<h2 tabindex="-1" style="color:${c}">${t}</h2>`,
    fin = (a = '', b = '') => `<div class="actes">${a}<button type="button" data-a="fermer">Fermer</button>${b}</div>`,
    // un écran trop bas n'a pas la place des pastilles sous la barre : les mêmes mots, dans la carte
    pas = R.pas && !enVerre() ? `<div class="pas">${[['avant', 'Précédent', 'M12.4 4.2 6.6 10l5.8 5.8'], ['suite', 'Suivant', 'M7.6 4.2l5.8 5.8-5.8 5.8']]
      .map(([a, t, d]) => `<button type="button" data-a="${a}" aria-label="${t}"><span>${t}</span><svg viewBox="0 0 20 20" aria-hidden="true"><path d="${d}"/></svg></button>`)
      .join('')}</div>` : '',
    A = (t, x, c = co) => `<button class="a" style="--c:${c}" ${x}>${t}</button>`,
    lire = (t, x = '') =>
      `<div class="bord"><button type="button" class="lire" data-a="lire" ${x}aria-label="${t}"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 4v12M4.8 10.8 10 16l5.2-5.2"/></svg></button></div>`;
  if (R.corps) return R.corps(co);
  if (g.q)
    return (
      `<div class="defile" tabindex="0" style="--c:${co}">${vueDe(g)}${h(titreDe(g))}${suiteDe(g)}${signe(id, 1)}</div>${signe(id, -1)}` +
      lire('Lire la suite', `style="--c:${co}" `) +
      fin(
        g.lien
          ? `<a class="a" style="--c:${co}" href="${ech(g.lien)}" target="_blank" rel="noopener">Voir le site</a>`
          : g.jeu
            ? A('Jouer', 'type="button" data-a="jouer"')
            : '',
        pas,
      )
    );
  if (id === 'noir')
    return (
      h('Racontez-\u2060moi votre problème') +
      `<form style="--encre:${co}"><label class="champ" for="mots"><textarea id="mots" aria-label="Votre problème" placeholder="Avec vos mots, même si c’est flou." rows="${R.pas && H_ < 720 && !portrait() ? 2 : 4}" maxlength="600">${ech(R_.mots)}</textarea></label>${fin(A('Continuer', 'type="submit"'), pas)}</form>${R.pas ? signe(id, -1) : ''}`
    );
  if (id === 'rdv') return contenuRdv(co, h, fin); // voir rdv.js
  if (g.jalons)
    return (
      `<div class="defile" tabindex="0">${g.jalons
        .map(
          (e, i) =>
            `<section class="jalon" style="--c:${e.css}">${i ? '' : h(g.nom, e.css)}${jalonDe(e, true)}${e.carte ? `<button type="button" data-a="carte" data-p="${e.carte}">Voir ${ech(e.projet)}</button>` : ''}</section>`,
        )
        .join('')}</div>` +
      lire('Étape suivante') +
      fin()
    );
  return h(g.nom) + fin();
}
const lienMail = (m, sujet) =>
  `mailto:${MAIL}?subject=${encodeURIComponent(sujet || 'Un problème à résoudre')}&body=${encodeURIComponent(m)}`;
// le bas d'une carte. s : elle laisse la place d'une ligne de suggestions
const basDe = (s) => (portrait() ? H_ - (s ? 127 : 72) : H_ < 480 ? H_ - 22 : Math.min(H_ * 0.835, H_ - (s ? 143 : 62)));
// le menu est une gélule de verre : sur un grand écran, la carte descend un peu, et sa tête reste dessous
const sousMenu = () => (portrait() ? 0 : clamp((H_ - 640) * 0.2, 0, 30));
const classe = (R) => 'fiche ' + (R.corps ? 'libre' : longue(R) ? 'projet' : R.id === 'rdv' ? 'rdv' + RDV.serre : R.id);
function mesure(R) {
  const p = portrait(),
    // son agenda a besoin d'un peu plus de large quand la fenêtre est étroite
    w = Math.round(p ? Math.min(W_ - 20, 460) : Math.min(600, Math.max(W_ * 0.52, R.id === 'rdv' ? Math.min(W_ - 150, H_ < 480 ? 560 : 440) : 0))),
    pad = Math.round((((0.345 * 2.4) / 12.72) * H_) / 2 + (p ? 6 : 20));
  body.style.setProperty('--pad', pad + 'px');
  jauge.style.width = w + 'px';
  jauge.className = classe(R);
  const remplir = () => (jauge.innerHTML = contenu(R).replace(/ (id|src)="[^"]*"/g, '')),
    etait = { ...RDV },
    rdv = R.id === 'rdv';
  // un rendez-vous garde la taille de son calendrier, même devant le formulaire
  if (rdv) {
    Object.assign(RDV, { t: 0, note: '', serre: '' });
    jauge.className = classe(R);
  }
  remplir();
  // une carte qui défile s'arrête sous sa tête, sur un téléphone, pour qu'on le voie toujours
  // la page de Google Agenda, elle, prend toute la place qu'elle peut
  // son parcours : la carte a la hauteur de l'étape la plus longue, et du début de la suivante, pour donner envie de descendre
  const et = [...jauge.querySelectorAll('.jalon')].map((e) => e.offsetHeight),
    place = (s) => basDe(s) - (p ? H_ * (gde(R.id)?.q ? 0.235 : longue(R) ? 0.3 : rdv ? (H_ < 520 ? 0.15 : 0.2) : 118 / H_) : clamp(H_ * 0.19, 46, 140) + sousMenu());
  // elle ne tient pas : tout se rapproche
  if (rdv) {
    RDV.serre = etait.serre = jauge.offsetHeight > place(R.dem && H_ >= 760) ? ' serre' : '';
    jauge.className = classe(R);
  }
  const entiere = jauge.querySelector('.agenda')
    ? 700
    : jauge.offsetHeight - et.reduce((a, b) => a + b, 0) + (et.length && Math.max(...et) + 52);
  // les suggestions ne coupent jamais un texte qui se lit d'un coup d'oeil : elles attendent alors qu'on referme la carte
  // sur un petit téléphone, le calendrier prend toute la place, et le formulaire après lui : la barre ne saute pas de l'un à l'autre
  if (H_ < 480 || (rdv ? H_ < 760 : entiere > place(true) && !(longue(R) && !et.length))) R.dem = false;
  const h = Math.round(Math.min(entiere, place(R.dem)));
  // un projet : l'aperçu laisse toujours lire le titre, sans défiler
  const v = longue(R) && !et.length && jauge.querySelector('.vue'),
    t = v && v.nextElementSibling;
  hVue = v ? Math.max(70, h - jauge.querySelector('.actes').offsetHeight - (t.offsetTop + t.offsetHeight - v.offsetHeight) - 46) : 0;
  jauge.textContent = '';
  Object.assign(RDV, etait);
  return [w, h];
}
let hVue = 0;
function poserFiche() {
  const r = L.r;
  comp.style.setProperty('--vue', hVue ? hVue + 'px' : 'none');
  Object.assign(comp.style, {
    left: r.gx.toFixed(1) + 'px',
    top: r.top.toFixed(1) + 'px',
    width: r.w + 'px',
    height: r.h + 'px',
  });
  const d = comp.querySelector('.defile'),
    e = jalonsDe(d);
  // un téléphone qu'on tourne : on reste sur l'étape qu'on lisait
  if (e[lue] && jalonLu(d, e) !== lue) d.scrollTop = hautDe(d, e[lue]);
  if (L.id === 'rdv') comp.className = classe(L.R) + (comp.classList.contains('in') ? ' in' : '');
  bords(d);
}
let clavier = false,
  feuillette = false; // on passe d'un projet à l'autre avec « Précédent » et « Suivant »
function montrer(R) {
  relacher();
  ressentir(R.hum ?? (gde(R.id)?.q && !R.g.triste ? 'fier' : ''));
  if (R.genre === 'mot') {
    dire(
      R.d,
      R.act,
      false,
      R.v === '?' ? 'Je ne sais pas' : R.v === '♥' ? 'Un cœur' : R.v,
    );
    return;
  }
  comp.className = classe(R);
  comp.innerHTML = contenu(R);
  comp.scrollTop = 0;
  lue = 0;
  comp.style.setProperty('--encre', (R.id === 'rdv' && R_.css) || R.g.css);
  if (gde(R.id)?.jalons) comp.style.setProperty('--c', R.g.css);
  poserFiche();
  comp.offsetWidth;
  comp.classList.add('in');
  inviter();
  bords(comp.querySelector('.defile'));
  comp.inert = false;
  if (R.id === 'noir' && !enTrainDEcrire() && !matchMedia('(pointer:coarse)').matches) $('mots').focus({ preventScroll: true });
  else if (clavier && document.activeElement !== champQ) comp.querySelector('h2').focus({ preventScroll: true });
  if (R.id === 'noir') taper(true);
  if (R.id === 'rdv') montrerRdv();
}
/* ---- son parcours : la sculpture suit l'étape qu'on lit ---- */
let lue = 0;
const jalonsDe = (d) => [...(d?.querySelectorAll('.jalon') || [])],
  /* là où faire défiler pour qu'une étape commence en haut de la carte */
  hautDe = (d, e) => e.offsetTop - parseFloat(getComputedStyle(d).paddingTop);
/* c'est la dernière dont le titre a passé, à peu près, le milieu de la carte. Tout en haut, la première ; tout en bas, la dernière */
const jalonLu = (d, e) =>
  d.scrollTop < 4
    ? 0
    : d.scrollHeight - d.clientHeight - d.scrollTop < 4
      ? e.length - 1
      : Math.max(1, e.filter((x) => x.offsetTop <= d.scrollTop + d.clientHeight * 0.5).length) - 1;
function suivreJalons(d) {
  if (!gde(L.id)?.jalons || L.occ) return;
  const i = jalonLu(d, jalonsDe(d));
  if (i === lue) return;
  lue = i;
  comp.style.setProperty('--c', JALONS[i].css);
  resculpter(JALONS[i]);
}
/* le texte se dissout au bord de la carte, en haut et en bas, tant qu'il en reste à lire */
function bords(d) {
  if (!d) return;
  const y = d.scrollTop,
    vue_ = d.querySelector('.vue'),
    r = d.scrollHeight - d.clientHeight - y;
  for (const [k, v] of [
    ['--h', Math.round(clamp(y, 0, 44))],
    ['--b', Math.round(clamp(r, 0, 44))],
  ])
    if (d[k] !== v) d.style.setProperty(k, (d[k] = v) + 'px');
  filmer(vue_ && d, comp.classList.contains('in') && y < vue_?.offsetHeight + 30);
  comp.classList.toggle('reste', r > 12); // la flèche « lire la suite » n'est là que s'il en reste
}
comp.addEventListener(
  'scroll',
  (e) => {
    repos = 0;
    if (e.target === comp) return;
    suivreJalons(e.target);
    bords(e.target);
  },
  { capture: true, passive: true },
);
/* la molette fait défiler la carte ouverte, même quand la souris est sur la sculpture */
addEventListener(
  'wheel',
  (e) => {
    const d = comp.classList.contains('in') && $('texte').hidden && comp.querySelector('.defile');
    if (d && !e.ctrlKey && !d.contains(e.target) && !surElan()) d.scrollTop += e.deltaY * (e.deltaMode ? 30 : 1);
  },
  { passive: true },
);
function cacher() {
  filmer(comp, false);
  comp.classList.remove('in');
  comp.inert = true;
}
function marque() {
  document
    .querySelectorAll('#nav [data-k]')
    .forEach((b) =>
      b.setAttribute('aria-pressed', b.dataset.k === (L.id || (vue === 'projets' ? 'projets' : ''))),
    );
  if (!L.id) R_.css = R_.mots ? R_.css : null;
}
let retourDe = null;
const retour_ = () => {
  if (clavier && retourDe && document.activeElement !== champQ) retourDe.focus?.();
};
comp.addEventListener('click', (e) => {
  const b = e.target.closest('button,a');
  if (!b) return;
  repos = 0;
  if (b.dataset.a === 'fermer') fermer();
  else if (b.dataset.a === 'noir') ouvrir('noir');
  else if (b.dataset.a === 'jouer') rejouer(); // voir trouvaille.js
  else if (b.dataset.a === 'lire') {
    const d = comp.querySelector('.defile'),
      y = d.scrollTop,
      v = d.clientHeight,
      n = jalonsDe(d).find((e) => hautDe(d, e) > y + 4),
      bout = n ? n.offsetTop - 30 - v : Infinity; // de là, on voit la fin de l'étape, sans le blanc qui la suit. Si on la voit déjà, à peu près : la suivante
    d.scrollTo({
      top: bout <= y + 20 ? hautDe(d, n) : Math.min(y + v * 0.8, bout),
      behavior: calme ? 'auto' : 'smooth',
    });
  } else if (b.dataset.a === 'carte') ouvrir(b.dataset.p);
  else if (b.id === 'envoi') setTimeout(envoyer, 120);
  else if (b.dataset.a === 'copier') copierMail(b);
  else if (b.dataset.j) choisirJour(+b.dataset.j);
  else if (b.dataset.g) glisserJours(+b.dataset.g);
  else if (b.dataset.t) prendreHeure(+b.dataset.t);
  else if (b.dataset.a === 'heure') changerHeure();
  else if (b.dataset.a === 'suite') feuilleter(1, milieu(b));
  else if (b.dataset.a === 'avant') feuilleter(-1, milieu(b));
});
comp.addEventListener('submit', (e) => {
  e.preventDefault();
  e.target.id === 'reserver' ? reserver() : confier();
});
comp.addEventListener('input', (e) => {
  if (e.target.id === 'mots') {
    R_.mots = e.target.value;
    taper();
  }
});
/* l'horloge tourne jusqu'à l'heure choisie */
function reglerHorloge(h, m) {
  const a = [...E.heure],
    b = (m / 60) * 2 * PI,
    c = (((h % 12) + m / 60) / 12) * 2 * PI,
    f = (x, y, t) => {
      while (y < x + t) y += 2 * PI;
      return y;
    };
  const y1 = f(a[1], b, 2 * PI * 0.8),
    y0 = f(a[0], c, 0.4);
  E.heure_ = h + m / 60;
  anim(1.1, (u) => {
    const e = ezb(u);
    E.heure = [mix(a[0], y0, e), mix(a[1], y1, e)];
  });
}
/* chaque mot écrit remue la matière et y met de la couleur */
function couleurDe(t) {
  let h = 2166136261;
  for (const c of t.toLowerCase().replace(/[^a-zà-ÿ0-9]/g, '')) {
    h ^= c.charCodeAt(0);
    h = Math.imul(h, 16777619);
  }
  h >>>= 0;
  const H = (218 + ((h % 1000) / 1000) * 172) % 360,
    H2 = (() => {
      let k = (H + ((h >> 10) & 1 ? 48 : -48) + 360) % 360;
      return k > 34 && k < 216 ? (k < 125 ? 28 : 222) : k;
    })(),
    lin = (h, s, l) => {
      const f = (n) => {
        const k = (n + h / 30) % 12,
          a = s * Math.min(l, 1 - l);
        return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
      };
      return [f(0), f(8), f(4)].map((v) => Math.pow(v, 2.3) * 1.05);
    };
  return {
    enc: lin(H, 0.92, 0.4),
    enb: lin(H2, 0.88, 0.6),
    css: `hsl(${H.toFixed(0)} 82% ${H < 40 ? 31 : 35}%)`,
  };
}
function taper(debut) {
  if (E.quan < 0.5) return;
  const n = R_.mots.trim().length,
    c = couleurDe(R_.mots),
    k = clamp(n / 70);
  frappe = 1.2;
  if (L.id !== 'noir') return;
  for (let i = 0; i < 3; i++) {
    E.enb[i] = mix(NOIR.enb[i], c.enb[i], k);
    E.enc[i] = mix(NOIR.enc[i], c.enc[i] * 0.8, k * 0.35);
  }
  E.sepa = mix(0.35, 0.72, k);
  if (debut) return;
  E.agit = Math.min(0.8, E.agit + 0.16);
  E.tou = [E.fc[0] + rr(-0.6, 0.6), E.fc[1] + rr(0.8, 1.7) * E.fs.v, E.fc[2] + 0.6, 0.5];
  if (n % 3 === 1) sGoutte(260 + rnd() * 340, 0.05);
  if (n % 12 === 1) onde(E.fc[0], E.fc[2] + 1, 0.5, 5);
}
/* il a compris : la lumière revient, la matière prend forme */
function confier() {
  if (L.occ || L.id !== 'noir') return;
  const t = R_.mots.trim(),
    c = t ? couleurDe(t) : encreAuHasard(),
    o = L.R.g,
    g = gde('question');
  R_.css = t ? c.css : null;
  o.m = 'absent';
  o.r = 0;
  Object.assign(g, {
    enc: [...c.enc],
    enb: [...c.enb],
    css: c.css,
    noir: 0,
    fo: 7,
    m: 'dedans',
    q: null,
    plis: undefined,
    rh: 0.4,
  });
  const R = { id: 'rdv', genre: 'fiche', g, fo: 7 };
  occuper();
  cacher();
  E.fgc = 0;
  E.agit = 1;
  LT.meca += 1;
  sVoix([0, 2, 4], 0.07);
  jour();
  E.wc = 1.16;
  apres(1, () => (E.wc = 1));
  teindre(g, 1.1);
  [0, 2, 4, 6].forEach((k, i) => sNote(k, 0.05, 0.25 + i * 0.15));
  L.id = 'rdv';
  L.R = R;
  marque();
  L.dim = mesure(R);
  apres(0.55, () => {
    cadreComp();
    placer(0.55);
    sPlouf(0.16);
  });
  apres(0.95, () => {
    E.fo = 7;
    E.fgc = 1;
    reglerHorloge(10, 10);
  });
  apres(1.55, () => {
    montrer(R);
    L.occ = false;
  });
}

/* ---- les gouttes et la fenêtre sont de vrais boutons ----
   Une goutte au loin : il nage jusqu'à elle. Une fenêtre : il l'avale, et c'est sa carte qui s'ouvre.
   Un doigt qui glisse fait avancer dans le tunnel, il n'ouvre rien (voir traversee.js) */
function poignee(b, g, clic) {
  b.type = 'button';
  b.onpointerenter = (e) => {
    if (e.pointerType !== 'mouse') return;
    surv = g;
    if (g.m === 'libre') sNote(g.n, 0.028, 0, 1.2);
  };
  b.onpointerleave = b.onblur = () => {
    if (surv === g) surv = null;
  };
  b.onfocus = () => {
    if (clavier) surv = g;
  };
  b.onclick = (e) => {
    if ((VOY.bouge && e.detail) || g.m !== 'libre' || !enVoyage()) return; // au clavier, detail vaut 0
    clic();
  };
}
const boules = $('gouttes'),
  SITES = $('sites');
function poserGoutte(g) {
  const b = document.createElement('button');
  b.className = 'goutte' + (g.noir ? ' noire' : '');
  b.innerHTML = '<i></i><span></span>';
  b.lastChild.textContent = g.nom;
  g.b = b;
  boules.append(b);
  visibles.forEach((g, i) => g.b && (g.b.style.zIndex = visibles.length - i)); // la plus proche passe devant les suivantes
  poignee(b, g, () => {
    if (g.q || g !== etape()) return aller(g.j);
    retourDe = b;
    ouvrir(g.id);
  });
}
function poserSite(g) {
  const b = document.createElement('button');
  b.className = 'site';
  b.style.setProperty('--c', g.css);
  b.innerHTML = `<span class="fenetre"><small>${ech(g.adr)}</small>${vueDe(g)}</span><span class="legende"><b>${titreDe(g)}</b><u>Ouvrir</u><span>${fr_(g.q)}</span></span>`;
  g.s = b;
  SITES.append(b);
  poignee(b, g, () => {
    retourDe = b;
    ouvrir(g.id);
  });
}
visibles.forEach(poserGoutte);
FEN.forEach(poserSite);
/* la taille et la place de la fenêtre : en haut à gauche, ou en haut sur un téléphone. Toujours la même, d'un projet à l'autre :
   la souris reste dessus. Rend la ligne où finit son texte */
function mesurerSites() {
  const p = portrait(),
    bas = H_ < 480,
    x0 = p ? 0 : clamp(W_ * 0.034, 20, 52),
    y0 = p ? 66 : bas ? 54 : clamp(H_ * 0.125, 100, 130),
    // sur un téléphone, il doit rester dessous de quoi voir la lumière du fond, et lui devant (voir cadreNage)
    l = Math.round(
      p
        ? Math.min(W_ - 40, (H_ * 0.848 - (H_ < 600 ? 338 : 382)) / 0.625, 540) // sous 600, sans la phrase : voir page.html
        : Math.min(W_ * (bas ? 0.42 : 0.44), ((bas ? H_ - 108 : H_ * 0.62) - y0 - 26) / 0.625, 780),
    );
  if (l !== SITES.l || SITES.H !== H_) {
    Object.assign(SITES, { l, H: H_ });
    SITES.style.setProperty('--l', l + 'px');
    SITES.h = FEN[0].s.firstChild.offsetHeight;
    SITES.t = Math.max(...FEN.map((g) => g.s.offsetHeight)) - SITES.h;
    SITES.style.setProperty('--h', SITES.h + 'px');
  }
  for (const g of FEN) g.pl = [p ? W_ / 2 : x0 + l / 2, y0 + SITES.h / 2];
  // la dernière étape : la goutte noire, au milieu
  noire.pl = p ? [W_ * 0.5, H_ * 0.36] : [W_ * 0.46, H_ * (bas ? 0.42 : 0.46)];
  return y0 + SITES.h + SITES.t;
}
/* où finit la fenêtre, à droite */
const etapeBord = () => FEN[0].pl[0] + SITES.l / 2;
/* la prochaine goutte porte son nom ; la fenêtre suit la goutte dont elle sort, et rétrécit jusqu'à elle */
function suivreBoule(g) {
  const la = scene === 'atelier' && vue === 'projets',
    q = pj(g.P),
    x = ((q[0] / asp + 1) / 2) * W_,
    y = ((1 - q[1]) / 2) * H_,
    o = g.o,
    r = (((g.r * C.F) / q[2]) * H_) / 2,
    u = g.j - VOY.p,
    v = la && g.m === 'libre' && !g.cache && o < 0.2 && u > -0.3 && u < 4.4 && g.r > g.rh * 0.5,
    nom = v && (g === etape() ? (g.q ? 0 : 1) : u < 1.6 && VOY.n < 0.3 ? 1 : 0);
  if (v !== g.v) {
    g.v = v;
    g.b.classList.toggle('in', v);
    g.b.tabIndex = v ? 0 : -1;
  }
  if (nom !== g.nomme) g.b.classList.toggle('nomme', !!(g.nomme = nom));
  if (v) {
    // au moins de quoi poser un doigt
    const R = Math.max(44, Math.round(2 * r + 16));
    g.b.style.transform = `translate(${x.toFixed(1)}px,${(y - R / 2).toFixed(1)}px) translate(-50%,0)`;
    if (R !== g.R) {
      g.R = R;
      g.b.style.setProperty('--r', R + 'px');
    }
    if (g.R2 !== (g.R2 = Math.round(r + 6))) g.b.style.setProperty('--n', g.R2 + 'px');
  }
  if (!g.s) return;
  const f = scene === 'atelier' && o > 0.02 && g.m !== 'absent' && q[2] > 1,
    pr = f && o > 0.6 && g.m === 'libre' && !g.cache;
  if (f !== g.f) g.s.classList.toggle('in', (g.f = f));
  if (pr !== g.pr) {
    g.s.classList.toggle('prete', (g.pr = pr));
    g.s.tabIndex = pr ? 0 : -1;
    filmer(g.s, pr);
  }
  if (!f) return;
  const { l, h } = SITES,
    d = (((g.rc || g.rh) * C.F) / q[2]) * H_,
    // une fois ouverte, elle se pose, au pixel près : elle ne suit plus la goutte qui flotte, et le film ne tremble pas
    pose = ss(0.5, 0.97, o),
    X = mix(x - l / 2, Math.round(g.pl[0] - l / 2), pose),
    Y = mix(y - h / 2, Math.round(g.pl[1] - h / 2), pose),
    plein = o > 0.997,
    c =
      `translate(${X.toFixed(1)}px,${Y.toFixed(1)}px)` +
      (plein ? '' : ` scale(${mix(d / l, 1, o).toFixed(4)},${mix(d / h, 1, o).toFixed(4)})`);
  if (c !== g.pose) g.s.style.transform = g.pose = c;
  if (plein && g.plein) return;
  g.plein = plein;
  g.s.style.opacity = plein ? 1 : ss(0.06, 0.4, o).toFixed(3);
  g.s.firstChild.style.borderRadius = plein
    ? ''
    : `${mix(50, 900 / l, o).toFixed(1)}% / ${mix(50, 900 / h, o).toFixed(1)}%`;
}
for (const [k, t] of [
  ['projets', 'Projets'],
  ['parcours', 'Parcours'],
  ['rdv', 'Contact'],
]) {
  const b = document.createElement('button');
  b.type = 'button';
  b.dataset.k = k;
  b.textContent = t;
  b.setAttribute('aria-pressed', 'false');
  b.onclick = () => {
    retourDe = b;
    if (scene === 'haut') return plongerDans(() => (k === 'projets' ? voirProjets() : ouvrir(k)));
    L.parle = true;
    if (k === 'projets') {
      if (vue === 'projets' && !L.id) {
        if (VOY.attend > 0) return; // un double-clic
        auRepos();
      } else {
        oublier();
        voirProjets();
      }
      return;
    }
    if (L.id === k && !L.sort) return L.occ ? undefined : fermer(); // un double-clic n'ouvre pas pour refermer
    vue = 'parle';
    rangerGouttes();
    ouvrir(k);
  };
  $('son').before(b);
}
/* sur un téléphone, les pages, le son et la version texte sont rangés dans un panneau. Choisir une page, ou toucher à côté, le referme */
function ouvrirMenu(v) {
  const b = $('menu');
  if (v === body.classList.contains('menu')) return;
  body.classList.toggle('menu', v);
  b.setAttribute('aria-expanded', v);
  b.setAttribute('aria-label', v ? 'Fermer le menu' : 'Ouvrir le menu');
  sClic();
  if (clavier) (v ? $('routes').firstElementChild : b).focus();
}
$('menu').onclick = () => ouvrirMenu(!body.classList.contains('menu'));
$('nav').addEventListener('click', (e) => e.target.closest('#menu,#son') || ouvrirMenu(false));
function coller() {
  if (!L.r || !comp.classList.contains('in')) return;
  const r = L.r,
    z = E.bc[2] + E.bh[2],
    a = pj([E.bc[0] - E.bh[0], E.bc[1] + E.bh[1], z]),
    b = pj([E.bc[0] + E.bh[0], 0, z]),
    x = ((a[0] / asp + 1) / 2) * W_ - r.gx,
    y = ((1 - a[1]) / 2) * H_ - r.top,
    s = (((b[0] - a[0]) / asp / 2) * W_) / r.w,
    t =
      Math.abs(x) < 0.7 && Math.abs(y) < 0.7 && Math.abs(s - 1) < 0.002
        ? 'none'
        : `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${s.toFixed(4)})`;
  if (t !== comp.t) comp.style.transform = comp.t = t;
}
function etiquettes() {
  coller();
  collerVerre();
  for (const g of visibles) suivreBoule(g);
  dessinerJeu(); // le passé : voir passe.js
  const v = enVoyage();
  if (v !== REPERES.v) {
    REPERES.classList.toggle('in', (REPERES.v = v));
    REPERES.inert = !v;
  }
  survoler();
  suivreEcrans(); // voir retour.js
}

/* ---- toucher ---- */
const surEau = () => {
  const y = ptr[1] + C.sh;
  if (y > -0.02) return null;
  const t = C.y / -y;
  return [C.x + (ptr[0] + C.shx) * t, C.z - C.F * t];
};
let dern = null,
  CHA = [];
/* la souris arrive sur quelque chose qui se clique : il s'y intéresse, et la vidéo du projet se charge déjà */
function pressentir(e) {
  const b = e.target.closest?.('button,a');
  if (e.type === 'pointerover') {
    const r = b && scene === 'atelier' && e.pointerType === 'mouse' && !b.closest('.site,.goutte') && b.getBoundingClientRect();
    guet = r ? [r.left + r.width / 2, r.top + r.height / 2] : null;
  }
  if (!b) return;
  const k = b.dataset.k || b.va || VB.g.find((s) => s.e === b)?.q?.k || '',
    g = visibles.find((g) => g.b === b || g.s === b || g.i === b || k === g.id || k === 'projet:' + g.id.slice(1));
  amorcer((g || (k === 'projets' && (vue === 'projets' ? vitrine : FEN[0])))?.s);
}
/* un clic pendant qu'il bouge : à côté des boutons, ou encore sur le même, il accélère ; sur un autre bouton, c'est un nouvel ordre */
let clicDe = null;
addEventListener('pointerdown', (e) => (clicDe = [e.clientX, e.clientY]), true);
addEventListener(
  'click',
  (e) => {
    const b = e.target.closest?.('button,a,input,textarea,label') || null;
    if (e.detail && clicDe && Math.hypot(e.clientX - clicDe[0], e.clientY - clicDe[1]) > 12) return; // un glissement
    // « Retour » et son nom gardent leur sens : au repos, puis jusqu'à la chambre
    if (occupe() && (!b || (b === ALLURE.b && !b.matches('#nom,#remonter,#menu,#son') && !(b.type === 'submit' && champQ.value.trim())))) {
      presser();
      if (b) {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
      return;
    }
    if (!b) return;
    ALLURE.b = b;
    ALLURE.clics = 0;
    if (b.matches('button,a')) entendu();
  },
  true,
);
addEventListener('pointerover', pressentir);
addEventListener('pointerdown', pressentir); // au doigt, c'est toujours un peu avant le clic
/* la souris sort de la page : il arrête tout de suite de la chercher */
document.documentElement.addEventListener('pointerleave', (e) => {
  if (e.pointerType === 'mouse') vuP = 99;
});
addEventListener('pointermove', (e) => {
  ptr = pxp(e.clientX, e.clientY);
  vuP = 0;
  clavier = false;
  if (L.id || scene !== 'atelier') repos = 0;
  else repos = Math.min(repos, 6);
  {
    const w = surEau();
    if (w && dern && Math.abs(w[0]) < 8 && w[1] > -15) {
      const v = Math.hypot(w[0] - dern[0], w[1] - dern[1]);
      if (v > 0.12) {
        onde(w[0], w[1], 0.26, Math.min(5, v * 5));
        dern = w;
      }
    } else dern = w;
  }
});
addEventListener(
  'pointerdown',
  (e) => {
    ptr = pxp(e.clientX, e.clientY);
    vuP = 0;
    clavier = false;
  },
  true,
);
addEventListener('keydown', (e) => {
  if (e.key === 'Tab' || e.key === 'Enter' || e.key === ' ') clavier = true;
  if (e.key === 'Escape') {
    if (body.classList.contains('menu')) ouvrirMenu(false);
    else if (L.id) fermer();
    else if (!$('texte').hidden) texte(false);
    else if ($('dire').classList.contains('in') && scene === 'atelier') taire();
  }
});
/* on peut le toucher, tirer sur la lampe, et montrer du doigt ce qu'il y a dans l'atelier */
function touche() {
  const rd = [ptr[0] + C.shx, ptr[1] + C.sh, -C.F],
    n = Math.hypot(...rd),
    d = rd.map((v) => v / n),
    o = [C.x, C.y, C.z];
  let t = 1e9;
  const S = (c, r) => {
    const a = o.map((v, i) => (v - c[i]) / r[i]),
      b = d.map((v, i) => v / r[i]),
      A = b[0] * b[0] + b[1] * b[1] + b[2] * b[2],
      B = a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
      D = B * B - A * (a[0] * a[0] + a[1] * a[1] + a[2] * a[2] - 1);
    if (D > 0) {
      const s = (-B - Math.sqrt(D)) / A;
      if (s > 0 && s < t) t = s;
    }
  };
  for (const e of EL) S([e[0].v, e[1].v, e[2].v], [e[3].v + 0.2, e[4].v + 0.2, e[5].v + 0.2]);
  S(
    HD.map((h) => h.v),
    [E.hk, E.hk, E.hk],
  );
  return t < 1e8 ? o.map((v, i) => v + d[i] * t) : null;
}
/* dans la chambre : on entre par « Commencer » ou par l'ordinateur, cadre compris, et nulle part ailleurs. L'abat-jour éteint la lampe, la molette suffit pour entrer */
const surEcran = () => {
    const q = dansVue(SCR[0], SCR[1]),
      w = SCR[2] * 2.4 * RM.m,
      h = SCR[3] * 2.4 * RM.m;
    return Math.abs(ptr[0] - q[0]) < w * 1.045 && Math.abs(ptr[1] - q[1]) < h * 1.075;
  },
  surLampe = () => {
    const q = dansVue(...LAMPE.abat);
    return q[0] > -asp && Math.hypot((ptr[0] - q[0]) / 0.11, (ptr[1] - q[1]) / 0.08) < RM.m; // sur un téléphone, elle est hors de la page
  },
  /* devant lui : la lampe du tunnel, ou sa corde */
  surCorde = () => {
    if (L.id || vue === 'projets') return false;
    const q = pj(CORDE()),
      l = pj([lampeX(), LA.at[1] - LA.l - 0.3, LA.at[2]]);
    return Math.hypot(ptr[0] - q[0], ptr[1] - q[1]) < 0.09 || Math.hypot(ptr[0] - l[0], ptr[1] - l[1]) < 0.15;
  };
/* ---- la main ----
   Elle ne se montre que sur ce qui se touche. On regarde à chaque image, et pas seulement quand la souris bouge : la vue bouge aussi */
const SURVOL = { toile: false, sur: '', scu: null }; // toile : la souris est sur l'image, pas sur un bouton ; scu : la sculpture qui est dessous
addEventListener('pointermove', (e) => (SURVOL.toile = e.pointerType === 'mouse' && e.target === cv), true);
document.documentElement.addEventListener('pointerleave', () => (SURVOL.toile = false));
function survoler() {
  let sur = '';
  SURVOL.scu = null;
  if (SURVOL.toile && $('texte').hidden) {
    if (scene === 'haut' && !RM.part) sur = surLampe() ? 'lampe' : surEcran() ? 'ecran' : '';
    else if (scene === 'atelier') sur = surCorde() ? 'lampe' : (SURVOL.scu = jouable()) ? 'sculpture' : '';
  }
  if (sur === 'ecran' && !RM.vise) RM.onde = 0; // l'écran ondule un peu, comme de l'eau qu'on effleure : on peut y entrer
  RM.vise = sur === 'ecran';
  if (sur !== SURVOL.sur) cv.style.cursor = (SURVOL.sur = sur) ? 'pointer' : '';
}
/* le code à l'écran défile : au doigt, à la souris ou à la molette. Lui reste à sa place, en bas à droite.
   Un toucher sans glisser entre toujours dans l'écran */
let glisse = null,
  aGlisse = false;
const ligneDe = () => 692 / (SCR[3] * 2.4 * RM.m * H_), // un point de page, en points de l'écran d'Ahmet
  defiler = (d) => (ECR.lu = clamp((ECR.lu ?? ECR.def) + d, 0, ECR.max));
cv.addEventListener('pointerdown', (e) => {
  aGlisse = false;
  if (scene !== 'haut' || RM.part || !ECR.max || !surEcran()) return;
  glisse = { id: e.pointerId, y0: e.clientY, y: e.clientY, t: e.timeStamp, v: 0 };
  ECR.elan = 0;
  cv.setPointerCapture(e.pointerId);
});
cv.addEventListener('pointermove', (e) => {
  if (!glisse || e.pointerId !== glisse.id) return;
  if (!aGlisse && Math.abs(e.clientY - glisse.y0) < (e.pointerType === 'mouse' ? 24 : 7)) return; // une souris bouge toujours un peu pendant un clic
  if (!aGlisse) glisse.y = e.clientY;
  aGlisse = ECR.tient = true;
  const d = (glisse.y - e.clientY) * ligneDe(),
    dt = Math.max(1, e.timeStamp - glisse.t) / 1000;
  defiler(d);
  glisse.v = mix(glisse.v, d / dt, 0.5);
  Object.assign(glisse, { y: e.clientY, t: e.timeStamp });
});
for (const t of ['pointerup', 'pointercancel'])
  cv.addEventListener(t, (e) => {
    if (!glisse || e.pointerId !== glisse.id) return;
    if (aGlisse && e.timeStamp - glisse.t < 90) ECR.elan = clamp(glisse.v, -4000, 4000);
    ECR.tient = false;
    glisse = null;
  });
cv.addEventListener('click', () => {
  if (scene !== 'haut' || aGlisse) return;
  if (surLampe()) {
    RM.lamp = RM.lamp > 0.5 ? 0 : 1;
    reveiller();
    sClic();
  } else if (surEcran()) plongerDans();
});
addEventListener(
  'wheel',
  (e) => {
    if (scene !== 'haut' || RM.part || !$('texte').hidden) return;
    ptr = pxp(e.clientX, e.clientY);
    // sur l'écran, la molette fait défiler le code ; ailleurs, vers le bas, elle fait entrer
    if (ECR.max && surEcran()) {
      vuP = 0;
      ECR.elan = 0;
      defiler(e.deltaY * (e.deltaMode ? 30 : 1) * 1.2);
    } else if (e.deltaY > 8) plongerDans();
  },
  { passive: true },
);
cv.addEventListener('pointerdown', () => {
  if (scene !== 'atelier') return;
  repos = 0;
  if (surCorde()) {
    const on = LT.lamp < 0.5;
    LT.lamp = on ? 1 : 0;
    LT.remp = on ? 1.25 : 0.55;
    LA.w += on ? 1.2 : -1.2;
    sClic();
    E.nb = 0;
    return;
  }
  const p = touche();
  if (p) {
    E.tou = [...p, 0.75];
    E.agit = Math.max(E.agit, 0.35);
    HD[1].w -= 1.6;
    HD[0].w += (HD[0].v - p[0]) * 0.9;
    E.wc = 1.14;
    apres(0.5, () => (E.wc = 1));
    // le doigt dans l'oeil : il les ferme, un instant
    if ([-0.375, 0.375].some((x) => Math.hypot(...versMonde([x, -0.17, 0.9]).map((v, i) => v - p[i])) < 0.38 * E.hk)) {
      E.closC = 1;
      apres(0.45, () => (E.closC = 0));
    }
    sGoutte(300 + rnd() * 160, 0.16);
    if (rnd() < 0.4) sVoix([(rnd() * 4) | 0, (rnd() * 5) | 0], 0.05);
    gouttes(2, p, 0.7);
    CHA = CHA.filter((t) => T - t < 8);
    CHA.push(T);
    if (!L.id && !L.occ) {
      if (CHA.length === 6) {
        finConte();
        dire('Ça chatouille.');
        faire(GESTES.rire);
      } else if (CHA.length === 14) {
        CHA = [];
        dire('Je reviens quand vous aurez fini.');
        faire(GESTES.plonge);
      }
    }
    return;
  }
  const w = surEau();
  if (w) {
    onde(w[0], w[1], 0.45, -15);
    sGoutte(480 + rnd() * 200, 0.1);
  }
});
/* une sculpture qu'on touche s'anime : voir amuser(), dans sculptures.js.
   Un clic dans le vide, à côté de ce qu'il montre, le referme, comme « Fermer », et il se remet à regarder le chat.
   Pas sur lui, sur le chat ni sur un bouton, ni juste au bord ; et sur un téléphone, le premier toucher range le clavier */
const pres = (e, x, y, m) => {
    const r = e.getBoundingClientRect();
    return x > r.left - m && x < r.right + m && y > r.top - m && y < r.bottom + m;
  },
  aCote = (e) =>
    !e.target.closest?.('button,a,input,textarea,#comp,#chat,#texte') &&
    !pres($('chat'), e.clientX, e.clientY, 14) &&
    !pres(L.genre === 'mot' ? $('dire') : comp, e.clientX, e.clientY, 14);
let appui = null,
  jouet = null;
addEventListener(
  'pointerdown',
  (e) => {
    const ecrit =
      matchMedia('(pointer:coarse)').matches && /^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName);
    jouet = e.target === cv && e.isPrimary && !e.button ? jouable() : null;
    appui = L.id && !L.occ && !ecrit && !jouet && aCote(e) && !(e.target === cv && touche()) ? [e.clientX, e.clientY] : null;
  },
  true,
);
addEventListener('click', (e) => {
  const a = appui,
    j = jouet;
  appui = jouet = null;
  if (j && e.target === cv && !VOY.bouge) return amuser(j);
  if (!a || !L.id || L.occ || scene !== 'atelier') return;
  if (Math.hypot(e.clientX - a[0], e.clientY - a[1]) > 30 || !aCote(e)) return;
  vuP = 99;
  fermer();
});

/* ---- boutons fixes ---- */
$('nom').onclick = remonter;
$('entrer').onclick = () => plongerDans();
$('remonter').onclick = revenir; // voir retour.js
$('passer').onclick = () => {
  vite = 5;
  $('passer').blur();
};
$('phrase').textContent = DEVISE;
$('role').textContent = METIER;
$('son').onclick = () => reglerSon(!SON.on);
function texte(v) {
  $('texte').hidden = !v;
  if (v) {
    $('texte').querySelector('h2').focus();
    rdvTexte();
  } else $(portrait() ? 'menu' : 'lien').focus();
}
$('lien').onclick = $('ecrit').onclick = () => texte(true);
$('texteFermer').onclick = () => texte(false);
$('texteCorps').innerHTML =
  `<h2 tabindex="-1">${ech(NOM)}, ${ech(METIER.toLowerCase())}</h2><p>${ech(BIO)}</p><h2>Projets</h2>${PROJETS.map((p) => `<h3>${titreDe(p)}</h3>${suiteDe(p).replace(/h3>/g, 'h4>')}${p.lien ? `<p><a href="${ech(p.lien)}">${ech(p.adr)}</a></p>` : ''}`).join('')}<h2>Parcours</h2>${PARCOURS.map((e) => jalonDe(e)).join('')}<div id="texteRdv">${AGENDA ? `<h2>Prendre rendez-vous</h2><p><a href="${ech(AGENDA)}" target="_blank" rel="noopener">Choisir un créneau dans son agenda</a></p>` : ''}</div><h2>Contact</h2><p><a href="mailto:${MAIL}">${MAIL}</a>, <a href="${SUR_LUI.linkedin}">LinkedIn</a>, <a href="${SUR_LUI.github}">GitHub</a></p>`;

/* ---- boucle ---- */
let tenir = false,
  avant = 0,
  appel = 0;
/* le chargement se lit sur l'écran de l'ordi : voir chargement.js */
const avancer = (x) => (ECR.charge = Math.max(ECR.charge, x));
/* le clavier d'un téléphone n'est pas un changement d'écran : tant qu'on écrit, on ne touche à rien.
   Une fois le champ quitté, on vérifie que rien n'a changé pendant ce temps */
const ecritAuDoigt = () =>
  matchMedia('(pointer:coarse)').matches && /^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName);
let recadrage = 0;
function recadrer(delai = 0) {
  clearTimeout(recadrage);
  recadrage = setTimeout(() => {
    if (lui_ && innerWidth === W_ && ecritAuDoigt()) return;
    if (scrollY || scrollX) scrollTo(0, 0); // le clavier peut laisser la page décalée
    if (innerWidth !== W_ || innerHeight !== H_) cadrerTout();
  }, delai);
}
addEventListener('focusout', () => recadrer(450)); // le temps que le clavier se range
window.visualViewport?.addEventListener('resize', () => recadrer(250));
function cadrerTout() {
  mesurerFenetre();
  taille();
  mesurerVerre();
  if (scene === 'haut') {
    cadreChambre();
    RM.m = RM.m0;
    if (lui_) maisonsSur();
    return;
  }
  maisonsSur();
  if (scene === 'atelier') {
    if (L.id) {
      cadrer(L.R);
      if (L.genre === 'fiche') {
        placer(0);
        poserFiche();
      } else E.hkc = E.hkT;
    } else cadreAtelier();
    placerParole();
    Object.assign(C, CT);
    for (const k in CV) CV[k] = 0;
  } else if (scene === 'eau') cadreEau();
  else cadrerPasse();
}
function maisonsSur() {
  const s = { ...CT },
    v = vue;
  vue = 'projets';
  cadreAtelier();
  maisons();
  vue = v;
  if (L.id || scene !== 'atelier') Object.assign(CT, s);
}
function boucle(n) {
  requestAnimationFrame(boucle);
  rythme(n - appel);
  appel = n;
  // dans la chambre, quand seuls le code et la vapeur bougent, 30 images par seconde suffisent
  const ms = n - avant,
    repose = scene === 'haut' && lui_ && !RM.part && !TL.length && vuP > 1,
    pas_ = repose ? 33 : enHaut() ? 16.7 : FIN.pas;
  if (tenir || document.hidden || ms <= 0 || ms < pas_ - ECRAN.e * 0.5) return;
  avant = n;
  if (ms < 250 && !enHaut()) lent = mix(lent, ms, 0.1);
  // une image en retard fait avancer la scène d'autant, en plusieurs petits pas : il ne bouge jamais au ralenti
  const s = clamp(ms / 1000, 0.004, 0.1),
    passe = s * vite * allure(s),
    np = Math.max(1, Math.ceil(passe / 0.034 - 0.01)),
    d = passe / np;
  for (let i = 0; i < np; i++) pas(d, i === np - 1);
  dessine();
  if (!enHaut()) chronometrer();
  if (lui_) etiquettes();
}
let lui_ = false;
const perdu = () => {
  tenir = true;
  body.classList.add('sans');
  texte(true);
};
function demarrer(d) {
  if (!gl) throw Error('webgl2');
  if (d?.m) R_.mots = d.m;
  installerPiece()
    .then(async () => {
      Object.assign(C, CT);
      bureau();
      pas(1 / 60);
      dessine();
      body.classList.add('pret');
      requestAnimationFrame(boucle);
      await installerMonde((v) => avancer(v * 0.7));
      V.tk = texteMurs();
      await souffler();
      V.tg = alphabet();
      avancer(0.78);
      await souffler();
      preparerSon();
      await souffler();
      await etalonner((v) => avancer(0.78 + 0.2 * v));
      avancer(1);
      if (calme) ECR.joie = 9;
      lui_ = monde = true;
      cadrerTout();
      if (calme) body.classList.add('monde');
      plaques();
      completer()
        .catch((e) => console.error(e)) // au pire, il reste sans ses sculptures
        .then(preparerPasse)
        .catch((e) => console.error(e)); // au pire, la goutte du passé ne se montre pas
      if (d?.s === 'atelier') {
        SON.muet = true;
        court = true;
        dejaVu = true;
        direct();
        for (let i = 0; i < 90; i++) pas(1 / 40);
        SON.muet = false;
        if (d.k && gde(d.k) && d.k !== 'question') ouvrir(d.k);
      } else if (attend) plongerDans(apresPlongee);
    })
    .catch((e) => {
      console.error(e);
      perdu();
    });
  addEventListener('resize', () => recadrer());
}
cv.addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
  location.reload();
});

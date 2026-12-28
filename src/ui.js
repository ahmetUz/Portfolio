/* ================= INTERFACE ================= */
const body = document.body,
  comp = $('comp'),
  jauge = $('mesure'),
  ech = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const R_ = { mots: '', rdv: null, css: null };
const indice = () => {};

/* ---- ce qui s'affiche sur lui ---- */
/* la première date demandée au navigateur est lente : on la demande pendant le chargement */
const jours = () => {
  const d = new Date(),
    J = [];
  while (J.length < 3) {
    d.setDate(d.getDate() + 1);
    if (d.getDay() % 6)
      J.push(d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }));
  }
  return J;
};
/* une espace insécable devant les signes doubles : ils ne passent jamais seuls à la ligne */
const fr_ = (s) => ech(s).replace(/ (?=[?!:;»])/g, '\u00a0');
/* tout ce qu'on lit d'un projet en faisant défiler : sert à la carte et à la version texte */
const suiteDe = (g) =>
  `<p>${fr_(g.d)}</p>` +
  (g.chiffres
    ? `<div class="chiffres">${g.chiffres.map(([n, t]) => `<p><b>${ech(n)}</b> ${fr_(t)}</p>`).join('')}</div>`
    : '') +
  [...(g.suite || []), ...(g.avec ? [['Avec', g.avec.join(', ') + '.']] : [])]
    .map(
      ([t, x]) =>
        `<h3>${fr_(t)}</h3>${Array.isArray(x) ? `<ul>${x.map((y) => `<li>${fr_(y)}</li>`).join('')}</ul>` : `<p>${fr_(x)}</p>`}`,
    )
    .join('');
function contenu(R) {
  const id = R.id,
    g = gde(id) || R.g,
    co = R.g.css,
    h = (t, c = co) => `<h2 tabindex="-1" style="color:${c}">${t}</h2>`,
    fin = (a = '') => `<div class="actes">${a}<button type="button" data-a="fermer">Fermer</button></div>`,
    A = (t, x, c = co) => `<button class="a" style="--c:${c}" ${x}>${t}</button>`;
  if (R.corps) return R.corps(co);
  if (g.q)
    return (
      `<div class="defile" tabindex="0" style="--c:${co}">${vueDe(g)}${h(ech(g.t))}<p class="dit">${fr_(g.q)}</p>${suiteDe(g)}</div>` +
      `<div class="bord"><button type="button" class="lire" data-a="lire" style="--c:${co}" aria-label="Lire la suite"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 4v12M4.8 10.8 10 16l5.2-5.2"/></svg></button></div>` +
      fin(
        (g.lien
          ? `<a class="a" style="--c:${co}" href="${ech(g.lien)}" target="_blank" rel="noopener">Voir le site</a>`
          : '') +
          (PROJETS.length < 2
            ? ''
            : g.lien
              ? '<button type="button" data-a="suite" aria-label="Projet suivant">Suivant</button>'
              : A('Projet suivant', 'type="button" data-a="suite"')),
      )
    );
  if (id === 'noir')
    return (
      h('Qu’est-ce qui vous pèse\u00a0?') +
      `<form><label for="mots">Avec vos mots, même si c’est flou.</label><textarea id="mots" rows="4" maxlength="600">${ech(R_.mots)}</textarea>${fin(A('Me le confier', 'type="submit"'))}</form>`
    );
  if (id === 'rdv') {
    const c = R_.css || co;
    return (
      h('On en parle quand\u00a0?', c) +
      (R_.mots
        ? `<p class="dit petit">«\u00a0${ech(R_.mots.length > 110 ? R_.mots.slice(0, 108).trim() + '…' : R_.mots)}\u00a0»</p><p>C’est noté. J’en ai déjà pris la couleur.</p>`
        : '') +
      `<div class="jours">${jours()
        .map(
          (j) =>
            `<div><h3>${j}</h3>${HEURES.map(([t], i) => `<button type="button" data-j="${j}" data-h="${i}" aria-pressed="${R_.rdv === j + i}">${t}</button>`).join('')}</div>`,
        )
        .join('')}</div>` +
      fin(
        `<a class="a" id="envoi" style="--c:${c}" ${R_.rdv ? `href="${lienMail()}"` : 'hidden'}>Envoyer la demande</a>`,
      )
    );
  }
  return (
    h(g.nom) +
    (id === 'methode' ? '<ol>' : '<ul>') +
    (id === 'methode' ? METHODE : PARCOURS).map((x) => `<li>${ech(x)}</li>`).join('') +
    (id === 'methode' ? '</ol>' : '</ul>') +
    fin()
  );
}
function lienMail() {
  const j = R_.rdv.slice(0, -1),
    t = HEURES[+R_.rdv.slice(-1)][0];
  return `mailto:${MAIL}?subject=${encodeURIComponent('Rendez-vous ' + j + ' à ' + t)}&body=${encodeURIComponent((R_.mots ? 'Ce qui me bloque : ' + R_.mots + '\n\n' : '') + 'Je vous propose ' + j + ' à ' + t + '.')}`;
}
const basDe = () => (portrait() ? H_ - 72 : H_ < 480 ? H_ - 22 : Math.min(H_ * 0.835, H_ - 62));
const classe = (R) => 'fiche ' + (R.corps ? 'libre' : gde(R.id)?.q ? 'projet' : R.id);
function mesure(R) {
  const p = portrait(),
    w = Math.round(p ? Math.min(W_ - 20, 460) : Math.min(600, W_ * 0.52)),
    bas = basDe(),
    pad = Math.round((((0.345 * 2.4) / 12.72) * H_) / 2 + (p ? 6 : 20));
  body.style.setProperty('--pad', pad + 'px');
  jauge.style.width = w + 'px';
  jauge.className = classe(R);
  jauge.innerHTML = contenu(R).replace(/ (id|src)="[^"]*"/g, '');
  // la carte d'un projet défile : sur un téléphone, elle s'arrête sous sa tête pour qu'on le voie toujours
  const h = Math.min(
    jauge.offsetHeight,
    bas - (p ? (R.g.q ? H_ * 0.3 : 118) : clamp(H_ * 0.19, 46, 140)),
  );
  jauge.textContent = '';
  return [w, Math.round(h)];
}
function poserFiche() {
  const r = L.r;
  Object.assign(comp.style, {
    left: r.gx.toFixed(1) + 'px',
    top: r.top.toFixed(1) + 'px',
    width: r.w + 'px',
    height: r.h + 'px',
  });
  bords(comp.querySelector('.defile'));
}
let clavier = false;
function montrer(R) {
  if (R.genre === 'mot') {
    dire(
      R.d,
      [...(R.act || []), ['Fermer', 'fermer']],
      false,
      R.v === '?' ? 'Je ne sais pas' : R.v === '♥' ? 'Un cœur' : R.v,
    );
    return;
  }
  comp.className = classe(R);
  comp.innerHTML = contenu(R);
  comp.scrollTop = 0;
  poserFiche();
  comp.offsetWidth;
  comp.classList.add('in');
  comp.inert = false;
  if (R.id === 'rdv' && R_.rdv) {
    const h = HEURES[+R_.rdv.slice(-1)];
    reglerHorloge(h[1], h[2]);
  }
  if (R.id === 'noir' && !matchMedia('(pointer:coarse)').matches) $('mots').focus({ preventScroll: true });
  else if (clavier) comp.querySelector('h2').focus({ preventScroll: true });
  if (R.id === 'noir') taper(true);
}
/* le texte se dissout au bord de la carte, en haut et en bas, tant qu'il en reste à lire */
function bords(d) {
  if (!d) return;
  const y = d.scrollTop,
    r = d.scrollHeight - d.clientHeight - y;
  for (const [k, v] of [
    ['--h', Math.round(clamp(y, 0, 44))],
    ['--b', Math.round(clamp(r, 0, 44))],
  ])
    if (d[k] !== v) d.style.setProperty(k, (d[k] = v) + 'px');
  comp.classList.toggle('reste', r > 12); // la flèche « lire la suite » n'est là que s'il en reste
}
comp.addEventListener(
  'scroll',
  (e) => {
    repos = 0;
    if (e.target !== comp) bords(e.target);
  },
  { capture: true, passive: true },
);
function cacher() {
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
  if (clavier && retourDe) retourDe.focus?.();
};
comp.addEventListener('click', (e) => {
  const b = e.target.closest('button,a');
  if (!b) return;
  repos = 0;
  if (b.dataset.a === 'fermer') fermer();
  else if (b.dataset.a === 'noir') ouvrir('noir');
  else if (b.dataset.a === 'lire') {
    const d = comp.querySelector('.defile');
    d.scrollBy({ top: d.clientHeight * 0.8, behavior: calme ? 'auto' : 'smooth' });
  }
  else if (b.id === 'envoi') setTimeout(envoyer, 120);
  else if (b.dataset.a === 'suite') {
    const i = PROJETS.findIndex((_, i) => 'p' + i === L.id);
    ouvrir('p' + ((i + 1) % PROJETS.length));
  } else if (b.dataset.h) {
    const h = +b.dataset.h;
    R_.rdv = b.dataset.j + h;
    comp.querySelectorAll('[data-h]').forEach((x) => x.setAttribute('aria-pressed', x === b));
    const a = $('envoi');
    a.hidden = false;
    a.href = lienMail();
    reglerHorloge(HEURES[h][1], HEURES[h][2]);
    sClic();
    sNote(h * 2, 0.06);
    E.tou = [E.fc[0], E.fc[1] + 1.2 * E.fs.v, E.fc[2] + 0.6, 0.35];
  }
});
comp.addEventListener('submit', (e) => {
  e.preventDefault();
  confier();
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
  L.occ = true;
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

/* ---- les boules et la fenêtre sont de vrais boutons : on les touche, ou on les lui apporte ---- */
function poignee(b, g, clic) {
  let d = null;
  b.type = 'button';
  b.onpointerenter = () => {
    surv = g;
    if (g.m === 'libre') sNote(g.n, 0.028, 0, 1.2);
  };
  b.onpointerleave = b.onblur = () => {
    if (surv === g) surv = null;
  };
  b.onfocus = () => {
    if (clavier) surv = g;
  };
  b.onpointerdown = (e) => {
    if (g.m !== 'libre' || L.occ) return;
    d = [e.clientX, e.clientY, 0];
    b.setPointerCapture(e.pointerId);
    ptr = pxp(e.clientX, e.clientY);
    vuP = 0;
  };
  b.onpointermove = (e) => {
    if (!d) return;
    if (!d[2] && Math.hypot(e.clientX - d[0], e.clientY - d[1]) > 9) {
      d[2] = 1;
      g.m = 'tenue';
      body.classList.add('tient');
      E.oc = 1.3;
    }
  };
  b.onpointerup = b.onpointercancel = (e) => {
    if (!d) return;
    const t = d[2];
    d = null;
    body.classList.remove('tient');
    if (!t) return;
    b.nog = 1;
    setTimeout(() => (b.nog = 0), 60);
    g.m = 'libre';
    E.oc = 0.6;
    const h = pj(versMonde([0, 0.3, 0])),
      q = pj(g.P);
    if (e.type === 'pointerup' && Math.hypot(h[0] - q[0], h[1] - q[1]) < 0.34) {
      retourDe = g.s || b;
      ouvrir(g.id);
    }
  };
  b.onclick = () => {
    if (b.nog || g.m !== 'libre' || L.occ) return;
    clic();
  };
}
const boules = $('gouttes'),
  SITES = $('sites');
for (const g of visibles) {
  const b = document.createElement('button');
  b.className = 'goutte' + (g.noir ? ' noire' : '');
  b.innerHTML = '<i></i><span></span>';
  b.lastChild.textContent = g.nom;
  g.b = b;
  boules.append(b);
  poignee(b, g, () => {
    if (g.q) return montrerFenetre(g);
    retourDe = b;
    ouvrir(g.id);
  });
}

/* ---- les projets : un seul en fenêtre, les autres en boules ----
   On passe sur une boule, ou on la touche : elle s'ouvre, et la fenêtre d'avant redevient une boule.
   Un clic sur la fenêtre, et il l'avale : c'est sa carte qui s'ouvre */
let cote = 1, // sur un téléphone, le côté où attendent les boules : 1 à droite, -1 à gauche
  ouverteA = 0;
for (const g of FEN) {
  const b = document.createElement('button');
  b.className = 'site';
  b.style.setProperty('--c', g.css);
  b.innerHTML = `<span class="fenetre"><small>${ech(g.adr)}</small>${vueDe(g)}</span><b>${ech(g.t)}</b>`;
  g.s = b;
  SITES.append(b);
  poignee(b, g, () => {
    if (performance.now() - ouverteA < 350) return; // c'est encore le clic qui vient de l'ouvrir
    retourDe = b;
    ouvrir(g.id);
  });
  // à la souris, il suffit de passer sur la boule
  let t = 0;
  const entre = g.b.onpointerenter,
    sort = g.b.onpointerleave;
  g.b.onpointerenter = (e) => {
    entre();
    clearTimeout(t);
    if (e.pointerType === 'mouse' && !e.buttons) t = setTimeout(montrerFenetre, 70, g);
  };
  g.b.onpointerleave = () => {
    sort();
    clearTimeout(t);
  };
}
function montrerFenetre(g) {
  if (g === vitrine || g.m !== 'libre' || L.id || L.occ || vue !== 'projets') return;
  const tenait = document.activeElement === g.b;
  vitrine = g;
  cote = -cote;
  ouverteA = performance.now();
  mesurerSites();
  maisons();
  surv = g;
  repos = 0;
  sGoutte(520, 0.1);
  [0, 2].forEach((k, i) => sNote(g.n + k, 0.04, i * 0.09));
  if (clavier && tenait) apres(0.45, () => g.s.focus({ preventScroll: true }));
}
/* où se tient chaque projet. Sur un grand écran, c'est une liste : la fenêtre s'ouvre à la place de sa boule et pousse les autres.
   Sur un téléphone, les boules attendent d'un côté ; celle qu'on touche s'ouvre de son côté, et les autres passent de l'autre.
   Dans les deux cas, la fenêtre s'ouvre sous le doigt ou sous la souris : un deuxième clic au même endroit ouvre la carte.
   Rend la ligne sous laquelle il se tient, sur un téléphone */
function mesurerSites() {
  const p = portrait(),
    liste = !p && H_ >= 480,
    A = FEN.filter((g) => g !== vitrine),
    n = A.length,
    r = 0.0382 * H_,
    rang = 2 * r + 14, // la place d'une boule dans la liste
    x0 = clamp(W_ * 0.034, 20, 52),
    y0 = liste ? clamp(H_ * 0.15, 92, 170) : p ? 66 : 64,
    col = p ? 66 : 62, // la colonne des boules, sur un téléphone
    l = Math.round(
      liste
        ? clamp((H_ - y0 - 146 - n * rang - 58) / 0.625, 160, Math.min(W_ * 0.33, 620))
        : Math.min(n ? (p ? W_ : W_ * 0.46) - 40 - col - 12 : W_ * 0.76, H_ * (p ? 0.34 : 0.42), 520),
    );
  if (l !== SITES.l) {
    SITES.l = l;
    SITES.style.setProperty('--l', l + 'px');
    SITES.h = FEN[0].s.firstChild.offsetHeight;
    SITES.style.setProperty('--h', SITES.h + 'px');
  }
  boules.classList.toggle('liste', liste);
  const h = SITES.h;
  if (liste) {
    let y = y0;
    for (const g of FEN) {
      const f = g === vitrine;
      g.pl = f ? [x0 + l / 2, y + h / 2] : [x0 + r, y + rang / 2];
      y += f ? h + 44 : rang;
    }
  } else {
    const tout = l + (n ? col + 12 : 0),
      x = p ? (W_ - tout) / 2 : 20,
      gauche = n && cote < 0;
    vitrine.pl = [x + (gauche ? col + 12 : 0) + l / 2, y0 + h / 2];
    A.forEach((g, i) => (g.pl = [gauche ? x + col / 2 : x + l + 12 + col / 2, y0 + (h * (i + 0.5)) / n - 8]));
  }
  return y0 + h + 36;
}
/* chaque boule porte son nom ; la fenêtre suit la goutte dont elle sort, et rétrécit jusqu'à elle */
function suivreBoule(g) {
  const la = scene === 'atelier',
    q = pj(g.P),
    x = ((q[0] / asp + 1) / 2) * W_,
    y = ((1 - q[1]) / 2) * H_,
    o = g.o,
    r = (((g.r * C.F) / q[2]) * H_) / 2,
    v = la && !g.cache && (g.m === 'tenue' || (g.m === 'libre' && o < 0.2)) && g.r > g.rh * 0.5;
  if (v !== g.v) {
    g.v = v;
    g.b.classList.toggle('in', v);
    g.b.tabIndex = v ? 0 : -1;
  }
  if (v) {
    const R = Math.round(2 * r + 20);
    g.b.style.transform =
      g.q && boules.classList.contains('liste')
        ? `translate(${(x - R / 2).toFixed(1)}px,${(y - R / 2).toFixed(1)}px)`
        : `translate(${x.toFixed(1)}px,${(y - r - 10).toFixed(1)}px) translate(-50%,0)`;
    if (R !== g.R) {
      g.R = R;
      g.b.style.setProperty('--r', R + 'px');
    }
  }
  if (!g.s) return;
  const f = la && (o > 0.02 || g.m === 'tenue') && g.m !== 'absent',
    pr = f && o > 0.6 && g.m === 'libre';
  if (f !== g.f) g.s.classList.toggle('in', (g.f = f));
  if (pr !== g.pr) {
    g.s.classList.toggle('prete', (g.pr = pr));
    g.s.tabIndex = pr ? 0 : -1;
  }
  if (!f) return;
  const { l, h } = SITES,
    d = ((g.rh * C.F) / q[2]) * H_,
    c = `translate(${(x - l / 2).toFixed(1)}px,${(y - h / 2).toFixed(1)}px)`,
    plein = o > 0.997;
  g.s.style.transform = plein ? c : c + ` scale(${mix(d / l, 1, o).toFixed(4)},${mix(d / h, 1, o).toFixed(4)})`;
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
  ['methode', 'Méthode'],
  ['rdv', 'Rendez-vous'],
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
        vue = 'parle';
        cadreAtelier();
        rangerGouttes();
        barre('centre');
        taire();
        marque();
        devise();
      } else voirProjets();
      return;
    }
    if (L.id === k) return fermer();
    if (L.occ) return;
    vue = 'parle';
    rangerGouttes();
    ouvrir(k);
  };
  $('nav').insertBefore(b, $('son'));
}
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
    if (L.id) fermer();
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
/* dans la chambre : l'écran s'ouvre au clic, la lampe s'éteint, la molette suffit pour entrer */
const surEcran = () => {
    const q = dansVue(SCR[0], SCR[1]),
      w = SCR[2] * 2.4 * RM.m,
      h = SCR[3] * 2.4 * RM.m;
    return Math.abs(ptr[0] - q[0]) < w * 1.06 && Math.abs(ptr[1] - q[1]) < h * 1.1;
  },
  surLampe = () => {
    const q = dansVue(-0.026, 0.012);
    return Math.hypot(ptr[0] - q[0], ptr[1] - q[1]) < 0.13;
  };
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
  if (!aGlisse && Math.abs(e.clientY - glisse.y0) < 7) return;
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
  const q = pj(CORDE()),
    l = pj([lampeX(), LA.at[1] - LA.l - 0.3, LA.at[2]]);
  if (
    !L.id &&
    (Math.hypot(ptr[0] - q[0], ptr[1] - q[1]) < 0.09 || Math.hypot(ptr[0] - l[0], ptr[1] - l[1]) < 0.15)
  ) {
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
    sGoutte(300 + rnd() * 160, 0.16);
    if (rnd() < 0.4) sVoix([(rnd() * 4) | 0, (rnd() * 5) | 0], 0.05);
    gouttes(2, p, 0.7);
    CHA = CHA.filter((t) => T - t < 8);
    CHA.push(T);
    if (!L.id && !L.occ) {
      if (CHA.length === 6) {
        finConte();
        dire('Ça chatouille.');
        GESTES.rire();
      } else if (CHA.length === 14) {
        CHA = [];
        dire('Je reviens quand vous aurez fini.');
        GESTES.plonge();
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
/* un clic à côté de ce qu'il montre le referme, comme « Fermer », et il se remet à regarder le chat.
   Pas sur le chat, ni sur un bouton, ni juste au bord ; et sur un téléphone, le premier toucher range le clavier */
const pres = (e, x, y, m) => {
    const r = e.getBoundingClientRect();
    return x > r.left - m && x < r.right + m && y > r.top - m && y < r.bottom + m;
  },
  aCote = (e) =>
    !e.target.closest?.('button,a,input,textarea,#comp,#chat,#texte') &&
    !pres($('chat'), e.clientX, e.clientY, 14) &&
    !pres(L.genre === 'mot' ? $('dire') : comp, e.clientX, e.clientY, 14);
let appui = null;
addEventListener(
  'pointerdown',
  (e) => {
    const ecrit =
      matchMedia('(pointer:coarse)').matches && /^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName);
    appui = L.id && !L.occ && !ecrit && aCote(e) ? [e.clientX, e.clientY] : null;
  },
  true,
);
addEventListener('click', (e) => {
  const a = appui;
  appui = null;
  if (!a || !L.id || L.occ || scene !== 'atelier') return;
  if (Math.hypot(e.clientX - a[0], e.clientY - a[1]) > 12 || !aCote(e)) return;
  vuP = 99;
  fermer();
});
cv.addEventListener('pointermove', () => {
  if (scene === 'haut') {
    cv.style.cursor = surEcran() || surLampe() ? 'pointer' : '';
    RM.vise = surEcran();
    return;
  }
  if (scene !== 'atelier') {
    cv.style.cursor = '';
    return;
  }
  const q = pj(CORDE()),
    l = pj([lampeX(), LA.at[1] - LA.l - 0.3, LA.at[2]]);
  cv.style.cursor =
    !L.id &&
    (Math.hypot(ptr[0] - q[0], ptr[1] - q[1]) < 0.09 || Math.hypot(ptr[0] - l[0], ptr[1] - l[1]) < 0.15)
      ? 'pointer'
      : '';
});

/* ---- boutons fixes ---- */
$('nom').onclick = () => (scene === 'atelier' ? sortir() : 0);
$('entrer').onclick = () => plongerDans();
$('remonter').onclick = sortir;
$('passer').onclick = () => {
  vite = 5;
  $('passer').blur();
};
$('phrase').textContent = DEVISE;
$('role').textContent = METIER;
$('son').onclick = () => reglerSon(!SON.on);
function texte(v) {
  $('texte').hidden = !v;
  if (v) $('texte').querySelector('h2').focus();
  else $('lien').focus();
}
$('lien').onclick = () => texte(true);
$('texteFermer').onclick = () => texte(false);
$('texteCorps').innerHTML =
  `<h2 tabindex="-1">${ech(NOM)}, ${ech(METIER.toLowerCase())}</h2><p>${ech(BIO)}</p><h2>Projets</h2>${PROJETS.map((p) => `<h3>${ech(p.t)}</h3><p>${fr_(p.q)}</p>${suiteDe(p).replace(/h3>/g, 'h4>')}${p.lien ? `<p><a href="${ech(p.lien)}">${ech(p.adr)}</a></p>` : ''}`).join('')}<h2>Parcours</h2><ul>${PARCOURS.map((x) => `<li>${ech(x)}</li>`).join('')}</ul><h2>Méthode</h2><ol>${METHODE.map((x) => `<li>${ech(x)}</li>`).join('')}</ol><h2>Contact</h2><p><a href="mailto:${MAIL}">${MAIL}</a></p>`;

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
    np = Math.ceil(s / 0.034 - 0.01) * vite,
    d = (s * vite) / np;
  for (let i = 0; i < np; i++) pas(d, i === np - 1);
  if (enAttente && !L.occ && !VB.envoi) {
    const q = enAttente;
    enAttente = '';
    demander(q);
  }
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
      jours();
      preparerSon();
      await souffler();
      await etalonner((v) => avancer(0.78 + 0.2 * v));
      avancer(1);
      if (calme) ECR.joie = 9;
      lui_ = monde = true;
      cadrerTout();
      if (calme) body.classList.add('monde');
      plaques();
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

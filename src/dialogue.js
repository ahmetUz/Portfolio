/* ================= LA CONVERSATION ================= */
const champQ = $('q'),
  NB = '\u00a0';
/* ce qu'il dit : les mots sèchent un par un, il fredonne en même temps */
function bouton([t, k]) {
  const m = k.startsWith('mailto:'),
    lien = k.startsWith('https:'),
    b = document.createElement(m || lien ? 'a' : 'button');
  b.textContent = t;
  if (lien) Object.assign(b, { href: k, target: '_blank', rel: 'noopener' });
  else if (m) {
    b.href = k;
    b.onclick = () => setTimeout(envoyer, 120);
  } else {
    b.type = 'button';
    b.va = k;
    b.onclick = () => agir(k, b);
  }
  return b;
}
/* une longue réponse s'écrit plus petit : elle ne descend pas sur les lettres */
const phraseLongue = (t) => t.length > 150;
function dire(t, acts = [], bas = false, sr = '', bas_ = false) {
  const e = $('dire'),
    p = document.createElement('p'),
    M = t.split(' ');
  e.innerHTML = '';
  e.classList.toggle('bas', bas);
  e.classList.remove('atelier');
  e.classList.toggle('long', !bas && phraseLongue(t));
  if (sr) {
    const s = document.createElement('span');
    s.className = 'sr';
    s.textContent = sr + '. ';
    p.append(s);
  }
  M.forEach((m, i) => {
    const s = document.createElement('span');
    s.textContent = m;
    s.style.animationDelay = (calme ? 0 : i * 0.045).toFixed(3) + 's';
    p.append(s, i < M.length - 1 ? ' ' : '');
  });
  e.append(p);
  if (acts?.length) {
    // un seul bouton, à la couleur de sa peinture : la suite est sous la barre du chat. Voir suitesDe(), dans suites.js
    // devant les projets, il est blanc, comme « Ouvrir »
    const d = document.createElement('div'),
      b = bouton(acts[0]);
    d.className = 'actes';
    b.className = vue === 'projets' && !L.R ? 'a blanc' : 'a';
    e.style.setProperty('--c', (L.R?.g || gde('question')).css);
    d.append(b);
    e.append(d);
  }
  e.inert = false;
  e.classList.add('in');
  placerParole();
  if (bas_) return;
  const n = Math.min(6, Math.ceil(M.length / 2.5));
  sVoix(
    [...Array(n)].map((_, i) => [0, 2, 1, 3, 2, 4, 1][(i + M.length) % 7]),
    0.055,
  );
}
/* place que prendra sa phrase, pour ne pas mettre la tête dessus */
function hauteurParole(R) {
  const e = $('dire'),
    k = document.createElement('div');
  k.id = 'dire';
  k.classList.toggle('long', phraseLongue(R.d || ''));
  k.style.cssText = 'visibility:hidden;transition:none';
  k.style.setProperty('--dl', portrait() ? W_ - 40 + 'px' : '300px');
  k.style.setProperty('--dt', (portrait() ? 74 : 96) + 'px');
  k.innerHTML = `<p>${ech(R.d || '')}</p>${R.act?.length ? `<div class="actes"><button class="a">${ech(R.act[0][0])}</button></div>` : ''}`;
  body.append(k);
  const r = k.getBoundingClientRect();
  k.remove();
  return r.bottom;
}
const taire = () => {
  const e = $('dire');
  e.classList.remove('in');
  e.inert = true;
};
/* sous son nom à l'accueil ; tout en haut quand il montre quelque chose */
function placerParole() {
  if (auPasse() && PS.etape === 'jeu') return paroleJeu(); // voir passe.js
  const e = $('dire'),
    p = portrait(),
    t = $('titre'),
    m = parseFloat(getComputedStyle(t).left) || 20,
    n = $('nom').offsetHeight,
    k = Math.min(0.42, (p ? 40 : 46) / n);
  t.style.setProperty('--pt', k.toFixed(3));
  e.style.setProperty('--dt', (t.offsetTop + n * k + (p ? 14 : H_ < 480 ? 10 : 26)).toFixed(0) + 'px');
  e.style.setProperty(
    '--dl',
    (L.genre === 'atelier'
      ? p
        ? W_ - 2 * m
        : clamp(W_ * (H_ < 480 ? 0.5 : 0.44) - m - H_ * 0.12, 230, 500) // à gauche de la lampe : voir atelier.js
      : p
      ? e.classList.contains('bas')
        ? vue === 'projets'
          ? W_ - 40
          : W_ * 0.39
        : W_ - 2 * m
      : e.classList.contains('bas')
        ? Math.min(300, (W_ - 480) / 2 - m - 18)
        : H_ < 480
          ? W_ * 0.27
          : clamp(((pj([LA0[0] - 1.05, 5, LA0[2]], CT)[0] / asp + 1) / 2) * W_ - m - 22, 275, 430)
    ).toFixed(0) + 'px',
  );
  VB.mini = 0;
}
function barre(m) {
  const B = VB.g[0];
  if (VB.mode === 'absente' && m !== 'absente') {
    for (const s of VB.g) {
      s.x.v = W_ / 2;
      s.y.v = -50;
      s.w.v = s.h.v = 34;
      s.x.w = s.y.w = s.w.w = s.h.w = 0;
    }
    sGoutte(300, 0.12);
  }
  if (m === 'centre' && VB.mode !== 'centre') VB.haut = 0;
  if (m !== VB.mode) {
    B.r = Math.max(B.r, 2.5);
    if (m === 'bas') B.y.w += 200;
    if (m === 'partie' && VB.mode !== 'absente') {
      sPlouf(0.16);
    }
  }
  VB.mode = m;
  if (m === 'absente')
    for (const s of VB.g) {
      s.y.v = -80;
      s.y.w = 0;
    }
  inviter();
}
/* ce qu'on lit dans la barre vide. Devant le calendrier, il dit qu'on peut aussi lui parler */
function inviter() {
  const libre = L.id === 'rdv' && comp.classList.contains('in') && RDV.etat === 'pret' && RDV.C.length && !RDV.t;
  champQ.autocomplete = (L.id === 'rdv' && RDV.t) || L.id === 'resume' ? 'email' : 'off'; // la barre aussi peut proposer ses adresses
  champQ.placeholder = ATE.invite ? (ATE.invite.ouvre || ATE.invite.renfort ? ATELIER.champ_rapide : ATELIER.champ_oui) : L.id === 'atelier' ? ATELIER.champ[+(W_ < 380)] : ATE.rapide >= 0 ? ATELIER.champ_rapide : L.id === 'resume' || ATE.rite || ATE.demande ? ATELIER.relire[+(W_ < 380)] : libre ? (RDV.dit && jourVu() ? 'Dites-moi une heure' : 'Dites-moi un jour, une heure') : L.id === 'rdv' && RDV.t ? 'Votre mail, ou un message' : VB.mode === 'bas' ? 'Une autre question' + NB + '?' : 'Posez-moi une question';
}

/* ---- ses gestes ---- */
const rappel = (f, s) =>
  apres(s, () => {
    if (E.f === 'corps' && !L.occ) f();
  });
/* des poses qui se suivent : [instant, valeur], en secondes. Il ralentit à chacune, et rien ne casse entre deux */
const poses = (k, ...P) => {
    const d = P[P.length - 1][0];
    anim(d, (u) => {
      const t = u * d;
      let i = 1;
      while (P[i][0] < t && i < P.length - 1) i++;
      E[k] = mix(P[i - 1][1], P[i][1], ss(P[i - 1][0], P[i][0], t));
    });
  },
  // ses yeux restent fermés de a à b, puis il cligne encore une fois, pour y voir clair
  fermerYeux = (a, b, encore = true) => {
    apres(a, () => (E.closC = 1));
    apres(b, () => {
      E.closC = 0;
      if (encore) E.nb = 0.34;
    });
  };
const GESTES = {
  // son corps passe d'un pied sur l'autre, sa tête suit, et chaque temps le soulève : tout part de la même mesure
  danse() {
    const temps = 0.46,
      d = 4.5;
    anim(
      d,
      (u) => {
        E.rythme = ((u * d - 0.2) / temps) * PI;
        E.danse = ss(0, 0.16, u) * (1 - ss(0.8, 1, u));
        E.penche = 0.24 * E.danse * Math.cos(E.rythme + 1.3);
      },
      () => Object.assign(E, { danse: 0, penche: 0 }),
    );
    for (let i = 0; i < 9; i++) {
      apres(0.08 + i * temps, () => (E.saut.w += i % 2 ? 4 : 5.2)); // un peu avant : il retombe pile sur le temps
      apres(0.2 + i * temps, () => {
        sNote([0, 2, 4, 2, 5, 4, 2, 1, 0][i], 0.07, 0, 0.9);
        sGoutte(i % 2 ? 170 : 120, 0.16);
        LA.w += i % 2 ? 0.55 : -0.55;
        onde(rr(2, 5), -1, 0.6, -12);
        E.agit = Math.max(E.agit, 0.35);
      });
    }
  },
  // il se ramasse, bondit, et se cogne aux poutres
  saute() {
    poses('oy', [0, 0], [0.24, -0.55], [0.47, 1.25], [0.74, -0.2], [1.05, 0]);
    apres(0.22, () => sVoix([1, 5], 0.07));
    fermerYeux(0.62, 1);
    apres(0.68, () => {
      bruit(150, 60, 0.3, 0.16, 0.9, 'lowpass');
      VIT.ouv -= 9; // les éclats se tassent sous le choc
      VIT.cour -= 2.5;
      E.agit = Math.max(E.agit, 0.4);
      LA.w += 0.9;
      for (let i = 0; i < 7; i++) apres(rr(0, 0.18), () => lettre(rr(-2.4, 3.6), rr(5.8, 7), rr(-5, -2.2), rr(0.2, 0.36), -1));
    });
    apres(0.96, () => {
      sPlouf(0.4);
      for (let i = 0; i < 4; i++) onde(rr(2, 5.5), rr(-2.5, -0.6), 0.8, -20);
      gouttes(6, [2.6, 0.6, -1.4], 1.3);
      E.agit = 1;
    });
  },
  // il n'a pas de bouche : c'est sa couronne qui chante, elle s'ouvre à chaque note
  chante() {
    poses('penche', [0, 0], [0.55, 0.13], [1.55, -0.13], [2.55, 0.13], [3.55, -0.13], [4.3, 0]);
    [
      [0, 2, 4],
      [2, 4, 5],
      [4, 2, 0, 2],
      [0, 4, 2, 0],
    ].forEach((n, i) =>
      apres(0.1 + i * 1.0, () => {
        sVoix(n, 0.1);
        n.forEach((k, j) => {
          sNote(k, 0.035, j * 0.2, 1.4);
          apres(j * 0.2, () => (E.oc = 1.25 + 0.16 * k));
          apres(j * 0.2 + 0.12, () => (E.oc = 0.75));
        });
        E.saut.w += 1.2;
        E.agit = Math.max(E.agit, 0.25);
      }),
    );
    apres(4.2, () => (E.oc = 0.6));
  },
  // une grande respiration, les yeux fermés, et il se laisse couler. Il se croit bien caché : il ressort un oeil pour voir si on est parti
  plonge() {
    const fond = -7.2,
      guette = -3.75,
      remonte = calme ? 2.5 : 4.6, // quand on préfère moins de mouvement, il ne joue pas à cache-cache
      eclabousse = (v, n) => {
        sPlouf(v);
        for (let i = 0; i < n; i++) onde(rr(1.5, 6), rr(-3.5, -1), 0.9, 16);
      };
    sVoix([4, 3], 0.07);
    E.oc = 1.4;
    E.saut.w += 2.4;
    fermerYeux(0.4, 1.3, false);
    apres(0.6, () => (E.oc = 0.6));
    anim(0.75, (u) => (E.oy = fond * u * u), null, 0.25);
    apres(0.8, () => eclabousse(0.42, 5));
    if (!calme) {
      apres(1.7, () => {
        poses('oy', [0, fond], [0.7, guette], [2.05, guette], [2.4, fond]);
        cibleR = () => [-9, 0.4, 5];
        sGoutte(260, 0.08);
        onde(0.3, -2, 0.6, 9);
      });
      apres(2.75, () => (cibleR = () => [9, 0.4, 5]));
      apres(3.35, () => {
        // vu
        cibleR = () => vous(0.6);
        E.wc = 1.3;
        E.nb = 0.1;
        sVoix([5], 0.05);
      });
      apres(3.95, () => {
        E.wc = 1;
        cibleR = null;
        sPlouf(0.2);
        onde(0.6, -2, 0.8, 14);
      });
    }
    // et il remonte pour de bon
    fermerYeux(remonte - 0.45, remonte + 0.65);
    anim(1.25, (u) => (E.oy = mix(fond, 0, ezb(u))), null, remonte);
    apres(remonte + 0.22, () => {
      eclabousse(0.38, 0);
      gouttes(6, [2, 0.4, -1.4], 1.4);
    });
  },
  content() {
    E.saut.w += 6;
    E.wc = 1.16;
    sVoix([2, 4], 0.07);
    apres(1.2, () => (E.wc = 1));
    E.agit = Math.max(E.agit, 0.4);
  },
  // il admire sa nouvelle couleur, puis attend votre avis
  admire() {
    GESTES.content();
    cibleR = () => [2.8, 1.2, 0];
    apres(1.3, () => (cibleR = () => vous(1.4)));
    apres(3, () => (cibleR = null));
  },
  // un compliment : il détourne les yeux, puis revient vers vous
  rougit() {
    E.wc = 1.2;
    E.penche = 0.2;
    E.saut.w += 3;
    sVoix([4, 5, 4], 0.07);
    cibleR = () => [-4.5, -0.6, 4];
    apres(1.35, () => (cibleR = () => vous(1.4)));
    apres(3.4, () => {
      E.wc = 1;
      E.penche = 0;
      cibleR = null;
    });
  },
  // il s'incline : on voit sa fêlure, et l'intérieur
  tete() {
    E.oc = 2.1;
    E.wc = 1.1;
    cibleR = () => [0, -1.4, 7];
    poses('hoche', [0, 0], [0.7, 0.26], [2.7, 0.26], [3.5, 0]);
    E.agit = 0.5;
    apres(3.4, () => {
      E.oc = 0.6;
      E.wc = 1;
      cibleR = null;
    });
  },
  montre(p) {
    cibleR = () => p;
    apres(3.6, () => {
      cibleR = null;
    });
  },
  nuit() {
    LT.ecl = 1;
    LT.lamp = 0;
    LT.remp = 0.72;
    sClic();
    E.irT = [0.26, 0.25, 0.34];
    apres(6.5, () => {
      if (!L.id && !L.occ) jour();
    });
  },
  // ceux qu'on ne trouve qu'en cherchant
  // un sursaut : il se tasse, les yeux fermés, et bondit, les yeux grands ouverts
  bouh() {
    Object.assign(E, { closC: 1, cc: 0.8, oc: 0.2, vif: 1.8 });
    E.saut.w -= 7;
    cibleR = () => vous(1.4);
    apres(0.12, () => {
      Object.assign(E, { closC: 0, wc: 1.36, oc: 2.4, cc: 1.5 });
      E.saut.w += 25;
      LA.w += 1.7;
      sVoix([6, 6, 5], 0.1);
    });
    apres(0.62, () => {
      E.cc = 1;
      E.vif = 1;
      sPlouf(0.42);
      for (let i = 0; i < 5; i++) onde(rr(1, 5.5), rr(-3, -0.6), 0.85, -22);
      gouttes(6, [2.2, 3.6, -1.2], 1.5);
      for (let i = 0; i < 5; i++) teinte(rr(-1, 4.5), rr(-2.2, 0.2), 1.1, -6);
    });
    apres(1.8, () => {
      E.wc = 1;
      E.oc = 0.6;
      E.nb = 0; // il n'en revient pas : il cligne deux fois
    });
    apres(2.15, () => (E.nb = 0));
    apres(3.1, () => (cibleR = null));
  },
  // « ah... ah... » : la tête part en arrière, les yeux se plissent. Puis tout part d'un coup, les yeux fermés
  atchoum() {
    sVoix([1, 2, 3], 0.05);
    Object.assign(E, { pc: 0.55, wc: 0.94, oc: 1.1 });
    poses('penche', [0, 0], [0.5, 0.16], [0.82, 0.16], [1.1, -0.06], [1.7, 0]);
    poses('hoche', [0, 0], [0.3, -0.2], [0.44, -0.14], [0.76, -0.42], [0.84, -0.42], [0.98, 0.42], [1.25, 0.3], [1.9, 0]);
    E.saut.w += 1.4;
    apres(0.44, () => (E.saut.w += 2.2));
    fermerYeux(0.76, 1.34);
    apres(0.84, () => {
      Object.assign(E, { pc: 0, wc: 1, oc: 2.2, cc: 1.9, vif: 2.2 });
      E.saut.w -= 16;
      HD[2].w += 4;
      sPlouf(0.3);
      gouttes(6, versMonde([0, 0.9, 0.4]), 1.7);
      onde(1, 1, 1.2, -28);
      onde(-0.5, 2, 0.8, -14);
      LA.w -= 1.1;
    });
    apres(1.3, () => Object.assign(E, { cc: 1, oc: 0.6, vif: 1 }));
  },
  pluie() {
    averse(30, false);
    cibleR = () => [-1, 7, 2];
    E.oc = 1.5;
    const r = LT.remp;
    LT.remp = Math.min(r, 0.85);
    GESTE.fin = () => (LT.remp = r);
    for (const t of [0.9, 1.7, 2.9, 3.8]) apres(t, () => (E.nb = 0)); // une goutte dans l'oeil
    apres(4.6, () => {
      cibleR = null;
      E.oc = 0.6;
      LT.remp = r;
    });
  },
  fete() {
    averse(46, true, 6.6);
    GESTES.danse();
    rappel(GESTES.chante, 4.5);
    const k = (Math.random() * PAL.length) | 0;
    for (let i = 0; i < 8; i++)
      rappel(
        () => {
          if (E.qc) teindre(PAL[(k + i * 5) % PAL.length], 0.45);
        },
        1 + i * 0.8,
      );
  },
  // on le chatouille : ses yeux rient, et tout son corps avec
  rire() {
    Object.assign(HUM, { n: 'content', t: 1.7 });
    cibleR = () => vous(1.4);
    anim(
      1.5,
      (u) => {
        E.rythme = u * 1.5 * 7;
        E.danse = ss(0, 0.2, u) * (1 - ss(0.55, 1, u)) * 0.6;
        E.penche = 0.16 * E.danse * Math.cos(E.rythme + 1.3);
      },
      () => {
        E.danse = E.penche = 0;
        cibleR = null;
      },
    );
    for (let i = 0; i < 5; i++)
      apres(i * 0.17, () => {
        E.saut.w += 2.2;
        E.oc = i % 2 ? 0.7 : 1.4;
        sVoix([5 - (i % 2), 4 + (i % 2)], 0.06);
      });
    apres(0.95, () => (E.oc = 0.6));
  },
  // un vrai « non » de la tête, sans se presser
  non() {
    poses('tourne', [0, 0], [0.26, 0.5], [0.68, -0.5], [1.06, 0.36], [1.4, -0.16], [1.75, 0]);
    sVoix([1, 1], 0.07);
  },
};

/* son histoire, en quatre temps. Une question suffit à l'interrompre */
let conte = 0,
  enConte = false;
function finConte() {
  if (!enConte) return;
  enConte = false;
  conte++;
  cibleR = null;
  E.oc = 0.6;
  if (LUM.ecl < 0.1) {
    LT.lamp = 1;
    LT.remp = 1.25;
  }
}
function raconter() {
  const n = ++conte,
    S = ESPRIT.histoire,
    duree = calme ? 3.4 : 4.3;
  enConte = true;
  const temps = [
    () => {
      LT.lamp = 0;
      LT.remp = 0.45;
      sClic();
      E.qv = 2;
      E.qc = 0;
      cibleR = () => [-6, 0.6, -40];
    },
    () => {
      LT.remp = 0.95;
      E.oc = 2.1;
      E.agit = 0.7;
      cibleR = () => [0, 1.4, 9];
      gouttes(4, versMonde([0, 1, 0]), 1);
      sVoix([0, 1, 2], 0.05);
    },
    () => {
      const g = gde('question'),
        k = PAL[(Math.random() * PAL.length) | 0];
      Object.assign(g, {
        enc: [...k.enc],
        enb: [...k.enb],
        css: k.css,
        noir: 0,
        plis: undefined,
        P: [-0.4, 7.6, -1],
        r: 0.05,
        rh: 0.42,
      });
      cibleR = () => g.P;
      vol(g, 1.15, () => {
        cibleR = () => [0, 1.4, 9];
        boire(g);
        g.m = 'absent';
      });
    },
    () => {
      E.oc = 0.6;
      LT.lamp = 1;
      LT.remp = 1.25;
      sClic();
      cibleR = null;
      GESTES.content();
      apres(1.6, () => {
        if (n === conte && !L.id && !L.occ) {
          E.qv = 0.5;
          E.qc = 0;
          E.haut = 6;
        }
      });
      enConte = false;
    },
  ];
  temps.forEach((f, i) =>
    apres(0.05 + i * duree, () => {
      // au premier temps, il avale encore la question : c'est son propre geste, pas une interruption
      if (n !== conte || (i && (L.id || L.occ)) || scene !== 'atelier') return;
      repos = 0;
      dire(
        S[i] || '',
        i === 3
          ? [['J’ai un problème', 'noir']]
          : [],
      );
      f();
    }),
  );
}

/* ---- ce qu'il répond ----
   v : il devient ce mot · geste : il le fait · ouvre / corps : un panneau · d : la phrase
   act : ce qu'on peut faire ensuite. La première action est le bouton, la deuxième passe dans les suggestions, sous la barre */
const nombre = (v) =>
  Number.isInteger(v) && Math.abs(v) < 1e15
    ? v.toLocaleString('fr-FR')
    : v.toLocaleString('fr-FR', { maximumFractionDigits: Math.abs(v) < 10 ? 3 : 2 });
const lienQuestion = (q) =>
  `mailto:${MAIL}?subject=${encodeURIComponent('Une question depuis votre site')}&body=${encodeURIComponent(q)}`;
const H2 = (t, c) => `<h2 tabindex="-1" style="color:${c}">${t}</h2>`,
  FERMER = '<button type="button" data-a="fermer">Fermer</button>';
/* les boutons sous une réponse */
const VOIR = {
  projets: ['Voir ses projets', 'projets'],
  parcours: ['Voir son parcours', 'parcours'],
  rdv: ['Prendre rendez-vous', 'rdv'],
  linkedin: ['Ouvrir LinkedIn', SUR_LUI.linkedin],
  github: ['Ouvrir GitHub', SUR_LUI.github],
};
const NOMS = { php: 'PHP', sql: 'SQL', gcp: 'GCP', aws: 'AWS', sap: 'SAP', graphql: 'GraphQL', wordpress: 'WordPress', jquery: 'jQuery', tensorflow: 'TensorFlow', github: 'GitHub', gitlab: 'GitLab', k8s: 'Kubernetes', nodejs: 'Node.js', threejs: 'Three.js' };
const REP = {
  salut: (a, q) => {
    const h = new Date().getHours(),
      nuit = h < 5,
      m = /salut/i.test(q)
        ? 'Salut'
        : /coucou/i.test(q)
          ? 'Coucou'
          : h < 5 || h >= 18
            ? 'Bonsoir'
            : 'Bonjour';
    return {
      v: m,
      d: nuit
        ? `Vous ne dormez pas non plus${NB}? Dites-moi ce qui vous tient éveillé.`
        : `Vous êtes dans l’ordi d’Ahmet. Que voulez-vous savoir sur lui${NB}?`,
    };
  },
  // lui, et Ahmet
  qui: () => ({
    v: 'Bonne question',
    d: ESPRIT.bio,
    act: [
      ['Raconte ton histoire', 'q:Raconte ton histoire'],
      ['Voir ses projets', 'projets'],
    ],
  }),
  ahmet: () => ({
    v: NOM.split(' ')[0],
    d: BIO,
    act: [VOIR.parcours, VOIR.projets],
  }),
  auteur: () => REP.ahmet(),
  motif: () => ({
    v: 'Pour les gens',
    d: 'Il aime les écouter, comprendre leur univers et créer des projets avec eux.',
    act: [
      ['J’ai un problème', 'noir'],
      ['Voir ses projets', 'projets'],
    ],
  }),
  histoire: () => ({
    geste() {
      raconter();
    },
    duree: 30,
  }),
  ou_est: () => ({
    geste() {
      GESTES.montre([0, 9, 6]);
    },
    d: 'Dans sa chambre, de l’autre côté de l’écran.',
    act: [
      ['Retourner dans sa chambre', 'sortir'],
      ['Lui écrire', lienQuestion('')],
    ],
  }),
  grand: () => ({
    v: 'Uzun',
    d: 'C’est le nom de famille d’Ahmet. En turc, ça veut dire «\u00a0long\u00a0». Ça me va bien aussi.',
  }),
  humain: () => ({
    v: 'Pas moi',
    d: 'Ahmet, oui. Moi, je vis dans son ordi.',
  }),
  ia: () =>
    IA_
      ? {
          v: 'Un peu',
          d: 'Une partie de ce que je dis est écrite à l’avance. Le reste, c’est Claude, une IA, qui le dit à ma place.',
        }
      : {
          v: 'Non',
          d: 'Ni robot, ni intelligence artificielle. Mes réponses sont écrites à l’avance, le reste est de l’encre et du code.',
        },
  tete: () => ({
    geste() {
      GESTES.tete();
    },
    d: 'Je ne sais plus comment c’est arrivé. Mais c’est par là que les problèmes entrent.',
  }),
  encre: () => ({
    geste() {
      GESTES.tete();
    },
    d: 'Chaque goutte est un problème. Je prends sa couleur, puis je le sculpte.',
  }),
  blanc: () => ({
    geste() {
      GESTES.content();
    },
    duree: 3,
    d: `C’est ma couleur quand je n’ai aucun problème. Vous en avez un pour moi${NB}?`,
  }),
  // là où on est
  lieu: () => ({
    geste() {
      GESTES.montre([-3, 3, 2]);
    },
    d: 'Dans l’ordi d’Ahmet, sous le code. C’est ici que les problèmes tombent, et que je les sculpte.',
  }),
  egout: () => ({
    geste() {
      GESTES.montre([0, 0.2, 2]);
    },
    d: 'Un peu, oui. Tous les problèmes coulent jusqu’ici. Moi, je fais le tri.',
  }),
  eau: () => ({
    geste() {
      GESTES.plonge();
    },
    duree: 7.4,
    d: 'C’était du code. En tombant, il a fondu.',
  }),
  murs: () => ({
    geste() {
      GESTES.montre([-5, 4, -2]);
      for (let i = 0; i < 40; i++)
        apres(i * 0.05, () => lettre(rr(-5, 6), 7.2, rr(-14, 1), rr(0.28, 0.5), -2));
    },
    duree: 4,
    d: 'Des accolades. Regardez de près, le code est encore gravé dans la pierre.',
  }),
  fenetre: () => ({
    geste() {
      GESTES.montre([-6, 0, -40]);
    },
    d: 'La lumière, au bout, ce sont les gens. Leurs problèmes arrivent par là.',
  }),
  remonter: () => ({ fait: sortir }),
  allume: () => ({
    geste() {
      if (LUM.ecl > 0.1) jour();
      else tirer(true);
    },
    d: 'La lumière, c’est là-haut. Vous pouvez tirer dessus aussi.',
  }),
  eteins: () => ({
    geste() {
      tirer(false);
    },
    d: 'Un peu de calme.',
  }),
  ciel: (a, q) =>
    /(nuit|sombre|dark|noir|soir)/.test(plat(q))
      ? {
          geste() {
            GESTES.nuit();
          },
          duree: 6,
          d: 'Ne regardez pas directement.',
        }
      : {
          geste() {
            jour();
          },
          d: 'Voilà, on y voit plus clair.',
        },
  // le travail
  projets: () => ({ vue: 'projets' }),
  projet: (i) => ({ ouvre: 'p' + i }),
  cv: () => ({ ouvre: 'parcours' }),
  methode: () => ({ v: 'Avec vous', d: METHODE, act: [VOIR.projets] }),
  rdv: (a) => ({ ouvre: 'rdv', quand: a }),
  mission: () => REP.situation(),
  situation: () => ({ v: 'En poste', d: SUR_LUI.situation + ' Choisissez un moment, il vous écoute.', act: [VOIR.rdv] }),
  statut: () => ({
    v: 'Son statut',
    d: 'Ça, il préfère vous en parler de vive voix. Choisissez un moment, il vous dira tout.',
    act: [VOIR.rdv],
  }),
  salaire: () => ({ v: 'À discuter', d: 'Ça dépend du poste et de ce qu’il y a à résoudre. Il en parle directement avec vous.', act: [VOIR.rdv] }),
  poste: () => {
    const e = PARCOURS.filter((e) => /^(aujourd|depuis)/i.test(e.quand)); // le plus récent d'abord
    return {
      v: 'Son métier',
      d: `${METIER.split(',')[0]}. En ce moment, ${e.map((x) => x.t).join(' et ')}. ${e[0]?.d || ''}`.trim(),
      act: [VOIR.parcours, ...(e[0]?.projet ? [['Voir ' + e[0].projet, 'p' + PROJETS.findIndex((p) => p.t === e[0].projet)]] : [])],
    };
  },
  habite: () => ({ v: 'Près de Paris', d: `Il vit ${SUR_LUI.lieu}. Sur place ou à distance, ça se voit avec lui.` }),
  permis: () => ({ v: 'Son permis', d: `Oui. ${SUR_LUI.permis} Et il vit ${SUR_LUI.lieu}.` }),
  langues: () => ({ v: '3 langues', d: SUR_LUI.langues }),
  age_ahmet: () => ({ v: SUR_LUI.age + ' ans', d: `Ahmet a ${SUR_LUI.age} ans. Moi, je ne connais pas mon âge.`, act: [VOIR.parcours] }),
  telephone: () => ({
    v: 'Son numéro',
    d: 'Il le donne lui-même. Écrivez-lui ou prenez un moment, il vous répond.',
    act: [VOIR.rdv, ['Lui écrire', lienQuestion('')]],
  }),
  linkedin: () => ({ v: 'LinkedIn', d: 'Son profil est là. Dites-lui que vous venez de ma part.', act: [VOIR.linkedin] }),
  github: () => ({ v: 'GitHub', d: 'Son code est là-bas. Le mien aussi.', act: [VOIR.github] }),
  savoir_ia: () => {
    const i = PROJETS.findIndex((p) => p.avec?.some((o) => /claude|openai/i.test(o)));
    return {
      v: 'L’IA',
      d: 'Oui. Dans ses projets, elle résume des appels ou lit des devis. Il a aussi écrit un réseau de neurones de zéro.',
      act: [...(i >= 0 ? [['Voir ' + PROJETS[i].t, 'p' + i]] : []), VOIR.parcours],
    };
  },
  atout: () => ({
    v: 'Ses atouts',
    d: 'Il part du besoin, conçoit, code et met en production, seul ou en équipe. Chez Nesil, deux heures de travail sont devenues 10 à 20 minutes.',
    act: [VOIR.projets],
  }),
  contact: () => ({
    fo: 0,
    corps: (c) =>
      H2('Écrivez-lui', c) +
      `${adresse()}<p>Je lui transmets votre message. Il est aussi sur <a href="${SUR_LUI.linkedin}" target="_blank" rel="noopener">LinkedIn</a> et <a href="${SUR_LUI.github}" target="_blank" rel="noopener">GitHub</a>.</p><div class="actes"><a class="a" style="--c:${c}" href="mailto:${MAIL}">Écrire un mail</a>${FERMER}</div>`,
  }),
  tarif: () =>
    TARIF
      ? {
          v: TARIF,
          d: TARIF_NOTE.charAt(0).toUpperCase() + TARIF_NOTE.slice(1) + '.',
          act: [['Prendre rendez-vous', 'rdv']],
        }
      : {
          v: 'Ça dépend',
          d: 'Un prix sans connaître le problème, ce serait un chiffre au hasard. Racontez-moi le vôtre.',
          act: [['Raconter mon problème', 'noir']],
        },
  techno: (a) => {
    const s = a !== 'cpp' && outilDe(a === 'csharp' ? 'c#' : a), // « cpp » n'est pas whisper.cpp
      o = saitFaire(a),
      n = NOMS[a] || a.charAt(0).toUpperCase() + a.slice(1);
    if (s)
      return {
        v: 'Oui',
        d: `${s.nom}, il s’en est servi pour ${s.ou.map((i) => PROJETS[i].t).join(', ').replace(/, ([^,]*)$/, ' et $1')}.`,
        act: s.ou.slice(0, 2).map((i) => ['Voir ' + PROJETS[i].t, 'p' + i]),
      };
    return o
      ? {
          v: 'Oui',
          d: /^(WebGL|JavaScript|HTML|CSS)$/.test(o) ? `${o}, il s’en sert ici même. Je suis fait avec.` : `${o}, il connaît. Ça fait partie de ses outils.`,
          act: [['Tous ses outils', 'q:Quels sont ses outils ?'], VOIR.projets],
        }
      : {
          v: n.length <= 14 ? n : 'Pas sûr',
          d: 'Ce n’est pas dans la liste qu’il m’a laissée. Ça ne veut pas dire non. Le plus simple, c’est de lui demander.',
          act: [['Lui demander', lienQuestion(`Est-ce que vous travaillez avec ${n} ?`)], ['Ses outils', 'q:Quels sont ses outils ?']],
        };
  },
  outils: () => ({
    fo: 6,
    corps: (c) =>
      H2('Ses outils', c) +
      `<dl class="outils" style="--c:${c}">${OUTILS.map(([t, o]) => `<dt>${ech(t)}</dt><dd>${o.map(ech).join(', ')}</dd>`).join('')}</dl><div class="actes">${FERMER}</div>`,
  }),
  combien: () => ({
    v: 'Plus de ' + FEN.length, // ceux du site ne sont qu'une sélection
    d: `Je vous en montre ${FEN.length} ici. Il y en a d’autres sur son GitHub.`,
    act: [VOIR.projets, VOIR.github],
  }),
  probleme: (a, q) => ({ fait: (rep) => commencer(q, rep) }), // voir atelier.js
  // les petites questions
  heure: () => {
    const d = new Date();
    return {
      v: d.getHours() + ' h ' + String(d.getMinutes()).padStart(2, '0'),
      d: 'La même heure que chez vous.',
    };
  },
  date: () => {
    const d = new Date();
    return {
      v: d.getDate() + ' ' + d.toLocaleDateString('fr-FR', { month: 'short' }),
      d:
        'On est ' +
        d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) +
        '.',
    };
  },
  age: () => ({
    v: 'Aucune idée',
    d: `Je ne sais pas quand je suis né. Ahmet, lui, a ${SUR_LUI.age} ans.`,
  }),
  calcul: (a) =>
    Number.isFinite(a.v)
      ? { v: nombre(a.v), d: `${a.e}, ça fait ${nombre(a.v)}. Un problème de moins.` }
      : { v: 'Non', d: 'Celui-là, personne ne sait le résoudre.' },
  hasard: (a, q) => {
    const t = plat(q);
    if (/pile/.test(t))
      return {
        v: Math.random() < 0.5 ? 'Pile' : 'Face',
        d: 'Et sans tricher.',
        act: [['Encore', 'q:pile ou face']],
      };
    if (/\bdes?\b/.test(t) && !/nombre|chiffre/.test(t))
      return {
        v: String(1 + ((Math.random() * 6) | 0)),
        d: 'Le dé a parlé.',
        act: [['Relancer', 'q:lance un dé']],
      };
    return {
      v: String(1 + ((Math.random() * 100) | 0)),
      d: 'Le premier qui m’est passé par la tête.',
      act: [['Un autre', 'q:un nombre au hasard']],
    };
  },
  couleur: (a) => {
    if (a == null)
      return {
        garde: 1,
        geste() {
          GESTES.content();
        },
        d: 'Celle-ci me va bien, non' + NB + '?',
      };
    const h = COULEURS[a],
      ink =
        h >= 0
          ? teinteDe(h)
          : h === -1
            ? { enc: [0.006, 0.006, 0.009], enb: [0.05, 0.05, 0.07], css: '#17141d' }
            : h === -2
              ? { enc: [0.1, 0.1, 0.11], enb: [0.45, 0.46, 0.48], css: '#3a3c41' }
              : { enc: [0.93, 0.93, 0.93], enb: [0.93, 0.93, 0.93], css: '#3a3c41' };
    return {
      garde: h !== -3,
      ink: { ...ink, plis: 0.93 },
      geste() {
        GESTES.admire();
      },
      d:
        h === -3
          ? 'C’est ma couleur quand tout va bien.'
          : 'Et voilà. Je la garde jusqu’à la prochaine question.',
    };
  },
  vert: () => ({
    geste() {
      GESTES.non();
    },
    d: 'Toutes les couleurs, sauf le vert. On a essayé.',
  }),
  forme: (a) => ({
    fo: FORMES[a],
    corps: (c) =>
      H2(a.charAt(0).toUpperCase() + a.slice(1), c) +
      `<p class="dit">Je peux devenir à peu près tout.</p><p>Il suffit qu’on me dise quoi. Et vous, il vous faudrait quoi${NB}?</p><div class="actes"><button class="a" style="--c:${c}" type="button" data-a="noir">Raconter mon problème</button>${FERMER}</div>`,
  }),
  danse: () => ({
    geste() {
      GESTES.danse();
    },
    duree: 4.8,
    d: 'Je manque de place, mais d’accord.',
  }),
  saute: () => ({
    geste() {
      GESTES.saute();
    },
    d: 'Aïe. Les poutres.',
  }),
  chante: () => ({
    geste() {
      GESTES.chante();
    },
    duree: 4.8,
    d: 'Je ne connais pas les paroles.',
  }),
  plonge: () => ({
    geste() {
      GESTES.plonge();
    },
    duree: 7.4,
    d: 'Personne ici.',
  }),
  bouh: () => ({
    geste() {
      GESTES.bouh();
    },
    duree: 4.2,
    d: 'C’est malin. J’en ai mis partout.',
  }),
  atchoum: () => ({
    geste() {
      GESTES.atchoum();
    },
    duree: 4,
    d: 'À vos souhaits. J’ai failli perdre un morceau.',
  }),
  pluie: () => ({
    geste() {
      GESTES.pluie();
    },
    duree: 6.2,
    d: 'Une fuite d’idées. Ça arrive.',
  }),
  fete: () => ({
    geste() {
      GESTES.fete();
    },
    duree: 8.2,
    d: 'Toutes mes couleurs, d’un coup.',
  }),
  coeur: () => ({ v: '♥', ink: PAL[2], d: 'Attention, je fonds facilement.' }),
  secret: () => ({
    v: 'Chut',
    d: 'Il y en a quelques-uns. Essayez «\u00a0bouh\u00a0», «\u00a0il pleut\u00a0» ou «\u00a0fais la nuit\u00a0».' + (trouve.v ? '' : ' Et il y a cette goutte bizarre, dans le noir.'),
    act: trouve.v ? [] : [['Aller la voir', 'passe']],
  }),
  // son tout premier projet : voir passe.js, et trouvaille.js une fois qu'on l'a trouvé
  tetris: () => ({ fait: trouve.v ? rejouer : versLePasse }),
  reponse42: () => ({ v: '42', d: 'C’est la réponse. Il manque toujours la question.' }),
  page404: () => ({ v: '404', d: `Introuvable${NB}? Ici, on cherche jusqu’à ce qu’on trouve.` }),
  sudo: () => ({ v: 'Refusé', d: 'Même ici, il faut dire s’il vous plaît.' }),
  monde: () => ({ v: 'Hello', d: 'World. Les premiers mots de tous les développeurs.' }),
  bug: () => ({
    v: 'Où ça' + NB + '?',
    d: 'Montrez-moi. Les problèmes, je les récupère tous.',
    act: [['Raconter mon problème', 'noir']],
  }),
  code: () => ({
    v: Math.round(document.documentElement.outerHTML.length / 1024) + ' Ko',
    d: 'Tout tient dans un seul fichier. Moi, je suis calculé point par point. Et le texte sur les murs, c’est mon vrai code.',
  }),
  son_non: () => ({
    geste() {
      reglerSon(false);
    },
    d: 'Chut.',
  }),
  son_oui: () => ({
    geste() {
      reglerSon(true);
      GESTES.chante();
    },
    d: 'Avec plaisir.',
  }),
  fermer: () => ({
    fait() {
      L.id ? fermer() : taire();
    },
  }),
  aide: () => ({
    fo: 5,
    corps: (c) =>
      H2('Essayez', c) +
      `<div class="essais">${['Qui est Ahmet ?', 'Qui es-tu ?', 'Raconte ton histoire', 'Montre-moi ses projets', 'Pourquoi il fait ce métier ?', '12 × 7', 'Deviens rouge', 'Danse', 'Éteins la lumière'].map((t) => `<button type="button" data-q="${ech(t)}">${ech(t.replace(' ?', NB + '?'))}</button>`).join('')}</div><div class="actes">${FERMER}</div>`,
  }),
  ca_va: () => ({ v: 'Ça va', d: `Un peu fêlé, comme toujours. Et vous${NB}?` }),
  merci: () => ({ v: 'De rien', d: 'C’est pour ça que je suis là.' }),
  compliment: () => ({
    ink: PAL[2],
    geste() {
      GESTES.rougit();
    },
    d: 'Arrêtez, je vais changer de couleur.',
  }),
  insulte: () => ({ v: 'Aïe', d: 'Doucement. J’ai déjà la tête fêlée.' }),
  bye: () => ({ v: 'Ciao', d: 'Revenez quand vous voulez.' }),
  anglais: () => ({ v: 'Yes', d: 'A little. Mais je comprends bien mieux le français.' }),
  blague: () => ({ v: 'Ha ha', d: 'On m’a demandé de me faire tout petit. Voilà le résultat.' }),
  perso: (r) => ({ v: r.v, d: r.d }),
  oui: () => (suiteOui ? { fait: suiteOui } : { v: 'Oui', d: 'Je suis d’accord. À quoi' + NB + '?' }),
  non: () =>
    L.id
      ? {
          fait() {
            fermer();
          },
        }
      : { v: 'Non', d: 'Bien. On peut parler d’autre chose.' },
  inconnu: (a, q) => ({
    v: '?',
    d: `Ça, je ne sais pas. Je transmets la question à Ahmet${NB}?`,
    act: [['Oui, la transmettre', lienQuestion(q)]],
    oui() {
      location.href = lienQuestion(q);
      setTimeout(envoyer, 120);
    },
  }),
};
let NAISSANCE = 0,
  suiteOui = null,
  demande = 0; // la question à laquelle il répond
/* on passe à autre chose : la question en cours est oubliée, et le chat est prêt pour la suivante */
function oublier() {
  demande++;
  VB.envoi = false;
}
const teinteDe = (h) => {
  const l = (H, s, L_) => {
    const f = (n) => {
      const k = (n + H / 30) % 12,
        a = s * Math.min(L_, 1 - L_);
      return L_ - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    };
    return [f(0), f(8), f(4)].map((v) => Math.pow(v, 2.3) * 1.05);
  };
  return {
    enc: l(h, 0.92, 0.42),
    enb: l((h + 346) % 360, 0.8, h === 34 ? 0.52 : 0.62),
    css: `hsl(${h} 82% ${h < 50 ? 31 : 36}%)`,
  };
};
function reglerSon(on) {
  SON.on = on;
  volume(on);
  $('son').setAttribute('aria-pressed', on);
  $('son').title = $('son').lastElementChild.textContent = on ? 'Son activé' : 'Son coupé';
}

/* ---- qui répond ? ----
   1. un message évident : ses règles (cerveau.js), tout de suite
   2. tout le reste : Claude choisit entre une réponse toute faite et une réponse à lui
   3. sans serveur, sans clé, trop lent ou en panne : ses règles, comme avant
   La clé et tous les garde-fous sont sur le serveur : voir api/chat.mjs. */
const TOUJOURS = new Set(
  'calcul oui non vide salut bouh atchoum reponse42 page404 sudo monde fermer hasard'.split(' '),
);
/* sur ces sujets, la réponse est écrite par Ahmet : l'IA n'a rien à y ajouter */
const FAITS = new Set('age_ahmet langues permis telephone linkedin github salaire statut habite outils'.split(' '));
/* un ordre ou un mot-clé tout court (« ses projets », « danse », « deviens rouge »), sans faute à deviner */
function evident(r, q) {
  if (r.ici) return true; // le calendrier est ouvert : voir suiteRdv(), dans rdv.js
  if (r.net) return true; // « j'ai un projet » : voir projetNet(), dans cerveau.js
  if (r.id === 'inconnu') return false;
  if (TOUJOURS.has(r.id)) return true;
  if (r.id !== 'perso' && resteAComprendre(r, q)) return false; // un mot qu'il n'explique pas : voir cerveau.js
  const M = plat(q).split(/[^a-z0-9+#]+/).filter(Boolean);
  if (r.id === 'rdv' && r.arg?.le && M.length <= 9 && !/^(pourquoi|comment|que|quoi)$/.test(M[0])) return true; // « dispo le 12 janvier à 14 h ? »
  if (FAITS.has(r.id) && !r.devine && M.length <= 9 && !/^(why|what|does|do|is|can|how|where|et|avec)$/.test(M[0])) return true; // « avec quels outils ? » : l'IA sait de quoi on parlait
  if (r.id === 'techno') {
    if (!saitFaire(r.arg) && !outilDe(r.arg)) return false; // un outil hors de sa liste : l'IA sait en parler
    // « Docker ? », « il connaît Docker ? » : oui, tout de suite. « Pourquoi Docker ? », « Docker et Kubernetes ? » : l'IA
    if (
      (M.length < 3 && !/^(pourquoi|comment|quand|combien)$/.test(M[0])) ||
      (M.length < 7 && /^(il|ahmet|vous|est|sait|connait|fait)$/.test(M[0]) && !/\b(et|ou|vs|que|depuis|pour|chez|sur)\b/.test(M.slice(1).join(' ').replace(/^ce qu(e| il)?/, '')))
    )
      return true;
  }
  return (
    M.length <= 6 && // « montre-moi ses projets » : chaque mot est compris, l'IA n'a rien à y ajouter
    !r.devine &&
    !/\?/.test(q) &&
    !(M.length > 1 && /^(il|elle|on|je|tu|vous|c|pourquoi|comment|ahmet)$/.test(M[0]))
  );
}
let IA_ = /^https?:$/.test(location.protocol);
const ACTES_IA = {
  projets: () => ['Voir ses projets', 'projets'],
  rdv: () => VOIR.rdv,
  parcours: () => VOIR.parcours,
  linkedin: () => VOIR.linkedin,
  github: () => VOIR.github,
  probleme: () => ['Raconter mon problème', 'noir'],
  mail: (q) => ['Lui écrire', lienQuestion(q)],
};
const acteIA = (k, q) => {
  const p = /^projet:(\d+)$/.exec(k);
  if (p) return PROJETS[p[1]] ? ['Voir ' + PROJETS[p[1]].t, 'p' + p[1]] : null;
  return Object.hasOwn(ACTES_IA, k) ? ACTES_IA[k](q) : null;
};
/* les derniers échanges : « et pour Nesil ? » se comprend grâce à eux. Ils restent dans la page, et s'effacent avec elle */
const ECHANGES = [];
function retenir(q, rep, vu) {
  const r = rep.ouvre
    ? `(le site ouvre : ${gde(rep.ouvre)?.nom || rep.ouvre})`
    : rep.vue || rep.corps
      ? '(le site montre une page)'
      : [rep.v, rep.d].filter(Boolean).join(' : ') || '(un geste)';
  ECHANGES.push({ q: sansMail(q).slice(0, 240), r: r.slice(0, 340), ...(vu?.ici && { ou: vu.ou }) }); // ou : ce qu'on lisait en le demandant
  if (ECHANGES.length > 4) ECHANGES.shift();
}
/* rend une réponse à montrer, ou null si l'IA n'est pas là ; r : ce que les règles ont compris ; vu : ce qu'on a sous les yeux, voir lecture.js */
async function demanderIA(q, r_, vu) {
  const c = new AbortController(),
    t = setTimeout(() => c.abort(), 9000); // il réfléchit parfois avant de répondre
  try {
    const r = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ q: sansMail(q), avant: ECHANGES, ...(vu?.ici && { ecran: { ou: vu.ou, lu: vu.lu } }) }),
      signal: c.signal,
    });
    if ([404, 405, 501, 503].includes(r.status)) IA_ = false; // pas de serveur ici, ou pas de clé
    if (!r.ok) return null;
    const j = await r.json(),
      suites = (Array.isArray(j.suites) ? j.suites : []).map((t) => ({ t: String(t), ia: true }));
    if (suites.length) suites.push(...suitesDe('').slice(0, 4 - suites.length));
    if (j.choix === 'ne_sait_pas') {
      const s = REP.inconnu(null, q);
      return { ...s, suites, hum: 'curieux', v: String(j.v || '?'), ...(j.d && { d: String(j.d), act: [['Lui demander', s.act[0][1]]] }) };
    }
    if (j.choix === 'ia_repond') {
      const a = acteIA(j.action, q);
      return j.v && j.d ? { v: String(j.v), d: String(j.d), act: a ? [a] : [], suites, hum: Object.hasOwn(HUMEURS, j.humeur) ? j.humeur : '' } : null;
    }
    const [id, x] = String(j.choix).split(':');
    if (!Object.hasOwn(REP, id)) return null;
    LUES.add(cleDe(id, x));
    const cle = [id, x]; // pour savoir quoi proposer ensuite
    if (id === 'projet') return PROJETS[x] ? { ...REP.projet(+x), cle } : null;
    if (id === 'couleur') return { ...REP.couleur(Object.hasOwn(COULEURS, x) ? x : null), cle };
    return { ...REP[id](id === 'rdv' ? quand(plat(q)) : null, q), cle };
  } catch {
    return null;
  } finally {
    clearTimeout(t);
  }
}

/* ---- de la question à la réponse ---- */
/* de : le point de l'écran d'où part la goutte, si ce n'est pas la barre */
function lancer(R, de) {
  const g = R.g,
    q = VB.q,
    B = VB.g[0],
    hors = VB.mode === 'partie' || VB.mode === 'absente';
  if (hors && !de) {
    g.m = 'absent';
    return;
  }
  const P = mond(...pxp(...(de || [q.x, q.y])), 2.2);
  Object.assign(g, {
    m: 'lancee',
    P,
    V: [0, 3, 0],
    r: (de ? 12 : q.r) / (((C.F / (C.z - 2.2)) * H_) / 2),
    rh: 0.4 * (portrait() ? 0.8 : 1),
    e: [0, 0.3],
  });
  g.rc = g.rh;
  if (de) return sGoutte(520, 0.16);
  q.r = 2;
  projeter(q.x, q.y - 12, 3);
  B.y.w += 330;
  B.w.w -= 420;
  B.r = 5;
  sGoutte(520, 0.16);
}
/* la suite est déjà commencée dans la barre : aucune carte ne prend le curseur */
const enTrainDEcrire = () => document.activeElement === champQ && champQ.value !== '';
/* les mots se dissolvent dans le verre dès qu'on fait Entrée. Ce qu'on tape pendant ce temps reste : c'est la question suivante.
   Sur un ordinateur, le curseur reste dans la barre. Sur un téléphone, le clavier se range aussitôt : il cacherait la réponse */
function avaler() {
  const t = champQ.value;
  if (matchMedia('(pointer:coarse)').matches) champQ.blur();
  VB.inkc = 1;
  $('chat').classList.add('fond');
  frappe = 0;
  for (let i = 0; i < 4; i++) sGoutte(300 + i * 110, 0.05, i * 0.05);
  setTimeout(() => {
    champQ.value = champQ.value.startsWith(t) ? champQ.value.slice(t.length) : '';
    const n = champQ.value.length;
    VB.plein = n > 0;
    $('chat').classList.remove('fond');
    VB.inkc = 0;
    VB.lu = clamp(n / 42);
  }, 260);
}
/* sur : une question du site, sa réponse est déjà écrite ; 'ia' : une question proposée par l'IA, c'est elle qui y répond. de : l'endroit de l'écran d'où elle part, si ce n'est pas la barre */
function demander(txt, sur = false, de) {
  const q = (txt || '').trim();
  if (scene !== 'atelier') return;
  repos = 0;
  if (!q) {
    if (occupe()) return; // Entrée une deuxième fois : il a compris, il s'en occupe
    VB.g[0].w.w -= 300;
    VB.g[0].r = 4;
    champQ.focus({ preventScroll: true });
    return;
  }
  const avale = champQ.value.trim() === q; // sinon, elle ne vient pas de la barre
  if (avale) avaler();
  entendu();
  if (remplirEnParlant(q, sur, de)) return; // devant un formulaire : voir remplir.js
  if (repondreAuGeant(q, sur, de)) return; // « je peux le transmettre à Ahmet ? » : voir atelier.js
  // à l'atelier, tout ce qu'on écrit parle du projet, sauf si on demande à partir. Devant le résumé, ses mots le corrigent
  if (parler_ici() && sur !== true) {
    if (/^(stop|quitter?|sortir|annuler?|retour|fermer?|arreter?|on arrete|laisse tomber|plus tard)\W*$/.test(plat(q))) return fermer();
    if (L.id === 'atelier' && /^(on )?(recommenc\w+|repart\w*|reprend\w*)( tout)?( (a|de) zero| (depuis|du) (le )?debut)?\W*$/.test(plat(q))) return recommencer();
    if (L.id === 'atelier' || !evident(comprendre(q), q)) return parler(q, de);
  }
  const vu = sur === true ? (lisait = null) : deQuoiOnParle(); // devant une carte, « c'était quand ? » parle d'elle : voir lecture.js
  if (vu?.ici) noterLigne();
  couper(); // on lui demande autre chose : il change de cap tout de suite
  oublier();
  Object.assign(HUM, { n: 'curieux', t: 3 }); // une question : il est tout ouïe, jusqu'à ce qu'il réponde
  L.parle = true;
  const r = (L.id === 'rdv' && suiteRdv(q)) || comprendre(q),
    ecrit = outilsVus(r, q, vu),
    dessus = parleDeCeQuOnLit(r, q, vu),
    rep = ecrit || (REP[dessus ? 'inconnu' : r.id] || REP.inconnu)(r.arg, q);
  const ia = IA_ && !ecrit && (sur === 'ia' || !(sur ? r.id !== 'inconnu' : evident(r, q) && !dessus && !dejaLa(rep, vu))) ? demanderIA(q, r, vu) : null;
  suiteOui = ia ? null : rep.oui || null;
  VB.envoi = true;
  VB.sug = false;
  LUES.add(cleDe(r.id, r.arg));
  const moi = demande,
    suite = () => {
      if (moi !== demande) return;
      if (!ia) {
        VB.envoi = false;
        retenir(q, rep, vu);
        proposer(suitesDe(r.id, r.arg, rep.act));
        return repondre({ hum: HUMEUR_DE[r.id], ...avecRetour(rep, vu), de });
      }
      gober(de);
      if (L.genre !== 'fiche') dire('Laissez-moi chercher…');
      ia.then(async (x) => {
        while (L.occ && moi === demande) await souffler(40);
        if (moi !== demande) return; // on est passé à autre chose entre-temps
        VB.envoi = false;
        const dit = avecRetour(x || rep, vu),
          [k, a] = x?.cle || [r.id, r.arg];
        suiteOui = dit.oui || null;
        retenir(q, dit, vu);
        proposer(x?.suites?.length ? x.suites : suitesDe(k, a, dit.act));
        repondre({ hum: HUMEUR_DE[k], ...dit, bu: true });
      });
    };
  avale ? apres(0.16, suite) : suite();
}
function repondre(rep) {
  if (rep.fait) return rep.fait(rep);
  if (rep.vue === 'projets') return rep.bu || calme || vue === 'projets' ? voirProjets() : atteindre(rep.de);
  if (vue !== 'parle') {
    vue = 'parle';
    if (!L.id) {
      cadreAtelier();
      if (rep.geste) {
        seRelever();
        barre('centre');
      }
    }
  }
  const g = gde('question'),
    p = rep.ouvre ? gde(rep.ouvre) : null,
    k = rep.ink || (p && (p.q || p.noir || p.jalons) ? p : ENC);
  Object.assign(g, {
    enc: [...k.enc],
    enb: [...k.enb],
    css: k.css,
    noir: p?.noir || 0,
    fo: rep.fo ?? p?.fo ?? 0,
    n: (Math.random() * 7) | 0,
    plis: k.plis,
    q: null,
  });
  apres(0.5, () => {
    ENC = encreAuHasard();
  });
  if (rep.mots != null) R_.mots = rep.mots || R_.mots;
  const vise = rep.ouvre === 'rdv' && viser(rep.quand || {});
  const R =
    rep.v != null
      ? { id: 'mot', genre: 'mot', g, v: rep.v, d: rep.d, act: rep.act }
      : rep.geste
        ? {
            id: 'geste',
            genre: 'geste',
            g,
            fait: rep.geste,
            d: rep.d,
            duree: rep.duree,
            garde: rep.garde,
            act: rep.act,
          }
        : { id: rep.ouvre || 'libre', genre: 'fiche', g, fo: g.fo, corps: rep.corps };
  R.bu = rep.bu;
  R.hum = rep.hum;
  if (R.genre === 'geste' && L.id) debout();
  if (vise && L.id === 'rdv') {
    L.R.dem = true;
    if (L.R.g === g) teindre(g, 0.6); // la carte prend la couleur de cette question : lui aussi
    return reformer(); // le panneau est déjà là : il montre ce moment
  }
  if (L.id === R.id && R.id !== 'mot' && R.id !== 'libre') {
    E.agit = 0.6;
    E.saut.w -= 3;
    return sVoix([2, 2], 0.06);
  }
  if (R.genre === 'fiche') {
    R.dem = true; // on l'a demandée dans le chat : des suggestions l'accompagnent, si elles tiennent
    R.dim = mesure(R);
  }
  rangerGouttes();
  if (!R.bu) lancer(R, rep.de);
  devenir(R);
}
/* une question pour l'IA : il l'attrape au vol, la boit et fond aussitôt, sans attendre de savoir quoi répondre */
function gober(de) {
  const g = gde('question'),
    av = L.id;
  Object.assign(g, { enc: [...ENC.enc], enb: [...ENC.enb], css: ENC.css, noir: 0, fo: 0, n: (Math.random() * 7) | 0, plis: 0.38, q: null });
  occuper();
  lancer({ g }, de);
  E.oc = 1.5;
  cibleR = () => g.P;
  sNote(g.n, 0.06);
  vol(g, calme ? 0.15 : GOUTTE, () => {
    cibleR = null;
    E.oc = 0.6;
    if (av) teindre(g, 0.4);
    else boire(g);
    apres(av || calme ? 0.02 : 0.2, () => patienter(g));
  });
}
/* vers les projets : la goutte l'atteint, l'éclabousse, et c'est ce choc qui le fait plonger. L'eau rince la couleur */
function atteindre(de) {
  const g = gde('question');
  Object.assign(g, { enc: [...ENC.enc], enb: [...ENC.enb], css: ENC.css, noir: 0, n: (Math.random() * 7) | 0, plis: 0.38, q: null });
  apres(0.5, () => (ENC = encreAuHasard()));
  occuper();
  taire();
  if (L.id) cacher();
  rangerGouttes();
  lancer({ g }, de);
  const plonger = () => {
    L.occ = false;
    voirProjets();
  };
  if (g.m !== 'lancee') return plonger();
  barre('bas');
  E.oc = 1.5;
  cibleR = () => g.P;
  sNote(g.n, 0.06);
  vol(g, GOUTTE, () => {
    cibleR = null;
    E.oc = 0.6;
    if (L.id) {
      teindre(g, 0.2);
      E.saut.w -= 2.5;
      sGoutte(420, 0.18);
    } else {
      boire(g);
      E.qv = 3.2; // la couleur gicle sur lui d'un coup
      E.saut.w -= 3;
    }
    apres(0.16, plonger);
  });
}
function agir(k, b) {
  repos = 0;
  if (k.startsWith('q:')) {
    const r = b?.getBoundingClientRect();
    return demander(k.slice(2), true, r && [r.left + r.width / 2, r.top + r.height / 2]);
  }
  if (k === 'projets') {
    oublier();
    return voirProjets();
  }
  if (k.startsWith('etape:')) {
    // la fenêtre du tunnel devant laquelle on a posé sa question : voir lecture.js
    oublier();
    return revoirProjets(ETAPES[+k.slice(6)] || ETAPES[0]);
  }
  if (k === 'sortir') return sortir();
  if (k === 'passe') return versLePasse();
  if (k === 'copier') return copierResume(); // ces deux-là : voir atelier.js
  if (k === 'envoi') return ouvrirEnvoi(null, true);
  if (k === 'jouer') return rejouer(); // ces deux-là : voir trouvaille.js
  if (k === 'trouvaille') return voirTrouvaille();
  if (k === 'fermer') {
    if (L.id) fermer();
    else {
      taire();
      devise();
    }
    return;
  }
  retourDe = null;
  ouvrir(k);
}
$('chat').addEventListener('submit', (e) => {
  e.preventDefault();
  demander(champQ.value);
});
$('envoyer').onpointerenter = (e) => (VB.q.sur = +(e.pointerType === 'mouse'));
$('envoyer').onpointerleave = () => (VB.q.sur = 0);
champQ.addEventListener('focus', () => {
  VB.focC = 1;
  repos = 0;
});
champQ.addEventListener('blur', () => {
  VB.focC = 0;
  VB.inkc = champQ.value ? VB.inkc : 0;
});
champQ.addEventListener('input', () => {
  const n = champQ.value.length;
  L.parle = true;
  repos = 0;
  frappe = 1.6;
  VB.plein = n > 0;
  VB.lu = clamp(n / 42);
  VB.inkc = n ? clamp(0.16 + n / 60, 0, 0.62) : 0;
  VB.g[0].r = Math.min(3, VB.g[0].r + 0.9);
  VB.g[0].h.w += 26;
  E.agit = Math.min(0.5, E.agit + 0.05);
  if (n % 2) sGoutte(420 + Math.random() * 420, 0.035);
});
comp.addEventListener('click', (e) => {
  const b = e.target.closest('[data-q]');
  if (b) {
    const t = b.dataset.q;
    const r = b.getBoundingClientRect();
    demander(t, true, [r.left + r.width / 2, r.top + r.height / 2]);
  }
});
/* on peut taper sans cliquer dans la barre : les lettres y vont toutes seules */
addEventListener('keydown', (e) => {
  const a = document.activeElement;
  if (
    scene !== 'atelier' ||
    VB.mode === 'partie' ||
    !$('texte').hidden ||
    e.ctrlKey ||
    e.metaKey ||
    e.altKey ||
    e.key.length !== 1 ||
    e.key === ' ' ||
    /^(INPUT|TEXTAREA)$/.test(a?.tagName)
  )
    return;
  champQ.focus({ preventScroll: true });
});
/* le vieux code des salles d'arcade */
const VIEUX_CODE = { i: 0 }; // combien de touches sont déjà justes
{
  const K = 'ArrowUp ArrowUp ArrowDown ArrowDown ArrowLeft ArrowRight ArrowLeft ArrowRight b a'.split(' ');
  addEventListener('keydown', (e) => {
    const { i } = VIEUX_CODE;
    VIEUX_CODE.i = e.key === K[i] ? i + 1 : e.key === K[0] ? Math.min(i, 1) + 1 : 0; // une flèche du haut de trop, avant, ne gêne pas
    if (VIEUX_CODE.i === K.length) {
      VIEUX_CODE.i = 0;
      setTimeout(() => demander('fais la fête', true), 60);
    }
  });
}

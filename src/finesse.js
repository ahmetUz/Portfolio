/* ================= FINESSE : la page se règle sur la machine ================= */
/* le temps entre deux rafraîchissements de l'écran (16,7 ms à 60 Hz, 8,3 à 120), lu sur les appels du navigateur.
   Une page trop chargée les espace : on retient le quart le plus rapide, et on ne croit à un écran plus lent que si la carte suit.
   En économie d'énergie, un iPhone n'appelle la page que 30 fois par seconde : c'est l'écran qui ralentit, pas la carte qui peine */
const ECRAN = { e: 16.7, R: [] };
function rythme(r) {
  if (r < 4 || r > 60) return;
  const { R } = ECRAN;
  if (R.push(r) < 24) return;
  const v = R.sort((x, y) => x - y)[6],
    change = Math.abs(v / ECRAN.e - 1) > 0.15;
  R.length = 0;
  if (v > ECRAN.e * 1.15 && SUIVI.g > ECRAN.e * 0.8) return;
  ECRAN.e = v;
  if (!change || !monde) return;
  // l'écran a changé de rythme : on se cale dessus. Plus lent, il laisse plus de temps : la finesse reste, puis monte
  const { pas, mp } = choisir(FIN.a, FIN.b),
    moins = pas < FIN.pas * 0.9;
  Object.assign(FIN, { pas, mp: clamp(moins ? Math.min(mp, FIN.mp) : FIN.mp, FIN.min, FIN.tot) });
  Object.assign(SUIVI, { trop: 0, tard: 0, change: performance.now(), haut: 9 });
  TEMPS.length = 0;
  lent = pas;
  taille();
}

/* une image coûte a ms quoi qu'il arrive, plus b ms par million de points calculés.
   La cadence est toujours un diviseur de celle de l'écran : 60 images par seconde à 60 ou 120 Hz, 45 à 90 Hz, puis plus lent.
   On prend la première qui laisse assez de points ; la dernière, vers 30, prend ce qu'elle peut.
   Au-dessus de 96 images par seconde, c'est pour les ordinateurs qui en ont vraiment les moyens */
function choisir(a, b, e = ECRAN.e) {
  for (let k = TACTILE ? Math.max(1, Math.ceil(10.4 / e)) : 1; ; k++) {
    const pas = k * e,
      mp = (pas * FIN.part - a) / b;
    if (mp >= FIN.beau * (pas < 10.4 ? 2 : 1) || (k + 1) * e > 36)
      return { pas, mp: clamp(mp, FIN.min, Math.min(FIN.max, FIN.plafond)) };
  }
}

/* f() dessine le tunnel pendant qu'on est encore dans la chambre : elle est redessinée tout de suite après, on ne voit rien */
function enCachette(f) {
  const sv = { scene, C: { ...C }, CT: { ...CT }, lamp: LUM.lamp, LA: { ...LA } };
  try {
    scene = 'atelier';
    neuf = true;
    Object.assign(E, { f: 'corps', x: 0, z: -3, oy: 0 });
    cadreAtelier();
    Object.assign(C, CT);
    LUM.lamp = 1;
    Object.assign(LA, { l: 2.8, ote: portrait() ? 1 : 0 });
    vivre(1 / 60, etats(0));
    f();
  } finally {
    scene = sv.scene;
    Object.assign(C, sv.C);
    Object.assign(CT, sv.CT);
    LUM.lamp = sv.lamp;
    Object.assign(LA, sv.LA);
    neuf = true;
    nba = 0;
    dessine(); // la chambre reste à l'écran
  }
}
/* pendant qu'on regarde la chambre : quelques images d'essai du tunnel, qu'on ne montre pas */
async function etalonner(avance) {
  if (location.hash === '#net') {
    FIN.mp = FIN.tot = FIN.max;
    return taille();
  }
  const px = new Uint8Array(4),
    lire = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px),
    duree = (n, f) => {
      lire();
      const d = performance.now();
      for (let i = 0; i < n; i++) f();
      lire();
      return (performance.now() - d) / n;
    },
    /* la première fois qu'une carte dessine quelque chose, elle s'arrête pour le préparer : lettres, gouttes, verre
       et sculptures passent donc une fois ici, plutôt qu'au milieu d'une action */
    repeter = () => {
      const g = GT[0],
        B = VB.g[0],
        sv = [g.m, g.r, g.P, VB.mode, B.x.v, B.y.v, B.w.v, B.h.v];
      Object.assign(g, { m: 'libre', r: 0.3, P: [0, 2, -1] });
      Object.assign(SCU[0], { vu: true, P: [0, 0, -1], s: 0.8 });
      V.dG.set([0, 3, -3, 0.4, 0, 0, 1, 0]);
      V.nL = 1;
      VB.mode = 'centre';
      [B.x.v, B.y.v, B.w.v, B.h.v] = [W_ / 2, H_ / 2, 200, 60];
      dessine();
      // les sculptures aussi, cinq à la fois : c'est ce qu'une image peut montrer
      const sc = SCU.map(({ vu, P, s }) => ({ vu, P, s }));
      for (let i = 0; i < SCU.length; i += 5) {
        SCU.forEach((S, k) => Object.assign(S, { vu: k >= i && k < i + 5, P: [k - i - 2, 0, -4], s: 0.4 }));
        dessine();
      }
      SCU.forEach((S, k) => Object.assign(S, sc[k]));
      V.nL = 0;
      SCU[0].vu = false;
      [g.m, g.r, g.P, VB.mode, B.x.v, B.y.v, B.w.v, B.h.v] = sv;
    },
    essai = (mp, n, tout) => {
      let t = 0;
      enCachette(() => {
        taille(mp);
        if (tout) repeter();
        dessine();
        t = duree(n, dessine);
      });
      return t;
    };
  essai(0.25, 2, true); // la carte se réveille
  avance(0.3);
  await souffler();
  const t1 = essai(0.25, 3);
  avance(0.6);
  await souffler();
  const t2 = t1 > 70 ? t1 * 2.6 : essai(0.75, 3),
    b = Math.max(0.5, (t2 - t1) / 0.5);
  let a = clamp(t1 - 0.25 * b, 0.5, 24);
  if (TACTILE) {
    // assembler et afficher coûtent selon les points de l'écran : on prend le plus fin qui ne ralentit pas la cadence,
    // et pas plus de cinq points affichés pour un calculé, l'oeil n'y gagne rien. La barre en verre s'ajoute : un tiers de plus
    const c =
        duree(4, () => {
          gl.bindFramebuffer(gl.FRAMEBUFFER, T_.s.f);
          rassembler([0, 0]);
        }) /
        ((cw * ch) / 1e6),
      points = (d) => Math.min(3, (W_ * H_ * Math.min(d, devicePixelRatio || 1) ** 2) / 1e6),
      fixe = (d) => Math.max(0.5, a + c * (1.33 * points(d) - points(FIN.dens))),
      mieux = choisir(fixe(1.6), b).pas * 1.1;
    const d = [2.6, 2.4, 2.2, 2, 1.8, 1.6].find((d) => {
      const v = choisir(fixe(d), b);
      return d === 1.6 || (v.pas < mieux && points(d) < 5 * v.mp);
    });
    a = fixe(d);
    FIN.dens = d;
    nba = 0;
  }
  Object.assign(FIN, { a, b }, choisir(a, b));
  // l'essai se fait à froid, et sous-estime souvent une bonne carte : on lui laisse la place de monter (voir ajuster)
  FIN.plafond = FIN.tot = Math.min(FIN.max, FIN.mp * 2);
  taille();
  if (enHaut()) dessine();
  avance(1);
}

/* une image sur cinq, on chronomètre la carte elle-même. L'intervalle entre deux images ne dit rien :
   un navigateur peut limiter une page intégrée à 30 images par seconde sans que la machine peine */
const TEMPS = [],
  SUIVI = { g: 0, trop: 0, tard: 0, change: 0, attente: 8000, monte: 0, haut: 9, oubli: 0 },
  canal = new MessageChannel();
let garde = null,
  nch = 0,
  relire = null,
  lent = 16.7;
canal.port1.onmessage = () => relire?.();
function chronometrer() {
  if (garde || ++nch % 5) return;
  const t = performance.now(),
    pas = FIN.pas;
  garde = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
  gl.flush();
  relire = () => {
    const r = gl.clientWaitSync(garde, 0, 0),
      dt = performance.now() - t;
    if (r === gl.TIMEOUT_EXPIRED && dt < 240) return canal.port2.postMessage(0);
    gl.deleteSync(garde);
    garde = relire = null;
    if (pas !== FIN.pas) return;
    TEMPS.push(dt);
    if (TEMPS.length > 3) TEMPS.shift();
    ajuster(performance.now());
  };
  // inutile de l'interroger avant qu'elle ait pu finir
  setTimeout(() => canal.port2.postMessage(0), SUIVI.g * 0.5);
}

/* Changer de finesse ne recrée rien (voir taille) : on peut donc suivre une action en quelques images.
   Une carte de téléphone ralentit d'elle-même quand elle a peu à faire : son temps monte sans qu'elle peine.
   On ne baisse donc la finesse que si l'image suivante est menacée, et on ne la remonte que s'il y a vraiment de la place.
   haut : la finesse à laquelle elle vient de trébucher ; on reste en dessous un bon moment, pour ne pas y retourner sans cesse */
function ajuster(n) {
  if (TEMPS.length < 2) return;
  const g = (SUIVI.g = [...TEMPS].sort((x, y) => x - y)[TEMPS.length >> 1]),
    { pas, a, mp } = FIN,
    // des images en retard alors que la carte suit : on laisse d'abord à rythme() le temps de voir si c'est l'écran
    tard = (SUIVI.tard = lent > pas * 1.35 ? SUIVI.tard + 1 : 0),
    charge = Math.max(g / pas, tard > 7 ? 1 : 0),
    cadence = (p, m) => {
      Object.assign(FIN, { pas: p, mp: clamp(m, FIN.min, FIN.tot) });
      Object.assign(SUIVI, { trop: 0, change: n });
      TEMPS.length = 0;
      lent = p;
      taille();
    };
  if (charge > 0.88) {
    const bas = clamp(mp * Math.min(0.94, (0.76 * pas - a) / Math.max(g - a, 1)), Math.max(FIN.min, mp * 0.7), mp);
    if (bas < mp * 0.99) {
      if (n - SUIVI.monte < 3000) Object.assign(SUIVI, { haut: mp * 0.92, oubli: n + 45000 });
      FIN.mp = bas;
      TEMPS.length = 0;
      return taille();
    }
    // au plus bas, et toujours trop : une cadence plus lente, tenue, vaut mieux qu'une rapide qui trébuche
    if (++SUIVI.trop < 6) return;
    if (pas + ECRAN.e < 36) {
      SUIVI.attente = n - SUIVI.change < 4000 ? Math.min(SUIVI.attente * 2, 120000) : 8000;
      return cadence(pas + ECRAN.e, FIN.beau);
    }
    if (TACTILE && FIN.dens > 1.5) {
      FIN.dens = Math.max(1.5, FIN.dens * 0.85);
      return cadence(pas, mp);
    }
    SUIVI.trop = 0;
    return;
  }
  SUIVI.trop = 0;
  if (n > SUIVI.oubli) SUIVI.haut = 9;
  const haut = Math.min(FIN.tot, SUIVI.haut);
  if (charge < 0.62 && mp * 1.02 < haut) {
    // par petits pas, et seulement si les trois dernières mesures sont bonnes
    if (TEMPS.length < 3 || Math.max(...TEMPS) > pas * 0.72) return;
    FIN.mp = Math.min(haut, mp * 1.05);
    SUIVI.monte = n;
    TEMPS.length = 0;
    return taille();
  }
  // après un coup dur, ou si la carte s'ennuie, on tente la cadence au-dessus ;
  // si elle ne tient pas, on attendra deux fois plus la fois d'après
  if (n - SUIVI.change < SUIVI.attente || pas - ECRAN.e < 10) return;
  if (pas > choisir(a, FIN.b).pas * 1.2 || charge < 0.4) cadence(pas - ECRAN.e, FIN.beau);
}

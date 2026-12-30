/* ================= LA MOLETTE ET LE PAVÉ TACTILE =================
   Un cran de molette, c'est un mouvement. Sur un pavé tactile, un geste en fait une centaine : les doigts, puis un élan qui dure encore
   plus d'une seconde une fois qu'on les a levés. Ici, on regroupe ces mouvements en gestes. Un geste est neuf après une pause, dans l'autre sens,
   ou quand la vitesse remonte. Le tunnel (traversee.js) et les cartes (feuilleter.js) s'en servent : un geste, une étape */
const PAUSE = 110; // en millisecondes. L'élan du pavé, lui, ne s'arrête jamais plus de 40 ms
const ROUE = {
  n: 0, // le numéro du geste
  t: -1e4, // l'instant du dernier mouvement, et dt : le temps depuis celui d'avant
  dt: 0,
  d: 0, // ce mouvement, en pixels, et s : tout le geste. Vers le bas ou vers la droite, c'est positif
  s: 0,
  v: 0.3, // sa vitesse, en pixels par milliseconde
  debut: -1e4,
  net: true, // il a commencé après une pause. Sinon, il en continue un autre
  pris: false, // il a déjà servi : son élan ne compte plus. fait : quand
  fait: -1e4,
  axe: '', // dans quel sens il va, X ou Y : choisi au début du geste
  x: 0,
  y: 0,
  H: [], // ses derniers mouvements : l'instant, et combien
  haut: 0, // le plus vite qu'il soit allé, et le plus lent depuis : on compte ce qui défile en 120 ms
  bas: Infinity,
  fini: null, // appelée quand il s'arrête
};
/* combien on a défilé dans les m dernières millisecondes */
const roule = (m) => ROUE.H.reduce((s, [t, a]) => (ROUE.t - t < m ? s + a : s), 0);
const prendre = () => Object.assign(ROUE, { pris: true, fait: ROUE.t });
/* l'élan d'un geste qui a déjà servi roule encore */
const surElan = () => ROUE.pris && performance.now() - ROUE.t < PAUSE;
addEventListener(
  'wheel',
  (e) => {
    const R = ROUE,
      t = e.timeStamp,
      k = e.deltaMode === 1 ? 30 : e.deltaMode === 2 ? H_ * 0.8 : 1,
      pause = t - R.t > PAUSE;
    R.d = 0;
    if (e.ctrlKey) return; // deux doigts qui s'écartent : on zoome
    if (pause) Object.assign(R, { axe: '', x: 0, y: 0 });
    R.x += Math.abs(e.deltaX * k);
    R.y += Math.abs(e.deltaY * k);
    if (!R.axe || R.x + R.y < 12) R.axe = R.x > R.y ? 'X' : 'Y';
    const d = e['delta' + R.axe] * k,
      a = Math.abs(d);
    if (!d) return;
    const tourne = d * R.s < 0;
    if (pause || tourne) R.H = [];
    R.dt = t - R.t;
    R.t = t;
    R.H.push([t, a]);
    while (t - R.H[0][0] > 150) R.H.shift();
    const la = roule(120),
      // les doigts sont revenus : elle était retombée, et elle remonte. Ou ils n'ont pas quitté le pavé : elle ne retombe pas
      remonte = t - R.debut > 200 && la > R.bas * 1.6 + 6,
      dure = R.pris && t - R.fait > (R.dt < 40 ? 700 : 400) && la > 40 && la > R.haut * 0.85; // une molette à crans, elle, est plus espacée
    if (pause || tourne || remonte || dure) Object.assign(R, { n: R.n + 1, debut: t, s: 0, net: pause, pris: false, haut: 0 });
    if (la > R.haut) Object.assign(R, { haut: la, bas: Infinity });
    else if (la < R.haut * 0.75) R.bas = Math.min(R.bas, la);
    R.s += d;
    R.v = R.H.length < 3 ? 0.3 : la / 120;
    R.d = d;
    clearTimeout(R.fin);
    R.fin = setTimeout(() => R.fini?.(), PAUSE + 10);
  },
  { passive: true, capture: true },
);

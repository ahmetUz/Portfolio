/* ================= D'UN PROJET À L'AUTRE, SANS FERMER LA CARTE =================
   Deux pastilles sous la barre, « Précédent » et « Suivant » (voir suites.js), et un geste : au bout de la carte, on continue à défiler.
   Une goutte à la couleur du projet voisin se remplit ; pleine, il l'avale et la carte s'ouvre. On s'arrête avant : elle se vide */
const TIRE = { n: 0, d: 0, t: 0, g: 0, ou: 0, libre: false, y: null }; // n : la goutte, de 0 à 1 ; d : 1 vers le suivant, -1 vers le précédent ; g : le geste en cours ; ou : où la carte en était
const PLEIN = 110, // pixels de molette
  VITE = 280, // et pas plus vite que ça, en millisecondes : on la voit se remplir, et on peut s'arrêter
  PLEIN_DOIGT = 150;
/* la carte voisine, dans l'ordre du tunnel, « Votre problème » compris. boucle : au bout, on repart du début */
function voisine(id, d, boucle) {
  const n = ETAPES.length,
    i = ETAPES.findIndex((g) => g.id === id) + d;
  return ETAPES[boucle ? (i + n) % n : i];
}
/* le signe : où l'on va si on continue */
function signe(id, d) {
  const g = voisine(id, d);
  return g
    ? `<button type="button" class="signe ${d > 0 ? 'bas' : 'haut'}" data-a="${d > 0 ? 'suite' : 'avant'}" ${d < 0 ? 'tabindex="-1" aria-hidden="true" ' : ''}style="--g:${g.css}"><i></i><span>${d > 0 ? 'Continuez jusqu’à' : 'Revenir à'}<b>${ech(g.nom)}</b></span></button>`
    : '';
}
const milieu = (e) => {
  const r = e.getBoundingClientRect();
  return [r.left + r.width / 2, r.top + r.height / 2];
};
/* de : l'endroit de l'écran qu'on a touché ou rempli. La boule du projet part de là */
function feuilleter(d, de) {
  const g = voisine(L.id, d, true),
    rh = g.rh;
  feuillette = true;
  if (de) {
    lancer({ g }, de);
    g.rh = rh;
  }
  ouvrir(g.id);
}
const signeDe = (d) => comp.querySelector(d > 0 ? '.signe.bas' : '.signe.haut');
/* peut-on tirer dans ce sens ? Il faut être au bout de la carte, à b pixels près. y : où elle en est */
function auBout(d, b = 3, y = null) {
  if (!L.id || L.occ || !comp.classList.contains('in') || !signeDe(d)) return false;
  const D = comp.querySelector('.defile');
  if (!D) return true;
  y ??= D.scrollTop;
  return (d > 0 ? D.scrollHeight - D.clientHeight - y : y) < b;
}
function remplir(n) {
  const s = signeDe(TIRE.d);
  n = clamp(n);
  if (Math.floor(n * 4) > Math.floor(TIRE.n * 4)) sGoutte(300 + 260 * n, 0.07);
  TIRE.n = n;
  if (!s) return;
  s.style.setProperty('--n', n.toFixed(3));
  s.classList.toggle('tire', n > 0);
  if (n < 1) return;
  const d = TIRE.d;
  relacher();
  repos = 0;
  E.nb = Math.min(E.nb, 0.05);
  feuilleter(d, milieu(s.querySelector('i')));
}
/* une carte vient de s'ouvrir, ou on y est : il faut un nouveau geste */
function relacher() {
  Object.assign(TIRE, { n: 0, d: 0, ou: 0, libre: false, y: null });
}
/* on s'est arrêté avant la fin : la goutte se vide */
function vider(dt) {
  if (!TIRE.n || TIRE.y != null || performance.now() - TIRE.t < 260) return;
  remplir(TIRE.n - dt * 2.4);
}
/* au bout, un nouveau geste remplit la goutte, où que soit la souris. L'élan de celui qui nous a amenés là ne compte pas.
   Sur un Mac, la carte rebondit et défile encore quand on tire : on ne s'y fie pas */
addEventListener(
  'wheel',
  () => {
    const d = Math.sign(ROUE.d);
    if (!d || ROUE.axe === 'X' || !$('texte').hidden) return;
    // le premier mouvement a peut-être déjà fait défiler : après une pause, on regarde où elle en était avant lui
    if (TIRE.g !== ROUE.n) Object.assign(TIRE, { g: ROUE.n, libre: auBout(d, 40, ROUE.dt > PAUSE ? TIRE.ou : null) });
    TIRE.ou = comp.querySelector('.defile')?.scrollTop || 0;
    if (d !== TIRE.d && TIRE.n) remplir(0);
    if (!TIRE.libre || ROUE.pris || !auBout(d)) return;
    TIRE.d = d;
    TIRE.t = performance.now();
    const n = TIRE.n + Math.min(Math.abs(ROUE.d) / PLEIN, 0.34, clamp(ROUE.dt, 8, 120) / VITE);
    if (n >= 1) prendre();
    remplir(n);
  },
  { passive: true },
);
/* et ce qui reste de son élan ne fait pas défiler la carte qui vient de s'ouvrir */
comp.addEventListener(
  'scroll',
  ({ target: D }) => {
    if (!D.matches('.defile')) return;
    if (surElan() && D.scrollTop) D.scrollTop = 0;
    if (performance.now() - ROUE.t > PAUSE) TIRE.ou = D.scrollTop;
  },
  { capture: true, passive: true },
);
/* au doigt : on part du bout de la carte et on continue */
comp.addEventListener('touchstart', (e) => (TIRE.y = e.touches.length === 1 && !e.target.closest('textarea,input') ? e.touches[0].clientY : null), { passive: true });
comp.addEventListener(
  'touchmove',
  (e) => {
    if (TIRE.y == null || e.touches.length !== 1) return;
    const dy = TIRE.y - e.touches[0].clientY,
      d = Math.sign(dy);
    if (!d) return;
    if (!TIRE.n && !auBout(d)) return void (TIRE.y = e.touches[0].clientY); // elle défile encore : on comptera à partir du bout
    if (TIRE.n && d !== TIRE.d) remplir(0);
    if (!auBout(d)) return;
    if (e.cancelable) e.preventDefault();
    TIRE.d = d;
    TIRE.t = performance.now();
    remplir((Math.abs(dy) - 12) / PLEIN_DOIGT);
  },
  { passive: false },
);
for (const t of ['touchend', 'touchcancel']) comp.addEventListener(t, () => (TIRE.y = null), { passive: true });

/* ================= D'UN PROJET À L'AUTRE, SANS FERMER LA CARTE =================
   Deux pastilles sous la barre, « Précédent » et « Suivant » (voir suites.js), et un geste : au bout de la carte, on continue à défiler.
   Une goutte à la couleur du projet voisin se remplit ; pleine, il l'avale et la carte s'ouvre. On s'arrête avant : elle se vide */
const TIRE = { n: 0, d: 0, t: 0, libre: false, r: 0, a: 0, y: null }; // n : la goutte, de 0 à 1 ; d : 1 vers le suivant, -1 vers le précédent
const PLEIN = 300, // pixels de molette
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
/* peut-on tirer dans ce sens ? Il faut être au bout de la carte */
function auBout(d) {
  if (!L.id || L.occ || !comp.classList.contains('in') || !signeDe(d)) return false;
  const D = comp.querySelector('.defile');
  return !D || (d > 0 ? D.scrollHeight - D.clientHeight - D.scrollTop < 3 : D.scrollTop < 1);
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
  Object.assign(TIRE, { n: 0, d: 0, libre: false, y: null });
}
/* on s'est arrêté avant la fin : la goutte se vide */
function vider(dt) {
  if (!TIRE.n || TIRE.y != null || performance.now() - TIRE.t < 260) return;
  remplir(TIRE.n - dt * 2.4);
}
comp.addEventListener('scroll', () => (TIRE.libre = false), { capture: true, passive: true });
comp.addEventListener(
  'wheel',
  (e) => {
    const dy = e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? H_ * 0.8 : 1),
      a = Math.abs(dy),
      d = Math.sign(dy),
      t = performance.now();
    if (!a || e.ctrlKey || a < Math.abs(e.deltaX)) return;
    // l'élan qui nous a amenés au bout ne compte pas : il faut une pause, ou un geste plus franc
    if (t - TIRE.r > 170 || (a > TIRE.a * 1.5 + 6 && t - TIRE.r > 30)) TIRE.libre = true;
    TIRE.r = t;
    TIRE.a = mix(TIRE.a, a, 0.5);
    if (d !== TIRE.d && TIRE.n) remplir(0);
    if (!TIRE.libre || !auBout(d)) return;
    TIRE.d = d;
    TIRE.t = t;
    remplir(TIRE.n + Math.min(a / PLEIN, 0.34));
  },
  { passive: true },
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

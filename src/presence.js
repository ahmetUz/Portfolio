/* ================= EST-IL BIEN LÀ ? =================
   Chaque carte graphique traduit nos programmes à sa façon, et certaines se trompent. Sur une puce Intel, sous Windows, tout
   s'affichait sauf lui, sans la moindre erreur. On ne peut pas essayer toutes les cartes : au chargement, on le dessine donc une fois
   dans une toute petite image, et on regarde s'il y est.
   S'il manque, on se passe du premier lancer grossier ; s'il manque encore, l'autre version du programme se prépare pendant la visite
   (voir completer(), dans gl.js) */
const PRES = { ok: true, cone: true, pose: false, U0: null, UE: null, pts: [] };
const PETIT = 64;
/* la pose de référence, celle de l'essai au chargement : debout, face à nous */
function poser_(U0, UE) {
  PRES.pose = false;
  const copie = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, Array.isArray(v) ? [...v] : v]));
  PRES.U0 = copie(U0);
  PRES.UE = { ...copie(UE), TV: V.vide };
  // des points où il est forcément : le milieu de sa tête, et celui de son corps
  PRES.pts = [HD.map((h) => h.v), EL[1].slice(0, 3).map((n) => n.v), EL[3].slice(0, 3).map((n) => n.v)]
    .map((p) => pj(p))
    .map(([x, y]) => [Math.floor((x / asp / 2 + 0.5) * PETIT), Math.floor((y / 2 + 0.5) * PETIT)])
    .filter(([x, y]) => x > 0 && y > 0 && x < PETIT - 1 && y < PETIT - 1);
}
/* cone : avec le premier lancer grossier, comme à l'écran */
function dessinePetit(cone) {
  const { U0, UE } = PRES,
    [dw, dh] = REMPLI.c,
    cad = [-asp, -1, asp, 1],
    t = cible(PETIT, PETIT, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE),
    px = new Uint8Array(PETIT * PETIT * 4);
  gl.disable(gl.BLEND);
  gl.disable(gl.DEPTH_TEST);
  if (cone) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, T_.c.f);
    gl.viewport(0, 0, dw, dh);
    gl.clearColor(1e4, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    uni('etr', U0, UE, { mir: 0, passe: 1, precone: 0, px: 2 / (PETIT * U0.F), cone: (2 / (dh * U0.F)) * 1.1, cad, TC: T_.r.t });
    carre('etr');
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER, t.f);
  gl.viewport(0, 0, PETIT, PETIT);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  uni('etr', U0, UE, { mir: 0, passe: 0, precone: cone ? 1 : 0, px: 2 / (PETIT * U0.F), cad, TC: T_.c.t, tcs: [dw, dh] });
  carre('etr');
  gl.readPixels(0, 0, PETIT, PETIT, gl.RGBA, gl.UNSIGNED_BYTE, px);
  gl.deleteFramebuffer(t.f);
  gl.deleteTexture(t.t);
  return px;
}
/* il y est, si chacun de ces points est couvert, et éclairé */
function estLa(cone = flott && PRES.cone) {
  if (!PRES.U0 || !PRES.pts.length) return true; // rien à regarder : on lui fait confiance
  const px = dessinePetit(cone);
  return PRES.pts.every(([x, y]) => {
    const i = (y * PETIT + x) * 4;
    return px[i + 3] > 200 && px[i] + px[i + 1] + px[i + 2] > 24;
  });
}
function verifierGeant() {
  try {
    if (estLa()) return;
    if (flott && estLa(false)) PRES.cone = false;
    else PRES.ok = false;
    console.warn('le géant ne se dessine pas ici : ' + (PRES.ok ? 'sans le premier lancer, il y est' : 'on prépare l’autre version'));
  } catch (e) {
    console.error(e);
  }
}

/* ================= FINESSE : la page se règle sur la machine ================= */
/* a ms fixes, plus b ms par million de points ; brut : intervalle entre deux appels du navigateur */
function choisir(a, b, brut = 16) {
  const m60 = (13 - a) / b,
    m30 = (27 - a) / b,
    vif = brut < 22 && m60 >= FIN.beau;
  return { cad: vif ? 60 : 30, mp: clamp(vif ? m60 : m30, FIN.min, Math.min(FIN.max, FIN.plafond)) };
}

/* pendant qu'on regarde la chambre : quelques images d'essai du tunnel, qu'on ne montre pas */
async function etalonner(avance) {
  if (location.hash === '#net') {
    FIN.mp = FIN.max;
    return taille();
  }
  const px = new Uint8Array(4),
    lire = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px),
    essai = (mp, n) => {
      const sv = { scene, C: { ...C }, CT: { ...CT }, lamp: LUM.lamp };
      let t = 0;
      try {
        scene = 'atelier';
        neuf = true;
        Object.assign(E, { f: 'corps', x: 0, z: -3, oy: 0 });
        cadreAtelier();
        Object.assign(C, CT);
        LUM.lamp = 1;
        vivre(1 / 60, 0);
        taille(mp);
        dessine();
        lire();
        const d = performance.now();
        for (let i = 0; i < n; i++) dessine();
        lire();
        t = (performance.now() - d) / n;
      } finally {
        scene = sv.scene;
        Object.assign(C, sv.C);
        Object.assign(CT, sv.CT);
        LUM.lamp = sv.lamp;
        neuf = true;
        nba = 0;
        dessine(); // la chambre reste à l'écran
      }
      return t;
    };
  essai(0.25, 2); // la carte se réveille
  avance(0.3);
  await souffler();
  const t1 = essai(0.25, 3);
  avance(0.6);
  await souffler();
  const t2 = t1 > 70 ? t1 * 2.6 : essai(0.75, 3),
    b = Math.max(0.5, (t2 - t1) / 0.5),
    a = clamp(t1 - 0.25 * b, 0.5, 9);
  Object.assign(FIN, { a, b }, choisir(a, b));
  FIN.plafond = FIN.mp * 1.7;
  if (TACTILE) FIN.dens = b < 14 ? 3 : b < 45 ? 2.5 : 2;
  taille();
  avance(1);
}

/* une image sur huit, on chronomètre la carte elle-même. L'intervalle entre deux images ne dit rien :
   un navigateur peut limiter une page intégrée à 30 images par seconde sans que la machine peine */
const TEMPS = [],
  canal = new MessageChannel();
let garde = null,
  nch = 0,
  relire = null,
  brut = 16,
  lent = 16,
  dernierReglage = 0;
canal.port1.onmessage = () => relire?.();
function chronometrer() {
  if (garde || ++nch % 8) return;
  const t = performance.now();
  garde = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
  gl.flush();
  relire = () => {
    const r = gl.clientWaitSync(garde, 0, 0),
      dt = performance.now() - t;
    if (r === gl.TIMEOUT_EXPIRED && dt < 240) return canal.port2.postMessage(0);
    gl.deleteSync(garde);
    garde = relire = null;
    TEMPS.push(dt);
    if (TEMPS.length > 7) TEMPS.shift();
  };
  canal.port2.postMessage(0);
}
/* une fois par seconde, on ajuste. Les images déjà rassemblées sont gardées : le changement ne se voit pas */
function regler(n) {
  if (n - dernierReglage < 1000 || TEMPS.length < 4) return;
  dernierReglage = n;
  const g = [...TEMPS].sort((x, y) => x - y)[TEMPS.length >> 1],
    v = choisir(FIN.a, Math.max(0.5, (g - FIN.a) / FIN.mp), brut);
  // la mesure est bonne mais les images traînent quand même : on abaisse le plafond
  if (lent > (FIN.cad === 60 ? 30 : 60) && FIN.mp > FIN.min) {
    FIN.plafond = Math.max(FIN.min, FIN.mp * 0.8);
    v.mp = Math.min(v.mp, FIN.plafond);
  }
  if (v.cad > FIN.cad && v.mp < FIN.beau * 1.25) return; // on ne repasse à 60 qu'avec de la marge
  if (v.cad === FIN.cad && v.mp > FIN.mp * 0.88 && v.mp < FIN.mp * 1.18) return;
  FIN.cad = v.cad;
  FIN.mp = Math.min(v.mp, FIN.mp * 1.2);
  TEMPS.length = 0;
  taille();
}

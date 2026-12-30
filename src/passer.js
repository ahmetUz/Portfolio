/* ================= « PASSER » : la lumière, au bout du tunnel =================
   Les deux longues scènes, la plongée du début et le voyage vers le premier Tetris, ont un bouton pour les passer.
   On ne coupe pas : on file vers la lumière, au bout du tunnel. Elle grandit jusqu'à nous éblouir, la suite se met en place derrière,
   puis elle retombe, et on ralentit devant lui. C'est la vraie lumière du tunnel, la même que partout, poussée à fond : ECLAT.s s'ajoute à LUM.soi, voir dessine().
   Le voile blanc par-dessus ne sert qu'à l'instant où tout change */
const ECLAT = { t: 0, la: false, fait: false, milieu: null, s: 0, e: $('eclat') },
  LUEUR = { monte: 0.6, tient: 0.08, descend: 1.25, force: 22 }; // en secondes, et combien de fois la lumière habituelle
/* milieu : ce qui se met en place pendant qu'on est ébloui */
function eblouir(milieu) {
  if (ECLAT.la) return;
  if (calme) return milieu();
  Object.assign(ECLAT, { t: 0, la: true, fait: false, milieu });
  ECLAT.e.classList.add('in');
  body.classList.add('ebloui');
  bruit(140, 1900, 0.2, LUEUR.monte + 0.15, 0.7, 'bandpass');
  [0, 2, 4, 5, 7].forEach((n, i) => sNote(n, 0.05, 0.05 + i * 0.09, 2.2));
}
/* à chaque image : son temps est à part, parce que ce qu'on passe s'arrête en chemin */
function vivreEclat(dt) {
  if (!ECLAT.la) return;
  ECLAT.t += dt;
  const { monte, tient, descend, force } = LUEUR;
  let voile;
  if (!ECLAT.fait) {
    const u = clamp(ECLAT.t / monte);
    // on file : la scène qu'on passe s'accélère, ou la vue s'élance si rien n'avançait
    if (scene === 'plongee' || PS.etape === 'voyage') avance(dt * 4 * u);
    else {
      CT.z -= 30 * u * u * dt;
      C.z -= 30 * u * u * dt;
      CT.F -= 1.1 * u * dt;
    }
    ECLAT.s = force * u * u * u;
    voile = ss(0.66, 1, u);
    if (ECLAT.t >= monte + 0.03) {
      Object.assign(ECLAT, { fait: true, t: 0 });
      sPlouf(0.22);
      try {
        ECLAT.milieu();
      } catch (e) {
        console.error(e); // quoi qu'il arrive, la lumière retombe
      }
      bruit(1500, 210, 0.14, 1.1, 0.6, 'bandpass');
    }
  } else {
    const u = clamp((ECLAT.t - tient) / descend);
    ECLAT.s = force * Math.pow(1 - u, 4);
    voile = 1 - ss(0, 0.3, u);
    if (u >= 1) {
      Object.assign(ECLAT, { la: false, s: 0 });
      ECLAT.e.classList.remove('in');
      body.classList.remove('ebloui');
    }
  }
  ECLAT.e.style.opacity = voile.toFixed(3);
}
/* on arrive de loin, sur notre élan, et on freine. recul : de combien de mètres */
function freiner(recul, d) {
  const { z, F } = CT;
  anim(d, (u) => {
    const e = Math.pow(1 - u, 3);
    C.z = CT.z = z + recul * e;
    C.F = CT.F = F - 0.75 * e;
    CV.z = CV.F = 0;
  });
}
/* la plongée : on se retrouve devant lui, la lampe allumée. Il finit de sortir de l'eau, à contre-jour */
function devantLui() {
  TL = [];
  fil = 0;
  RM.fl = 0;
  NAISSANCE = Date.now();
  enPlace();
  if (apresPlongee) return surgir(); // on avait déjà demandé quelque chose, depuis la chambre
  Object.assign(E, { oy: -3.6, quan: 0, qc: 0, penche: 0, wc: 1, closC: 0, bras: null, agit: 1 });
  cibleR = null;
  CK = 2.2;
  freiner(9, 1.25);
  anim(1.25, (u) => (E.oy = mix(-3.6, 0, ezb(u))), null, 0.1);
  apres(0.35, () => {
    gouttes(6, [0.4, 0.4, -1.8], 1.3);
    for (let i = 0; i < 4; i++) onde(rr(0.6, 5), rr(-3.6, -1.4), 0.9, 14);
    teinte(3, -2, 1.7, 4);
  });
  apres(0.5, ouvert);
}
/* le voyage : on se retrouve devant l'écran géant, dans l'eau à côté de lui */
function devantLecran() {
  TL = [];
  fil = 0;
  lacherMain();
  body.classList.remove('avant');
  taire();
  Object.assign(PS, { choc: 0, roulis: 0, vit: 0, parle: true });
  Object.assign(ORI, { ou: 0, fond: 0, ag: 0.12 });
  Object.assign(BLOCS, { al: 0, L: [] });
  Object.assign(E, { lent: 1, penche: 0, wc: 1, cc: 1, oc: 0.6 });
  VOY.z0 = PAS * Math.round(VOY.z0 / PAS); // les anneaux du tunnel retombent à leur place
  arriver_();
}
function passer() {
  if (scene === 'passe') {
    if (/^(main|goutte|voyage)$/.test(PS.etape)) eblouir(devantLecran);
  } else if (/^(chambre|plongee|eau)$/.test(scene)) eblouir(devantLui);
}
$('passer').onclick = () => {
  $('passer').blur();
  passer();
};

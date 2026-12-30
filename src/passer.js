/* ================= « PASSER » : l'eau monte, et redescend =================
   Les deux longues scènes, la plongée du début et le voyage vers le premier Tetris, ont un bouton pour les passer.
   On n'accélère pas, et on ne coupe pas : l'eau monte jusqu'à couvrir toute la page, la suite se met en place dessous, et elle redescend dessus.
   Trois nappes : la première laisse voir au travers, la dernière cache tout. Elles sont dessinées une fois ; ensuite elles ne font que glisser */
const VAGUE = { t: 0, la: false, fait: false, milieu: null, e: $('vague'), L: [] },
  MAREE = { monte: 0.46, attend: 0.04, descend: 0.85, ecart: 0.05 }; // en secondes. ecart : entre deux nappes
{
  const crete = (a, b, c) => {
    let d = '';
    for (let x = 0; x <= 1200; x += 15) d += `${d ? 'L' : 'M'}${x} ${(46 + 25 * Math.sin((x / 1200) * a * PI + c) + 11 * Math.sin((x / 1200) * b * PI + 2 * c)).toFixed(1)}`;
    return d;
  };
  VAGUE.e.innerHTML =
    '<svg width="0" height="0"><defs><linearGradient id="fondV" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b2229"/><stop offset=".3" stop-color="#0c1014"/><stop offset="1" stop-color="#050607"/></linearGradient></defs></svg>' +
    [
      [3.1, 7.3, 0.4, '#7f93a43d', '#ffffff66'],
      [2.6, 6.1, 2.2, '#222b34b8', '#ffffff73'],
      [2.2, 5.3, 4.1, 'url(#fondV)', '#ffffffa6'],
    ]
      .map(([a, b, c, fond, bord]) => {
        const d = crete(a, b, c);
        return `<svg class="v" viewBox="0 0 1200 1000" preserveAspectRatio="none"><path d="${d}L1200 1000L0 1000Z" fill="${fond}"/><path d="${d}" fill="none" stroke="${bord}" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>`;
      })
      .join('');
  VAGUE.L = [...VAGUE.e.querySelectorAll('.v')];
}
/* milieu : ce qui se met en place pendant que l'eau couvre tout */
function vague(milieu) {
  if (VAGUE.la) return;
  if (calme) return milieu();
  Object.assign(VAGUE, { t: 0, la: true, fait: false, milieu });
  placerVague();
  VAGUE.e.classList.add('in');
  bruit(170, 1100, 0.2, 0.55, 0.7, 'bandpass');
  sGoutte(210, 0.2);
}
function placerVague() {
  const { t, L: L_ } = VAGUE,
    { monte, attend, descend, ecart } = MAREE,
    haut = monte + ecart * 2 + attend; // tout est couvert : elles redescendent, la plus sombre d'abord
  const houle = (u) => 0.5 - 0.5 * Math.cos(PI * clamp(u));
  L_.forEach((e, i) => {
    const h = houle((t - i * ecart) / monte) * (1 - houle((t - haut - (2 - i) * ecart) / descend)),
      x = 4 * Math.sin(t * 2.6 + i * 1.9);
    e.style.transform = `translate3d(${x.toFixed(2)}%,${(103 - 112 * h).toFixed(2)}%,0) rotate(${(1.1 * Math.sin(t * 3.1 + i)).toFixed(2)}deg)`;
  });
  return haut;
}
/* à chaque image : son temps est à part, parce que ce qu'on passe s'arrête en chemin */
function vivreVague(dt) {
  if (!VAGUE.la) return;
  VAGUE.t += dt;
  const haut = placerVague();
  if (!VAGUE.fait && VAGUE.t > haut - MAREE.attend) {
    VAGUE.fait = true;
    sPlouf(0.4);
    try {
      VAGUE.milieu();
    } catch (e) {
      console.error(e); // quoi qu'il arrive, l'eau redescend
    }
    bruit(1000, 190, 0.16, 1, 0.6, 'bandpass', 0.1);
  }
  if (VAGUE.t > haut + MAREE.descend + MAREE.ecart * 2) {
    VAGUE.la = false;
    VAGUE.e.classList.remove('in');
  }
}
/* la plongée : on se retrouve devant lui, la lampe allumée. Il finit de sortir de l'eau pendant qu'elle redescend */
function devantLui() {
  TL = [];
  fil = 0;
  RM.fl = 0;
  NAISSANCE = Date.now();
  enPlace();
  if (apresPlongee) return surgir(); // on avait déjà demandé quelque chose, depuis la chambre
  Object.assign(E, { oy: -3.6, quan: 0, qc: 0, penche: 0, wc: 1, closC: 0, bras: null, agit: 1 });
  cibleR = null;
  // la vue s'approche encore un peu
  C.z += 1.7;
  C.y += 0.35;
  CK = 2.2;
  anim(1.15, (u) => (E.oy = mix(-3.6, 0, ezb(u))), null, 0.1);
  apres(0.35, () => {
    gouttes(6, [0.4, 0.4, -1.8], 1.3);
    for (let i = 0; i < 4; i++) onde(rr(0.6, 5), rr(-3.6, -1.4), 0.9, 14);
    teinte(3, -2, 1.7, 4);
  });
  apres(0.4, ouvert);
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
    if (/^(main|goutte|voyage)$/.test(PS.etape)) vague(devantLecran);
  } else if (/^(chambre|plongee|eau)$/.test(scene)) vague(devantLui);
}
$('passer').onclick = () => {
  $('passer').blur();
  passer();
};

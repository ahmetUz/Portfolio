/* ================= LES PROJETS EN FENÊTRES =================
   Un projet se montre d'abord comme une fenêtre : son site, en petit. On la touche : elle s'envole, rétrécit jusqu'à n'être
   plus qu'une goutte, il l'avale, et elle ressort en haut de sa carte.
   Une seule fenêtre à la fois : les autres projets attendent plus loin dans le tunnel (voir traversee.js) */

/* ---- ce qu'on voit dans la fenêtre : la capture du site, ou son nom s'il n'y en a pas ---- */
const VUES = {};
for (const k in CAPTURES) {
  const [type, b] = CAPTURES[k];
  VUES[k] = URL.createObjectURL(new Blob([Uint8Array.from(atob(b), (c) => c.charCodeAt(0))], { type }));
}
const teinteCss = (c) => `rgb(${c.map((v) => Math.round(255 * Math.pow(v, 1 / 2.2))).join(' ')})`;
/* sans capture : son nom, sous son encre étalée comme sur du papier marbré */
function affiche(p) {
  const w = 320,
    h = 200,
    g = p.t.length,
    t = Math.min(74, 292 / (g * 0.96));
  let s = `<rect width="${w}" height="${h}" fill="${teinteCss(p.enc)}"/>`;
  for (let k = 0; k < 5; k++) {
    const y0 = 8 + k * 21,
      e = h * (0.035 + 0.05 * Math.abs(Math.sin(k * 2.3 + g))),
      ligne = (d, sens) =>
        [...Array(25)]
          .map((_, i) => {
            const u = sens > 0 ? i / 24 : 1 - i / 24;
            return `${(u * w).toFixed(1)} ${(y0 + d * (0.45 + 0.55 * Math.sin(u * 5.1 + k + g)) + h * 0.1 * Math.sin(u * 4.2 + g * 1.7 + k * 0.42) + h * 0.04 * Math.sin(u * 11 + k * 1.9 + g)).toFixed(1)}`;
          })
          .join('L');
    s += `<path d="M${ligne(-e, 1)}L${ligne(e, -1)}Z" fill="${teinteCss(p.enb)}"/>`;
  }
  return `${s}<text x="13" y="182" fill="#fff" font-family="Syne" font-weight="800" font-size="${t.toFixed(1)}" letter-spacing="-1.5">${ech(p.t)}</text>`;
}
const vueDe = (p) =>
  `<span class="vue">${
    VUES[p.img]
      ? `<img src="${VUES[p.img]}" alt="" draggable="false">`
      : `<svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${affiche(p)}</svg>`
  }${p.film ? `<video data-film="${p.film}" muted loop playsinline disablepictureinpicture preload="none" tabindex="-1" aria-hidden="true"></video>` : ''}</span>`;
/* le film de la page : arrêté dès qu'on ne la regarde plus.
   S'il ne peut pas tourner (économie d'énergie, réseau), la capture reste dessous */
function filmer(e, oui) {
  const v = e?.querySelector('video');
  if (!v || calme || navigator.connection?.saveData) return;
  if (!oui) return v.src && v.pause();
  amorcer(e);
  if (v.paused) v.play().catch(() => {});
}
/* il se charge dès qu'on part vers lui : à l'arrivée, il est prêt */
function amorcer(e) {
  const v = e?.querySelector('video');
  if (!v || v.src || calme || navigator.connection?.saveData) return;
  v.muted = true;
  v.preload = 'auto';
  v.onplaying = () => v.classList.add('tourne');
  v.src = v.dataset.film;
}

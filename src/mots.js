/* ================= LES MOTS QU'IL DEVIENT ================= */
/* la police des lettres géantes : épaisse et ronde, pour bien se gonfler */
const GEANTES = '400 #px "Titan One","Arial Black",sans-serif';
/* un mot est dessiné, puis transformé en carte de distances : c'est elle que la lumière traverse */
const MOT = { t: '', w: 1, h: 1, tex: null, top: [], bas: 0 };
function distances(f, w, h) {
  const n = Math.max(w, h),
    F = new Float64Array(n),
    D = new Float64Array(n),
    v = new Int32Array(n),
    z = new Float64Array(n + 1),
    un = (o, pas, l) => {
      for (let q = 0; q < l; q++) F[q] = f[o + q * pas];
      let k = 0;
      v[0] = 0;
      z[0] = -1e20;
      z[1] = 1e20;
      for (let q = 1; q < l; q++) {
        let s;
        do {
          const r = v[k];
          s = (F[q] - F[r] + q * q - r * r) / (q - r) / 2;
        } while (s <= z[k] && --k > -1);
        k++;
        v[k] = q;
        z[k] = s;
        z[k + 1] = 1e20;
      }
      k = 0;
      for (let q = 0; q < l; q++) {
        while (z[k + 1] < q) k++;
        const r = v[k];
        D[q] = F[r] + (q - r) * (q - r);
      }
      for (let q = 0; q < l; q++) f[o + q * pas] = D[q];
    };
  for (let x = 0; x < w; x++) un(x, w, h);
  for (let y = 0; y < h; y++) un(y * w, 1, w);
}
/* un dessin peut remplacer un mot */
const DESSINS = {
  '♥': {
    w: 150,
    h: 128,
    f(x) {
      x.moveTo(75, 128);
      x.bezierCurveTo(22, 90, 0, 64, 0, 39);
      x.bezierCurveTo(0, 15, 17, 0, 38, 0);
      x.bezierCurveTo(55, 0, 68, 9, 75, 25);
      x.bezierCurveTo(82, 9, 95, 0, 112, 0);
      x.bezierCurveTo(133, 0, 150, 15, 150, 39);
      x.bezierCurveTo(150, 64, 128, 90, 75, 128);
    },
  },
};
/* sur un écran étroit, « Pour vous » tient mieux sur deux lignes */
const lignes = (t) => {
  if (!portrait() || t.length < 7 || /\d/.test(t) || !t.includes(' ')) return [t];
  const M = t.split(' ');
  let b = 1,
    e = 1e9;
  for (let i = 1; i < M.length; i++) {
    const d = Math.abs(M.slice(0, i).join(' ').length - M.slice(i).join(' ').length);
    if (d < e) {
      e = d;
      b = i;
    }
  }
  return [M.slice(0, b).join(' '), M.slice(b).join(' ')];
};
/* le calcul est long : on le fait pendant que la goutte vole (voir devenir), et on garde les derniers */
const CARTES = new Map();
function carte(t) {
  const cle = t + portrait();
  if (CARTES.has(cle)) return CARTES.get(cle);
  const T = 112,
    B = 30,
    ds = DESSINS[t],
    Q = ds ? [t] : lignes(t),
    k = document.createElement('canvas'),
    x = k.getContext('2d', { willReadFrequently: true }),
    police = GEANTES.replace('#', T);
  x.font = police;
  const M = Q.map((q) => x.measureText(q)),
    G = M.map((m) => Math.ceil(m.actualBoundingBoxLeft)),
    LA_ = M.map((m, i) => G[i] + Math.ceil(m.actualBoundingBoxRight)),
    pas_ = Math.round(T * 0.84),
    n = Q.length - 1,
    A = ds ? ds.h : Math.ceil(M[0].actualBoundingBoxAscent) + n * pas_,
    b = ds ? 0 : Math.ceil(Math.max(0, M[n].actualBoundingBoxDescent)),
    w = (ds ? ds.w : Math.max(...LA_)) + 2 * B,
    h = A + b + 2 * B;
  // la carte est moitié moins fine que le dessin : une distance varie doucement, l'oeil n'y perd rien, et c'est quatre fois moins long
  const w2 = Math.ceil(w / 2),
    h2 = Math.ceil(h / 2);
  k.width = w2;
  k.height = h2;
  x.scale(w2 / w, h2 / h);
  x.font = police;
  x.fillStyle = '#fff';
  if (ds) {
    x.translate(B, B);
    x.beginPath();
    ds.f(x);
    x.fill();
  } else Q.forEach((q, i) => x.fillText(q, G[i] + (w - LA_[i]) / 2, B + A - (n - i) * pas_));
  const I = x.getImageData(0, 0, w2, h2).data,
    N = w2 * h2,
    ex = new Float64Array(N),
    en = new Float64Array(N);
  for (let i = 0; i < N; i++) {
    const a = I[i * 4 + 3] / 255;
    ex[i] = a === 1 ? 0 : a === 0 ? 1e20 : Math.max(0, 0.5 - a) ** 2;
    en[i] = a === 1 ? 1e20 : a === 0 ? 0 : Math.max(0, a - 0.5) ** 2;
  }
  distances(ex, w2, h2);
  distances(en, w2, h2);
  const D = new Float32Array(N);
  for (let y = 0; y < h2; y++)
    for (let c = 0; c < w2; c++) {
      const i = y * w2 + c;
      D[(h2 - 1 - y) * w2 + c] = 2 * (Math.sqrt(ex[i]) - Math.sqrt(en[i]));
    }
  // le haut de chaque colonne, pour savoir où poser la tête
  const top = [];
  for (let c = 0; c < w2; c++) {
    let y = 0;
    while (y < h2 && I[(y * w2 + c) * 4 + 3] < 128) y++;
    const v = y < h2 ? h - B - b - 2 * y : 0;
    top.push(v, v);
  }
  top.length = w;
  const c = { t, w, h, w2, h2, D, top, A, b, B, n: n + 1 };
  if (CARTES.size > 7) CARTES.delete(CARTES.keys().next().value);
  CARTES.set(cle, c);
  return c;
}
function graver(t) {
  const { D, w2, h2, ...m } = carte(t);
  if (MOT.tex) gl.deleteTexture(MOT.tex);
  const X = (MOT.tex = gl.createTexture());
  gl.bindTexture(gl.TEXTURE_2D, X);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, w2, h2, 0, gl.RED, gl.FLOAT, D);
  for (const [a, c] of [
    [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
    [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
  ])
    gl.texParameteri(gl.TEXTURE_2D, a, c);
  return Object.assign(MOT, m);
}
const largeurMot = (t) => {
  const x = largeurMot.x || (largeurMot.x = document.createElement('canvas').getContext('2d'));
  x.font = GEANTES.replace('#', 100);
  return x.measureText(t).width / 100;
};

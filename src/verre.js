/* ================= VERRE LIQUIDE =================
   La barre de question est une vraie lentille : elle relit de travers l'image déjà dessinée. */
const FVER =
  COM +
  `
in vec2 uv;
out vec4 o;
uniform vec4 zone, V[6], N[4], gi, pen;
uniform vec2 ecr_;
uniform sampler2D TF;
uniform vec3 enc, enb, sol;
uniform float fus, encre, time, foc, rid[6], dx, ray, plaque, clair;
float gel(vec2 p, vec4 v, float a) {
  float r = min(min(v.z, v.w), ray);
  vec2 q = abs(p-v.xy)-v.zw+r;
  float d = length(max(q, 0.))+min(max(q.x, q.y), 0.)-r;
  if(a>.02)d += a*(sin(p.x*.050+time*7.)+.6*sin(p.x*.105-time*9.+2.));
  return d;
}
float sm(float a, float b, float k) {
  float h = max(k-abs(a-b), 0.)/k;
  return min(a, b)-h*h*k*.25;
}
float champ(vec2 p) {
  float d = gel(p, V[0], rid[0]);
  for(int i = 1;i<6;i++)if(V[i].z>1.)d = sm(d, gel(p, V[i], rid[i]), fus);
  for(int i = 0;i<4;i++)if(N[i].z>.6)d = sm(d, length(p-N[i].xy)-N[i].z, fus*1.5);
  return d;
}
// pen : la vue penche quand sa main la tourne. Le verre, lui, reste droit : on relit l'image à l'endroit où elle a glissé
vec3 fond(vec2 p) {
  vec2 q = p-pen.zw, u = (vec2(dot(pen.xy, q), pen.x*q.y-pen.y*q.x)/dot(pen.xy, pen.xy)+pen.zw)/ecr_;
  u.y = 1.-u.y;
  return textureLod(TF, clamp(u, .001, .999), 0.).rgb;
}
// n : le décalage entre deux couleurs. Trois lectures par couleur, à 120 degrés, tournées d'une couleur à l'autre
vec3 flou(vec2 p, vec2 n, float r) {
  vec3 s = vec3(0.);
  for(int i = 0;i<3;i++) {
    float a = float(i)*2.0944;
    vec2 u = vec2(cos(a), sin(a))*r, w = mat2(.766, .643, -.643, .766)*u;
    s += vec3(fond(p+n+u).r, fond(p-u).g, fond(p-n+w).b);
  }
  return s/3.;
}
void main() {
  vec2 p = mat2(pen.x, pen.y, -pen.y, pen.x)*(zone.xy+vec2(uv.x, 1.-uv.y)*zone.zw-pen.zw)+pen.zw;
  float d = champ(p), om = .38*exp(-max(d, 0.)/10.)*smoothstep(-1., 1., d);
  if(d>1.) {
    o = vec4(0., 0., 0., om*smoothstep(38., 20., d));
    return;
  }
  // juste au milieu, la pente est nulle : pas de direction, donc, et surtout pas de division par zéro
  vec2 e = vec2(1., 0.), pt = vec2(champ(p+e.xy), champ(p+e.yx))-d, n = pt/max(length(pt), 1e-4);
  // la gélule la plus proche donne le centre de la lentille
  vec4 g = V[0];
  float dm = gel(p, V[0], 0.), barre = 1.;
  for(int i = 1;i<6;i++)if(V[i].z>1.) {
    float k = gel(p, V[i], 0.);
    if(k<dm) {
      dm = k;
      g = V[i];
      barre = 0.;
    }
  }
  // un bord bombé : la pente s'envole vers le contour, l'image derrière s'y retourne ; au centre, elle est grossie
  float ep = min(g.w*.72, 24.), x = clamp(-d/ep, 0., 1.), b = 1.-x, pe = min(b/sqrt(max(1.-b*b, .02)), 5.), of = pe*ep*.50+b*b*10.;
  vec2 zo = g.xy+(p-g.xy)*mix(vec2(1.), plaque>.5?vec2(.965):vec2(.965, .66), smoothstep(0., 1., x));
  vec3 c = flou(zo-n*of, n*of*.145, mix(.35, 1.9, x));
  // fumé juste ce qu'il faut pour que le texte se lise partout
  float co = smoothstep(.0, .55, x), lu = dot(c, vec3(.3, .6, .1));
  c = mix(c*(1.02-.18*lu), c*mix(.62, .40, smoothstep(.1, .9, lu))+.018, co);
  // l'encre de la question monte dans le verre
  if(encre>.002&&barre>.5&&plaque<.5) {
    float D = length((p-gi.xy)*vec2(.62, 1.));
    vec2 w = p*.017+vec2(-time*.10, time*.05);
    float f = fb(w+1.7*vec2(fb(w*1.3+time*.05), fb(w*1.3+7.))), va = smoothstep(.0, 1., encre*1.35-D/(60.+520.*encre)+(f-.5)*.85)*barre;
    vec3 ic = ton(mix(enc, enb, smoothstep(.42, .70, f)*.62)*1.25);
    c = mix(c, ic, va*.80*smoothstep(.0, .35, x));
  }
  // le calendrier : une plaque pleine de l'encre du géant, assez sombre pour qu'on y lise en blanc.
  // clair : la goutte posée sur le jour choisi, presque blanche. Au bord, tout se tord comme dans la barre.
  // encre : une boule de peinture vient de s'écraser en gi, et ses deux couleurs, échangées, recouvrent tout
  if(plaque>.5) {
    vec2 w = (zo-n*of*1.5)*.0085+vec2(-time*.020, time*.013);
    float f = fb(w+1.8*vec2(fb(w*1.2+time*.014), fb(w*1.2+7.))), h = clamp((p.y-V[0].y)/V[0].w*.5+.5, 0., 1.), m = smoothstep(.30, .76, f)*.80, va = 0.;
    if(encre>.002)va = 1.-smoothstep(-.05, .05, length(p-gi.xy)/620.+(fb(p*.022+5.)-.5)*.34-encre*1.25+.22);
    vec3 ic = ton(mix(mix(enc, enb, m), mix(enb, enc, m), va)*1.15);
    float l = dot(ic, vec3(.3, .6, .1)), k = min(l, .38);
    // on baisse la lumière sans salir la couleur, un peu plus vive en haut, où le jour arrive
    vec3 so = max(mix(vec3(k), ic*k/max(l, .01), 1.22), 0.)*mix(1.10, .86, h)+va*(1.-va)*.9; // le bord de la peinture fraîche brille
    c = mix(c, clair>.5?mix(ic, vec3(.985), .30+.66*smoothstep(.0, .7, x)):so, smoothstep(.0, .30, x));
  }
  // la goutte qui envoie
  float q = length(p-gi.xy)-gi.z;
  if(gi.z>1.) {
    vec2 m = (p-gi.xy)/gi.z;
    float nz = sqrt(max(1.-dot(m, m), 0.));
    vec3 k = ton(mix(enc, enb, .25)*(.55+.9*clamp(dot(vec3(m.x, -m.y, nz), normalize(vec3(-.5, .7, .6))), 0., 1.)))+.55*smoothstep(.30, .12, length((m-vec2(-.34, -.42))*vec2(1., 1.4)))+.16*pow(1.-nz, 2.);
    c = mix(c, k, smoothstep(.8, -.8, q)*gi.w);
  }
  // la lumière glisse sur le bord : vive en haut à gauche et en bas à droite, presque rien ailleurs
  float u = clamp((p.x-g.x)/(2.*g.z)+.5, 0., 1.), li = dot(n, normalize(vec2(-.50, -.86))), dir = li>0.?mix(1., .10, smoothstep(.0, .85, u)):mix(.06, .85, smoothstep(.25, 1., u)), tr = smoothstep(-2.3, -1.0, d)*smoothstep(.5, -.4, d);
  c += tr*(.10+1.05*pow(abs(li), 1.6)*dir+.45*foc*barre);
  c += pow(b, 3.)*(li>0.?.26*dir:.20*dir)*abs(li);
  c += smoothstep(2.2, 0., abs(d+ep*.36))*.16*smoothstep(.45, 1., li)*smoothstep(.62, .05, u);
  c += foc*barre*.05*b;
  c += (h1(gl_FragCoord.xy)-.5)*.010;
  float a = smoothstep(.6, -.6, d);
  o = vec4(c*a, a+(1.-a)*om);
}
`;
const VQUA = `#version 300 es
in vec2 q;
out vec2 uv;
uniform vec4 cad;
void main() {
  uv = q*.5+.5;
  gl_Position = vec4(mix(cad.xy, cad.zw, uv), 0., 1.);
}
`;

/* la barre et ses suggestions : des ressorts, en pixels d'écran */
const VB = {
  mode: 'absente',
  ink: 0,
  inkc: 0,
  foc: 0,
  focC: 0,
  fus: 15,
  g: [...Array(6)].map(() => ({
    x: nb(0),
    y: nb(-80),
    w: nb(20),
    h: nb(20),
    r: 0,
    vis: false,
    sur: 0,
    e: null,
  })),
  n: [...Array(4)].map(() => ({ x: 0, y: 0, vx: 0, vy: 0, r: 0 })),
  q: { x: 0, y: 0, r: 0, a: 0 },
  haut: 0,
};
const PAL = [
  { enc: [0.86, 0.17, 0.01], enb: [0.05, 0.025, 0.26], css: '#b93705' },
  { enc: [0.012, 0.03, 0.42], enb: [0.3, 0.42, 0.95], css: '#1c2fb8' },
  { enc: [0.55, 0.008, 0.16], enb: [0.95, 0.42, 0.5], css: '#b3104a' },
  { enc: [0.14, 0.015, 0.4], enb: [0.95, 0.5, 0.04], css: '#5a1aa8' },
  { enc: [0.1, 0.008, 0.3], enb: [0.95, 0.2, 0.1], css: '#3b1596' },
  { enc: [0.72, 0.01, 0.36], enb: [0.97, 0.4, 0.05], css: '#b10a78' },
  { enc: [0.03, 0.06, 0.62], enb: [0.95, 0.36, 0.44], css: '#1a35c9' },
  { enc: [0.78, 0.03, 0.02], enb: [0.03, 0.02, 0.05], css: '#b3160d' },
  { enc: [0.24, 0.01, 0.2], enb: [0.97, 0.44, 0.22], css: '#6d0f5e' },
  { enc: [0.9, 0.3, 0.02], enb: [0.8, 0.03, 0.24], css: '#b44300' },
  { enc: [0.3, 0.02, 0.62], enb: [0.9, 0.3, 0.62], css: '#6a19c4' },
  { enc: [0.02, 0.02, 0.2], enb: [0.9, 0.1, 0.05], css: '#15156e' },
];
let palD = -1,
  ENC = null;
const encreAuHasard = () => {
  let i;
  do i = (Math.random() * PAL.length) | 0;
  while (i === palD);
  palD = i;
  return PAL[i];
};
ENC = encreAuHasard();
/* où chaque gélule veut être */
function viserVerre() {
  const p = portrait(),
    B = VB.g[0],
    m = VB.mode;
  let w,
    h,
    x = W_ / 2,
    y,
    vv = window.visualViewport,
    bas = vv ? vv.height + vv.offsetTop : H_;
  if (m === 'centre') {
    w = Math.min(clamp(W_ * 0.44, 620, 820), W_ - (p ? 28 : 48));
    h = p ? 60 : H_ < 480 ? 50 : W_ > 1500 ? 76 : 66;
    const ch = pj([HD[0].v, HD[1].v - ATT.p[1] - E.hk * 0.98, HD[2].v - ATT.p[2]]); // la barre ne bouge pas quand il se penche
    y =
      E.f === 'corps' && E.oy > -0.5
        ? Math.max(H_ * (p ? 0.535 : 0.5), ((1 - ch[1]) / 2) * H_ + (p ? 12 : 16) + h / 2)
        : H_ * (p ? 0.56 : 0.52);
    if (VB.mini && !p) y = Math.min(H_ * 0.69, Math.max(y, VB.mini + h / 2));
    VB.haut = mix(VB.haut || y, y, 0.06);
    y = VB.haut;
  } else if (m === 'bas') {
    w = Math.min(p ? W_ - 20 : clamp(W_ * 0.34, 480, 620), W_ - 24);
    h = W_ > 1500 ? 60 : H_ < 480 ? 46 : 54;
    y = H_ - (p ? 8 : 20) - h / 2;
    if (sousReponse()) y = H_ - (p ? 8 : 14) - 44 - 11 - h / 2;
    // devant une carte, la barre ne monte pas dessus : c'est toute la page qui se lève. Voir leverPage()
    if (bas < H_ - 120 && L.genre !== 'fiche') y = bas - h / 2 - 8;
  } else {
    w = 34;
    h = 34;
    y = m === 'absente' ? -60 : H_ + 60;
  }
  Object.assign(B, { cx: x, cy: y, cw: w, ch: h, vis: m !== 'absente' || B.y.v > -50 });
  // les suggestions, sous la barre, en lignes centrées. Sous une réponse, une seule ligne : celles qui y tiennent
  const S = VB.g.slice(1).filter((s) => s.e),
    L_ = [],
    mx = Math.min(W_ - (p ? 24 : 40), 760),
    clav = bas < H_ - 120,
    une = m === 'bas',
    vues = VB.sug && !clav && (m === 'centre' || (une && sousReponse() && !L.occ));
  let l = null;
  for (const s of S) {
    if (!s.q || s.boule) continue;
    if (une && l && (l.w + s.L + 12 > mx || l.s.length > 2)) continue;
    if (!l || l.w + s.L + 12 > mx) {
      l = { w: -12, s: [] };
      L_.push(l);
    }
    l.s.push(s);
    l.w += s.L + 12;
  }
  for (const s of S) if (!s.boule) Object.assign(s, { cx: x + (s.x.v - x) * 0.25, cy: y, cw: 24, ch: 20, vis: false });
  let Y = y + h / 2 + (une ? 11 : p ? 13 : 16);
  if (vues)
    for (const l of p ? L_.slice(0, 2) : L_) {
      if (p && Y + 44 > H_) break; // sur un téléphone : deux lignes au plus, dans l'écran
      let X = x - l.w / 2;
      for (const s of l.s) {
        Object.assign(s, { cx: X + s.L / 2, cy: Y + s.H / 2, cw: s.L + s.sur * 8, ch: s.H + s.sur * 5, vis: true });
        X += s.L + 12;
      }
      Y += 44 + (p ? 9 : 11);
    }
}
/* sous une réponse, la barre monte un peu : il y a la place pour les suggestions.
   Une carte ouverte par le menu garde toute sa hauteur ; ouverte par un message (dem), elle leur laisse une ligne */
const sousReponse = () => (L.genre === 'mot' || (L.genre === 'fiche' && !!L.R?.dem)) && H_ >= 480;
function mesurerVerre() {
  VB.g.slice(1).forEach((s) => {
    if (!s.e) return;
    s.e.style.width = '';
    s.L = Math.ceil(s.e.offsetWidth);
    s.H = s.e.offsetHeight;
  });
}
/* le clavier d'un téléphone recouvre le bas de l'écran. Devant lui, ou devant une carte, toute la page se lève, comme dans une messagerie :
   juste assez pour voir ce qu'on écrit et, dans une carte, le bouton qui l'envoie. Un iPhone la lève parfois lui-même : on ne fait que compléter */
const LEVE = { v: nb(0), y: 0 };
function leverPage(dt) {
  const vv = window.visualViewport,
    a = document.activeElement,
    haut = (e) => {
      let y = L.r?.top || 0;
      for (let n = e; n && n !== comp; n = n.offsetParent) y += n.offsetTop - (n.offsetParent?.scrollTop || 0);
      return y;
    };
  let m = 0;
  if (vv && vv.scale < 1.1 && (L.genre === 'fiche' || VB.mode === 'centre') && /^(INPUT|TEXTAREA)$/.test(a?.tagName)) {
    const bas = vv.height + vv.offsetTop,
      B = VB.g[0];
    if (a === champQ) m = B.cy + B.ch / 2 + 8 - bas;
    else if (comp.contains(a) && bas < H_ - 60) {
      const b = a.form?.querySelector('[type=submit]') || a,
        y = haut(a) - vv.offsetTop;
      m = Math.min(haut(b) + b.offsetHeight + 12 - bas, Math.max(y - 34, y + a.offsetHeight + 12 - bas));
    }
  }
  m = clamp(m, 0, H_ * 0.62);
  if (calme) LEVE.v = nb(m);
  else res(LEVE.v, m, 190, 27, dt);
  const y = Math.round(LEVE.v.v);
  if (y === LEVE.y) return;
  // chaque élément se lève, pas la page entière : un iPhone croirait qu'elle déborde, et zoomerait
  body.style.setProperty('--leve', -(LEVE.y = y) + 'px');
  body.classList.toggle('leve', y > 0);
}
function vieDuVerre(dt) {
  viserVerre();
  leverPage(dt);
  const B = VB.g[0],
    f = (k) => 1 - Math.exp(-k * dt);
  for (const s of VB.g) {
    if (s !== B && !s.e) continue;
    const a = s === B ? 1 : 0.92;
    res(s.x, s.cx, 110 * a, 17, dt);
    res(s.y, s.cy, (s === B ? 92 : 120) * a, s === B ? 15.5 : 15, dt);
    res(s.w, s.cw, s === B ? 86 : 130, s === B ? 11.5 : 15, dt);
    res(s.h, s.ch, s === B ? 150 : 150, s === B ? 12 : 15, dt);
    s.r *= Math.exp(-dt * 2.6);
  }
  for (const s of VB.g) s.sur += ((s.surC || 0) - s.sur) * f(12);
  VB.foc += (VB.focC - VB.foc) * f(8);
  VB.ink += (VB.inkc - VB.ink) * f(3.2);
  for (const g of VB.n)
    if (g.r > 0.3) {
      g.vy += 900 * dt;
      g.x += g.vx * dt;
      g.y += g.vy * dt;
      g.r -= dt * 5;
      if (g.y > H_ + 20) g.r = 0;
    }
  const q = VB.q;
  q.x = B.x.v + B.w.v / 2 - B.h.v / 2 - 2.6 * Math.min(26, Math.abs(B.y.w) * 0.018);
  q.y = B.y.v;
  q.r += ((VB.mode === 'absente' ? 0 : VB.plein ? 20 : 15.5) * (VB.mode === 'bas' ? 0.9 : 1) - q.r) * f(9);
}
function projeter(x, y, n = 3, f = 1) {
  let k = 0;
  for (const g of VB.n)
    if (g.r < 0.6 && k < n) {
      Object.assign(g, { x: x + rr(-10, 10), y, vx: rr(-150, 150) * f, vy: rr(-320, -150) * f, r: rr(4, 8) });
      k++;
    }
}
function dessinerVerre() {
  const B = VB.g[0];
  if (B.y.v < -55 && VB.mode === 'absente') return;
  let x0 = 1e4,
    y0 = 1e4,
    x1 = -1e4,
    y1 = -1e4;
  const g = (x, y, w, h) => {
      x0 = Math.min(x0, x - w);
      x1 = Math.max(x1, x + w);
      y0 = Math.min(y0, y - h);
      y1 = Math.max(y1, y + h);
    },
    v = Math.min(26, Math.abs(B.y.w) * 0.018),
    VV = [],
    RD = [];
  VB.g.forEach((s, i) => {
    const on = i === 0 || (s.e && (s.vis || Math.abs(s.y.v - B.y.v) > B.h.v * 0.3));
    const w = on ? Math.max(4, s.w.v / 2 - (i ? 0 : v * 1.6)) : 0,
      h = on ? Math.max(4, s.h.v / 2 + (i ? 0 : v)) : 0;
    VV.push(s.x.v, s.y.v, w, h);
    RD.push(s.r);
    if (on) g(s.x.v, s.y.v, w, h);
  });
  const NN = [];
  for (const n of VB.n) {
    NN.push(n.x, n.y, n.r, 0);
    if (n.r > 0.6) g(n.x, n.y, n.r, n.r);
  }
  const q = VB.q;
  verser(VV, RD, NN, [x0, y0, x1, y1], { gi: [q.x, q.y, q.r, 1], fus: VB.fus, encre: VB.ink, foc: VB.foc });
}
/* V : jusqu'à six gélules (milieu, demi-largeur, demi-hauteur) ; la première est celle où monte l'encre. ray : le rayon de leurs coins, au plus. b : ce qu'elles couvrent, en points de page */
function verser(V, rid, N, b, o) {
  const M = 44,
    dx = cw / W_,
    Q = 32,
    [px, py] = [W_ / 2, H_ / 2],
    g = ((PS.g || 0) * PI) / 180,
    [a, c] = [Math.cos(g) * PS.ech, Math.sin(g) * PS.ech],
    // les coins, là où ils se trouvent dans l'image penchée
    P = [0, 1, 2, 3].map((i) => {
      const x = (i & 1 ? b[2] + M : b[0] - M) - px,
        y = (i & 2 ? b[3] + M : b[1] - M) - py,
        k = a * a + c * c;
      return [(a * x + c * y) / k + px, (a * y - c * x) / k + py];
    }),
    xs = P.map((p) => p[0]),
    ys = P.map((p) => p[1]),
    X = Math.max(0, Math.floor((Math.min(...xs) * dx) / Q) * Q),
    Y = Math.max(0, Math.floor((Math.min(...ys) * dx) / Q) * Q),
    w = Math.min(cw, Math.ceil((Math.max(...xs) * dx) / Q) * Q) - X,
    h = Math.min(ch, Math.ceil((Math.max(...ys) * dx) / Q) * Q) - Y;
  if (w < 8 || h < 8) return;
  gl.disable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  uni('ver', {
    zone: [X / dx, Y / dx, w / dx, h / dx],
    cad: [(X / cw) * 2 - 1, 1 - ((Y + h) / ch) * 2, ((X + w) / cw) * 2 - 1, 1 - (Y / ch) * 2],
    pen: [a, c, px, py],
    V,
    N,
    rid,
    TF: T_.h0.t,
    ecr_: [W_, H_],
    enc: ENC.enc,
    enb: ENC.enb,
    time: T % 200,
    ray: 1e3,
    plaque: 0,
    clair: 0,
    ...o,
  });
  carre('ver');
}
/* le champ et les boutons, vrais éléments de page, collés sur le verre */
function collerVerre() {
  const B = VB.g[0],
    f = $('chat'),
    vu = scene === 'atelier' && VB.mode !== 'absente' && B.w.v > B.cw * 0.8;
  if (f.vu !== vu) {
    f.vu = vu;
    f.classList.toggle('in', vu);
    f.inert = !vu;
  }
  if (vu) {
    caler(f, B, B.cw, B.ch);
    const d = Math.round(VB.q.x - (B.x.v + B.cw / 2 - B.ch / 2)),
      b = $('envoyer');
    if (b.d !== d) {
      b.d = d;
      b.style.transform = d ? `translateX(${d}px)` : '';
    }
  }
  for (const s of VB.g.slice(1)) {
    if (!s.e) continue;
    const v = scene === 'atelier' && s.vis && Math.abs(s.y.v - s.cy) < 9 && s.w.v > s.L * 0.86;
    if (s.v !== v) {
      s.v = v;
      s.e.classList.toggle('in', v);
      s.e.tabIndex = v ? 0 : -1;
    }
    if (v) caler(s.e, s, s.L, s.H);
  }
}
function caler(e, s, w, h) {
  const t = `translate(${(s.x.v - w / 2).toFixed(1)}px,${(s.y.v - h / 2).toFixed(1)}px)`,
    k = t + w + h;
  if (e.k === k) return;
  e.k = k;
  e.style.transform = t;
  if (e.id === 'chat') {
    e.style.width = w + 'px';
    e.style.height = h + 'px';
  }
}

/* ================= LE PASSÉ : une goutte bizarre flotte dans le noir. Il nous y emmène =================
   1. il tend la main vers nous, elle grandit jusqu'à tout cacher, et elle tourne la vue
   2. la goutte originelle, celle où il est né. Elle se tord, s'ouvre, et devient un portail
   3. on le suit dedans : la pierre redevient du code, et les années défilent à l'envers
   4. au bout, le tout premier projet d'Ahmet, sur un écran géant. On y joue, il regarde, puis il en parle
   Rien n'est chargé en plus au départ : la goutte se prépare une fois la page ouverte. Les textes sont dans PREMIER, src/contenu.js */
const ORI = { P: [-5, 1.8, -4.2], R: 0.34, ou: 0, tn: 0, ag: 0.12, ec: 0, ecC: 0, al: 0, fond: 0, pc: [0, 0], d: 9, pret: false },
  /* etape : '' (rien), 'main', 'goutte', 'voyage', 'jeu', 'fin' ; n : à quel point tout a viré au vieux papier */
  PS = { etape: '', par: '', g: 0, ech: 1, n: 0, soi: null, vit: 0, loin: 0, J: null, menu: 'debut', sur: '', t: 0, neuf: true, dit: false, joue: false, rec: 0, mus: 0, bat: false },
  jeuE = $('jeu'),
  ecrE = $('ecranT'),
  annees = $('annees'),
  indiceE = $('indice'),
  auPasse = () => scene === 'passe';

/* ---- la goutte originelle ---- */
const FORI =
  COM +
  `
in vec2 uv;
out vec4 o;
uniform vec2 A, sh, pc;
uniform vec3 cam;
uniform float F, mir, time, px, ou, tn, ag, ec, al, fond, dp;
uniform vec4 ori;
uniform sampler2D TK;
uniform int zero;
float sm(float a, float b, float k) {
  float h = max(k-abs(a-b), 0.)/k;
  return min(a, b)-h*h*k*.25;
}
// un anneau. Fermé, c'est une boule ; on y ajoute des bosses, une goutte qui pend, et de quoi la tordre
float orig(vec3 p) {
  float b = 1.-ou, a = (.30*b+ag*.9)*sin(time*1.1+p.y*2.2)+tn; // tn : l'angle de l'anneau, compté image par image. Avec ou*time, il s'emballait en s'ouvrant : d'autant plus qu'on était là depuis longtemps
  p.xy = mat2(cos(a), -sin(a), sin(a), cos(a))*p.xy;
  float an = atan(p.y, p.x), r = mix(.74, .23, ou)*(1.+(.05+.30*ag)*sin(an*3.+time*1.9)+(.07+.12*ou)*sin(an*5.-time*2.6));
  float d = length(vec2(length(p.xy)-1.28*ou, p.z))-r;
  if(b>.02) {
    float t = time*.8;
    d = sm(d, length(p-vec3(.60*sin(t), .46+.10*sin(t*1.7), .30*cos(t)))-.43*b, .34);
    d = sm(d, length(p-vec3(-.68, -.20+.20*sin(t*1.3), .22))-.37*b, .34);
    d = sm(d, length(p-vec3(.30*cos(t*.6), -.80-.10*sin(t*2.1), .06))-.27*b, .46);
    d = sm(d, length(p-vec3(-.30, .82+.08*sin(t*1.6), -.05))-.22*b, .36);
  }
  // des vagues lisses, comme dans une goutte en apesanteur : pas de grain
  return d+(.055+.11*ag)*sin(p.x*3.1+time*1.7)*sin(p.y*2.7-time*1.3)*sin(p.z*3.3+time)+.030*sin(p.y*5.2+p.x*2.+time*2.1);
}
// la peinture : toutes les couleurs qui viendront après, encore mêlées
vec3 peinture(vec3 q) {
  vec3 w = vec3(vn(q*1.2+time*.10), vn(q*1.2+vec3(5., -time*.08, 2.)), vn(q*1.2+vec3(1., 9., time*.09)))-.5;
  q = q*.75+w*1.9;
  float a = vn(q*1.5)*.72+vn(q*3.1+3.)*.28, b = vn(q*1.9+7.);
  // un fond de nuit, de grandes coulées, et des filets clairs entre les deux
  vec3 c = mix(vec3(.028, .006, .110), vec3(.92, .17, .035), smoothstep(.48, .60, a));
  c = mix(c, vec3(.82, .025, .25), smoothstep(.52, .68, b)*.9);
  c = mix(c, vec3(.96, .55, .12), smoothstep(.60, .74, a)*smoothstep(.6, .4, b));
  return mix(c, vec3(.93, .88, .82), smoothstep(.028, .0, abs(a-.535))*.75);
}
// dedans : une spirale de code et de peinture. Elle se ressemble à toutes les tailles, on peut y tomber sans fin
vec3 spirale(vec2 w) {
  float l = length(w)+1e-4, an = atan(w.y, w.x), z = -log(l), v = z*.42+time*.62, k = an+z*.85;
  vec3 tx = textureLod(TK, vec2(an/6.28318*3.+z*.40, v*.62), 1.6).rgb;
  float n = vn(vec3(cos(k)*1.9, sin(k)*1.9, v*2.3)), m = vn(vec3(cos(k+2.)*3.4, sin(k+2.)*3.4, v*3.6+4.));
  vec3 c = vec3(.012, .006, .030);
  c += vec3(.95, .26, .07)*smoothstep(.55, .86, n)*.75+vec3(.32, .06, .75)*smoothstep(.52, .84, m)*.55+vec3(.90, .06, .26)*smoothstep(.70, .92, 1.-n)*.6;
  c += tx*vec3(1., .80, .58)*.95;
  return c*smoothstep(-.02, .35, l)+vec3(1., .78, .50)*(.9*exp(-l*l*70.)+.22*exp(-l*5.));
}
void main() {
  vec2 p = (uv*2.-1.)*A;
  vec3 rd = normalize(vec3(p+sh, -F)), ro = cam;
  if(mir>.5) {
    if(rd.y>-1e-4)discard;
  }
  float prof = clamp(.5*(1.002-.2/max(cam.z-ori.z, .02))+.5, 0., 1.);
  vec2 w = (p-pc)*dp/F/ori.w;
  if(fond>.998) {
    gl_FragDepth = 0.;
    o = vec4(ton(spirale(w))*al, al);
    return;
  }
  gl_FragDepth = prof;
  // l'eau la coupe : l'anneau trempe dedans
  float tw = (rd.y<-1e-4?-ro.y/rd.y:1e5)/ori.w, t0 = .02;
  if(mir>.5) {
    ro.y = -ro.y;
    rd.y = -rd.y;
    t0 = tw;
    tw = 1e5;
  }
  vec3 r = (ro-ori.xyz)/ori.w;
  float b = dot(r, rd), B = 2.1, D = b*b-dot(r, r)+B*B, mn = 9., tm = 0.;
  vec3 c = vec3(0.);
  float a = 0.;
  // le trou du portail
  if(ou>.02&&rd.z<0.) {
    float t = -r.z/rd.z;
    vec2 q = r.xy+rd.xy*t;
    a = smoothstep(1.34*ou, 1.34*ou-.10, length(q))*smoothstep(.02, .30, ou)*step(t0, t)*step(t, tw);
    if(a>.001)c = ton(spirale(q))*a;
  }
  if(D>0.) {
    float t = max(-b-sqrt(D), t0), tf = min(-b+sqrt(D), tw);
    bool hit = false;
    for(int i = zero;i<44;i++) {
      float d = orig(r+rd*t);
      if(d<mn) {
        mn = d;
        tm = t;
      }
      if(d<px*t*.7) {
        hit = true;
        break;
      }
      t += d*.66;
      if(t>tf)break;
    }
    float bo = hit?1.:1.-smoothstep(0., px*tm*1.6, mn);
    if(bo>.002) {
      vec3 P = r+rd*(hit?t:tm), n = vec3(0.);
      for(int i = zero;i<4;i++) {
        vec3 k = .5773*(2.*vec3(float(((i+3)>>1)&1), float((i>>1)&1), float(i&1))-1.);
        n += k*orig(P+k*.02);
      }
      n = normalize(n);
      if(mir>.5)n.y = -n.y;
      float nv = clamp(dot(n, -rd), 0., 1.), kd = clamp(dot(n, normalize(vec3(-.45, .60, .66)))*.6+.4, 0., 1.);
      vec3 al_ = peinture(P), re = reflect(rd, n), e = al_*(.16+.84*kd);
      vec2 f = re.xy/max(re.z, .12);
      // un reflet de fenêtre, et une fine lumière tout autour : elle est mouillée
      e += vec3(1., .97, .92)*(step(0., re.z)*smoothstep(.16, .02, length(max(abs(f-vec2(-.62, .74))-vec2(.16, .24), 0.)))*.95+pow(1.-nv, 3.)*.30);
      e += al_*ou*.9;
      c = mix(c, ton(e*ec), bo);
      a = max(a, bo);
    }
  }
  // sa lueur, dans le noir
  float h = length((p-pc)*dp/F/ori.w), g = exp(-max(h-.75-.75*ou, 0.)*2.1)*(1.-a)*ec*(.05+.16*ou+.10*ag);
  o = vec4(c+vec3(.85, .34, .16)*g*smoothstep(3.1, 1.6, h), a)*al;
}
`;
/* elle se prépare une fois tout le reste prêt, sans rien ralentir */
async function preparerPasse() {
  const K = gl.getExtension('KHR_parallel_shader_compile'),
    fini = async (p) => {
      if (K) while (!gl.getProgramParameter(p, K.COMPLETION_STATUS_KHR)) await souffler(120);
      return p;
    },
    p = await fini(prog(VETR, FORI));
  if (!ORI.pret) installerOri(p);
  // le tunnel de briques ensuite, sans se presser
  P.voute = finir(await fini(prog(VS, FVOUTE)));
  V.voute = vao('voute', [['q', tri, 2]]);
  if (trouve.v) await preparerTrouvaille();
  await preparerOutils(); // ceux de l'atelier : voir etabli.js
}
function installerOri(p) {
  P.ori = finir(p);
  V.ori = vao('ori', [['q', car, 2]]);
  V.tc = texteMurs(PREMIER.code); // les murs du passé : le vrai code de son jeu
  ORI.pret = true;
}
function dessinerOri(U0, mir, h) {
  if (!ORI.pret || ORI.al < 0.004) return;
  const q = pj([ORI.P[0], ORI.P[1] * (mir ? -1 : 1), ORI.P[2]]),
    // une fois passé au travers, la spirale reste : elle ne dépend plus que de l'écran
    dp = Math.max(q[2], 0.5),
    k = ((3.2 * ORI.R) / dp) * C.F,
    tout = ORI.fond > 0.5 || q[2] < 3 * ORI.R,
    cad = tout ? [-asp, -1, asp, 1] : [Math.max(-asp, q[0] - k), Math.max(-1, q[1] - k), Math.min(asp, q[0] + k), Math.min(1, q[1] + k)];
  if (cad[0] >= cad[2] || cad[1] >= cad[3]) return;
  uni('ori', U0, {
    mir,
    cad,
    ori: [...ORI.P, ORI.R],
    pc: ORI.fond > 0.5 ? ORI.pc : [q[0], q[1]],
    dp: ORI.fond > 0.5 ? 0.5 : dp,
    px: 2 / (h * C.F),
    ou: ORI.ou,
    tn: ORI.tn,
    ag: ORI.ag,
    ec: ORI.ec,
    al: ORI.al,
    fond: ORI.fond,
    zero: 0,
    TK: V.tc,
    time: T % 900,
  });
  carre('ori');
}

/* ---- le tunnel du passé : une vieille voûte de briques ----
   Le même tunnel que FLIEU, avec d'autres arches et une autre matière. C'est un programme à part, préparé après l'ouverture de la page :
   le reste du site n'en dépend pas, et s'il n'est pas prêt, on garde le tunnel de pierre */
const FVOUTE = (() => {
  let L = LIEU;
  const r = (a, b) => {
    if (!L.includes(a)) throw Error('voûte : ' + a);
    L = L.replace(a, () => b);
  };
  // l'ouverture : un arc régulier, sans crans, posé sur deux murs droits ; une arche sur deux est plus épaisse
  r(
    '  if(code>.001) {\n    float c = abs(cos(a))',
    '  float hs = 1.5, sa = sin(a), Rb = RA-.30-.34*mod(k, 2.);\n  R = mix(R, hs*sa*.5+sqrt(Rb*Rb-hs*hs*(1.-sa*sa)), vieux);\n  if(code>.001) {\n    float c = abs(cos(a))',
  );
  r(
    'vec3 lignes(vec2 u, float l) {',
    `// des rangées de briques qui suivent l'arc ; la première est en pierre claire, taillée en coins. t : de loin, les joints s'effacent
vec3 brique(float a, float e, float k, float t, float gg) {
  float h = .44, j = floor(e/h), pi_ = step(e, h), n = floor(6.28318*(RA+j*h)/mix(.98, .80, pi_)), u = a/6.28318*n+.5*mod(j, 2.)+floor(k*7.)*.31;
  vec2 c = vec2(fract(u), fract(e/h));
  float id = h1(vec2(mod(floor(u), n)+j*13.7, k*1.7+j)), ib = h1(vec2(j*5.1+k, mod(floor(u), n)*2.3));
  float jo_ = min(min(c.x, 1.-c.x)*.9, min(c.y, 1.-c.y)*h), l = .018+t*.0016, m = smoothstep(l*.5, l*1.7, jo_)*mix(1., .55, smoothstep(14., 34., t));
  vec3 b = mix(vec3(.200, .062, .032), vec3(.400, .165, .078), id);
  b *= mix(.42, 1., smoothstep(.10, .24, ib));
  b = mix(b, vec3(.36, .285, .205)*(.70+.55*id), pi_);
  return mix(vec3(.052, .042, .034), b*(.50+.80*gg), m);
}
vec3 lignes(vec2 u, float l) {`,
  );
  r(
    '    vec3 c = al*(1.-.65*ra)*(bru*2.2+.05)+al*bo*bru*3.;\n',
    `    // l'arche est vue de face (lev 0) ou par-dessous (lev 1) : là, une seule rangée, qui s'enfonce
    al = mix(al, brique(a, lev>.5?.22:e, k, t, gg), vieux);
    ra *= 1.-vieux;
    bo *= 1.-vieux;
    vec3 c = al*(1.-.65*ra)*(bru*2.2+.05)+al*bo*bru*3.;
    // la lumière du bout du tunnel glisse sur les briques, et se perd en remontant
    c += al*sol*soi*vieux*(lev>.5?3.2:1.7*exp(-e*.5)+.22);
`,
  );
  r('c += sol*soi*(lev>.5?', 'c += sol*soi*(1.-.62*vieux)*(lev>.5?');
  return FLIEU.replace(LIEU, () => L);
})();

/* ---- l'indice : dans l'atelier, elle flotte à l'écart, à peine éclairée ---- */
const indiceVu = () =>
  ORI.pret &&
  !trouve.v && // une fois trouvée, elle est chez les projets : voir trouvaille.js
  scene === 'atelier' &&
  vue === 'parle' &&
  !L.id &&
  !L.occ &&
  E.f === 'corps' &&
  $('texte').hidden &&
  !LA.en &&
  Math.abs(C.x - CT.x) + Math.abs(C.shx - CT.shx) < 0.05; // la vue s'est posée : elle ne bouge plus sous le doigt
function placerIndice() {
  // au bord de la page, à moitié dans l'eau
  ORI.P = portrait() ? surLEau(0.1 * W_, 0.815 * H_) : surLEau(Math.max(40, 0.075 * W_), H_ * (H_ < 480 ? 0.86 : 0.845));
  ORI.y0 = ORI.P[1];
  ORI.R = portrait() ? 0.27 : 0.25;
}
function surLEau(x, y) {
  const q = pxp(x, y),
    t = CT.y / Math.max(0.05, -(q[1] + CT.sh));
  return [CT.x + (q[0] + CT.shx) * t, 0.06, CT.z - CT.F * t];
}
function poserIndice() {
  const v = indiceVu();
  if (v !== PS.v) {
    indiceE.classList.toggle('in', (PS.v = v));
    indiceE.tabIndex = v ? 0 : -1;
  }
  if (!v) return;
  const q = pj(ORI.P);
  indiceE.style.transform = `translate(${(((q[0] / asp + 1) / 2) * W_).toFixed(1)}px,${(((1 - q[1]) / 2) * H_).toFixed(1)}px) translate(-50%,-50%)`;
}
indiceE.onclick = () => versLePasse();
indiceE.onpointerenter = indiceE.onfocus = () => {
  PS.surI = 1;
  sNote(0, 0.03, 0, 1.6);
};
indiceE.onpointerleave = indiceE.onblur = () => (PS.surI = 0);

/* ---- la musique : une petite valse en ré mineur, jouée comme sur une vieille boîte à musique. Elle est écrite ici ----
   mg : les trois notes de la main gauche ; md : [temps, durée, note]. Une mesure, trois temps */
const VALSE = [
  [[50, 57, 65], [[0, 2, 69], [2, 1, 72]]],
  [[46, 53, 62], [[0, 1.5, 74], [1.5, 0.5, 72], [2, 1, 69]]],
  [[41, 53, 60], [[0, 2, 72], [2, 1, 67]]],
  [[48, 55, 64], [[0, 2.5, 67], [2.5, 0.5, 69]]],
  [[50, 57, 65], [[0, 1, 69], [1, 1, 77], [2, 1, 76]]],
  [[46, 53, 62], [[0, 2, 74], [2, 1, 72]]],
  [[43, 50, 58], [[0, 1.5, 70], [1.5, 0.5, 69], [2, 1, 67]]],
  [[45, 52, 61], [[0, 3, 69]]],
  [[50, 57, 65], [[0, 2, 69], [2, 1, 72]]],
  [[46, 53, 62], [[0, 1.5, 74], [1.5, 0.5, 77], [2, 1, 74]]],
  [[45, 53, 60], [[0, 2, 72], [2, 1, 69]]],
  [[43, 50, 58], [[0, 1, 67], [1, 1, 70], [2, 1, 74]]],
  [[48, 53, 57], [[0, 1.5, 72], [1.5, 0.5, 69], [2, 1, 65]]],
  [[48, 55, 58], [[0, 2, 67], [2, 1, 64]]],
  [[50, 57, 62], [[0, 3, 65]]],
  [[50, 57, 64], [[1, 2, 69]]],
];
const MUS = { g: null, c: null, i: 0, t: 0, temps: 0.82 };
/* une note de boîte à musique : un marteau, une lame, un peu de vieille bande qui flotte */
function lame(c, t, m, v, d) {
  const f = 440 * Math.pow(2, (m - 69) / 12),
    flotte = 5 * Math.sin(t * 1.9) + (Math.random() - 0.5) * 3;
  for (const [h, k, l] of [
    [1, 1, 1],
    [2, 0.3, 0.7],
    [3.01, 0.1, 0.45],
    [5.4, 0.035, 0.16],
  ]) {
    if (f * h > 7000) continue;
    const o = c.createOscillator(),
      g = c.createGain();
    o.frequency.value = f * h;
    o.detune.value = flotte;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(v * k, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.00008, t + 0.05 + d * l);
    o.connect(g);
    g.connect(MUS.g);
    o.start(t);
    o.stop(t + d * l + 0.12);
  }
}
function musique(on) {
  PS.mus = on ? 1 : 0;
  if (!SON.c) return;
  const c = SON.c,
    t = c.currentTime;
  if (on) {
    if (MUS.c !== c || !MUS.g) {
      MUS.c = c;
      MUS.g = c.createGain();
      MUS.g.gain.value = 0;
      MUS.g.connect(SON.m);
      MUS.g.connect(SON.r);
    }
    MUS.i = 0;
    MUS.t = t + 0.25;
    MUS.g.gain.cancelScheduledValues(t);
    MUS.g.gain.setTargetAtTime(1.7, t, 0.5);
    SON.a?.g.gain.setTargetAtTime(BOUCLE.force * 0.28, t, 1.2); // l'ambiance du tunnel s'efface
  } else {
    MUS.g?.gain.cancelScheduledValues(t);
    MUS.g?.gain.setTargetAtTime(0, t, 0.5);
  }
}
/* une mesure à la fois, un peu en avance */
function suivreMusique() {
  if (!PS.mus) return;
  if (!SON.c || !SON.on || SON.muet) return;
  if (MUS.c !== SON.c) return musique(true);
  const c = SON.c;
  if (c.state !== 'running' || c.currentTime < MUS.t - 0.6) return;
  if (MUS.t < c.currentTime) MUS.t = c.currentTime + 0.1; // on revient sur la page
  const [mg, md] = VALSE[MUS.i % VALSE.length],
    q = MUS.temps * (MUS.i % 16 > 13 ? 1.1 : 1), // elle ralentit un peu, à la fin de la phrase
    doux = MUS.i < 2 ? 0.7 : 1;
  mg.forEach((m, k) => lame(c, MUS.t + k * q, m, (k ? 0.028 : 0.05) * doux, 2.6));
  for (const [b, d, m] of md) lame(c, MUS.t + b * q, m + 12 * (MUS.i % 32 > 15 && MUS.i % 16 < 8), 0.068 * doux, 1.5 + d * 0.8);
  MUS.t += 3 * q;
  MUS.i++;
}

/* ---- sa main ----
   Il attrape notre caméra par le côté droit : la main grandit, sort du cadre, et on ne voit plus que son bras.
   u : de 0, le long de son corps, à 1, elle nous tient. x, y : où elle est à l'écran ; rho : sa taille (1 : la moitié de la hauteur) */
const MAIN = { B: null, u: 0, x: 0, y: 0, rho: 0, colle: 0, de: null }, // colle : de 0 à 1, elle nous tient ; de : d'où elle est partie
  // juste après le bord droit : le bout de la main ne se voit jamais une fois qu'elle nous tient
  COTE = () => (portrait() ? { x: asp + 0.3, y: -0.13, rho: 0.42 } : { x: asp + 0.86, y: -0.12, rho: 0.8 });
function poserMain() {
  const { u, rho } = MAIN,
    nage = E.f === 'nage',
    a = nage ? [HD[0].v + 0.9 * E.hk, 0.1, HD[2].v + 0.6] : MAIN.de || [0.75, 0.9, -1.2],
    r = 0.95,
    b = mond(MAIN.x, MAIN.y, C.z - r * Math.sqrt(1 + (C.F / rho) ** 2)),
    e = Math.pow(u, 1.7),
    B = (MAIN.B ||= { i: 0, p: [...a], m: 1, r: 0.2, c: -0.5 });
  B.p = [0, 1, 2].map((i) => mix(a[i], b[i], e) + (i === 1 ? Math.sin(u * PI) * 0.35 : 0));
  B.r = mix(0.2, 0.62, e);
  B.m = nage ? 1 : ss(0, 0.3, u); // au début, le bras pend encore
  E.bras = [B];
  // le bras suit avec un peu de retard. Quand elle nous attrape, il la rejoint en quelques images, et ne la quitte plus
  const m = AB[0][3],
    k = MAIN.colle;
  if (k)
    for (let i = 0; i < 3; i++) {
      m[i].v = mix(m[i].v, B.p[i] - (i === 2 ? 0.4 : 0), k);
      m[i].w *= 1 - k;
    }
  const t = ss(0.9, 1, u);
  E.paume = [0, 1, 2].map((i) => mix(m[i].v + (i === 2 ? 0.4 * k : 0), B.p[i], t));
  E.paume.push(mix(0.24, r, ss(0.1, 1, e)));
}
const lacherMain = () => {
  E.bras = E.paume = MAIN.B = MAIN.de = null;
};
/* le contact : l'image tremble, et un téléphone aussi */
function choc() {
  bruit(130, 48, 0.42, 0.24, 0.9, 'lowpass');
  sGoutte(92, 0.3);
  navigator.vibrate?.(22);
  anim(0.42, (u) => (PS.choc = Math.sin(u * PI * 5) * (1 - u) ** 2 * 2.6), () => (PS.choc = 0));
}
/* elle vient vers nous en grandissant, passe devant, et nous attrape par la droite */
function approcher(d, fin) {
  Object.assign(MAIN, { u: 0, ...COTE(), colle: 0, de: mainLa() });
  E.wc = 1.12;
  bruit(140, 520, 0.12, d + 0.2, 0.7, 'lowpass');
  anim(
    d,
    (u) => {
      MAIN.u = u;
      poserMain();
    },
    () => {
      choc();
      fin();
    },
  );
}
/* il nous tourne : l'image penche, et la vue part avec elle.
   de, vers : d'où à où va la vue ; s : le sens (1 : vers la gauche) ; milieu() : ce qui change en chemin ; fin() : il nous a lâchés */
function tourner(de, vers, s, milieu, fin) {
  const G = COTE();
  Object.assign(MAIN, { u: 1, ...G });
  bruit(420, 210, 0.08, 0.3, 3); // il serre
  anim(0.24, (u) => {
    MAIN.colle = u;
    poserMain();
  });
  apres(0.32, () => {
    bruit(70, 190, 0.3, 1.0, 5);
    bruit(240, 1500, 0.2, 0.9, 0.7, 'bandpass', 0.14);
  });
  let fait = false;
  anim(
    1.4,
    (u) => {
      // c'est lourd : ça résiste, ça recule un peu, puis ça part
      const elan = Math.sin(clamp(u / 0.26) * PI) * -0.06,
        t = clamp((u - 0.17) / 0.83),
        v = Math.sin(t * PI);
      C.shx = CT.shx = mix(de, vers, ezi(t) + elan);
      CV.shx = 0;
      // son bras travaille : il pousse, puis il tire
      Object.assign(MAIN, { x: G.x + 0.5 * elan - s * 0.07 * v + (portrait() && s > 0 ? 0.2 * t * t : 0), y: G.y - 0.16 * s * v - elan });
      poserMain();
      PS.roulis = s * (12 * Math.sin(Math.pow(t, 0.8) * PI) + 34 * elan);
      if (!fait && t > 0.55) {
        fait = true;
        milieu?.();
      }
    },
    () => {
      // ça dépasse un peu, et ça revient
      sClic();
      bruit(170, 70, 0.26, 0.16, 1, 'lowpass');
      navigator.vibrate?.([12, 50, 8]);
      anim(
        0.9,
        (u) => {
          const w = Math.sin(u * PI * 3) * (1 - u) ** 2 * ss(0, 0.1, u);
          C.shx = CT.shx - s * 0.1 * w;
          PS.roulis = s * -3.6 * w;
        },
        () => (PS.roulis = 0),
      );
      // il nous lâche. Sur un téléphone il est déjà hors du cadre : c'est tout de suite fait
      anim(
        portrait() && s > 0 ? 0.35 : 0.8,
        (u) => {
          Object.assign(MAIN, { u: 1 - ezi(u), colle: 1 - u });
          poserMain();
        },
        () => {
          lacherMain();
          E.wc = 1;
          fin?.();
        },
        0.1,
      );
    },
    0.2,
  );
}
/* l'image penche avec sa main : on tourne la toile elle-même, juste assez agrandie pour ne pas montrer ses coins */
function pencher() {
  const g = (PS.roulis || 0) + (PS.choc || 0);
  if (g === PS.g) return;
  PS.g = g;
  const w = (Math.abs(g) * PI) / 180;
  if (Math.abs(g) < 0.01) {
    PS.g = 0;
    PS.ech = 1;
    cv.style.transform = '';
    return;
  }
  PS.ech = Math.cos(w) + Math.sin(w) * Math.max(asp, 1 / asp) + 0.004;
  cv.style.transform = `rotate(${g.toFixed(3)}deg) scale(${PS.ech.toFixed(4)})`;
}

/* ---- 1. la main, et la vue qui tourne ---- */
function versLePasse() {
  if (scene !== 'atelier') return;
  couper();
  oublier();
  finConte();
  if (L.id) laisser();
  feuillette = false;
  sansPas();
  if (!ORI.pret) installerOri(prog(VETR, FORI));
  if (vue === 'projets') {
    vue = 'parle';
    cadreAtelier();
    seRelever();
    rangerGouttes();
    marque();
  }
  repos = fil = 0;
  TL = [];
  AV = [];
  compo(false);
  if (E.f !== 'corps') Object.assign(E, { f: 'corps', x: 0, z: -3, hkc: 1.26, agit: 1 });
  cadreAtelier();
  for (const g of GT) if (g.m !== 'absent') g.cache = true;
  Object.assign(E, { danse: 0, penche: 0, bras: null, oc: 0.6, cc: 1, pc: 0, oy: 0, qc: 0, qv: 1.4 });
  taire();
  barre('partie');
  etat('passe');
  Object.assign(PS, { etape: 'main', par: '', dit: false, joue: false, bat: false, J: null, menu: 'debut', sur: '', neuf: true });
  montrerLampe(false);
  if (calme) return arriver_(true);
  body.classList.add('avant'); // tant qu'on n'est pas passé, on peut annuler
  // il la regarde, puis il nous regarde
  ORI.ecC = 1;
  cibleR = () => ORI.P;
  E.nb = 0.3;
  sVoix([0, 2], 0.05);
  apres(0.75, () => {
    cibleR = () => [0, 1.5, 9];
    E.saut.w += 2;
  });
  apres(1.15, () =>
    approcher(1.3, () => {
      const p = portrait(),
        g = [...ORI.P],
        R = ORI.R,
        but = [-6.1, p ? 3.05 : 2.15, -2.6],
        k = cadreGoutte(but);
      // pendant que ça tourne, la goutte vient au-devant de nous, et le jour baisse
      anim(1.4, (u) => {
        const e = ezi(u);
        ORI.P = g.map((v, i) => mix(v, but[i], e));
        ORI.y0 = ORI.P[1];
        ORI.R = mix(R, p ? 0.86 : 1.18, e);
        PS.soi = mix(1, 0.16, e);
        for (const q of ['x', 'y', 'z', 'sh']) C[q] = CT[q] = mix(C[q], k[q], u);
      }, null, 0.25);
      tourner(
        C.shx,
        k.shx,
        1,
        () => {
          LA.bas = LA.en = false; // la lampe remonte dans l'ombre
          Object.assign(LT, { lamp: 0, remp: 0.6, ecl: 0, nacre: 0 });
          cibleR = () => ORI.P;
        },
        rejoindre,
      );
    }),
  );
}
/* il se laisse glisser dans l'eau, il ne reste que sa tête, et il nage jusqu'à la goutte */
function rejoindre() {
  const p = portrait(),
    x1 = p ? ORI.P[0] + 0.15 : ORI.P[0] + 2.75,
    z1 = p ? -2.7 : -2,
    x0 = p ? -2.5 : 1.7;
  PS.etape = 'goutte';
  Object.assign(E, { f: 'nage', x: x0, z: -3, hkc: 0.84, agit: 1, oc: 0.6 });
  sPlouf(0.34);
  gouttes(5, [x0 + 0.6, 0.6, -1.8], 1.2);
  for (let i = 0; i < 4; i++) onde(rr(x0 - 0.6, x0 + 3), rr(-3.6, -1.6), 0.8, 14);
  teinte(x0 + 1, -2.2, 1.4, 5);
  cibleR = () => [ORI.P[0], ORI.P[1] - 0.2, ORI.P[2] + 1.6];
  // on le voit s'enfoncer : son corps met le temps qu'il faut pour rentrer dans l'eau
  anim(1.5, (u) => (E.lent = p ? 1 : mix(0.4, 1, u * u)), () => (E.lent = 1));
  let av = x0;
  anim(
    p ? 1.5 : 1.9,
    (u) => {
      const e = ezi(u);
      E.x = mix(x0, x1, e);
      E.z = mix(-3, z1, e);
      E.penche = 0.13 * Math.sin(u * PI);
      if (Math.abs(E.x - av) > 0.28) {
        av = E.x;
        onde(HD[0].v + 0.5, HD[2].v + 0.5, 0.45, 8);
        for (const c of [-1, 1]) teinte(HD[0].v + 0.9, HD[2].v + c * 0.4, 0.24, 9);
      }
    },
    () => (E.penche = 0),
    p ? 0.1 : 0.85,
  );
  apres(p ? 1 : 1.9, goutte);
}
/* devant la goutte : on regarde le mur de gauche, elle est au milieu, et lui à côté */
function cadreGoutte(P_ = ORI.P) {
  const k = { x: 0, y: 1.3, z: 10, F: 2.4, sh: portrait() ? 0.06 : 0.04 };
  k.shx = ((P_[0] + (portrait() ? 0 : 0.95)) * k.F) / (k.z - P_[2]);
  return k;
}
/* ---- 2. la goutte devient un portail ---- */
function goutte() {
  cibleR = () => [ORI.P[0], ORI.P[1] - 0.2, ORI.P[2] + 1.6];
  dire(PREMIER.goutte[0]);
  sNote(0, 0.06, 0, 3);
  sNote(4, 0.04, 0.25, 3);
  apres(3.1, () => {
    cibleR = () => [C.x + ((C.shx * 6) / C.F) * 1.0, 1.6, 6];
    E.nb = 0.2;
    dire(PREMIER.goutte[1]);
  });
  apres(4.3, () => {
    cibleR = () => [ORI.P[0], ORI.P[1], ORI.P[2] + 1.6];
    bruit(90, 700, 0.16, 2.4, 0.8, 'bandpass');
    [0, 2, 3, 5].forEach((n, i) => sNote(n, 0.05, 0.3 + i * 0.28, 2.6));
    // elle se tord...
    anim(0.9, (u) => (ORI.ag = mix(0.12, 0.85, ezi(u))));
    // ... et s'ouvre
    const R = ORI.R,
      y = ORI.y0;
    let o = 1;
    anim(
      1.5,
      (u) => {
        ORI.ou = ezb(u);
        ORI.ag = mix(0.85, 0.16, ss(0.2, 1, u));
        ORI.R = mix(R, R * 1.12, ezi(u));
        ORI.y0 = mix(y, R * 1.02, ezi(u)); // le bas de l'anneau trempe dans l'eau : on peut y entrer en nageant
        // l'eau se creuse là où il trempe : quelques ondes larges, pas une pluie de petites à chaque image
        if (u > o * 0.25) {
          o++;
          onde(ORI.P[0] + (o % 2 ? 0.7 : -0.7), ORI.P[2] + 0.7, 0.8, -6);
        }
      },
      () => {
        E.wc = 1.2;
        apres(0.45, plongerPasse);
      },
      0.8,
    );
  });
}
/* il y va le premier, on le suit */
function plongerPasse() {
  body.classList.remove('avant');
  taire();
  E.wc = 1;
  sVoix([2, 4, 5], 0.06);
  const a = [E.x, E.z];
  cibleR = () => [ORI.P[0], 0.6, ORI.P[2] + 1];
  sPlouf(0.2);
  onde(E.x, E.z, 0.8, 14);
  E.hkc = 0.62;
  // il passe devant l'anneau, tourne, et entre
  anim(1.15, (u) => {
    E.x = mix(a[0], ORI.P[0], ezi(Math.min(1, u * 1.35)));
    E.z = u < 0.45 ? mix(a[1], ORI.P[2] + 1.5, ezi(u / 0.45)) : mix(ORI.P[2] + 1.5, ORI.P[2] - 3, Math.pow((u - 0.45) / 0.55, 1.6));
    if (rnd() < 0.5) onde(HD[0].v, HD[2].v + 0.6, 0.4, 7);
  });
  apres(0.55, () => (cibleR = () => [ORI.P[0], 1, 9])); // un dernier regard vers nous
  const c = { x: C.x, y: C.y, z: C.z, shx: C.shx, sh: C.sh };
  apres(0.95, () => {
    bruit(200, 2400, 0.2, 1.1, 0.6, 'bandpass');
    anim(
      0.95,
      (u) => {
        const e = u * u * (1.6 - 0.6 * u),
          f = ss(0, 0.8, u);
        Object.assign(C, {
          x: mix(c.x, ORI.P[0], f),
          y: mix(c.y, ORI.P[1], f),
          shx: mix(c.shx, 0, f),
          sh: mix(c.sh, 0, f),
          z: mix(c.z, ORI.P[2] + 0.35, e),
        });
        Object.assign(CT, C);
        for (const q in CV) CV[q] = 0;
        if (u > 0.45) E.oy = -9; // il est déjà de l'autre côté
      },
      voyage,
    );
  });
}

/* on a changé d'avis avant d'entrer : la vue revient, il se relève, et la goutte retourne se cacher */
function annulerPasse() {
  if (!auPasse() || !body.classList.contains('avant')) return;
  body.classList.replace('avant', 'rentre');
  TL = [];
  fil = 0;
  vite = 1;
  taire();
  cibleR = () => [0, 1.5, 9];
  PS.etape = 'annule';
  PS.choc = 0;
  E.lent = 1;
  const c = { ...C },
    o = { ...ORI, P: [...ORI.P] },
    main = MAIN.B ? MAIN.u : 0,
    nage = E.f === 'nage',
    [x, z, soi, pen, rou] = [E.x, E.z, LUM.soi, E.penche, PS.roulis || 0];
  vue = 'parle';
  cadreAtelier();
  placerIndice();
  const k = { ...CT },
    b = { P: [...ORI.P], R: ORI.R, y: ORI.y0 },
    loin = clamp(Math.abs(c.shx - k.shx)); // de combien la vue a déjà tourné
  bruit(1300, 260, 0.05 + 0.13 * loin, 0.9, 0.7, 'bandpass');
  sVoix([2, 1], 0.05);
  Object.assign(LT, { lamp: 1, remp: 1.25 });
  Object.assign(LA, { bas: true, en: false });
  ORI.ecC = 0.1;
  anim(
    0.45 + 0.65 * loin,
    (u) => {
      const e = ezi(u);
      for (const q of ['x', 'y', 'z', 'F', 'sh', 'shx']) {
        C[q] = CT[q] = mix(c[q], k[q], e);
        CV[q] = 0;
      }
      PS.roulis = rou * (1 - e) - 9 * loin * Math.sin(u * PI);
      PS.soi = mix(soi, 1, e);
      ORI.P = o.P.map((v, i) => mix(v, b.P[i], e));
      ORI.y0 = ORI.P[1];
      Object.assign(ORI, { R: mix(o.R, b.R, e), ou: o.ou * (1 - ss(0, 0.6, u)), ag: mix(o.ag, 0.12, e) });
      if (main) {
        Object.assign(MAIN, { u: main * (1 - e), colle: 0 });
        poserMain();
      }
      if (nage) Object.assign(E, { x: mix(x, 1.6, e), z: mix(z, -3, e), penche: pen * (1 - e) });
    },
    () => {
      lacherMain();
      Object.assign(CT, k);
      Object.assign(PS, { etape: '', soi: null, roulis: 0, cle: '' });
      Object.assign(LUM, { soi: 1 });
      Object.assign(ORI, { ou: 0, ag: 0.12 });
      E.penche = 0;
      E.wc = 1;
      cibleR = null;
      body.classList.remove('rentre');
      etat('atelier');
      seRelever();
      marque();
      VB.sug = true;
      barre('centre');
      repos = 0;
      dire(PREMIER.annule);
      apres(3.4, () => {
        if (!L.id && !L.occ && scene === 'atelier' && !VB.envoi) devise();
      });
    },
  );
}
$('annuler').onclick = annulerPasse;

/* ---- 3. le tunnel, à l'envers ---- */
/* les années de son parcours, de la plus récente à celle du jeu */
const ANS = (() => {
  const an = new Date().getFullYear(),
    v = PARCOURS.map((e) => [+(/\d{4}/.exec(e.quand)?.[0] || an), e.t]).filter(([a]) => a > PREMIER.an);
  return [...v.sort((a, b) => b[0] - a[0]), [PREMIER.an, '']].map(([a, t], i, L_) => {
    const e = document.createElement('div');
    e.innerHTML = `<b>${a}</b><span>${ech(t)}</span>`;
    annees.append(e);
    return { e, s: 24 + (i * 104) / L_.length, x: i % 2 ? 1 : -1 };
  });
})();
const VOYAGE = { d: 8, L: 136, f: 0.55 }; // L : un multiple de 8, comme PAS dans traversee.js
/* les mètres parcourus à l'instant u : on file, puis on arrive tout doucement */
const metres = (u) => {
  const { L: l, f } = VOYAGE,
    w = clamp((u - f) / (1 - f));
  return (l * (Math.min(u, f) + (1 - f) * (w - w * w * w * (1 - w / 2)))) / (f + (1 - f) / 2);
};
function voyage() {
  PS.etape = 'voyage';
  // par le raccourci, on file : moitié moins de chemin, et sans les années
  Object.assign(VOYAGE, PS.par ? { d: 4.4, L: 72 } : { d: 8, L: 136 });
  Object.assign(ORI, { fond: 1, pc: [0, 0] });
  const k = cadreEcran();
  Object.assign(CT, k, { y: 1.55, sh: mix(k.sh, 0.05, 0.7) });
  Object.assign(C, CT);
  for (const q in CV) CV[q] = 0;
  const s0 = CT.sh,
    p = portrait();
  PS.parle = true; // il aura quelque chose à dire en arrivant : il nage droit vers la place où il parle
  Object.assign(E, { f: 'nage', oy: 0, hk: 0.7, hkc: 0.7, x: 0, z: -3.4 });
  neuf = true;
  nba = 0;
  PS.soi = 0;
  LT.remp = 0.9;
  LUM.remp = 0.6;
  V.tkp = V.tc;
  ouvrirJeu();
  peindre();
  const z0 = VOY.z0;
  let avant_ = 0;
  anim(0.9, (u) => (ORI.al = 1 - ss(0.1, 1, u)), () => Object.assign(ORI, { fond: 0, ou: 0, al: 0, ec: 0, ecC: 0, ag: 0.12 }));
  anim(
    VOYAGE.d,
    (u) => {
      const m = metres(u);
      VOY.z0 = z0 + m;
      PS.vit = m - avant_;
      avant_ = m;
      PS.loin = VOYAGE.L - m;
      // la pierre redevient du code ; puis ce code se referme en un autre tunnel, plus vieux, tout en briques
      const vieux = ss(0.5, 0.8, u);
      LUM.code = ss(0.05, 0.34, u) * (1 - vieux);
      LUM.eauC = 0.9 * ss(0.12, 0.36, u) * (1 - ss(0.5, 0.74, u));
      LUM.gra = 0.13 * (1 - ss(0.1, 0.4, u)) + 0.34 * ss(0.66, 0.95, u); // le code de son jeu reste gravé dans les briques
      PS.n = ss(0.42, 0.72, u);
      PS.soi = 0.3 * ss(0.6, 1, u); // au bout, un soleil qui se couche derrière l'écran
      CT.sh = mix(s0, k.sh, ss(0.5, 1, u));
      CT.y = mix(1.55, k.y, ss(0.5, 1, u));
      // il nage devant nous, au milieu du chenal
      const f = ss(0.6, 0.96, u),
        q = placeSpectateur();
      E.x = mix(Math.sin(u * 11) * (p ? 0.22 : 0.38), q.x, f);
      E.z = mix(-3.4, q.z, f);
      E.hkc = mix(0.7, q.h, f);
      E.penche = Math.cos(u * 11) * 0.14 * (1 - f);
      if (u > 0.93) cibleR = versPiece;
      // les lettres remontent : tout se défait
      if (u > 0.08 && u < 0.5 && Math.random() < 0.8) lettre(rr(-5, 5), 0.1, rr(-20, 2), rr(0.26, 0.5), rr(2.5, 6), 1, -1);
    },
    arrivee,
  );
  cibleR = () => [Math.sin(T * 1.3) * 2, 2, -30];
  sillagePasse();
  apres(PS.par ? 0.5 : 0.34 * VOYAGE.d, assembler);
  ANS.forEach((a, i) => {
    if (PS.par) return;
    let u = 0;
    while (u < 1 && metres(u) < a.s - 3) u += 0.004;
    apres(u * VOYAGE.d, () => {
      sNote(6 - i, 0.055, 0, 2.4);
      bruit(900, 260, 0.07, 0.5, 0.7);
    });
  });
  bruit(260, 90, 0.14, 5, 0.6, 'lowpass');
}
function sillagePasse() {
  if (PS.etape !== 'voyage') return;
  for (const c of [-1, 1]) teinte(HD[0].v + c * 0.45, HD[2].v + 1, 0.24, 14);
  onde(HD[0].v + rr(-0.2, 0.2), HD[2].v + 0.7, 0.42, 7);
  apres(0.07, sillagePasse);
}
/* ---- l'écran se construit sous nos yeux ----
   Des carrés de couleur montent du tunnel et vont s'empiler au loin, rangée par rangée. Une fois complet, il s'allume.
   n : [colonnes, rangées] ; t : le temps depuis le début ; fin : quand le dernier est posé */
const BLOCS = { L: [], n: [1, 1], t: 0, fin: 9, al: 0 };
function assembler() {
  const n = (BLOCS.n = portrait() ? [7, 14] : [14, 8]),
    coul = {};
  Object.assign(BLOCS, { L: [], t: 0, al: 1, fin: 0, pose: 0 });
  for (let j = 0; j < n[1]; j++)
    for (let i = 0; i < n[0]; i++) {
      const c = 2 * rnd() * PI,
        t0 = (j / n[1]) * 1.75 + rnd() * 0.3, // le bas d'abord
        f = `${(i + 2 * ((j >> 1) % 2)) >> 2},${j >> 1}`; // par petits groupes d'une même couleur
      BLOCS.L.push({
        i,
        j,
        t0,
        k: (coul[f] ??= (rnd() * 5) | 0),
        // ils partent d'autour de nous, au ras de l'eau ou de la voûte
        a: [Math.cos(c) * rr(1.7, 3.2), clamp(1.5 + Math.sin(c) * 2.4, 0.1, 4), C.z - rr(1.5, 5)],
      });
      BLOCS.fin = Math.max(BLOCS.fin, t0 + 0.85);
    }
  bruit(500, 1600, 0.06, 2.2, 1.4);
}
/* où est l'écran dans le tunnel, et sa moitié de largeur et de hauteur */
function ecranMonde() {
  const a = mond(...pxp(PS.r.x, PS.r.y + PS.r.h), ZE, PS.k),
    b = mond(...pxp(PS.r.x + PS.r.w, PS.r.y), ZE, PS.k);
  return { je: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (b[0] - a[0]) / 2, (b[1] - a[1]) / 2], jz: ZE - Math.max(0, PS.loin) * 1.15 };
}
/* ajoute les carrés aux lettres du tunnel : le signe 63 est un carré plein, voir code.js */
function poserBlocs(d, n) {
  if (BLOCS.al < 0.01 || !auPasse() || !PS.r) return n;
  const { je, jz } = ecranMonde(),
    [nx, ny] = BLOCS.n,
    w = (2 * je[2]) / nx,
    h = (2 * je[3]) / ny;
  for (const b of BLOCS.L) {
    const u = clamp((BLOCS.t - b.t0) / 0.85);
    if (!u || n >= NG) continue;
    const e = 1 - Math.pow(1 - u, 2.6),
      B = [je[0] + (b.i + 0.5) * w - je[2], je[1] + (b.j + 0.5) * h - je[3], jz],
      o = n * 8;
    for (let i = 0; i < 3; i++) d[o + i] = mix(b.a[i], B[i], e);
    d[o + 3] = mix(0.16, (w / 1.13) * 0.96, ss(0.2, 1, e));
    d[o + 4] = 63;
    d[o + 5] = b.k;
    d[o + 6] = 1;
    d[o + 7] = BLOCS.al * ss(0, 0.12, u);
    n++;
    if (u >= 1 && !b.la) {
      b.la = true;
      if (++BLOCS.pose % 7 === 0) {
        sNote((b.j * 7) / ny | 0, 0.03, 0, 0.9);
        bruit(320, 150, 0.05, 0.07, 0.9, 'lowpass');
      }
    }
  }
  return n;
}
/* il est complet : il s'allume, et les carrés deviennent le jeu */
function allumerEcran() {
  jeuE.classList.add('in');
  PS.jour = 1;
  peindre();
  sClic();
  bruit(90, 60, 0.3, 0.5, 0.8, 'lowpass');
  [0, 2, 4].forEach((k, i) => sNote(k, 0.06, i * 0.07, 2.8));
  anim(0.5, (u) => (BLOCS.al = 1 - u), () => Object.assign(BLOCS, { al: 0, L: [] }));
  anim(1.1, (u) => (PS.jour = 1 - ezc(u)));
}

/* chaque année arrive du fond, grandit, et nous dépasse */
function poserAnnees() {
  const v = auPasse() && PS.etape === 'voyage' && !PS.par;
  if (v !== PS.va) {
    annees.classList.toggle('in', (PS.va = v));
    for (const a of ANS) a.e.style.visibility = (a.vu = false) || 'hidden';
  }
  if (!v) return;
  const m = VOYAGE.L - PS.loin;
  for (const a of ANS) {
    const d = a.s - m,
      vu = d > 1.2 && d < 36;
    if (vu !== a.vu) a.e.style.visibility = (a.vu = vu) ? 'visible' : 'hidden';
    if (!vu) continue;
    const q = pj([(portrait() ? 0.45 : 2.5) * a.x, 3.3, C.z - d]),
      s = ((portrait() ? 1 : 1.4) * C.F * H_) / (2 * d) / 100; // plus d'un mètre de haut
    a.e.style.transform = `translate(${(((q[0] / asp + 1) / 2) * W_).toFixed(1)}px,${(((1 - q[1]) / 2) * H_).toFixed(1)}px) translate(-50%,-50%) scale(${s.toFixed(4)})`;
    a.e.style.opacity = (ss(1.2, 4.5, d) * ss(36, 22, d)).toFixed(3);
  }
}

/* ---- 4. l'écran géant ---- */
/* sa place dans la page. Sur un téléphone : au-dessus des boutons ; ailleurs : au milieu, un peu à droite de lui */
function placeEcran() {
  const p = portrait(),
    [L_, H] = TAILLE_T(p),
    bas = H_ < 480,
    pied = p ? clamp(H_ * 0.2, 128, 210) : bas ? 62 : clamp(H_ * 0.19, 104, 190),
    tete = p ? 68 : bas ? 12 : clamp(H_ * 0.12, 82, 104);
  let h = H_ - pied - tete,
    w = (h * L_) / H;
  const max = p ? W_ - 28 : W_ * (bas ? 0.62 : 0.8);
  if (w > max) {
    w = max;
    h = (w * H) / L_;
  }
  const x = (W_ - w) / 2,
    y = p ? tete : tete + Math.max(0, H_ - pied - tete - h) * (bas ? 0.1 : 0.45);
  return { x: Math.round(x), y: Math.round(y), w: Math.round(w), h: Math.round(h) };
}
const ZE = -7; // l'écran est planté là, dans l'eau
function cadreEcran() {
  const r = (PS.r = placeEcran()),
    k = (PS.k = { x: 0, y: 1.3, z: 10, F: 2.4, shx: 0, sh: 0 });
  // son pied touche l'eau, juste sous l'image
  k.sh = -(1 - (2 * (r.y + r.h + H_ * 0.012)) / H_) - (k.y * k.F) / (k.z - ZE);
  return k;
}
/* le spectateur : tout petit, au milieu, devant l'écran géant, la tête posée sur l'eau comme dans les projets.
   sous : ce qui reste de page sous l'écran. R : le rayon de sa tête, en points de page ; h : le même, dans la scène */
const tailleSpect = (sous) => (portrait() ? clamp(sous * 0.21, 20, 46) : clamp(sous * (H_ < 480 ? 0.27 : 0.33), 18, 60));
function placeSpectateur() {
  const r = PS.r,
    p = portrait(),
    sous = H_ - r.y - r.h,
    R = tailleSpect(sous),
    // quand il parle, il se pousse un peu : ses mots s'écrivent à côté de lui
    X = PS.parle ? (p ? 18 + R * 1.15 : W_ / 2 - (H_ < 480 ? 110 : 170)) : W_ / 2,
    Y = r.y + r.h + sous * (p ? 0.72 : 0.8), // la surface de l'eau, à ses pieds
    // sa taille à l'écran et la hauteur de l'eau donnent sa distance
    y = -(1 - (2 * Y) / H_) - CT.sh,
    d = clamp((CT.y * CT.F) / Math.max(0.08, y), 4.6, 15),
    h = clamp((R * 2 * d) / (CT.F * H_) / 1.02, 0.12, 1.3);
  return { x: CT.x + (pxp(X, 0)[0] + CT.shx) * (d / CT.F), z: CT.z - d, h };
}
/* ce qu'il regarde : la pièce qui tombe */
function versPiece() {
  const r = PS.r,
    J = PS.J;
  if (!r) return [0, 2, 0];
  const p = portrait(),
    [L_, H] = TAILLE_T(p),
    [X, Y, c] = p ? [26, 240, 49] : [667, 0, 49],
    f = J && !PS.menu && J.f ? [X + c * (J.f.x[0] + 0.5), Y + c * (J.f.y[0] + 0.5)] : [L_ / 2, H * 0.45],
    q = mond(...pxp(r.x + (f[0] / L_) * r.w, r.y + (f[1] / H) * r.h), HD[2].v + 1.7);
  // de temps en temps, il nous jette un coup d'œil
  return T % 11 > 9.6 && !PS.parle ? [HD[0].v * 0.4, 1.6, 9] : q;
}
function arriver_(net) {
  // sans animation : on y est tout de suite
  const k = cadreEcran();
  Object.assign(CT, k);
  Object.assign(C, k);
  for (const q in CV) CV[q] = 0;
  const q = placeSpectateur();
  Object.assign(E, { f: 'nage', oy: 0, x: q.x, z: q.z, hk: q.h, hkc: q.h });
  neuf = true;
  nba = 0;
  LA.bas = LA.en = false;
  Object.assign(LA, { l: -1.8, vl: 0 });
  Object.assign(LT, { lamp: 0, remp: 0.9, ecl: 0, nacre: 0 });
  Object.assign(LUM, { lamp: 0, remp: 0.9, code: 0, eauC: 0, gra: 0.34 });
  Object.assign(ORI, { al: 0, ec: 0, ecC: 0 });
  PS.soi = 0.3;
  PS.n = 1;
  PS.loin = 0;
  V.tkp = V.tc;
  PS.jour = 0;
  jeuE.classList.add('in');
  ouvrirJeu();
  peindre();
  arrivee();
}
function arrivee() {
  PS.etape = 'jeu';
  vite = 1;
  PS.loin = 0;
  E.penche = 0;
  PS.t = 0;
  cibleR = versPiece;
  body.classList.add('enjeu');
  sPlouf(0.14);
  musique(true);
  if (trouver()) PS.neuve = true; // la première fois : en revenant, il récupère la goutte
  parler_(PS.par ? [PREMIER.encore] : PREMIER.arrivee, 0.5, 3.6);
}
/* il parle : quelques phrases, l'une après l'autre. Une partie qui commence l'interrompt */
function parler_(S, d0, d, fin) {
  const n = ++PS.rec;
  PS.parle = true;
  recaler();
  S.forEach((t, i) =>
    apres(d0 + i * d, () => {
      if (n !== PS.rec || !auPasse()) return;
      dire(t);
      E.nb = 0.4;
    }),
  );
  apres(d0 + S.length * d + 0.6, () => {
    if (n !== PS.rec || !auPasse()) return;
    if (fin) return fin();
    seTaire();
  });
}
function seTaire() {
  PS.rec++;
  if (!PS.parle) return;
  PS.parle = false;
  taire();
  recaler();
}
/* sur un téléphone, il se pousse pour laisser la place à ses mots, puis il revient entre les boutons */
function recaler() {
  body.classList.toggle('parle', !!PS.parle);
  const q = placeSpectateur(),
    a = [E.x, E.z];
  if (Math.hypot(q.x - a[0], q.z - a[1]) < 0.02) return;
  E.hkc = q.h;
  anim(0.7, (u) => {
    if (PS.etape !== 'jeu') return;
    E.x = mix(a[0], q.x, ezi(u));
    E.z = mix(a[1], q.z, ezi(u));
  });
}

/* où s'écrivent ses mots : sous l'écran, à côté de lui */
function paroleJeu() {
  const e = $('dire'),
    r = PS.r,
    p = portrait(),
    bas = H_ < 480,
    sous = H_ - r.y - r.h,
    R = tailleSpect(sous),
    x = p ? 18 + R * 2.6 + 12 : W_ / 2 - (bas ? 110 : 170) + R * 1.5 + 16;
  e.style.setProperty('--dx', Math.round(x) + 'px');
  e.style.setProperty('--dt', Math.round(r.y + r.h + (p ? 18 : sous * 0.3)) + 'px');
  e.style.setProperty('--dl', Math.round(p ? W_ - x - 18 : bas ? 250 : Math.min(400, W_ - x - 20)) + 'px');
}

/* ---- le jeu, dans son écran ---- */
const lireMax = () => {
    try {
      return Math.max(RECORD, +localStorage.getItem('tetris') || 0);
    } catch {
      return RECORD;
    }
  },
  garderMax = (v) => {
    try {
      if (v > RECORD) localStorage.setItem('tetris', v);
    } catch {}
  };
function ouvrirJeu() {
  PS.J = tetris();
  PS.J.max = PS.max0 = lireMax();
  PS.J.commencer();
  PS.menu = 'debut';
  PS.neuf = true;
  poserEcran();
}
/* il est dessiné au point près : une case fait toujours un nombre entier de points */
function peindre() {
  if (!PS.J || !PS.r) return;
  const p = portrait(),
    [L_, H] = TAILLE_T(p),
    dens = Math.min(devicePixelRatio || 1, 2.5),
    k = Math.max(8, Math.round((49 * PS.r.w * dens) / L_)) / 49,
    w = Math.round(L_ * k),
    h = Math.round(H * k);
  if (ecrE.width !== w || ecrE.height !== h) {
    ecrE.width = w;
    ecrE.height = h;
  }
  const x = ecrE.getContext('2d', { alpha: false });
  x.setTransform(k, 0, 0, k, 0, 0);
  peindreT(x, PS.J, { haut: p, menu: PS.menu, sur: PS.sur, k });
  PS.neuf = false;
  // son reflet dans l'eau, en tout petit : voir FLIEU
  const e = (PS.petit ||= Object.assign(document.createElement('canvas'), { width: 256, height: 256 })),
    y = (PS.petitX ||= e.getContext('2d', { alpha: false }));
  y.drawImage(ecrE, 0, 0, 256, 256);
  if (!V.tj) V.tj = texCode(e, false);
  else {
    gl.bindTexture(gl.TEXTURE_2D, V.tj);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, e);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.generateMipmap(gl.TEXTURE_2D);
  }
  // la lumière de l'écran prend la couleur de la pièce
  PS.lueC = PS.menu ? [0.34, 0.3, 0.75] : PS.J.f.rvb.map((v) => 0.12 + (v / 255) * 0.88);
  jeuE.style.setProperty('--lue', PS.lueC.map((v) => Math.round(v * 255)).join());
}
/* de loin, un point de lumière au bout du tunnel ; de près, il prend toute la place */
function poserEcran() {
  const r = PS.r;
  if (!r) return;
  let x = r.x,
    y = r.y,
    s = 1;
  if (PS.etape === 'voyage') {
    // exactement là où sont les carrés dont il est fait
    const { je, jz } = ecranMonde(),
      a = pj([je[0] - je[2], je[1] + je[3], jz]),
      b = pj([je[0] + je[2], je[1] - je[3], jz]),
      X = (v) => ((v / asp + 1) / 2) * W_,
      Y = (v) => ((1 - v) / 2) * H_;
    s = (X(b[0]) - X(a[0])) / r.w;
    x = (X(a[0]) + X(b[0]) - r.w) / 2;
    y = (Y(a[1]) + Y(b[1]) - r.h) / 2;
  }
  const t = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)` + (Math.abs(s - 1) < 0.0005 ? '' : ` scale(${s.toFixed(4)})`);
  if (PS.jour !== PS.jourE) jeuE.style.setProperty('--jour', (PS.jourE = PS.jour).toFixed(3)); // il s'allume
  if (t === PS.tr && r.w === PS.rw) return;
  PS.tr = t;
  PS.rw = r.w;
  Object.assign(jeuE.style, { width: r.w + 'px', height: r.h + 'px', transform: t });

}
function choisirT(id) {
  const J = PS.J;
  if (PS.etape !== 'jeu') return;
  if (id === 'quitter') return quitter_();
  if (id === 'reprendre' && J.fini) return;
  sClic();
  if (id === 'commencer') {
    if (PS.joue) J.commencer();
    PS.joue = true;
    PS.dit = false;
    PS.bat = false;
    PS.max0 = lireMax();
  }
  PS.menu = '';
  PS.sur = '';
  PS.t = 0;
  PS.neuf = true;
  body.classList.add('joue');
  seTaire();
}
function pauseT() {
  if (PS.etape !== 'jeu' || PS.menu) return;
  PS.menu = 'pause';
  PS.sur = '';
  PS.neuf = true;
  lacherT();
  body.classList.remove('joue');
}
function jouerT(k) {
  const J = PS.J;
  if (PS.etape !== 'jeu' || PS.menu || !J) return;
  const a = J.f.x.join() + J.f.y.join();
  J.touche(k);
  if (a !== J.f.x.join() + J.f.y.join()) {
    if (k === 'tourne') sGoutte(620, 0.05);
    else if (k !== 'bas') sGoutte(380, 0.035);
  }
  PS.neuf = true;
}
function vivreJeu(dt) {
  const J = PS.J;
  if (PS.etape !== 'jeu' || !J || PS.menu) return;
  PS.t += dt * 1000;
  if (PS.t <= J.attente()) return;
  PS.t = 0;
  const l = J.lignes,
    n = J.pose;
  J.pas();
  PS.neuf = true;
  if (J.pose !== n) {
    bruit(260, 120, 0.07, 0.09, 0.8, 'lowpass');
    onde(HD[0].v + 1.2, HD[2].v - 1, 0.5, 4);
  }
  if (J.lignes > l) {
    // une ligne : il est content pour nous
    [0, 2, 4, 6].slice(0, 1 + J.lignes - l + 1).forEach((k, i) => sNote(k, 0.06, i * 0.09, 1.6));
    ressentir('content');
    garderMax(J.score);
    if (!PS.bat && J.score > PS.max0) {
      PS.bat = true;
      ressentir('fier');
      averse(16, true, 3);
    }
  }
  if (J.fini) {
    garderMax(J.score);
    PS.menu = 'pause';
    PS.neuf = true;
    lacherT();
    body.classList.remove('joue');
    [4, 2, 0].forEach((k, i) => sNote(k, 0.05, i * 0.22, 2.4));
    apres(0.5, souvenirs_);
  }
}
/* la partie est finie : il en parle */
function souvenirs_(fin) {
  if (PS.dit) return typeof fin === 'function' && fin();
  PS.dit = true;
  const mots = [...(PS.bat ? [PREMIER.battu] : []), ...(PS.par ? [] : PREMIER.souvenir)]; // par le raccourci, il a déjà tout raconté
  if (!mots.length) return typeof fin === 'function' && fin();
  E.penche = 0.08;
  ressentir('emu');
  parler_(mots, 0.3, 4.4, () => {
    E.penche = HUM.t = 0;
    if (typeof fin === 'function') fin();
    else seTaire();
  });
}
/* on s'en va. S'il n'a encore rien raconté, il le fait avant de partir */
function quitter_() {
  if (PS.etape !== 'jeu') return;
  if (!PS.menu) pauseT();
  if (PS.joue && !PS.dit && !calme) return souvenirs_(revenirAuPresent);
  revenirAuPresent();
}

/* ---- le retour : sa main nous ramène ---- */
function revenirAuPresent() {
  if (PS.etape !== 'jeu') return;
  PS.etape = 'fin';
  PS.rec++;
  PS.parle = false;
  taire();
  lacherT();
  musique(false);
  E.penche = HUM.t = 0;
  body.classList.remove('joue', 'enjeu', 'parle');
  body.classList.add('rentre');
  cibleR = () => [0, 1.5, 9];
  const retour = () => {
    jeuE.classList.remove('in', 'range');
    Object.assign(PS, { n: 0, vit: 0, J: null, etape: '', tr: '' });
    PS.soi = null;
    V.tkp = null;
    Object.assign(LUM, { code: 0, eauC: 0, gra: 0.13, soi: 1, lamp: 0.2 });
    LT.lamp = 1;
    LT.remp = 1.25;
    Object.assign(LA, { bas: true, en: false, vl: 0, l: 2.8, m: 0.19, ote: portrait() ? 1 : 0, a: 0, w: 0.5 });
    // il est encore dans l'eau : il se relèvera quand la vue sera revenue sur lui
    Object.assign(E, { f: 'nage', x: 1.5, z: -3, oy: 0, hk: 1, hkc: 1, penche: 0, cc: 1 });
    neuf = true;
    vue = PS.par ? 'projets' : 'parle';
    if (PS.par) vitrine = TETRIS;
    reprendre(vitrine.j);
    cadreAtelier();
    if (PS.par) Object.assign(E, { x: placeX(VOY.l), hk: VOY.hk, hkc: VOY.hk });
    Object.assign(C, CT);
    for (const q in CV) CV[q] = 0;
    PS.cle = '';
    ORI.ec = ORI.ecC = 0;
  };
  const fin = () => {
    if (PS.par) return revenirChezLui(); // voir trouvaille.js
    vite = 1;
    body.classList.remove('rentre');
    cibleR = null;
    etat('atelier');
    seRelever();
    marque();
    VB.sug = true;
    barre('centre');
    repos = 0;
    const neuve = PS.neuve;
    PS.neuve = false;
    if (neuve && !calme) apres(1.2, recuperer);
    else dire(neuve ? PREMIER.trouve : PREMIER.retour, neuve ? [['Le revoir', 'trouvaille']] : []);
    apres(neuve ? 13 : 4.2, () => {
      if (!L.id && !L.occ && scene === 'atelier' && !VB.envoi) devise();
    });
  };
  if (calme) {
    retour();
    return fin();
  }
  sVoix([4, 2, 0], 0.05);
  jeuE.classList.add('range');
  // le tunnel repart en arrière, et la spirale du portail nous reprend
  bruit(1800, 240, 0.18, 1.3, 0.6, 'bandpass');
  Object.assign(ORI, { fond: 1, pc: [0, 0], al: 0 });
  const z0 = VOY.z0;
  anim(
    1.15,
    (u) => {
      VOY.z0 = z0 - 26 * u * u * u;
      ORI.al = ss(0.3, 0.95, u);
    },
    () => {
      VOY.z0 = z0;
      const chez = PS.par;
      retour();
      nba = 0;
      if (chez) {
        fin();
        neuf = true;
        anim(0.8, (u) => (ORI.al = 1 - ss(0, 1, u)), () => Object.assign(ORI, { fond: 0, al: 0 }));
        return;
      }
      C.shx = CT.shx = -1.15;
      Object.assign(MAIN, { u: 1, ...COTE(), colle: 1 });
      poserMain();
      neuf = true;
      anim(0.8, (u) => (ORI.al = 1 - ss(0, 1, u)), () => Object.assign(ORI, { fond: 0, al: 0 }));
      choc();
      tourner(-1.15, 0, -1, null, fin);
    },
  );
}

/* ---- à chaque image ---- */
function vivrePasse(dt) {
  const f = (k) => 1 - Math.exp(-k * dt);
  // la goutte flotte, et s'éclaire quand on s'en approche
  const v = indiceVu();
  if (scene === 'atelier' || scene === 'eau') {
    // la page ou la vue ont changé : elle garde sa place à l'écran
    const cle = v && [W_, H_, CT.x, CT.z, CT.sh, CT.shx].join();
    if (cle && cle !== PS.cle) {
      PS.cle = cle;
      placerIndice();
    }
    ORI.al += ((v ? 1 : 0) - ORI.al) * f(v ? 0.8 : 7);
    // presque noire ; toutes les neuf secondes, un éclat de couleur la trahit
    ORI.ecC = PS.surI ? 0.95 : 0.1 + 0.6 * ss(0.9, 1, Math.sin(T * 0.7));
  } else if (PS.etape === 'main' || PS.etape === 'goutte') ORI.al += (1 - ORI.al) * f(6);
  else if (!auPasse()) ORI.al = 0;
  ORI.ec += (ORI.ecC - ORI.ec) * f(3.4);
  ORI.tn = (ORI.tn + ORI.ou * 0.9 * dt) % (2 * PI);
  if (ORI.al > 0.01 && !ORI.fond) ORI.P[1] = (ORI.y0 ?? ORI.P[1]) + (calme ? 0 : Math.sin(T * 0.9) * 0.05 * (0.6 + ORI.R));
  pencher();
  vivreBoutons(dt);
  if (!auPasse()) return;
  if (BLOCS.L.length && PS.etape === 'voyage') {
    BLOCS.t += dt;
    if (BLOCS.t > BLOCS.fin + 0.12 && !jeuE.classList.contains('in')) allumerEcran();
  }
  // le jour s'éteint quand il nous emmène
  if (PS.soi != null) LUM.soi += (PS.soi - LUM.soi) * f(5);
  if (PS.lueC) PS.lue = (PS.lue || [0, 0, 0]).map((c, i) => c + (PS.lueC[i] - c) * f(5));
  vivreJeu(dt);
  tenirT(dt);
  suivreMusique();
}
function dessinerJeu() {
  montrerRejouer(); // voir trouvaille.js
  poserIndice();
  poserAnnees();
  if (!auPasse() || !PS.J) return;
  if (PS.neuf) peindre();
  poserEcran();
}
/* ce que l'eau reflète : voir FLIEU */
const refletJeu = () => {
  if (!auPasse() || !PS.J || !PS.r || !V.tj || !jeuE.classList.contains('in')) return { jo: 0 };
  return {
    jo: (1 - (PS.jour || 0)) * (PS.etape === 'fin' ? 0.5 : 1),
    ...ecranMonde(),
    jc: PS.lue || [0.3, 0.3, 0.7],
    TJ: V.tj,
  };
};

/* ---- les boutons d'ici : le même verre que la barre du chat, le même ressort ---- */
const GV = {
  ink: 0,
  b: null, // le dernier bouton touché : l'encre monte en lui
  // deux groupes, en haut et en bas de la page : le verre ne se calcule que là
  G: [[$('annuler'), $('present'), $('pauseT')], [$('passer'), $('rejouer'), ...document.querySelectorAll('#manette button')]].map((l) =>
    l.map((e) => ({ e, k: nb(0), p: nb(0), x: 0, y: 0, L: 0, H: 0, r: 0, sur: 0, surC: 0, vu: false, cle: '' })),
  ),
  // ce qu'on voit, selon le moment
  vu(e) {
    const c = (n) => body.classList.contains(n);
    return e.id === 'annuler'
      ? c('avant')
      : e.id === 'present'
        ? c('enjeu')
        : e.id === 'rejouer'
          ? c('rejoue')
        : e.id === 'passer'
          ? auPasse() && !c('enjeu') && !c('rentre')
          : TACTILE && c('joue') && (e.id === 'pauseT' || !c('parle'));
  },
};
for (const s of GV.G.flat()) {
  s.e.addEventListener('pointerenter', (e) => {
    if (e.pointerType !== 'mouse' || !s.vu) return;
    s.surC = 1;
    s.r = 2;
  });
  s.e.addEventListener('pointerleave', () => (s.surC = 0));
  s.e.addEventListener('pointerdown', () => {
    if (!s.vu) return;
    GV.b = s;
    s.bas = true;
    s.r = 1.6;
  });
}
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, () => GV.G.flat().forEach((s) => (s.bas = false)));
function vivreBoutons(dt) {
  const f = (k) => 1 - Math.exp(-k * dt),
    cle = W_ + ',' + H_;
  for (const s of GV.G.flat()) {
    const v = GV.vu(s.e);
    if (!v && !s.vu && s.k.v < 0.01) {
      s.k.v = s.k.w = 0;
      continue;
    }
    if (v && (!s.vu || s.cle !== cle)) {
      const q = s.e.getBoundingClientRect();
      Object.assign(s, { x: q.left + q.width / 2, y: q.top + q.height / 2, L: q.width, H: q.height, cle });
    }
    s.vu = v;
    if (!v) s.bas = false;
    if (calme) s.k.v = +v;
    else
      for (let i = 0; i < 2; i++) {
        res(s.k, +v, v ? 130 : 220, v ? 15 : 26, dt / 2);
        res(s.p, +!!s.bas, 420, 20, dt / 2);
      }
    s.sur += (s.surC - s.sur) * f(12);
    s.r *= Math.exp(-dt * 4);
  }
  GV.ink += (+!!GV.b?.bas - GV.ink) * f(GV.b?.bas ? 16 : 5);
}
function dessinerBoutons() {
  for (const l of GV.G) {
    const S = l.filter((s) => s.k.v > 0.05 && s.L).sort((a, b) => (b === GV.b) - (a === GV.b));
    if (!S.length) continue;
    const V = Array(24).fill(0),
      R = Array(6).fill(0),
      b = [1e4, 1e4, -1e4, -1e4],
      g = S[0] === GV.b ? GV.ink : 0;
    S.forEach((s, i) => {
      // il naît d'une goutte, s'étire, et s'enfonce sous le doigt
      const w = Math.max(3, (mix(14, s.L, s.k.v) + s.sur * 8 - s.p.v * 7) / 2),
        h = Math.max(3, (mix(10, s.H, s.k.v) + s.sur * 5 - s.p.v * 7) / 2);
      V.splice(i * 4, 4, s.x, s.y, w, h);
      R[i] = s.r;
      b[0] = Math.min(b[0], s.x - w);
      b[1] = Math.min(b[1], s.y - h);
      b[2] = Math.max(b[2], s.x + w);
      b[3] = Math.max(b[3], s.y + h);
    });
    verser(V, R, Array(16).fill(0), b, { gi: [S[0].x, S[0].y, 0, 0], fus: 15, encre: g * 0.8, foc: g * 0.7 });
  }
}

/* ---- jouer : au clavier, à la souris, et au doigt avec quatre boutons ---- */
addEventListener('keydown', (e) => {
  if (!auPasse() || e.ctrlKey || e.metaKey || e.altKey) return;
  const k = { ArrowLeft: 'gauche', ArrowRight: 'droite', ArrowDown: 'bas', ArrowUp: 'tourne' }[e.key];
  if (k) {
    e.preventDefault();
    return jouerT(k);
  }
  if (e.key === 'Escape' && body.classList.contains('avant')) return annulerPasse();
  if (PS.etape !== 'jeu') return;
  if (e.key === 'Escape') return PS.menu ? quitter_() : pauseT();
  // Entrée : le premier bouton du menu, sauf si l'on est sur un vrai bouton de la page
  if ((e.key === 'Enter' || e.key === ' ') && PS.menu && !e.target.closest?.('button')) {
    e.preventDefault();
    choisirT(PS.sur || (PS.menu === 'pause' && !PS.J.fini ? 'reprendre' : 'commencer'));
  }
});
const boutonSous = (e) => {
  const r = ecrE.getBoundingClientRect(),
    p = portrait(),
    [L_, H] = TAILLE_T(p),
    x = ((e.clientX - r.left) / r.width) * L_,
    y = ((e.clientY - r.top) / r.height) * H;
  return PS.menu ? menuT(PS.menu, p).find((b) => x > b.x && x < b.x + b.w && y > b.y && y < b.y + b.h)?.id || '' : '';
};
ecrE.addEventListener('pointermove', (e) => {
  const s = boutonSous(e);
  if (s === PS.sur) return;
  PS.sur = s;
  PS.neuf = true;
  ecrE.style.cursor = s ? 'pointer' : '';
});
ecrE.addEventListener('pointerleave', () => {
  if (PS.sur) Object.assign(PS, { sur: '', neuf: true });
});
ecrE.addEventListener('click', (e) => {
  const s = boutonSous(e);
  if (s) choisirT(s);
});
/* un bouton qu'on garde enfoncé répète, comme une touche */
let tenu = null;
const lacherT = () => {
  tenu?.b.classList.remove('bas');
  tenu = null;
};
for (const b of document.querySelectorAll('#manette button')) {
  const k = b.dataset.t;
  b.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    lacherT();
    tenu = { b, k, t: 0.24, id: e.pointerId };
    b.classList.add('bas');
    jouerT(k);
  });
  b.addEventListener('click', (e) => e.detail === 0 && jouerT(k)); // au clavier, ou avec un lecteur d'écran
  b.addEventListener('contextmenu', (e) => e.preventDefault());
}
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, (e) => tenu?.id === e.pointerId && lacherT());
function tenirT(dt) {
  if (!tenu || tenu.k === 'tourne') return;
  tenu.t -= dt;
  if (tenu.t > 0) return;
  tenu.t = tenu.k === 'bas' ? 0.05 : 0.085;
  jouerT(tenu.k);
}
$('pauseT').onclick = () => pauseT();
$('present').onclick = () => (PS.dit || !PS.joue || PS.parle ? revenirAuPresent() : quitter_());
document.addEventListener('visibilitychange', () => document.hidden && auPasse() && pauseT());
/* la page change de taille : tout se replace */
function cadrerPasse() {
  if (!auPasse()) return;
  if (PS.etape === 'goutte') return void Object.assign(CT, cadreGoutte());
  if (PS.etape !== 'jeu' && PS.etape !== 'voyage') return;
  const k = cadreEcran();
  if (PS.etape === 'jeu') {
    Object.assign(CT, k);
    Object.assign(C, k);
    for (const q in CV) CV[q] = 0;
    const q = placeSpectateur();
    Object.assign(E, { x: q.x, z: q.z, hkc: q.h });
  }
  PS.neuf = true;
  PS.tr = '';
}

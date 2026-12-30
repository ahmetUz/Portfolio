/* ================= LES SCULPTURES : une par projet =================
   Dans le tunnel, chacune attend sous sa goutte, les pieds dans l'eau, l'une derrière l'autre jusqu'à la lumière.
   Quand on ouvre une carte, celle du projet replonge et ressort à côté.
   fo, dans src/contenu.js, dit laquelle : 11 un cadeau, 12 des panneaux, 13 une commode, 14 un parapluie.
   De 1 à 10, ce sont les formes qu'il prend lui-même (maison, oiseau, arbre...). Au bout, « Votre problème » est une étoile : voir montree().
   Chacune mesure environ 2,3 de haut, socle compris, et tient dans un cylindre de 0,95 de rayon.
   On peut les toucher : voir amuser(), plus bas */
/* sous Windows, tout se mesure au même endroit, comme pour lui : voir « Windows » dans shaders.js */
const SCU_OMBRE = `float ombre(vec3 p, vec3 l, float m) {
  float r = 1., t = .05;
  for(int i = 0;i<8;i++) {
    float d = tout(p+l*t);
    r = min(r, 7.*d/t);
    t += clamp(d, .05, .5);
    if(r<.02||t>min(m, 2.6*fs))break;
  }
  return clamp(r, 0., 1.);
}
`;
const SCU_MARCHE = `  bool hit = false;
  for(int i = 0;i<64;i++) {
    float d = tout(ro+rd*t);
    if(d<px*t*.5) {
      hit = true;
      break;
    }
    float e = d/(t*px);
    if(e<mn) {
      mn = e;
      tm = t;
    }
    t += max(d*.92, px*t*.4);
    if(t>tf)break;
  }
  float al = 1.;
  if(!hit) {
    if(mn>1.1)discard;
    t = tm;
    al = 1.-smoothstep(0., 1.1, mn);
  }
  vec3 P = ro+rd*t, v = -rd, n = vec3(0.);
  gl_FragDepth = clamp(.5*(1.002-.2/max(cam.z-P.z, .02))+.5, 0., 1.);
  float ep = max(.004, px*t*.8);
  for(int i = zero;i<4;i++) {
    vec3 k = .5773*(2.*vec3(float(((i+3)>>1)&1), float((i>>1)&1), float(i&1))-1.);
    n += k*tout(P+k*ep);
  }
  n = normalize(n);
  tout(P);
  float m = ma_, ao = mix(.35, 1., clamp(tout(P+n*.10*fs)/(.10*fs), 0., 1.)*.5+clamp(tout(P+n*.32*fs)/(.32*fs), 0., 1.)*.5);
`;
const SCU_MARCHE_DX = `  // ph : 0, le rayon avance ; 1, il revient au bord ; 2 à 5, la normale ; 6 et 7, le creux ; à partir de 8, l'ombre
  int ph = 0;
  bool hit = false;
  float al = 1., m = 0., e = 0., cr = 0., r = 1., s = .05, ld = 1.;
  vec3 P = ro, v = -rd, n = vec3(0.), k = vec3(0.), lv = vec3(0., 1., 0.);
  for(int i = zero;i<80;i++) {
    if(ph==0&&(i>63||t>tf)) {
      if(mn>1.1)break;
      t = tm;
      ph = 1;
    }
    if(ph>1&&ph<6)k = .5773*(2.*vec3(float(((ph+1)>>1)&1), float(((ph-2)>>1)&1), float(ph&1))-1.);
    float q = (ph==6?.10:.32)*fs, d = tout(ph<2?ro+rd*t:ph<6?P+k*e:ph<8?P+n*q:P+n*.04+lv*s);
    if(ph<2) {
      if(ph==1||d<px*t*.5) {
        hit = true;
        P = ro+rd*t;
        m = ma_;
        e = max(.004, px*t*.8);
        if(ph==1)al = 1.-smoothstep(0., 1.1, mn);
        ph = 2;
      } else {
        float w = d/(t*px);
        if(w<mn) {
          mn = w;
          tm = t;
        }
        t += max(d*.92, px*t*.4);
      }
    } else if(ph<6) {
      n += k*d;
      if(++ph==6)n = normalize(n);
    } else if(ph<8) {
      cr += clamp(d/q, 0., 1.)*.5;
      if(++ph==8) {
        lv = lpo-P;
        ld = length(lv);
        lv /= ld;
        if(dot(n, lv)+.30<.0026)r = 0.;
        if(r<.02||lamp*34./(10.+ld*ld*1.05)*smoothstep(-.05, .50, dot(-lv, ldi))<=.01)break;
      }
    } else {
      r = min(r, 7.*d/s);
      s += clamp(d, .05, .5);
      if(r<.02||s>min(ld, 2.6*fs)||++ph>15)break;
    }
  }
  if(!hit)discard;
  so_ = clamp(r, 0., 1.);
  gl_FragDepth = clamp(.5*(1.002-.2/max(cam.z-P.z, .02))+.5, 0., 1.);
  float ao = mix(.35, 1., cr);
`;
const FSCU =
  COM +
  `
uniform vec3 sol, bru, lpo, ldi;
uniform float soi, lamp;
` +
  BRUME +
  FORMES_DE_BASE +
  `
in vec2 uv;
out vec4 o;
uniform vec2 A, sh;
uniform vec3 cam, lo, hi, pos, enc, enb, acc;
uniform vec4 jeu; // on l'a touchée. x : son tour sur elle-même ; y : son saut ; z : étirée ou tassée ; w : son mécanisme, de 0 à 1
uniform float F, mir, px, quan, sepa, haut, amb, plis, remp;
uniform int zero;
// de quoi est faite la pièce la plus proche : 0, marbrée ; 1, d'une seule couleur ; 2, le socle
float ma_ = 0.;
float cadeau(vec3 p, out float e) {
  float l = .02+.07*(.5+.5*sin(ft*1.1))+.40*jeu.w; // touchée, son couvercle s'envole
  float d = bte(p-vec3(0., .46, 0.), vec3(.52, .46, .52), .06);
  vec3 q = p-vec3(0., 1.02+l, 0.);
  q.xy += vec2(-q.y, q.x)*.20*jeu.w;
  d = min(d, bte(q, vec3(.60, .12, .60), .05));
  e = min(bte(p-vec3(0., .46, 0.), vec3(.115, .465, .555), .02), bte(p-vec3(0., .46, 0.), vec3(.555, .465, .115), .02));
  e = min(e, min(bte(q, vec3(.115, .145, .635), .025), bte(q, vec3(.635, .145, .115), .025)));
  // le noeud : deux boucles, et deux bouts qui retombent
  q.y -= .15;
  q.x = abs(q.x);
  e = min(e, cap(q, vec3(.06, .03, .06), vec3(.40, .02, .46), .045, .06));
  e = min(e, ell(q-vec3(0., .05, 0.), vec3(.12, .10, .13)));
  q -= vec3(.27, .19, 0.);
  q.xy = mat2(.853, -.522, .522, .853)*q.xy;
  float r = length(q.xy*vec2(.85, 1.35))-.235;
  e = min(e, (length(vec2(r, max(abs(q.z)-.08, 0.)))-.045)*.74);
  return d;
}
float panneaux(vec3 p, out float e) {
  e = min(cap(p, vec3(0., -.1, 0.), vec3(0., 1.66, 0.), .075, .06), length(p-vec3(0., 1.76, 0.))-.12);
  float d = 9.;
  for(int i = 0;i<3;i++) {
    float f = float(i), a = (i==0?.34:i==1?-.42:.16)+.07*sin(ft*.9+f*2.)-(i==1?2.*jeu.x:0.), L = .70-.07*f, h = .165; // touchés, ils tournent chacun dans leur sens
    vec3 q = p-vec3(0., 1.40-.42*f, 0.);
    q.xz = mat2(cos(a), -sin(a), sin(a), cos(a))*q.xz;
    if(i==1)q.x = -q.x;
    q -= vec3(.12, 0., .085);
    float b = max(abs(q.y)-h, max(-q.x-L*.78, (q.x-L+abs(q.y)*1.15)*.656));
    d = min(d, sM(b, abs(q.z)-.05, .05)-.012);
  }
  return d;
}
float commode(vec3 p, out float e) {
  float d = bte(p-vec3(0., .86, 0.), vec3(.58, .64, .36), .05);
  d = min(d, cap(vec3(abs(p.x)-.46, p.y, abs(p.z)-.25), vec3(0., -.05, 0.), vec3(-.02, .26, 0.), .05, .075));
  e = bte(p-vec3(0., 1.54, 0.), vec3(.66, .055, .44), .04);
  for(int i = 0;i<3;i++) {
    float f = float(i), t = .5+.5*sin(ft*.6+f*2.1), u = mix(.07+.36*t*t, .45, clamp(jeu.w*1.5-.25*f, 0., 1.)), y = .46+.40*f; // touchée, elle ouvre tous ses tiroirs
    d = min(d, bte(p-vec3(0., y, .06+u), vec3(.51, .168, .31), .035));
    e = min(e, length(vec3(abs(p.x)-.21, p.y-y, p.z-.42-u))-.058);
  }
  return d;
}
float parapluie(vec3 p, out float e) {
  e = 9.;
  // les marchés montent et descendent, à l'abri
  for(int i = 0;i<4;i++) {
    float f = float(i), h = .30+.13*f+.10*sin(ft*1.2+f*1.9)+.20*jeu.w;
    e = min(e, bte(p-vec3(-.51+.34*f, h*.5, 0.), vec3(.125, h*.5+.03, .16), .035));
  }
  float a = .10+.03*sin(ft*.8);
  p.xy = mat2(cos(a), -sin(a), sin(a), cos(a))*p.xy;
  e = min(e, min(cap(p, vec3(0., -.1, 0.), vec3(0., 1.75, 0.), .040, .035), cap(p, vec3(0., 1.74, 0.), vec3(0., 1.96, 0.), .055, .012)));
  vec3 q = p-vec3(0., 1.00, 0.);
  float t = atan(q.z, q.x), l = length(q*vec3(1., 1.15, 1.));
  return max(abs(l-.92-.014*cos(t*8.))-.022, (.05+.10*abs(sin(t*4.))-q.y)*.8)*.86;
}
float sculpture(vec3 p) {
  float ha_ = .5*jeu.y+.25*jeu.w, lo_ = length(p-vec3(0., 1.15+ha_, 0.))-1.55-ha_;
  if(lo_>.4) {
    ma_ = 0.;
    return lo_;
  }
  vec2 c = vec2(length(p.xz)-.74, abs(p.y-.12)-.16);
  float so = min(max(c.x, c.y), 0.)+length(max(c, 0.))-.05, d = 9., e = 9.;
  p.y -= .33;
  // touchée, elle quitte son socle, s'étire et se tasse. En hauteur et en largeur à la fois : elle garde son volume
  float la_ = sqrt(jeu.z);
  p = vec3(p.x*la_, (p.y-jeu.y)/jeu.z, p.z*la_);
  if(fo>0&&fo<11) {
    p.xz = mat2(cos(jeu.x), -sin(jeu.x), sin(jeu.x), cos(jeu.x))*p.xz;
    d = forme(p);
  } else if(fo>10) {
    float a = sin(ft*.5)*.26+(fo==11?.52:fo==12?.10:fo==13?-.62:.22);
    a += jeu.x;
    p.xz = mat2(cos(a), -sin(a), sin(a), cos(a))*p.xz;
    d = fo==11?cadeau(p, e):fo==12?panneaux(p, e):fo==13?commode(p, e):parapluie(p, e);
  }
  la_ = min(jeu.z, 1./la_);
  d *= la_;
  e *= la_;
  ma_ = so<min(d, e)?2.:e<d?1.:0.;
  return min(so, min(d, e));
}
// là où elle sort de l'eau, elle s'évase un peu
float tout(vec3 P) {
  float d = sculpture((P-fc)/fs)*fs;
  return d<.5?sm(d, P.y+.05+2.4*max(d-.10, 0.), .16):d;
}
${DX ? OMBRE_DX : SCU_OMBRE}${ECLAIRAGE}void main() {
  vec2 p = (uv*2.-1.)*A;
  vec3 rd = normalize(vec3(p+sh, -F)), ro = cam;
  float tf = rd.y<-1e-4?-cam.y/rd.y:1e4, t0 = .05;
  if(mir>.5) {
    if(rd.y>-1e-4)discard;
    ro.y = -ro.y;
    rd.y = -rd.y;
    t0 = tf;
    tf = 1e4;
  }
  vec3 a_ = (lo-ro)/rd, b_ = (hi-ro)/rd, mi = min(a_, b_), mx = max(a_, b_);
  float t = max(t0, max(mi.x, max(mi.y, mi.z))), tm, mn = 9.;
  tf = min(tf, min(mx.x, min(mx.y, mx.z)));
  if(t>tf)discard;
  tm = t;
${DX ? SCU_MARCHE_DX : SCU_MARCHE}  vec3 q = (P-fc)/fs, a = m>1.5?vec3(.94, .935, .92)*(.93+.10*vn(q*5.)):m>.5?acc:lait(pos*vec3(1., 0., 1.)+q*2.1+vec3(0., .4, 0.), 1.);
  vec3 c = eclaire(P, n, v, a, m>.5?.85:.65, ao, m>1.5?.75:.45);
  c *= mix(1., .72, exp(-max(P.y, 0.)*5.));
  c = mix(c, brume(rd), clamp(1.-exp(-t*.0125)+.16*exp(-max(P.y, 0.)*1.1)*smoothstep(4., 14., t), 0., 1.));
  o = vec4(ton(c)*al, al);
}
`;

/* ---- où elles se tiennent ----
   g : de 0, sous l'eau, à 1, debout ; c : à côté d'une carte plutôt que dans le tunnel ; P : ses pieds ; s : sa taille ;
   A : où elle était à l'image d'avant, pour que ses contours restent nets quand elle bouge ; sur : la souris est dessus ; jeu : voir amuser() */
const enSculpture = (g) => ({ g, v: nb(), c: false, P: [0, -9, -1], s: 1, A: null, mouille: false, sur: 0, jeu: { t: nb(), but: 0, y: nb(), z: nb(1), w: nb(), reste: 0, av: 0 } }),
  SCU = ETAPES.map(enSculpture);
/* sa file dans le tunnel, un peu à gauche, un peu à droite : de n'importe où, on voit les suivantes. La première vient à sa place */
function fileX(g, u) {
  const p = portrait(),
    l = (p ? -1.1 : 0) + (g.j % 2 ? -1 : 1) * (p ? mix(0.15, 0.6, clamp(u - 1)) : mix(0.3, 0.9, clamp(u - 1)));
  return mix(g.noir ? VOY.sxn : VOY.sx, l, ss(0, 1, u));
}
function sculpter(dt) {
  vivreLeModele(dt);
  for (const S of SCU) {
    vivreSculpture(S, dt);
    const { g, v } = S,
      u = g.j - VOY.p,
      carte = VOY.carte === g.id;
    if (g.noir && !calme && etoileAuBout()) {
      // la souris arrive dessus, et elle saute ; sinon, elle fait un tour toute seule de temps en temps
      const sur = g === surv;
      if (sur && !S.touchee) bondir(S, 0.8);
      S.touchee = sur;
      S.seule = S.jeu.but || Math.abs(u) > 0.3 || vue !== 'projets' ? 0 : (S.seule || 0) + dt;
      if (S.seule > 4.5) bondir(S, 0.62);
    }
    let but;
    if (S.c !== carte) {
      // elle replonge d'abord, puis change de place
      but = 0;
      if (v.v < 0.03) {
        S.c = carte;
        S.A = null;
      }
    } else if (carte) but = !SCU.some((o) => o !== S && o.c && o.v.v > 0.15) && E.fg.v < 0.15; // la précédente d'abord
    else but = vue === 'projets' && scene === 'atelier' && !L.id && !g.cache && !(g.nait > 0);
    if (calme) v.v = +but;
    else if (but) res(v, 1, S.c ? 46 : 34, S.c ? 7.4 : 8.6, dt);
    else res(v, 0, S.c ? 144 : 60, S.c ? 24 : 15, dt);
    v.v = Math.max(0, v.v);
    if (S.c) {
      // sur un téléphone, elle est posée sur la carte : elle monte et retombe avec elle
      const h = Math.min(1, v.v),
        pose = E.fc[1] > 1 ? (1 - E.gp.v) * 2.02 * E.bh[1] : 0;
      S.s = 0.88 * E.fs.v * (0.25 + 0.75 * v.v) * (1 + 0.04 * S.sur);
      S.P = [E.fc[0], E.fc[1] - pose - (1 - h) * 1.2 * E.fsc, E.fc[2] - (1 - h) * E.recul];
      S.vu = v.v > 0.02;
      continue;
    }
    // celle qu'on dépasse replonge ; celles qui arrivent au loin sortent de l'eau
    const h = v.v * ss(-0.5, -0.06, u) * ss(5.4, 4.6, u),
      x = fileX(g, u),
      z = -1 - PAS * u;
    S.s = VOY.ss * (1 + 0.04 * S.sur);
    S.P = [x, Math.min(0.03, (h - 1) * 2.45 * S.s), z];
    S.vu = h > 0.02 && u > -0.6 && u < 5.4;
    const m = h > 0.12;
    if (m !== S.mouille) {
      S.mouille = m;
      if (Math.abs(u) < 1.6 && scene === 'atelier') {
        onde(x, z, 0.8 * S.s + 0.2, m ? 17 : -13);
        if (Math.abs(u) < 0.6) {
          sPlouf(0.08);
          if (m) gouttes(2, [x, 0.2, z], 0.6);
        }
      }
    }
  }
}
/* au bout des projets, « Votre problème » est l'étoile de l'atelier : ce que devient un projet. Elle a les quatre couleurs des étapes (voir etabli.js).
   Tant que son programme n'est pas prêt, c'est une goutte noire au-dessus d'un socle vide */
const etoileAuBout = () => chauds && !!P[progOutil(20)],
  montree = (S) => (S.g.noir && etoileAuBout() ? ETAB.E.g : S.g);
/* les plus lointaines d'abord ; devant : celles qui sont entre lui et nous. Lui se dessine entre les deux */
const visiblesScu = () =>
  [...SCU, ...ETAB.O, ETAB.E, ETAB.B]
    .filter((S) => S.vu && S.P[2] < C.z - 1.4)
    .sort((a, b) => a.P[2] - b.P[2])
    .slice(-5);
/* leurs programmes : un seul pour toutes, ou un par sculpture sous Windows, qui les prépare bien plus vite ainsi */
const laquelle = (g) => (g.noir ? 0 : g.fo),
  progScu = (g) => (g.outil ? progOutil(g.fo) : DX || g.jeu ? 'scu' + laquelle(g) : 'scu'), // le Tetris a toujours le sien, à part : voir trouvaille.js
  SCULPTEES = () => (DX ? ETAPES.filter((g) => !g.jeu).map((g) => [progScu(g), seule(FSCU, laquelle(g))]) : [['scu', FSCU]]);
function dessinerSculptures(U0, UE, mir, h, devant) {
  for (const S of visiblesScu()) {
    if ((S.g.outil || S.P[2] > (S.c ? 9 : E.z)) !== devant) continue; // un outil passe toujours après les petits : on les voit à travers la loupe
    const [x, y, z] = S.P,
      s = S.s,
      J = S.jeu,
      r = 1.04 * s * Math.max(1, 1 / Math.sqrt(J.z.v)),
      lo = [x - r, Math.max(-0.05, y), z - r],
      hi = [x + r, y + (2.42 * Math.max(1, J.z.v) + J.y.v + 0.5 * J.w.v) * s, z + r],
      cad = boite(lo, hi, mir);
    if (hi[1] < 0 || cad[2] <= cad[0] || cad[3] <= cad[1]) continue;
    const g = montree(S);
    if (!P[progScu(g)]) continue; // elle se prépare encore
    uni(progScu(g), U0, {
      mir,
      cad,
      lo,
      hi,
      px: 2 / (h * C.F),
      fc: S.P,
      fs: s,
      fo: laquelle(g),
      ft: T + J.av,
      jeu: [2 * PI * J.t.v, J.y.v, J.z.v, J.w.v],
      pos: [x, 0, z],
      enc: g.enc,
      enb: g.enb,
      acc: g.acc || g.enb,
      ...(g.acc2 && { acc2: g.acc2 }),
      quan: S.q ?? 1,
      mn_: S.mn || 0,
      hr_: S.hr || 0,
      sepa: 0.5,
      haut: 5.6,
      plis: 0.6,
      amb: 1,
      soi: UE.soi,
      zero: 0,
      ...(g.fo > 19 && encresDe(S)), // la boule et l'étoile : voir etabli.js
    });
    carre(progScu(g));
  }
}
/* de combien chacune a bougé depuis l'image d'avant, et les petits avec elles (voir etabli.js) */
function sculpturesMobiles() {
  const st = new Float32Array(40),
    sd = new Float32Array(30);
  let n = 0;
  const suivre_ = (S, p) => {
    if (S.vu && p[2] < C.z - 1.4 && n < 10) {
      st.set(p, n * 4);
      if (S.A) sd.set([0, 1, 2].map((i) => p[i] - S.A[i]), n * 3);
      n++;
    }
    S.A = S.vu ? p : null;
  };
  for (const S of SCU) suivre_(S, [S.P[0], S.P[1] + S.jeu.y.v * S.s, S.P[2], S.s]);
  for (const S of [...ETAB.O, ETAB.E, ETAB.B]) suivre_(S, [S.P[0], S.P[1] + S.jeu.y.v * S.s, S.P[2], S.s]);
  for (const Q of ETAB.P) suivre_(Q, [Q.X[0].v, Q.X[1].v + Q.saut.v, Q.X[2].v, 1.32 * Q.h.v]);
  return { st, sd, nst: n };
}

/* ---- on les touche ----
   Une sculpture qu'on touche saute de son socle en faisant un tour, et son mécanisme s'emballe : le couvercle du cadeau s'envole, les tiroirs
   s'ouvrent, les panneaux tournent, les marchés montent. Quelques gouttes de son encre jaillissent, et lui la regarde. Encore, c'est un tour de plus.
   jeu : t, où elle en est de son tour, et but, celui où elle s'arrête ; y, son saut ; z, étirée ou tassée ; w, son mécanisme, ouvert tant qu'il reste du temps ;
   av : le temps passe plus vite pour elle, et elle le garde */
const AMUSE = { t: 0, ou: null }, // il regarde ce qu'on vient de toucher
  // celle qu'il modèle lui-même à côté d'une carte (l'horloge, le 42...) : elle fait partie de lui, voir forme_() dans corps.js
  MODELE = { reste: 0, w: nb(), av: 0 };
/* celle qui est sous ce point de l'écran, la plus proche d'abord. null : aucune */
function sculptureSous(q) {
  let r = null;
  const voir = (S, [x, y, z], s) => {
    const a = pj([x, Math.max(0, y), z]),
      b = pj([x, y + 2.3 * s, z]);
    if (a[2] < 1.4 || Math.abs(q[0] - a[0]) > (0.82 * s * C.F) / a[2] || q[1] < a[1] - 0.02 || q[1] > b[1]) return;
    if (!r || a[2] < r.d) r = { S, d: a[2] };
  };
  for (const S of SCU) if (S.vu && S.v.v > 0.5) voir(S, S.P, S.s);
  if (ETAB.E.v.v > 0.5) voir(ETAB.E, ETAB.E.P, ETAB.E.s); // l'étoile, à côté du résumé d'un projet : voir etabli.js
  if (L.id && E.fg.v > 0.6) voir(MODELE, E.fc, E.fs.v);
  return r?.S || null;
}
/* on peut les toucher dans le tunnel, et à côté d'une carte ouverte */
const jouable = () => (enVoyage() || (L.genre === 'fiche' && !L.occ && $('texte').hidden && scene === 'atelier') ? sculptureSous(ptr) : null);
function amuser(S) {
  const lui = S === MODELE,
    g = lui ? L.R.g : montree(S),
    ou = () => (lui ? E.fc : S.P),
    s = () => (lui ? E.fs.v : S.s);
  repos = 0;
  Object.assign(AMUSE, { t: 1.3, ou: () => [ou()[0], ou()[1] + 1.2 * s(), ou()[2] + 1.2] });
  E.nb = Math.min(E.nb, 0.2);
  E.saut.w += 1.4;
  sGoutte(460, 0.14);
  [0, 2, 4, 7].forEach((k, i) => sNote(g.n + k, 0.05, 0.06 + i * 0.075, 1.3));
  (lui ? MODELE : S.jeu).reste = 0.7;
  if (lui && E.fo === 7) reglerHorloge(Math.floor(E.heure_ ?? 10), Math.round(((E.heure_ ?? 10) % 1) * 60)); // un tour de cadran
  if (calme) return;
  if (lui) {
    // elle s'enfonce, et ressort d'un bond
    E.fg.w -= 3.6;
    E.agit = Math.max(E.agit, 0.5);
    onde(E.fc[0], E.fc[2] + 1, 0.9, 10);
  } else {
    bondir(S);
  }
  apres(lui ? 0.3 : 0.12, () => jaillir([ou()[0], ou()[1] + 1.45 * s(), ou()[2]], g, s()));
}
/* elle se ramasse, puis bondit en faisant un tour. h : jusqu'où */
function bondir(S, h = 1) {
  const J = S.jeu;
  J.but++;
  J.z.w -= 3.4 * h;
  apres(0.09, () => {
    J.y.w = Math.max(J.y.w, 3.1 * h);
    J.z.w += 4.6 * h;
  });
}
/* des gouttes de son encre jaillissent, et retombent dans l'eau. L'étoile a les encres des quatre étapes */
function jaillir([x, y, z], g, s) {
  for (let i = 0; i < 7; i++) {
    const a = (i + rnd() * 0.7) * 0.9,
      e = g.fo === 20 ? ATELIER.etapes[i % 4] : g,
      k = i % 3 ? [e.enc, e.enb] : [e.enb, e.enc];
    AV.push({
      P: [x + 0.2 * Math.cos(a) * s, y + rr(-0.2, 0.1) * s, z + 0.2 * Math.sin(a) * s], // elles partent du dedans : on les voit sortir
      V: [Math.cos(a) * rr(0.9, 2) * s, rr(3.4, 5.4), (0.4 + 0.8 * Math.sin(a)) * rr(0.4, 1)],
      r: rr(0.055, 0.115) * s,
      enc: [...k[0]],
      enb: [...k[1]],
      ph: rnd() * 9,
      e: [0, 0],
      m: 'pluie',
      prof: 1, // à leur vraie distance : elle peut les cacher
    });
  }
}
function vivreSculpture(S, dt) {
  const J = S.jeu,
    { t, y, z, w } = J;
  S.sur += ((SURVOL.scu === S || (S.g.noir && S.g === surv) ? 1 : 0) - S.sur) * (1 - Math.exp(-dt * 10));
  if (!J.but && !J.reste && w.v < 0.001 && !y.w && !y.v && Math.abs(z.v - 1) < 0.001) return;
  J.reste = Math.max(0, J.reste - dt);
  J.av += 3.5 * w.v * dt;
  res(w, J.reste ? 1 : 0, 90, 13, dt);
  w.v = Math.max(0, w.v);
  res(t, J.but, 27, 7.4, dt);
  if (y.v > 0 || y.w > 0) {
    y.w -= 12.5 * dt;
    y.v += y.w * dt;
    if (y.v <= 0) {
      // elle retombe sur son socle, et s'écrase un peu
      if (y.w < -1.5) {
        z.w -= 3.6;
        sGoutte(190, 0.12);
        if (S.P[1] < 0.3) onde(S.P[0], S.P[2], S.s + 0.2, 13);
      }
      y.v = y.w = 0;
    }
  }
  res(z, 1 + 0.045 * Math.min(3, Math.abs(y.w)), 250, 13, dt);
  z.v = clamp(z.v, 0.74, 1.3);
  if (Math.abs(t.v - J.but) < 0.002 && Math.abs(t.w) < 0.02) Object.assign(J, { but: 0, t: nb() }); // un tour complet : elle est revenue de face
}
function vivreLeModele(dt) {
  if (AMUSE.t > 0) AMUSE.t -= dt;
  MODELE.reste = Math.max(0, MODELE.reste - dt);
  res(MODELE.w, MODELE.reste ? 1 : 0, 90, 13, dt);
  MODELE.av += 5 * Math.max(0, MODELE.w.v) * dt;
}

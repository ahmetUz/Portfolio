/* ================= LES SCULPTURES : une par projet =================
   Dans le tunnel, chacune attend sous sa goutte, les pieds dans l'eau, l'une derrière l'autre jusqu'à la lumière.
   Quand on ouvre une carte, celle du projet replonge et ressort à côté.
   fo, dans src/contenu.js, dit laquelle : 11 un cadeau, 12 des panneaux, 13 une commode, 14 un parapluie.
   De 1 à 10, ce sont les formes qu'il prend lui-même (maison, oiseau, arbre...). La goutte noire, elle, attend sur un socle vide.
   Chacune mesure environ 2,3 de haut, socle compris, et tient dans un cylindre de 0,95 de rayon */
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
uniform float F, mir, px, quan, sepa, haut, amb, plis, remp;
uniform int zero;
// de quoi est faite la pièce la plus proche : 0, marbrée ; 1, d'une seule couleur ; 2, le socle
float ma_ = 0.;
float cadeau(vec3 p, out float e) {
  float l = .02+.07*(.5+.5*sin(ft*1.1));
  float d = bte(p-vec3(0., .46, 0.), vec3(.52, .46, .52), .06);
  vec3 q = p-vec3(0., 1.02+l, 0.);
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
    float f = float(i), a = (i==0?.34:i==1?-.42:.16)+.07*sin(ft*.9+f*2.), L = .70-.07*f, h = .165;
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
    float f = float(i), t = .5+.5*sin(ft*.6+f*2.1), u = .07+.36*t*t, y = .46+.40*f;
    d = min(d, bte(p-vec3(0., y, .06+u), vec3(.51, .168, .31), .035));
    e = min(e, length(vec3(abs(p.x)-.21, p.y-y, p.z-.42-u))-.058);
  }
  return d;
}
float parapluie(vec3 p, out float e) {
  e = 9.;
  // les marchés montent et descendent, à l'abri
  for(int i = 0;i<4;i++) {
    float f = float(i), h = .30+.13*f+.10*sin(ft*1.2+f*1.9);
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
  float lo_ = length(p-vec3(0., 1.15, 0.))-1.55;
  if(lo_>.4) {
    ma_ = 0.;
    return lo_;
  }
  vec2 c = vec2(length(p.xz)-.74, abs(p.y-.12)-.16);
  float so = min(max(c.x, c.y), 0.)+length(max(c, 0.))-.05, d = 9., e = 9.;
  p.y -= .33;
  if(fo>0&&fo<11)d = forme(p);
  else if(fo>10) {
    float a = sin(ft*.5)*.26+(fo==11?.52:fo==12?.10:fo==13?-.62:.22);
    p.xz = mat2(cos(a), -sin(a), sin(a), cos(a))*p.xz;
    d = fo==11?cadeau(p, e):fo==12?panneaux(p, e):fo==13?commode(p, e):parapluie(p, e);
  }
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
   A : où elle était à l'image d'avant, pour que ses contours restent nets quand elle bouge */
const enSculpture = (g) => ({ g, v: nb(), c: false, P: [0, -9, -1], s: 1, A: null, mouille: false }),
  SCU = ETAPES.map(enSculpture);
/* sa file dans le tunnel, un peu à gauche, un peu à droite : de n'importe où, on voit les suivantes. La première vient à sa place */
function fileX(g, u) {
  const p = portrait(),
    l = (p ? -1.1 : 0) + (g.j % 2 ? -1 : 1) * (p ? mix(0.15, 0.6, clamp(u - 1)) : mix(0.3, 0.9, clamp(u - 1)));
  return mix(g.noir ? VOY.sxn : VOY.sx, l, ss(0, 1, u));
}
function sculpter(dt) {
  for (const S of SCU) {
    const { g, v } = S,
      u = g.j - VOY.p,
      carte = VOY.carte === g.id;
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
      S.s = 0.88 * E.fs.v * (0.25 + 0.75 * v.v);
      S.P = [E.fc[0], E.fc[1] - pose - (1 - h) * 1.2 * E.fsc, E.fc[2] - (1 - h) * E.recul];
      S.vu = v.v > 0.02;
      continue;
    }
    // celle qu'on dépasse replonge ; celles qui arrivent au loin sortent de l'eau
    const h = v.v * ss(-0.5, -0.06, u) * ss(5.4, 4.6, u),
      x = fileX(g, u),
      z = -1 - PAS * u;
    S.s = VOY.ss;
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
      r = 1.04 * s,
      lo = [x - r, Math.max(-0.05, y), z - r],
      hi = [x + r, y + 2.42 * s, z + r],
      cad = boite(lo, hi, mir);
    if (hi[1] < 0 || cad[2] <= cad[0] || cad[3] <= cad[1]) continue;
    const { g } = S;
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
      ft: T,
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
  for (const S of SCU) suivre_(S, [...S.P, S.s]);
  for (const S of [...ETAB.O, ETAB.E, ETAB.B]) suivre_(S, [...S.P, S.s]);
  for (const Q of ETAB.P) suivre_(Q, [Q.X[0].v, Q.X[1].v + Q.saut.v, Q.X[2].v, 1.32 * Q.h.v]);
  return { st, sd, nst: n };
}

/* ================= SHADERS ================= */
const COM = `#version 300 es
precision highp float;
precision highp int;
precision highp sampler2D;
float h1(vec2 p) {
  p = fract(p*vec2(123.34, 456.21));
  p += dot(p, p+45.32);
  return fract(p.x*p.y);
}
// le hasard est tiré d'avance dans une petite image (voir grains() dans gl.js) : une lecture remplace quatre à huit calculs
uniform sampler2D TN;
float ns(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f*f*f*(f*(f*6.-15.)+10.);
  return textureLod(TN, (i+f+.5)/128., 0.).r;
}
float fb(vec2 p) {
  float s = 0., a = .5;
  for(int i = 0;i<4;i++) {
    s += a*ns(p);
    p = mat2(1.6, 1.2, -1.2, 1.6)*p+3.1;
    a *= .5;
  }
  return s;
}
// en volume : chaque étage est la même image décalée de (37, 17), et le vert contient déjà l'étage du dessus
float vn(vec3 p) {
  vec3 i = floor(p), f = fract(p);
  f = f*f*(3.-2.*f);
  vec2 e = textureLod(TN, (i.xy+vec2(37., 17.)*i.z+f.xy+.5)/128., 0.).rg;
  return mix(e.x, e.y, f.z);
}
vec3 ton(vec3 x) {
  x = x*(1.+x*.18)/(1.+x*.42);
  return pow(max(x, 0.), vec3(1./1.55));
}
`;
const VS = `#version 300 es
in vec2 q;
out vec2 uv;
void main() {
  uv = q*.5+.5;
  gl_Position = vec4(q, 0., 1.);
}
`;
/* projection commune : caméra sans rotation, décalage d'objectif (sh) pour monter ou baisser l'horizon */
const PRJ = `
uniform vec3 cam;
uniform vec2 sh;
uniform float F, asp, mir;
vec4 prj(vec3 w) {
  if(mir>.5)w.y = -w.y;
  vec3 v = w-cam;
  float d = max(-v.z, .02);
  return vec4((v.x*F-sh.x*d)/asp, v.y*F-sh.y*d, d*1.002-.2, d);
}
\n
`;

/* ---- le lieu : l'intérieur de l'ordi. Des accolades géantes et des murs de code, qui deviennent les arches d'un tunnel ----
   code : 1 = tout est écrit, 0 = tout est bâti. gra : ce qui reste gravé et luit un peu dans la pierre */
const BRUME = `vec3 brume(vec3 rd) {
  float s = max(-rd.z, 0.);
  return bru*(.42+.30*pow(s, 10.)+1.05*pow(s, 90.))+sol*soi*.16*pow(s, 260.);
}
`;
const LIEU = `
uniform vec3 sol, bru, lpo, ldi;
// avz : les mètres parcourus dans le tunnel, d'un projet à l'autre. Lui et la caméra ne bougent pas : c'est le lieu qui défile
uniform float soi, ecl, meca, lamp, time, large, code, gra, eauC, avz, vieux;
uniform sampler2D TK;
uniform vec4 pt;
const float RA = 7.2;
${BRUME}vec3 encre_(float k) {
  float m = mod(k*2.+1., 7.);
  return m<1.?vec3(1., .44, .15):m<4.?vec3(.86, .86, .93):m<5.?vec3(.46, .36, .95):vec3(.74, .74, .82);
}
// en code, tout est centré à hauteur d'oeil ; en pierre, au ras de l'eau
float cy_() {
  return 3.25*smoothstep(.10, .80, code);
}
float ouvre(float a, float k) {
  float n = 2.+mod(k*3., 5.), sg = mod(k, 2.)*2.-1.;
  float s = a*n+sg*(meca*1.5708+time*.010)*n+k*1.7;
  float R = RA+.46*smoothstep(-.035, .035, cos(s)-.62)-.10*smoothstep(-.03, .03, cos(s*2.+1.)-.90);
  if(code>.001) {
    float c = abs(cos(a)), q = abs(sin(a)), b = 1./pow(pow(c/3.75, 5.)+pow(q/3.15, 5.), .2)+.95*exp(-q*9.)-.16*exp(-pow((q-.30)*7., 2.));
    R = mix(R, b, smoothstep(.0, .75, code));
  }
  return R;
}
// l'épaisseur du trait des accolades : elle s'étale jusqu'à remplir tout l'anneau
float trait(float a) {
  float q = abs(sin(a)), g = smoothstep(.08, .85, code);
  return (.13+.27*smoothstep(.0, .40, q)*smoothstep(1., .60, q))+pow(1.-g, 2.2)*26.;
}
// vieux : dans le passé, le code prend la couleur d'une vieille photo
vec3 jaunir(vec3 c) {
  return mix(c, vec3(1.12, .70, .36)*dot(c, vec3(.38, .44, .18)), vieux);
}
vec3 lignes(vec2 u, float l) {
  return jaunir(textureLod(TK, u, l).rgb);
}
// renvoie la couleur, et la distance (-1 : on a touché l'eau avant)
vec4 decor(vec3 ro, vec3 rd, float tm) {
  if(rd.z>-.02)return vec4(bru*.10, 1e4);
  float iz = 1./rd.z, z0 = floor((ro.z-avz-.4)*.25)*4.+avz, tc = 1e5, cy = code>.001?cy_():0.;
  if(code>.001) {
    // les murs de code s'éloignent quand la pierre prend leur place : l'horizon se dégage peu à peu
    float A = dot(rd.xy, rd.xy)+1e-6, B = dot(ro.xy, rd.xy), m = smoothstep(0., .6, code), D = B*B-A*(dot(ro.xy, ro.xy)-76./max(m*m, 1e-5));
    tc = min((-B+sqrt(max(D, 0.)))/A, 9e3);
  }
  // rm, rx : aucun anneau n'a de matière avant rm, ni (en code) après rx. Un rayon encore au milieu n'en touche aucun :
  // on calcule où il sort de ce tube, et on commence au premier anneau qui peut compter
  float se = smoothstep(.0, .75, code), rm = code>.001?mix(7.05, 2.90, se):7.05, rx = 1e3, tu = 2.35*smoothstep(.10, .80, code);
  if(code>.001)rx = mix(7.75, 4.80, se)+.41+pow(1.-smoothstep(.08, .85, code), 2.2)*26.;
  vec2 o2 = ro.xy-vec2(0., cy);
  float a2 = dot(rd.xy, rd.xy)+1e-6, b2 = dot(o2, rd.xy), c2 = dot(o2, o2)-rm*rm, saut = 0.;
  if(c2<0.)saut = clamp(floor((z0-.62-ro.z-rd.z*(-b2+sqrt(b2*b2-a2*c2))/a2)*.25)+1., 0., 40.);
  z0 -= 4.*saut;
  // cl, vo : un anneau qui arrive au loin se dessine peu à peu, il n'apparaît pas d'un coup
  vec3 cl = vec3(0.);
  float vo = 0.;
  for(int i = 0;i<13;i++) {
    float zk = z0-4.*float(i);
    if(zk<-31.99)break;
    float t = (zk-ro.z)*iz;
    if(t>tm)return vec4(0., 0., 0., -1.);
    if(t>tc)break;
    float k = (avz-zk)*.25+9., lz = large*smoothstep(-3.6, .5, zk);
    vec2 q = ro.xy+rd.xy*t-vec2(0., cy);
    float t2 = (zk-.62-ro.z)*iz, r0 = rm+lz, r1 = rx+lz;
    vec2 q2 = ro.xy+rd.xy*t2-vec2(0., cy);
    vec2 dq = vec2(dot(q, q), dot(q2, q2));
    if(max(dq.x, dq.y)<r0*r0||min(dq.x, dq.y)>r1*r1||max(abs(q.x), abs(q2.x))<tu) {
      if(t2>tm)return vec4(0., 0., 0., -1.);
      continue;
    }
    float r = length(q), a = atan(q.y, q.x), R = ouvre(a, k)+lz, lev = 0., g = smoothstep(.10, .80, code), tr = code>.001?trait(a):1e3;
    if(r<=R) {
      t = (zk-.62-ro.z)*iz;
      if(t>tm)return vec4(0., 0., 0., -1.);
      q = ro.xy+rd.xy*t-vec2(0., cy);
      r = length(q);
      a = atan(q.y, q.x);
      R = ouvre(a, k)+lz;
      if(r<=R||r>R+tr||abs(q.x)<tu)continue;
      lev = 1.;
    }   else if(r>R+tr||abs(q.x)<tu)continue;
    float e = r-R, gg = ns(q*1.1+k*7.)*.6+ns(q*5.3+k*3.)*.4;
    vec3 al = vec3(.050, .051, .056)*(.55+.9*gg);
    float ra = smoothstep(.045, .018, abs(e-.70))+.7*smoothstep(.030, .012, abs(e-1.75))+.5*smoothstep(.05, .02, abs(fract(a*24./6.28318+k*.37)-.5)*r*.262)*smoothstep(.70, .76, e)*step(e, 1.75);
    float bo = smoothstep(.075, .055, length(vec2(e-.36, (fract(a*36./6.28318+k*.5)-.5)*r*.1745)));
    vec3 c = al*(1.-.65*ra)*(bru*2.2+.05)+al*bo*bru*3.;
    c += sol*soi*(lev>.5?.085*(.5+.5*gg):.055*exp(-e*6.)+.012*exp(-e*1.1));
    vec3 w = ro+rd*t, l = lpo-w;
    float d2 = dot(l, l);
    c += al*vec3(1., .95, .87)*lamp*16./(8.+d2*1.4);
    // le code reste gravé dans la pierre, en suivant l'arche
    if(lev<.5&&gra>.001) {
      vec3 tx = lignes(vec2(a*R*.118+k*.31, (e-.86)*.165+k*.173), clamp(log2(t*.11), 0., 5.));
      c += tx*gra*smoothstep(.72, .90, e)*smoothstep(4.6, 1.6, e)*(.55+.45*sin(k*2.1+time*.6));
    }
    if(code>.001) {
      float bd = lev>.5?.55:.45+.55*smoothstep(0., .10, min(e, tr-e));
      vec3 em = jaunir(encre_(k))*bd*mix(1.15, .46, vieux);
      c = mix(c, em, smoothstep(.12, .70, code));
    }
    float f = 1.-exp(-t*.031);
    cl = mix(c, brume(rd), f);
    vo = smoothstep(-32., -28., zk);
    if(vo>.999)return vec4(cl, t);
    break;
  }
  if(vo<.001&&tm<min(tc, (-28.62-ro.z)*iz))return vec4(0., 0., 0., -1.);
  // le jour, tout au bout : une lueur d'abord, qui grandit et devient un soleil à mesure que le code devient pierre
  float leve = 1.;
  vec3 mur = vec3(0.);
  if(code>.001) {
    leve = 1.-smoothstep(0., .55, code);
    // l'eau va jusqu'à l'horizon, qui se rapproche en même temps, jusqu'au bout du tunnel
    if(tm<min(tc, (-28.62/max(leve*leve, .01)-ro.z)*iz))return vec4(0., 0., 0., -1.);
    vec3 w = ro+rd*tc;
    float an = atan(w.y, w.x);
    vec3 tx = lignes(vec2(-(w.z-avz)*.060*sign(w.x+1e-4), an*8.7*.105), clamp(log2(tc*.075), 0., 5.5));
    vec3 c = tx*mix(1.05, .40, vieux)*smoothstep(0., .5, code)*exp(-tc*.020)+vec3(.006, .006, .010);
    mur = mix(c, brume(rd), 1.-exp(-tc*.012));
    if(leve<.002)return vec4(mur, tc);
  }
  float t = (-62.-ro.z)*iz;
  vec2 q = ro.xy+rd.xy*t;
  float l = length(q), R = 10.5*(.55+.45*leve), bd_ = mix(5., .10, leve), di = smoothstep(R+bd_, R-bd_, l);
  vec3 c = brume(rd)*1.05+sol*soi*(.42*exp(-max(l-R, 0.)*.30)+.10*exp(-max(l-R, 0.)*.07));
  float lu = length(q-vec2(-.62, .78)*(1.-ecl)*2.6*R), mo = smoothstep(R*1.012+.12, R*1.012-.12, lu);
  vec3 dc = sol*soi*(1.55-.25*smoothstep(0., R, l));
  dc = mix(dc, vec3(.0035)+bru*.02, mo);
  c = mix(c, dc, di);
  c += sol*(.05+.95*soi)*ecl*ecl*.9*exp(-abs(l-R)*1.6)*(.6+.8*ns(vec2(atan(q.y, q.x)*5., time*.12)))*step(R*.99, l);
  return vec4(mix(mix(mur, c, leve*leve*leve), cl, vo*leve), 1e4);
}
`;

/* ---- lui : porcelaine fendue et lait vivant, en lancer de rayons ---- */
const FORMES_DE_BASE = `
uniform vec3 ec[4], ei[4], bc, bh, fc, hc, lat;
uniform vec4 ba[6], bb[6], bd[6], be[6], dr[6], tou, eA[4], eB[4];
uniform mat3 M;
uniform sampler2D TV;
uniform vec4 tc, tv;
uniform float kk, amp, br, gp, fs, fg, ft, hk, ouv, cour, la, lgr, mn_, hr_, bR[6], rt;
uniform int fo, nbr, ndr;
float sm(float a, float b, float k) {
  float h = max(k-abs(a-b), 0.)/k;
  return min(a, b)-h*h*k*.25;
}
float sq(float a, float b, float k) {
  float h = max(k-abs(a-b), 0.)/k;
  return min(a, b)-h*h*h*k*.16667;
}
float sM(float a, float b, float k) {
  float h = max(k-abs(a-b), 0.)/k;
  return max(a, b)+h*h*k*.25;
}
float ell(vec3 p, vec3 r) {
  float a = length(p/r), b = length(p/(r*r));
  return a*(a-1.)/max(b, 1e-4);
}
// la même, avec l'inverse des rayons déjà calculé
float elli(vec3 p, vec3 i) {
  vec3 q = p*i;
  float a = length(q);
  return a*(a-1.)/max(length(q*i), 1e-4);
}
float cap(vec3 p, vec3 a, vec3 b, float ra, float rb) {
  vec3 u = p-a, v = b-a;
  float h = clamp(dot(u, v)/max(dot(v, v), 1e-6), 0., 1.);
  return length(u-v*h)-mix(ra, rb, h);
}
// une moitié de bras : un arc souple, sans coude. D : du point au départ de l'arc ; t : où chercher d'abord.
// Ce qui ne dépend pas du point est calculé une fois par image (voir bras_() dans corps.js)
float arc(vec3 D, float t, int i) {
  vec3 A = bb[i].xyz, B = bd[i].xyz;
  for(int n = 0;n<2;n++) {
    vec3 V = A+B*t;
    t = clamp(t-dot(D+(2.*A+B*t)*t, V)/max(2.*dot(V, V), 1e-5), 0., 1.);
  }
  float r = bb[i].w;
  return length(D+(2.*A+B*t)*t)-mix(mix(ba[i].w, r, t), mix(r, bd[i].w, t), t);
}
float bte(vec3 p, vec3 h, float r) {
  vec3 q = abs(p)-h+r;
  return length(max(q, 0.))+min(max(q.x, max(q.y, q.z)), 0.)-r;
}
float tore(vec3 p, float R, float r) {
  return length(vec2(length(p.xz)-R, p.y))-r;
}
// ce qu'il peut devenir
float forme(vec3 p) {
  float a = sin(ft*.5)*.34+(fo==2?.75:fo==7?-.10:fo==10?.04:.16), d = 9.;
  p.xz = mat2(cos(a), -sin(a), sin(a), cos(a))*p.xz;
  if(fo==1) {
    d = bte(p-vec3(0., .50, 0.), vec3(.64, .56, .46), .09);
    float t = max(abs(p.x)*.70+(p.y-1.72)*.714, max(abs(p.z)-.60, 1.02-p.y));
    d = sm(d, t-.05, .07);
    d = sm(d, cap(p, vec3(.36, 1.2, -.12), vec3(.36, 1.82, -.12), .10, .085), .05);
    vec2 q = vec2(p.x, p.y-.50);
    float po = q.y>0.?length(q)-.23:abs(q.x)-.23;
    d = sM(d, -max(po, .16-p.z), .05);
    d = sm(d, length(p-vec3(-.36, 1.02, .56))-.085, .05);
  }  else if(fo==2) {
    d = cap(p, vec3(0., -.1, 0.), vec3(.02, .92, 0.), .13, .04);
    p.y -= 1.36+.06*sin(ft*2.);
    float w = .62+.34*sin(ft*2.-.5);
    {
      vec3 u = p;
      u.xy = mat2(.955, .296, -.296, .955)*u.xy;
      float b = ell(u, vec3(.50, .215, .215));
      b = sm(b, length(u-vec3(-.50, .13, 0.))-.170, .16);
      b = sm(b, cap(u, vec3(-.60, .13, 0.), vec3(-.86, .07, 0.), .075, .010), .04);
      b = sm(b, cap(u, vec3(.36, .02, 0.), vec3(.92, .10, 0.), .10, .035), .14);
      b = sm(b, ell(u-vec3(.88, .10, 0.), vec3(.22, .035, .17)), .08);
      for(int i = 0;i<2;i++) {
        float s = i==0?1.:-1.;
        vec3 q = u-vec3(-.06, .08, s*.12);
        float c = cos(w), n = sin(w)*s;
        q.yz = mat2(c, -n, n, c)*q.yz;
        float k = s*q.z;
        q.x -= .10+.34*k*k;
        q.y -= .10*k*k;
        b = sm(b, ell(q-vec3(.0, 0., s*.60), vec3(.27*(1.-.25*k), .045, .68)), .10);
      }
      d = sm(d, b, .05);
    }
  }  else if(fo==3) {
    d = cap(p, vec3(0., -.1, 0.), vec3(.05, .95, 0.), .20, .115);
    d = sm(d, ell(p, vec3(.62, .13, .55)), .22);
    d = sm(d, cap(p, vec3(.04, .72, 0.), vec3(.46, 1.18, .06), .085, .06), .08);
    d = sm(d, cap(p, vec3(.03, .66, 0.), vec3(-.46, 1.10, .04), .085, .06), .08);
    float b = length(p-vec3(.02, 1.66, 0.))-.50;
    b = sm(b, length(p-vec3(.55, 1.36, .05))-.35, .12);
    b = sm(b, length(p-vec3(-.54, 1.32, .05))-.34, .12);
    b = sm(b, length(p-vec3(.34, 1.94, .02))-.28, .12);
    b = sm(b, length(p-vec3(-.30, 1.88, .10))-.31, .12);
    d = sm(d, b, .06);
  }  else if(fo==4) {
    d = cap(p, vec3(0., -.1, 0.), vec3(0., .8, 0.), .16, .06);
    p.y -= 1.22;
    d = sm(d, length(p)-.52, .12);
    vec3 q = p;
    q.xy = mat2(.940, .342, -.342, .940)*q.xy;
    q.yz = mat2(.966, -.259, .259, .966)*q.yz;
    d = min(d, tore(q, .92, .040));
    float b = ft*.7;
    d = sm(d, length(q-vec3(cos(b)*.92, 0., sin(b)*.92))-.135, .05);
    b = b*1.+2.6;
    d = sm(d, length(q-vec3(cos(b)*.92, 0., sin(b)*.92))-.075, .04);
  }  else if(fo==5) {
    for(int i = 0;i<4;i++) {
      float f = float(i), h = .26+.36*f;
      d = sm(d, bte(p-vec3(-.66+.44*f, h*.5, 0.), vec3(.21, h*.5+.02, .36), .07), .035);
    }
    d = sm(d, length(p-vec3(.66, 1.60+.05*sin(ft*2.), 0.))-.17, .04);
  }  else if(fo==6) {
    d = ell(p-vec3(0., .26, 0.), vec3(.74, .30, .56));
    d = sm(d, ell(p-vec3(.06, .76, 0.), vec3(.53, .24, .42)), .05);
    d = sm(d, ell(p-vec3(-.05, 1.17, 0.), vec3(.37, .20, .31)), .045);
    d = sm(d, ell(p-vec3(.03, 1.50, 0.), vec3(.23, .155, .20)), .04);
    d = sm(d, ell(p-vec3(-.01, 1.74, 0.), vec3(.12, .095, .11)), .03);
  }  else if(fo==7) {
    d = cap(p, vec3(0., -.1, 0.), vec3(0., .5, 0.), .20, .10);
    p.y -= 1.18;
    d = sm(d, length(vec2(length(p.xy)-.66, p.z))-.105, .08);
    d = sm(d, max(length(p.xy)-.64, abs(p.z+.03)-.03), .03);
    float m = mn_;
    d = sm(d, cap(p, vec3(0., 0., .07), vec3(sin(m)*.46, cos(m)*.46, .07), .045, .03), .03);
    m = hr_;
    d = sm(d, cap(p, vec3(0., 0., .07), vec3(sin(m)*.30, cos(m)*.30, .07), .055, .04), .03);
  }  else if(fo==8) {
    float t = ft*.9;
    d = cap(p, vec3(0., -.1, 0.), vec3(0., .7, 0.), .18, .07);
    for(int i = 0;i<5;i++) {
      float f = float(i)*1.2566+t*(.5+.13*float(i)), g = float(i)*2.1+t*.7;
      d = sm(d, length(p-vec3(cos(f)*.36, 1.15+sin(g)*.34, sin(f)*.30))-(.27+.07*sin(t*1.3+float(i)*1.9)), .24);
    }
    d += .045*sin(p.x*6.+t*2.)*sin(p.y*5.-t*1.6)*sin(p.z*6.+t);
  }  else if(fo==9) {
    // un livre ouvert, une pousse en sort
    float t = .09*sin(ft*1.3);
    vec3 u = p-vec3(0., .52, .05);
    u.yz = mat2(.866, -.5, .5, .866)*u.yz;
    float x = abs(u.x);
    d = bte(vec3(x-.47, u.y+.02, u.z), vec3(.50, .035, .62), .03);
    d = sm(d, .8*bte(vec3(x-.45, u.y-.30*sqrt(x+.01)*(1.-.62*x)-.02, u.z), vec3(.45, .085, .55), .03), .02);
    d = sm(d, cap(p, vec3(0., -.1, -.1), vec3(0., .42, -.1), .34, .16), .10);
    d = sm(d, cap(p, vec3(0., .50, 0.), vec3(.04, 1.16, 0.), .075, .055), .10);
    for(int i = 0;i<2;i++) {
      float g = i==0?.80+t:2.40+t*.8, L = i==0?.98:.80, w = i==0?.29:.24, R = (L*L*.25+w*w)/(2.*w);
      vec3 q = p-vec3(.04, 1.12, 0.);
      q.xy = mat2(cos(g), -sin(g), sin(g), cos(g))*q.xy;
      float y = abs(q.y), e = length(vec2(q.x-L*.5, y+R-w))-R;
      q.z -= .30*y+.10*q.x*q.x;
      d = sm(d, length(vec2(max(e+.05, 0.), q.z))-.05, .06);
    }
  }  else if(fo==10) {
    // 42, en chiffres ronds
    float r = .135;
    p.y -= .03*sin(ft*1.7+p.x*2.);
    d = cap(p, vec3(-.22, -.1, 0.), vec3(-.22, 1.90, 0.), r, r);
    d = sm(d, cap(p, vec3(-.22, 1.90, 0.), vec3(-.82, .96, 0.), r, r), .05);
    d = sm(d, cap(p, vec3(-.82, .96, 0.), vec3(-.02, .96, 0.), r, r), .05);
    vec2 q = vec2(abs(p.x-.54), p.y-1.60);
    float b = length(vec2(-.375*q.x>.927*q.y?length(q-vec2(.927, -.375)*.31):abs(length(q)-.31), p.z))-r;
    b = sm(b, cap(p, vec3(.827, 1.484, 0.), vec3(.26, .50, 0.), r, r), .05);
    b = sm(b, cap(p, vec3(.26, .50, 0.), vec3(.88, .50, 0.), r, r), .05);
    b = sm(b, cap(p, vec3(.57, -.1, 0.), vec3(.57, .45, 0.), .11, .075), .10);
    d = sm(d, b, .03);
  }
  return d;
}
`;
const SDF =
  FORMES_DE_BASE +
  `// le mot : une carte de distances, gonflée comme un ballon. tc : centre et avancement ; tv : demi-taille, unité, rondeur
float mot(vec3 p) {
  vec3 q = p-tc.xyz;
  float g = tc.w;
  q.y += (1.-g)*tv.y*1.25;
  q.x += .030*sin(q.y*2.6+ft*1.9);
  q.y += .026*sin(q.x*2.1-ft*1.5);
  vec2 e = abs(q.xy)-tv.xy;
  float o = length(max(e, 0.));
  if(o>1.2)return o-.3;
  float d = textureLod(TV, clamp(q.xy/(2.*tv.xy)+.5, 0., 1.), 0.).r*tv.z+o+(1.-g)*.55+.018*sin(q.x*5.+ft)*sin(q.y*4.-ft*1.3);
  return length(vec2(max(d+tv.w, 0.), q.z*.92))-tv.w;
}
float liquide(vec3 p) {
  float d = elli(p-ec[0], ei[0]);
  d = sm(d, elli(p-ec[1], ei[1]), kk);
  d = sm(d, elli(p-ec[2], ei[2]), kk);
  d = sm(d, elli(p-ec[3], ei[3]), kk*.8);
  // les bras : la corde de chaque arc dit tout de suite s'il est trop loin pour compter.
  // Les bornes sont fixes pour que le compilateur déplie les boucles : c'est un tiers du temps de gagné
  for(int j = 0;j<3;j++)if(j<nbr) {
    float k = kk*1.08, li = d+k, m = li;
    for(int n = 0;n<2;n++) {
      int i = j*2+n;
      vec3 D = ba[i].xyz-p, e = be[i].xyz;
      float h = clamp(-dot(D, e)*be[i].w, 0., 1.);
      if(length(D+e*h)-bR[i]<li)m = min(m, arc(D, h, i));
    }
    if(m<li)d = sm(d, m, k);
  }
  if(gp>.01)d = sm(d, bte(p-bc, bh, br), kk*.5+.06);
  if(fg>.02) {
    vec3 q = (p-fc)/fs;
    float b = length(q-vec3(0., 1., 0.))-1.55;
    if(b*fs<d+.4)d = sm(d, b>.5?b*fs:forme(q)*fs, .10+.05*fs);
  }
  if(tc.w>.02)d = sm(d, mot(p), .16);
  for(int i = 0;i<6;i++)if(i<ndr)d = sm(d, length(p-dr[i].xyz)-dr[i].w, .10+dr[i].w*.6);
  if(amp>.0004)d += amp*sin(p.x*2.6+ft*1.5)*sin(p.y*2.2-ft*1.2)*sin(p.z*2.8+ft*.9);
  if(tou.w>.01) {
    float l = length(p-tou.xyz);
    d += tou.w*(.16*exp(-l*l*2.2)+.028*sin(l*8.-ft*8.)*exp(-l*1.5));
  }
  if(d<.5)d = sm(d, p.y+.05+2.4*max(d-.15, 0.), .30);
  return d;
}
// ---- la tête : coque de porcelaine brisée, éclats en suspension, liquide à l'intérieur
const mat3 BB = mat3(.8290, -.5590, -.0166, .5531, .8233, .1270, -.0573, -.1145, .9918);
float corpsT(vec3 p) {
  p.x += .07*p.y+.05*p.y*p.y;
  float w = mix(.86, 1., smoothstep(-1.05, -.05, p.y))*mix(1., .93, smoothstep(.15, 1.05, p.y));
  p.xz /= w;
  return (length(p/vec3(1.06, 1.00, .94))-1.)*.86*min(w, 1.);
}
float tri(float x) {
  return abs(fract(x)-.5)*2.;
}
// q : le point dans le repère de la cassure
float cass(vec3 q) {
  float f = atan(q.z, q.x)/6.28318;
  return q.y-(.45+.16*tri(f*3.+.20)+.10*tri(f*7.+.37)-.035*tri(f*19.));
}
float coque(vec3 p, float e) {
  float b = corpsT(p);
  return sM(b, -(b+e), .03);
}
// eA : orientation, écart, hauteur ; eB : bascule, ouverture. Calculés une fois par image (voir eclats() dans corps.js).
// d : la distance déjà trouvée. Le coin de l'éclat suffit souvent à savoir qu'il est plus loin.
float eclat(vec3 q, int i, float d) {
  vec4 A = eA[i], B = eB[i];
  q = vec3(q.x*A.x+q.z*A.y-A.z, q.y-A.w, -q.x*A.y+q.z*A.x);
  vec2 o = vec2(.45, .70);
  q.xy = mat2(B.x, B.y, -B.y, B.x)*(q.xy-o)+o;
  float w = abs(q.z+.045*sin(q.y*11.+float(i)*2.))*B.z-q.x*B.w+.014;
  if(w>d)return d;
  vec3 b = BB*vec3(q.x*A.x-q.z*A.y, q.y, q.x*A.y+q.z*A.x);
  return min(d, max(max(coque(b, .11), w), -cass(vec3(q.x*A.x-q.z*A.y, q.y, q.x*A.y+q.z*A.x))+.014));
}
// b : distance à la boule ; q : le point dans le repère de la cassure. Sous la cassure, elle ne joue aucun rôle
float porcQ(float b, vec3 q) {
  float d = sM(b, -(b+.11), .03);
  if(q.y>.33)d = max(d, cass(q));
  if(q.y>.20-.18*cour)for(int i = 0;i<4;i++)d = eclat(q, i, d);
  return d;
}
float dedansQ(float b, vec3 q) {
  return sM(b+.13, q.y-.34-.025*sin(q.x*7.+ft*2.)-.02*sin(q.z*9.-ft*1.7), .08);
}
float porc(vec3 p) {
  return porcQ(corpsT(p), p*BB);
}
float dedans(vec3 p) {
  return dedansQ(corpsT(p), p*BB);
}
// po, de_ : la dernière mesure de la coque et du liquide, gardée pour la couleur. rt : jusqu'où vont les éclats
float po = 9., de_ = 9.;${DX ? '\nbool tous = false;' : '/*T*/'}
float tete(vec3 p) {
  vec3 q = M*(p-hc)/hk, u;
  float b = length(q)-rt;
  po = de_ = 9.;
  if(b>.30)return b*hk;
  b = corpsT(q);
  u = q*BB;
  po = porcQ(b, u);
  // le liquide se cache derrière la coque, sauf par l'ouverture
  if(u.y>.33||b<-.05${DX ? '||tous' : '/*U*/'})de_ = dedansQ(b, u);
  return min(po, de_)*hk*.92;
}
// ---- la lampe d'atelier
vec3 repL(vec3 p) {
  p -= lat;
  float c = cos(la), s = sin(la);
  p.xy = mat2(c, -s, s, c)*p.xy;
  return p;
}
float lampe(vec3 p) {
  vec3 q = repL(p);
  float r = length(q.xz), y = q.y+lgr;
  if(r>1.1)return r-.75;
  float d = max(r-.022, -y);
  float cy = clamp(y, -.62, 0.), rr = mix(.70, .13, smoothstep(-.62, -.05, cy)*.55+(cy+.62)/.62*.45);
  d = min(d, length(vec2(r-rr, y-cy))-.028);
  d = min(d, length(vec2(r, y+.02))-.14);
  d = min(d, length(q+vec3(0., lgr+.40, 0.))-.17);
  vec3 u = q+vec3(.30, lgr+.62, 0.);
  d = min(d, length(vec3(u.x, u.y-clamp(u.y, -1.25, 0.), u.z))-.014);
  return min(d, length(u+vec3(0., 1.28, 0.))-.075);
}
`;
const VETR = `#version 300 es
in vec2 q;
out vec2 uv;
uniform vec4 cad;
uniform vec2 A;
void main() {
  vec2 p = mix(cad.xy, cad.zw, q*.5+.5);
  uv = p/A*.5+.5;
  gl_Position = vec4(p/A, 0., 1.);
}
`;
/* la lumière, l'encre et le lait : pour lui, et pour les sculptures (voir sculptures.js) */
const ECLAIRAGE = `vec3 envi(vec3 r, vec3 p, vec3 lv, float li) {
  vec3 sv = normalize(vec3(0., 1.5, -60.)-p);
  float s = dot(r, sv);
  vec3 c = bru*(.20+.25*max(r.y, 0.));
  if(r.z<0.) {
    float g = length(r.xy)/max(-r.z, .06);
    float ba = .5+.5*sin(9./max(g, .24)+1.);
    c += bru*(.20+.75*exp(-g*1.4))*(.35+.65*ba);
  }
  c += sol*soi*(smoothstep(.972, .984, s)*1.5+.30*pow(max(s, 0.), 18.));
  c *= r.y<0.?.45:1.;
  c += vec3(1., .96, .9)*li*(pow(max(dot(r, lv), 0.), 420.)*9.+pow(max(dot(r, lv), 0.), 34.)*.16);
  vec3 bl = normalize(vec3(-.50, .56, .66)), bx = normalize(cross(vec3(0., 1., 0.), bl)), by = cross(bl, bx);
  float bd = dot(r, bl);
  vec2 bq = vec2(dot(r, bx), dot(r, by))/max(bd, .05);
  float bo = length(max(abs(bq)-vec2(.20, .34), 0.))-.10;
  c += vec3(.95, .97, 1.)*remp*step(.05, bd)*(smoothstep(.10, -.10, bo)*(2.4+1.2*bq.y)+.35*exp(-max(bo, 0.)*3.5));
  return c;
}
vec3 eclaire(vec3 p, vec3 n, vec3 v, vec3 al, float gl, float ao, float tr) {
  vec3 lv = lpo-p;
  float ld = length(lv);
  lv /= ld;
  // tourné à l'opposé de la lampe, il est dans l'ombre de toute façon
  float li = lamp*34./(10.+ld*ld*1.05)*smoothstep(-.05, .50, dot(-lv, ldi)), kl = clamp((dot(n, lv)+.30)/1.30, 0., 1.), so = kl<.002?0.:li>.01?ombre(p+n*.04, lv, ld):1.;
  float kd = kl*mix(.22, 1., so), nv = clamp(dot(n, v), 0., 1.);
  vec3 sv = normalize(vec3(0., 3., -40.)-p);
  float kb = clamp((dot(n, sv)+.28)/1.28, 0., 1.);
  float kf = clamp((dot(n, normalize(vec3(-.55, .62, .66)))+.55)/1.55, 0., 1.);
  kf *= kf;
  vec3 c = al*(vec3(1., .957, .89)*li*kd+sol*soi*kb*.85+(bru*(.60+.40*n.y)*1.5+vec3(.95, .965, 1.)*remp*(kf*.95+.10)+sol*soi*.30*clamp(.15-n.y*.95, 0., 1.)*exp(-max(p.y, 0.)*.10)+vec3(.012))*ao*amb);
  c += mix(vec3(1.), al, .72)*sol*soi*pow(1.-nv, 2.2)*tr*(.22+1.35*smoothstep(-.75, .35, dot(n, sv)));
  vec3 r = reflect(-v, n);
  float fr = .035+.965*pow(1.-nv, 5.);
  vec3 e = envi(r, p, lv, li*so);
  return mix(c, e, fr*gl)+e*.060*gl;
}
// l'encre dans le lait : nappes, filets et marbrures qui descendent depuis la fêlure
vec2 marbre(vec3 p) {
  vec3 q = (p-pos*vec3(1., .0, 1.))*.62;
  float t = ft*.05;
  vec3 w = vec3(vn(q*.95+vec3(0., t*2., 0.)), vn(q*.95+vec3(5.2, t*1.4, 1.3)), vn(q*.95+vec3(1.7, 9.2, -t*1.2)))-.5;
  vec3 r = q*.9+w*3.1;
  vec3 z = vec3(vn(r*1.3+7.), vn(r*1.3+vec3(3.1, 1., t)), vn(r*1.3+vec3(8., t, 2.)))-.5;
  r += z*1.7;
  float a = vn(r*vec3(1.35, 1.1, 1.35)), b = vn(r*3.1+4.), c = vn(r*7.5+2.);
  return vec2(a*.64+b*.25+c*.11, b*.62+c*.38);
}
vec3 lait(vec3 p, float ret) {
  vec3 b = vec3(.93, .935, .93);
  if(quan<.004)return b;
  vec2 m = marbre(p);
  float f = m.x, hy = clamp(p.y/haut, -.1, 1.15), cov = smoothstep(0., .42, quan*1.80-(1.-hy)-.22+(f-.5)*1.15);
  float na = smoothstep(.34, .70, f), ve = 1.-smoothstep(.0, .045, abs(f-.485)), k = cov*clamp(mix(mix(.16, .62, plis), 1., na)*.92+ve*.40, 0., 1.)*ret;
  vec3 ic = mix(enc, enb, smoothstep(1.-sepa, 1.12-sepa+.22, m.y*.75+f*.35+.10*sepa));
  vec3 pa = mix(b, ic, .42);
  vec3 c = mix(b, pa, smoothstep(0., .42, k));
  return mix(c, ic, smoothstep(.34, .92, k));
}
`;
/* ---- Windows ----
   Le navigateur y traduit chaque programme pour DirectX, et ce compilateur recopie une fonction à chaque endroit qui l'appelle.
   Le géant se mesurait à une dizaine d'endroits : trois minutes de préparation sur un vieux portable.
   Il a donc ici sa propre boucle, où tout se mesure au même endroit. L'image est la même ; ailleurs, rien ne change.
   Pour ajouter une sculpture : dans forme(), comme d'habitude, les deux versions la partagent */
const TOUT = `float tout(vec3 p, float lim) {
  float d = lim;
  if(lt<lc) {
    if(lt<d) {
      lt = tete_(p);
      d = min(d, lt);
    }
    if(lc<d) {
      lc = liquide(p);
      d = min(d, lc);
    }
  } else {
    if(lc<d) {
      lc = liquide(p);
      d = min(d, lc);
    }
    if(lt<d) {
      lt = tete_(p);
      d = min(d, lt);
    }
  }
  return d;
}
`;
const TOUT_DX = `float tout(vec3 p, float lim) {
  float d = lim;
  if(lt<d) {
    lt = tete_(p);
    d = min(d, lt);
  }
  if(lc<d) {
    lc = liquide(p);
    d = min(d, lc);
  }
  return d;
}
`;
const MESURES = `float mapI(vec3 p, int i) {
  return i==0?liquide(p):i==1?porc(M*(p-hc)/hk)*hk:i==2?dedans(M*(p-hc)/hk)*hk:lampe(p);
}
// boucles à départ variable : le compilateur ne recopie pas la forme quatre fois.
// d : la distance en p, déjà connue. Trois mesures suffisent alors, sauf sur la coque, dont les arêtes en demandent quatre
vec3 nor(vec3 p, int m, float e, float d) {
  vec3 n = vec3(0.);
  for(int i = zero;i<4;i++) {
    if(i==3&&m!=1)break;
    vec3 k = m==1?.5773*(2.*vec3(float(((i+3)>>1)&1), float((i>>1)&1), float(i&1))-1.):vec3(i==0, i==1, i==2);
    n += k*(mapI(p+k*e, m)-(m==1?0.:d));
  }
  return normalize(n);
}
float creux(vec3 p, vec3 n, float a, float b) {
  float s = 0., v = 0.;
  for(int i = zero;i<2;i++) {
    float q = i==0?a:b;
    avance(q-v);
    v = q;
    s += clamp(tout(p+n*q, q)/q, 0., 1.)*(i==0?.42:.58);
  }
  return s;
}
float ombre(vec3 p, vec3 l, float m) {
  float r = 1., t = .06;
  avance(.1);
  for(int i = 0;i<${TACTILE ? 6 : 10};i++) {
    float d = tout(p+l*t, max(.9, t*.143)), s = clamp(d${TACTILE ? '*1.25, .14, 1.1' : ', .09, .7'});
    r = min(r, 7.*d/t);
    t += s;
    avance(s);
    if(r<.02||t>m)break;
  }
  return clamp(r, 0., 1.);
}
`;
const OMBRE_DX = `float so_ = 1.;
float ombre(vec3 p, vec3 l, float m) {
  return so_;
}
`;
const MARCHE = `  float mn = 9., tm = t;
  bool hit = false;
  for(int i = 0;i<90;i++) {
    if(t>tf)break;
    vec3 P = ro+rd*t;
    float d = 1e3;
    if(h1_&&t<b1.y+ex)d = tout(P, 1e3);
    else lc = lt = 1e3;
    if(h2_&&t<b2.y+ex)d = min(d, lampe(P));
    if(passe>.5) {
      if(d<cone*t) {
        hit = true;
        break;
      }
    } else {
      if(d<px*t*.55) {
        hit = true;
        break;
      }
      float e = d/(t*px);
      if(e<mn) {
        mn = e;
        tm = t;
      }
    }
    d = max(d*.90, px*t*.4);
    t += d;
    avance(d);
  }
  if(passe>.5) {
    gl_FragDepth = 1.;
    o = vec4(hit?t*.995:1e4, 0., 0., 1.);
    return;
  }
  float al = 1.;
  vec3 P = ro+rd*t, v = -rd, c;
  if(!hit) {
    if(mn>1.1)discard;
    // un bord : on revient au point le plus proche, et on le mesure
    t = tm;
    al = 1.-smoothstep(0., 1.1, mn);
    P = ro+rd*t;
    lc = lt = -9.;
    tout(P, 1e3);
  }
  gl_FragDepth = clamp(.5*(1.002-.2/max(cam.z-P.z, .02))+.5, 0., 1.);
  vec3 hl = M*(P-hc)/hk;
  // les distances viennent d'être mesurées ici même : on ne recommence pas
  float dl = lc, dp = lt>lc?9.:po*hk, dd = lt>lc?9.:de_*hk, dm = h2_?lampe(P):9.;
  float ep = max(.004, px*t*1.2);
  int m = dm<min(dl, min(dp, dd))?3:dp<min(dl, dd)?1:dd<dl?2:0;
  // la feuille : bo, la distance à son bord ondulé ; fa, sa place sur lui
  float bo = 9., fa = 0.;
  if(m==0&&gp>.4) {
    vec3 q = P-bc;
    vec2 e = abs(q.xy)-bh.xy+.52;
    bo = length(max(e, 0.))+min(max(e.x, e.y), 0.)-.30+(vn(vec3(q.xy*1.05, ft*.12))-.5)*.20+(vn(vec3(q.xy*3.1, ft*.16+4.))-.5)*.05;
    fa = smoothstep(.030, -.015, bo)*smoothstep(.19, .09, abs(q.z-bh.z))*smoothstep(.55, .95, gp);
  }
  vec3 blanc = vec3(1.50, 1.50, 1.48)*mix(1., .90, nuit);
  // au milieu, loin de la tête, elle est d'un blanc uni : inutile de l'éclairer point par point
  if(fa>.999&&bo<-.04&&lt>.9) {
    c = (blanc*.94+.06*mix(1., .50, nuit))*mix(1., .72, exp(-max(P.y, 0.)*5.));
    c = mix(c, brume(rd), clamp(1.-exp(-t*.0125)+.16*exp(-max(P.y, 0.)*1.1)*smoothstep(4., 14., t), 0., 1.));
    o = vec4(ton(c)*al, al);
    return;
  }
  vec3 n = nor(P, m, m==1?.004*hk+ep*.3:m==0?ep*1.3:.006, m==1?dp:m==0?dl:m==2?dd:dm), a = vec3(.93), q = hl, bl_ = vec3(0.), ic = mix(enc, enb, sepa);
  float ao = 1., vern = 1., tr = .5, br_ = 0., co = 0.;
  // vue du corps, la tête n'est plus qu'une boule
  boul = m==0;
  if(boul)lt -= .15;
  float ic_ = lc, it_ = lt;
  if(m<2)ao = mix(m==1?.30:.22, 1., creux(P, n, m==1?.12*hk:.22, m==1?.42*hk:.85));
  lc = ic_;
  lt = it_;
`;
/* ph : 0, le rayon avance ; 1, il est passé tout près d'un bord et y revient ; 2 à 5, la normale ; 6 et 7, le creux ;
   à partir de 8, l'ombre. Les calculs sont ceux de MESURES et de MARCHE : si l'un change, l'autre aussi */
const MARCHE_DX = `  int ph = 0, m = 0;
  bool hit = false, uni_ = false;
  float mn = 9., tm = t, al = 1., bo = 9., fa = 0., e = 0., d0 = 0., l0 = 9., t0_ = 9., cr = 0., r = 1., s = .06, ld = 1.;
  vec3 P = ro, n = vec3(0.), lv = vec3(0., 1., 0.), k = vec3(0.), v = -rd, c, blanc = vec3(1.50, 1.50, 1.48)*mix(1., .90, nuit);
  for(int i = zero;i<108;i++) {
    // ce qu'il faut mesurer : où (D), jusqu'où (lim), son corps et sa tête (a), la lampe (b)
    vec3 D;
    float lim = 1e3, d = 1e3, dm = 9.;
    bool a = true, b = false;
    if(ph<2) {
      if(ph==0&&(i>89||t>tf)) {
        if(passe>.5||mn>1.1)break;
        t = tm;
        ph = 1;
        lc = lt = -9.;
      }
      D = ro+rd*t;
      a = h1_&&t<b1.y+ex;
      b = h2_&&t<b2.y+ex;
    } else if(ph<6) {
      k = m==1?.5773*(2.*vec3(float(((ph+1)>>1)&1), float(((ph-2)>>1)&1), float(ph&1))-1.):vec3(ph==2, ph==3, ph==4);
      D = P+k*e;
      a = m<3;
      b = m==3;
      lc = m==0?-9.:1e4;
      lt = m==0?1e4:-9.;
    } else if(ph<8) {
      lim = m==1?(ph==6?.12:.42)*hk:ph==6?.22:.85;
      D = P+n*lim;
      lc = l0-lim*1.1;
      lt = t0_-lim*1.1;
    } else {
      D = P+n*.04+lv*s;
      lim = max(.9, s*.143);
    }
    // la mesure
    if(a)d = tout(D, lim);
    else {
      lc = lt = 1e3;
      po = de_ = 9.;
    }
    if(b) {
      dm = lampe(D);
      d = min(d, dm);
    }
    // ce qu'on en fait
    if(ph<2) {
      if(passe>.5) {
        if(d<cone*t) {
          hit = true;
          break;
        }
      } else if(ph==1||d<px*t*.55) {
        hit = true;
        P = D;
        if(ph==1)al = 1.-smoothstep(0., 1.1, mn);
        float ep = max(.004, px*t*1.2), dl = lc, dp = lt>lc?9.:po*hk, dd = lt>lc?9.:de_*hk;
        m = dm<min(dl, min(dp, dd))?3:dp<min(dl, dd)?1:dd<dl?2:0;
        // la feuille : bo, la distance à son bord ondulé ; fa, sa place sur lui
        if(m==0&&gp>.4) {
          vec3 q = P-bc;
          vec2 w = abs(q.xy)-bh.xy+.52;
          bo = length(max(w, 0.))+min(max(w.x, w.y), 0.)-.30+(vn(vec3(q.xy*1.05, ft*.12))-.5)*.20+(vn(vec3(q.xy*3.1, ft*.16+4.))-.5)*.05;
          fa = smoothstep(.030, -.015, bo)*smoothstep(.19, .09, abs(q.z-bh.z))*smoothstep(.55, .95, gp);
        }
        uni_ = fa>.999&&bo<-.04&&lt>.9;
        if(uni_)break;
        e = m==1?.004*hk+ep*.3:m==0?ep*1.3:.006;
        d0 = m==1?0.:m==0?dl:m==2?dd:dm;
        l0 = lc;
        t0_ = m==0?lt-.15:lt;
        tous = true;
        ph = 2;
      } else {
        float w = d/(t*px);
        if(w<mn) {
          mn = w;
          tm = t;
        }
      }
      if(ph==0) {
        d = max(d*.90, px*t*.4);
        t += d;
        avance(d);
      }
    } else if(ph<6) {
      n += k*((m==0?lc:m==1?po*hk:m==2?de_*hk:d)-d0);
      ph = ph==4&&m!=1?6:ph+1;
      if(ph==6) {
        n = normalize(n);
        tous = false;
        // vue du corps, la tête n'est plus qu'une boule
        boul = m==0;
        if(m>1)ph = 8;
      }
    } else if(ph<8) {
      cr += clamp(d/lim, 0., 1.)*(ph==6?.42:.58);
      ph++;
    } else {
      float w = clamp(d${TACTILE ? '*1.25, .14, 1.1' : ', .09, .7'});
      r = min(r, 7.*d/s);
      s += w;
      avance(w);
      if(r<.02||s>ld||++ph>${TACTILE ? 13 : 17})break;
    }
    // l'ombre commence, si la lampe éclaire ce côté
    if(ph==8) {
      lv = lpo-P;
      ld = length(lv);
      lv /= ld;
      lc = l0-.11;
      lt = t0_-.11;
      if(dot(n, lv)+.30<.0026)r = 0.;
      if(r<.02||lamp*34./(10.+ld*ld*1.05)*smoothstep(-.05, .50, dot(-lv, ldi))<=.01)break;
    }
  }
  if(passe>.5) {
    gl_FragDepth = 1.;
    o = vec4(hit?t*.995:1e4, 0., 0., 1.);
    return;
  }
  // on demande où en est ph, pas « hit » : certaines cartes Intel perdaient cette réponse en route, et il disparaissait en entier
  if(ph<2&&!uni_)discard;
  so_ = clamp(r, 0., 1.);
  gl_FragDepth = clamp(.5*(1.002-.2/max(cam.z-P.z, .02))+.5, 0., 1.);
  // au milieu, loin de la tête, elle est d'un blanc uni : inutile de l'éclairer point par point
  if(uni_) {
    c = (blanc*.94+.06*mix(1., .50, nuit))*mix(1., .72, exp(-max(P.y, 0.)*5.));
    c = mix(c, brume(rd), clamp(1.-exp(-t*.0125)+.16*exp(-max(P.y, 0.)*1.1)*smoothstep(4., 14., t), 0., 1.));
    o = vec4(ton(c)*al, al);
    return;
  }
  vec3 hl = M*(P-hc)/hk, a = vec3(.93), q = hl, bl_ = vec3(0.), ic = mix(enc, enb, sepa);
  float ao = m<2?mix(m==1?.30:.22, 1., cr):1., vern = 1., tr = .5, br_ = 0., co = 0.;
`;
/* un programme réduit à une seule sculpture : toutes les autres en disparaissent. 0 : aucune */
const seule = (t, fo) => t.replace('uniform int fo, ', `const int fo = ${fo};\nuniform int `);
/* dx : la version pensée pour Windows. L'autre sert de secours, d'un côté comme de l'autre : voir presence.js */
const geant_ = (dx) =>
  COM +
  LIEU +
  SDF +
  `
in vec2 uv;
out vec4 o;
uniform vec2 A;
uniform vec3 cam, lo, hi, pos, enc, enb, iris, llo, lhi;
uniform vec2 sh;
uniform float F, mir, px, passe, cone, quan, sepa, haut, amb, blink, wide, plis, pen, peine, joie, nuit, nacre;
uniform vec2 look, tcs, lh;
uniform sampler2D TC;
uniform float precone, remp;
uniform int zero;
bool boul = false;
// lc, lt : le corps et la tête ne peuvent pas être plus près que ça. On ne mesure que celui des deux qui compte.
// lim : au-delà, la distance exacte n'intéresse personne
float lc = 0., lt = 0.;
float tete_(vec3 p) {
  return boul?length(p-hc)-1.03*hk:tete(p);
}
${dx ? TOUT_DX : TOUT}void avance(float s) {
  lc -= s*1.1;
  lt -= s*1.1;
}
vec2 boiteR(vec3 ro, vec3 ir, vec3 a, vec3 b) {
  vec3 t0 = (a-ro)*ir, t1 = (b-ro)*ir, mi = min(t0, t1), ma = max(t0, t1);
  return vec2(max(mi.x, max(mi.y, mi.z)), min(ma.x, min(ma.y, ma.z)));
}
${dx ? OMBRE_DX : MESURES}${ECLAIRAGE}// l'oeil : une flaque d'encre, deux reflets
vec2 eye2(vec3 p, float s) {
  vec2 e = p.xy-vec2(s*.375-.02+look.x*.055, -.17+look.y*.045);
  float a = -s*.05;
  e = mat2(cos(a), sin(a), -sin(a), cos(a))*e;
  vec2 R = vec2(.200, .300)*wide*(s>0.?.93:1.);
  R.y *= max(1.-blink, .075);
  R.x *= 1.-.32*blink*blink;
  float l = length(e/R), c = (l-1.)*min(R.x, R.y);
  float lid = e.y-R.y*(1.05-1.0*pen*(s>0.?1.:.35))-.10*s*e.x*pen;
  // triste : les paupières tombent, plus bas vers l'extérieur
  lid = max(lid, e.y-R.y*mix(1.35, .40, peine)+.66*s*e.x*peine);
  // content : la joue remonte, l'oeil devient un croissant
  lid = max(lid, R.y*(1.-length((e+vec2(0., R.y*mix(2.7, .74, joie)))/(R*vec2(1.3, 1.15)))));
  return vec2(sM(c, lid, .04), l);
}
vec3 oeil(vec3 p, vec3 n, vec3 v) {
  float s = p.x>-.02?1.:-1.;
  vec2 e = p.xy-vec2(s*.375-.02+look.x*.055, -.17+look.y*.045);
  vec2 R = vec2(.200, .300)*wide*(s>0.?.93:1.);
  vec2 u = e/vec2(R.x*(1.-.32*blink*blink), R.y*max(1.-blink, .075)), g = u-look*vec2(.18, .14);
  float l = length(u);
  vec3 c = mix(vec3(.0030, .0032, .0042), iris, .9*smoothstep(.55, -1.0, g.y+.55*dot(g, g))*smoothstep(1.0, .55, l));
  float lu = .30+.45*lamp+.45*amb*min(remp, 1.);
  // le reflet descend avec la paupière, sinon elle le cache
  float w1 = length(max(abs(mat2(.97, -.24, .24, .97)*(g-vec2(-.27, .40-.42*peine+.16*joie)))-vec2(.07, .12*(1.-.6*max(peine, joie))), 0.))-.115;
  c += vec3(1.30)*lu*smoothstep(.02, -.05, w1);
  c += vec3(.42)*lu*smoothstep(.13, .02, length((g-vec2(.33, -.36))*vec2(1., 1.2)));
  c += sol*soi*.055*smoothstep(.70, .92, l)*smoothstep(1.0, .94, l)*smoothstep(.2, -.8, g.y);
  return c;
}
float fissure(vec3 p) {
  vec3 q = p*BB;
  float y = q.y, x = -.30+.07*sin(y*9.+.6)+.03*sin(y*25.), w = .012*smoothstep(-.10, .45, y), x2 = .12+.05*sin(y*12.+2.)+.02*sin(y*33.), w2 = .010*smoothstep(.10, .45, y);
  return max(smoothstep(w, w*.2, abs(q.x-x))*step(-.10, y), smoothstep(w2, w2*.2, abs(q.x-x2))*step(.10, y))*step(.1, p.z);
}
void main() {
  vec2 p = (uv*2.-1.)*A;
  vec3 rd = normalize(vec3(p+sh, -F)), ro = cam;
  float tw = rd.y<-1e-4?-cam.y/rd.y:1e4, t0 = .05;
  if(mir>.5) {
    if(rd.y>-1e-4)discard;
    ro.y = -ro.y;
    rd.y = -rd.y;
    t0 = tw;
    tw = 1e4;
  }
  vec3 ir = 1./rd;
  vec2 b1 = boiteR(ro, ir, lo, hi), b2 = boiteR(ro, ir, llo, lhi);
  bool h1_ = b1.y>max(b1.x, 0.), h2_ = b2.y>max(b2.x, 0.);
  if(!h1_&&!h2_)discard;
  float t = max(t0, min(h1_?b1.x:1e4, h2_?b2.x:1e4)), tf = min(tw, max(h1_?b1.y:0., h2_?b2.y:0.));
  if(passe<.5&&precone>.5) {
    ivec2 ts = ivec2(tcs), i = ivec2(floor(uv*tcs-.5));
    float m = 1e4;
    for(int y = 0;y<2;y++)for(int x = 0;x<2;x++)m = min(m, texelFetch(TC, clamp(i+ivec2(x, y), ivec2(0), ts-1), 0).r);
    if(m>9e3)discard;
    t = max(t, m);
  }
  float ex = passe>.5?2.:.3;
  if(passe>.5)tf += 1.7;
${dx ? MARCHE_DX : MARCHE}  if(m==3) {
    // le haut du fil, et la lampe quand elle remonte, se perdent dans l'ombre de la voûte
    al *= 1.-smoothstep(lh.x, lh.y, P.y);
    if(al<.004)discard;
    q = repL(P);
    float r = length(q.xz), y = q.y+lgr;
    bool inn = dot(n, vec3(q.x, 0., q.z))<0.&&y<0.&&y>-.64&&r<.72;
    if(length(q+vec3(0., lgr+.40, 0.))<.19) {
      a = vec3(0.);
      vern = 0.;
      tr = 0.;
      bl_ = vec3(1.9, 1.80, 1.58)*lamp+vec3(.25, .25, .24);
    } else {
      a = inn?vec3(.55, .54, .52):vec3(.030, .031, .034);
      vern = inn?.2:.8;
      tr = .15;
      if(inn)bl_ = vec3(1., .93, .80)*lamp*.95;
    }
  }  else if(m==1) {
    co = corpsT(q);
    br_ = cass(q*BB);
    float w = vn(q*3.2), f = vn(q*26.), ch = smoothstep(-.012, -.03, co)*smoothstep(-.112, -.095, co), inn = smoothstep(-.095, -.108, co);
    a = mix(vec3(.90, .90, .89), vec3(.965, .962, .95), w)*(.965+.05*f);
    a = mix(a, vec3(.80, .79, .77)*(.8+.3*f), ch);
    float fi = fissure(q)*step(br_, 0.);
    a = mix(a, mix(vec3(.10, .10, .11), ic, quan), fi*.92);
    // l'encre tache la porcelaine autour de la cassure
    float ta = smoothstep(.34, -.02, abs(br_)-(vn(q*4.5)-.5)*.42)*quan*step(-.06, co);
    a = mix(a, mix(vec3(.93), ic, .80), ta*.70);
    a = mix(a, ic+vec3(.02), inn*quan*.85);
    vern = .75;
    tr = .55;
  }  else if(m==2) {
    a = mix(vec3(.93), ic, smoothstep(0., .35, quan));
    ao = .8;
    bl_ = ic*quan*.35;
  }  else {
    fa *= smoothstep(.35, .80, n.z);
    float re = 1.-fa, aig = 0.;
    if(fo==7&&fg>.4) {
      vec3 g = (P-fc)/fs;
      float a7 = sin(ft*.5)*.34-.10;
      g.xz = mat2(cos(a7), -sin(a7), sin(a7), cos(a7))*g.xz;
      g.y -= 1.18;
      if(length(g.xy)<.575&&g.z>-.02) {
        vec2 d1 = vec2(sin(hr_), cos(hr_)), d2 = vec2(sin(mn_), cos(mn_));
        float l1 = length(g.xy-d1*clamp(dot(g.xy, d1), 0., .30))-.058, l2 = length(g.xy-d2*clamp(dot(g.xy, d2), 0., .46))-.040;
        // le cadran reste blanc ; les aiguilles sont en encre pleine, pour se lire quelle que soit la marbrure
        re = 0.;
        aig = smoothstep(.012, -.004, min(l1, l2));
      }
    }
    a = mix(lait(P, re), enc*.30+.004, aig);
    vern = .62;
    tr = .75;
  }
  c = eclaire(P, n, v, a, vern, ao, tr)+bl_;
  if(m==1&&q.z>.08&&br_<0.&&co>-.06) {
    vec2 e1 = eye2(q, 1.), e2 = eye2(q, -1.);
    float ho = min(e1.x, e2.x);
    c *= 1.-.42*exp(-max(ho, 0.)*26.);
    c = mix(c, oeil(q, n, v), smoothstep(px*t/hk*1.2, -px*t/hk*.4, ho-.003));
  }
  if(m==0) {
    c = mix(c, blanc*mix(.94, 1., ao), fa*.94);
    if(nacre>.01) {
      float nv = clamp(dot(n, v), 0., 1.);
      vec3 ir = .5+.5*cos(6.28318*(nv*1.25+n.y*.45+n.x*.25+ft*.03+vec3(0., .12, .30)));
      ir.g *= .45;
      c += nacre*(1.-fa)*ir*(pow(1.-nv, 1.35)*(.16+.30*soi+.25*lamp+.38*remp)+.030*remp);
      c += nacre*(1.-fa)*vec3(.62, .60, .72)*pow(1.-nv, 3.2)*.42*smoothstep(-.4, .7, n.y);
    }
    c *= mix(1., .72, exp(-max(P.y, 0.)*5.));
  }
  float fo_ = 1.-exp(-t*.0125);
  c = mix(c, brume(rd), clamp(fo_+.16*exp(-max(P.y, 0.)*1.1)*smoothstep(4., 14., t), 0., 1.));
  o = vec4(ton(c)*al, al);
}
`;
const FETR = geant_(DX),
  AUTRE = () => geant_(!DX).replace('/*T*/', '\nbool tous = false;').replace('/*U*/', '||tous');

/* ---- l'eau : propagation des ondes, lait et encre qui s'y perdent ---- */
const FOND =
  COM +
  `
in vec2 uv;
out vec4 o;
uniform sampler2D T;
uniform vec2 tx;
uniform vec4 dom, sp[12], sd[6];
// dec : quand il nage, l'eau défile sous lui. Toujours d'un nombre entier de points, pour ne rien ramollir
uniform float dt, time, dte, dec;
void main() {
  vec2 w = dom.xy+uv*dom.zw, a = uv+vec2(0., dec);
  vec4 c = texture(T, a);
  float m = (texture(T, a+vec2(tx.x, 0.)).r+texture(T, a-vec2(tx.x, 0.)).r+texture(T, a+vec2(0., tx.y)).r+texture(T, a-vec2(0., tx.y)).r)*.25;
  float v = (c.g+(m-c.r)*1.05)*.9915, h = (c.r+v)*.9985;
  for(int i = 0;i<12;i++) {
    if(sp[i].z<=0.)continue;
    vec2 d = (w-sp[i].xy)/sp[i].z;
    h += sp[i].w*exp(-dot(d, d))*dt;
  }
  vec2 dy = c.ba;
  // le lait et l'encre dérivent lentement : une fois par image suffit, au dernier pas. dte : tout le temps à rattraper
  if(dte>0.) {
    float e = .12;
    vec2 q = w*.55+time*.03;
    float n0 = fb(q), nx = fb(q+vec2(e, 0.)), nz = fb(q+vec2(0., e));
    vec2 ve = vec2(nz-n0, -(nx-n0))/e*.34;
    ve -= vec2(texture(T, a+vec2(tx.x, 0.)).r-texture(T, a-vec2(tx.x, 0.)).r, texture(T, a+vec2(0., tx.y)).r-texture(T, a-vec2(0., tx.y)).r)*1.6;
    dy = texture(T, a-ve*dte/dom.zw).ba*exp(-dte*vec2(.55, .32));
    for(int i = 0;i<6;i++) {
      if(sd[i].z<=0.)continue;
      vec2 d = (w-sd[i].xy)/sd[i].z;
      float g = exp(-dot(d, d))*(.6+.8*ns(w*3.+time));
      if(sd[i].w>0.)dy.x += g*sd[i].w*dte;
      else dy.y -= g*sd[i].w*dte;
    }
  }
  vec2 b = smoothstep(vec2(0.), vec2(.02), uv)*smoothstep(vec2(0.), vec2(.02), 1.-uv);
  // ce qui entre dans le bassin est de l'eau calme
  h *= mix(.9, 1., min(b.x, b.y))*step(0., a.y)*step(a.y, 1.);
  dy *= step(0., a.y)*step(a.y, 1.);
  o = vec4(clamp(h, -1.2, 1.2), clamp(v, -1., 1.), clamp(dy, 0., 1.4));
}
`;
/* ---- image du lieu et de l'eau ---- */
const FLIEU =
  COM +
  LIEU +
  `
in vec2 uv;
out vec4 o;
uniform vec2 A, tw_;
uniform vec3 cam, enc, enb;
uniform vec2 sh;
uniform float F, amb, sepa, voile;
uniform vec4 dom;
uniform sampler2D TW, TR, TS, TJ;
uniform vec2 lec, ldc, dr_, trs;
uniform float lk, jo, jz;
uniform vec4 je;
uniform vec3 jc;
void main() {
  vec2 p = (uv*2.-1.)*A;
  vec3 rd = normalize(vec3(p+sh, -F));
  float tw = rd.y<-1e-4?-cam.y/rd.y:1e5;
  vec4 de = decor(cam, rd, tw);
  vec3 c;
  if(de.w<0.) {
    vec3 w = cam+rd*tw;
    vec2 u = (w.xz-dom.xy)/dom.zw;
    vec4 s = vec4(0.);
    vec2 g = vec2(0.);
    if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.) {
      s = texture(TW, u);
      g = vec2(texture(TW, u+vec2(tw_.x, 0.)).r-texture(TW, u-vec2(tw_.x, 0.)).r, texture(TW, u+vec2(0., tw_.y)).r-texture(TW, u-vec2(0., tw_.y)).r)*3.4;
    }
    vec2 wm = vec2(w.x, w.z-avz), f = wm*vec2(.9, 1.9);
    float n0 = ns(f+time*vec2(.21, .13)), n1 = ns(f*2.3-time*vec2(.17, .26));
    vec2 pe = vec2(ns(f+vec2(.4, 0.)+time*vec2(.21, .13))-n0+.5*(ns(f*2.3+vec2(.4, 0.)-time*vec2(.17, .26))-n1), ns(f+vec2(0., .4)+time*vec2(.21, .13))-n0+.5*(ns(f*2.3+vec2(0., .4)-time*vec2(.17, .26))-n1));
    vec3 n = normalize(vec3(-(g+pe*.055)/(1.+tw*.055), 1.).xzy);
    vec3 r = reflect(rd, n);
    r.y = max(abs(r.y), .004);
    vec4 dr = decor(w+vec3(0., .001, 0.), r, 1e5);
    float cf = clamp(dot(-rd, n), 0., 1.), fr = .34+.66*pow(1.-cf, 3.);
    c = ton(mix(vec3(.0045, .005, .0065), dr.rgb*vec3(.90, .92, .96), fr*.94));
    vec2 ur = uv+vec2(n.x*.55, n.z*.38)*F/(A*max(tw, 2.))*1.5;
    vec4 ch = texture(TR, min(clamp(ur+dr_, 0., 1.)*trs, trs-.5/vec2(textureSize(TR, 0))));
    c = ch.rgb*(.30+.62*fr)+c*(1.-ch.a*.96);
    if(s.a+s.b>.002) {
      vec3 li = vec3(1., .955, .88)*lamp*16./(9.+dot(lpo-w, lpo-w))+(bru*.9+sol*soi*.30)*amb+.02;
      vec3 ic = mix(enc, enb, sepa);
      float la_ = s.b*(.75+.5*fb(wm*2.2+time*.1)), en = s.a*(.7+.6*fb(wm*2.6-time*.08));
      c = mix(c, ton(vec3(.92)*li), smoothstep(.02, .9, la_)*.86);
      c = mix(c, ton(ic*(li*1.15+.10)), smoothstep(.02, .75, en)*.92);
    }
    if(eauC>.001) {
      vec2 fo = vec2(fb(w.xz*.55+time*.35), fb(w.xz*.55+9.-time*.3))-.5;
      float fl = smoothstep(.0, .85, eauC);
      vec2 u = vec2(w.x*.078, -(w.z-avz)*.078+time*.10)+fo*(1.-fl)*1.1+n.xz*(.04+.5*(1.-fl));
      vec3 tx = lignes(u, clamp(log2(tw*.085), 0., 5.5)+(1.-fl)*2.2);
      c = mix(c, mix(c*.65, ton(tx*mix(1.25, .34, vieux)+vec3(.004, .004, .008)), smoothstep(0., .5, fl)), smoothstep(0., .35, eauC));
      c += ton(tx*.9*(1.-fl)*smoothstep(0., .25, eauC))*.55;
    }
    // l'écran géant du passé : son image, et sa lueur, se reflètent dans l'eau (voir passe.js)
    if(jo>.01) {
      float t = (jz-w.z)/r.z;
      if(t>0.) {
        vec2 q = w.xy+r.xy*t-je.xy, b = abs(q)-je.zw;
        float de_ = length(max(b, 0.));
        vec3 im = textureLod(TJ, clamp(q/je.zw*.5+.5, 0., 1.), 1.2).rgb;
        c += jo*(.25+.75*fr)*(im*smoothstep(.12, 0., de_)*.8+jc*.16*exp(-de_*.75));
      }
    }
    float br_ = 1.-exp(-tw*.021);
    c = mix(c, ton(brume(rd)), br_*.82*(1.-.6*jo));
  }  else c = ton(de.rgb);
  if(pt.z>.001) {
    float D = cam.z-pt.x;
    if(D>.05) {
      vec2 q = ((p+sh)*D/F)*pt.y*vec2(.577, 1.)+.5;
      vec3 tx = q.x>-.6&&q.x<1.6?texture(TS, vec2(fract(q.x), q.y)).rgb:vec3(0.);
      float g = max(tx.r, max(tx.g, tx.b));
      c = mix(c, tx*1.05, pt.z*max(smoothstep(.16, .42, g), pt.w));
    }
  }
  // cône de la lampe dans la brume, et nappes au ras de l'eau
  vec2 q = p-lec;
  float l = length(q)+1e-4, a = dot(q/l, ldc);
  c += vec3(1., .95, .86)*lamp*(smoothstep(.70, .93, a)*exp(-l*1.35)*.17*smoothstep(.0, .12, l)+exp(-l*l*26./(lk*lk+.02))*.16);
  float ho = p.y+sh.y;
  if(abs(ho+.045)<.44) {
    float na = fb(vec2(p.x*1.6-time*.022, ho*7.+time*.01))*exp(-abs(ho+.045)*11.);
    c = mix(c, ton(brume(rd)*1.5), clamp(na*.62, 0., 1.));
  }
  c *= 1.-.34*smoothstep(.55, 1.75, length(p*vec2(.62, 1.)));
  c += (h1(gl_FragCoord.xy+fract(time)*37.)-.5)*.013;
  o = vec4(c*(1.-voile), 1.);
}
`;

/* ---- la chambre d'Ahmet : une photo de près, une de loin, et l'écran bien vivant entre les deux ----
   Deux étapes : 1, la pièce, qu'on garde tant que rien n'y bouge ; 0, l'écran, la vapeur et la lumière par-dessus */
const FCHB =
  COM +
  `
in vec2 uv;
out vec4 o;
uniform sampler2D AF, AL, AE, BF, BL, BE, TS, TP;
uniform vec4 za, zb, ec;
uniform vec2 A, ce, ech;
uniform int etape;
uniform vec3 jour, rip;
uniform float F, m, mz, lamp, ecr, flou_, time, voile_, vb, al;
vec3 dec(vec3 s) {
  s = pow(min(s, vec3(.986)), vec3(2.2));
  return s/(1.-s);
}
// l'inverse de ton()
vec3 noton(vec3 c) {
  vec3 y = pow(c, vec3(1.55)), b = 1.-.42*y;
  return (sqrt(b*b+.72*y)-b)/.36;
}
vec3 loin(vec2 t) {
  vec2 u = clamp((t-za.xy)*za.zw, .002, .998);
  return dec(texture(AF, u).rgb)*jour+dec(texture(AL, u).rgb)*lamp+dec(texture(AE, u).rgb)*ecr;
}
vec3 pres_(vec2 t) {
  vec2 u = clamp((t-zb.xy)*zb.zw, .002, .998);
  return dec(texture(BF, u).rgb)*jour+dec(texture(BL, u).rgb)*lamp+dec(texture(BE, u).rgb)*ecr;
}
vec3 vue(vec2 t, float k) {
  vec3 c = k<1.?loin(t):vec3(0.);
  if(k>0.) {
    vec2 b = (t-ec.xy)*(.4426/ec.z);
    c = mix(c, pres_(b), k);
  }
  return c;
}
void main() {
  vec2 p = (uv*2.-1.)*A, t = ce+p/(F*m);
  float k = smoothstep(1.35, 2.3, m/mz);
  vec3 c;
  if(etape==1) {
    if(flou_>.002) {
      c = vec3(0.);
      float j = h1(gl_FragCoord.xy);
      for(int i = 0;i<6;i++) {
        float f = 1.-flou_*(float(i)+j)/6.;
        c += vue(ec.xy+(t-ec.xy)*f, k);
      }
      c /= 6.;
    } else c = vue(t, k);
    o = vec4(ton(c), 1.);
    return;
  }
  c = texture(TP, min(uv*ech, ech-.5/vec2(textureSize(TP, 0)))).rgb;
  // l'écran : du code en train de s'écrire ; il ondule comme de l'eau quand on y entre
  vec2 q = (t-ec.xy)/ec.zw;
  float bx = max(abs(q.x)-1., abs(q.y)-1.)*ec.w, px = 1./(F*m)*2./600.;
  if(bx<px*3.) {
    vec2 qe = q*vec2(ec.z/ec.w, 1.), di = qe-vec2(0., rip.z);
    float d = length(di)+1e-3, on = rip.x*sin(d*15.-rip.y*11.)*exp(-d*1.1)*smoothstep(0., .35, rip.y*1.6-d*.5);
    vec2 u = q+di/d*on*.075;
    vec3 e = texture(TS, clamp(u*.5+.5, .001, .999)).rgb;
    e = pow(e, vec3(1.55))*1.9;
    e *= 1.+on*1.6;
    e += vec3(.010, .010, .017);
    e += vec3(.5, .48, .7)*max(on, 0.)*rip.x*.35;
    e *= .86+.14*smoothstep(1.02, .80, max(abs(q.x), abs(q.y)));
    c = mix(c, ton(e*ecr), smoothstep(px*2., -px, bx));
  }
  // la vapeur du café
  {
    vec2 v = t-vec2(-.0025, -.128);
    if(v.y>-.004&&v.y<.16&&abs(v.x)<.06&&m<1.8*mz) {
      float h = v.y/.14, x = v.x+.010*sin(h*7.-time*.9)*h+.012*(ns(vec2(h*3.-time*.35, time*.1))-.5);
      c = ton(noton(c)+vec3(1., .90, .78)*exp(-x*x/(.00002+.00018*h))*smoothstep(0., .10, h)*smoothstep(1., .35, h)*(.45+.55*ns(vec2(x*160., h*6.-time*.8)))*(.05+.11*lamp));
    }
  }
  c *= 1.-.34*smoothstep(.60, 1.75, length(p*vec2(.62, 1.)));
  if(voile_>.001) {
    if(vb>-5.)c *= 1.-voile_*1.32*smoothstep(vb-.20, vb+.12, p.y);
    else {
      c *= 1.-voile_*smoothstep(1., .25, length((p-vec2(-A.x, .55))/vec2(max(A.x*.95, .9), .85)));
      c *= 1.-voile_*1.05*smoothstep(.62, .95, p.y);
    }
  }
  c += (h1(gl_FragCoord.xy+fract(time)*37.)-.5)*.014;
  o = vec4(c, 1.)*al;
}
`;
/* ---- les caractères qui tombent : des lettres, puis des gouttes ---- */
const VGLY = `#version 300 es
precision highp float;
in vec2 q;
in vec4 gP, gC;
${PRJ}uniform vec2 A;
out vec2 u;
out vec4 v;
void main() {
  vec4 c = prj(gP.xyz);
  vec2 p = c.xy/c.w*vec2(asp, 1.);
  float k = gP.w*F/c.w, s = 1.-gC.z;
  u = q;
  v = gC;
  v.w *= smoothstep(.9, 3., c.w); // tout près de nous, une lettre s'efface : sinon elle teinte toute l'image au passage
  gl_Position = vec4((p+q*vec2(k*mix(.62, .085, s*s), k*mix(1., .95, s)))/A, c.z/c.w, 1.);
  if(gP.w<=0.)gl_Position = vec4(9.);
}
`;
const FGLY =
  COM +
  `
in vec2 u;
in vec4 v;
out vec4 o;
uniform sampler2D TG;
uniform float mir;
vec3 encre_(float k) {
  float m = mod(k, 5.);
  return m<1.?vec3(1., .50, .20):m<2.?vec3(.58, .40, 1.):m<3.?vec3(.95, .95, 1.):m<4.?vec3(.32, .50, 1.):vec3(1., .36, .52);
}
void main() {
  vec2 q = u*.5+.5;
  float g = texture(TG, vec2(mod(v.x, 8.)+q.x, 7.-floor(v.x/8.)+q.y)*.125).r, l = length(u);
  float d = smoothstep(1., .45, l)*.85;
  float a = mix(d, smoothstep(.35, .60, g), smoothstep(.15, .75, v.z))*v.w;
  o = vec4(ton(encre_(v.y)*mix(vec3(.55), vec3(1.), v.z)*1.2)*a, a*.35);
}
`;
/* ---- les gouttes d'encre ---- */
const VBIL = `#version 300 es
precision highp float;
in vec2 q;
${PRJ}uniform vec4 bil;
uniform vec2 A, eti;
uniform float prof;
out vec2 u;
out float kx;
void main() {
  vec4 c = prj(bil.xyz);
  vec2 p = c.xy/c.w*vec2(asp, 1.);
  float k = bil.w*F/c.w;
  kx = k;
  u = q*(1.25+1.15*length(eti));
  gl_Position = vec4((p+u*k)/A, prof*c.z/c.w, 1.);
}
`;
const FBIL =
  COM +
  `
in vec2 u;
in float kx;
out vec4 o;
uniform vec3 col, sol, bru, ldl;
uniform vec4 brb;
uniform float soi, lamp, time, ph, noir, al, mir, pxl;
uniform vec2 eti;
void main() {
  vec2 q = u;
  if(mir>.5)q.y = -q.y;
  float s = length(eti);
  if(s>.001) {
    vec2 d = eti/s;
    float a = dot(q, d), b = dot(q, vec2(-d.y, d.x));
    float k = 1.+s;
    a /= k;
    b *= sqrt(k)*(1.+.35*s*clamp(-a, 0., 1.));
    q = d*a+vec2(-d.y, d.x)*b;
  }
  float an = atan(q.y, q.x), R = 1.+.035*sin(an*3.+time*2.3+ph)+.025*sin(an*2.-time*1.7+ph*2.), l = length(q)/R, w = pxl/kx*1.3;
  if(l>1.+w)discard;
  float a = smoothstep(1.+w, 1.-w, l);
  l = min(l, .999);
  vec3 n = normalize(vec3(q/R, sqrt(1.-l*l)));
  float nv = n.z;
  vec3 L = normalize(ldl);
  float kd = clamp((dot(n, L)+.35)/1.35, 0., 1.);
  vec3 c = col*(kd*lamp*1.0+.20+bru*.9*(.6+.4*n.y));
  c += col*sol*soi*(.95*pow(1.-nv, 1.6)*(.45+.55*smoothstep(-.7, .7, n.y))+.55*smoothstep(.2, -.9, n.y)*(1.-nv));
  vec3 ir = .5+.5*cos(6.28318*(nv*1.35+n.y*.40+time*.05+vec3(0., .12, .30)));
  ir.g *= .45;
  c += noir*ir*pow(1.-nv, 1.7)*.62*(.35+soi+lamp*.5);
  float sp = pow(max(dot(reflect(vec3(0., 0., -1.), n), L), 0.), 90.);
  c += vec3(1.)*(sp*(.4+1.6*lamp)+smoothstep(.20, .13, length((q-vec2(-.36, .44))*vec2(1., 1.35)))*(.35+.55*lamp));
  float g = length(n.xy/max(nv, .12));
  c += (bru*.5+sol*soi*.35)*pow(1.-nv, 4.)*(.4+.6*sin(8./max(g, .3)));
  c = mix(c, brb.rgb, brb.a);
  o = vec4(ton(c), 1.)*a*al;
}
`;
/* ---- poussières ---- */
const VPOU = `#version 300 es
precision highp float;
in vec4 aB;
${PRJ}uniform float hau;
out float a;
void main() {
  a = aB.w;
  gl_Position = prj(aB.xyz);
  gl_PointSize = clamp(hau*.030/max(gl_Position.w, .4), 1.5, 26.);
}
`;
const FPOU =
  COM +
  `
in float a;
out vec4 o;
uniform vec3 tei;
void main() {
  float l = length(gl_PointCoord-.5)*2.;
  o = vec4(ton(tei*exp(-l*l*5.)*a*(1.-l)), 0.);
}
`;
/* ---- le halo passe devant lui, comme dans un vrai objectif ---- */
const FVOI =
  COM +
  `
in vec2 uv;
out vec4 o;
uniform vec2 A, so, lec;
uniform vec3 sol;
uniform float soi, ecl, lamp, lk;
void main() {
  vec2 p = (uv*2.-1.)*A;
  float l = length(p-so), m = length(p-lec);
  vec3 c = sol*soi*(.085*exp(-l*l*3.2)+.060*exp(-l*1.7))*(1.-.62*ecl)+vec3(1., .95, .86)*lamp*(.10*exp(-m*7.)+.030*exp(-m*2.));
  c += (h1(gl_FragCoord.xy)-.5)*.004;
  o = vec4(max(c, 0.), 0.);
}
`;
/* ---- le mouvement : où se trouvait, à l'image d'avant, ce qu'on voit ici ? ----
   Sans lui, la finesse rassemblée se perd dès qu'il bouge, et ses contours deviennent dentelés.
   Chaque morceau de lui (tête, corps, bras, feuille, sculpture) sait d'où il vient ; le plus proche l'emporte */
const FMOU =
  COM +
  `
in vec2 uv;
out vec4 o;
uniform highp sampler2D ZP;
uniform vec2 si, A, sh, sh0, shv;
uniform vec3 cam, camv, hc, hcv, bc, bcv, bh, fc, fcv;
uniform vec3 ec[4], ei[4], ecv[4], eiv[4];
uniform vec4 ba[6], be[6], bav[6], bev[6];
uniform mat3 M, Mv;
// avz, dav : les mètres parcourus dans le tunnel, et combien depuis l'image d'avant
uniform float F, Fv, hk, hkv, gp, fg, fs, fsv, avz, dav;
// st : les sculptures, pieds et taille ; sd : de combien elles ont bougé
uniform vec4 st[5];
uniform vec3 sd[5];
uniform int nbr, nst;
void main() {
  // le point le plus proche de l'oeil dans le voisinage : le bord du décor suit ainsi l'objet qui passe devant
  ivec2 c = ivec2(uv*si), mx = ivec2(si)-1;
  float z = 1.;
  for(int y = -1;y<=1;y++)for(int x = -1;x<=1;x++)z = min(z, texelFetch(ZP, clamp(c+ivec2(x, y), ivec2(0), mx), 0).r);
  o = vec4(0.);
  if(z>.9999) {
    // le lieu, quand il défile : on cherche l'anneau qu'on voit ici. L'eau reflète le même tunnel, la tête en bas : même calcul
    if(abs(dav)<1e-4)return;
    vec2 r = (uv*2.-1.)*A+sh;
    float a = dot(r, r)+1e-6, b = dot(cam.xy, r), t = (-b+sqrt(max(b*b-a*(dot(cam.xy, cam.xy)-53.), 0.)))/a, k = floor((cam.z-F*t-avz)*.25)*4.+avz;
    if(k<-31.)return;
    vec2 p = cam.xy+r*(cam.z-k)/F, m = (((p-camv.xy)*Fv/max(camv.z-k+dav, .1)-shv)-(r-sh0))/A*.5;
    o = vec4(dot(m, m)<.0036?m:vec2(0.), 0., 1.);
    return;
  }
  float d = .2/(2.002-2.*z);
  vec3 P = cam+vec3(((uv*2.-1.)*A+sh)*d/F, -d), s = vec3(0.);
  // w : le poids d'un morceau, d'autant plus fort que le point est à sa surface
  float t = 0., w;
  vec3 q = M*(P-hc)/hk;
  w = max(abs(length(q)-(q.y>.25?1.25:1.))-(q.y>.25?.40:.08), 0.)*hk+.02;
  w = 1./(w*w*w);
  s += w*(hcv+hkv*(q*Mv)-P);
  t += w;
  for(int i = 0;i<4;i++) {
    vec3 u = (P-ec[i])*ei[i];
    w = max(length(u)-1., 0.)/max(ei[i].x, ei[i].y)+.05;
    w = 1./(w*w*w);
    s += w*(ecv[i]+u/eiv[i]-P);
    t += w;
  }
  for(int i = 0;i<6;i++)if(i<nbr*2) {
    vec3 u = P-ba[i].xyz;
    float h = clamp(dot(u, be[i].xyz)*be[i].w, 0., 1.);
    w = max(length(u-be[i].xyz*h)-ba[i].w, 0.)+.05;
    w = 1./(w*w*w);
    s += w*(bav[i].xyz-ba[i].xyz+(bev[i].xyz-be[i].xyz)*h);
    t += w;
  }
  if(gp>.02) {
    w = length(max(abs(P-bc)-bh, 0.))+.04;
    w = 1./(w*w*w);
    s += w*(bcv-bc);
    t += w;
  }
  if(fg>.02) {
    vec3 u = (P-fc)/fs;
    w = max(length(u-vec3(0., 1., 0.))-1.3, 0.)*fs+.04;
    w = 1./(w*w*w);
    s += w*(fcv+u*fsv-P);
    t += w;
  }
  for(int i = 0;i<5;i++)if(i<nst) {
    vec3 u = P-st[i].xyz;
    w = max(length(u.xz)-st[i].w, 0.)+max(abs(u.y-1.15*st[i].w)-1.25*st[i].w, 0.)+.03;
    w = 1./(w*w*w);
    s -= w*sd[i];
    t += w;
  }
  vec3 V = P+s/t;
  vec2 m = (((V.xy-camv.xy)*Fv/max(camv.z-V.z, .1)-shv)-((P.xy-cam.xy)*F/d-sh0))/A*.5;
  // un saut n'est pas un mouvement
  o = vec4(dot(m, m)<.0036?m:vec2(0.), 0., 1.);
}
`;
/* ---- la finesse : les images successives s'ajoutent, ce qui a bougé est corrigé par son voisinage ---- */
const FRAS =
  COM +
  `
in vec2 uv;
out vec4 o;
uniform sampler2D N, H;
uniform highp sampler2D MV;
uniform vec2 jt, si, sm_;
uniform float nb, amin, time;
// relire l'image d'avant entre deux points sans la ramollir : cinq lectures au lieu d'une, seulement là où ça bouge
vec3 hier(vec2 p) {
  vec2 t = vec2(textureSize(H, 0)), x = p*t, c = floor(x-.5)+.5, f = x-c, a = f*(-.5+f*(1.-.5*f)), b = 1.+f*f*(-2.5+1.5*f), d = f*(.5+f*(2.-1.5*f)), e = f*f*(-.5+.5*f), g = b+d, m = (c+d/g)/t, l = (c-1.)/t, r = (c+2.)/t;
  float w0 = g.x*a.y, w1 = a.x*g.y, w2 = g.x*g.y, w3 = e.x*g.y, w4 = g.x*e.y;
  return max((textureLod(H, vec2(m.x, l.y), 0.).rgb*w0+textureLod(H, vec2(l.x, m.y), 0.).rgb*w1+textureLod(H, m, 0.).rgb*w2+textureLod(H, vec2(r.x, m.y), 0.).rgb*w3+textureLod(H, vec2(m.x, r.y), 0.).rgb*w4)/(w0+w1+w2+w3+w4), 0.);
}
void main() {
  // le point calculé le plus proche et ses quatre voisins, chacun selon sa distance
  vec2 pi = (uv-jt)*si, f = fract(pi)-.5;
  ivec2 c = ivec2(floor(pi)), mx = ivec2(si)-1;
  vec3 v0 = texelFetch(N, clamp(c, ivec2(0), mx), 0).rgb, v1 = texelFetch(N, clamp(c+ivec2(1, 0), ivec2(0), mx), 0).rgb, v2 = texelFetch(N, clamp(c-ivec2(1, 0), ivec2(0), mx), 0).rgb, v3 = texelFetch(N, clamp(c+ivec2(0, 1), ivec2(0), mx), 0).rgb, v4 = texelFetch(N, clamp(c-ivec2(0, 1), ivec2(0), mx), 0).rgb;
  float pr = exp(-2.3*dot(f, f));
  vec4 g = pr*exp(-2.3+4.6*vec4(f.x, -f.x, f.y, -f.y));
  vec3 s = (v0*pr+v1*g.x+v2*g.y+v3*g.z+v4*g.w)/(pr+g.x+g.y+g.z+g.w), m = (v0+v1+v2+v3+v4)*.2, m2 = (v0*v0+v1*v1+v2*v2+v3*v3+v4*v4)*.2;
  vec3 e = sqrt(max(m2-m*m, 0.))*1.4+.004, h;
  // ce qu'on voyait ici, là où c'était à l'image d'avant
  vec2 mv = texelFetch(MV, ivec2(uv*sm_), 0).rg;
  if(dot(mv, mv)>1e-9)h = hier(uv+mv);
  else h = textureLod(H, uv, 0.).rgb;
  vec3 k = clamp(h, m-e, m+e);
  float a = clamp(mix(amin*.6, amin*2.2, pr*pr)+length(h-k)*2.2, 0., .85);
  a = min(1., max(a, mix(.75, 1.2, pr)/(nb+.75)));
  o = vec4(mix(k, s, a)+(h1(gl_FragCoord.xy+fract(time)*53.)-.5)*.001, 1.);
}
`;
const FNET =
  COM +
  `
in vec2 uv;
out vec4 o;
uniform sampler2D N;
uniform float net_, time;
void main() {
  vec2 e = 1./vec2(textureSize(N, 0));
  vec3 c = texture(N, uv).rgb, a = texture(N, uv+vec2(e.x, 0.)).rgb, b = texture(N, uv-vec2(e.x, 0.)).rgb, d = texture(N, uv+vec2(0., e.y)).rgb, f = texture(N, uv-vec2(0., e.y)).rgb;
  vec3 lo = min(c, min(min(a, b), min(d, f))), hi = max(c, max(max(a, b), max(d, f)));
  c = clamp(c+(c-(a+b+d+f)*.25)*net_*2., lo-.02, hi+.02);
  c += (h1(gl_FragCoord.xy+fract(time)*61.)-.5)*.012;
  o = vec4(c, 1.);
}
`;

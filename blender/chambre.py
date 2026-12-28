"""La chambre d'Ahmet, le soir, modélisée et éclairée avec Blender (Cycles).

    pip install bpy numpy opencv-python
    python3 chambre.py vue=a l=2200 s=32     l'ordinateur
    python3 chambre.py vue=p l=1000 s=48     le téléphone
    python3 chambre.py vue=b l=1400 s=48     devant l'écran, pour la plongée
    python3 images.py                        range les rendus dans src/images

Options : bord=x0,x1,y0,y1 ne rend qu'un morceau ; q=lampe ne rend qu'une lumière.
1 m = 2,7 unités. L'écran nous fait face, pour pouvoir y entrer tout droit.
"""

import os
import sys

ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, ICI)
from outils import *

ARG = dict(a.split('=') for a in sys.argv if '=' in a)
VUE = ARG.get('vue', 'a')
EX, EY, EZ = 1.02, 3.30, 3.40
EW, EH = 2.08, 1.20  # l'écran : centre et taille
ZM = 2.55  # le mur du fond
CAM = (0, CY, 10) if VUE in ('a', 'p') else (EX, EY, EZ + 2.35)
TAN = (
    (-1.0, 1.0, -0.52, 0.60)
    if VUE == 'a'
    else (-0.045, 0.355, -0.405, 0.475) if VUE == 'p' else (-0.86, 0.86, -0.54, 0.54)
)
LIT = mat('lit', '#2b3350', 0.95, bruit=0.14, bosse=0.35, sheen=0.5)
DRAP = mat('drap', '#cfc6b6', 0.95, bruit=0.06, bosse=0.25, sheen=0.3)
OREIL = mat('oreil', '#ddd5c6', 0.95, bruit=0.05, bosse=0.2, sheen=0.3)
PLAID = mat('plaid', '#8a4a30', 0.97, bruit=0.22, bosse=0.9, sheen=0.5)
RIDEAU = mat('rideau', '#4a4650', 0.95, bruit=0.1, sheen=0.4)
MURC = mat('murc', '#474a55', 0.92, bruit=0.10, bosse=0.12)
PLAFOND = mat('plafond', '#3a3a40', 0.95)
XG, XD, HP = -6.4, 6.6, 7.0
# ---------- la pièce
x = XG
while x < XD:
    z = ZM - random.uniform(0, 4)
    w = 0.40
    while z < 13:
        l = random.uniform(3, 6.5)
        boite(
            (x + w / 2, -0.06 + random.uniform(-0.005, 0.005), z + l / 2),
            (w - 0.010, 0.12, l - 0.012),
            PLANCHER,
            0.006,
            seg=2,
        )
        z += l
    x += w
boite((0.1, -0.2, 8), (XD - XG + 1, 0.12, 14), NOIR, 0)
# mur du fond, percé d'une fenêtre à droite
FX0, FX1, FY0, FY1 = 3.10, 5.95, 2.75, 5.95
boite(((XG - 0.2 + FX0) / 2, HP / 2, ZM - 0.15), (FX0 - XG + 0.2, HP + 0.4, 0.3), MURC, 0)
boite(((XD + 0.2 + FX1) / 2, HP / 2, ZM - 0.15), (XD + 0.2 - FX1, HP + 0.4, 0.3), MURC, 0)
boite(((FX0 + FX1) / 2, FY0 / 2 - 0.05, ZM - 0.15), (FX1 - FX0, FY0 + 0.1, 0.3), MURC, 0)
boite(((FX0 + FX1) / 2, (FY1 + HP + 0.2) / 2, ZM - 0.15), (FX1 - FX0, HP + 0.2 - FY1, 0.3), MURC, 0)
boite((XG - 0.15, HP / 2, 8), (0.3, HP + 0.4, 12), MURC, 0)
boite((XD + 0.15, HP / 2, 8), (0.3, HP + 0.4, 12), MURC, 0)
boite((0.1, HP + 0.1, 8), (XD - XG + 0.8, 0.2, 12), PLAFOND, 0)
boite((0.1, HP / 2, 13.2), (XD - XG + 0.8, HP + 0.4, 0.2), MURC, 0)
boite((0.1, 0.16, ZM + 0.05), (XD - XG, 0.32, 0.08), NOYER, 0.015)
BLANC = mat('cadre', '#c9c2b4', 0.5)
for a, b, c, d in (
    ((FX0 + FX1) / 2, FY0 - 0.03, FX1 - FX0 + 0.30, 0.12),
    ((FX0 + FX1) / 2, FY1 + 0.03, FX1 - FX0 + 0.30, 0.12),
):
    boite((a, b, ZM + 0.02), (c, d, 0.22), BLANC, 0.02)
for X in (FX0 - 0.03, FX1 + 0.03, (FX0 + FX1) / 2):
    boite((X, (FY0 + FY1) / 2, ZM + 0.0), (0.11, FY1 - FY0, 0.16), BLANC, 0.02)
boite(((FX0 + FX1) / 2, 4.55, ZM - 0.02), (FX1 - FX0, 0.08, 0.10), BLANC, 0.015)
boite((4.425, FY0 - 0.12, ZM + 0.18), (2.10, 0.08, 0.42), BLANC, 0.02)
# la ville, dehors : des immeubles et quelques fenêtres allumées
IMM = mat('imm', '#0b0d14', 0.9)
FENA = mat('fena', '#000000', 0.5, emit='#ffc27a', force=1)
for i in range(16):
    z = ZM - 6 - random.uniform(0, 5)
    X = random.uniform(3.2, 6.4) * (10 - z) / 7.4
    h = 3.3 + random.uniform(-0.2, 1.9) * (10 - z) / 16
    W = random.uniform(0.9, 2.0)
    boite((X, h / 2, z), (W, h, 1.0), IMM, 0)
    for _ in range(9):
        if random.random() < 0.55:
            boite(
                (X + random.uniform(-0.42, 0.42) * W, h - random.uniform(0.15, 1.7), z + 0.52),
                (0.10, 0.15, 0.02),
                FENA,
                0,
            )


# rideau : un tissu plissé, tiré sur le côté
def rideau(x0, x1, y0, y1, z, m, n=9):
    N, M = 90, 16
    vs = []
    fs = []
    for j in range(M + 1):
        for i in range(N + 1):
            u, v = i / N, j / M
            vs.append(
                (
                    x0 + (x1 - x0) * u + 0.05 * math.sin(v * 4 + u * 9),
                    -(
                        z
                        + 0.13 * math.sin(u * math.pi * 2 * n) * (0.6 + 0.4 * v)
                        + 0.03 * math.sin(u * 31 + v * 5)
                    ),
                    y1 + (y0 - y1) * v,
                )
            )
    for j in range(M):
        for i in range(N):
            a = j * (N + 1) + i
            fs.append((a, a + 1, a + N + 2, a + N + 1))
    me = bpy.data.meshes.new('r')
    me.from_pydata(vs, [], fs)
    me.update()
    o = bpy.data.objects.new('r', me)
    poser(o, m)
    t = o.modifiers.new('s', 'SOLIDIFY')
    t.thickness = 0.03


rideau(2.60, 3.30, 0.35, 6.35, ZM + 0.34, RIDEAU, 6)
rideau(5.55, 6.55, 0.35, 6.35, ZM + 0.34, RIDEAU, 6)
cyl((4.55, 6.42, ZM + 0.34), 0.045, 4.4, ACIER, axe='x', n=20)
# ---------- le bureau
BX, BZ, BY = 1.75, 3.55, 2.0
boite(
    (BX - 0.25, BY - 0.06, BZ + 0.30), (5.2, 0.13, 2.35), TABLE, 0.03
)  # le plateau va de x=-1,10 à 4,10 : le pied de la lampe tient entièrement dessus
for dx in (-2.70, 2.2):
    for dz in (-0.75, 1.30):
        boite((BX + dx, 0.94, BZ + dz), (0.10, 1.88, 0.10), ACIER, 0.01)
boite((3.35, 1.22, BZ + 0.25), (1.15, 1.35, 1.7), NOYER, 0.03)
[boite((3.35, 0.80 + i * 0.42, BZ + 1.12), (1.04, 0.38, 0.05), NOYER, 0.02) for i in range(3)]
[boule((3.35, 0.80 + i * 0.42, BZ + 1.17), 0.04, LAITON) for i in range(3)]
# l'écran
tour((EX, BY + 0.01, EZ - 0.10), [(0, 0), (0.42, 0), (0.44, 0.025), (0.42, 0.05), (0, 0.055)], ACIER)
boite((EX, BY + 0.62, EZ - 0.17), (0.15, 1.20, 0.06), ACIER, 0.02)
boite((EX, EY, EZ - 0.055), (EW + 0.10, EH + 0.10, 0.10), NOIR, 0.035)
ECRANM = mat('ecranm', '#000000', 0.25)
image((EX, EY, EZ), EW, EH, ECRANM)
boite((EX - 0.05, BY + 0.045, EZ + 1.18), (1.35, 0.06, 0.46), PLASTIC, 0.025)
for i in range(13):
    for j in range(4):
        boite(
            (EX - 0.05 + (i - 6) * 0.096, BY + 0.085, EZ + 1.18 + (j - 1.5) * 0.098),
            (0.080, 0.03, 0.080),
            ROUILLE if (i, j) == (12, 1) else ARDOISE,
            0.012,
            seg=2,
        )
boule((EX + 0.98, BY + 0.045, EZ + 1.22), 0.115, PLASTIC, (1, 0.5, 1.45))
boite((EX - 0.05 + 0.45, BY + 0.012, EZ + 1.2), (2.6, 0.02, 0.86), mat('tapisb', '#1b1c22', 0.9), 0.01)
# la tasse, le carnet, les livres, les petits mots
tx, tz = -0.02, 4.10
tour(
    (tx, BY + 0.005, tz),
    [(0, 0), (0.15, 0), (0.18, 0.03), (0.19, 0.40), (0.175, 0.41), (0.165, 0.39), (0.16, 0.06), (0, 0.05)],
    CERAM,
)
tour((tx, BY + 0.005, tz), [(0, 0.33), (0.165, 0.33)], CAFE)
tour(
    (tx - 0.23, BY + 0.22, tz + 0.02),
    [(0.12 + 0.028 * math.cos(a), 0.028 * math.sin(a)) for a in [2 * math.pi * i / 14 for i in range(15)]],
    CERAM,
    rx=math.pi / 2,
)
boite((2.72, BY + 0.04, 4.55), (0.74, 0.07, 1.0), CUIR, 0.02, ry=-0.22)
boite((2.60, BY + 0.10, 4.60), (0.035, 0.035, 0.80), OCRE, 0.01, ry=0.5)
y = BY + 0.005
for i in range(4):
    h = random.uniform(0.10, 0.17)
    boite(
        (3.42 + random.uniform(-0.04, 0.04), y + h / 2, 3.25),
        (1.0, h, 0.74),
        LIVRES[(i * 3 + 1) % 10],
        0.015,
        ry=random.uniform(-0.12, 0.12),
    )
    y += h
boite((3.42, y + 0.16, 3.25), (0.40, 0.30, 0.36), ARGILE, 0.02, ry=0.4)
me = bpy.data.meshes.new('t')
a, b, h = 0.27, 0.24, 0.24
me.from_pydata(
    [(-a, -b, 0), (a, -b, 0), (a, b, 0), (-a, b, 0), (-a, 0, h), (a, 0, h)],
    [],
    [(0, 1, 5, 4), (2, 3, 4, 5), (0, 4, 3), (1, 2, 5), (0, 3, 2, 1)],
)
me.update()
o = bpy.data.objects.new('t', me)
o.location = V(3.42, y + 0.30, 3.25)
poser(o, ARGILE, 0.02, 2, (0, 0, 0.4))
MOTS = [mat('mot%d' % i, c, 0.85) for i, c in enumerate(('#e7b04a', '#e58a6a', '#efe6d2', '#9fb0dc'))]
# étagère au-dessus de l'écran
boite((1.17, 5.05, ZM + 0.33), (2.64, 0.09, 0.64), CHENE, 0.015)
[boite((X, 4.92, ZM + 0.28), (0.05, 0.18, 0.46), ACIER, 0.01) for X in (0.15, 2.2)]
X = -0.05
while X < 1.35:
    e = random.uniform(0.10, 0.20)
    h = random.uniform(0.62, 0.95)
    boite((X + e / 2, 5.10 + h / 2, ZM + 0.32), (e - 0.008, h, 0.48), random.choice(LIVRES), 0.012, seg=2)
    X += e
boite((X + 0.20, 5.10 + 0.36, ZM + 0.32), (0.13, 0.78, 0.48), ROUILLE, 0.012, rz=-0.30)
tour(
    (2.10, 5.10, ZM + 0.34),
    [
        (0, 0),
        (0.16, 0),
        (0.21, 0.17),
        (0.19, 0.36),
        (0.10, 0.44),
        (0.12, 0.50),
        (0.10, 0.50),
        (0.08, 0.44),
        (0, 0.42),
    ],
    ARDOISE,
)
for i in range(6):
    a = random.uniform(0, 6.28)
    h = random.uniform(0.5, 0.95)
    P = [
        (2.10, 5.5, ZM + 0.34),
        (2.10 + 0.10 * math.cos(a), 5.6 + h * 0.45, ZM + 0.34 + 0.05 * math.sin(a)),
        (2.10 + 0.32 * math.cos(a), 5.55 + h, ZM + 0.34 + 0.12 * math.sin(a)),
    ]
    tube(P, 0.012, SABLE)
    [
        boule(
            (P[2][0] + random.uniform(-0.09, 0.09), P[2][1] - random.uniform(0, 0.3), P[2][2]),
            random.uniform(0.025, 0.045),
            CREME,
            n=10,
        )
        for _ in range(4)
    ]
# les croquis : le géant, dessiné par Ahmet
for i, (X, Y, k, a) in enumerate(((-0.62, 4.55, 0.86, 0.03), (-0.42, 3.30, 0.62, -0.05))):
    image(
        (X, Y, ZM + 0.02),
        0.92 * k,
        1.22 * k,
        mat('cr%d' % i, '#ffffff', 0.9, img='croquis%d.png' % (1 + i * 2)),
        rz=a,
        courbe=0.03,
    )
for i, (X, Y) in enumerate(((2.45, 3.95), (2.42, 3.50), (2.75, 4.18))):
    image((X, Y, ZM + 0.02), 0.30, 0.30, MOTS[i], rz=random.uniform(-0.1, 0.1), courbe=0.05)
# la chaise, vue de dos, et sa veste
cx, cz = 1.55, 6.20
cyl((cx, 0.62, cz), 0.07, 0.9, ACIER)
for i in range(5):
    a = 2 * math.pi * i / 5 + 0.3
    boite((cx + 0.5 * math.cos(a), 0.18, cz + 0.5 * math.sin(a)), (1.0, 0.08, 0.10), ACIER, 0.02, ry=-a)
cr = math.radians(180 - 14)
loc = lambda a, b: (cx + a * math.cos(cr) + b * math.sin(cr), cz - a * math.sin(cr) + b * math.cos(cr))
ASSISE = boite((cx, 1.18, cz), (1.30, 0.22, 1.24), CUIR, 0.10, ry=cr, seg=5)
p = loc(0, -0.68)
DOSSIER = boite((p[0], 1.92, p[1]), (1.18, 1.05, 0.16), CUIR, 0.08, ry=cr, seg=5)


def veste():
    nx, ny = 46, 70
    W_, L_ = 1.62, 2.9
    vs = []
    fs = []
    e = 0.12
    hd = 0.50
    for j in range(ny + 1):
        s_ = (j / ny - 0.46) * L_
        for i in range(nx + 1):
            u = i / nx - 0.5
            t = abs(s_) - e * 1.2
            y, b = (
                (hd + 0.06, s_ * 0.8)
                if t < 0
                else (hd + 0.05 - t, math.copysign(e + 0.02 + 0.05 * math.sin(u * 9 + j * 0.05), s_))
            )
            vs.append((u * W_ * (1 - 0.10 * max(0, t)), -b, y))
    for j in range(ny):
        for i in range(nx):
            a = j * (nx + 1) + i
            fs.append((a, a + 1, a + nx + 2, a + nx + 1))
    me = bpy.data.meshes.new('veste')
    me.from_pydata(vs, [], fs)
    me.update()
    o = bpy.data.objects.new('veste', me)
    p = loc(0, -0.68)
    o.location = V(p[0], 1.94, p[1])
    o.rotation_euler = (0, 0, cr)
    sc.collection.objects.link(o)
    o.data.materials.append(LAINE)
    for c in (DOSSIER, ASSISE):
        c.modifiers.new('col', 'COLLISION')
        c.collision.thickness_outer = 0.025
        c.collision.cloth_friction = 28
    vg = o.vertex_groups.new(name='pin')
    k = round(0.46 * ny)
    vg.add([j * (nx + 1) + i for j in range(k - 2, k + 3) for i in range(6, nx - 5)], 1.0, 'ADD')
    m = o.modifiers.new('cl', 'CLOTH')
    s = m.settings
    s.vertex_group_mass = 'pin'
    s.quality = 6
    s.mass = 0.35
    s.tension_stiffness = 22
    s.compression_stiffness = 22
    s.shear_stiffness = 8
    s.bending_stiffness = 0.7
    m.collision_settings.use_self_collision = False
    m.collision_settings.distance_min = 0.02
    sc.frame_start = 1
    sc.frame_end = 46
    m.point_cache.frame_start = 1
    m.point_cache.frame_end = 46
    for f in range(1, 47):
        sc.frame_set(f)
    dg = bpy.context.evaluated_depsgraph_get()
    nm = bpy.data.meshes.new_from_object(o.evaluated_get(dg))
    o.modifiers.clear()
    o.data = nm
    t = o.modifiers.new('s', 'SOLIDIFY')
    t.thickness = 0.035
    u = o.modifiers.new('ss', 'SUBSURF')
    u.levels = u.render_levels = 1
    for q in nm.polygons:
        q.use_smooth = True
    for c in (DOSSIER, ASSISE):
        c.modifiers.remove(c.modifiers['col'])
    sc.frame_set(1)


if VUE in ('a', 'p'):
    veste()
# ---------- le lit, le long du mur
lx0, lx1, lz0, lz1 = -6.2, -1.35, ZM + 0.12, 5.55
boite(((lx0 + lx1) / 2, 0.50, (lz0 + lz1) / 2), (lx1 - lx0, 0.55, lz1 - lz0), CHENE, 0.04)
boite((lx0 + 0.08, 1.45, (lz0 + lz1) / 2), (0.16, 2.2, lz1 - lz0 + 0.1), CHENE, 0.05)
boite(((lx0 + lx1) / 2, 1.02, (lz0 + lz1) / 2), (lx1 - lx0 - 0.2, 0.55, lz1 - lz0 - 0.12), DRAP, 0.18, seg=6)
MATELAS = sc.collection.objects[-1]
TETE = sc.collection.objects[-2]


def etoffe(n, col, trame=0, sheen=0.4):
    """tissu : une couleur un peu inégale, un grain fin, et des côtes si c'est un tricot"""
    m = mat(n, col, 0.95, bruit=0.10, sheen=sheen)
    N = m.node_tree.nodes
    L = m.node_tree.links
    g = N.new('ShaderNodeNewGeometry')
    b = N['Principled BSDF']
    x = N.new('ShaderNodeTexNoise')
    x.inputs['Scale'].default_value = 55
    x.inputs['Detail'].default_value = 4
    L.new(g.outputs['Position'], x.inputs['Vector'])
    u = N.new('ShaderNodeBump')
    u.inputs['Strength'].default_value = 0.10
    u.inputs['Distance'].default_value = 0.02
    L.new(x.outputs[0], u.inputs['Height'])
    L.new(u.outputs['Normal'], b.inputs['Normal'])
    if trame:
        a = N.new('ShaderNodeAttribute')
        a.attribute_name = 'UVMap'
        w = N.new('ShaderNodeTexWave')
        w.wave_type = 'BANDS'
        w.bands_direction = 'X'
        w.inputs['Scale'].default_value = trame
        w.inputs['Distortion'].default_value = 0.6
        w.inputs['Detail'].default_value = 1
        L.new(a.outputs['Vector'], w.inputs['Vector'])
        v = N.new('ShaderNodeBump')
        v.inputs['Strength'].default_value = 0.55
        v.inputs['Distance'].default_value = 0.03
        L.new(w.outputs[0], v.inputs['Height'])
        L.new(u.outputs['Normal'], v.inputs['Normal'])
        L.new(v.outputs['Normal'], b.inputs['Normal'])
    return m


def simuler(o, F, masse, plie, obst, gonfle=0, marge=0.03, large=0, frotte=18):
    """laisse tomber un tissu sur les obstacles, puis garde sa forme"""
    for c in obst:
        if 'col' not in c.modifiers:
            c.modifiers.new('col', 'COLLISION')
        c.collision.thickness_outer = marge
        c.collision.cloth_friction = frotte
    m = o.modifiers.new('cl', 'CLOTH')
    q = m.settings
    q.quality = 7
    q.mass = masse
    q.tension_stiffness = q.compression_stiffness = 18
    q.shear_stiffness = 6
    q.bending_stiffness = plie
    q.air_damping = 2
    q.tension_damping = q.compression_damping = 8
    q.bending_damping = 0.8
    m.collision_settings.use_self_collision = False
    m.collision_settings.distance_min = marge
    m.collision_settings.collision_quality = 3
    if large:
        q.shrink_min = -large
    if gonfle:
        q.use_pressure = True
        q.uniform_pressure_force = gonfle
    sc.frame_start = 1
    sc.frame_end = F
    m.point_cache.frame_start = 1
    m.point_cache.frame_end = F
    for f in range(1, F + 1):
        sc.frame_set(f)
    nm = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    o.modifiers.clear()
    o.data = nm
    for c in obst:
        c.modifiers.remove(c.modifiers['col'])
    for k in nm.polygons:
        k.use_smooth = True
    sc.frame_set(1)
    return o


def nappe(n, c, lx, lz, nx, nz, m, plis=0):
    from mathutils import noise

    vs = []
    fs = []
    uv = []
    for j in range(nz + 1):
        for i in range(nx + 1):
            u, v = i / nx - 0.5, j / nz - 0.5
            vs.append(
                (
                    u * lx,
                    -v * lz,
                    0.012 * math.sin(u * 23 + v * 9)
                    + 0.012 * math.sin(v * 31 - u * 7)
                    + plis * noise.noise(Vector((u * lx * 1.1, v * lz * 0.8 + u * 1.3, 3.7)))
                    + plis * 0.5 * noise.noise(Vector((u * lx * 2.6 + v, v * lz * 1.7, 8.1))),
                )
            )
            uv.append((u * lx, v * lz))
    for j in range(nz):
        for i in range(nx):
            a = j * (nx + 1) + i
            fs.append((a, a + nx + 1, a + nx + 2, a + 1))
    me = bpy.data.meshes.new(n)
    me.from_pydata(vs, [], fs)
    l = me.uv_layers.new(name='UVMap')
    for k in me.loops:
        l.data[k.index].uv = uv[k.vertex_index]
    me.update()
    o = bpy.data.objects.new(n, me)
    o.location = V(*c)
    sc.collection.objects.link(o)
    o.data.materials.append(m)
    return o


def epais(o, e, lisse=1):
    t = o.modifiers.new('s', 'SOLIDIFY')
    t.thickness = e
    t.offset = 1
    u = o.modifiers.new('ss', 'SUBSURF')
    u.levels = u.render_levels = lisse
    return o


def oreiller(n, c, t, rot, m, obst, g):
    import bmesh

    me = bpy.data.meshes.new(n)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1)
    bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=17, use_grid_fill=True)
    for v in bm.verts:
        v.co = Vector((v.co.x * t[0], v.co.y * t[2], v.co.z * t[1]))
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new(n, me)
    o.location = V(*c)
    o.rotation_euler = rot
    sc.collection.objects.link(o)
    o.data.materials.append(m)
    simuler(o, 45, 0.35, 0.9, obst, gonfle=g, marge=0.02, large=0.05)
    u = o.modifiers.new('ss', 'SUBSURF')
    u.levels = u.render_levels = 1
    return o


if VUE != 'b':
    SOLB = boite((-3.8, 0.0, 4.2), (6, 0.02, 5), NOIR, 0)
    MURB = boite((-3.8, 2.5, ZM + 0.03), (6, 5, 0.02), NOIR, 0)
    COUETTE = nappe(
        'couette', (-3.02, 1.75, 4.48), 3.90, 3.60, 86, 80, etoffe('couette', '#2c3552'), plis=0.34
    )
    simuler(COUETTE, 58, 0.30, 0.55, [MATELAS, SOLB, MURB], large=0.085, marge=0.035, frotte=60)
    epais(COUETTE, 0.11)
    O1 = oreiller(
        'or1',
        (-5.28, 1.62, 3.95),
        (1.32, 0.17, 2.10),
        (0, -0.12, 0.03),
        etoffe('taie', '#d8d0c1'),
        [MATELAS, TETE, MURB],
        7.0,
    )
    O2 = oreiller(
        'or2',
        (-5.20, 2.20, 4.04),
        (1.22, 0.16, 1.92),
        (0, -0.30, -0.09),
        etoffe('taie2', '#2c3552'),
        [MATELAS, TETE, MURB, O1],
        6.0,
    )
    PLAIDO = nappe('plaid', (-2.02, 2.05, 4.62), 1.45, 3.75, 34, 86, etoffe('plaid2', '#8f4b30', trame=9.0))
    simuler(PLAIDO, 70, 0.40, 0.7, [COUETTE, SOLB], large=0.05, marge=0.05, frotte=40)
    epais(PLAIDO, 0.045)
    for o in (SOLB, MURB):
        bpy.data.objects.remove(o)
# table de nuit, livre, réveil : retirés (le bureau va maintenant jusque-là), gardés hors champ pour ne rien changer au reste
boite((-0.98, -9.62, 3.05), (0.62, 1.20, 0.72), NOYER, 0.03)
boite((-0.98, -9.27, 3.05), (0.42, 0.09, 0.52), BORDEAUX, 0.012, ry=0.3)
boite((-0.95, -9.35, 3.05), (0.38, 0.07, 0.46), CREME, 0.012, ry=-0.1)
# le mur au-dessus du lit reste nu : c'est là que s'écrit son nom (le tableau est gardé hors champ)
boite((-3.9, -15.15, ZM + 0.03), (1.9, 1.35, 0.06), NOIR, 0.01)
image((-3.9, -15.15, ZM + 0.075), 1.76, 1.21, mat('toile', '#cfc6b2', 0.85))
# tapis
boite((0.6, 0.012, 7.4), (5.4, 0.03, 3.0), TAPIS2, 0.01)
boite((0.6, 0.018, 7.4), (5.1, 0.034, 2.7), TAPIS, 0.01)
# ---------- la lampe de bureau, à gauche de l'écran et jamais devant lui : la page redessine l'écran par-dessus
# ces images, et couperait l'abat-jour. Elle est aussi à gauche de ce que montre un téléphone, qui ne garde que
# sa lumière. Si on la déplace, changer LAMPE dans src/scene.js.
LA = (-0.83 if VUE != 'b' else -0.75, BY, 3.25)  # de tout près, un peu plus à droite : elle toucherait le bord de l'image
tour((LA[0], LA[1], LA[2]), [(0, 0), (0.21, 0), (0.22, 0.03), (0.205, 0.06), (0.03, 0.08), (0, 0.08)], LAITON)
tube([(LA[0], BY + 0.05, LA[2]), (LA[0] - 0.02, BY + 0.9, LA[2])], 0.028, LAITON)
tube(
    [
        (LA[0] - 0.02, BY + 0.88, LA[2]),
        (LA[0] + 0.0, BY + 1.30, LA[2] + 0.05),
        (LA[0] + 0.21, BY + 1.52, LA[2] + 0.25),
        (LA[0] + 0.32, BY + 1.42, LA[2] + 0.38),
    ],
    0.028,
    LAITON,
)
AJ = (LA[0] + 0.34, BY + 1.22, LA[2] + 0.40)
tour(
    AJ,
    [(0.05, 0.26), (0.08, 0.24), (0.245, -0.04), (0.254, -0.05), (0.242, -0.05), (0.07, 0.21), (0, 0.22)],
    mat('abatj', '#20222a', 0.4, 0.2),
)
AMP = mat('ampoule', '#fff3dd', 0.4, emit='#ffcf96', force=0)
boule((AJ[0], AJ[1] + 0.05, AJ[2]), 0.085, AMP)
# ---------- lumières
LARG = int(ARG.get('l', 700))
SPP = int(ARG.get('s', 32))
QUOI = ARG.get('q', 'fenetre,lampe,ecran').split(',')
PRE = ARG.get('sortie', VUE + '_')
cm = bpy.data.cameras.new('cam')
co = bpy.data.objects.new('cam', cm)
sc.collection.objects.link(co)
sc.camera = co
co.location = V(*CAM)
co.rotation_euler = (math.pi / 2, 0, 0)
W, HH = TAN[1] - TAN[0], TAN[3] - TAN[2]
cm.sensor_fit = 'HORIZONTAL'
cm.sensor_width = 36
cm.lens = 36 / W
cm.shift_x = (TAN[0] + TAN[1]) / 2 / W
cm.shift_y = (TAN[2] + TAN[3]) / 2 / W
cm.clip_start = 0.05
sc.render.resolution_x = LARG
sc.render.resolution_y = round(LARG * HH / W)
sc.render.engine = 'CYCLES'
cy = sc.cycles
cy.samples = SPP
cy.use_adaptive_sampling = True
cy.adaptive_threshold = 0.02
cy.use_denoising = True
cy.denoiser = 'OPENIMAGEDENOISE'
cy.denoising_input_passes = 'RGB_ALBEDO_NORMAL'
cy.max_bounces = 7
cy.diffuse_bounces = 5
cy.glossy_bounces = 4
cy.caustics_reflective = False
cy.caustics_refractive = False
cy.sample_clamp_indirect = 6
cy.blur_glossy = 0.6
sc.render.threads_mode = 'FIXED'
sc.render.threads = 2
sc.view_settings.view_transform = 'Raw'
sc.render.image_settings.file_format = 'OPEN_EXR'
sc.render.image_settings.color_depth = '32'
sc.render.use_persistent_data = True
wd = bpy.data.worlds.new('w')
sc.world = wd
wd.use_nodes = True
BG = wd.node_tree.nodes['Background']
BG.inputs[0].default_value = (0.75, 0.85, 1, 1)


def zone(c, w, h, p, col, rx=0, rz=0, sp=180, spec=1):
    l = bpy.data.lights.new('a', 'AREA')
    l.shape = 'RECTANGLE'
    l.size = w
    l.size_y = h
    l.energy = p
    l.color = col
    l.spread = math.radians(sp)
    l.specular_factor = spec
    o = bpy.data.objects.new('a', l)
    o.location = V(*c)
    o.rotation_euler = (rx, 0, rz)
    sc.collection.objects.link(o)
    o.visible_camera = False
    return o


m = bpy.data.materials.new('ciel')
m.use_nodes = True
N = m.node_tree.nodes
L = m.node_tree.links
N.clear()
e = N.new('ShaderNodeEmission')
g = N.new('ShaderNodeNewGeometry')
s = N.new('ShaderNodeSeparateXYZ')
r = N.new('ShaderNodeMapRange')
r.inputs[1].default_value = 1.0
r.inputs[2].default_value = 11.0
q = N.new('ShaderNodeValToRGB')
q.color_ramp.elements[0].color = (1.0, 0.74, 0.55, 1)
q.color_ramp.elements[1].color = (0.62, 0.76, 1.0, 1)
L.new(g.outputs['Position'], s.inputs[0])
L.new(s.outputs[2], r.inputs[0])
L.new(r.outputs[0], q.inputs[0])
L.new(q.outputs[0], e.inputs[0])
CIEL = e
ot = N.new('ShaderNodeOutputMaterial')
L.new(e.outputs[0], ot.inputs[0])
boite((5, 6, ZM - 13), (40, 26, 0.1), m, 0)
FEN = zone(
    ((FX0 + FX1) / 2, (FY0 + FY1) / 2, ZM + 0.06),
    FX1 - FX0 - 0.1,
    FY1 - FY0 - 0.1,
    620,
    (1, 0.95, 0.90),
    rx=-math.pi / 2,
)
REMF = zone((0, 6.6, 9), 6, 3, 170, (0.9, 0.95, 1.0), rx=math.radians(40))
lp = bpy.data.lights.new('l', 'SPOT')
lp.energy = 900
lp.color = (1, 0.76, 0.48)
lp.shadow_soft_size = 0.09
lp.spot_size = math.radians(150)
lp.spot_blend = 0.6
LAMPE = bpy.data.objects.new('l', lp)
LAMPE.location = V(AJ[0], AJ[1] + 0.02, AJ[2])
sc.collection.objects.link(LAMPE)
REM = zone((-2.0, 6.4, 8.5), 7, 3, 520, (1, 0.88, 0.74), rx=math.radians(48))
AE = AMP.node_tree.nodes['Principled BSDF'].inputs['Emission Strength']
FE = FENA.node_tree.nodes['Principled BSDF'].inputs['Emission Strength']
EC = zone((EX, EY, EZ + 0.03), EW, EH, 330, (0.72, 0.66, 1.0), rx=-math.pi / 2, spec=0.5)
import time

SORTIE = os.path.join(ICI, 'rendus', '')
os.makedirs(SORTIE, exist_ok=True)
if 'bord' in ARG:  # un morceau seulement : x0,x1,y0,y1 dans les unités de TAN
    x0, x1, y0, y1 = map(float, ARG['bord'].split(','))
    R_ = sc.render
    R_.use_border = R_.use_crop_to_border = True
    R_.border_min_x, R_.border_max_x = (x0 - TAN[0]) / W, (x1 - TAN[0]) / W
    R_.border_min_y, R_.border_max_y = (y0 - TAN[2]) / HH, (y1 - TAN[2]) / HH
for k in QUOI:
    f, l, e_ = k == 'fenetre', k == 'lampe', k == 'ecran'
    FEN.hide_render = REMF.hide_render = not f
    CIEL.inputs[1].default_value = 2.2 if f else 0
    BG.inputs[1].default_value = 0.03 if f else 0
    LAMPE.hide_render = REM.hide_render = not l
    AE.default_value = 14 if l else 0
    FE.default_value = 4 if l else 0
    EC.hide_render = not e_
    sc.render.filepath = SORTIE + PRE + k + '.exr'
    t = time.time()
    bpy.ops.render.render(write_still=True)
    print('RENDU', k, round(time.time() - t, 1), 's', flush=True)
    i = bpy.data.images.load(sc.render.filepath, check_existing=False)
    w, h = i.size
    import numpy as np

    a = np.empty(w * h * 4, np.float32)
    i.pixels.foreach_get(a)
    np.save(SORTIE + PRE + k + '.npy', a.reshape(h, w, 4)[::-1, :, :3])

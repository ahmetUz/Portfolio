"""Outils de modélisation. Repère de la page : x à droite, y en haut, z vers nous."""

import bpy
import math
import random
import sys
import os
from mathutils import Vector, Matrix

random.seed(11)
D = os.path.dirname(os.path.abspath(__file__)) + '/'
CY = 3.3
XL, XR, ZB, ZF, H = -7.6, 8.6, -17.0, 13.0, 7.7
V = lambda x, y, z: Vector((x, -z, y))
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene


def srgb(h):
    h = h.lstrip('#')
    c = [int(h[i : i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((v + 0.055) / 1.055) ** 2.4 if v > 0.04045 else v / 12.92 for v in c) + (1,)


MAT = {}


def mat(
    n,
    col='#808080',
    rough=0.6,
    metal=0,
    spec=0.5,
    emit=None,
    force=0,
    bruit=0,
    bosse=0,
    img=None,
    coat=0,
    sheen=0,
):
    if n in MAT:
        return MAT[n]
    m = bpy.data.materials.new(n)
    m.use_nodes = True
    N = m.node_tree.nodes
    L = m.node_tree.links
    b = N['Principled BSDF']
    b.inputs['Base Color'].default_value = srgb(col)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    b.inputs['Specular IOR Level'].default_value = spec
    if coat:
        b.inputs['Coat Weight'].default_value = coat
        b.inputs['Coat Roughness'].default_value = 0.15
    if sheen:
        b.inputs['Sheen Weight'].default_value = sheen
    if emit:
        b.inputs['Emission Color'].default_value = srgb(emit)
        b.inputs['Emission Strength'].default_value = force
    if img:
        t = N.new('ShaderNodeTexImage')
        t.image = bpy.data.images.load(D + 'textures/' + img)
        L.new(t.outputs['Color'], b.inputs['Base Color'])
        if force:
            L.new(t.outputs['Color'], b.inputs['Emission Color'])
            b.inputs['Emission Strength'].default_value = force
    if bruit or bosse:
        g = N.new('ShaderNodeNewGeometry')
        x = N.new('ShaderNodeTexNoise')
        x.inputs['Scale'].default_value = 1.6
        x.inputs['Detail'].default_value = 8
        L.new(g.outputs['Position'], x.inputs['Vector'])
        if bruit:
            r = N.new('ShaderNodeMix')
            r.data_type = 'RGBA'
            c = srgb(col)
            r.inputs[6].default_value = tuple(v * (1 - bruit) for v in c[:3]) + (1,)
            r.inputs[7].default_value = tuple(min(1, v * (1 + bruit)) for v in c[:3]) + (1,)
            L.new(x.outputs['Fac'] if 'Fac' in x.outputs else x.outputs[0], r.inputs[0])
            L.new(r.outputs[2], b.inputs['Base Color'])
        if bosse:
            y = N.new('ShaderNodeTexNoise')
            y.inputs['Scale'].default_value = 9
            y.inputs['Detail'].default_value = 6
            L.new(g.outputs['Position'], y.inputs['Vector'])
            u = N.new('ShaderNodeBump')
            u.inputs['Strength'].default_value = bosse
            u.inputs['Distance'].default_value = 0.05
            L.new(y.outputs[0], u.inputs['Height'])
            L.new(u.outputs['Normal'], b.inputs['Normal'])
    MAT[n] = m
    return m


def bois(n, a, b_, rough=0.45, axe=1, coat=0, ech=1.0):
    """bois : veines étirées le long de l'axe (repère Blender), nuance propre à chaque planche"""
    if n in MAT:
        return MAT[n]
    m = bpy.data.materials.new(n)
    m.use_nodes = True
    N = m.node_tree.nodes
    L = m.node_tree.links
    b = N['Principled BSDF']
    b.inputs['Specular IOR Level'].default_value = 0.45
    if coat:
        b.inputs['Coat Weight'].default_value = coat
        b.inputs['Coat Roughness'].default_value = 0.22
    g = N.new('ShaderNodeNewGeometry')
    o = N.new('ShaderNodeObjectInfo')
    mp = N.new('ShaderNodeVectorMath')
    mp.operation = 'MULTIPLY_ADD'
    s = [6.5 * ech] * 3
    s[axe] = 0.42 * ech
    mp.inputs[1].default_value = s
    L.new(g.outputs['Position'], mp.inputs[0])
    cb = N.new('ShaderNodeCombineXYZ')
    ml = N.new('ShaderNodeMath')
    ml.operation = 'MULTIPLY'
    ml.inputs[1].default_value = 57.0
    L.new(o.outputs['Random'], ml.inputs[0])
    [L.new(ml.outputs[0], cb.inputs[i]) for i in range(3)]
    L.new(cb.outputs[0], mp.inputs[2])
    x = N.new('ShaderNodeTexNoise')
    x.inputs['Scale'].default_value = 1.0
    x.inputs['Detail'].default_value = 9
    x.inputs['Roughness'].default_value = 0.62
    x.inputs['Distortion'].default_value = 1.1
    L.new(mp.outputs[0], x.inputs['Vector'])
    r = N.new('ShaderNodeValToRGB')
    r.color_ramp.elements[0].position = 0.32
    r.color_ramp.elements[1].position = 0.70
    r.color_ramp.elements[0].color = srgb(a)
    r.color_ramp.elements[1].color = srgb(b_)
    L.new(x.outputs[0], r.inputs[0])
    h = N.new('ShaderNodeHueSaturation')
    v = N.new('ShaderNodeMapRange')
    v.inputs[3].default_value = 0.62
    v.inputs[4].default_value = 1.30
    L.new(o.outputs['Random'], v.inputs[0])
    L.new(v.outputs[0], h.inputs['Value'])
    L.new(r.outputs[0], h.inputs['Color'])
    L.new(h.outputs[0], b.inputs['Base Color'])
    rr = N.new('ShaderNodeMapRange')
    rr.inputs[3].default_value = rough - 0.10
    rr.inputs[4].default_value = rough + 0.16
    L.new(x.outputs[0], rr.inputs[0])
    L.new(rr.outputs[0], b.inputs['Roughness'])
    u = N.new('ShaderNodeBump')
    u.inputs['Strength'].default_value = 0.22
    u.inputs['Distance'].default_value = 0.03
    L.new(x.outputs[0], u.inputs['Height'])
    L.new(u.outputs[0], b.inputs['Normal'])
    MAT[n] = m
    return m


def poser(o, m, bev=0, seg=3, rot=None):
    sc.collection.objects.link(o)
    if m:
        o.data.materials.append(m)
    if rot:
        o.rotation_euler = rot
    if bev:
        b = o.modifiers.new('b', 'BEVEL')
        b.width = bev
        b.segments = seg
        b.limit_method = 'ANGLE'
    for p in o.data.polygons:
        p.use_smooth = (
            bool(bev) or len(o.data.polygons) > 6
        )  # une boîte à arêtes vives garde ses faces plates
    if bev:
        o.modifiers.new('n', 'WEIGHTED_NORMAL').keep_sharp = True
    return o


def boite(c, t, m, bev=0.03, ry=0, rx=0, rz=0, seg=3):
    """c centre, t tailles (x,y,z) dans le repère de la page ; ry autour de la verticale"""
    a, b, d = t[0] / 2, t[2] / 2, t[1] / 2
    vs = [(x * a, y * b, z * d) for x in (-1, 1) for y in (-1, 1) for z in (-1, 1)]
    fs = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
    me = bpy.data.meshes.new('b')
    me.from_pydata(vs, [], fs)
    me.update()
    o = bpy.data.objects.new('b', me)
    o.location = V(*c)
    return poser(o, m, min(bev, min(t) * 0.45), seg, (rx, rz, ry))


def cyl(c, r, h, m, r2=None, n=40, bev=0.02, axe='y', ry=0, rx=0, rz=0):
    import bmesh

    me = bpy.data.meshes.new('c')
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=n, radius1=r, radius2=r if r2 is None else r2, depth=h)
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new('c', me)
    o.location = V(*c)
    rot = [rx, rz, ry]
    if axe == 'x':
        rot[1] += math.pi / 2
    if axe == 'z':
        rot[0] += math.pi / 2
    return poser(o, m, bev, 2, rot)


def boule(c, r, m, e=(1, 1, 1), n=32):
    import bmesh

    me = bpy.data.meshes.new('s')
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=n, v_segments=n // 2, radius=r)
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new('s', me)
    o.location = V(*c)
    o.scale = (e[0], e[2], e[1])
    return poser(o, m)


def tour(c, P, m, n=48, ry=0, rx=0, rz=0):
    """solide de révolution : P = [(rayon, hauteur)]"""
    vs = []
    fs = []
    for r, y in P:
        for i in range(n):
            a = 2 * math.pi * i / n
            vs.append((r * math.cos(a), r * math.sin(a), y))
    for j in range(len(P) - 1):
        for i in range(n):
            k = (i + 1) % n
            fs.append((j * n + i, j * n + k, (j + 1) * n + k, (j + 1) * n + i))
    me = bpy.data.meshes.new('t')
    me.from_pydata(vs, [], fs)
    me.update()
    o = bpy.data.objects.new('t', me)
    o.location = V(*c)
    return poser(o, m, 0, 0, (rx, rz, ry))


def tube(P, r, m):
    cu = bpy.data.curves.new('k', 'CURVE')
    cu.dimensions = '3D'
    cu.bevel_depth = r
    cu.bevel_resolution = 4
    s = cu.splines.new('NURBS')
    s.points.add(len(P) - 1)
    for q, p in zip(s.points, P):
        q.co = (*V(*p), 1)
    s.use_endpoint_u = True
    s.order_u = min(4, len(P))
    o = bpy.data.objects.new('k', cu)
    sc.collection.objects.link(o)
    o.data.materials.append(m)
    return o


def image(c, w, h, m, ry=0, rx=0, rz=0, courbe=0):
    n = 8
    vs = []
    fs = []
    uv = []
    for j in range(n + 1):
        for i in range(n + 1):
            u, v = i / n, j / n
            vs.append(
                ((u - 0.5) * w, -courbe * (math.sin(u * 3.1) * 0.5 + (1 - v) ** 2 * 0.9), (v - 0.5) * h)
            )
            uv.append((u, v))
    for j in range(n):
        for i in range(n):
            a = j * (n + 1) + i
            fs.append((a, a + 1, a + n + 2, a + n + 1))
    me = bpy.data.meshes.new('i')
    me.from_pydata(vs, [], fs)
    l = me.uv_layers.new()
    for p in me.polygons:
        for k in p.loop_indices:
            l.data[k].uv = uv[me.loops[k].vertex_index]
    me.update()
    o = bpy.data.objects.new('i', me)
    o.location = V(*c)
    return poser(o, m, 0, 0, (rx, rz, ry))


# ---------- matières
PLANCHER = bois('plancher', '#1d120b', '#5a3a22', 0.34, 1, 0.25)
POUTRE = bois('poutre', '#140d08', '#3d2718', 0.62, 0)
POTEAU = bois('poteau', '#140d08', '#3d2718', 0.62, 2)
LONG = bois('long', '#120c08', '#33211a', 0.66, 1)
TABLE = bois('table', '#3a2212', '#8a5a32', 0.36, 1, 0.2)
CHENE = bois('chene', '#4a2d17', '#9a6a3c', 0.45, 1)
NOYER = bois('noyer', '#24150c', '#5b3a22', 0.42, 1, 0.15)
MUR = mat('mur', '#2a2b30', 0.88, bruit=0.28, bosse=0.35)
MUR2 = mat('mur2', '#24252a', 0.9, bruit=0.25, bosse=0.4)
NOIR = mat('noir', '#0d0e10', 0.42, 0.0)
ACIER = mat('acier', '#17181b', 0.38, 0.85)
LAITON = mat('laiton', '#b98a4a', 0.28, 1)
PLASTIC = mat('plastic', '#15161a', 0.35)
ARGILE = mat('argile', '#d9d4ca', 0.7, bruit=0.06)
PAPIER = mat('papier', '#e9e4d8', 0.85)
KRAFT = mat('kraft', '#8a6748', 0.85, bruit=0.12)
TAPIS = mat('tapis', '#6b2c1f', 0.98, bruit=0.30, bosse=0.9, sheen=0.4)
TAPIS2 = mat('tapis2', '#c9b393', 0.98, bruit=0.15, bosse=0.9)
CUIR = mat('cuir', '#3a2016', 0.42, bruit=0.25, bosse=0.12)
LAINE = mat('laine', '#20283c', 0.97, bruit=0.18, bosse=0.6, sheen=0.5)
CERAM = mat('ceram', '#efe9dc', 0.22, coat=0.6)
CAFE = mat('cafe', '#1a0d07', 0.08)
ROUILLE = mat('rouille', '#9c4a27', 0.6)
OCRE = mat('ocre', '#c08a3c', 0.6)
CREME = mat('creme', '#ded2b8', 0.7)
BORDEAUX = mat('bordeaux', '#5b1c22', 0.6)
NUIT = mat('nuit', '#25304d', 0.6)
ARDOISE = mat('ardoise', '#3b3e47', 0.6)
PRUNE = mat('prune', '#432a45', 0.6)
SABLE = mat('sable', '#a88d66', 0.7)
LIVRES = [ROUILLE, OCRE, CREME, BORDEAUX, NUIT, ARDOISE, PRUNE, SABLE, CREME, ARDOISE]
G = {'fenetre': [], 'lampe': [], 'ecran': []}

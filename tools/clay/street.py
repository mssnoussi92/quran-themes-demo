"""The clay street of the pilot: the houses of « فيه ناس كده » (orange, pink, green shutters), a bin that overflows, a
pot of flowers, a dry twig. Metres are not real metres: a bee is two units long."""
from __future__ import annotations

import math

import bpy
import numpy as np

import clay as C


def block(name, at, size, mat, soft=0.08, step=0.09, turn=0.0):
    """A box with its edges pressed round."""
    bpy.ops.mesh.primitive_cube_add(size=1, location=at)
    o = bpy.context.object
    o.name, o.scale = name, size
    o.rotation_euler[2] = math.radians(turn)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    b = o.modifiers.new("b", "BEVEL")
    b.width, b.segments = soft, 4
    for f in o.data.polygons:
        f.use_smooth = True
    o.data.materials.append(mat)
    return o


def mats():
    return dict(
        ground=C.clay("ground", "#e9cf9f", 0.55, scale=0.5), kerb=C.clay("kerb", "#cfd4dc", 0.4, scale=0.6),
        orange=C.clay("orange", "#f2a25c", 0.55, scale=0.45), pink=C.clay("pink", "#f0b7a4", 0.55, scale=0.45),
        cream=C.clay("cream", "#fbf0d6", 0.4), shutter=C.clay("shutter", "#2ea56d", 0.4), wood=C.clay("wood", "#8a5a38", 0.5),
        blue=C.clay("blue", "#3f8fe0", 0.4), bin=C.clay("bin", "#5f8f78", 0.45), bindark=C.plain("bindark", "#24352f", 0.7, 0.2),
        sky=C.clay("sky", "#8fd6fb", 0.25, 0.9, scale=0.25, gloss=0.05), cloud=C.clay("cloud", "#ffffff", 0.5, 0.8, scale=0.6, gloss=0.1),
        leaf=C.clay("leaf", "#4fae4f", 0.4), rose=C.clay("rose", "#f0567a", 0.35), sun=C.clay("sun", "#ffd34d", 0.35),
        pot=C.clay("pot", "#cf6b3d", 0.5), fish=C.clay("fish", "#dfe6e6", 0.35), peel=C.clay("peel", "#f3cf3a", 0.35),
        twig=C.clay("twig", "#8c6a4c", 0.9, scale=2.2), sack=C.clay("sack", "#33383f", 0.5, 0.35, gloss=0.6))


def house(x, wall, m, y=6.0, w=4.6, h=9.5, awning="blue"):
    block("wall", (x, y, h / 2 - 1.6), (w, 1.4, h), wall, 0.18)
    for row in (3.9, 6.6):
        for s in (-1, 1):
            block("frame", (x + s * w * 0.24, y - 0.72, row), (1.02, 0.18, 1.62), m["cream"], 0.05)
            for k in (-1, 1):
                block("shutter", (x + s * w * 0.24 + k * 0.23, y - 0.84, row), (0.42, 0.14, 1.44), m["shutter"], 0.05)
    block("door", (x, y - 0.74, -0.35), (1.7, 0.2, 2.5), m["wood"], 0.08)
    for i in range(6):
        o = block("awning", (x - w * 0.36 + i * w * 0.145, y - 1.25, 1.75), (w * 0.145, 1.3, 0.16), m[awning] if i % 2 else m["cream"], 0.05)
        o.rotation_euler[0] = math.radians(24)


def backdrop(m, clouds=True):
    bpy.ops.mesh.primitive_plane_add(size=90, location=(0, 17, 10), rotation=(math.radians(90), 0, 0))
    bpy.context.object.data.materials.append(m["sky"])
    if clouds:
        for x, z, k in ((-4.6, 10.6, 1.0), (3.9, 12.0, 1.25)):
            C.model("cloud", [(C.ellipsoid((x + dx * k, 14, z + dz * k), (r * k,) * 3), 0.25) for dx, dz, r in ((-1.1, 0, 0.7), (0, 0.35, 0.95), (1.1, 0.05, 0.75))], m["cloud"], step=0.12)


def ground(m):
    bpy.ops.mesh.primitive_plane_add(size=80, location=(0, 0, -1.6))
    bpy.context.object.data.materials.append(m["ground"])
    block("kerb", (0, 4.2, -1.5), (40, 2.6, 0.35), m["kerb"], 0.1)


def bin_(m, at=(-2.0, 2.0, -1.6), turn=-8):
    """The fly's paradise."""
    x, y, z = at
    e = bpy.data.objects.new("bin", None)
    bpy.context.collection.objects.link(e)
    parts = [C.model("can", [(C.capsule((0, 0, 0.55), (0, 0, 1.75), 0.86, 0.98), 0.02)], m["bin"], step=0.05,
                     dents=[(C.ellipsoid((0, 0, 2.75), (1.3, 1.3, 0.62)), 0.03)])]
    for h in (0.55, 1.15, 1.75):
        bpy.ops.mesh.primitive_torus_add(major_radius=0.90 + h * 0.055, minor_radius=0.07, location=(0, 0, h))
        bpy.context.object.data.materials.append(m["bin"])
        parts.append(bpy.context.object)
    parts.append(C.model("sack", [(C.ellipsoid((-0.25, 0.1, 2.25), (0.62, 0.6, 0.52)), 0.02), (C.ellipsoid((0.42, 0.1, 2.15), (0.45, 0.5, 0.4)), 0.12), (C.capsule((-0.25, 0.1, 2.7), (-0.18, 0.1, 2.98), 0.1, 0.17), 0.1)], m["sack"], step=0.04))
    # a fish bone, a banana skin
    bone = [(C.capsule((0.1, -0.75, 2.15), (0.95, -0.85, 2.75), 0.045), 0.01), (C.ellipsoid((0.02, -0.74, 2.08), (0.2, 0.09, 0.17)), 0.05), (C.ellipsoid((1.02, -0.86, 2.82), (0.17, 0.05, 0.17)), 0.04)]
    for i in range(4):
        cx, cz = 0.28 + i * 0.17, 2.28 + i * 0.12
        bone.append((C.capsule((cx - 0.14, -0.79, cz + 0.2), (cx + 0.14, -0.79, cz - 0.2), 0.032), 0.02))
    parts.append(C.model("bone", bone, m["fish"], step=0.022))
    parts.append(C.model("peel", [(C.tube([(-0.62, -0.72, 2.2), (-0.85, -0.95, 1.95), (-0.95, -1.05, 1.5)], [0.13, 0.12, 0.03]), 0.03), (C.tube([(-0.62, -0.72, 2.2), (-0.5, -1.02, 1.95), (-0.45, -1.1, 1.55)], [0.13, 0.12, 0.03]), 0.05), (C.tube([(-0.62, -0.72, 2.2), (-0.62, -0.7, 2.42)], [0.12, 0.05]), 0.05)], m["peel"], step=0.025))
    for p in parts:
        p.parent = e
        for f in p.data.polygons:
            f.use_smooth = True
    e.location, e.rotation_euler = (x, y, z), (0, math.radians(3), math.radians(turn))
    return e


def flower(m, at, h, colour="rose", r=0.55, tilt=0.0):
    x, y, z = at
    top = (x + tilt * h, y - 0.1, z + h)
    C.model("stem", [(C.tube([(x, y, z), (x + tilt * h * 0.3, y, z + h * 0.5), top], [0.07, 0.06, 0.06]), 0.01),
                     (C.ellipsoid((x + 0.24, y - 0.05, z + h * 0.45), (0.28, 0.06, 0.12)), 0.06)], m["leaf"], step=0.03)
    pet = []
    for i in range(7):
        a = 2 * math.pi * i / 7
        pet.append((C.ellipsoid((top[0] + math.cos(a) * r * 0.62, top[1] - 0.05, top[2] + math.sin(a) * r * 0.62), (r * 0.40, r * 0.16, r * 0.40)), 0.03))
    C.model("petals", pet, m[colour], step=0.03)
    C.model("heart", [(C.ellipsoid((top[0], top[1] - 0.16, top[2]), (r * 0.36, r * 0.24, r * 0.36)), 0.01)], m["sun"], step=0.025)
    return top


def pot(m, at=(2.1, 2.0, -1.6)):
    x, y, z = at
    C.model("pot", [(C.capsule((x, y, z + 0.45), (x, y, z + 1.0), 0.55, 0.78), 0.02)], m["pot"], step=0.05, dents=[(C.ellipsoid((x, y, z + 2.0), (1.1, 1.1, 0.5)), 0.03)])
    bpy.ops.mesh.primitive_torus_add(major_radius=0.80, minor_radius=0.13, location=(x, y, z + 1.45))
    bpy.context.object.data.materials.append(m["pot"])
    return [flower(m, (x - 0.35, y - 0.1, z + 1.2), 1.7, "rose", 0.62, -0.10), flower(m, (x + 0.35, y + 0.15, z + 1.2), 2.35, "rose", 0.6, 0.08), flower(m, (x + 0.05, y - 0.35, z + 1.2), 1.0, "cloud", 0.45, 0.05)]


def twig(m, sag=0.0, broken=0.0, x0=3.4, z=0.1):
    """A dry branch from the right side of the frame; `sag`: how much its end goes down; `broken`: 0 whole, then how far
    the end has fallen (it turns as it falls)."""
    def bend(s):
        return z + 0.35 * math.sin(s * 2.2) - sag * s ** 2
    pts = [(x0 - 6.0 * s, 0.05 * math.sin(s * 7), bend(s)) for s in np.linspace(0, 1, 13)]
    rad = list(np.linspace(0.24, 0.085, 13))
    cut = 6
    knots = [(C.ellipsoid(pts[3], (0.26, 0.25, 0.25)), 0.06), (C.ellipsoid(pts[8], (0.17, 0.15, 0.16)), 0.05)]
    side = (C.tube([pts[4], (pts[4][0] - 0.45, -0.05, pts[4][2] + 0.55), (pts[4][0] - 0.55, -0.1, pts[4][2] + 0.95)], [0.12, 0.08, 0.04]), 0.06)
    if not broken:
        return [C.model("twig", [(C.tube(pts, rad), 0.01), *knots, side], m["twig"], step=0.032)]
    left = C.model("twig", [(C.tube(pts[:cut + 1], rad[:cut + 1]), 0.01), knots[0], side], m["twig"], step=0.032)
    p0 = np.array(pts[cut])
    end = C.model("end", [(C.tube([tuple(np.array(p) - p0) for p in pts[cut:]], rad[cut:]), 0.01)], m["twig"], step=0.032)
    end.location = (p0[0] - 0.15 * broken, p0[1], p0[2] - 5.2 * broken ** 2 - 0.05)
    end.rotation_euler[1] = math.radians(-70 * broken)
    return [left, end]

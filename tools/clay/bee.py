"""The bee and the fly of « أعطى كل شيء خلقه » in clay (tools/clay/clay.py): round, big-eyed, one lump each.

Local axes: the face looks along -Y, Z is up, the body is about two units long."""
from __future__ import annotations

import math

import bpy
import numpy as np
from mathutils import Euler, Matrix, Vector

import clay as C


def rot(x=0.0, y=0.0, z=0.0):
    return np.array(Euler((math.radians(x), math.radians(y), math.radians(z))).to_matrix())


def eye(parent, at, r, look=(0, 0), lid=0.0, lid_tilt=0.0, skin=None, mats=None, squash=1.0):
    """White ball, black pupil, a lid of the skin's clay: `lid` 0 open, 1 shut; `lid_tilt` > 0 angry, < 0 worried."""
    out = []
    bpy.ops.mesh.primitive_uv_sphere_add(segments=40, ring_count=24, radius=r, location=at)
    w = bpy.context.object
    w.scale = (1, 0.72, squash)
    w.data.materials.append(mats["white"])
    out.append(w)
    dx, dz = look
    n = Vector((dx, -1.0, dz)).normalized()
    c = Vector(at) + Vector((n.x * r, n.y * r * 0.72, n.z * r * squash)) * 0.80
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=20, radius=r * 0.46, location=c)
    p = bpy.context.object
    p.scale = (1, 0.55, 1)
    p.data.materials.append(mats["black"])
    out.append(p)
    g = c + Vector((-r * 0.16, -r * 0.24, r * 0.20))
    bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=10, radius=r * 0.12, location=g)
    bpy.context.object.data.materials.append(mats["shine"])
    out.append(bpy.context.object)
    if lid > 0:
        bpy.ops.mesh.primitive_uv_sphere_add(segments=40, ring_count=24, radius=r * 1.09, location=at)
        l = bpy.context.object
        cut = r * 1.09 * (1 - 2 * lid)
        me = l.data
        import bmesh
        bm = bmesh.new()
        bm.from_mesh(me)
        bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, cut),
                               plane_no=(math.sin(math.radians(lid_tilt)), 0, math.cos(math.radians(lid_tilt))), clear_inner=True)
        bm.to_mesh(me)
        bm.free()
        l.scale = (1, 0.76, squash)
        l.data.materials.append(skin)
        sol = l.modifiers.new("s", "SOLIDIFY")
        sol.thickness = r * 0.12
        out.append(l)
    for o in out:
        for f in o.data.polygons:
            f.use_smooth = True
        o.parent = parent
    return out


def wing(parent, root, length, width, angle, lift, mat, yaw=0.0):
    """A flat petal pressed thin; `angle`: how far it is raised."""
    d = C.ellipsoid((0, 0, length * 0.5), (width * 0.5, 0.035, length * 0.5))
    o = C.model("wing", [(d, 0.01), (C.capsule((0, 0, 0), (0, 0, length * 0.3), 0.05), 0.06)], mat, step=0.025)
    o.parent = parent
    o.location = root
    o.rotation_euler = (math.radians(lift), math.radians(angle), math.radians(yaw))
    return o


def mouth(parent, at, width, kind, mats):
    """smile, grin (open), flat, oh; a number from 0 to 1: how open it is on this frame (the level of its own voice)"""
    out = []
    if not isinstance(kind, str):
        h, w = width * (0.07 + 0.50 * kind), width * (0.50 - 0.12 * kind)
        out.append(C.model("mouth", [(C.ellipsoid((at[0], at[1], at[2] - h * 0.35), (w, 0.07, h)), 0.01)], mats["dark"], step=0.014))
        if kind > 0.25:
            t = C.ellipsoid((at[0], at[1] - 0.045, at[2] - h * 1.0), (w * 0.62, 0.05, h * 0.28))
            out.append(C.model("tongue", [(t, 0.01)], mats["tongue"], step=0.014))
    elif kind in ("smile", "flat", "sad"):
        k = {"smile": -0.32, "flat": 0.0, "sad": 0.28}[kind]
        pts = [(at[0] + width * s, at[1] + abs(s) ** 2 * width * 0.55, at[2] - k * width * (4 * s * s - 0.5)) for s in np.linspace(-0.5, 0.5, 9)]
        out.append(C.model("mouth", [(C.tube(pts, [0.028] * 9), 0.01)], mats["black"], step=0.014))
    else:
        h = width * (0.42 if kind == "grin" else 0.6)
        w = width * (0.55 if kind == "grin" else 0.3)
        d = C.ellipsoid(at, (w, 0.07, h))
        cut = C.ellipsoid((at[0], at[1], at[2] + h * 1.02), (w * 2, 0.4, h)) if kind == "grin" else None
        out.append(C.model("mouth", [(d, 0.01)], mats["dark"], step=0.014, dents=[(cut, 0.02)] if cut else ()))
        t = C.ellipsoid((at[0], at[1] - 0.045, at[2] - h * 0.62), (w * 0.6, 0.05, h * 0.28))
        out.append(C.model("tongue", [(t, 0.01)], mats["tongue"], step=0.014))
    for o in out:
        o.parent = parent
    return out


def materials():
    return dict(
        white=C.plain("white", "#fffdf6", 0.25, 0.5), black=C.plain("black", "#17120f", 0.18, 0.6),
        shine=C.plain("shine", "#ffffff", 0.2, 0.5, glow=1.0), dark=C.plain("dark", "#5a1620", 0.4),
        tongue=C.clay("tongue", "#f0717d", 0.15), honey=C.clay("honey", "#f7b21c", 0.32, painted=True),
        yellow=C.clay("yellow", "#f7b21c", 0.32), brown=C.clay("brown", "#3b2417", 0.3),
        fly=C.clay("fly", "#6d7f86", 0.34, painted=True), flyskin=C.clay("flyskin", "#6d7f86", 0.34),
        wing=C.clay("wing", "#dff1fb", 0.18, 0.45), flywing=C.clay("flywing", "#c9d6d3", 0.2, 0.5),
        cheek=C.clay("cheek", "#f58a5b", 0.15), red=C.clay("red", "#c8402f", 0.3))


def bee(mats, look=(0, 0), lid=0.12, tilt=0.0, mouth_kind="smile", flap=0.0, legs=0.0):
    root = bpy.data.objects.new("bee", None)
    bpy.context.collection.objects.link(root)
    Y, B, F = (np.array(C.rgb(h)) for h in ("#f9b51f", "#33200f", "#ffcd5a"))

    def paint(p):
        y = p[:, 1] + 0.10 * (p[:, 2] ** 2)          # the stripes follow the round of the body
        band = np.zeros(len(p))
        for c0 in (0.50, 0.92, 1.30):
            band = np.maximum(band, 1 / (1 + np.exp((np.abs(y - c0) - 0.115) * 60)))
        col = Y + (B - Y) * band[:, None]
        head = 1 / (1 + np.exp((p[:, 1] + 0.05) * 30))
        return col * (1 - head[:, None]) + F * head[:, None]
    body = C.model("bee-body", [
        (C.ellipsoid((0, 0.80, -0.06), (0.62, 0.86, 0.60), rot(8)), 0.01),
        (C.ellipsoid((0, -0.42, 0.10), (0.66, 0.58, 0.62)), 0.20),
        (C.capsule((0, 1.55, -0.16), (0, 1.80, -0.22), 0.10, 0.02), 0.10),
    ], mats["honey"], step=0.028, paint=paint)
    body.parent = root
    for s in (-1, 1):
        eye(root, (0.27 * s, -0.86, 0.26), 0.235, look, lid, tilt * s, mats["yellow"], mats, 1.15)
        a = [(0.20 * s, -0.55, 0.62), (0.26 * s, -0.66, 0.86), (0.36 * s, -0.86, 1.00)]
        o = C.model("antenna", [(C.tube(a, [0.035, 0.032, 0.03]), 0.01), (C.ellipsoid(a[-1], (0.085,) * 3), 0.03)], mats["brown"], step=0.018)
        o.parent = root
        k = C.model("cheek", [(C.ellipsoid((0.45 * s, -0.86, -0.02), (0.11, 0.05, 0.075)), 0.01)], mats["cheek"], step=0.018)
        k.parent = root
        wing(root, (0.20 * s, 0.22, 0.46), 1.15, 0.66, 52 * s + flap * s, 18, mats["wing"])
        wing(root, (0.18 * s, 0.50, 0.44), 0.85, 0.50, 66 * s + flap * s, 30, mats["wing"])
        for i, y in enumerate((-0.12, 0.22, 0.56)):
            l = C.model("leg", [(C.tube([(0.30 * s, y, -0.46), (0.40 * s, y - 0.04, -0.66 + legs), (0.34 * s, y - 0.10, -0.82 + legs)], [0.05, 0.045, 0.055]), 0.01)], mats["brown"], step=0.02)
            l.parent = root
    mouth(root, (0, -1.00, -0.13), 0.34, mouth_kind, mats)
    return root


def fly(mats, look=(0, 0), lid=0.38, tilt=-10.0, mouth_kind="grin", flap=0.0):
    root = bpy.data.objects.new("fly", None)
    bpy.context.collection.objects.link(root)
    G, D = np.array(C.rgb("#7b9198")), np.array(C.rgb("#4c5c63"))

    def paint(p):
        belly = 1 / (1 + np.exp(-(p[:, 1] - 0.55) * 14))
        stripe = 0.5 + 0.5 * np.sin(p[:, 1] * 17)
        k = belly * (0.45 + 0.4 * stripe)
        return G + (D - G) * k[:, None]
    body = C.model("fly-body", [
        (C.ellipsoid((0, 0.74, -0.10), (0.60, 0.72, 0.58)), 0.01),
        (C.ellipsoid((0, -0.40, 0.06), (0.56, 0.50, 0.52)), 0.16),
    ], mats["fly"], step=0.028, paint=paint)
    body.parent = root
    for s in (-1, 1):
        # the fly's own eyes: two big red balls, a white one pressed on each
        r = C.model("red", [(C.ellipsoid((0.36 * s, -0.62, 0.34), (0.36, 0.30, 0.36)), 0.01)], mats["red"], step=0.022)
        r.parent = root
        eye(root, (0.31 * s, -0.86, 0.33), 0.215, look, lid, tilt * s, mats["red"], mats, 1.05)
        a = [(0.10 * s, -0.66, 0.52), (0.14 * s, -0.80, 0.70)]
        o = C.model("antenna", [(C.tube(a, [0.03, 0.022]), 0.01)], mats["brown"], step=0.016)
        o.parent = root
        wing(root, (0.20 * s, 0.28, 0.40), 1.05, 0.50, 78 * s + flap * s, 42, mats["flywing"])
        for y in (-0.12, 0.22, 0.56):
            l = C.model("leg", [(C.tube([(0.30 * s, y, -0.44), (0.50 * s, y - 0.06, -0.60), (0.46 * s, y - 0.14, -0.86)], [0.04, 0.035, 0.04]), 0.01)], mats["brown"], step=0.018)
            l.parent = root
    mouth(root, (0, -0.94, -0.16), 0.34, mouth_kind, mats)
    return root

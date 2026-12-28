"""The elephant of « أعطى كل شيء خلقه » in clay, with its trunk or without it (the first frame of its episode).

Local axes: the face looks along -Y, Z is up, the feet stand on z = 0, the back is about four units high."""
from __future__ import annotations

import math

import bpy
import numpy as np

import bee as B
import clay as C


def curve(points, n=22):
    """A smooth line through a few control points (Catmull-Rom)."""
    p = [np.array(q, float) for q in points]
    p = [2 * p[0] - p[1], *p, 2 * p[-1] - p[-2]]
    out = []
    for i in range(1, len(p) - 2):
        for t in np.linspace(0, 1, n // (len(p) - 3) + 1)[: None if i == len(p) - 3 else -1]:
            out.append(tuple(0.5 * (2 * p[i] + (p[i + 1] - p[i - 1]) * t + (2 * p[i - 1] - 5 * p[i] + 4 * p[i + 1] - p[i + 2]) * t ** 2
                                    + (3 * p[i] - p[i - 1] - 3 * p[i + 1] + p[i + 2]) * t ** 3)))
    return out


DOWN = [(0, -2.05, 2.55), (0, -2.75, 1.95), (0, -2.85, 1.10), (0.10, -2.95, 0.45), (0.25, -3.35, 0.35)]


def elephant(mats, trunk=DOWN, look=(0, -0.1), lid=0.16, tilt=-12, mouth_kind="smile", ear=0.0):
    root = bpy.data.objects.new("elephant", None)
    bpy.context.collection.objects.link(root)
    skin, pink = C.clay("elephant", "#8fa3b8", 0.45), C.clay("ear", "#e79a9d", 0.35)
    nail, tusk = C.clay("nail", "#f0e4d2", 0.2), C.clay("tusk", "#fff6e3", 0.2)
    parts = [(C.ellipsoid((0, 0.55, 2.25), (1.45, 1.75, 1.35)), 0.01), (C.ellipsoid((0, -1.25, 2.85), (1.05, 0.98, 1.02)), 0.28),
             (C.ellipsoid((0.38, -1.35, 3.40), (0.52, 0.55, 0.42)), 0.22), (C.ellipsoid((-0.38, -1.35, 3.40), (0.52, 0.55, 0.42)), 0.22),
             (C.ellipsoid((0, -1.75, 2.25), (0.62, 0.50, 0.42)), 0.22)]
    for x in (-0.78, 0.78):
        for y in (-0.55, 1.55):
            parts.append((C.capsule((x, y, 0.34), (x, y, 1.5), 0.44, 0.50), 0.16))
    if trunk:
        pts = curve(trunk)
        parts.append((C.tube(pts, list(np.linspace(0.46, 0.20, len(pts))), rings=0.035, every=0.20), 0.16))
    else:
        parts.append((C.ellipsoid((0, -2.22, 2.62), (0.27, 0.22, 0.22)), 0.10))
    parts.append((C.tube(curve([(0, 2.15, 2.6), (0.1, 2.55, 2.1), (0.25, 2.6, 1.5)], 10), [0.10] * 11), 0.08))
    body = C.model("elephant", parts, skin, step=0.05, dents=() if trunk else [(C.ellipsoid((s * 0.09, -2.45, 2.63), (0.05, 0.10, 0.07)), 0.02) for s in (-1, 1)])
    body.parent = root
    for s in (-1, 1):
        flap = bpy.data.objects.new("flap", None)
        bpy.context.collection.objects.link(flap)
        flap.parent, flap.location = root, (0.86 * s, -0.95, 2.95)
        flap.rotation_euler = (0, 0, math.radians((20 + ear) * s))
        out = C.model("ear", [(C.ellipsoid((0.72 * s, 0, 0.05), (0.88, 0.13, 1.02)), 0.01), (C.ellipsoid((0.55 * s, 0, -0.62), (0.52, 0.11, 0.55)), 0.2)], skin, step=0.045)
        ins = C.model("ear-in", [(C.ellipsoid((0.74 * s, -0.10, 0.05), (0.66, 0.07, 0.78)), 0.01), (C.ellipsoid((0.58 * s, -0.09, -0.55), (0.34, 0.06, 0.40)), 0.2)], pink, step=0.04)
        out.parent = ins.parent = flap
        B.eye(root, (0.46 * s, -2.02, 3.02), 0.30, look, lid, tilt * s, skin, mats, 1.12)
        for x0 in (0.78 * s,):
            for y in (-0.55,):
                for k in (-0.22, 0, 0.22):
                    n = C.model("nail", [(C.ellipsoid((x0 + k, y - 0.42 + abs(k) * 0.35, 0.16), (0.10, 0.06, 0.13)), 0.01)], nail, step=0.02)
                    n.parent = root
        if trunk:
            t = C.model("tusk", [(C.tube(curve([(0.42 * s, -2.05, 2.15), (0.50 * s, -2.45, 1.95), (0.46 * s, -2.75, 2.05)], 8), [0.13, 0.12, 0.11, 0.10, 0.09, 0.08, 0.07, 0.06, 0.05]), 0.01)], tusk, step=0.025)
            t.parent = root
    B.mouth(root, (0, -2.31, 2.16) if not trunk else (0.36, -2.16, 1.90), 0.62 if not trunk else 0.4, mouth_kind, mats)
    return root

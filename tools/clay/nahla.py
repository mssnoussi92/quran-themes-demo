"""« إنت نحلة ولا دبّانة؟! » in clay: every scene of content/trial/nahla.yaml, posed on the times of its voices (nahla.json,
written by timeline.py). A pose gets T, the second of the short; a scene that repeats (LOOPS) is drawn once and held.

Nobody of a text is drawn: a bee, a fly, a street, a rock, a tree, a trellis. During the verse the bee builds her cells
where the words say, when they are recited: the mountain, the tree, what people build."""
from __future__ import annotations

import json
import math
from pathlib import Path

import bpy
import numpy as np

import bee as B
import clay as C
import street as S

TIME = json.loads((Path(__file__).resolve().parent / "nahla.json").read_text(encoding="utf-8"))
FPS = TIME["fps"]
START = {s["id"]: max(0.0, s["start"] - 0.11) for s in TIME["scenes"]}      # the cut falls in the short silence before the line
START["street"] = 0.0
SAID = {s["id"]: s["said"] for s in TIME["scenes"]}
WORD = TIME["words"]


def ease(t, a, b):
    x = min(1.0, max(0.0, (t - a) / max(b - a, 1e-6)))
    return x * x * (3 - 2 * x)


def mix(a, b, k):
    return tuple(x + (y - x) * k for x, y in zip(a, b))


def bump(t, at, wide):
    """1 at `at`, 0 away from it."""
    return math.exp(-((t - at) / wide) ** 2)


def put(ob, at, turn=(0, 0, 0), squash=1.0, size=1.0):
    ob.location = at
    ob.rotation_euler = tuple(math.radians(a) for a in turn)
    ob.scale = (size / math.sqrt(squash), size / math.sqrt(squash), size * squash)
    return ob


def flap(T, wide=20):
    return wide if int(T * FPS + 0.01) % 2 else -wide * 0.7


def voice(T, rest="grin"):
    """The fly's mouth: as open as its own voice is loud on this picture; `rest` when it says nothing."""
    level = TIME["mouth"].get(str(int(T * FPS + 0.01)), 0)
    return round(min(1.0, level * 1.05), 2) if level > 0.04 else rest


def group(parts, at=(0, 0, 0), turn=(0, 0, 0), size=1.0):
    e = bpy.data.objects.new("group", None)
    bpy.context.collection.objects.link(e)
    for p in parts:
        p.parent = e
    return put(e, at, turn, 1.0, size)


def warm(k):
    """The light of the street, white at 0, a low golden sun at 1."""
    lamps = sorted((o for o in bpy.data.objects if o.type == "LIGHT"), key=lambda o: o.name)
    day = (("#ffedc8", 1650), ("#bcdcff", 260), ("#ffd9a0", 700), ("#ffffff", 1300))
    dusk = (("#ffdba0", 1750), ("#ffe9cf", 230), ("#ffcf8f", 900), ("#ffebc8", 1150))
    for o, (c0, p0), (c1, p1) in zip(lamps, day, dusk):
        o.data.color, o.data.energy = mix(C.rgb(c0), C.rgb(c1), k), p0 + (p1 - p0) * k
    bg = bpy.context.scene.world.node_tree.nodes["Background"]
    bg.inputs[0].default_value = (*mix(C.rgb("#d8eeff"), C.rgb("#fff0d6"), k), 1)


# --- things -------------------------------------------------------------------------------------------------------
def more(m):
    """The colours this story adds to the street's."""
    m.update(rock=C.clay("rock", "#b7a08c", 0.7, scale=0.5), rock2=C.clay("rock2", "#8f8296", 0.7, scale=0.5), hill=C.clay("hill", "#8fc46a", 0.5, scale=0.5),
             bark=C.clay("bark", "#8a5f42", 0.8, scale=0.8), hollow=C.plain("hollow", "#3a2418", 0.8, 0.2), wax=C.clay("wax", "#f3b433", 0.35), honeyed=C.plain("honeyed", "#d9820f", 0.12, 0.7),
             jar=C.plain("jar", "#e39a1c", 0.08, 0.9), lid=C.clay("lid", "#fbf0d6", 0.4), dry=C.clay("dry", "#a87d4d", 0.8), grape=C.clay("grape", "#7d4fa8", 0.3),
             smell=C.clay("smell", "#a5c94a", 0.3), ring=C.clay("ring", "#2f6fd0", 0.35), beam=C.clay("beam", "#a9713f", 0.7, scale=0.8), gold=C.clay("goldsky", "#ffd488", 0.25, 0.9, scale=0.25, gloss=0.05))


def smell(m, T, k):
    """What the fly smells: three green ribbons that rise from the bin."""
    if k <= 0.02:
        return
    for n, (x, h) in enumerate(((-2.45, 0.85), (-1.98, 1.15), (-1.48, 0.9))):
        pts = [(x + 0.13 * math.sin(s * 7 + T * 6 + n * 2), 0.9, 1.5 + h * k * s) for s in np.linspace(0, 1, 9)]
        C.model("smell", [(C.tube(pts, list(np.linspace(0.11, 0.035, 9))), 0.01)], m["smell"], step=0.03)


def skin(m):
    """A banana skin worn as a hat: its four strips hang round the head."""
    parts = []
    for a in (25, 115, 205, 295):
        c, s = math.cos(math.radians(a)), math.sin(math.radians(a))
        parts.append(C.model("strip", [(C.tube([(0, -0.38, 0.74), (0.34 * c, -0.38 + 0.30 * s, 0.72), (0.62 * c, -0.38 + 0.52 * s, 0.42), (0.78 * c, -0.38 + 0.62 * s, 0.02)], [0.12, 0.17, 0.14, 0.03]), 0.01)], m["peel"], step=0.028))
    parts.append(C.model("stalk", [(C.tube([(0, -0.38, 0.74), (0.05, -0.40, 0.98), (0.14, -0.42, 1.12)], [0.12, 0.07, 0.06]), 0.02)], m["wood"], step=0.022))
    return parts


def rose(m, at, r, dry=None, sway=0.0):
    """One big flower seen from the front; `dry`: the petal that has withered."""
    x, y, z = at
    C.model("stem", [(C.tube([(x + 0.2, y + 0.2, z - 3.2), (x + 0.12, y + 0.2, z - 2.2), (x, y + 0.12, z)], [0.13, 0.12, 0.10]), 0.01),
                     (C.ellipsoid((x + 0.62, y + 0.15, z - 1.72), (0.62, 0.12, 0.25)), 0.08)], m["leaf"], step=0.05)
    good = []
    for i in range(8):
        a = 2 * math.pi * (i + 0.5) / 8 + math.radians(sway)
        c = (x + math.cos(a) * r * 0.66, y - 0.04 * (i % 2), z + math.sin(a) * r * 0.66)
        if i == dry:
            C.model("dry", [(C.ellipsoid(c, (r * 0.33, r * 0.11, r * 0.27)), 0.01), (C.ellipsoid((c[0] + math.cos(a) * r * 0.24, c[1] - r * 0.16, c[2] + math.sin(a) * r * 0.24), (r * 0.17, r * 0.16, r * 0.15)), 0.12)], m["dry"], step=0.035)
        else:
            good.append((C.ellipsoid(c, (r * 0.37, r * 0.15, r * 0.37)), 0.03))
    C.model("petals", good, m["rose"], step=0.04)
    C.model("heart", [(C.ellipsoid((x, y - r * 0.14, z), (r * 0.36, r * 0.24, r * 0.36)), 0.01)], m["sun"], step=0.035)


def jar(m, at, size=1.0):
    """A small pot of honey, its cloth lid tied on."""
    parts = [C.model("honey", [(C.capsule((0, 0, 0.36), (0, 0, 0.72), 0.44, 0.44), 0.02)], m["jar"], step=0.035),
             C.model("cloth", [(C.ellipsoid((0, 0, 1.10), (0.46, 0.46, 0.17)), 0.02), (C.ellipsoid((0, 0, 0.98), (0.53, 0.53, 0.10)), 0.04)], m["lid"], step=0.03)]
    bpy.ops.mesh.primitive_torus_add(major_radius=0.44, minor_radius=0.045, location=(0, 0, 1.03))
    bpy.context.object.data.materials.append(m["rose"])
    parts.append(bpy.context.object)
    parts += [cell(m, (0, -0.46, 0.52), 0.21, depth=0.06, turn=90)]
    return group(parts, at, size=size)


def cell(m, at, r, depth=0.34, pop=1.0, turn=90):
    """One cell of wax: six walls and the honey inside. It faces the camera."""
    name = f"cell-{r:.2f}-{depth:.2f}"
    me = bpy.data.meshes.get(name)
    if me is None:
        ang = [math.radians(60 * i + 30) for i in range(6)]
        out, inn = [(r * math.cos(a), r * math.sin(a)) for a in ang], [(r * 0.74 * math.cos(a), r * 0.74 * math.sin(a)) for a in ang]
        v = [(x, y, 0) for x, y in out] + [(x, y, depth) for x, y in out] + [(x, y, depth) for x, y in inn] + [(x, y, depth * 0.42) for x, y in inn]
        f = [tuple(range(5, -1, -1)), (18, 19, 20, 21, 22, 23)]
        for i in range(6):
            j = (i + 1) % 6
            f += [(i, j, 6 + j, 6 + i), (6 + i, 6 + j, 12 + j, 12 + i), (12 + i, 12 + j, 18 + j, 18 + i)]
        me = bpy.data.meshes.new(name)
        me.from_pydata(v, [], f)
        me.materials.append(m["wax"])
        me.materials.append(m["honeyed"])
        me.polygons[1].material_index = 1
        me.update()
        me.use_fake_user = True
    o = bpy.data.objects.new("cell", me)
    bpy.context.collection.objects.link(o)
    b = o.modifiers.new("b", "BEVEL")
    b.width, b.segments = r * 0.09, 3
    o.location, o.rotation_euler, o.scale = at, (math.radians(turn), 0, 0), (pop, pop, pop)
    return o


def cells(m, at, r, places, T, first, every, depth=0.34):
    """A comb that is built: its cells come one after the other from the second `first`, one each `every` seconds."""
    for n, (q, w) in enumerate(places):
        k = ease(T, first + n * every, first + n * every + 0.17)
        if k > 0.02:
            k *= 1 + 0.18 * bump(T, first + n * every + 0.15, 0.07)
            cell(m, (at[0] + r * 1.74 * (q + (w % 2) * 0.5), at[1], at[2] - r * 1.51 * w), r, depth, k)


CLUSTER = ((0, 0), (1, 0), (0, 1), (-1, 1), (1, 1), (0, 2), (1, 2), (-1, 0), (0, 3), (-1, 3))


# --- the sets -----------------------------------------------------------------------------------------------------
def street(m):
    more(m)
    S.backdrop(m), S.ground(m)
    S.house(-2.45, m["orange"], m), S.house(2.45, m["pink"], m, awning="shutter")
    S.bin_(m), S.pot(m)


def sill(m):
    """The big flower behind a window sill, close."""
    more(m)
    S.backdrop(m, clouds=False)
    S.house(-2.45, m["orange"], m, y=9), S.house(2.45, m["pink"], m, y=9, awning="shutter")
    S.block("sill", (0, 0.2, 0.15), (9, 2.6, 0.7), m["cream"], 0.12)
    S.block("under", (0, 0.9, -2.6), (12, 0.8, 5.0), m["pink"], 0.05)
    rose(m, (1.02, 1.1, 3.2), 1.5, dry=4)


def branch(m):
    more(m)
    S.backdrop(m), S.ground(m)
    S.house(-2.45, m["orange"], m, y=9), S.house(2.45, m["pink"], m, y=9, awning="shutter")


def hills(m, sky="gold"):
    more(m)
    bpy.ops.mesh.primitive_plane_add(size=90, location=(0, 17, 10), rotation=(math.radians(90), 0, 0))
    bpy.context.object.data.materials.append(m[sky])
    for x, z, k in ((-3.2, 6.9, 1.0), (3.4, 8.0, 1.2), (0.6, 10.4, 0.8)):
        C.model("cloud", [(C.ellipsoid((x + dx * k, 14, z + dz * k), (r * k,) * 3), 0.25) for dx, dz, r in ((-1.1, 0, 0.7), (0, 0.35, 0.95), (1.1, 0.05, 0.75))], m["cloud"], step=0.12)
    C.model("hills", [(C.ellipsoid((-4.0, 11, -3.4), (6.0, 2.5, 4.2)), 0.2), (C.ellipsoid((4.6, 12, -3.4), (6.4, 2.5, 5.0)), 0.3)], m["hill"], step=0.16)


def mountain(m):
    hills(m)
    for x, y, h, w, n in ((3.0, 9.5, 7.4, 3.0, 3), (-3.7, 11.0, 9.0, 3.6, 8)):      # two peaks and their snow
        peak = [(C.stone((x, y, h * 0.18), (w * 1.25, w, h * 0.42), n), 0.05), (C.stone((x + 0.2, y, h * 0.50), (w * 0.85, w * 0.8, h * 0.34), n + 1), 0.05), (C.stone((x + 0.1, y, h * 0.76), (w * 0.48, w * 0.5, h * 0.26), n + 2), 0.05)]
        C.model("peak", peak, m["rock2"], step=0.10, paint=None)
        C.model("snow", [(C.stone((x + 0.1, y - 0.12, h * 0.86), (w * 0.44, w * 0.5, h * 0.17), n + 2), 0.05)], m["cloud"], step=0.07)
    stones = (((-2.7, 2.8, -1.2), (2.1, 1.6, 1.9)), ((-0.4, 2.5, -1.4), (2.0, 1.6, 1.6)), ((1.7, 2.6, -1.9), (1.6, 1.4, 1.4)), ((-3.2, 2.9, 1.7), (1.8, 1.5, 2.1)), ((-1.0, 2.8, 1.8), (2.0, 1.5, 2.3)),
              ((-2.7, 3.1, 4.4), (1.8, 1.4, 1.8)), ((-0.9, 3.0, 4.3), (1.5, 1.3, 1.4)), ((-2.0, 3.2, 6.0), (1.3, 1.2, 1.4)), ((0.9, 1.9, 0.2), (0.9, 0.9, 0.8)), ((-2.7, 1.5, -0.3), (0.9, 0.8, 0.7)))
    C.model("cliff", [(C.stone(c, r, 20 + n), 0.07) for n, (c, r) in enumerate(stones)], m["rock"], step=0.055, dents=[(C.stone((-1.05, 0.95, 2.55), (1.30, 1.45, 1.35), 5, 10), 0.10)])


def tree(m):
    hills(m)
    C.model("trunk", [(C.tube([(-0.9, 2.2, -2.4), (-0.95, 2.2, 1.5), (-0.7, 2.2, 5.2)], [1.75, 1.35, 1.2]), 0.05), (C.tube([(-0.8, 2.2, 4.4), (0.9, 2.0, 5.9), (2.6, 1.8, 6.6)], [0.6, 0.45, 0.3]), 0.4),
                      (C.tube([(-0.9, 2.0, -0.6), (0.7, 1.2, -1.7), (1.7, 0.9, -2.1)], [0.8, 0.5, 0.25]), 0.4)], m["bark"], step=0.07,
            dents=[(C.ellipsoid((-0.9, 0.55, 2.5), (0.98, 1.0, 1.35)), 0.16)])
    C.model("shade", [(C.ellipsoid((-0.9, 1.42, 2.5), (0.80, 0.14, 1.12)), 0.01)], m["hollow"], step=0.04)
    C.model("leaves", [(C.ellipsoid(c, r), 0.2) for c, r in (((-1.7, 2.4, 6.7), (1.7, 1.3, 1.2)), ((0.5, 2.8, 7.5), (1.8, 1.3, 1.3)), ((2.5, 1.9, 6.9), (1.3, 1.1, 1.0)))], m["leaf"], step=0.09)


def trellis(m):
    hills(m)
    for x in (-2.35, 2.35):
        S.block("post", (x, 1.4, 1.2), (0.42, 0.42, 7.4), m["beam"], 0.08)
    for z, y in ((4.95, 1.2), (5.45, 1.9)):
        S.block("beam", (0, y, z), (7.6, 0.36, 0.40), m["beam"], 0.08)
    for x in (-1.6, -0.5, 0.6, 1.7):
        S.block("slat", (x, 1.4, 5.25), (0.24, 2.4, 0.2), m["beam"], 0.05)
    leaves = [(C.ellipsoid((x, 0.95 + 0.2 * (n % 2), z), (0.46, 0.20, 0.36)), 0.02) for n, (x, z) in enumerate(((-2.4, 5.6), (-1.75, 5.2), (-2.2, 4.6), (-1.0, 5.75), (0.1, 5.65), (0.9, 5.8), (1.75, 5.25), (2.3, 5.7), (2.45, 4.7), (2.15, 4.0), (-2.5, 3.8), (1.3, 5.6)))]
    C.model("vine", [(C.tube([(-2.5, 1.05, -1.5), (-2.15, 1.05, 1.0), (-2.55, 1.05, 3.4), (-2.0, 1.0, 5.4), (0, 1.0, 5.75), (2.0, 1.0, 5.4), (2.4, 1.05, 3.6)], [0.10] * 7), 0.01), *leaves], m["leaf"], step=0.05)
    for x, z in ((-1.75, 4.55), (1.85, 4.45)):
        C.model("grapes", [(C.ellipsoid((x + 0.21 * (i - row / 2 * 0 - (3 - row) / 2 + 0.5), 0.85, z - 0.32 * row), (0.17,) * 3), 0.02) for row in range(3) for i in range(3 - row)], m["grape"], step=0.03)


def wall(m):
    """The comb from very near: it fills the frame."""
    more(m)
    S.block("back", (0, 1.4, 3), (14, 0.4, 16), m["wax"], 0.05)
    r = 0.62
    for w in range(12):
        for q in range(-4, 5):
            if (q, w) not in HOLES:
                cell(m, (r * 1.74 * (q + (w % 2) * 0.5), 1.2, 7.9 - r * 1.51 * w), r, 0.42)


HOLES = ((-1, 4), (0, 4), (-1, 5), (0, 6))


# --- the scenes ---------------------------------------------------------------------------------------------------
def view(push=0.0):
    """The street as the title found it."""
    C.camera((0, -13.8 + push, 3.35), (0, 0, 3.35), lens=52, focus=(0, -1.0, 3), fstop=1.6)


def p_street(T, b, m):
    a, flowers = SAID["street"]
    view()
    joy = abs(math.sin((T - a) * 7.5)) * ease(T, a, a + 0.1)
    see = ease(T, flowers - 0.1, flowers + 0.12)
    us = 1 - ease(T, 0.55, 0.75)                                   # the first picture looks at us
    side = math.sin((T - a) * 2.6) * (1 - us) * (1 - see)
    put(B.fly(b, look=(0.34 * see + 0.30 * side, 0.02 - 0.20 * see), lid=0.30 - 0.12 * see, tilt=-8, mouth_kind=voice(T), flap=flap(T)),
        (-1.25 + 0.15 * see, -0.7, 2.95 + 0.16 * joy), (-4, 5 * side, 14 + 16 * see - 10 * side), 1 + 0.05 * joy)
    put(B.bee(b, look=(-0.30 * (1 - us) * (1 - see) - 0.02, 0.02 - 0.26 * see), lid=0.10 if not 1.7 < T < 1.85 else 0.98, mouth_kind="smile", flap=flap(T + 0.09)),
        (1.2, -0.5, 3.55 + 0.10 * math.sin(T * 6)), (-6 + 6 * see, 3, -12 - 8 * (1 - us) + 4 * see))


def p_sniff(T, b, m):
    stop, what = SAID["sniff"]
    view()
    k = ease(T, what - 0.55, what + 0.5)
    smell(m, T, ease(T, stop + 0.35, what + 0.3))
    sniff = max(0.0, math.sin((T - what) * 17)) * (1 if T > stop + 0.45 else 0)
    put(B.fly(b, look=(0.0 - 0.34 * k, 0.05 - 0.42 * k), lid=0.02 + 0.46 * k, tilt=-10 + 16 * k, mouth_kind=voice(T, "oh" if T < what - 0.3 else "smile"), flap=flap(T)),
        (-1.10 - 0.62 * k, -0.7 + 0.5 * k, 2.95 + 0.10 * sniff + 0.42 * k), (-4 + 15 * k + 5 * sniff, -7 * k, 26 - 40 * k), 1 + 0.07 * sniff)
    no = ease(T, what + 0.35, what + 0.6)
    put(B.bee(b, look=(-0.36 * ease(T, stop + 0.2, stop + 0.5), -0.24 * k), lid=0.10 + 0.32 * no, tilt=8 * no, mouth_kind="flat" if no > 0.5 else "smile", flap=flap(T + 0.09)),
        (1.2 + 0.12 * no, -0.5, 3.55 + 0.10 * math.sin(T * 6)), (-6 - 4 * no, 5 * no, -18))


def p_dive(T, b, m):
    t = T - START["dive"]
    view()
    smell(m, T, 1 - ease(t, 0.35, 0.6))
    go = ease(t, 0.02, 0.46)
    kick = math.sin(t * 34) * (t > 0.46)                           # inside: only its back and its legs are out
    put(B.fly(b, look=(-0.1, -0.5), lid=0.05, tilt=-6, mouth_kind="grin", flap=flap(T)),
        (-1.72 - 0.30 * go, -0.2 + 2.2 * go, 3.37 - 1.92 * go + 1.15 * math.sin(go * math.pi) + 0.05 * kick), (11 + 84 * go, 7 * kick, -14 + 14 * go), 1 + 0.16 * math.sin(go * math.pi))
    for n in range(5):                                             # what flies out as it lands
        d = t - 0.42
        if d > 0:
            x, z = -2.0 + (n - 2) * 1.5 * d * 1.5, 1.3 + (5.2 + 0.7 * (n % 2)) * d - 9.0 * d * d
            put(C.model("bit", [(C.ellipsoid((0, 0, 0), (0.24, 0.12, 0.15)), 0.01)], m[("peel", "fish", "leaf", "rose", "peel")[n]], step=0.03), (x, 0.7, z), (0, 400 * d + 50 * n, 0))
    put(B.bee(b, look=(-0.38, -0.30), lid=0.42 - 0.38 * ease(t, 0.45, 0.6), tilt=8 - 16 * ease(t, 0.45, 0.6), mouth_kind="flat" if t < 0.5 else "oh", flap=flap(T + 0.09)), (1.32, -0.5, 3.5), (-10, 5, -18))


def near_bin(up=0.0):
    C.camera((-0.9, -9.6, 2.7 + up), (-1.45, 2, 2.15 + up), lens=50, focus=(-1.7, 0.4, 2.0), fstop=1.8)


def p_bin(T, b, m):
    a, joy = SAID["bin"]
    t = T - START["bin"]
    near_bin()
    out = ease(t, 0.0, 0.22)
    pop = bump(t, 0.24, 0.09)
    glad = ease(T, joy - 0.05, joy + 0.1)
    hop = abs(math.sin((T - joy) * 9)) * glad * (1 - ease(T, joy + 0.8, joy + 1.0))
    f = B.fly(b, look=(0.06 * math.sin(T * 5) * glad, 0.04), lid=0.02 + 0.20 * glad, tilt=8, mouth_kind=voice(T, "grin"), flap=flap(T))
    for s in skin(m):
        s.parent = f
    put(f, (-1.75, 0.75, -0.2 + 2.1 * out + 0.26 * pop + 0.30 * hop), (-10, 9 * math.sin((T - joy) * 9) * glad, 8 + 6 * math.sin((T - joy) * 4.5) * glad), 1 + 0.20 * pop + 0.06 * hop, 1.06)


def p_over(T, b, m):
    t = T - START["over"]
    near_bin(0.35 * ease(t, 0, 0.4))
    x = -5.0 + 7.6 * ease(t, 0.05, 1.35)
    f = B.fly(b, look=(0.10 * (x + 1.7), 0.42), lid=0.18, tilt=8, mouth_kind="smile", flap=0)
    for s in skin(m):
        s.parent = f
    put(f, (-1.75, 0.75, 1.75 + 0.05 * math.sin(T * 12)), (-14, 0, 8 + 5 * (x + 1.7)), 1, 1.06)
    down = bump(x, -1.6, 1.0)
    put(B.bee(b, look=(0.30 - 0.36 * down, -0.42 * down), lid=0.12 + 0.36 * down, tilt=0, mouth_kind="flat" if down > 0.35 else "smile", flap=flap(T)),
        (x, 0.2, 4.15 + 0.35 * down + 0.08 * math.sin(T * 8)), (-2 + 8 * down, 12, 42 - 22 * down))


def close(up=0.0, lens=52):
    C.camera((0, -11.5, 3.1 + up), (0, 0, 2.95 + up), lens=lens, focus=(-0.3, -0.7, 3), fstop=1.6)


def on_rose(T, b, look=(-0.30, -0.02), lid=0.12, mouth="smile"):
    return put(B.bee(b, look=look, lid=lid, mouth_kind=mouth, flap=0), (1.08, 0.15, 5.02 + 0.03 * math.sin(T * 5)), (4, -3, -22), 1, 0.80)


def glass(m, b, at, size, look):
    """The fly's magnifying glass, and its own eye made huge by it."""
    bpy.ops.mesh.primitive_torus_add(major_radius=0.46, minor_radius=0.07, location=(0, 0, 0), rotation=(math.radians(90), 0, 0))
    r = bpy.context.object
    r.data.materials.append(m["ring"])
    for f in r.data.polygons:
        f.use_smooth = True
    h = C.model("handle", [(C.capsule((0.34, 0.0, -0.36), (0.72, 0.0, -0.86), 0.075, 0.095), 0.01)], m["ring"], step=0.025)
    e = group([r, h], at, size=size)
    B.eye(e, (0, 0.10, 0), 0.40, look, 0.16, -8, b["red"], b, 1.0)
    return e


def p_petal(T, b, m):
    nice, but = SAID["petal"]
    close()
    come = ease(T, START["petal"], nice)
    found = ease(T, but + 0.05, but + 0.35)                        # from the good petals to the only dry one
    us = ease(T, but + 1.15, but + 1.35)                           # it looks at us: did you see that?
    nod = 0.06 * math.sin((T - nice) * 14) * (1 - found)
    f = B.fly(b, look=(0.42 - 0.46 * us, 0.18 - 0.22 * found), lid=0.26 + 0.22 * us, tilt=-6 + 14 * us, mouth_kind=voice(T, "flat" if us else "oh"), flap=flap(T, 14))
    at = mix((-3.4, -0.9, 3.7), mix((-1.48, -0.9, 3.55), (-1.36, -0.9, 2.72), found), come)
    put(f, (at[0], at[1], at[2] + nod), (-3, 6 * found, 30 - 22 * us), 1, 0.98)
    glass(m, b, mix((at[0] + 0.96, -1.75, at[2] + 0.42 + nod), (at[0] + 0.50, -2.0, at[2] + 0.30), found), 1.0, (0.34 - 0.36 * us, 0.10 - 0.05 * found))
    blink = 0.98 if but + 0.7 < T < but + 0.86 else 0.12
    on_rose(T, b, look=(-0.30, -0.26), lid=blink, mouth="smile" if T < but + 0.2 else "flat")


def p_honey(T, b, m):
    t = T - START["honey"]
    close()
    down = ease(t, 0.0, 0.62)
    f = B.fly(b, look=(0.30, -0.22 - 0.10 * down), lid=0.26 - 0.24 * ease(t, 0.55, 0.7), tilt=0, mouth_kind="flat" if t < 0.6 else "oh", flap=flap(T, 14))
    put(f, (-1.42, -0.9, 2.75 + 0.05 * math.sin(T * 7)), (4, 0, 24), 1, 0.98)
    z = 3.6 + (0.50 - 3.6) * down
    jar(m, (0.45, -0.75, z), 0.95)
    us = ease(t, 0.75, 0.95)
    put(B.bee(b, look=(-0.10 * (1 - us), -0.40 * (1 - us)), lid=0.98 if 1.15 < t < 1.30 else 0.12, mouth_kind="smile", flap=flap(T)),
        (0.45 + 0.62 * us, -0.55, z + 1.95 + 0.25 * us), (8 - 10 * us, 0, -8 - 6 * us), 1 - 0.08 * bump(t, 0.66, 0.07), 0.88)


def twig_top(x, sag=0.15, z=1.75, x0=3.4):
    s = (x0 - x) / 6.0
    return z + 0.35 * math.sin(s * 2.2) - sag * s * s


def twig_view(push=0.0, x=0.0, up=0.0):
    C.camera((x, -12.8 + push, 3.0 + up), (x, 0, 2.95 + up), lens=55, focus=(-0.6, -0.8, 2.7), fstop=1.1 + 0.3 * (push > 0))


def p_crack(T, b, m):
    """One shot from the seat to the fall: it lands, it settles, the twig cracks, it denies, it goes."""
    twig_view()
    say, snap, guilty, fall = SAID["sit"][0], START["snap"] + 0.19, SAID["guilty"][0], START["fall"]
    hit = START["sit"] + 0.30
    land = min(1.0, max(0.0, (T - START["sit"]) / 0.30)) ** 2
    slow = ease(T, hit + 0.1, snap)
    sag = 0.15 + (0.55 * ease(T, hit, hit + 0.12) + 0.10 * math.sin((T - hit) * 20) * math.exp(-(T - hit) * 4) + 0.62 * slow if T >= hit else 0)
    drop = max(0.0, T - fall - 0.05) / 0.62
    knows = T >= snap
    S.twig(m, sag=sag, z=1.75, broken=0.17 + min(1.05, drop) if knows else 0.0)
    y = 5.9 + (twig_top(-0.75, sag) + 0.62 - 5.9) * land - 0.42 * knows - 7.6 * drop ** 2
    chip = T - snap
    if 0 <= chip < 0.42:
        for n in range(5):
            put(C.model("chip", [(C.capsule((-0.10, 0, 0), (0.10, 0, 0), 0.045, 0.02), 0.01)], m["twig"], step=0.02),
                (0.40 + (n - 2) * 0.32 * (0.4 + 5 * chip), -0.35, twig_top(0.40, sag) + 0.15 + (3.4 + 0.8 * (n % 2)) * chip - 9 * chip ** 2), (0, 500 * chip + 70 * n, 0))
    no = math.sin((T - guilty) * 15) * ease(T, guilty, guilty + 0.08) * (1 - ease(T, guilty + 0.85, guilty + 1.0))
    if drop < 1.15:
        f = B.fly(b, look=(0.02, 0.0) if knows else (0.05, -0.05), lid=0.0 if knows else 0.30 + 0.32 * ease(T, say, say + 0.4), tilt=14 if knows else 4,
                  mouth_kind=voice(T, "oh" if knows else "smile"), flap=flap(T) if T < hit or drop > 0 else 0)
        put(f, (-0.75, -0.05, y + 0.12 * bump(T, snap + 0.12, 0.05)), (-6 + 8 * drop, 6 * slow - 10 * min(1.0, drop), -14 + 20 * no),
            1 - 0.24 * bump(T, hit + 0.05, 0.09) - 0.07 * slow * (not knows) + 0.16 * min(1.0, drop), 1.08)


def p_hold(T, b, m, up=0.0):
    t = T - START["hold"]
    hit = 0.85
    d = max(0.0, t - hit)
    sway = 0.13 * math.sin(d * 9.0) * math.exp(-d * 2.6)
    twig_view(up=up)
    S.twig(m, sag=0.15 + 0.16 * ease(t, hit, hit + 0.3) + sway, z=1.75)
    k = ease(t, 0.0, hit)
    top = 2.62 - 0.05 * ease(t, hit, hit + 0.3) - 0.45 * sway
    us = ease(t, 1.25, 1.45)
    q = B.bee(b, look=(-0.10, -0.36 + 0.34 * us), lid=0.98 if 1.70 <= t < 1.88 else 0.12, mouth_kind="smile", flap=flap(T) if t < hit + 0.1 else 0)
    put(q, (1.9 - 2.75 * k, -0.02, 5.4 + (top - 5.4) * k + 0.14 * math.sin(t * 8) * (1 - k)), (-4, 10 * (1 - k), -20 + 4 * us), 1 - 0.05 * bump(t, hit + 0.06, 0.09))


def p_again(T, b, m):
    """The same landing under the last words of the card: lower in the frame, the hadith is above."""
    p_hold(T, b, m, up=0.95)


def p_gold(T, b, m):
    t = T - START["gold"]
    long = START["homes"] - START["gold"]
    warm(ease(t, 0.9, 3.6))
    twig_view(2.6 * ease(t, 0.3, long), -0.35 * ease(t, 0.3, long))
    S.twig(m, sag=0.31, z=1.75)
    joke, bee_, named = SAID["gold"]
    wink = bump(T, joke + 0.45, 0.16)
    up = ease(T, named - 0.1, named + 0.5)
    q = B.bee(b, look=(-0.06 + 0.10 * up, -0.02 + 0.40 * up), lid=0.98 if wink > 0.6 or bee_ + 0.35 < T < bee_ + 0.5 else 0.12, mouth_kind="smile", flap=6 * math.sin(T * 2.2))
    put(q, (-0.85, -0.02, 2.57 + 0.015 * math.sin(T * 3)), (-4 - 6 * up, 0, -16 + 6 * up), 1 + 0.012 * math.sin(T * 3))


def p_sky(T, b, m):
    """« وأوحى ربك إلى النحل » : the bee alone in the golden sky, on her way. What reaches her is not shown."""
    t = T - START["homes"]
    long = WORD[7] - 0.25 - START["homes"]
    warm(1)
    C.camera((0, -13.4, 3.4), (0, 0, 3.4), lens=52, focus=(0, 0, 3.4), fstop=2.2)
    x = -2.7 + 3.6 * min(1.0, t / (long * 0.86)) + 3.0 * ease(t, long * 0.80, long + 0.45)
    put(B.bee(b, look=(0.26, 0.14), lid=0.12, mouth_kind="smile", flap=flap(T)), (x, 0, 1.75 + 0.30 * math.sin(t * 2.3) + 0.4 * ease(t, 0, long)), (-5, 7 * math.cos(t * 2.3), 34), 1, 0.92)


def builder(T, b, at, side, first):
    """The bee at work: at each cell she leans to the comb."""
    lean = max(0.0, math.sin((T - first) * 17))
    q = B.bee(b, look=(-0.40 * side, -0.05), lid=0.18, mouth_kind="smile", flap=flap(T))
    return put(q, (at[0] - 0.12 * side * lean, at[1], at[2] + 0.05 * math.sin(T * 9)), (2, -5 * side, -44 * side - 5 * side * lean), 1, 0.74)


def p_mountain(T, b, m):
    a = WORD[7] - 0.25
    warm(1)
    C.camera((0.1 - 0.12 * ease(T, a, a + 2.4), -11.2, 2.9), (-0.15, 0, 2.75), lens=52, focus=(-0.9, 0.6, 2.6), fstop=2.2)
    cells(m, (-1.18, 1.62, 3.2), 0.32, CLUSTER[:8], T, a + 0.15, 0.22)
    builder(T, b, (0.72, -0.5, 2.95), 1, a)


def p_tree(T, b, m):
    a = WORD[9]
    warm(1)
    C.camera((0.25, -11.2, 3.2), (0.0, 0, 3.05), lens=52, focus=(-0.9, 0.8, 2.6), fstop=2.2)
    cells(m, (-1.04, 1.12, 3.05), 0.27, CLUSTER[:7], T, a - 0.05, 0.16)
    builder(T, b, (0.85, -0.4, 2.85), 1, a)


HANGING = ((0, 0), (-1, 0), (1, 0), (0, 1), (-1, 1), (0, 2), (-1, 2), (1, 2), (0, 3), (-1, 3), (0, 4))


def p_trellis(T, b, m):
    a = WORD[11] - 0.05
    warm(1)
    C.camera((0, -11.8 + 0.4 * ease(T, a, a + 4), 4.1), (0, 0, 3.95), lens=52, focus=(0, 0.6, 3.4), fstop=2.2)
    cells(m, (-0.35, 1.0, 4.45), 0.34, HANGING, T, a + 0.1, 0.27)
    done = ease(T, a + 3.3, a + 3.6)
    q = builder(T, b, (1.18, -0.4, 3.3), 1, a) if done < 0.5 else put(B.bee(b, look=(-0.05, 0), lid=0.12, mouth_kind="smile", flap=flap(T)), (1.15, -0.4, 3.25 + 0.05 * math.sin(T * 9)), (-3, -3, -18), 1, 0.74)
    return q


def p_comb(T, b, m):
    a, where = SAID["comb"]
    warm(1)
    long = START["card"] - START["comb"]
    C.camera((0, -10.6 + 1.2 * ease(T, START["comb"], START["comb"] + long), 3.2), (0, 0, 3.2), lens=52, focus=(0, 0.4, 3.2), fstop=2.0)
    r = 0.62
    left = [t for t in (a + 0.9, a + 1.9, where + 0.25, where + 0.95)]
    k = sum(T >= t - 0.35 for t in left) - 1
    for (q, w), t in zip(HOLES, left):
        pop = ease(T, t, t + 0.17) * (1 + 0.15 * bump(T, t + 0.15, 0.07))
        if pop > 0.02:
            cell(m, (r * 1.74 * (q + (w % 2) * 0.5), 1.2, 7.9 - r * 1.51 * w), r, 0.42, pop)
    spots = [(1.55, 4.6)] + [(r * 1.74 * (q + (w % 2) * 0.5) + 0.72, 7.9 - r * 1.51 * w + 0.10) for q, w in HOLES]
    now, was = spots[k + 1], spots[max(0, k)]
    move = ease(T, left[k] - 0.35, left[k]) if k >= 0 else 0
    x, z = mix(was, now, move) if k >= 0 else spots[0]
    put(B.bee(b, look=(-0.36, -0.30), lid=0.14, mouth_kind="smile", flap=flap(T, 14)), (x, -0.55, z + 0.04 * math.sin(T * 9)), (4, -4, -40), 1, 0.62)


def p_drink(T, b, m):
    """« لو أكلت… بتاكل طيّب » : on the good flower."""
    warm(0.6)
    close(1.8)                                                     # low in the frame: the hadith is written above
    sip = max(0.0, math.sin(T * 2 * math.pi / LOOPS["drink"] * FPS))
    put(B.bee(b, look=(-0.02, -0.42), lid=0.34 + 0.2 * sip, mouth_kind="smile", flap=5 * sip), (1.0, -0.75, 4.05 - 0.10 * sip), (16 + 6 * sip, 0, -10), 1 - 0.03 * sip, 0.92)


def p_give(T, b, m):
    """« ولو طلّعت… بتطلّع طيّب » : her honey."""
    warm(0.6)
    close(-0.4)
    beat = math.sin(T * 2 * math.pi / LOOPS["give"] * FPS)
    jar(m, (-0.75, 0.0, 0.50), 1.12)
    put(B.bee(b, look=(-0.30, -0.24), lid=0.14, mouth_kind="smile", flap=flap(T)), (0.80, -0.2, 1.95 + 0.06 * beat), (0, 0, -26), 1, 0.92)


def sprout(m, T, first, x=0.35, sag=0.31):
    """A green leaf on the dry twig."""
    for n, (dx, tilt, size) in enumerate(((0.0, -34, 1.0), (0.16, 38, 0.72))):
        k = ease(T, first + 0.22 * n, first + 0.75 + 0.22 * n)
        if k > 0.03:
            o = C.model("green", [(C.capsule((0, 0, 0), (0, 0, 0.30), 0.045), 0.02), (C.ellipsoid((0, 0, 0.72), (0.27, 0.07, 0.46)), 0.05)], m["leaf"], step=0.03)
            put(o, (x + dx, -0.12, twig_top(x + dx, sag) + 0.14), (0, tilt, 0), 1, size * k * (1 + 0.10 * bump(T, first + 0.75, 0.12)))


def p_leaf(T, b, m):
    people, weak = SAID["leaf"]
    warm(0.75)
    twig_view(1.2, -0.05)
    S.twig(m, sag=0.31, z=1.75)
    sprout(m, T, weak - 0.55)
    see = ease(T, weak - 0.4, weak)
    put(B.bee(b, look=(-0.05 + 0.42 * see, -0.04 - 0.28 * see), lid=0.98 if people + 0.6 < T < people + 0.75 else 0.14, mouth_kind="smile", flap=5 * math.sin(T * 2.2)),
        (-1.05, -0.02, twig_top(-1.05, 0.31) + 0.62), (-2 + 4 * see, 0, -14 + 34 * see), 1 + 0.012 * math.sin(T * 3), 0.96)


SEAT = -1.25


def pair(T, m, sag, look_bee, bee_lid=0.12, bee_turn=-24, b=None, flat="smile"):
    S.twig(m, sag=sag, z=1.75)
    sprout(m, T, 0.0, x=0.12, sag=sag)
    return put(B.bee(b, look=look_bee, lid=bee_lid, mouth_kind=flat, flap=4 * math.sin(T * 2.2)), (1.42, -0.02, twig_top(1.42, sag) + 0.66), (-3, 0, bee_turn), 1, 0.96)


def p_tiptoe(T, b, m):
    made, choose = SAID["tiptoe"]
    warm(0.55)
    twig_view(0.4, 0.0)
    down = START["trying"] - 0.45
    near, on = ease(T, START["tiptoe"], made + 0.7), ease(T, choose + 0.35, down)
    touch = bump(T, choose - 0.10, 0.16)                           # one foot, and back: did it hold?
    pair(T, m, 0.20 + 0.03 * on, (-0.40, -0.10), 0.98 if choose + 0.4 < T < choose + 0.55 else 0.12, b=b)
    seat = twig_top(SEAT, 0.23) + 0.86
    z = 5.2 + (seat + 0.75 - 5.2) * near - 0.50 * touch - 0.75 * on
    put(B.fly(b, look=(0.05, -0.44), lid=0.10 + 0.14 * on, tilt=14, mouth_kind="oh" if touch > 0.4 else "flat", flap=flap(T, 14)),
        (-2.3 + (SEAT + 2.3) * near, -0.05, z), (10, 0, 16), 1 + 0.10 * touch, 1.0)


def p_trying(T, b, m):
    warm(0.55)
    say = SAID["trying"][0]
    twig_view(0.4 + 0.8 * ease(T, START["trying"], say + 0.3), -0.12)
    shake = 0.02 * math.sin(T * 40)
    pair(T, m, 0.24, (-0.40, -0.05), b=b)
    put(B.fly(b, look=(0.02, 0.0), lid=0.05, tilt=18, mouth_kind=voice(T, "flat"), flap=0), (SEAT + shake, -0.05, twig_top(SEAT, 0.24) + 0.84), (-2, 0, 12), 1.10, 1.0)


def p_both(T, b, m):
    warm(0.55)
    say = SAID["both"][0]
    twig_view(1.2 - 0.5 * ease(T, START["both"], say + 1.5), -0.12 + 0.12 * ease(T, START["both"], say + 1.5))
    sit = ease(T, START["both"] + 0.1, START["both"] + 0.5)        # it breathes out: the twig held
    us = ease(T, say + 0.55, say + 0.75)
    pair(T, m, 0.24 + 0.03 * sit, (-0.40 * (1 - us), -0.02), 0.98 if say + 1.2 < T < say + 1.35 else 0.12, -24 + 12 * us, b=b)
    put(B.fly(b, look=(0.40 * (1 - us), 0.02), lid=0.05 + 0.20 * sit, tilt=10, mouth_kind="grin" if sit > 0.5 else "flat", flap=0),
        (SEAT, -0.05, twig_top(SEAT, 0.27) + 0.84 - 0.18 * sit), (-3, 0, 26 - 14 * us), 1.10 - 0.10 * sit, 1.0)


# --- what the short plays, picture by picture ---------------------------------------------------------------------
LOOPS = {"wait": 12, "drink": 18, "give": 18}       # drawn once, played again and again: pictures of the loop


def p_wait(T, b, m):
    """The comb behind the first words of the hadith's card."""
    warm(1)
    C.camera((0, -9.4, 3.2), (0, 0, 3.2), lens=52, focus=(0, 0.6, 3.2), fstop=2.0)
    r = 0.62
    for q, w in HOLES:
        cell(m, (r * 1.74 * (q + (w % 2) * 0.5), 1.2, 7.9 - r * 1.51 * w), r, 0.42)
    k = math.sin(T * 2 * math.pi / LOOPS["wait"] * FPS)
    put(B.bee(b, look=(-0.05, 0.0), lid=0.12, mouth_kind="smile", flap=flap(T)), (0.70, -0.5, 2.42 + 0.05 * k), (-2, 0, -14), 1, 0.66)


SHOTS = {"street": (street, p_street), "sniff": (street, p_sniff), "dive": (street, p_dive), "bin": (street, p_bin), "over": (street, p_over),
         "petal": (sill, p_petal), "honey": (sill, p_honey), "drink": (sill, p_drink), "give": (sill, p_give),
         "crack": (branch, p_crack), "hold": (branch, p_hold), "again": (branch, p_again), "gold": (branch, p_gold), "leaf": (branch, p_leaf),
         "tiptoe": (branch, p_tiptoe), "trying": (branch, p_trying), "both": (branch, p_both),
         "sky": (hills, p_sky), "mountain": (mountain, p_mountain), "tree": (tree, p_tree), "trellis": (trellis, p_trellis),
         "comb": (wall, p_comb), "wait": (wall, p_wait)}


def plan():
    """[(second a shot starts, shot)], in the order of the short."""
    eat, give, weak = SAID["card"][1], SAID["card"][3], SAID["card"][5]
    marks = [(START[s], s) for s in ("street", "sniff", "dive", "bin", "over", "petal", "honey")] + [(START["sit"], "crack"), (START["hold"], "hold"), (START["gold"], "gold")]
    marks += [(START["homes"], "sky"), (WORD[7] - 0.25, "mountain"), (WORD[9] - 0.12, "tree"), (WORD[11] - 0.12, "trellis"), (START["comb"], "comb")]
    marks += [(START["card"], "wait"), (eat - 0.15, "drink"), (give - 0.15, "give"), (weak - 0.35, "again")]
    return marks + [(START[s], s) for s in ("leaf", "tiptoe", "trying", "both")]


def pictures():
    """For each picture of the short: (shot, its second). A loop names the same seconds again; « again » is the landing of
    the scene « hold », seen again from higher under the last words of the card (« ما بتكسرهوش »), then held."""
    marks, out = plan(), []
    for i in range(math.ceil(TIME["seconds"] * FPS)):
        T = i / FPS
        at, shot = [x for x in marks if x[0] <= T + 1e-6][-1]
        since = i - math.ceil(at * FPS - 1e-6)
        if shot in LOOPS:
            T = (since % LOOPS[shot]) / FPS
        elif shot == "again":
            first, last = math.ceil(START["hold"] * FPS - 1e-6), math.ceil(START["gold"] * FPS - 1e-6) - 1
            T = min(first + since, last) / FPS
        out.append((shot, round(T, 4)))
    return out

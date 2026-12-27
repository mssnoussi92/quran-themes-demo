#!/usr/bin/env python3
"""The shots of a clay video, frame by frame: python shots.py <clip> --out <dir> [--frames 0-11] [--percent 100]

A clip is a list of (shot, number of frames) at 12 frames a second: clay is animated by hand, so the picture is held as in
a stop-motion film, and a minute costs 720 frames instead of 1800. Every frame is posed from numbers alone, so that a
runner can draw any frame without the ones before it (.github/workflows/clay.yml shares them out)."""
from __future__ import annotations

import argparse
import math
import sys
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import bpy  # noqa: E402

import bee as B  # noqa: E402
import clay as C  # noqa: E402
import nahla  # noqa: E402
import street as S  # noqa: E402

FPS = 12


def ease(t, a, b):
    """0 before a, 1 after b, soft at both ends."""
    x = min(1.0, max(0.0, (t - a) / max(b - a, 1e-6)))
    return x * x * (3 - 2 * x)


def mix(a, b, k):
    return tuple(x + (y - x) * k for x, y in zip(a, b))


def put(ob, at, turn=(0, 0, 0), squash=1.0, size=1.0):
    ob.location = at
    ob.rotation_euler = tuple(math.radians(a) for a in turn)
    ob.scale = (size / math.sqrt(squash), size / math.sqrt(squash), size * squash)


def flap(i, wide=20):
    return wide if i % 2 else -wide * 0.7


def light(y=0.0):
    C.lamp((-6, -8, 11), (0, 0, 2), 3.2, 1650, "#ffedc8")
    C.lamp((7, -5, 4), (0, 0, 2), 5, 260, "#bcdcff")
    C.lamp((3, 5, 9), (0, 0, 3), 3, 700, "#ffd9a0")
    C.lamp((0, 4, 16), (0, 15, 11), 9, 1300, "#ffffff")          # the sky and its clouds


# --- shot 1: the street, the fly and the bee, one look each, then each goes to what it likes ------------------------
def street_set(m):
    S.backdrop(m)
    S.ground(m)
    S.house(-2.45, m["orange"], m)
    S.house(2.45, m["pink"], m, awning="shutter")
    S.bin_(m)
    S.pot(m)
    C.camera((0, -13.8, 3.0), (0, 0, 3.0), lens=52, focus=(0, -1.0, 3), fstop=1.6)


def street_pose(i, b, m):
    t = i / FPS
    look = ease(t, 0.55, 0.75) - ease(t, 1.35, 1.5)              # they look at each other
    go = ease(t, 1.75, 2.45)                                      # then each one goes
    bob = 0.10 * math.sin(t * 7.0)
    # the fly: sees the bin, its lids open, it dives head first
    want = ease(t, 1.4, 1.55)
    f = B.fly(b, look=(0.38 * look - 0.10 * want, 0.05 * look - 0.45 * want), lid=0.38 - 0.30 * want, tilt=-10,
              mouth_kind="oh" if 1.4 <= t < 1.75 else "grin", flap=flap(i))
    at = mix((-1.25, -0.7, 3.0 + bob), (-1.95, 0.9, 1.75), go)
    put(f, (at[0], at[1], at[2] + 0.9 * math.sin(go * math.pi)), (-4 + 58 * go, -8 * look, 14 + 12 * look + 8 * go), 1 + 0.10 * math.sin(go * math.pi))
    # the bee: a glance at the bin, no; the flower
    q = B.bee(b, look=(-0.32 * look + 0.30 * want, 0.02 - 0.30 * want), lid=0.12 + 0.18 * look, mouth_kind="smile", flap=flap(i + 1))
    at = mix((1.2, -0.5, 3.55 - bob), (1.25, 0.05, 3.42), go)
    put(q, (at[0], at[1], at[2] + 0.45 * math.sin(go * math.pi)), (-6, 4 * look, -12 - 12 * look + 26 * go))


# --- shots 2 and 3: the same dry twig, twice -----------------------------------------------------------------------
def twig_set(m):
    S.backdrop(m)
    S.ground(m)
    S.house(-2.45, m["orange"], m, y=9)
    S.house(2.45, m["pink"], m, y=9, awning="shutter")
    C.camera((0, -12.8, 3.0), (0, 0, 2.95), lens=55, focus=(-0.8, -0.8, 2.6), fstop=1.1)


def crack_pose(i, b, m):
    t = i / FPS
    hit, snap, fall = 0.50, 0.95, 1.45
    land = min(1.0, t / hit) ** 2
    sag = 0.15 + (1.15 * ease(t, hit, hit + 0.12) + 0.10 * math.sin((t - hit) * 22) * math.exp(-(t - hit) * 4) if t >= hit else 0)
    drop = max(0.0, t - fall) / 0.75
    S.twig(m, sag=sag, z=1.75, broken=0.0 if t < snap else 0.03 + min(1.0, drop) if t >= fall else 0.03)
    y = 5.9 + (2.55 - 5.9) * land - 0.95 * ease(t, hit, hit + 0.12) - 7.0 * drop ** 2
    knows = t >= snap                                             # it has heard: it looks at us
    f = B.fly(b, look=(-0.12, -0.02) if knows else (0.10, -0.42), lid=0.05 if knows else 0.30, tilt=-14,
              mouth_kind="oh" if knows and t < fall else "grin" if not knows else "oh", flap=flap(i) if t < hit or t >= fall else 0)
    squash = 1 - 0.24 * math.exp(-((t - hit - 0.05) / 0.09) ** 2) + 0.16 * min(1.0, drop)
    put(f, (-0.75, -0.05, y), (-4 + 8 * drop, -10 * min(1.0, drop), -16), squash, 1.08)


def hold_pose(i, b, m):
    t = i / FPS
    hit = 0.95
    d = max(0.0, t - hit)
    sway = 0.13 * math.sin(d * 9.0) * math.exp(-d * 2.6) if t >= hit else 0.0
    S.twig(m, sag=0.15 + 0.16 * ease(t, hit, hit + 0.3) + sway, z=1.75)
    k = ease(t, 0.0, hit)
    top = 2.62 - 0.05 * ease(t, hit, hit + 0.3) - 0.45 * sway
    x = 1.9 + (-0.85 - 1.9) * k
    blink = 0.98 if 1.72 <= t < 1.88 else 0.12
    us = ease(t, 1.35, 1.55)
    q = B.bee(b, look=(-0.10 + 0.0 * us, -0.36 + 0.34 * us), lid=blink, mouth_kind="smile", flap=flap(i) if t < hit + 0.1 else 0)
    put(q, (x, -0.02, 5.4 + (top - 5.4) * k + 0.14 * math.sin(t * 8) * (1 - k)), (-4, 10 * (1 - k), -20 + 4 * us), 1 - 0.05 * math.exp(-((t - hit - 0.06) / 0.09) ** 2))


SHOTS = {"street": (street_set, street_pose), "crack": (twig_set, crack_pose), "hold": (twig_set, hold_pose)}
CLIPS = {"test": [("street", 34), ("crack", 28), ("hold", 30)]}


EPISODES = {"nahla": nahla}      # a whole short, posed on the times of its voices (one module each)


def frames(clip):
    """[(shot, frame inside the shot)] to draw, each once; of an episode: (shot, second of the short), in the order of
    the shots, so that a runner rebuilds its set as rarely as possible."""
    if clip in EPISODES:
        return list(dict.fromkeys(EPISODES[clip].pictures()))
    return [(s, i) for s, n in CLIPS[clip] for i in range(n)]


def order(clip):
    """The drawn frame each picture of the video plays (a loop plays its frames again)."""
    if clip in EPISODES:
        drawn = {f: n for n, f in enumerate(frames(clip))}
        return [drawn[f] for f in EPISODES[clip].pictures()]
    return list(range(len(frames(clip))))


def draw(clip, numbers, out: Path, percent=100, samples=12, threads=0):
    todo, now = frames(clip), None
    out.mkdir(parents=True, exist_ok=True)
    for n in numbers:
        start = time.time()
        shot, i = todo[n]
        kit = EPISODES[clip].SHOTS if clip in EPISODES else SHOTS
        if now is None or kit[shot][0] is not now:                # a new set: the old one is thrown away
            C.clear()
            s = C.studio(samples=samples, percent=percent, sky="#d8eeff", fill=0.5)
            if threads:
                s.render.threads_mode, s.render.threads = "FIXED", threads
            b, m = B.materials(), S.mats()
            kit[shot][0](m)
            light()
            kept, now = set(bpy.data.objects), kit[shot][0]
        for o in [o for o in bpy.data.objects if o not in kept]:
            data = o.data
            bpy.data.objects.remove(o)
            if data is not None and data.users == 0 and isinstance(data, bpy.types.Mesh):
                bpy.data.meshes.remove(data)
        if clip in EPISODES:
            EPISODES[clip].warm(0)
        kit[shot][1](i, b, m)
        s = bpy.context.scene
        s.render.image_settings.file_format = "JPEG"
        s.render.image_settings.quality = 95
        s.render.filepath = str(out / f"{n:04d}.jpg")
        bpy.ops.render.render(write_still=True)
        print(f"frame {n} ({shot} {i}): {time.time() - start:.0f} s", flush=True)


if __name__ == "__main__":
    a = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    a.add_argument("clip", choices=[*CLIPS, *EPISODES])
    a.add_argument("--out", type=Path, required=True)
    a.add_argument("--order", action="store_true", help="draw nothing: write the list of pictures ffmpeg joins (--out: the frames' folder)")
    a.add_argument("--frames", default="", help="0-11, or 3,17,40; empty: every frame")
    a.add_argument("--share", default="", help="k/n: the k-th of n shares of the clip (1-based), in one piece")
    a.add_argument("--percent", type=int, default=100)
    a.add_argument("--samples", type=int, default=12)
    a.add_argument("--threads", type=int, default=0)
    o = a.parse_args()
    every = list(range(len(frames(o.clip))))
    if o.order:
        lines = [f"file '{n:04d}.jpg'\nduration {1 / FPS:.6f}\n" for n in order(o.clip)]
        (o.out / "order.txt").write_text("ffconcat version 1.0\n" + "".join(lines))
        sys.exit(print(f"{len(lines)} pictures, {len(every)} drawn"))
    if o.share:
        k, n = map(int, o.share.split("/"))
        every = every[(k - 1) * len(every) // n:k * len(every) // n]
    elif "-" in o.frames:
        lo, hi = map(int, o.frames.split("-"))
        every = every[lo:hi + 1]
    elif o.frames:
        every = [int(x) for x in o.frames.split(",")]
    draw(o.clip, every, o.out, o.percent, o.samples, o.threads)

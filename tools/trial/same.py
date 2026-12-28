#!/usr/bin/env python3
"""What differs between two renders of the same video, and nothing else: the proof to give the owner when a validated
video is rendered again after a fix of a drawing (2026-12-28, the eyes of the sketch faces).

    uv run --with numpy python3 tools/trial/same.py <validated>.mp4 <rendered again>.mp4

Both are read at six pictures a second, half size, in grey. A thin edge moved by the encoder is not a difference; a
patch of the drawing is. Printed: each stretch, how many points, where in the frame. Exit code 1 when
the lengths differ. It says nothing about the sound: tools/trial/check.py measures it."""
import argparse
import re
import subprocess
import sys

FPS = 6
STEP, LEAST = 14, 8      # grey levels that count, points a picture must have to be told


def pictures(video: str):
    import numpy as np
    told = subprocess.run(["ffmpeg", "-hide_banner", "-i", video], capture_output=True, text=True).stderr
    size = re.search(r"Video: .*?\b(\d{3,5})x(\d{3,5})\b", told)
    if not size:
        sys.exit(f"error: no picture in {video}")
    W, H = (int(v) // 2 for v in size.groups())
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", video, "-vf", f"fps={FPS},scale={W}:{H}", "-f", "rawvideo",
                          "-pix_fmt", "gray", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, H, W)


def patches(a, b):
    """The points of a patch: they differ, and so do their four neighbours."""
    import numpy as np
    m = np.abs(a.astype(int) - b.astype(int)) > STEP
    return m[1:-1, 1:-1] & m[:-2, 1:-1] & m[2:, 1:-1] & m[1:-1, :-2] & m[1:-1, 2:]


def stretches(before, after) -> list[dict]:
    import numpy as np
    found: list[dict] = []
    for i, (a, b) in enumerate(zip(before, after)):
        k = patches(a, b)
        n = int(k.sum())
        if n < LEAST:
            continue
        ys, xs = np.nonzero(k)
        box = [int(v) for v in (xs.min() * 2, xs.max() * 2, ys.min() * 2, ys.max() * 2)]
        if found and i - found[-1]["last"] <= 2:
            old = found[-1]
            o = old["box"]
            old.update(last=i, points=max(n, old["points"]), box=[min(o[0], box[0]), max(o[1], box[1]), min(o[2], box[2]), max(o[3], box[3])])
        else:
            found.append({"first": i, "last": i, "points": n, "box": box})
    return found


def main() -> None:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("before")
    p.add_argument("after")
    args = p.parse_args()
    before, after = pictures(args.before), pictures(args.after)
    if before.shape[1:] != after.shape[1:]:
        sys.exit("error: the two videos do not have the same size")
    for s in stretches(before, after):
        x0, x1, y0, y1 = s["box"]
        print(f"{s['first'] / FPS:.1f}-{s['last'] / FPS:.1f} s: {s['points']} points, x {x0}-{x1}, y {y0}-{y1}")
    print(f"no other difference in {min(len(before), len(after))} pictures")
    if len(before) != len(after):
        sys.exit(f"error: the lengths differ ({len(before) / FPS:.1f} s, {len(after) / FPS:.1f} s)")


if __name__ == "__main__":
    main()

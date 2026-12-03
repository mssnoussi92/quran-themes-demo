#!/usr/bin/env python3
"""Witness folders, to rebuild the owner's page (tools/trial/gallery.py) without the videos of the films already on it.

The page is rebuilt whole each time a film is added, validated or published, and gallery.py wants every film's delivered
videos and stills. A session rarely has them: they are in the page already and do not change. For each film given, this
writes a folder with a black video of the length its publication texts state for each video tools/trial/videos.py
names, and a grey still for each cover or thumbnail. gallery.py then writes the same cards and texts; the witnesses'
previews are never sent (only `index.html` and the media that are new: skill release-render, §7).

  uv run --with pyyaml python3 tools/trial/witness.py --out <dir> ayah signs qadar …

It prints, for each film, the `--film ID=DIR` (and `--tall ID=MP4`, when the film has a 9:16 text) to give gallery.py.
The texts round a length to the second and the page floors it: compare the rebuilt cards with the page as it is (they
must be the same) and correct a witness that is a second off.
"""
from __future__ import annotations

import argparse
import re
import subprocess
import sys
from pathlib import Path

import yaml

sys.path.insert(0, str(Path(__file__).resolve().parent))
import gallery  # noqa: E402  (the publication texts, read as the page reads them)
import videos  # noqa: E402  (the names of a film's videos and stills)

ROOT = Path(__file__).resolve().parents[2]
TRIAL = ROOT / "content" / "trial"


def lengths(path: Path) -> dict[str, int]:
    """Each video a publication text names (no extension) → its seconds, from the file line of its section:
    « `x.mp4` (TikTok : `x-tiktok.mp4`) · 1:37 · 9:16 · … »."""
    found = {}
    for section in gallery.texts(path):
        stamp = re.search(r"·\s*(\d+):(\d\d)\s*·", section["files"])
        if not stamp:
            continue
        for name in re.findall(r"`([\w-]+)\.mp4`", section["files"]):
            found[name] = int(stamp.group(1)) * 60 + int(stamp.group(2))
    return found


def video(dest: Path, seconds: float) -> None:
    if not dest.exists():
        subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "lavfi", "-i", "color=c=black:s=180x320:r=5", "-f", "lavfi",
                        "-i", "anullsrc=r=44100:cl=stereo", "-t", f"{seconds + 0.4:.1f}", "-c:v", "libx264", "-preset", "ultrafast",
                        "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "32k", str(dest)], check=True)


def still(dest: Path) -> None:
    if not dest.exists():
        subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "lavfi", "-i", "color=c=gray:s=270x480", "-frames:v", "1",
                        str(dest)], check=True)


def main() -> int:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("films", nargs="+", metavar="ID", help="a film or a series (content/trial/ID.yaml)")
    p.add_argument("--out", type=Path, required=True, help="where the folders go, one per film (outside the repository)")
    args = p.parse_args()
    for film_id in args.films:
        film = yaml.safe_load((TRIAL / f"{film_id}.yaml").read_text(encoding="utf-8"))
        written = ROOT / film["publish"]["out"]
        known = lengths(written)
        folder = args.out / film_id
        folder.mkdir(parents=True, exist_ok=True)
        listed, stills = videos.listing(film_id, "D", "all")
        unknown = []
        for v in listed:
            if v["kind"] in ("film", "short"):
                if v["name"] in known:
                    video(folder / f"{v['name']}.mp4", known[v["name"]])
                else:
                    unknown.append(v["name"])       # a drawing the texts do not name (a cast the calendar does not publish)
        for s in stills:
            still(folder / s["name"])
        said = f"--film {film_id}={folder}"
        upright = written.with_name(written.stem + "-9x16" + written.suffix)
        if upright.is_file():
            for name, seconds in lengths(upright).items():
                if name.endswith("-film-9x16"):
                    video(folder / f"{name}.mp4", seconds)
                    said += f" --tall {film_id}={folder / (name + '.mp4')}"
        print(said + (f"      (no length in the texts, no witness: {', '.join(unknown)})" if unknown else ""), flush=True)
    return 0


if __name__ == "__main__":
    sys.exit(main())

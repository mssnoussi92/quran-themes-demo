"""What quran-reels will read in a publication text: its own reader, run on the file as it is here.

    uv run --with pyyaml python3 tools/trial/reels_reads.py [--reels ../quran-reels] docs/retention/publication-<doc>.md [...]

quran-reels publishes a video from `docs/retention/publication-<doc>.md` word for word, and publishes nothing of a
video its reader calls « pending » (texts not validated yet). After `publish.py`, and before the owner is told that a
video is ready for the Page, this prints for each video of the file what that reader sees: ready or pending, the file
it will take from `page-<doc>`, its length, its platforms and which captions it found. It needs a checkout of
quran-reels beside this repository (`--reels`); the reader is the one of the commit checked out there, which it prints:
`main` is what publishes.
"""
from __future__ import annotations

import argparse
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]


def doc_of(path: Path) -> str:
    """`publication-nas.md` -> `nas`, `publication-dua-9x16.md` -> `dua-9x16`."""
    name = path.name
    if not (name.startswith("publication-") and name.endswith(".md")):
        raise ValueError(f"{name}: a publication text is docs/retention/publication-<doc>.md")
    return name[len("publication-"):-len(".md")]


def main() -> None:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("--reels", type=Path, default=ROOT.parent / "quran-reels", help="a checkout of quran-reels")
    p.add_argument("texts", nargs="+", type=Path)
    args = p.parse_args()

    src = args.reels / "src"
    if not (src / "quran_reels" / "themepub" / "texts.py").is_file():
        sys.exit(f"error: no quran-reels checkout at {args.reels} (git clone it beside this repository, or --reels <path>)")
    sys.path.insert(0, str(src))
    from quran_reels.themepub import texts

    head = subprocess.run(["git", "-C", str(args.reels), "log", "-1", "--format=%h %cs", "HEAD"],
                          capture_output=True, text=True).stdout.strip()
    branch = subprocess.run(["git", "-C", str(args.reels), "branch", "--show-current"],
                            capture_output=True, text=True).stdout.strip()
    print(f"reader: quran-reels {branch or 'detached'} {head}")
    waiting = 0
    for path in args.texts:
        try:
            videos = texts.parse(doc_of(path), path.read_text(encoding="utf-8"))
        except ValueError as e:
            sys.exit(f"error: {e}")
        print(f"\n{path.name}: {len(videos)} video(s)")
        for video in videos.values():
            waiting += video.pending
            length = f"{video.seconds:.0f} s" if video.seconds else "no length"
            print(f"  {'pending' if video.pending else 'ready  '}  {video.id:<24} {video.video or 'NO FILE':<40} {length:>9}"
                  f"  {', '.join(video.platforms) or 'no platform'}  | captions: {', '.join(sorted(video.captions)) or 'none'}")
    print(f"\n{waiting} video(s) pending: quran-reels publishes nothing of them." if waiting else "\nevery video is ready.")


if __name__ == "__main__":
    main()

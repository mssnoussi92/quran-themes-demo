"""Contact sheets of stills: every .jpg of a folder, in name order, each with its frame number written on it.

    uv run --with pillow python3 tools/trial/sheet.py <dir> <out-prefix> [--per-row 5] [--rows 2] [--width 380]

Writes <out-prefix>-1.jpg, <out-prefix>-2.jpg… (per-row × rows stills a sheet) and prints their names. The stills are
those of tools/trial/stills.cjs (`<id>-<frame>.jpg`): a scene is looked at on a sheet first, then at full size where a
sheet cannot show it (a glyph, a small text). A rendered video has its own sheets: tools/trial/check.py.
"""
from __future__ import annotations

import argparse
from pathlib import Path


def label(stem: str) -> str:
    """What is written on a still: its frame number (`hasud-00450` -> 450), or its name when it has none."""
    last = stem.rsplit("-", 1)[-1]
    return (last.lstrip("0") or "0") if last.isdigit() else stem


def pages(count: int, per_page: int) -> list[range]:
    return [range(n, min(n + per_page, count)) for n in range(0, count, per_page)]


def main() -> None:
    from PIL import Image, ImageDraw

    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("dir", type=Path)
    p.add_argument("out", help="prefix of the sheets: <out>-1.jpg, <out>-2.jpg…")
    p.add_argument("--per-row", type=int, default=5)
    p.add_argument("--rows", type=int, default=2)
    p.add_argument("--width", type=int, default=380, help="width of a still on the sheet, in pixels")
    args = p.parse_args()

    files = sorted(f for f in args.dir.iterdir() if f.suffix == ".jpg")
    if not files:
        raise SystemExit(f"error: no .jpg in {args.dir}")
    for n, page in enumerate(pages(len(files), args.per_row * args.rows), start=1):
        stills = [Image.open(files[k]) for k in page]
        height = round(args.width * stills[0].height / stills[0].width)
        sheet = Image.new("RGB", (args.per_row * args.width, -(-len(stills) // args.per_row) * height), "#222")
        for at, (k, still) in enumerate(zip(page, stills)):
            still = still.resize((args.width, height))
            ImageDraw.Draw(still).text((8, 6), label(files[k].stem), fill="#ff3", stroke_width=3, stroke_fill="#000")
            sheet.paste(still, ((at % args.per_row) * args.width, (at // args.per_row) * height))
        name = f"{args.out}-{n}.jpg"
        sheet.save(name, quality=88)
        print(name)


if __name__ == "__main__":
    main()

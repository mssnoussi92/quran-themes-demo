#!/usr/bin/env python3
"""A page where the owner watches the films and their shorts and copies their publication texts, without a session.

For each film given: a light preview of the film and of each short (the delivered videos encoded small: a page
serves files of 20 MiB at most), the thumbnail and the covers, and every text to paste (tools/trial/publish.py,
`publish.out` of the film) with a Copy button, one tab per platform. It says what the owner has validated
(`validated` of the files: the videos, the texts) and where the full files are. Nothing is published by this tool:
it writes a folder, which a session publishes as a private page (skill release-render).

  uv run --with pyyaml python3 tools/trial/gallery.py --film film=video/out/essai-2 --film dua=video/out/dua/ci-2 \\
      [--release dua=<url of its draft release>] [--tall dua=video/out/tall/dua-film-9x16.mp4] \\
      [--release dua-9x16=<url of the vertical film's draft release>] [--out build/gallery]

--film ID=DIR: a film, or a series (shorts that stand alone: no 16:9 card). DIR holds the delivered videos and stills, named as tools/trial/videos.py names them
(the TikTok twins are not previewed: the same video, signed with the TikTok name). Films are shown in the order
given, the last one first. Encoding is skipped for a preview newer than its video.
--tall ID=MP4: the film in 9:16 (for Facebook), shown in its film's section with its Facebook text
(`publish.out` of the film with « -9x16 », tools/trial/publish.py --tall); its release is given as --release ID-9x16=URL.
--calendar MD: the publication calendar shown at the top of the page (default docs/retention/calendar.md; « none »: no
calendar). Read from that file only, never typed here: the hour (« **L'heure : … ** »), the week's grid (its table under
« ## La grille de la semaine »), the measures routine (« Le plus simple : … »), and each dated row of the table under
« ## Le calendrier », linked to its video's card through the publication texts it names; a struck date (« ~~ ») is
published. The next row to publish is marked by the page itself, from the reader's date.
"""
from __future__ import annotations

import argparse
import html
import json
import re
import subprocess
import sys
from pathlib import Path

import yaml

sys.path.insert(0, str(Path(__file__).resolve().parent))
import videos  # noqa: E402  (the names of a film's videos and stills, read from its files)

ROOT = Path(__file__).resolve().parents[2]
TRIAL = ROOT / "content" / "trial"
MOST = 20 * 1024 * 1024 - 400_000        # bytes: a file of the page, under the 20 MiB a page may serve
ARTIFACT = 256 * 1024 * 1024              # bytes: the whole page, what an artifact holds
PLATFORMS = (("facebook", "Facebook"), ("instagram", "Instagram"), ("tiktok", "TikTok"), ("youtube", "YouTube"))
CALENDAR = ROOT / "docs" / "retention" / "calendar.md"
# The other calendars of the Page, not shown on the page: a struck row there takes its video off it too (the morning shorts
# of calendar-matin.md, 2026-12-07: « والنبي ﷺ علّمنا » 1, published at 10:00, stayed on the page).
ALSO = [ROOT / "docs" / "retention" / "calendar-matin.md"]
MONTHS = {"janv": 1, "févr": 2, "mars": 3, "avr": 4, "mai": 5, "juin": 6, "juil": 7, "août": 8, "sept": 9, "oct": 10,
          "nov": 11, "déc": 12}


def run(cmd: list[str]) -> str:
    done = subprocess.run(cmd, capture_output=True, text=True)
    if done.returncode != 0:
        sys.exit(f"error: {' '.join(cmd[:4])} …\n{done.stderr[-1200:]}")
    return done.stdout


def seconds(path: Path) -> float:
    return float(run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)]).strip())


def stamp(t: float) -> str:
    return f"{int(t // 60)}:{int(t % 60):02d}"


def preview(src: Path, dest: Path, wide: bool, film: bool = False) -> None:
    """`src` encoded small into `dest`: 540 px wide for a short; a film (16:9 or 9:16) smaller, 360 px on its short side
    (2026-11-21: the page had reached the 256 MiB an artifact holds, and a film is watched there to be checked, not
    enjoyed), at 15 frames a second with a mono sound (2026-12-04: fourteen films made half of the page, which two new
    series would have taken to 280 MiB; 39 % lighter, as readable on a still); again at a set bitrate if too big."""
    if dest.exists() and dest.stat().st_mtime >= src.stat().st_mtime and dest.stat().st_size <= MOST:
        return
    scale = ((("scale=640:360" if wide else "scale=360:640") + ",fps=15") if film
             else ("scale=854:480" if wide else "scale=540:960"))
    base = ["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", str(src), "-vf", scale, "-c:v", "libx264", "-preset", "medium",
            "-pix_fmt", "yuv420p", "-g", "60", "-c:a", "aac", "-b:a", "40k" if film else "80k", "-ac", "1" if film else "2",
            "-movflags", "+faststart"]
    run(base + ["-crf", "31" if film else "27", str(dest)])
    if dest.stat().st_size > MOST:
        rate = int(MOST * 8 / seconds(src) / 1000) - 90          # kbit/s left for the picture
        run(base + ["-b:v", f"{rate}k", "-maxrate", f"{rate}k", "-bufsize", f"{2 * rate}k", str(dest)])
    if dest.stat().st_size > MOST:
        sys.exit(f"error: {dest.name}: {dest.stat().st_size} bytes, over what a page serves")


def still(src: Path, dest: Path, width: int) -> None:
    if not (dest.exists() and dest.stat().st_mtime >= src.stat().st_mtime):
        run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", str(src), "-vf", f"scale={width}:-2", "-q:v", "4", str(dest)])


def texts(path: Path) -> list[dict]:
    """The publication texts publish.py wrote, one entry per « ## » section: its heading, its file line, its texts
    to paste (label, platform, text) and the notes between them."""
    sections, current, label = [], None, None
    lines = path.read_text(encoding="utf-8").splitlines()
    i = 0
    while i < len(lines):
        row = lines[i]
        if row.startswith("## "):
            current = {"heading": row[3:].strip(), "files": "", "blocks": [], "notes": []}
            sections.append(current)
        elif current is not None:
            bold = re.fullmatch(r"\*\*(.+)\*\*", row.strip())
            if bold:
                label = bold.group(1)
            elif row.startswith("```"):
                body = []
                i += 1
                while i < len(lines) and not lines[i].startswith("```"):
                    body.append(lines[i])
                    i += 1
                name = (label or "").lower()
                platform = next((key for key, _ in PLATFORMS if key in name), "youtube")
                current["blocks"].append({"label": re.sub(r"`", "", label or ""), "platform": platform, "text": "\n".join(body)})
                label = None
            elif row.strip():
                if not current["files"] and row.startswith("`"):
                    current["files"] = row.strip()
                else:
                    current["notes"].append(row.strip())
        i += 1
    return sections


def frame(src: Path, dest: Path, at: float, width: int) -> None:
    """One picture of a video, for the poster of a video that has no cover (the vertical film)."""
    if not (dest.exists() and dest.stat().st_mtime >= src.stat().st_mtime):
        run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-ss", str(at), "-i", str(src), "-frames:v", "1",
             "-vf", f"scale={width}:-2", "-q:v", "4", str(dest)])


def delivered_shorts(there: list[bool], per: int) -> list[bool] | None:
    """Which shorts of a series are delivered, from whether each of their videos is in the folder (`per` videos a
    short: one per drawing). None when a short has one of its drawings and not the other."""
    groups = [there[k:k + per] for k in range(0, len(there), per)]
    return None if any(any(g) and not all(g) for g in groups) else [all(g) for g in groups]


def other_page(film: dict, ids: list[str], here: list[bool]) -> list[int]:
    """The places of the delivered shorts a series gives another page only (`elsewhere: { <page>: [<short>, …] }`), a
    short the Page publishes as well left out of them (`page_too: [<short>, …]`)."""
    given = {name for names in (film.get("elsewhere") or {}).values() for name in names or []} - set(film.get("page_too") or [])
    return [k for k, (name, there) in enumerate(zip(ids, here)) if there and name in given]


def sections_of(sections: list[dict], parts: list, kept: list[int]) -> list[dict] | None:
    """The texts of the delivered shorts of a series, in their order. publish.py names each by the number it is
    published under (« ## Short 4 · … »): a series delivered out of order, whose texts hold only the videos that exist,
    is matched by that number. Texts written before that heading are matched by their place in the file, as before.
    None when a delivered short has no texts."""
    numbered = {}
    for s in sections:
        m = re.match(r"Short (\d+)\b", s["heading"])
        if m:
            numbered.setdefault(int(m.group(1)), s)
    if len(numbered) == len(sections) and all(p in numbered for p in parts):
        return [numbered[p] for p in parts]
    return [sections[k] for k in kept] if all(k < len(sections) for k in kept) else None


def covers(what: list[dict], key: str) -> bool:
    return all(key in ((s.get("validated") or {}).get("what") or []) for s in what)


CASTS = {"pov": "A, vue subjective", "figure": "B, silhouette"}


def film_data(film_id: str, folder: Path, out: Path, release: str | None, tall: Path | None = None,
              tall_release: str | None = None) -> dict:
    film = yaml.safe_load((TRIAL / f"{film_id}.yaml").read_text(encoding="utf-8"))
    series = "chapters" not in film             # a series: shorts that stand alone, no film and no thumbnail
    shorts = [yaml.safe_load((TRIAL / f"{name}.yaml").read_text(encoding="utf-8")) for name in film.get("shorts") or film["thumbnail"]["panels"]]
    listed, stills = videos.listing(film_id, "D", "all")
    # A series drawn twice (`casts`): each short has a card per drawing, the same texts under both.
    casts = film.get("casts") or [None]
    if film.get("published_cast") and film["published_cast"] in casts:
        # The drawing the calendar publishes (`published_cast`: « les 3 en B », the owner's choice of 2026-11-16) is the
        # one the page shows: the other was validated, it is not to be published (2026-11-21).
        gone = [c for c in casts if c != film["published_cast"]]
        drop = lambda name: any(name.endswith(f"-{c}") or f"-{c}-" in name for c in gone)
        listed = [v for v in listed if not drop(v["name"])]
        stills = [s for s in stills if not drop(s["name"])]
        casts = [film["published_cast"]]
    per = len(casts)
    if series:
        # A series grows one video at a time, and not always in order (« فيه ناس كده », 2026-12-05: 1 and 4 delivered
        # before 2, 3 and 5): a short written but not delivered yet (no video in DIR) is left off the page, with its
        # cover, its TikTok twin and its texts, until it is delivered.
        here = delivered_shorts([(folder / f"{v['name']}.mp4").is_file() for v in listed if v["kind"] == "short"], per)
        if here is None:
            sys.exit(f"error: {film_id}: a short of {folder} has one of its drawings and not the other")
        late = [k for k, there in enumerate(here) if not there]
        if late:
            print(f"  {film_id}: {', '.join(shorts[k]['id'] for k in late)} not delivered yet, left off the page", flush=True)
        # A short the series gives another page only (`elsewhere`: the quizzes 4 to 6 went to the test page on Meta in
        # November 2026, and to it alone until the Page got them too, `page_too`, 2026-12-28) is not his to publish from
        # here: left off the page too, with its media (the owner, 2026-12-06: « u can delete the quiz from the page »).
        away = other_page(film, [s["id"] for s in shorts], here)
        if away:
            print(f"  {film_id}: {', '.join(shorts[k]['id'] for k in away)} published on another page only, left off the page", flush=True)
        stem = lambda k: f"{film.get('files', film_id)}-short-{shorts[k]['publish'].get('part', k + 1)}"       # noqa: E731
        for k in away:
            for cast in casts:
                for kind in ("mp4", "jpg"):
                    (out / "media" / (stem(k) + (f"-{cast}" if cast else "") + f".{kind}")).unlink(missing_ok=True)
        names = {f"{stem(k)}-{shorts[k]['id']}" for k in late + away}
        listed = [v for v in listed if not any(v["name"].startswith(n) for n in names)]
        stills = [s for s in stills if not any(s["name"].startswith(n) for n in names)]
        kept = [k for k, there in enumerate(here) if there and k not in away]
        shorts = [shorts[k] for k in kept]
    written = ROOT / film["publish"].get("out", "")
    if not film["publish"].get("out") or not written.is_file():
        sys.exit(f"error: {film_id}: no publication texts (`publish.out` of content/trial/{film_id}.yaml, tools/trial/publish.py)")
    sections = texts(written)
    if series:
        sections = sections_of(sections, [s["publish"].get("part") for s in shorts], kept)
        if sections is None:
            sys.exit(f"error: {film_id}: {written.name} has no texts for a short that is in {folder} (tools/trial/publish.py)")
    media = out / "media"
    media.mkdir(parents=True, exist_ok=True)
    cards = []
    order = [v for v in listed if v["kind"] == "film"] + [v for v in listed if v["kind"] == "short"]
    twins = [v["name"] for v in listed if v["kind"] == "tiktok"]
    # The film's thumbnail: the one YouTube gets (`thumbnail.use`, a dedicated one the owner chose, 2026-11-21; else the
    # three panels), not every option drawn for him to choose from.
    th = film.get("thumbnail") or {}
    files_name = film.get("files", film_id)
    chosen = next((o.get("file") or f"{files_name}-film-thumbnail-{o['name']}.jpg" for o in th.get("options") or [] if o["name"] == th.get("use")),
                  th.get("file", f"{files_name}-film-thumbnail.jpg"))
    thumbs = [s for s in stills if s["kind"] == "thumbnail"]
    thumbs = [next((s for s in thumbs if s["name"] == chosen), thumbs[0])] if thumbs else []
    pictures = thumbs + [s for s in stills if s["kind"] == "cover"]
    if len(sections) * per != len(order) or len(pictures) != len(order):
        sys.exit(f"error: {film_id}: {len(order)} videos, {len(sections)} sections of texts, {len(pictures)} stills")
    for n, (video, picture) in enumerate(zip(order, pictures)):
        src, image = folder / f"{video['name']}.mp4", folder / picture["name"]
        for needed in (src, image):
            if not needed.is_file():
                sys.exit(f"error: {film_id}: {needed} is missing")
        wide = video["kind"] == "film"
        k = n // per if series else n - 1       # which short this is (the film, when there is one, comes first)
        section = sections[k] if series else sections[n]
        cast = casts[n % per] if series else None
        # A short's number is the one it is published under (`publish.part`: « بس ربنا قال » 1, 6, 7, 8, 2026-12-02), which
        # the calendar's « Short N » names, not its place in the file.
        part = shorts[k]["publish"].get("part", k + 1) if not wide else None
        slug = f"{film.get('files', film_id)}-{'film' if wide else f'short-{part}'}" + (f"-{cast}" if cast else "")
        preview(src, media / f"{slug}.mp4", wide, film=wide)
        still(image, media / f"{slug}.jpg", 960 if wide else 540)
        spec = film if wide else shorts[k]
        title = spec["publish"]["title"]
        cards.append({"wide": wide, "slug": slug, "file": f"{video['name']}.mp4", "twin": None if wide or not twins else f"{twins[n if series else k]}.mp4",
                      "cast": CASTS.get(cast or "", cast),
                      "image": picture["name"], "length": stamp(seconds(src)), "ar": title["ar"], "en": title["en"],
                      "blocks": section["blocks"], "notes": section["notes"]})
        print(f"  {slug}: {(media / (slug + '.mp4')).stat().st_size / 1e6:.1f} MB", flush=True)
    upright = None
    if tall:
        # The same film in 9:16, for Facebook: its own text, written beside the film's (publish.py --tall).
        if series:
            sys.exit(f"error: --tall: {film_id} is a series, it has no film")
        said = (film.get("tall") or {}).get("validated") or {}
        written = ROOT / film["publish"]["out"]
        written = written.with_name(written.stem + "-9x16" + written.suffix)
        if not tall.is_file() or not written.is_file():
            sys.exit(f"error: {film_id}: {tall if not tall.is_file() else written} is missing (tools/trial/publish.py --film {film_id} --tall)")
        part = texts(written)
        if len(part) != 1:
            sys.exit(f"error: {written}: {len(part)} sections, one expected")
        slug = f"{film.get('files', film_id)}-film-9x16"
        preview(tall, media / f"{slug}.mp4", False, film=True)
        frame(tall, media / f"{slug}.jpg", 1.0, 540)
        # Its TikTok twin, signed with the page's name there (publish.py --tall writes its caption): named on the card.
        tiktok = (film.get("tall") or {}).get("tiktok")
        heard = (tiktok or {}).get("validated") or {}
        upright = {"wide": False, "tall": True, "slug": slug, "file": tall.name, "image": None,
                   "twin": f"{slug}-tiktok.mp4" if tiktok is not None else None, "twin_on": str(heard.get("on", heard.get(True, ""))),
                   "length": stamp(seconds(tall)), "ar": film["publish"]["title"]["ar"], "en": film["publish"]["title"]["en"],
                   "blocks": part[0]["blocks"], "notes": part[0]["notes"], "release": tall_release,
                   "ok": all(k in (said.get("what") or []) for k in ("montage", "publish")), "on": str(said.get("on", said.get(True, "")))}
        print(f"  {slug}: {(media / (slug + '.mp4')).stat().st_size / 1e6:.1f} MB", flush=True)
    everyone = shorts if series else [film, *shorts]
    return {"id": film_id, "out": Path(film["publish"]["out"]).name, "series": series, "anchor": re.sub(r"[^a-z0-9]+", "-", film["publish"]["series"]["en"].lower()).strip("-"),
            "ar": film["publish"]["series"]["ar"], "en": film["publish"]["series"]["en"], "cards": cards, "release": release,
            "tall": upright, "published": film.get("published_cast"),
            "videos_ok": all(s.get("validated") for s in everyone) and covers(everyone, "voice") and covers(everyone, "montage"),
            "texts_ok": covers(everyone, "publish"), "date": str((everyone[0].get("validated") or {}).get("on", (everyone[0].get("validated") or {}).get(True, "")))}


# ---- the page ---------------------------------------------------------------------------------------------------

CSS = """
:root {
  /* One column of films, the newest first. In a film: its 16:9 card, then its shorts side by side (stacked on a phone). */
  --paper: #f2f4f8; --card: #ffffff; --ink: #141a2e; --muted: #5b637a; --line: #d5dae6; --accent: #8a5a00;
  --good: #1f6b45; --wait: #9a4f00; --well: #eef1f7;
  --display: "Amiri", "Noto Naskh Arabic", "Times New Roman", serif;
  --body: "IBM Plex Sans", "IBM Plex Sans Arabic", "Segoe UI", system-ui, sans-serif;
}
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) {
    --paper: #0a0d19; --card: #121728; --ink: #ebe6d6; --muted: #9ba2b8; --line: #262d44; --accent: #f0c46a;
    --good: #7fcf9f; --wait: #f2b25c; --well: #0d1120; color-scheme: dark;
  }
}
:root[data-theme="dark"] {
  --paper: #0a0d19; --card: #121728; --ink: #ebe6d6; --muted: #9ba2b8; --line: #262d44; --accent: #f0c46a;
  --good: #7fcf9f; --wait: #f2b25c; --well: #0d1120; color-scheme: dark;
}
* { box-sizing: border-box; }
html { scroll-behavior: smooth; }
@media (prefers-reduced-motion: reduce) { html { scroll-behavior: auto; } }
body { margin: 0; background: var(--paper); color: var(--ink); font: 16px/1.55 var(--body); }
main { max-width: 1180px; margin: 0 auto; padding: 28px 16px 80px; display: flex; flex-direction: column; gap: 44px; }
h1, h2, h3 { margin: 0; text-wrap: balance; }
h1 { font: 700 2rem/1.2 var(--body); letter-spacing: -0.01em; }
.lede { color: var(--muted); max-width: 65ch; margin: 8px 0 0; }
.summary { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 12px; }
.summary a { display: flex; flex-direction: column; gap: 6px; padding: 14px 16px; border: 1px solid var(--line); border-radius: 10px;
  background: var(--card); color: inherit; text-decoration: none; }
.summary a:hover, .summary a:focus-visible { border-color: var(--accent); }
.summary .ar { font: 700 1.5rem/1.3 var(--display); }
.summary .en { color: var(--muted); font-size: 0.92rem; }
.pills { display: flex; flex-wrap: wrap; gap: 6px; }
.pill { font-size: 0.78rem; font-weight: 600; padding: 2px 9px; border-radius: 999px; border: 1px solid currentColor; white-space: nowrap; }
.pill.good { color: var(--good); } .pill.wait { color: var(--wait); }
section.film { display: flex; flex-direction: column; gap: 18px; scroll-margin-top: 12px; }
.film > header { display: flex; flex-wrap: wrap; align-items: baseline; gap: 6px 16px; border-bottom: 2px solid var(--accent); padding-bottom: 10px; }
.film h2 { font: 700 2.1rem/1.25 var(--display); }
.film h2 span { display: block; font: 500 1rem/1.4 var(--body); color: var(--muted); }
.where { color: var(--muted); font-size: 0.92rem; margin: 0; max-width: 75ch; }
.where a { color: var(--accent); }
.shorts { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 18px; align-items: start; }
article { background: var(--card); border: 1px solid var(--line); border-radius: 12px; padding: 16px; display: flex; flex-direction: column; gap: 14px; min-width: 0; }
article.wide { display: grid; grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr); gap: 18px; }
article.tall { display: grid; grid-template-columns: minmax(0, 340px) minmax(0, 1fr); gap: 18px; }
@media (max-width: 860px) { article.wide, article.tall { display: flex; } }
.look { display: flex; flex-direction: column; gap: 10px; min-width: 0; }
video { width: 100%; background: #000; border-radius: 8px; display: block; }
article:not(.wide) video { aspect-ratio: 9 / 16; max-height: 560px; object-fit: contain; }
article.wide video { aspect-ratio: 16 / 9; }
h3 { font: 700 1.35rem/1.4 var(--display); }
h3 span { display: block; font: 500 0.92rem/1.4 var(--body); color: var(--muted); }
.meta { color: var(--muted); font-size: 0.85rem; margin: 0; overflow-wrap: anywhere; }
.meta code { font: 0.82rem ui-monospace, "SFMono-Regular", Menlo, monospace; color: var(--ink); }
figure { margin: 0; display: flex; gap: 10px; align-items: flex-end; }
figure img { max-width: 100%; border-radius: 6px; border: 1px solid var(--line); display: block; }
article:not(.wide) figure img { width: 96px; }
article.wide figure img { width: 220px; }
figcaption { color: var(--muted); font-size: 0.82rem; overflow-wrap: anywhere; }
.texts { display: flex; flex-direction: column; gap: 12px; min-width: 0; }
.tabs { display: flex; flex-wrap: wrap; gap: 6px; }
.tabs button { font: 600 0.85rem var(--body); padding: 6px 12px; border-radius: 999px; border: 1px solid var(--line); background: transparent; color: var(--muted); cursor: pointer; }
.tabs button[aria-pressed="true"] { background: var(--ink); color: var(--paper); border-color: var(--ink); }
.block { border: 1px solid var(--line); border-radius: 8px; overflow: hidden; }
.block header { display: flex; justify-content: space-between; align-items: center; gap: 10px; padding: 6px 8px 6px 12px; background: var(--well); font-size: 0.85rem; font-weight: 600; }
.copy { font: 600 0.82rem var(--body); padding: 6px 14px; border-radius: 6px; border: 1px solid var(--accent); background: var(--accent); color: var(--card); cursor: pointer; white-space: nowrap; }
.copy.done { background: transparent; color: var(--good); border-color: var(--good); }
button:focus-visible, a:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
pre { margin: 0; padding: 12px; font: 0.9rem/1.6 var(--body); white-space: pre-wrap; overflow-wrap: anywhere; unicode-bidi: plaintext; text-align: start; max-height: 320px; overflow-y: auto; }
.notes { color: var(--muted); font-size: 0.85rem; margin: 0; }
section.calendar { display: flex; flex-direction: column; gap: 14px; scroll-margin-top: 12px; }
.calendar > header { display: flex; flex-wrap: wrap; align-items: baseline; gap: 6px 16px; border-bottom: 2px solid var(--accent); padding-bottom: 10px; }
.calendar h2 { font: 700 1.6rem/1.25 var(--body); }
.hour, .routine { margin: 0; color: var(--muted); }
.hour strong { color: var(--ink); }
.routine { font-size: 0.92rem; max-width: 75ch; }
.week { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 8px; }
.week li { background: var(--card); border: 1px solid var(--line); border-radius: 10px; padding: 10px 12px; display: flex; flex-direction: column; gap: 2px; }
.week b { font-size: 0.85rem; color: var(--accent); }
.week span { font-size: 0.92rem; }
.days { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 6px; }
.day { display: grid; grid-template-columns: 150px minmax(0, 1fr) auto; gap: 4px 14px; align-items: center; background: var(--card);
  border: 1px solid var(--line); border-radius: 10px; padding: 10px 14px; scroll-margin-top: 12px; }
.day .date { font-weight: 600; font-variant-numeric: tabular-nums; }
.day .what { display: flex; flex-direction: column; min-width: 0; }
.day .on { color: var(--muted); font-size: 0.85rem; }
.day .go { display: flex; flex-wrap: wrap; gap: 6px 10px; align-items: center; justify-content: flex-end; font-size: 0.88rem; }
.day .go a { color: var(--accent); font-weight: 600; }
.day.done { opacity: 0.6; }
.day.done strong { text-decoration: line-through; text-decoration-thickness: 1px; }
.day.next { border: 2px solid var(--accent); }
.pill.next { color: var(--accent); }
@media (max-width: 640px) { .day { grid-template-columns: minmax(0, 1fr); } .day .go { justify-content: flex-start; } }
footer { color: var(--muted); font-size: 0.85rem; border-top: 1px solid var(--line); padding-top: 16px; max-width: 75ch; }
"""

JS = """
document.addEventListener('click', async (event) => {
  const copy = event.target.closest('.copy');
  if (copy) {
    const pre = document.getElementById(copy.dataset.text);
    let done = false;
    try { await navigator.clipboard.writeText(pre.textContent); done = true; } catch (refused) {}
    if (!done) {                       // the frame refused: the text is selected, the keyboard copies it
      const range = document.createRange(); range.selectNodeContents(pre);
      const selection = window.getSelection(); selection.removeAllRanges(); selection.addRange(range);
    }
    const label = copy.textContent;
    copy.textContent = done ? 'Copié ✓' : 'Sélectionné : Ctrl/Cmd + C';
    copy.classList.toggle('done', done);
    setTimeout(() => { copy.textContent = label; copy.classList.remove('done'); }, 1800);
    return;
  }
  const tab = event.target.closest('.tabs button');
  if (tab) {
    const card = tab.closest('article');
    card.querySelectorAll('.tabs button').forEach((b) => b.setAttribute('aria-pressed', String(b === tab)));
    card.querySelectorAll('.block').forEach((b) => { b.hidden = b.dataset.platform !== tab.dataset.platform; });
  }
});
(() => {                                            // the next row to publish, from the reader's own date
  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const next = [...document.querySelectorAll('.day:not(.done)')].find((row) => row.dataset.date >= today);
  if (!next) return;
  next.classList.add('next');
  const pill = next.querySelector('.pill.next');
  pill.textContent = next.dataset.date === today ? "Aujourd'hui" : 'Prochaine';
  pill.hidden = false;
})();
document.addEventListener('play', (event) => {      // one video at a time
  document.querySelectorAll('video').forEach((v) => { if (v !== event.target) v.pause(); });
}, true);
"""


def table(text: str, heading: str) -> list[list[str]]:
    """The rows of the first Markdown table under `## heading`, each a list of cells (header and rule left out)."""
    _, found, rest = text.partition(f"\n## {heading}")
    if not found:
        return []
    lines = [line for line in rest.split("\n## ", 1)[0].splitlines() if line.startswith("|")]
    return [[cell.strip() for cell in line.strip().strip("|").split("|")] for line in lines[2:]]


def calendar(path: Path, films: list[dict]) -> dict:
    """The calendar of docs/retention/calendar.md, for the page: hour, grid, routine and dated rows with their cards."""
    text = path.read_text(encoding="utf-8")
    plain = lambda cell: re.sub(r"~~|\*\*|`", "", cell).strip()     # noqa: E731
    first = re.search(r"\b(20\d\d)-\d\d-\d\d\b", text)
    if not first:
        sys.exit(f"error: {path}: no ISO date to take the calendar's year from")
    year, before = int(first.group(1)), 0
    hour = re.search(r"\*\*L'heure : (.+?)\*\*", text)
    routine = re.search(r"Le plus simple : (.+?\.)(?=\s)", text, re.S)
    by_texts = {f["out"]: f for f in films}
    rows, texts_file = [], None
    for cells in table(text, "Le calendrier"):
        date, what, where, files, said = (cells + [""] * 5)[:5]
        day = re.search(r"(\d{1,2}) (" + "|".join(MONTHS) + r")\.?", date)
        if not day:
            sys.exit(f"error: {path}: no date in « {date} »")
        month = MONTHS[day.group(2)]
        year += month < before                  # December, then January: the next year
        before = month
        # « Fichiers » names the release (`<doc>-candidate`), which says the text when « Texte » names only its section
        # (« Short 2 »): never the row before, series alternate (2026-12-03: the 25 December row of « لاحظت الفرق؟ » linked
        # to the short 2 of the series above it; quran-reels reads the calendar the same way). A row with no release (the
        # first film, sent in the conversation) still follows the row before.
        released = next((f"publication-{doc}.md" for doc in re.findall(r"`([a-z0-9-]+)-candidate`", files) if not doc.endswith("-9x16")), None)
        links = []
        for piece in said.split(";"):
            named = re.search(r"`(publication-[^`]+\.md)`", piece)
            if named and named.group(1).endswith("-9x16.md"):
                film = by_texts.get(named.group(1).replace("-9x16.md", ".md"))
                if film and film["tall"]:
                    links.append(("Film vertical", film["tall"]["slug"]))
                continue
            texts_file = named.group(1) if named else released or texts_file
            part = re.search(r"« (Le film|Short (\d+)) »", piece)
            film = by_texts.get(texts_file)
            if not part or not film:
                continue
            ending = "-film" if part.group(1) == "Le film" else f"-short-{part.group(2)}"
            # A series drawn twice: the row links to the drawing that is published (`published_cast`).
            endings = [ending] + ([f"{ending}-{film['published']}"] if film.get("published") else [])
            card = next((c for c in film["cards"] if c["slug"].endswith(tuple(endings))), None)
            if card:
                links.append(("Film 16:9" if card["wide"] else "Voir et copier", card["slug"]))
        rows.append({"date": plain(date), "iso": f"{year}-{month:02d}-{int(day.group(1)):02d}", "what": plain(what),
                     "where": plain(where).replace("les quatre", "les quatre plateformes"), "links": links,
                     "done": date.startswith("~~"), "todo": "à faire" in files})
    return {"hour": hour.group(1) if hour else None, "routine": " ".join(routine.group(1).split()) if routine else None,
            "grid": [(plain(a), plain(b)) for a, b, *_ in table(text, "La grille de la semaine")], "rows": rows}


def published_off(cal: dict, films: list[dict], media: Path, also: list[dict] = ()) -> list[dict]:
    """A video published (its date struck in the calendar) leaves the page, its card and its media (owner, 2026-11-18:
    « supprimer ceux qui sont publiés »); a film or a series with nothing left goes. Its struck row stays, unlinked.
    `also`: the Page's other calendars (the morning's), read the same way and not shown: their struck rows count too."""
    gone = {slug for c in (cal, *also) for row in c["rows"] if row["done"] for _, slug in row["links"]}
    for row in cal["rows"]:
        row["links"] = [] if row["done"] else row["links"]
    for f in films:
        f["cards"] = [c for c in f["cards"] if c["slug"] not in gone]
        f["tall"] = None if f["tall"] and f["tall"]["slug"] in gone else f["tall"]
    for slug in sorted(gone):
        for kind in ("mp4", "jpg"):
            (media / f"{slug}.{kind}").unlink(missing_ok=True)
        print(f"  {slug}: published, left off the page", flush=True)
    return [f for f in films if f["cards"] or f["tall"]]


def contents(f: dict) -> str:
    """What a film's section holds, as its link says it: its published videos have left the page (main)."""
    if f["series"]:
        return f"une série, {len(f['cards'])} shorts"
    n = sum(not c["wide"] for c in f["cards"])
    shorts = f"{n} short{'s' if n > 1 else ''}" if n else ""
    if any(c["wide"] for c in f["cards"]):
        said = "un film" + (f" et {shorts}" if shorts else "") + (", le film en 9:16" if f["tall"] else "")
    else:
        said = ", ".join(x for x in (shorts, "le film en 9:16" if f["tall"] else "") if x) + " (le film 16:9 est publié)"
    return said


ARABIC = re.compile(r"[\u0600-\u06ff\ufb50-\ufdff\ufe70-\ufeff]+(?:\s+[\u0600-\u06ff\ufb50-\ufdff\ufe70-\ufeff]+)*")


def schedule(cal: dict) -> str:
    # The Arabic inside a French line is isolated, or the words around it are reordered (« ١ » before the guillemet).
    e = lambda text: ARABIC.sub(lambda m: f'<bdi dir="rtl" lang="ar">{m.group(0)}</bdi>', html.escape(text))  # noqa: E731
    grid = "".join(f'<li><b>{e(day)}</b><span>{e(what)}</span></li>' for day, what in cal["grid"])
    items = ""
    for r in cal["rows"]:
        links = " ".join(f'<a href="#{e(slug)}">{e(label)}</a>' for label, slug in r["links"])
        state = ('<span class="pill good">Publié</span>' if r["done"] else '<span class="pill wait">À faire</span>' if r["todo"]
                 else "")
        items += (f'<li class="day{" done" if r["done"] else ""}" data-date="{r["iso"]}"><span class="date">{e(r["date"])}</span>'
                  f'<span class="what"><strong>{e(r["what"])}</strong><span class="on">{e(r["where"])}</span></span>'
                  f'<span class="go">{links}{state}<span class="pill next" hidden></span></span></li>')
    hour = f'<p class="hour">Chaque publication à <strong>{e(cal["hour"])}</strong>.</p>' if cal["hour"] else ""
    routine = f'<p class="routine">Mesures : {e(cal["routine"])}</p>' if cal["routine"] else ""
    return f'''<section class="calendar" id="calendrier">
  <header><h2>Le calendrier</h2>{hour}</header>
  <ul class="week" aria-label="La grille de la semaine">{grid}</ul>
  {routine}
  <ol class="days">{items}</ol>
</section>'''


def pills(film: dict) -> str:
    one = ('<span class="pill good">Vidéos validées</span>' if film["videos_ok"] else '<span class="pill wait">Vidéos à valider</span>')
    two = ('<span class="pill good">Textes validés</span>' if film["texts_ok"] else '<span class="pill wait">Textes à valider</span>')
    return f'<div class="pills">{one}{two}</div>'


def card(c: dict) -> str:
    e = html.escape
    platforms = [key for key, _ in PLATFORMS if any(b["platform"] == key for b in c["blocks"])]
    tabs = ""
    if len(platforms) > 1:
        tabs = '<div class="tabs" role="group" aria-label="Plateforme">' + "".join(
            f'<button type="button" data-platform="{key}" aria-pressed="{str(key == platforms[0]).lower()}">{name}</button>'
            for key, name in PLATFORMS if key in platforms) + "</div>"
    blocks = ""
    for k, b in enumerate(c["blocks"]):
        ident = f"{c['slug']}-text-{k}"
        hidden = " hidden" if len(platforms) > 1 and b["platform"] != platforms[0] else ""
        blocks += (f'<div class="block" data-platform="{b["platform"]}"{hidden}><header><span>{e(b["label"])}</span>'
                   f'<button type="button" class="copy" data-text="{ident}">Copier</button></header>'
                   f'<pre id="{ident}" dir="auto">{e(b["text"])}</pre></div>')
    notes = "".join(f'<p class="notes">{e(re.sub("`", "", n))}</p>' for n in c["notes"])
    twin = f' · version TikTok : <code>{e(c["twin"])}</code>' if c["twin"] else ""
    kind = "Film 16:9" if c["wide"] else ("Film 9:16, pour Facebook" + (" et TikTok" if c["twin"] else "")) if c.get("tall") else "Short 9:16" + (f" · {c['cast']}" if c.get("cast") else "")
    picture = "Vignette" if c["wide"] else "Couverture"
    if c.get("tall"):
        where = (f'release brouillon : <a href="{e(c["release"])}">sur GitHub</a>' if c["release"]
                 else "envoyé dans la conversation, dans aucune release")
        state = (f'<span class="pill good">Montage et texte validés le {e(c["on"])}</span>' if c["ok"]
                 else '<span class="pill wait">À valider</span>')
        if c["twin"]:
            state += (f'<span class="pill good">Version TikTok validée le {e(c["twin_on"])}</span>' if c["twin_on"]
                      else '<span class="pill wait">Version TikTok à valider</span>')
        shown = f'<div class="pills">{state}</div><p class="meta">Le même film, monté comme ses shorts : même voix, même minutage. Fichier : {where}.</p>'
    else:
        shown = f'<figure><img src="media/{c["slug"]}.jpg" alt="{picture} : {e(c["en"])}" loading="lazy"><figcaption>{picture} : <code>{e(c["image"])}</code></figcaption></figure>'
    return f'''<article id="{c['slug']}" class="{'wide' if c['wide'] else 'tall' if c.get('tall') else 'short'}">
  <div class="look">
    <h3 dir="rtl" lang="ar">{e(c["ar"])}<span dir="ltr" lang="en">{e(c["en"])}</span></h3>
    <video controls playsinline preload="none" poster="media/{c["slug"]}.jpg"><source src="media/{c["slug"]}.mp4" type="video/mp4"></video>
    <p class="meta">{kind} · {c["length"]} · aperçu allégé · fichier à publier : <code>{e(c["file"])}</code>{twin}</p>
    {shown}
  </div>
  <div class="texts">{tabs}{blocks}{notes}</div>
</article>'''


def page(films: list[dict], made: str, cal: dict | None = None) -> str:
    e = html.escape
    summary = "".join(
        f'<a href="#{f["anchor"]}"><span class="ar" dir="rtl" lang="ar">{e(f["ar"])}</span><span class="en">{e(f["en"])} · {contents(f)}</span>{pills(f)}</a>'
        for f in films)
    sections = ""
    for f in films:
        where = (f'Fichiers à publier (pleine qualité, versions TikTok comprises) : <a href="{e(f["release"])}">la release brouillon sur GitHub</a>, visible de vous seul une fois connecté.'
                 if f["release"] else "Fichiers à publier (pleine qualité, versions TikTok comprises) : ceux envoyés dans la conversation ; ils ne sont dans aucune release.")
        wide = "".join(card(c) for c in f["cards"] if c["wide"]) + (card(f["tall"]) if f["tall"] else "")
        shorts = "".join(card(c) for c in f["cards"] if not c["wide"])
        sections += f'''<section class="film" id="{f["anchor"]}">
  <header><h2 dir="rtl" lang="ar">{e(f["ar"])}<span dir="ltr" lang="en">{e(f["en"])}</span></h2>{pills(f)}</header>
  <p class="where">{where}</p>
  {wide}
  <div class="shorts">{shorts}</div>
</section>'''
    return f'''<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Films et shorts à publier</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=IBM+Plex+Sans:wght@400;500;600;700&family=IBM+Plex+Sans+Arabic:wght@400;600&display=swap" rel="stylesheet">
<style>{CSS}</style>
</head>
<body>
<main>
  <div>
    <h1>Films et shorts à publier</h1>
    <p class="lede">{'Le calendrier d’abord : ce qui se publie chaque jour, et ce qui est publié. Ensuite, chaque film et ses shorts' if cal else 'Chaque film et ses shorts'} : l'aperçu, la vignette ou la couverture, et les textes à coller sur chaque plateforme. L'aperçu est allégé pour cette page ; ce qui se publie, ce sont les fichiers nommés sous chaque vidéo.</p>
  </div>
  {schedule(cal) if cal else ""}
  <nav class="summary" aria-label="Films">{summary}</nav>
  {sections}
  <footer>Page refaite le {e(made)} par <code>tools/trial/gallery.py</code>. Les textes viennent de <code>tools/trial/publish.py</code> ; la voix de la narration est générée par IA et chaque description le dit. Une vidéo ou un texte marqué « à valider » attend votre mot.</footer>
</main>
<script>{JS}</script>
</body>
</html>
'''


def main() -> int:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("--film", action="append", required=True, metavar="ID=DIR")
    p.add_argument("--release", action="append", default=[], metavar="ID=URL")
    p.add_argument("--tall", action="append", default=[], metavar="ID=MP4", help="the film in 9:16 (its release: --release ID-9x16=URL)")
    p.add_argument("--out", type=Path, default=ROOT / "build" / "gallery")
    p.add_argument("--date", help="the date written at the foot of the page (default: today)")
    p.add_argument("--calendar", default=str(CALENDAR), metavar="MD", help="the publication calendar (« none »: no calendar)")
    p.add_argument("--also", action="append", metavar="MD", help="another calendar of the Page, whose struck rows leave the page "
                   "too, not shown (default: calendar-matin.md; « none »: no other)")
    args = p.parse_args()
    releases = dict(item.split("=", 1) for item in args.release)
    talls = {k: Path(v) for k, v in (item.split("=", 1) for item in args.tall)}
    films = []
    for item in args.film:
        film_id, _, folder = item.partition("=")
        print(f"{film_id}:", flush=True)
        films.append(film_data(film_id, Path(folder), args.out, releases.get(film_id), talls.get(film_id), releases.get(f"{film_id}-9x16")))
    # Two files of the same series (« بس ربنا قال »: the Sunday stickmen and the morning hooks, 2026-12-02) would share
    # their section's anchor: the second takes its file's id after it.
    seen = set()
    for f in films:
        f["anchor"] = f"{f['anchor']}-{f['id']}" if f["anchor"] in seen else f["anchor"]
        seen.add(f["anchor"])
    from datetime import date
    args.out.mkdir(parents=True, exist_ok=True)
    cal = None if args.calendar == "none" else calendar(Path(args.calendar), films)
    if cal:
        others = [Path(a) for a in (args.also or [str(m) for m in ALSO]) if a != "none"]
        films = published_off(cal, films, args.out / "media", [calendar(o, films) for o in others if o.exists()])
    (args.out / "index.html").write_text(page(films[::-1], args.date or date.today().isoformat(), cal), encoding="utf-8")
    files = sorted(args.out.rglob("*"))
    total = sum(f.stat().st_size for f in files if f.is_file())
    (args.out / "files.json").write_text(json.dumps([{"as": str(f.relative_to(args.out)), "bytes": f.stat().st_size} for f in files if f.is_file() and f.name != "files.json"], indent=1), encoding="utf-8")
    print(f"{args.out}: index.html and {sum(1 for f in files if f.is_file()) - 1} media files, {total / 1e6:.0f} MB")
    if total > ARTIFACT:
        sys.exit(f"error: the page is {total / 2**20:.0f} MiB, over the {ARTIFACT // 2**20} MiB an artifact holds")
    return 0


if __name__ == "__main__":
    sys.exit(main())

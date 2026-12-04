"""The Arabic first everywhere, titles and descriptions, on every platform (the owner, 2026-11-21: « je veux l'arabe
d'abord partout titres et description », correcting a session that had put the English first on Facebook, Instagram
and TikTok). Read in every publication text: the first line of each « Facebook · Titre », « Instagram · Titre » and
« TikTok · Titre » block, and the first paragraph of each « … · Description » block. YouTube titles are the YouTube
title of publish.py (`youtube_title`), checked by its own tests; those of videos already online stay as published."""
from __future__ import annotations

import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ARABIC = re.compile(r"[\u0600-\u06ff]")
LETTER = re.compile(r"[A-Za-z\u0600-\u06ff]")


def first_word(line: str) -> str:
    """The first word of a line that has a letter: a number is no language (« 3 أمثال ضربها النبي ﷺ… » starts in
    Arabic; numbers are written 123, the owner's rule of 2026-11-17)."""
    return next((word for word in line.split(" ") if LETTER.search(word)), "")
HEADING = re.compile(r"\*\*(Facebook|Instagram|TikTok|YouTube) · (Titre|Description)[^*]*\*\*")


def english_channel() -> set[str]:
    """The texts of a series in English (the TikTok channel, the owner's decision of 2026-11-29: « on retire l'arabe »,
    docs/tiktok.md): their audience reads no Arabic, the rule of the Page does not apply to them."""
    import yaml

    names = set()
    for path in (ROOT / "content" / "trial").glob("*.yaml"):
        spec = yaml.safe_load(path.read_text(encoding="utf-8")) or {}
        out = (spec.get("publish") or {}).get("out") if isinstance(spec, dict) else None
        shorts = [yaml.safe_load((ROOT / "content" / "trial" / f"{s}.yaml").read_text(encoding="utf-8")) for s in spec.get("shorts") or []] if out else []
        if shorts and all(sh.get("lang", "ar") != "ar" for sh in shorts):
            names.add(Path(out).name)
    return names


def blocks(kind: str) -> list[tuple[str, str, list[str]]]:
    found = []
    english = english_channel()
    for path in sorted((ROOT / "docs" / "retention").glob("publication-*.md")):
        if path.name in english:
            continue
        lines = path.read_text(encoding="utf-8").splitlines()
        for i, line in enumerate(lines):
            match = HEADING.fullmatch(line.strip())
            if not match or match.group(2) != kind:
                continue
            j = next(k for k in range(i + 1, len(lines)) if lines[k].startswith("```"))
            end = next(k for k in range(j + 1, len(lines)) if lines[k].startswith("```"))
            found.append((path.name, match.group(1), lines[j + 1:end]))
    return found


def test_there_are_titles_and_descriptions_to_read():
    assert len(blocks("Titre")) > 100 and len(blocks("Description")) > 100


def test_facebook_instagram_tiktok_titles_start_in_arabic():
    wrong = [(name, platform, body[0]) for name, platform, body in blocks("Titre")
             if platform != "YouTube" and not ARABIC.search(first_word(body[0]))]
    assert not wrong, f"titles starting in English on Facebook, Instagram or TikTok: {wrong[:5]}"


def test_every_description_starts_in_arabic():
    wrong = [(name, platform, body[0][:60]) for name, platform, body in blocks("Description")
             if body and not ARABIC.search(first_word(body[0]))]
    assert not wrong, f"descriptions starting in English: {wrong[:5]}"


def test_the_english_channel_is_the_only_exception():
    """Only the TikTok channel in English is outside the rule: its series file, every short of it in English."""
    assert english_channel() == {"publication-tiktok.md"}

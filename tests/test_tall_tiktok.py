"""The vertical film's TikTok twin: signed with the page's name on TikTok (owner, 2026-11-16: the du'a film went to
TikTok signed with @quran_words_daily, someone else's account there)."""
from __future__ import annotations

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "tools" / "trial"))

import videos  # noqa: E402


def test_tall_lists_the_film_and_its_tiktok_twin():
    rows, stills = videos.listing("kahf", "D", "tall")
    assert [r["name"] for r in rows] == ["kahf-film-9x16", "kahf-film-9x16-tiktok"] and stills == []
    assert json.loads(rows[1]["props"])["platform"] == "tiktok" and "platform" not in json.loads(rows[0]["props"])


def test_tall_tiktok_lists_the_twin_alone():
    rows, _ = videos.listing("qarnayn", "D", "tall-tiktok")
    assert [r["name"] for r in rows] == ["qarnayn-film-9x16-tiktok"]
    assert all(r["composition"] == "TrialFilm916" for r in rows)


def test_a_film_of_a_page_that_left_tiktok_has_no_twin():
    """2026-12-03: the Page left TikTok on 2026-11-29 (a channel apart); the film of Yusuf lists no tiktok in its
    `platforms`, so its vertical version is rendered once, and asking for the twin alone is an error. (Until
    2026-12-21 this was the film of the sketches, « تخيّل لو… », whose shorts the owner then tried on TikTok.)"""
    rows, stills = videos.listing("yusuf", "D", "tall")
    assert [r["name"] for r in rows] == ["yusuf-film-9x16"] and stills == []
    try:
        videos.listing("yusuf", "D", "tall-tiktok")
    except SystemExit as stop:
        assert "no TikTok twin" in str(stop)
    else:
        raise AssertionError("the twin of a film that is not on TikTok was listed")
    assert not [r for r in videos.listing("yusuf", "D", "all")[0] if r["kind"] == "tiktok"]

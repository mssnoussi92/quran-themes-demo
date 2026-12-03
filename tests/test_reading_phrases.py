"""A hadith reading played phrase by phrase (`recording.phrases` of the registry, tools/trial/sources.py): the video's
data carries each phrase's own words, cut out of the texts shown, never typed."""

from __future__ import annotations

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "tools" / "trial"))

import sources  # noqa: E402

PLAYED = "hadith.bukhari.2493"


def test_the_phrases_are_the_shown_words_in_order_and_start_when_the_reader_does():
    d = sources.described(PLAYED)
    said = sources.phrases_of(d, d["recording"], PLAYED)
    assert " ".join(p["text"] for p in said) == d["display_ar"]
    assert said[0]["start"] == 0 and [p["start"] for p in said] == sorted(p["start"] for p in said)
    assert said[-1]["start"] < d["recording"]["end"] - d["recording"]["start"]


def test_the_english_of_the_phrases_is_the_published_translation_without_its_lead():
    d = sources.described(PLAYED)
    said = sources.phrases_of(d, d["recording"], PLAYED)
    joined = " ".join(p["en"] for p in said)
    published = d["display_en"].replace('"', "").replace("'Let", "Let")
    assert joined in published and joined.startswith("The example of the person")
    assert "Narrated" not in joined


def test_a_reading_without_phrases_is_played_whole():
    d = sources.described("hadith.bukhari.3390")
    assert sources.phrases_of(d, d["recording"], "hadith.bukhari.3390") is None


def test_a_piece_keeps_a_speech_it_holds_whole_and_drops_a_mark_left_alone():
    assert sources.unquoted("He then says, 'I will go back to my place.'") == "He then says, 'I will go back to my place.'"
    assert sources.unquoted("so they said, 'Let us make a hole in Allah's ship") == "so they said, Let us make a hole in Allah's ship"
    assert sources.unquoted('"The example of a believer') == "The example of a believer"

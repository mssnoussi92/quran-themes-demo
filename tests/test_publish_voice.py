"""The line of the AI voice in the short captions (tools/trial/publish.py): declared when the synthetic voice says
something, never on a short no voice says (adhkar to read, 2026-11-18: the line was written under three videos
with no voice at all)."""
import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "tools" / "trial"))
publish = pytest.importorskip("publish")

CONF = {"lines": {"ai_voice": "🎙️ صوت مولَّد بالذكاء الاصطناعي · AI-generated voice"}}
HOOK = {"ar": "احفظها.", "en": "Save it."}


def test_a_short_said_by_the_voice_declares_it():
    spec = {"segments": [{"narration": "open", "lines": ["…"]}, {"card": "hadith.muslim.591"}]}
    assert publish.voiced(spec)
    assert publish.hooked(CONF, HOOK, publish.voiced(spec)).endswith(CONF["lines"]["ai_voice"])


def test_a_short_with_only_silent_lines_declares_no_voice():
    spec = {"segments": [{"narration": "open", "silent": True, "lines": ["…"]}, {"card": "hadith.muslim.591"},
                         {"narration": "close", "silent": True, "lines": ["…"]}]}
    assert not publish.voiced(spec)
    assert "AI-generated" not in publish.hooked(CONF, HOOK, publish.voiced(spec))


def test_a_film_is_voiced_by_its_chapters():
    assert publish.voiced({"chapters": [{"segments": [{"narration": "hook", "lines": ["…"]}]}]})


def test_a_part_read_by_its_own_reader_is_credited_to_that_reader():
    """The dhikr of Muslim 2709a is read by Muhammad Jibril, the rest of the hadith by the collection's reader
    (2026-11-19: the credits named the reader of the whole)."""
    ids = publish.quotes_of([{"reading": "hadith.muslim.2709a", "part": "dhikr"}, {"reading": "hadith.muslim.595a"}])
    assert ids == [("reading", "hadith.muslim.2709a#dhikr"), ("reading", "hadith.muslim.595a")]
    sources = {"hadith.muslim.2709a#dhikr": {"reference_en": "Sahih Muslim 2709a", "url": "u", "recording": {"reader": "Muhammad Jibril"}},
               "hadith.muslim.595a": {"reference_en": "Sahih Muslim 595a", "url": "v", "recording": {"reader": "Ryadussalihin.org"}}}
    lines, hadith, verse = publish.quoted(ids, sources)
    assert lines[0] == "• Sahih Muslim 2709a · Reading: Muhammad Jibril · u" and hadith and not verse


def test_two_parts_with_one_reader_are_one_line():
    ids = publish.quotes_of([{"reading": "hadith.muslim.595a", "part": "teach"}, {"reading": "hadith.muslim.595a", "part": "grace"}])
    one = {"reference_en": "Sahih Muslim 595a", "url": "v", "recording": {"reader": "Ryadussalihin.org"}}
    lines, _, _ = publish.quoted(ids, {"hadith.muslim.595a#teach": one, "hadith.muslim.595a#grace": one})
    assert lines == ["• Sahih Muslim 595a · Reading: Ryadussalihin.org · v"]


def test_a_hadith_on_its_card_then_told_is_credited_once():
    """The hook pilot (2026-12-02): Bukhari 6133 on its card, then its meaning told by the narration: one line, not two."""
    ids = publish.quotes_of([{"card": "hadith.bukhari.6133"}, {"narration": "meaning", "sources": ["hadith.bukhari.6133"], "lines": []}])
    assert ids == [("card", "hadith.bukhari.6133"), ("report", "hadith.bukhari.6133")]
    lines, hadith, verse = publish.quoted(ids, {"hadith.bukhari.6133": {"reference_en": "Sahih al-Bukhari 6133", "url": "u"}})
    assert lines == ["• Sahih al-Bukhari 6133 · u"] and hadith and not verse


def test_a_series_leaves_out_the_episodes_that_have_no_voice_yet():
    """« فيه ناس كده », 2026-12-05: the pilot was rendered while the four other episodes had no voice; the texts tool
    stopped on the first of them and the draft release had no text at all."""
    shorts = [{"id": name, "publish": {"part": n}} for n, name in enumerate(["hasud", "hishari", "gayy"], 1)]
    assert [s["id"] for s in publish.not_voiced_yet(shorts, {"hasud"}, {})] == ["hishari", "gayy"]
    # a duration written before (a release made again from an earlier run) counts as a video
    assert [s["id"] for s in publish.not_voiced_yet(shorts, {"hasud"}, {"short-2": {"seconds": 78}})] == ["gayy"]
    assert publish.not_voiced_yet(shorts, {"hasud", "hishari", "gayy"}, {}) == []


def test_a_series_with_no_video_at_all_leaves_nothing_out():
    """Nothing prepared: the tool must still stop and name the missing timeline, not write an empty page."""
    shorts = [{"id": "hasud", "publish": {"part": 1}}, {"id": "hishari", "publish": {"part": 2}}]
    assert publish.not_voiced_yet(shorts, set(), {}) == []


def test_a_series_is_validated_one_video_at_a_time():
    """« فيه ناس كده », 2026-12-05: the owner validated the pilot and episode 4 while three episodes waited. The head of
    the texts must speak of those two only: « pas encore validé » in the head holds back the whole file in quran-reels."""
    said = {"validated": {"by": "owner", "on": "2026-12-05", "what": ["voice", "montage", "publish"]}}
    series = {"validated": {"by": "owner", "on": "2026-12-05", "what": ["title", "publish"]}}
    shorts = [{"id": "hasud", **said}, {"id": "hishari"}, {"id": "bakhil", **said}]
    done, waiting = publish.one_by_one(series, shorts)
    assert [s["id"] for s in done] == ["hasud", "bakhil"] and [s["id"] for s in waiting] == ["hishari"]
    # the series' own texts not validated, or no short validated: everything is proposed, nothing is split
    assert publish.one_by_one({}, shorts) == ([], [])
    assert publish.one_by_one(series, [{"id": "hishari"}, {"id": "gayy", "validated": {"what": ["voice"]}}]) == ([], [])

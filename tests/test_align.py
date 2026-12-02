"""tools/audio/align.py places each phrase of a text in one long take. Two cases met on the takes of Dhul-Qarnayn
(2026-11-11), with the words and silences Whisper and ffmpeg gave, rounded: no Whisper is run here."""

from __future__ import annotations

import sys
from pathlib import Path

REPO = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(REPO / "tools" / "audio"))

import align  # noqa: E402


def starts(phrases, words, quiet, new: bool) -> list[float]:
    return [p.start for p in align.align(phrases, words, quiet, [quiet] if new else None, before_its_word=new)]


def test_a_one_word_phrase_does_not_take_the_long_pause_after_it():
    """« شكرًا. »: Whisper hears the word start late, the long pause after it starts within 0.3 s of that, and
    it was the longest around: the word was written on screen a second after the voice had said it."""
    phrases = ["واللي بيتعب تقوله:", "شكرًا.", "القوة أمانة…"]
    words = [("واللي", 58.45, 58.80), ("بيتعب", 58.80, 59.20), ("تقوله", 59.20, 59.60), ("شكرا", 59.90, 60.40),
             ("القوة", 61.15, 61.50), ("أمانة", 61.50, 62.00)]
    quiet = [(57.50, 58.45), (59.60, 59.79), (60.13, 61.11)]
    assert starts(phrases, words, quiet, new=True)[1:] == [59.79, 61.11]
    assert starts(phrases, words, quiet, new=False)[1:] == [61.11, 61.11]      # the first film keeps the rule it was validated with


def test_a_pause_is_the_pause_before_one_phrase_only():
    """« نقول: ده تعبي… » said in one breath: the second phrase starts at its own word, not with the first."""
    phrases = ["أول ما ننجح…", "نقول:", "ده تعبي…"]
    words = [("أول", 38.30, 38.48), ("ما", 38.48, 38.58), ("ننجح", 38.58, 38.98), ("نقول", 38.98, 39.46),
             ("ده", 39.46, 39.60), ("تعبي", 39.60, 39.98)]
    quiet = [(37.68, 38.22), (39.04, 39.27), (40.05, 40.42)]
    assert starts(phrases, words, quiet, new=True)[1:] == [39.27, 39.41]
    assert starts(phrases, words, quiet, new=False)[1:] == [39.27, 39.27]


def test_a_validated_film_keeps_the_rule_it_was_validated_with():
    """The first film names an old episode (rule 2), the du'a says `rule: 3`, everything after is rule 4; and only
    rule 4 lifts the narration to the recitation's loudness: nothing is measured, nothing added, before it."""
    sys.path.insert(0, str(REPO / "tools" / "trial"))
    import prepare
    import yaml
    load = lambda name: yaml.safe_load((REPO / "content" / "trial" / f"{name}.yaml").read_text(encoding="utf-8"))
    assert [prepare.rule_of(load(n)) for n in ("film", "boat", "boy", "wall")] == [2, 2, 2, 2]
    assert [prepare.rule_of(load(n)) for n in ("dua", "asked", "written", "waited")] == [3, 3, 3, 3]
    assert [prepare.rule_of(load(n)) for n in ("qarnayn", "west", "tribute", "barrier")] == [4, 4, 4, 4]
    missing = REPO / "no-such-take.wav"
    assert prepare.trim(missing, 2) == 0.0 and prepare.trim(missing, 3) == 0.0 and prepare.trim(None, 4) == 0.0


def test_a_word_belongs_to_the_phrase_that_has_most_of_its_letters():
    """`stone` (2026-11-13), the words and silences Whisper and ffmpeg gave: « قدها » heard « قده », its « ا » matched
    the first letter of « التالتة », which then counted as said by the phrase before; « التالتة: » took the start of
    « القشرة… », and the cut before its segment would have clipped it."""
    phrases = ["والعمل الصالح…", "مش هيضيع منه ولا قدها.", "التالتة:", "القشرة البيضا الرفيعة اللي حوالين النواة."]
    words = [("والعمل", 20.62, 21.62), ("الصالح", 21.62, 22.10), ("مش", 22.10, 22.76), ("هيضيع", 22.76, 23.10),
             ("منه", 23.10, 23.36), ("ولا", 23.36, 23.56), ("قده", 23.56, 23.94), ("التالتة", 24.92, 25.88),
             ("القشرة", 25.88, 26.62), ("البيضة", 26.62, 26.94), ("الرفيعة", 26.94, 27.48), ("اللي", 27.48, 28.00),
             ("حوالين", 28.00, 28.44), ("النواة", 28.44, 28.90)]
    quiet = [(20.46, 20.99), (21.01, 21.21), (22.14, 22.51), (23.95, 25.03), (25.49, 25.92), (26.03, 26.19), (27.53, 27.85)]
    assert starts(phrases, words, quiet, new=True)[2:] == [25.03, 25.92]
    old = starts(phrases, words, quiet, new=False)[2:]
    assert old[0] == old[1]                                     # the validated films keep the rule they were made with


def test_words_said_outside_the_text_are_found():
    """2026-11-30, the take of `saay`: after « بس ربنا قال: » the voice said 53:39 itself (words and times as Whisper
    heard them). Every phrase was found, so nothing showed it; the voice never says the Quran."""
    phrases = ["ومحدش سأله.", "بس ربنا قال:", "يعني مفيش تعب بيضيع…"]
    words = [("وما", 9.7, 10.3), ("حدش", 10.3, 10.6), ("سأله", 10.7, 11.0), ("بس", 12.0, 12.3), ("ربنا", 12.3, 12.68),
             ("عال", 12.68, 13.0), ("وأن", 14.1, 14.32), ("ليس", 14.32, 14.72), ("للإنسان", 14.72, 15.4),
             ("إلا", 15.4, 15.7), ("ما", 15.7, 15.92), ("سعى", 15.92, 16.32), ("يعني", 17.5, 17.8), ("مفيش", 17.8, 18.1),
             ("تعب", 18.1, 18.4), ("يضيع", 18.4, 18.8)]
    runs = align.unwritten(phrases, words)
    assert len(runs) == 1
    start, end, said = runs[0]
    assert start <= 14.32 and end >= 15.92 and "للإنسان" in said
    # Whisper's own spellings of words that are in the text are not an extra run
    assert align.unwritten(phrases, [w for w in words if not 14.0 < w[1] < 16.5]) == []


def test_the_blessing_sign_said_whole_is_not_outside_the_text():
    """« ﷺ » in the text is said « صلى الله عليه وسلم » by the voice (2026-12-02, five takes of the hook pilot)."""
    phrases = ["النبي ﷺ علّمنا إن المؤمن بيتعلّم من أول مرة…"]
    words = [("النبي", 4.9, 5.2), ("صلى", 5.28, 5.5), ("الله", 5.5, 5.8), ("عليه", 5.8, 6.1), ("وسلم", 6.1, 6.62),
             ("علمنا", 6.7, 7.1), ("ان", 7.1, 7.2), ("المؤمن", 7.2, 7.7), ("بيتعلم", 7.7, 8.2), ("من", 8.2, 8.3),
             ("اول", 8.3, 8.6), ("مرة", 8.6, 9.0)]
    assert align.unwritten(phrases, words) == []


def test_the_blessing_sign_said_either_way_in_english():
    """An English take says « ﷺ » as « peace be upon him » or « Sallallahu Alaihi Wasallam » (2026-12-02, TikTok channel)."""
    phrases = ["The Prophet ﷺ told us that a believer is not stung twice from the same hole."]
    for said in (["peace", "be", "upon", "him"], ["Sallallahu", "Alaihi", "Wasallam"]):
        words = [("The", 0.0, 0.1), ("Prophet", 0.1, 0.5)] + [(w, 0.5 + i * 0.3, 0.8 + i * 0.3) for i, w in enumerate(said)] + [
            ("told", 2.0, 2.2), ("us", 2.2, 2.3), ("that", 2.3, 2.4), ("a", 2.4, 2.5), ("believer", 2.5, 2.9), ("is", 2.9, 3.0),
            ("not", 3.0, 3.1), ("stung", 3.1, 3.4), ("twice", 3.4, 3.7), ("from", 3.7, 3.8), ("the", 3.8, 3.9), ("same", 3.9, 4.1),
            ("hole", 4.1, 4.4)]
        assert align.unwritten(phrases, words, lang="en") == []

"""A pause set by hand in a take (`pauses` of a short, `prepare.by_hand`): the phrase Whisper misplaced starts at the
end of the pause read at the envelope; a stretch that is not quiet in the take (a new take of the same text) is
refused, and so is a pause that would put a phrase before the one before it; rules.py checks the field's shape."""
import shutil
import subprocess
import sys
from pathlib import Path

import pytest
import yaml

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "tools" / "trial"))
prepare = pytest.importorskip("prepare")
REPO = Path(__file__).resolve().parents[1]

# The old man's line of « الحشري »: Whisper put the second phrase at 0.39 s, the voice says it after 1.69 s.
STARTS, GAPS, END = [0.0, 0.39], [None, None], 3.0
QUIET = [(1.13, 1.69), (2.67, 3.0)]
PHRASES = ["وإنت…", "مرتبك كام؟"]


def test_the_phrase_starts_at_the_end_of_the_pause_set():
    starts, gaps = prepare.by_hand(STARTS, GAPS, END, {2: [1.17, 1.69]}, QUIET, PHRASES, "text")
    assert starts == [0.0, 1.69] and gaps == [None, (1.17, 1.69)]
    assert STARTS == [0.0, 0.39] and GAPS == [None, None]            # what the take's alignment keeps is not touched


def test_a_stretch_that_is_not_quiet_in_this_take_is_refused():
    with pytest.raises(SystemExit, match="not a pause of this take"):
        prepare.by_hand(STARTS, GAPS, END, {2: [0.5, 0.9]}, QUIET, PHRASES, "text")


def test_never_the_first_phrase_nor_one_the_take_does_not_say():
    for n in (1, 3):
        with pytest.raises(SystemExit, match="phrase 2 or later"):
            prepare.by_hand(STARTS, GAPS, END, {n: [1.17, 1.69]}, QUIET, PHRASES, "text")


def test_a_pause_keeps_the_phrases_in_order():
    with pytest.raises(SystemExit, match="not between"):
        prepare.by_hand([0.0, 0.39, 1.2], [None, None, None], END, {2: [1.17, 1.69]}, QUIET, PHRASES + ["هه."], "text")


def test_the_rules_check_the_shape_of_the_field(tmp_path):
    spec = yaml.safe_load((REPO / "content" / "trial" / "hishari.yaml").read_text(encoding="utf-8"))
    assert spec["pauses"] == {"159-trial-hishari-hagg": {2: [1.17, 1.69]}}
    shutil.copytree(REPO / "content", tmp_path / "content", ignore=shutil.ignore_patterns("audio", "takes"))
    file = tmp_path / "content" / "trial" / "hishari.yaml"

    def rules() -> str:
        done = subprocess.run([sys.executable, str(REPO / "tools" / "trial" / "rules.py"), "--root", str(tmp_path), "--film", "nas"],
                              capture_output=True, text=True, check=False)
        return done.stdout + done.stderr

    assert "pauses" not in rules()                                   # as it is in the repository: nothing to say
    for bad, said in (({"no-such-text": {2: [1.0, 1.5]}}, "not a voice text of this file"),
                      ({"159-trial-hishari-hagg": {1: [1.0, 1.5]}}, "never the first"),
                      ({"159-trial-hishari-hagg": {2: [1.5, 1.0]}}, "never the first"),
                      ([1, 2], "`pauses` is a mapping")):
        file.write_text(yaml.safe_dump({**spec, "pauses": bad}, allow_unicode=True, sort_keys=False, width=10_000), encoding="utf-8")
        assert said in rules(), bad

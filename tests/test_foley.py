"""The recorded sound effects (content/sfx/, tools/trial/foley.py): what is committed is what the bank and its lock
describe, nothing musical, every sound heard as what it says; and a sound can be placed a little after a phrase."""
import json
import re
import sys
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "tools" / "trial"))
foley = pytest.importorskip("foley")


def test_the_bank_is_what_its_lock_describes():
    assert foley.problems() == []


def test_a_changed_file_a_musical_design_and_an_unheard_sound_are_refused(tmp_path, monkeypatch):
    """A copy of the bank with one thing broken at a time (as tests/test_trial_rules.py does for the rules)."""
    import shutil
    bank = tmp_path / "sfx"
    shutil.copytree(foley.BANK, bank)
    monkeypatch.setattr(foley, "BANK", bank)
    assert foley.problems() == []
    lock = json.loads((bank / "bank.lock.json").read_text(encoding="utf-8"))

    data = bytearray((bank / "glass.wav").read_bytes())
    data[-1] ^= 1
    (bank / "glass.wav").write_bytes(bytes(data))
    assert any(line.startswith("glass: the file is not the one the lock describes") for line in foley.problems())
    (bank / "glass.wav").write_bytes((ROOT / "content" / "sfx" / "glass.wav").read_bytes())

    broken = json.loads(json.dumps(lock))
    broken["sounds"]["rooster"]["tags"].append("instrument")
    (bank / "bank.lock.json").write_text(json.dumps(broken), encoding="utf-8")
    assert any(line.startswith("rooster: musical") for line in foley.problems())

    broken = json.loads(json.dumps(lock))
    broken["sounds"]["snore"]["heard"]["verdict"] = "weak"
    (bank / "bank.lock.json").write_text(json.dumps(broken), encoding="utf-8")
    assert any(line.startswith("snore: not heard as") for line in foley.problems())

    (bank / "bank.lock.json").write_text(json.dumps(lock), encoding="utf-8")
    (bank / "stray.wav").write_bytes((bank / "glass.wav").read_bytes())
    assert foley.problems() == ["stray.wav: a file the bank does not name"]


def test_no_recorded_sound_takes_the_name_of_a_made_one():
    """tools/trial/sfx.py plays the made sound of a name first: a file of the same name would never be heard."""
    made = set(re.search(r"^SOUNDS = \{(.*?)\}$", (ROOT / "tools" / "trial" / "sfx.py").read_text(encoding="utf-8"), re.S | re.M).group(1).replace("\n", " ").split('"')[1::2])
    assert {"impact", "whoosh", "crack"} <= made
    assert not made & set(foley.bank()["sounds"]) and "scan" not in foley.bank()["sounds"]


def test_a_sound_is_placed_on_a_phrase_or_a_little_after_it():
    prepare = pytest.importorskip("prepare")
    made = {"start": 10.0, "lines": [{"phrases": [{"start": 0.15}, {"start": 1.3}]}, {"phrases": [{"start": 4.2}]}]}
    assert prepare.sound_at(made, 0.5) == 10.5 and prepare.sound_at(made, -0.45) == 9.55
    assert prepare.sound_at(made, "phrase 2") == 14.2
    assert prepare.sound_at(made, "phrase 2 +0.3") == pytest.approx(14.5) and prepare.sound_at(made, "phrase 1 -0.2") == pytest.approx(11.1)
    for wrong in ("phrase 3", "after 1", "phrase 1 +0.2 now"):
        with pytest.raises(SystemExit):
            prepare.sound_at(made, wrong)


def test_the_sound_files_are_kept_by_git():
    """`*.wav` is ignored in this repository: without its exception the bank was committed with no sound in it, and the
    render workflow found « no sound » (2026-12-03)."""
    import shutil
    import subprocess
    if not shutil.which("git") or subprocess.run(["git", "-C", str(ROOT), "rev-parse", "--git-dir"], capture_output=True).returncode:
        pytest.skip("not a git checkout")
    for name in foley.bank()["sounds"]:
        ignored = subprocess.run(["git", "-C", str(ROOT), "check-ignore", "-q", f"content/sfx/{name}.wav"]).returncode == 0
        assert not ignored, f"content/sfx/{name}.wav is ignored by git"
        tracked = subprocess.run(["git", "-C", str(ROOT), "ls-files", "--error-unmatch", f"content/sfx/{name}.wav"], capture_output=True).returncode == 0
        assert tracked, f"content/sfx/{name}.wav is not committed"

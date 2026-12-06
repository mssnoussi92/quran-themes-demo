"""release.py reads its arguments in the order every example writes them: the release, --out, then the patterns
(2026-12-06: that form answered « unrecognized arguments », on the owner's computer as in a cloud session)."""
import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "tools" / "trial"))
release = pytest.importorskip("release")


@pytest.mark.parametrize("argv", [
    ["voice-test-latest", "--out", "build/voice-check", "D-trial-a.flac", "D-trial-b.flac"],
    ["--out", "build/voice-check", "voice-test-latest", "D-trial-a.flac", "D-trial-b.flac"],
    ["voice-test-latest", "D-trial-a.flac", "D-trial-b.flac", "--out", "build/voice-check"],
])
def test_patterns_after_or_before_out(argv):
    args = release.parse(argv)
    assert args.release == "voice-test-latest"
    assert args.patterns == ["D-trial-a.flac", "D-trial-b.flac"]
    assert args.out == Path("build/voice-check")


def test_no_pattern_lists_the_files():
    args = release.parse(["nas-candidate"])
    assert args.release == "nas-candidate" and args.patterns == [] and args.out == Path(".")

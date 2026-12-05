"""The owner's validation of sources is written by tools/sources/approve.py: two lines a source, or nothing at all."""
from __future__ import annotations

import sys
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "tools" / "sources"))
sys.path.insert(0, str(ROOT / "tools" / "trial"))

import approve  # noqa: E402
import sheet  # noqa: E402

REGISTRY = """- id: hadith.bukhari.1
  type: hadith
  text_ar: نص لا يُمَسّ
  status: proposed
  recording:
    reader: A reader
    start: 1.5
    status: proposed
- id: hadith.bukhari.2
  type: hadith
  status: validated
  validated_by: owner
- id: hadith.bukhari.3
  type: hadith
  status: excluded
"""


def registry(tmp_path: Path) -> Path:
    (tmp_path / "hadith.yaml").write_text(REGISTRY, encoding="utf-8")
    (tmp_path / "quran.yaml").write_text("- id: quran.1.1\n  type: quran\n  status: proposed\n", encoding="utf-8")
    return tmp_path


def test_a_source_is_marked_by_two_lines_and_nothing_else(tmp_path: Path) -> None:
    sources = registry(tmp_path)
    marked, already = approve.approve(sources, ["hadith.bukhari.1", "quran.1.1"], "owner")
    assert (marked, already) == (["hadith.bukhari.1", "quran.1.1"], [])
    assert (sources / "hadith.yaml").read_text(encoding="utf-8") == REGISTRY.replace(
        "  text_ar: نص لا يُمَسّ\n  status: proposed\n", "  text_ar: نص لا يُمَسّ\n  status: validated\n  validated_by: owner\n")
    assert (sources / "quran.yaml").read_text(encoding="utf-8") == (
        "- id: quran.1.1\n  type: quran\n  status: validated\n  validated_by: owner\n")


def test_a_reading_is_validated_apart_from_its_source(tmp_path: Path) -> None:
    sources = registry(tmp_path)
    assert approve.approve(sources, ["hadith.bukhari.1"], "owner", "recording") == (["hadith.bukhari.1 (recording)"], [])
    text = (sources / "hadith.yaml").read_text(encoding="utf-8")
    assert "    status: validated\n    validated_by: owner\n" in text
    assert "  text_ar: نص لا يُمَسّ\n  status: proposed\n" in text          # the source itself still waits for his word
    assert approve.approve(sources, ["hadith.bukhari.1"], "owner", "both") == (
        ["hadith.bukhari.1"], ["hadith.bukhari.1 (recording)"])


def test_what_is_validated_already_is_left_as_it_is(tmp_path: Path) -> None:
    sources = registry(tmp_path)
    assert approve.approve(sources, ["hadith.bukhari.2"], "someone else") == ([], ["hadith.bukhari.2"])
    assert (sources / "hadith.yaml").read_text(encoding="utf-8") == REGISTRY


@pytest.mark.parametrize("ids, what, said", [
    (["hadith.bukhari.1", "hadith.muslim.9"], "entry", "hadith.muslim.9: not in the registry"),
    (["hadith.bukhari.1", "hadith.bukhari.3"], "entry", "not proposed"),
    (["quran.1.1"], "recording", "no recorded reading"),
])
def test_nothing_is_written_when_one_id_cannot_be_marked(tmp_path: Path, ids: list[str], what: str, said: str) -> None:
    sources = registry(tmp_path)
    with pytest.raises(ValueError, match=said):
        approve.approve(sources, ids, "owner", what)
    assert (sources / "hadith.yaml").read_text(encoding="utf-8") == REGISTRY
    assert "validated" not in (sources / "quran.yaml").read_text(encoding="utf-8")


def test_a_still_is_labelled_by_its_frame_and_sheets_hold_what_was_asked() -> None:
    assert sheet.label("hasud-00450") == "450"
    assert sheet.label("hasud-00000") == "0"
    assert sheet.label("cover") == "cover"
    assert [list(page) for page in sheet.pages(5, 2)] == [[0, 1], [2, 3], [4]]

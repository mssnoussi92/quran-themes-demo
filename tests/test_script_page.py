"""tools/trial/script.py never writes over a script page written by hand (2026-12-03: it replaced the validated page of
« تخيّل لو… », restored from git).

  uv run --with pytest --with pyyaml pytest -q tests/test_script_page.py
"""
from __future__ import annotations

import sys
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "tools" / "trial"))

import script  # noqa: E402


def test_a_page_written_by_hand_is_not_written_over(tmp_path: Path) -> None:
    by_hand = tmp_path / "by-hand.md"
    by_hand.write_text("# « تخيّل لو… »\n\n**Script validé par lui le 2026-12-03**\n", encoding="utf-8")
    with pytest.raises(SystemExit) as stop:
        script.page(by_hand, "takhayyal")
    assert "written by hand" in str(stop.value)
    assert by_hand.read_text(encoding="utf-8").startswith("# « تخيّل لو… »")


def test_its_own_page_and_a_new_one_are_written(tmp_path: Path) -> None:
    own = tmp_path / "own.md"
    own.write_text(f"# A film\n\nDurées estimées sans voix (`{script.MARK}`, à relancer après tout changement).\n", encoding="utf-8")
    assert script.page(own, "film") == own
    new = tmp_path / "scripts" / "new.md"
    assert script.page(new, "film") == new and new.parent.is_dir()


def test_the_pages_of_the_repository_are_told_apart() -> None:
    """The validated page of the sketches is by hand; the first film's page is this tool's."""
    pages = ROOT / "docs" / "scripts"
    assert script.MARK not in (pages / "takhayyal.md").read_text(encoding="utf-8")
    assert any(script.MARK in p.read_text(encoding="utf-8") for p in pages.glob("*.md"))

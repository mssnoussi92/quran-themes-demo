"""The painted sets (content/sets/*.yaml, tools/trial/sets.py): ids that name one set, pinned files, and no person."""
import json
import pathlib
import re
import subprocess
import sys

import yaml

ROOT = pathlib.Path(__file__).resolve().parents[1]
FILES = sorted((ROOT / "content" / "sets").glob("*.yaml"))


def test_there_is_a_sets_file():
    assert FILES


def test_sets_are_pinned_and_hold_no_person():
    for path in FILES:
        cfg = yaml.safe_load(path.read_text(encoding="utf-8"))
        ids = [s["id"] for s in cfg["sets"]]
        assert len(ids) == len(set(ids)), path.name
        assert re.fullmatch(r"[0-9a-f]{64}", cfg["engine"]["sha256"])
        assert "==" in cfg["engine"]["package"]
        for m in cfg["models"].values():
            assert m["url"].startswith("https://huggingface.co/") and re.fullmatch(r"[0-9a-f]{64}", m["sha256"])
        # the figures are drawn by us: a set never asks for a person, and always says so
        assert "no people" in cfg["always"] and "no characters" in cfg["always"]
        for s in cfg["sets"]:
            assert not re.search(r"\b(man|woman|person|people|boy|girl|child|prophet|angel)\b", s["prompt"]), s["id"]


def test_matrix_lists_the_sets():
    for path in FILES:
        out = subprocess.run([sys.executable, str(ROOT / "tools" / "trial" / "sets.py"), path.stem, "--matrix"],
                             check=True, capture_output=True, text=True).stdout
        ids = [s["id"] for s in yaml.safe_load(path.read_text(encoding="utf-8"))["sets"]]
        assert json.loads(out) == ids

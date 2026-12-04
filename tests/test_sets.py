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
            if "grade" in s:        # the same place under another light: the picture of another set, graded
                assert "prompt" not in s and s["grade"]["of"] in ids and s["grade"]["as"] in cfg["grades"], s["id"]
                continue
            assert not re.search(r"\b(man|woman|person|people|boy|girl|child|prophet|angel)\b", s["prompt"]), s["id"]
            # a set that says its own `always` (a sky: no ground to keep free) still says that nobody is in it
            assert "no people" in s.get("always", cfg["always"]) and "no characters" in s.get("always", cfg["always"]), s["id"]


def test_matrix_lists_the_sets():
    for path in FILES:
        out = subprocess.run([sys.executable, str(ROOT / "tools" / "trial" / "sets.py"), path.stem, "--matrix"],
                             check=True, capture_output=True, text=True).stdout
        ids = [s["id"] for s in yaml.safe_load(path.read_text(encoding="utf-8"))["sets"] if "grade" not in s]
        assert json.loads(out) == ids


def test_a_graded_set_is_made_from_the_picture_of_the_set_it_names(tmp_path):
    """One room, three hours: the room at night is the picture of the room in the morning, never painted apart."""
    import shutil
    if not shutil.which("ffmpeg"):
        import pytest
        pytest.skip("ffmpeg")
    # No sets file has a graded set today (the room of « تخيّل لو… » is drawn): the tool is held on a file of its own.
    cfg = yaml.safe_load(FILES[0].read_text(encoding="utf-8"))
    cfg["styles"] = {"cartoon": "flat"}
    cfg["grades"] = {"night": "format=gbrp,hue=s=0.5,colorchannelmixer=rr=0.13:gg=0.19:bb=0.42", "dawn": "format=gbrp,hue=s=0.55"}
    cfg["sets"] = [{"id": "room-morning", "seed": 1, "prompt": "an empty room in the morning"},
                   {"id": "room-night", "grade": {"of": "room-morning", "as": "night"}},
                   {"id": "room-dawn", "grade": {"of": "room-morning", "as": "dawn"}}]
    cfg.pop("suffix", None)
    (tmp_path / "sets").mkdir()
    file = tmp_path / "sets" / "rooms.yaml"
    file.write_text(yaml.safe_dump(cfg, allow_unicode=True), encoding="utf-8")
    tmp_path = tmp_path / "pictures"
    tmp_path.mkdir()
    run = [sys.executable, str(ROOT / "tools" / "trial" / "sets.py"), str(file)]
    refused = subprocess.run([*run, "--matrix", "room-night"], capture_output=True, text=True)
    assert refused.returncode and "graded from another set" in refused.stderr
    out = subprocess.run([*run, "--grade", str(tmp_path)], check=True, capture_output=True, text=True).stdout
    assert "missing room-morning-cartoon.jpg: room-night-cartoon.jpg waits for it" in out and not list(tmp_path.iterdir())
    subprocess.run(["ffmpeg", "-v", "error", "-f", "lavfi", "-i", "color=c=0xffe9b8:s=576x1024", "-frames:v", "1",
                    str(tmp_path / "room-morning-cartoon.jpg")], check=True)
    out = subprocess.run([*run, "--grade", str(tmp_path)], check=True, capture_output=True, text=True).stdout
    assert "graded  room-night-cartoon.jpg (night of room-morning-cartoon.jpg)" in out and "missing" not in out
    assert sorted(f.name for f in tmp_path.iterdir()) == ["room-dawn-cartoon.jpg", "room-morning-cartoon.jpg", "room-night-cartoon.jpg"]
    sizes = subprocess.run(["ffmpeg", "-v", "error", "-i", str(tmp_path / "room-night-cartoon.jpg"), "-vf", "scale=1:1", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
                           check=True, capture_output=True).stdout
    r, g, b = sizes[:3]
    assert b > r and b > g and max(r, g, b) < 130       # dark, and blue

#!/usr/bin/env python3
"""The times a clay clip is posed on: python3 tools/clay/timeline.py <trial> (after tools/trial/prepare.py --trial <id> --voice D)

Reads video/public/trial/<id>-D.json (when every line is said, how open the character's mouth is, when each word of the
verse is recited) and writes tools/clay/<id>.json, committed: the runners that draw the frames have no voice to listen to."""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
FPS = 12


def main(trial: str) -> None:
    d = json.loads((ROOT / "video" / "public" / "trial" / f"{trial}-D.json").read_text(encoding="utf-8"))
    out = {"fps": FPS, "seconds": d["seconds"], "scenes": [], "mouth": {}, "words": []}
    for s in d["segments"]:
        said = [round(s["start"] + p["start"], 2) for l in s.get("lines", []) for p in l["phrases"]]
        if out["scenes"] and out["scenes"][-1]["id"] == s["scene"]:
            out["scenes"][-1]["said"] += said
        else:
            out["scenes"].append({"id": s["scene"], "start": s["start"], "said": said})
        for i, level in enumerate(s.get("mouth") or []):             # 30 levels a second -> the loudest of each picture
            f = str(int((s["start"] + i / 30) * FPS))
            out["mouth"][f] = max(out["mouth"].get(f, 0), level)
        if s["kind"] == "verse":
            out["words"] = [round(s["start"] + w, 2) if not isinstance(w, dict) else round(s["start"] + w["start"], 2) for w in s["words"]]
    path = ROOT / "tools" / "clay" / f"{trial}.json"
    path.write_text(json.dumps(out, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"{path.relative_to(ROOT)}: {d['seconds']} s, {len(out['scenes'])} scenes, {round(d['seconds'] * FPS)} pictures")


if __name__ == "__main__":
    main(sys.argv[1])

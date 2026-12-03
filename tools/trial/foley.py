#!/usr/bin/env python3
"""The recorded sound effects (content/sfx/): the sound of a real thing a sketch shows (a phone that vibrates on a
table, a car that will not start, a glass that breaks, a rooster), made once and kept as a file.

Each sound of content/sfx/bank.yaml is one take rendered by earshot (github.com/Leonxlnx/earshot, MIT, pinned in the
bank; the owner pointed to it on 2026-12-03): a design learned from recordings in the public domain, or a recipe built
from such designs. This tool renders it, cuts it (`take`), fades its ends and writes content/sfx/<name>.wav (16-bit,
mono, 48 kHz) at the loudness the bank asks (`lufs`: the loudest 400 ms; the voice is at -16, an ambience at -36).
tools/trial/sfx.py plays the file as it is: preparing a video needs neither earshot nor a network.

What it refuses, and what it records (content/sfx/bank.lock.json):

- nothing musical: a design that is a note, an instrument, a drum, a synthesizer or a chip sound, or that is not
  learned from a recording, stops the run (the rule of sfx.py: no note, no melody, no instrument). A thing that rings
  because it is that thing (an alarm clock) is not music; the bank says so where it applies (`rings`);
- where each sound comes from: the design, the seed, the recordings the design is learned from (title, author, page,
  licence: all CC0; no credit is asked, the lock keeps them anyway), the hash of the file;
- what a listening model heard (`--hear`, earshot's `listen` extra, about 1.1 GB of models downloaded once): how well
  the file fits what the bank says it is (`says`). A session cannot hear: a sound enters the bank once the model hears
  it as that thing (strong or plausible), or with a written reason (`unheard`). The owner's ear decides on the videos.

  uv run --with pyyaml --with "earshot @ git+https://github.com/Leonxlnx/earshot@<the bank's commit>" \\
      python3 tools/trial/foley.py [--only NAME ...] [--hear]
  uv run --with pyyaml python3 tools/trial/foley.py --check        # the files against the bank and the lock, no earshot
"""
from __future__ import annotations

import argparse
import hashlib
import json
import math
import sys
import tempfile
import wave
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parents[2]
BANK = ROOT / "content" / "sfx"
RATE = 48000
MUSICAL = {"tonal", "instrument", "drums", "drum", "synth", "chip", "8-bit", "music", "brass", "cymbal", "orchestral"}
HEARD = ("strong", "plausible")       # the verdicts of earshot's `match` that let a sound in
FIELDS = {"design", "recipe", "says", "seed", "events", "dur", "lufs", "take", "fade", "rings", "unheard", "for"}


def bank() -> dict:
    spec = yaml.safe_load((BANK / "bank.yaml").read_text(encoding="utf-8"))
    for name, sound in spec["sounds"].items():
        extra = set(sound) - FIELDS
        if extra or ("design" in sound) == ("recipe" in sound) or "says" not in sound or "lufs" not in sound:
            sys.exit(f"error: bank.yaml, « {name} »: one of design / recipe, with says and lufs"
                     + (f"; unknown: {', '.join(sorted(extra))}" if extra else ""))
    return spec


def lock() -> dict:
    path = BANK / "bank.lock.json"
    return json.loads(path.read_text(encoding="utf-8")) if path.is_file() else {"sounds": {}}


def form(path: Path) -> tuple[int, int, int]:
    with wave.open(str(path)) as w:
        return w.getnchannels(), w.getsampwidth(), w.getframerate()


def read(path: Path):
    import numpy as np
    if form(path) != (1, 2, RATE):
        sys.exit(f"error: {path.name} is not 16-bit mono at {RATE} Hz")
    with wave.open(str(path)) as w:
        return np.frombuffer(w.readframes(w.getnframes()), dtype="<i2").astype(float) / 32768.0


def write(path: Path, audio) -> None:
    import numpy as np
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(RATE)
        w.writeframes(np.round(np.clip(audio, -1, 1) * 32767).astype("<i2").tobytes())


def digest(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def shaped(audio, take: list[float] | None, fade: float | None):
    """The part of a render the bank keeps: `take` (seconds), 3 ms to come in, `fade` seconds to go out (30 ms when
    the take stops before the render does, nothing when the sound ends by itself)."""
    import numpy as np
    whole = len(audio)
    a, b = (int(take[0] * RATE), min(whole, int(take[1] * RATE))) if take else (0, whole)
    out = audio[a:b].copy()
    if a > 0:
        n = min(len(out), int(0.003 * RATE))
        out[:n] *= np.linspace(0.0, 1.0, n)
    tail = fade if fade is not None else (0.03 if b < whole else 0.0)
    if tail:
        n = min(len(out), int(tail * RATE))
        out[-n:] *= np.linspace(1.0, 0.0, n) ** 2
    return out


def designs_of(sound: dict, recipes) -> list[str]:
    """The designs a sound is made of: its own, or the layers of its recipe (a source of noise or a sine is none)."""
    if "design" in sound:
        return [sound["design"]]
    recipe = recipes.load(sound["recipe"])
    for layer in recipe["layers"]:
        if "recipe" in layer or layer.get("source") == "sine":
            sys.exit("error: a recipe of the bank is made of designs and noise only (no recipe inside it, no sine)")
    return [layer["sound"] for layer in recipe["layers"] if "sound" in layer]


def render(names: list[str], hear: bool) -> None:
    import numpy as np
    try:
        import earshot
        from earshot import recipe as recipes
        from earshot.make import make
        from earshot.sounds import registry
    except ImportError:
        sys.exit("error: rendering needs earshot (the command is at the top of this file); --check needs nothing")
    spec, locked = bank(), lock()
    rows = {row["id"]: row for row in registry.rows()}
    learned = {d["id"]: d for d in json.loads((Path(earshot.__file__).parent / "data" / "resyn" / "index.json").read_text(encoding="utf-8"))}
    for name in names or list(spec["sounds"]):
        sound = spec["sounds"].get(name)
        if sound is None:
            sys.exit(f"error: no sound « {name} » in bank.yaml")
        made_of = designs_of(sound, recipes)
        tags: list[str] = []
        for design in made_of:
            row = rows.get(design)
            if row is None:
                sys.exit(f"error: « {name} »: earshot has no design {design}")
            its = row.get("tags") or []
            musical = sorted(MUSICAL & set(its))
            why = (f"musical ({', '.join(musical)})" if musical else "played by an instrument" if row.get("voice")
                   else f"a {row['kind']}" if row["kind"] in ("note", "music") else "" if "real" in its else "not learned from a recording")
            if why:
                sys.exit(f"error: « {name} »: {design} is {why}: the bank holds the sounds of real things only")
            tags += [t for t in its if t not in tags]
        with tempfile.TemporaryDirectory() as tmp:
            raw = Path(tmp) / "take.wav"
            how = {"recipe": sound["recipe"]} if "recipe" in sound else {"sound": sound["design"], "events": sound.get("events")}
            result = make(out=str(raw), mono=True, bits=16, seed=sound.get("seed", 0), lufs=sound["lufs"], dur=sound.get("dur"), **how)
            audio = shaped(read(raw), sound.get("take"), sound.get("fade"))
        out = BANK / f"{name}.wav"
        write(out, audio)
        took = (result["takes"][0].get("member") or {})
        entry = {"says": sound["says"], **({"design": sound["design"]} if "design" in sound else {"recipe": sound["recipe"], "designs": made_of}),
                 "seed": sound.get("seed", 0), "earshot": spec["earshot"], "tags": tags,
                 "seconds": round(len(audio) / RATE, 2), "peak_dbfs": round(20 * math.log10(max(1e-9, float(np.abs(audio).max()))), 1),
                 "lufs": sound["lufs"], "sha256": digest(out),
                 # the recordings each design is learned from (earshot/data/resyn/index.json); a design built by earshot
                 # from its other designs (a motion hit) has none of its own there
                 "recordings": [{"design": design, **({"played": took["recording"]} if took and len(made_of) == 1 else {}),
                                 "from": [m["credit"] for m in learned.get(design, {}).get("members", []) if m.get("credit")]}
                                for design in made_of]}
        if hear:
            from earshot import api
            heard = api.match(str(out), sound["says"])
            first = (api.describe(str(out)).get("top_tags") or [{}])[0]
            entry["heard"] = {"as": sound["says"], "verdict": heard["verdict"], "z": round(heard["z"], 1),
                              "first": first.get("term"), "real": round(api.realness(str(out))["p_real"], 2)}
        elif locked["sounds"].get(name, {}).get("sha256") == entry["sha256"] and "heard" in locked["sounds"][name]:
            entry["heard"] = locked["sounds"][name]["heard"]        # the same file as the one that was heard
        locked["sounds"][name] = entry
        heard = entry.get("heard")
        print(f"{name}: {entry['seconds']} s, peak {entry['peak_dbfs']} dBFS, {sound['lufs']} LUFS"
              + (f"; heard as « {heard['as']} »: {heard['verdict']} (z {heard['z']:+.1f}; first: {heard['first']}; real {heard['real']})" if heard else "; not heard"))
    locked["sounds"] = {name: locked["sounds"][name] for name in spec["sounds"] if name in locked["sounds"]}
    (BANK / "bank.lock.json").write_text(json.dumps(locked, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")


def problems() -> list[str]:
    """What is wrong between the bank, its lock and its files; nothing here needs earshot (tests/test_foley.py)."""
    spec, locked = bank(), lock()["sounds"]
    found: list[str] = []
    for name, sound in spec["sounds"].items():
        path, entry = BANK / f"{name}.wav", locked.get(name)
        if not path.is_file() or entry is None:
            found.append(f"{name}: not rendered (tools/trial/foley.py --only {name})")
            continue
        if entry["sha256"] != digest(path):
            found.append(f"{name}: the file is not the one the lock describes: render it again")
        if (entry.get("design"), entry.get("recipe")) != (sound.get("design"), sound.get("recipe")) or entry["says"] != sound["says"] or entry["lufs"] != sound["lufs"]:
            found.append(f"{name}: the bank changed since its render")
        if MUSICAL & set(entry["tags"]) or "real" not in entry["tags"]:
            found.append(f"{name}: musical, or not learned from a recording")
        if entry["peak_dbfs"] > -1.0:
            found.append(f"{name}: a peak over -1 dBFS")
        heard = entry.get("heard")
        if not sound.get("unheard") and (heard is None or heard["verdict"] not in HEARD):
            found.append(f"{name}: not heard as « {sound['says']} » ({heard['verdict'] if heard else 'never heard: --hear'}); another design, or `unheard` with its reason")
        if form(path) != (1, 2, RATE):
            found.append(f"{name}: not 16-bit mono at {RATE} Hz")
    found += [f"{path.name}: a file the bank does not name" for path in sorted(BANK.glob("*.wav")) if path.stem not in spec["sounds"]]
    found += [f"{name}: in the lock, not in the bank" for name in locked if name not in spec["sounds"]]
    return found


def main() -> None:
    p = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    p.add_argument("--only", nargs="+", default=[], help="these sounds of the bank; default: all of them")
    p.add_argument("--hear", action="store_true", help="ask earshot's listening models what each file sounds like")
    p.add_argument("--check", action="store_true", help="the files against the bank and the lock")
    args = p.parse_args()
    if not args.check:
        render(args.only, args.hear)
    found = problems()
    for line in found:
        print(f"!! {line}")
    if found:
        sys.exit(1)
    print(f"the bank: {len(bank()['sounds'])} sounds, every file as its lock describes")


if __name__ == "__main__":
    main()

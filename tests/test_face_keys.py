"""The parts of a sketch face never share a React key (2026-12-28).

An eye and a brow of the same side both had `key={side}`: when a brow appeared from one picture to the next, React kept
the eye of the picture before under the new one. Only a render shows it (each still starts from an empty page), so it
went through every sheet of stills since « تخيّل لو… »."""
import re
from pathlib import Path

DRAWINGS = sorted((Path(__file__).resolve().parents[1] / "video/src/trial").glob("*.tsx"))
RUN = re.compile(r"(?:\{\w+\(-?[\w.\"]+\)\}\s*){2,}")      # {eye(-1)}{eye(1)}{brow(-1)}: siblings drawn by local functions
CALL = re.compile(r"\{(\w+)\(")


def keys_of(source: str, name: str) -> set[str]:
    start = re.search(rf"^( *)const {name} = \(", source, re.M)
    if not start:
        return set()
    end = source.index(f"\n{start.group(1)}}};", start.start()) if f"\n{start.group(1)}}};" in source[start.start():] else len(source)
    return set(re.findall(r"key=\{([^}]*(?:\$\{[^}]*\}[^}]*)?)\}", source[start.start():end]))


def clashes(source: str) -> list[str]:
    found = []
    for run in RUN.finditer(source):
        names = list(dict.fromkeys(CALL.findall(run.group(0))))
        for i, a in enumerate(names):
            for b in names[i + 1:]:
                found += [f"{a} and {b} share key {k}" for k in keys_of(source, a) & keys_of(source, b)]
    return found


def test_siblings_never_share_a_key():
    assert not {p.name: c for p in DRAWINGS if (c := clashes(p.read_text(encoding="utf-8")))}


def test_the_fault_of_2026_12_28_is_seen():
    source = (Path(__file__).resolve().parents[1] / "video/src/trial/Takhayyal.tsx").read_text(encoding="utf-8")
    assert "key={`eye${side}`}" in source and "key={`brow${side}`}" in source
    assert clashes(source.replace("key={`eye${side}`}", "key={side}").replace("key={`brow${side}`}", "key={side}"))

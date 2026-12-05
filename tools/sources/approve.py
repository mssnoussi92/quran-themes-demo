"""Record the owner's validation of sources of the registry: on his word only, never on a session's judgement.

    python3 tools/sources/approve.py --by <owner> [--what entry|recording|both] <id> [<id> ...]

`status: proposed` becomes `status: validated`, with `validated_by: <owner>` under it: for the source (`entry`, the
default), for its recorded reading (`recording`: a hadith read by a real voice, heard by the owner in the videos), or
for `both`. Only those two lines change for a source: the registry's texts come from the APIs and are never rewritten
(no YAML round trip). Nothing is written unless every id asked for can be marked: an id that is not in the registry,
an `excluded` source or a reading that does not exist stops the run. What is validated already is left as it is and
said. The ids are those the owner named, or those of the videos he validated (`rules.py --film <film>` lists the
sources a film still shows as not validated).
"""
from __future__ import annotations

import argparse
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
PARTS = {"entry": ("entry",), "recording": ("recording",), "both": ("entry", "recording")}


def block_of(lines: list[str], start: int) -> int:
    end = start + 1
    while end < len(lines) and not lines[end].startswith("- "):
        end += 1
    return end


def status_line(lines: list[str], start: int, end: int, part: str) -> int | None:
    """The line that holds the status of the source (two spaces in) or of its `recording:` (four spaces in)."""
    if part == "entry":
        return next((k for k in range(start + 1, end) if lines[k].startswith("  status: ")), None)
    inside = False
    for k in range(start + 1, end):
        if lines[k] == "  recording:":
            inside = True
        elif inside and not lines[k].startswith("    "):
            inside = False
        elif inside and lines[k].startswith("    status: "):
            return k
    return None


def approve(sources: Path, ids: list[str], by: str, what: str = "entry") -> tuple[list[str], list[str]]:
    """(marked, already validated), each as « <id> » or « <id> (recording) ». Raises ValueError, nothing written,
    when one id cannot be marked."""
    wanted = list(dict.fromkeys(ids))
    texts = {path: path.read_text(encoding="utf-8").split("\n") for path in sorted(sources.glob("*.yaml"))}
    marked, already, wrong, seen = [], [], [], set()
    for path, lines in texts.items():
        i = 0
        while i < len(lines):
            m = re.match(r"^- id: (\S+)\s*$", lines[i])
            if not m or m.group(1) not in wanted:
                i += 1
                continue
            source, end = m.group(1), block_of(lines, i)
            seen.add(source)
            for part in PARTS[what]:
                name = source if part == "entry" else f"{source} (recording)"
                indent = "  " if part == "entry" else "    "
                k = status_line(lines, i, end, part)
                if k is None:
                    wrong.append(f"{name}: no {'status' if part == 'entry' else 'recorded reading'} in {path.name}")
                elif lines[k] == f"{indent}status: validated":
                    already.append(name)
                elif lines[k] != f"{indent}status: proposed":
                    wrong.append(f"{name}: « {lines[k].strip()} », not proposed")
                else:
                    lines[k] = f"{indent}status: validated"
                    if not (k + 1 < len(lines) and lines[k + 1].startswith(f"{indent}validated_by:")):
                        lines.insert(k + 1, f"{indent}validated_by: {by}")
                        end += 1
                    marked.append(name)
            i = end
    wrong += [f"{source}: not in the registry" for source in wanted if source not in seen]
    if wrong:
        raise ValueError("; ".join(wrong))
    for path, lines in texts.items():
        text = "\n".join(lines)
        if text != path.read_text(encoding="utf-8"):
            path.write_text(text, encoding="utf-8")
    return marked, already


def main() -> None:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("--by", required=True, help="the owner, as written in the files (validated_by)")
    p.add_argument("--what", choices=sorted(PARTS), default="entry")
    p.add_argument("ids", nargs="+", metavar="id")
    args = p.parse_args()
    try:
        marked, already = approve(ROOT / "content" / "sources", args.ids, args.by, args.what)
    except ValueError as e:
        sys.exit(f"error: nothing written: {e}")
    for name in marked:
        print(f"validated: {name}")
    for name in already:
        print(f"already validated, left as it is: {name}")
    print(f"{len(marked)} marked, {len(already)} already validated; check with scripts/validate.py")


if __name__ == "__main__":
    main()

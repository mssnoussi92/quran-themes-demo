#!/usr/bin/env python3
"""Check the files of the film-and-shorts model against the rules (docs/model.md), before any voice or render.

  uv run --with pyyaml python3 tools/trial/rules.py [--film <id> | --all] [--draft] [--root <dir>]

--all: every film file of content/trial/ (a file with `chapters`) and the shorts of its `thumbnail.panels`, and
every series (a file with `shorts` and no chapters: shorts that stand alone, no film). --film takes either.
--draft: a hadith with no recorded reading is a warning, not an error (before the voice, the reading may
still be searched for). A short with no clip yet is a warning (the script goes to the owner before the pictures,
and tools/trial/prepare.py stops without one); in a short whose videos are validated it is an error.
--root: the directory holding content/ (the tests point it at a copy).

One line per finding, `error|warning|info <file>: <what>`, then a summary per film; exit code 1 when there
is an error. What no code can check (a person drawn, the unseen pictured, the first frame, the sound of the
voice) is listed at the end, to check by eye.

Errors: a quoted id absent from the registry, excluded, without text or of the wrong type; a hadith outside
content/policy.yaml; a reading with no recording; a verse with no cut in the reciter's file; what a narration
rests on (`sources:` of a narration segment: the report it tells in its own words, the tafsir or the page of fiqh its meaning
comes from; written on screen as a reference, never read) when it is not a hadith of the policy, the passage of a
tafsir of the policy about a verse recited in that short or a page of fiqh of the policy; the synthetic
voice saying a quote (four words in a row of a verse of the registry, in its Uthmani or its everyday spelling,
or of a hadith quoted in that file; a net, not a proof: a line is still read by a person);
a voice text that differs from the lines; a broken `reuse`, `lines` or `subscribe` in a film; a missing
field; an empty line; a YouTube title over 100 characters; a sign shown on screen that the font of its text
has no glyph for (video/public/fonts/).
Warnings: a word of content/dialect.yaml or of content/wording.yaml; a first phrase of one word; an
English line over 125 characters (in a file whose videos the owner has not validated yet); a short over 2:05 (the estimate of tools/trial/script.py); a short with no
ambience; a source or a reading not validated yet. Info: what the owner has not validated yet.
"""
from __future__ import annotations

import argparse
import itertools
import json
import re
import struct
import sys
import unicodedata
from functools import lru_cache
from pathlib import Path

import yaml

sys.path.insert(0, str(Path(__file__).resolve().parent))
import script  # noqa: E402  (the estimate of the length: its constants and `spoken`, not copied here)
# The hadith policy is read from content/policy.yaml the way scripts/validate.py reads it (check_grade); it is
# mirrored here, not imported: validate.py needs jsonschema, this tool runs with PyYAML alone.

REPO = Path(__file__).resolve().parents[2]
QUOTE_RUN = 4                  # words in a row that make a quotation said by the voice
SUB_CUT = re.compile(r"(?<=[،,….!?؟:])\s+")   # where a line is cut into phrases (prepare.py, PHRASE_CUT)
EN_QUOTE_RUN = 6               # in English (an English version): common short turns (« and thus do We ») are not a quotation
MAX_EN = 125                   # characters of an English line (two rows of subtitles)
MAX_SHORT = 125.0              # seconds: 2:05
MAX_FILM = 600.0               # seconds: the film lasts under 10 minutes
MAX_TITLE = 100                # YouTube
MIN_FIRST_PHRASE = 2           # words: the first frame shows only the first phrase (« بنقول: » alone was the fault seen)
OPENING_TEXT = "109-trial-reel-hook"   # the narrator's questions of the word's screen (tools/trial/prepare.py, HOOK_TEXT)

TO_CHECK_BY_EYE = [
    "nobody of a text is drawn (a prophet, a Companion, a known person, anyone of a story of the Quran or a hadith); an "
    "anonymous person only as a silhouette or a stick figure, a simple face only when it shows the difference",
    "the unseen is never pictured (paradise, hell, the Day of Judgement, angels)",
    "the first frame: the strangest fact of the story, written large, readable at once",
    "what the voice sounds like: the take is listened to, mispronounced words are reported to the owner",
]

# ---- Arabic text, folded so that two spellings of a word compare equal --------------------------------------

MARKS = re.compile("[ؐ-ًؚ-ٰٟۖ-ۭـ]")
LETTERS = str.maketrans({"أ": "ا", "إ": "ا", "آ": "ا", "ٱ": "ا", "ة": "ه", "ى": "ي", "ؤ": "و", "ئ": "ي", "ء": None})
NOT_LETTER = re.compile("[^ا-ي]+")


def fold(text: str) -> str:
    """No diacritics or Quranic marks, alef with hamza as alef, ta marbuta as ha, alef maqsura as ya, hamza dropped."""
    return MARKS.sub("", text).translate(LETTERS)


def words_of(text: str) -> list[str]:
    """The folded words of a text, punctuation and anything that is not an Arabic letter taken out."""
    return NOT_LETTER.sub(" ", fold(text)).split()


def whole(pattern: str) -> re.Pattern:
    return re.compile(rf"(?<![ا-ي])(?:{fold(pattern)})(?![ا-ي])")


def prophet_words(text_ar: str) -> str:
    """What a hadith card shows by default: from the first to the last quotation mark (as scripts/validate.py)."""
    first, last = text_ar.find('"'), text_ar.rfind('"')
    return text_ar[first + 1:last] if 0 <= first < last else ""


def shown_words(src: dict) -> str:
    return src.get("excerpt_ar") or prophet_words(src.get("text_ar") or "")


# What every line says of the Prophet ﷺ or of a Companion, as a report says it too: not a quotation of the report.
FORMULA = re.compile("صلي الله عليه وسلم|رضي الله عنهما|رضي الله عنها|رضي الله عنهم|رضي الله عنه|عليه السلام|عز وجل")


def stamp(seconds: float) -> str:
    return f"{int(seconds // 60)}:{int(seconds % 60):02d}"


# ---- The repository -------------------------------------------------------------------------------------------

# ---- a glyph for every sign shown ------------------------------------------------------------------------------
# A sign the font of its text does not have is drawn by whatever font the machine has: a pixel font in a session,
# an empty box on a GitHub runner (« ﷺ » in an English line of the du'a film, 2026-11-11). The fonts are those of
# video/src/fonts.ts; in an English text, what Lora lacks is drawn with Amiri (`ENGLISH`, video/src/trial/Trial.tsx):
# « ﷺ », the dotted letters of a transliteration.

FONTS = REPO / "video" / "public" / "fonts"
FACE = {"quran": ("AmiriQuran-Regular.ttf",), "lines": ("Amiri-Bold.ttf",), "arabic": ("Amiri-Regular.ttf",),
        "latin": ("Lora.ttf", "Amiri-Regular.ttf")}


@lru_cache(maxsize=None)
def codepoints(font: str) -> frozenset[int]:
    """The characters a font file has a glyph for: its `cmap` table, formats 4 and 12 (read here so that this
    tool keeps running with PyYAML alone; the same sets as fontTools on the four fonts)."""
    data = (FONTS / font).read_bytes()
    count = struct.unpack(">H", data[4:6])[0]
    tables = {data[12 + 16 * i:16 + 16 * i]: struct.unpack(">I", data[20 + 16 * i:24 + 16 * i])[0] for i in range(count)}
    at = tables[b"cmap"]
    found: set[int] = set()
    for i in range(struct.unpack(">H", data[at + 2:at + 4])[0]):
        base = at + struct.unpack(">I", data[at + 8 + 8 * i:at + 12 + 8 * i])[0]
        kind = struct.unpack(">H", data[base:base + 2])[0]
        if kind == 4:
            n = struct.unpack(">H", data[base + 6:base + 8])[0] // 2
            ends = struct.unpack(f">{n}H", data[base + 14:base + 14 + 2 * n])
            starts = struct.unpack(f">{n}H", data[base + 16 + 2 * n:base + 16 + 4 * n])
            deltas = struct.unpack(f">{n}H", data[base + 16 + 4 * n:base + 16 + 6 * n])
            ranges_at = base + 16 + 6 * n
            ranges = struct.unpack(f">{n}H", data[ranges_at:ranges_at + 2 * n])
            for k in range(n):
                for c in range(starts[k], ends[k] + 1):
                    if ranges[k] == 0:
                        glyph = (c + deltas[k]) & 0xFFFF
                    else:
                        where = ranges_at + 2 * k + ranges[k] + 2 * (c - starts[k])
                        glyph = struct.unpack(">H", data[where:where + 2])[0]
                    if glyph and c != 0xFFFF:
                        found.add(c)
        elif kind == 12:
            for g in range(struct.unpack(">I", data[base + 12:base + 16])[0]):
                first, last, glyph = struct.unpack(">III", data[base + 16 + 12 * g:base + 28 + 12 * g])
                found.update(c for c in range(first, last + 1) if glyph + c - first)
    return frozenset(found)


def no_glyph(text: str, face: str) -> list[str]:
    """The signs of a text that none of its fonts can draw, each with its code."""
    fonts = FACE[face]
    return [f"« {c} » U+{ord(c):04X}" for c in dict.fromkeys(str(text))
            if not (c.isspace() or unicodedata.category(c) in ("Cf", "Cc") or any(ord(c) in codepoints(f) for f in fonts))]



# The owner's rule (2026-11-19): « ne jamais couper ayah au milieu »: a verse is always recited whole, never `upto`. The
# shorts validated before the rule, each cut at a pause sign of the mushaf, stay as they are (his choice, the same day).
CUT_BEFORE_THE_RULE = {"adab", "awake", "dabba", "days", "kahf", "khams", "lahab", "nur", "qalb", "qist", "rizq", "sadr",
                       "sahun", "sayyara", "sky", "tayyiba", "universe", "womb"}

# The scenes drawn for thumbnails (video/src/trial/ThumbArt.tsx, its `ART` table): what `thumbnail.options[].art` may name.
_ART_TSX = REPO / "video" / "src" / "trial" / "ThumbArt.tsx"
THUMB_ART = set(re.findall(r'^\s*"([a-z0-9-]+)":\s*[A-Z]\w*,\s*$', _ART_TSX.read_text(encoding="utf-8"), re.M)) if _ART_TSX.exists() else set()


class Repo:
    def english_runs(self) -> dict[tuple, str]:
        """Every run of EN_QUOTE_RUN words of the English translation of every verse of the registry (an English version
        must not say a verse in English either), built the first time an English short is read."""
        if self._english_runs is None:
            self._english_runs = {}
            for sid, src in self.sources.items():
                if src.get("type") == "ayah" and src.get("text_en"):
                    words = re.findall(r"[a-z']+", src["text_en"].lower())
                    for i in range(len(words) - EN_QUOTE_RUN + 1):
                        self._english_runs.setdefault(tuple(words[i:i + EN_QUOTE_RUN]), sid)
        return self._english_runs

    def __init__(self, root: Path):
        self.root = root
        self.content = root / "content"
        self.policy = self.yaml("policy.yaml") or {}
        self.dialect = [w for w in (self.yaml("dialect.yaml") or {}).get("words", {})]
        self.refused = (self.yaml("wording.yaml") or {}).get("refused", [])
        self.sources: dict[str, dict] = {}
        for path in sorted((self.content / "sources").glob("*.yaml")):
            for entry in yaml.safe_load(path.read_text(encoding="utf-8")) or []:
                self.sources[entry["id"]] = entry
        cuts = json.loads((self.content / "recitations" / f"{self.policy.get('quran', {}).get('reciter', 'sayegh')}.json").read_text(encoding="utf-8"))
        self.cuts = cuts.get("verses", cuts)
        # Every word of every verse of the registry, as runs of QUOTE_RUN words: which verse says them.
        self.verse_runs: dict[tuple, str] = {}
        for sid, src in self.sources.items():
            if src.get("type") == "ayah" and src.get("text_ar"):
                plain, spelled = words_of(src["text_ar"]), words_of(dagger_as_alef(src["text_ar"]))
                add_runs(self.verse_runs, plain, sid, spelled if len(spelled) == len(plain) else None)
        self._english_runs: dict[tuple, str] | None = None
        self.dialect_re = [(w, whole(f"[وف]?{fold(w)}")) for w in self.dialect]
        self.refused_re = [(r, [whole(p) for p in r["patterns"]]) for r in self.refused]

    def yaml(self, name: str):
        path = self.content / name
        return yaml.safe_load(path.read_text(encoding="utf-8")) if path.exists() else None

    def rel(self, path: Path) -> str:
        return str(path.relative_to(self.root))


def add_runs(into: dict, words: list[str], owner: str, other: list[str] | None = None) -> None:
    """Every run of QUOTE_RUN words of a text. `other`: a second spelling of the same words, one for one (a verse
    in Uthmani script, its dagger alefs written as alefs): every mix of the two spellings is a run too."""
    for i in range(len(words) - QUOTE_RUN + 1):
        forms = [{words[k]} | ({other[k]} if other else set()) for k in range(i, i + QUOTE_RUN)]
        for run in itertools.product(*forms):
            into.setdefault(run, owner)


def add_reading(into: dict, src: dict, sid: str) -> None:
    """The runs of the words a hadith card shows, its formulas apart (« صلى الله عليه وسلم » after his name), as for a
    report told: every line says them too, and they are not a quotation of the hadith."""
    for piece in FORMULA.split(fold(shown_words(src))):
        add_runs(into, words_of(piece), sid)


def dagger_as_alef(text: str) -> str:
    return text.replace("\u0640\u0670", "ا").replace("\u0670", "ا")


class Findings:
    def __init__(self) -> None:
        self.items: list[tuple[str, str, str]] = []

    def add(self, level: str, file: str, what: str) -> None:
        self.items.append((level, file, what))

    def error(self, file: str, what: str) -> None:
        self.add("error", file, what)

    def warn(self, file: str, what: str) -> None:
        self.add("warning", file, what)

    def info(self, file: str, what: str) -> None:
        self.add("info", file, what)

    def count(self, level: str) -> int:
        return sum(1 for item in self.items if item[0] == level)


def get(data, path: str):
    for key in path.split("."):
        if not isinstance(data, dict) or data.get(key) in (None, "", [], {}):
            return None
        data = data[key]
    return data


# ---- One file -------------------------------------------------------------------------------------------------

class Checker:
    def __init__(self, repo: Repo, out: Findings, draft: bool):
        self.repo, self.out, self.draft = repo, out, draft
        self.delivered = False                    # the file being read has videos the owner validated: its lines are settled
        self.pace = None                          # the `pace` of the short being estimated (adhkar to read)
        self.say = "ar"                           # the language the voice says in the short being read (`lang`)
        self.unvalidated: list[str] = []          # what is quoted and not validated yet (one line per film)

    # -- quotes
    def quoted(self, file: str, sid: str, kind: str, part: str | None = None) -> dict | None:
        """The registry entry of a `verse:` or a `reading:`, or an error. `part` (a reading): the entry as that part
        of the hadith plays it (script.part_view); an unknown part is an error."""
        src = self.repo.sources.get(sid)
        want = "ayah" if kind == "verse" else "hadith"
        if src is None:
            self.out.error(file, f"{kind} {sid} is not in the registry (content/sources/)")
            return None
        if src.get("status") == "excluded":
            self.out.error(file, f"{kind} {sid} is excluded from the registry")
            return None
        if src.get("type") != want:
            self.out.error(file, f"{kind} {sid} is a source of type « {src.get('type')} », a {kind} needs type « {want} »")
            return None
        # A hadith of hadith.exceptions (content/policy.yaml) has no published English: the narrator's line gives it.
        alone = sid in ((self.repo.policy.get("hadith") or {}).get("exceptions") or {})
        if not src.get("text_ar") or not (src.get("text_en") or alone):
            self.out.error(file, f"{kind} {sid} has no text in the registry (tools/sources/fetch.py)")
            return None
        if src.get("status") != "validated" and f"source {sid}" not in self.unvalidated:
            self.unvalidated.append(f"source {sid}")
        if part is not None:
            if kind not in ("reading", "card"):
                self.out.error(file, f"`part` is for a `reading` or a `card` segment, not for {kind} {sid}")
                return None
            whole = src
            src = script.part_view(whole, part)
            if src is None:
                known = ", ".join(whole.get("parts") or {}) or "none"
                self.out.error(file, f"reading {sid}: unknown part « {part} » (parts of its registry entry: {known})")
                return None
        if kind == "verse":
            ref = src["ref"]
            if f"{ref['surah']}:{ref['ayah']}" not in self.repo.cuts:
                self.out.error(file, f"verse {sid} has no cut in the reciter's file (content/recitations/)")
            self.glyphs(file, src["text_ar"], "quran", f"verse {sid}")
        elif kind == "card":                       # shown only, never read: no recording to find
            self.in_policy(file, sid, src, "card")
            self.glyphs(file, src.get("excerpt_ar") or src["text_ar"], "arabic", f"card {sid}" + (f" part {part}" if part else ""))
        else:
            self.hadith(file, sid, src, part)
            self.glyphs(file, src.get("excerpt_ar") or src["text_ar"], "arabic", f"reading {sid}" + (f" part {part}" if part else ""))
        self.glyphs(file, src.get("excerpt_en") or src.get("text_en"), "latin", f"{kind} {sid}, its translation")
        return src

    def passage(self, file: str, ids, upto=None) -> set[str]:
        """`verses:` verses that follow one another in a surah, recited without a break: one cut, from the start of
        the first to the end of the last (a reciter who chains short verses leaves no silence to cut at).
        `upto: N` cuts one verse after its Nth word: it is the only case of a `verses` list of one verse."""
        if upto is not None:
            if not isinstance(ids, list) or len(ids) != 1:
                self.out.error(file, f"`upto` cuts one verse after its Nth word: `verses` must list exactly one verse, not {ids}")
                return set()
            if not isinstance(upto, int) or isinstance(upto, bool) or upto < 1:
                self.out.error(file, f"`upto: {upto}` is the number of recited words kept, an integer from 1")
                return set()
            if Path(file).stem not in CUT_BEFORE_THE_RULE:
                self.out.error(file, f"`upto: {upto}`: a verse is always recited whole (the owner's rule, 2026-11-19: "
                                     "« ne jamais couper ayah au milieu »); only the shorts validated before it keep their cut")
                return set()
        elif not isinstance(ids, list) or len(ids) < 2:
            self.out.error(file, f"`verses` is a list of two verses or more (one verse: `verse:`): {ids}")
            return set()
        srcs = [self.quoted(file, sid, "verse") for sid in ids]
        if not all(srcs):
            return set()
        refs = [(x["ref"]["surah"], x["ref"]["ayah"]) for x in srcs]
        keys = [f"{su}:{ay}" for su, ay in refs]
        if any(b != (a[0], a[1] + 1) for a, b in zip(refs, refs[1:])):
            self.out.error(file, f"verses {', '.join(keys)}: a passage is made of verses that follow one another in one surah")
        cuts = [self.repo.cuts.get(k) for k in keys]
        if upto is not None:
            timed = (cuts[0] or {}).get("words") or []
            words = [t for t in srcs[0]["text_ar"].split() if script.is_word(t)]
            if timed and upto > len(timed):
                self.out.error(file, f"`upto: {upto}`: verse {keys[0]} has {len(timed)} recited words")
            elif not script.stops_after(srcs[0]["text_ar"], upto):
                # A cut must end a whole sentence: the reciter stops at a pause sign, not in the middle of one.
                at = words[upto - 1] if upto <= len(words) else "?"
                self.out.warn(file, f"`upto: {upto}` of {keys[0]}: word {upto} (« {at} ») is not followed by a pause sign (ۖ ۗ ۚ ۛ ۘ ۙ ۜ): "
                                    "the cut would end in the middle of a sentence")
        if all(cuts) and any(abs(a["end"] - b["start"]) > 0.005 for a, b in zip(cuts, cuts[1:])):
            self.out.error(file, f"verses {keys[0]} to {keys[-1]}: their cuts do not touch in the reciter's file "
                                 "(each ends where the next starts: tools/audio/recitation.py --set)")
        return set(keys)

    def in_policy(self, file: str, sid: str, src: dict, kind: str = "reading") -> bool:
        """A hadith of a collection of the policy, with the grade the policy asks of that collection."""
        policy = (self.repo.policy.get("hadith") or {})
        ref = src["ref"]
        alone = (policy.get("exceptions") or {}).get(sid)      # this one hadith, on the owner's word; its collection stays out
        if alone and kind == "reading":
            self.out.error(file, f"{kind} {sid}: a hadith of hadith.exceptions (content/policy.yaml) is shown on a card, never read")
            return False
        if not alone and ref["collection"] not in (policy.get("collections") or []):
            self.out.error(file, f"{kind} {sid}: collection « {ref['collection']} » is outside content/policy.yaml")
            return False
        rule = alone or (policy.get("graded") or {}).get(ref["collection"])
        if rule:      # as scripts/validate.py check_grade: the grade of this scholar, in origin.grades, must be accepted
            by = rule["by"]
            grades = [g["grade"] for g in (src.get("origin") or {}).get("grades", []) if g["name"].lower() == by.lower()]
            if not grades:
                self.out.error(file, f"{kind} {sid}: no grade by {by} in the registry (content/policy.yaml asks for one)")
                return False
            if grades[0] not in rule["accept"]:
                self.out.error(file, f"{kind} {sid}: {by} grades it « {grades[0]} », outside content/policy.yaml")
                return False
        return True

    def hadith(self, file: str, sid: str, src: dict, part: str | None = None) -> None:
        if not self.in_policy(file, sid, src):
            return
        rec = src.get("recording")
        name = sid if part is None else f"{sid} part {part}"
        if not rec:
            (self.out.warn if self.draft else self.out.error)(file, f"reading {name} has no recording in the registry (skill find-hadith-recording)")
        elif rec.get("status") != "validated" and f"reading of {name}" not in self.unvalidated:
            self.unvalidated.append(f"reading of {name}")

    def told(self, segments: list[dict]) -> set[str]:
        """The verses the narrations of these segments tell in their own words (`sources: [quran.S.A]`), as « S:A »."""
        found = set()
        for seg in segments:
            for sid in (seg.get("sources") or []) if "narration" in seg and isinstance(seg.get("sources"), list) else []:
                src = self.repo.sources.get(sid) if isinstance(sid, str) else None
                if src and src.get("type") == "ayah":
                    found.add(f"{src['ref']['surah']}:{src['ref']['ayah']}")
        return found

    def rests_on(self, file: str, seg: dict, recited: set[str], told: dict) -> None:
        """`sources:` of a narration segment: what its lines rest on, written on screen as a reference and listed in
        the description, never read. A hadith of the policy (the report the narration tells in its own words: its
        words go to `told`, so that the voice saying four of them in a row is refused) or the passage of a tafsir
        of the policy about a verse recited in this short (where the meaning said comes from), or a `science` source
        (a paper or a dataset the claim rests on: it needs its label, no text and no recited verse), or a verse of the
        registry the narration tells in its own words (a story told between two recitations, « تلات قمصان », 2026-12-03:
        its number is written, « يوسف 15 »; the voice still says none of its words, checked on every line). `recited`
        holds the verses recited in the short and those its narrations tell this way: a tafsir explains one of them."""
        where = f"narration {seg.get('narration')}"
        listed = seg.get("sources")
        if not isinstance(listed, list) or not listed or any(not isinstance(i, str) for i in listed):
            self.out.error(file, f"{where}: `sources` is a list of ids of the registry")
            return
        for sid in listed:
            src = self.repo.sources.get(sid)
            if src is None:
                self.out.error(file, f"{where}: source {sid} is not in the registry (content/sources/)")
                continue
            if src.get("status") == "excluded":
                self.out.error(file, f"{where}: source {sid} is excluded from the registry")
                continue
            if src.get("type") == "science":
                # A paper or a dataset: no text, only the label written on screen (and the line of the description).
                label = src.get("label") or {}
                if not label.get("ar") or not label.get("en"):
                    self.out.error(file, f"{where}: science source {sid} has no label.ar / label.en in the registry")
                elif src.get("status") != "validated" and f"source {sid}" not in self.unvalidated:
                    self.unvalidated.append(f"source {sid}")
                continue
            if not src.get("text_ar"):
                self.out.error(file, f"{where}: source {sid} has no text in the registry (tools/sources/fetch.py)")
                continue
            if src.get("type") == "ayah":
                pass                                                    # told, its number written; its words are in verse_runs
            elif src.get("type") == "hadith":
                if not self.in_policy(file, sid, src, "source"):
                    continue
                for piece in FORMULA.split(fold(src["text_ar"])):       # the words of the report, its formulas apart
                    add_runs(told, words_of(piece), sid)
            elif src.get("type") == "tafsir":
                ref = src["ref"]
                if ref["edition"] not in ((self.repo.policy.get("tafsir") or {}).get("editions") or {}):
                    self.out.error(file, f"{where}: source {sid}: tafsir « {ref['edition']} » is outside content/policy.yaml")
                    continue
                about = set((src.get("origin") or {}).get("verses") or []) | {f"{ref['surah']}:{ref['ayah']}"}
                if not about & recited:
                    self.out.error(file, f"{where}: source {sid} explains {', '.join(sorted(about))}, which this short does not recite")
                    continue
            elif src.get("type") == "fiqh":
                # A page of a book of fiqh: no recited verse needed; its edition must be the policy's.
                if src["ref"]["edition"] not in ((self.repo.policy.get("fiqh") or {}).get("editions") or {}):
                    self.out.error(file, f"{where}: source {sid}: fiqh « {src['ref']['edition']} » is outside content/policy.yaml")
                    continue
            else:
                self.out.error(file, f"{where}: source {sid} is of type « {src.get('type')} »: a narration rests on a hadith, a tafsir, a page of fiqh, a science source, or a verse it tells in its own words")
                continue
            if src.get("status") != "validated" and f"source {sid}" not in self.unvalidated:
                self.unvalidated.append(f"source {sid}")

    def glyphs(self, file: str, text, face: str, what: str) -> None:
        missing = no_glyph(text or "", face)
        if missing:
            self.out.error(file, f"{what}: no glyph for {', '.join(missing)} in {' or '.join(FACE[face])}; the machine's own font would draw it (a box on a runner)")

    # -- text
    def narration_lines(self, file: str, lines: list[dict], where: str, quotes: dict, quoted_by: str = "") -> None:
        """The checks of every narration line: not empty, no quotation, no refused or standard-Arabic word."""
        for line in lines:
            ar, en = line.get("ar"), line.get("en")
            if not ar or not str(ar).strip() or not en or not str(en).strip():
                self.out.error(file, f"{where}: a narration line with an empty ar or en: « {ar or ''} » / « {en or ''} »")
                continue
            self.said_quote(file, ar, quotes)
            self.glyphs(file, ar, "lines", f"{where}, « {ar} »")
            self.glyphs(file, en, "latin", f"{where}, « {en} »")
            if not line.get("kept"):
                self.dialect(file, ar)
            self.wording(file, ar)
            if len(en) > MAX_EN and not self.delivered:
                self.out.warn(file, f"English line of {len(en)} characters (over {MAX_EN}): « {en} »")

    def latin_lines(self, file: str, lines: list[dict], where: str, sub: str) -> None:
        """The lines of an English version (the TikTok channel): both languages there, faces that draw them, and the
        voice never says a verse: EN_QUOTE_RUN words in a row of a verse's English translation are refused (the meaning
        of a hadith is said in indirect speech there, the owner's exception of 2026-11-29: its words are not checked)."""
        runs = self.repo.english_runs()
        for line in lines:
            said, shown = line.get(self.say), line.get(sub)
            if not said or not str(said).strip() or not shown or not str(shown).strip():
                self.out.error(file, f"{where}: a narration line with an empty {self.say} or {sub}: « {said or ''} » / « {shown or ''} »")
                continue
            self.glyphs(file, said, "latin", f"{where}, « {said} »")
            self.glyphs(file, shown, "latin", f"{where}, « {shown} »")
            # The screen writes one phrase at a time with its own piece of the subtitle (the owner, 2026-11-29: « une
            # phrase à la fois »): the subtitle is cut where the line is, after « … , . ! ? : » (Trial.tsx, PhraseText).
            pieces = [x for x in SUB_CUT.split(str(said).strip()) if x], [x for x in SUB_CUT.split(str(shown).strip()) if x]
            if len(pieces[0]) != len(pieces[1]):
                self.out.error(file, f"{where}: « {said} » says {len(pieces[0])} phrases and its subtitle « {shown} » has "
                                     f"{len(pieces[1])}: cut the subtitle after the same marks (… , . ! ? :), one piece per phrase")
            words = re.findall(r"[a-z']+", said.lower())
            for i in range(len(words) - EN_QUOTE_RUN + 1):
                sid = runs.get(tuple(words[i:i + EN_QUOTE_RUN]))
                if sid:
                    self.out.error(file, f"the synthetic voice says {EN_QUOTE_RUN} words in a row of {sid} in English "
                                         f"({' '.join(words[i:i + EN_QUOTE_RUN])}) in the line « {said} »")
                    break

    def said_quote(self, file: str, ar: str, quotes: dict) -> None:
        words = words_of(ar)
        for source_of in (self.repo.verse_runs, quotes):
            hits = [i for i in range(len(words) - QUOTE_RUN + 1) if tuple(words[i:i + QUOTE_RUN]) in source_of]
            if not hits:
                continue
            start = hits[0]
            end = start + QUOTE_RUN
            while end < len(words) and (end - QUOTE_RUN + 1) in hits:
                end += 1
            sid = source_of[tuple(words[start:start + QUOTE_RUN])]
            self.out.error(file, f"the synthetic voice says {end - start} words of {sid} ({' '.join(words[start:end])}) in the line « {ar} »")
            return

    def dialect(self, file: str, ar: str) -> None:
        text = " ".join(words_of(re.sub(r"«[^»]*»", " ", ar)))
        found = [w for w, pattern in self.repo.dialect_re if pattern.search(text)]
        if found:
            self.out.warn(file, f"standard Arabic in an Egyptian line (content/dialect.yaml: {', '.join(found)}): « {ar} »")

    def wording(self, file: str, text: str, label: str = "") -> None:
        folded = " ".join(words_of(text))
        for entry, patterns in self.repo.refused_re:
            if entry.get("where") == "narration" and label:     # a turn refused in what the voice says, not on a cover
                continue
            if any(p.search(folded) for p in patterns):
                self.out.warn(file, f"refused wording « {entry['id']} » (content/wording.yaml; write {entry['instead']}) in {label or 'the line'} « {text} »")

    def title_length(self, file: str, title: dict | None, what: str) -> None:
        if isinstance(title, dict) and title.get("en") and title.get("ar"):
            joined = f"{title['en']} · {title['ar']}"
            if len(joined) > MAX_TITLE:
                self.out.error(file, f"{what}: YouTube title of {len(joined)} characters (over {MAX_TITLE}): « {joined} »")

    def required(self, file: str, spec: dict, paths: list[str]) -> None:
        for path in paths:
            if get(spec, path) is None:
                self.out.error(file, f"missing field `{path}`")

    def voice_text(self, file: str, spec: dict, lines: list[dict], any_order: bool = False, name: str | None = None) -> None:
        """The voice text says the lines of the file, in the file's order. `any_order` (a film's own lines): the text
        keeps the order of its take and the film may play its narrations in another one (tools/trial/film.py,
        `in_take_order`; the owner, 2026-12-04): said as an information, so that a moved line is seen. `name`: the
        text of one voice of `speakers` (a short with several voices), else the file's own `text`."""
        name = name or spec.get("text")
        if not name:
            return
        path = self.repo.content / "voice-test" / f"{name}.txt"
        if not path.exists():
            self.out.error(file, f"voice text content/voice-test/{name}.txt does not exist")
            return
        rows = [l.rstrip("\n") for l in path.read_text(encoding="utf-8").splitlines()]
        said = [l.strip() for l in rows if l.strip() and not l.startswith("#")]
        want = [str(l.get(self.say, "")) for l in lines]
        first = next((l for l in rows if l.strip()), "")
        if not first.startswith("# style:"):
            self.out.warn(file, f"voice text {name}.txt does not start with a « # style: » line")
        if any_order and said != want and sorted(said) == sorted(want):
            moved = next(i for i in range(len(want)) if said[i] != want[i])
            self.out.info(file, f"the film plays its own lines in another order than voice text {name}.txt says them "
                                f"(the take's order), from line {moved + 1}: « {want[moved]} »")
        elif said != want:
            at = next((i for i in range(min(len(said), len(want))) if said[i] != want[i]), min(len(said), len(want)))
            heard = said[at] if at < len(said) else "(nothing)"
            seen = want[at] if at < len(want) else "(nothing)"
            self.out.error(file, f"voice text {name}.txt differs from the lines of the file ({len(said)} lines against {len(want)}); "
                                 f"first difference at line {at + 1}: voice « {heard} », file « {seen} »")

    # -- the word's screen before a short (`opening`, owner's trial of 2026-11-29; tools/trial/prepare.py)
    def opening(self, file: str, o, recited: set[str]) -> None:
        """The word comes from a verse of the registry, by its id and its place among the verse's words, never typed;
        the verse is recited in the short (the screen asks a question the short answers); the narrator's question is
        one of the lines of the voice D take recorded for it."""
        if not isinstance(o, dict) or not o.get("word"):
            self.out.error(file, "`opening` needs `word`: the id of the verse of the registry the word is taken from")
            return
        src = self.quoted(file, o["word"], "verse")
        if src:
            words = src["text_ar"].split()
            index = o.get("index", -1)
            if not isinstance(index, int) or isinstance(index, bool) or not -len(words) <= index < len(words):
                self.out.error(file, f"opening: {o['word']} has {len(words)} words, `index: {index}` is none of them (0 the first, -1 the last)")
            ref = f"{src['ref']['surah']}:{src['ref']['ayah']}"
            if ref not in recited:
                self.out.error(file, f"opening: the word of {ref} is asked, but the short does not recite {ref}: its answer is not in the short")
        hook = self.repo.content / "voice-test" / f"{OPENING_TEXT}.txt"
        asked = [l for l in hook.read_text(encoding="utf-8").splitlines() if l.strip() and not l.startswith("#")] if hook.exists() else []
        n = o.get("voice", 1)
        if not isinstance(n, int) or isinstance(n, bool) or not 1 <= n <= len(asked):
            self.out.error(file, f"opening: `voice: {n}` is not a line of content/voice-test/{OPENING_TEXT}.txt ({len(asked)} lines)")

    # -- the voices of the characters (`speakers`, the series « فيه ناس كده », 2026-12-04; tools/trial/prepare.py)
    def speakers(self, file: str, spec: dict) -> dict:
        """`speakers: { <label>: { text: <voice text>, who: <the character drawn> } }`: one take per voice, one request
        each. A label is a key of `voices` (what the voice is, for the credits), never the narrator's nor the draft's,
        and two voices never share a text or a character."""
        speakers = spec.get("speakers")
        if speakers is None:
            return {}
        if not isinstance(speakers, dict) or not speakers:
            self.out.error(file, "`speakers` is a mapping of voice labels: { H: { text: …, who: … } }")
            return {}
        seen: dict[tuple, str] = {}
        for label, entry in speakers.items():
            if not isinstance(entry, dict):
                self.out.error(file, f"`speakers.{label}` is a mapping: {{ text: …, who: … }}")
                speakers = {**speakers, label: {}}
                continue
            if label in ("D", "X", "V"):
                self.out.error(file, f"`speakers.{label}`: {label} is the narrator's label (or the draft's), a character takes another")
            if label not in (spec.get("voices") or {}):
                self.out.error(file, f"`speakers.{label}` is not in `voices`: say what voice it is")
            for key in ("text", "who"):
                if not entry.get(key):
                    self.out.error(file, f"missing field `speakers.{label}.{key}`")
                elif (key, entry[key]) in seen:
                    self.out.error(file, f"`speakers.{label}.{key}` is `speakers.{seen[(key, entry[key])]}.{key}` too: one {'text' if key == 'text' else 'character'} per voice")
                else:
                    seen[(key, entry[key])] = label
            if entry.get("text") and entry["text"] == spec.get("text"):
                self.out.error(file, f"`speakers.{label}.text` is the narrator's text")
        return speakers

    # -- a short
    def short(self, path: Path) -> dict | None:
        file = self.repo.rel(path)
        spec = yaml.safe_load(path.read_text(encoding="utf-8"))
        # The language said and the subtitles: Egyptian Arabic and English, or English and French (the TikTok channel,
        # owner's choice 2026-11-29: `lang: en`, `subtitles: fr`; docs/tiktok.md).
        self.say, sub = spec.get("lang", "ar"), spec.get("subtitles", "en")
        # A short with no voice at all (adhkar to read: every narration `silent`) has no voice text.
        voiced = any("narration" in s and not s.get("silent") for s in spec.get("segments") or [])
        titles = (["publish.title.ar", "publish.title.en", "publish.description.ar", "publish.description.en"] if self.say == "ar"
                  else [f"publish.title.{self.say}", f"publish.title.{sub}"])
        self.required(file, spec, ["id"] + (["text"] if voiced else []) + ["segments", "cover.title", *titles, "publish.part"])
        if not spec.get("clip") and not spec.get("validated"):      # the script and the voice come before the pictures
            self.out.warn(file, "no `clip` yet: the pictures come after the script (tools/trial/clip.py, shown to the owner)")
        else:
            if get(spec, "clip.source") == "generated":       # synthesized by tools/trial/clip.py: no author, no page
                self.required(file, spec, ["clip.kind", "clip.seconds"])
            elif get(spec, "clip.source") == "clay":          # our own pictures, drawn by Blender (tools/clay): no author, no page
                self.required(file, spec, ["clip.clip"])
            else:
                self.required(file, spec, ["clip.source", "clip.id", "clip.author", "clip.page"])
        segments = spec.get("segments") or []
        self.delivered = bool(spec.get("validated"))
        hadiths, recited = {}, set()
        for seg in segments:
            if "verse" in seg:
                src = self.quoted(file, seg["verse"], "verse")
                if src:
                    recited.add(f"{src['ref']['surah']}:{src['ref']['ayah']}")
            if "verses" in seg:
                recited |= self.passage(file, seg["verses"], seg.get("upto"))
            elif "upto" in seg:
                self.out.error(file, "`upto` is for a `verses` segment of one verse")
            if "pause" in seg:
                p = seg["pause"]
                if not isinstance(p, (int, float)) or isinstance(p, bool) or p <= 0:
                    self.out.error(file, f"`pause: {p}` is a length in seconds, a positive number")
                if not seg.get("scene"):
                    self.out.error(file, f"a pause shows a scene: `scene` is missing ({seg_name(seg)})")
            if "part" in seg and "reading" not in seg and "card" not in seg:
                self.out.error(file, f"`part` is for a `reading` or a `card` segment: {seg_name(seg)}")
            if "card" in seg:
                src = self.quoted(file, seg["card"], "card", seg.get("part"))
                if src:     # the voice says none of its words (there is no voice under it, but a line elsewhere)
                    add_reading(hadiths, self.repo.sources[seg["card"]], seg["card"])
                for ours in (seg.get("label"), seg.get("count")):
                    if ours:
                        self.glyphs(file, ours, "lines", f"card {seg['card']}, « {ours} »")
            if "reading" in seg:
                src = self.quoted(file, seg["reading"], "reading", seg.get("part"))
                if src:     # the whole hadith, even when only a part is read: the voice says none of its words
                    add_reading(hadiths, self.repo.sources[seg["reading"]], seg["reading"])
        if spec.get("opening"):
            self.opening(file, spec["opening"], recited)
        recited = recited | self.told(segments)
        for seg in segments:
            if "sources" in seg:
                if "narration" in seg:
                    self.rests_on(file, seg, recited, hadiths)
                else:
                    self.out.error(file, f"`sources` on a segment that is not a narration: {seg_name(seg)}")
        lines, voiced = [], []
        speakers = self.speakers(file, spec)
        by_voice: dict[str, list[dict]] = {label: [] for label in speakers}
        for seg in segments:
            if "voice" in seg and "narration" not in seg:
                self.out.error(file, f"`voice` is for a narration segment: {seg_name(seg)}")
            if "narration" in seg:
                if self.say != "ar":
                    self.latin_lines(file, seg.get("lines") or [], f"narration {seg['narration']}", sub)
                else:
                    self.narration_lines(file, seg.get("lines") or [], f"narration {seg['narration']}", hadiths)
                lines += seg.get("lines") or []
                who = seg.get("voice")
                if who is not None and who not in speakers:
                    self.out.error(file, f"narration {seg['narration']}: `voice: {who}` is not a voice of `speakers`")
                elif who is not None and seg.get("silent"):
                    self.out.error(file, f"narration {seg['narration']}: a `silent` line has no `voice`")
                elif who is not None:
                    # A character speaks for itself: it carries no source, and no card is said by it.
                    for key in ("sources", "on_card", "subscribe"):
                        if seg.get(key):
                            self.out.error(file, f"narration {seg['narration']}: `{key}` is the narrator's, not a character's (`voice: {who}`)")
                    by_voice[who] += seg.get("lines") or []
                elif not seg.get("silent"):                # a silent line is written on screen, never said
                    voiced += seg.get("lines") or []
        self.voice_text(file, spec, voiced)
        for label, said in by_voice.items():
            if not said:
                self.out.error(file, f"`speakers.{label}` says no line: no narration carries `voice: {label}`")
            elif speakers[label].get("text"):
                self.voice_text(file, spec, said, name=speakers[label]["text"])
        # A pause set by hand in a take (`pauses`, tools/trial/prepare.py `by_hand`): of one of this file's voice
        # texts, before a phrase that is not the first; whether it is a pause of the take is checked when the take is cut.
        pauses = spec.get("pauses")
        if pauses is not None and not (isinstance(pauses, dict) and pauses):
            self.out.error(file, "`pauses` is a mapping: { <voice text>: { <phrase, counted from 1>: [start, end] } }")
        elif pauses:
            texts = {spec.get("text"), *(entry.get("text") for entry in speakers.values())}
            for name, sets in pauses.items():
                if name not in texts:
                    self.out.error(file, f"`pauses.{name}`: not a voice text of this file")
                if not (isinstance(sets, dict) and sets):
                    self.out.error(file, f"`pauses.{name}` is a mapping: {{ <phrase, counted from 1>: [start, end] }}")
                    continue
                for n, span in sets.items():
                    numbers = isinstance(span, list) and len(span) == 2 and all(isinstance(x, (int, float)) and not isinstance(x, bool) for x in span)
                    if not (isinstance(n, int) and not isinstance(n, bool) and n >= 2 and numbers and 0 <= span[0] < span[1]):
                        self.out.error(file, f"`pauses.{name}.{n}`: a phrase counted from 1, never the first, and its pause [start, end] in seconds of the take")
        first = next(iter(lines), None)
        if first and first.get(self.say):
            phrase = [p for p in script.PHRASE_CUT.split(first[self.say].strip()) if p][0]
            n = len(phrase.split())
            if n < MIN_FIRST_PHRASE:
                self.out.warn(file, f"the first phrase of the first line has {n} word(s), the first frame would show only « {phrase} »")
        for label, text in (("cover title", get(spec, "cover.title")), ("cover tag", get(spec, "cover.tag")),
                            ("title", get(spec, "publish.title.ar")), ("youtube title", get(spec, "publish.youtube_title.ar")),
                            ("description", get(spec, "publish.description.ar")), ("hook", get(spec, "publish.hook.ar"))):
            if text:
                self.wording(file, text, label)
        self.title_length(file, get(spec, "publish.title"), "short")
        seconds = self.estimate_short(spec)
        if seconds > MAX_SHORT:
            self.out.warn(file, f"estimated {stamp(seconds)}, over {stamp(MAX_SHORT)}: a short that long says two ideas; keep one")
        if not spec.get("ambience"):
            self.out.warn(file, "no `ambience`: nothing plays under the narration")
        self.validation(file, spec)
        return spec

    def validation(self, file: str, spec: dict) -> None:
        missing = [k for k in ("script_validated", "validated") if not spec.get(k)]
        if missing:
            self.out.info(file, "not validated by the owner yet: " + ", ".join(missing))

    # -- estimates (tools/trial/script.py: the same constants and the same `spoken`)
    def seconds_of(self, seg: dict) -> float:
        if "verses" in seg:
            keys = []
            for sid in seg["verses"] if isinstance(seg["verses"], list) else []:
                ref = (self.repo.sources.get(sid) or {}).get("ref") or {}
                keys.append(f"{ref.get('surah')}:{ref.get('ayah')}")
            cuts = [self.repo.cuts.get(k) for k in keys]
            if cuts and all(cuts) and isinstance(seg.get("upto"), int) and len(cuts) == 1:
                # Cut at word N: the time of the words kept (the reciter's own timing), else in proportion to them.
                timed = cuts[0].get("words") or []
                if timed:
                    return timed[min(seg["upto"], len(timed)) - 1][2]
                total = len((self.repo.sources.get(seg["verses"][0]) or {}).get("text_ar", "").split()) or seg["upto"]
                return cuts[0]["seconds"] * min(1.0, seg["upto"] / total)
            return cuts[-1]["end"] - cuts[0]["start"] if cuts and all(cuts) else 0.0
        if "verse" in seg:
            src = self.repo.sources.get(seg["verse"]) or {}
            ref = src.get("ref") or {}
            cut = self.repo.cuts.get(f"{ref.get('surah')}:{ref.get('ayah')}")
            return cut["seconds"] if cut else 0.0
        if "reading" in seg:
            src = self.repo.sources.get(seg["reading"]) or {}
            if seg.get("part"):
                src = script.part_view(src, seg["part"]) or {}
            rec = src.get("recording")
            return rec["end"] - rec["start"] if rec else script.UNKNOWN_READING
        if "pause" in seg:
            return float(seg["pause"]) if isinstance(seg["pause"], (int, float)) else 0.0
        if "card" in seg:
            src = self.repo.sources.get(seg["card"]) or {}
            if seg.get("part"):
                src = script.part_view(src, seg["part"]) or {}
            return script.card_seconds(src.get("excerpt_ar") or src.get("text_ar") or "", seg.get("hold"), self.pace)
        return max(script.spoken(seg.get("lines") or [], self.say), seg.get("hold") or 0)

    def estimate_short(self, spec: dict) -> float:
        """What the short lasts, about; what its `drop` leaves out of every version (prepare.py) does not count."""
        t, self.pace = script.LEAD, spec.get("pace")
        gone, struck = script.left_out(spec)
        for seg in spec.get("segments") or []:
            if "narration" in seg:
                if seg["narration"] in gone:
                    continue
                dropped = {i for name, i in struck if name == seg["narration"]}
                seg = {**seg, "lines": [l for i, l in enumerate(seg.get("lines") or []) if i not in dropped]}
                if not seg["lines"]:
                    continue
            elif any(sid in (spec.get("drop") or []) for sid in ([seg["verse"]] if "verse" in seg else seg.get("verses") or [])):
                continue
            t += self.seconds_of(seg) + script.gap_of(spec)
        self.pace = None
        return t - script.gap_of(spec) + float(spec.get("tail", script.TAIL))

    # -- a series: shorts that stand alone, no film
    def series(self, path: Path, spec: dict) -> tuple[dict, dict]:
        file = self.repo.rel(path)
        self.required(file, spec, ["id", "title", "shorts", "publish.series", "publish.hashtags", "publish.narration"])
        shorts: dict[str, dict] = {}
        for name in spec.get("shorts") or []:
            short_path = path.parent / f"{name}.yaml"
            if not short_path.exists():
                self.out.error(file, f"shorts: the short « {name} » has no file content/trial/{name}.yaml")
                continue
            shorts[name] = self.short(short_path)
        if get(spec, "title.ar"):
            self.wording(file, get(spec, "title.ar"), "series title")
        return spec, shorts

    # -- a film
    def film(self, path: Path) -> tuple[dict, dict]:
        file = self.repo.rel(path)
        spec = yaml.safe_load(path.read_text(encoding="utf-8"))
        if "chapters" not in spec and "shorts" in spec:
            return self.series(path, spec)
        self.required(file, spec, ["id", "title", "text", "chapters", "thumbnail.panels", "publish.title",
                                   "publish.series", "publish.hashtags", "publish.narration"])
        shorts: dict[str, dict] = {}
        for name in get(spec, "thumbnail.panels") or []:
            short_path = path.parent / f"{name}.yaml"
            if not short_path.exists():
                self.out.error(file, f"thumbnail.panels: the short « {name} » has no file content/trial/{name}.yaml")
                continue
            shorts[name] = self.short(short_path)
        self.delivered = bool(spec.get("validated"))      # after the shorts: each sets it for itself
        hadiths, own = {}, []
        for chapter in spec.get("chapters") or []:
            for seg in chapter.get("segments") or []:
                if "verse" in seg:
                    self.quoted(file, seg["verse"], "verse")
                if "reading" in seg:
                    src = self.quoted(file, seg["reading"], "reading", seg.get("part"))
                    if src:     # the whole hadith, even when only a part is read
                        add_reading(hadiths, self.repo.sources[seg["reading"]], seg["reading"])
        for chapter in spec.get("chapters") or []:
            title = chapter.get("title") or {}
            if not title.get("ar") or not title.get("en"):
                self.out.error(file, f"chapter « {chapter.get('id')} » has no title.ar / title.en")
            else:
                self.wording(file, title["ar"], f"chapter title « {chapter.get('id')} »")
            for seg in chapter.get("segments") or []:
                where = f"chapter {chapter.get('id')}"
                if seg.get("subscribe") and "reuse" not in seg and "narration" not in seg:
                    self.out.error(file, f"{where}: `subscribe: true` on a segment that is not a narration or a reuse: {seg_name(seg)}")
                if "reuse" in seg:
                    self.reuse(file, where, seg, shorts)
                elif "narration" in seg:
                    self.narration_lines(file, seg.get("lines") or [], f"{where}, narration {seg['narration']}", hadiths)
                    own += seg.get("lines") or []
        self.voice_text(file, spec, own, any_order=True)
        for label, text in (("film title", get(spec, "title.ar")), ("thumbnail title", get(spec, "thumbnail.title")),
                            ("thumbnail tag", get(spec, "thumbnail.tag")), ("title", get(spec, "publish.title.ar")),
                            ("youtube title", get(spec, "publish.youtube_title.ar")),
                            ("description", get(spec, "publish.description.ar")), ("hook", get(spec, "publish.hook.ar"))):
            if text:
                self.wording(file, text, label)
        self.thumbnail_options(file, spec)
        self.title_length(file, get(spec, "publish.title"), "film")
        seconds = self.estimate_film(spec, shorts)
        if seconds > MAX_FILM:
            self.out.warn(file, f"estimated {stamp(seconds)}, over {stamp(MAX_FILM)}: the film lasts under 10 minutes")
        self.validation(file, spec)
        return spec, shorts

    def thumbnail_options(self, file: str, spec: dict) -> None:
        """`thumbnail.options` (the dedicated thumbnails, TrialThumbFrame, 2026-11-21): a name, a scene drawn for the thumbnail
        (`art`, ThumbArt.tsx: the owner's choice, « entièrement dessinée ») or a moment of the film (`at`), two lines of hook, a
        tag, a place, `face: sketch` for the hook in the letters of the sketch titles; `thumbnail.use`: the option YouTube gets, once the owner chose it. The lines are the owner's titles, not
        citations: only the refused wording applies."""
        options = get(spec, "thumbnail.options")
        if options is None:
            return
        if not isinstance(options, list):
            self.out.error(file, "thumbnail.options: a list of {name, at, lines, tag, place}")
            return
        names: set[str] = set()
        for n, option in enumerate(options, 1):
            where = f"thumbnail.options[{n}]"
            if not isinstance(option, dict):
                self.out.error(file, f"{where}: {{name, at, lines, tag, place}} expected")
                continue
            name = option.get("name")
            if not isinstance(name, str) or not re.fullmatch(r"[a-z0-9-]+", name):
                self.out.error(file, f"{where}: `name` is lowercase letters, digits and hyphens")
            elif name in names:
                self.out.error(file, f"{where}: the name « {name} » is used twice")
            names.add(str(name))
            at, art = option.get("at"), option.get("art")
            if (at is None) == (art is None):
                self.out.error(file, f"{where}: one of `art` (a scene drawn for the thumbnail) or `at` (a moment of the film), not both")
            elif art is not None:
                if art not in THUMB_ART:
                    self.out.error(file, f"{where}: `art` « {art} » is not drawn in video/src/trial/ThumbArt.tsx ({', '.join(sorted(THUMB_ART))})")
            elif isinstance(at, bool) or not (isinstance(at, (int, float)) and at >= 0 or isinstance(at, str) and re.fullmatch(r"\d+(:\d{1,2}){1,2}", at)):
                self.out.error(file, f"{where}: `at` is a time of the film (\"5:40\" or seconds), not {at!r}")
            lines = option.get("lines")
            if not (isinstance(lines, list) and len(lines) == 2 and all(isinstance(l, str) and l.strip() for l in lines)):
                self.out.error(file, f"{where}: `lines` is two lines of text")
            else:
                for l in lines:
                    self.wording(file, l, f"{where} line")
            if not option.get("tag"):
                self.out.error(file, f"{where}: missing `tag`")
            else:
                self.wording(file, option["tag"], f"{where} tag")
            if option.get("place") not in ("top", "left", "right"):
                self.out.error(file, f"{where}: `place` is top, left or right, not {option.get('place')!r}")
            brightness = option.get("brightness")
            if brightness is not None and not (isinstance(brightness, (int, float)) and not isinstance(brightness, bool) and 0.3 <= brightness <= 2):
                self.out.error(file, f"{where}: `brightness` is a number between 0.3 and 2")
            if option.get("face") not in (None, "sketch"):
                self.out.error(file, f"{where}: `face` is sketch (the letters of the sketch titles) or nothing, not {option.get('face')!r}")
            unknown = set(option) - {"name", "at", "art", "lines", "tag", "place", "brightness", "file", "face"}
            if unknown:
                self.out.error(file, f"{where}: unknown field(s) {', '.join(sorted(unknown))}")
        use = get(spec, "thumbnail.use")
        if use is not None and use not in names:
            self.out.error(file, f"thumbnail.use: « {use} » is not one of thumbnail.options ({', '.join(sorted(names))})")

    def reuse(self, file: str, where: str, seg: dict, shorts: dict) -> None:
        name, _, part = str(seg["reuse"]).partition(".")
        short = shorts.get(name)
        if short is None:
            self.out.error(file, f"{where}: reuse « {seg['reuse']} »: « {name} » is not one of the shorts of thumbnail.panels")
            return
        lines = next((s.get("lines") or [] for s in short.get("segments") or [] if s.get("narration") == part), None)
        if lines is None:
            self.out.error(file, f"{where}: reuse « {seg['reuse']} »: the short {name} has no narration « {part} »")
            return
        if "lines" in seg:
            picked = seg["lines"]
            if not isinstance(picked, list) or not picked or any(not isinstance(i, int) or not 0 <= i < len(lines) for i in picked):
                self.out.error(file, f"{where}: reuse « {seg['reuse']} »: `lines: {picked}` out of range (the narration has {len(lines)} lines)")
            elif picked != list(range(picked[0], picked[0] + len(picked))):
                self.out.error(file, f"{where}: reuse « {seg['reuse']} »: `lines: {picked}` are not consecutive")

    def estimate_film(self, spec: dict, shorts: dict) -> float:
        t = script.LEAD
        for chapter in spec.get("chapters") or []:
            for seg in chapter.get("segments") or []:
                if "reuse" in seg:
                    name, _, part = str(seg["reuse"]).partition(".")
                    lines = next((s.get("lines") or [] for s in (shorts.get(name) or {}).get("segments") or [] if s.get("narration") == part), [])
                    if isinstance(seg.get("lines"), list) and all(isinstance(i, int) and 0 <= i < len(lines) for i in seg["lines"]):
                        lines = [lines[i] for i in seg["lines"]]
                    t += script.spoken(lines) + script.GAP
                else:
                    t += self.seconds_of(seg) + script.GAP
        return t - script.GAP + (spec.get("outro") or 0)


def seg_name(seg: dict) -> str:
    return next((f"{k}: {v}" for k, v in seg.items() if k in ("verse", "verses", "reading", "card", "narration", "pause", "reuse")), "?") + (f" (part {seg['part']})" if seg.get("part") else "")


# ---- Main -----------------------------------------------------------------------------------------------------

def films_of(repo: Repo) -> list[Path]:
    out = []
    for path in sorted((repo.content / "trial").glob("*.yaml")):
        data = yaml.safe_load(path.read_text(encoding="utf-8"))
        if isinstance(data, dict) and ("chapters" in data or "shorts" in data):
            out.append(path)
    return out


def main() -> int:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    which = p.add_mutually_exclusive_group()
    which.add_argument("--film", help="the film's id (content/trial/<id>.yaml)")
    which.add_argument("--all", action="store_true", help="every film of content/trial/ with its shorts (default)")
    p.add_argument("--draft", action="store_true", help="a reading not found yet is a warning")
    p.add_argument("--root", type=Path, default=REPO, help="the directory that holds content/ (default: this repository)")
    args = p.parse_args()
    repo = Repo(args.root.resolve())
    paths = [repo.content / "trial" / f"{args.film}.yaml"] if args.film else films_of(repo)
    if args.film and not paths[0].exists():
        sys.exit(f"error: content/trial/{args.film}.yaml does not exist")
    total_errors = 0
    for path in paths:
        out = Findings()
        checker = Checker(repo, out, args.draft)
        spec, shorts = checker.film(path)
        if checker.unvalidated:
            out.warn(repo.rel(path), "quoted and not validated yet: " + ", ".join(checker.unvalidated))
        for level, file, what in out.items:
            print(f"{level} {file}: {what}")
        kind = "film" if "chapters" in spec else "series"
        print(f"{kind} {spec.get('id', path.stem)}: {len(shorts)} short(s), {out.count('error')} error(s), {out.count('warning')} warning(s)")
        total_errors += out.count("error")
    print("\nTo check by eye (no code can):")
    for item in TO_CHECK_BY_EYE:
        print(f"  - {item}")
    return 1 if total_errors else 0


if __name__ == "__main__":
    sys.exit(main())

#!/usr/bin/env python3
"""Where each phrase of a known text starts in ONE take that says many lines (docs/retention.md).

Why: the free tier of Gemini TTS gives 10 requests a day, so a whole short or a whole chapter of a film
is said in one request, and that one take has to be cut back into its lines. Counting its longest pauses
works for five lines and breaks at thirty (a voice that does not pause at one « … » shifts all the
rest). Here Whisper hears the take (every word with its time), the text and what was heard are aligned
letter by letter (difflib), so a word heard differently, or two words heard as one, does not shift the
others; each phrase then starts at the end of the pause before its first word.

It also says what is worth a retake: a phrase whose letters were mostly not heard. Every such line goes
into ONE correction request, never one request each.

  uv run --with faster-whisper==1.1.1 --with numpy tools/audio/align.py TAKE TEXT.txt
    TEXT.txt: the lines said, one per line (a first line « # style: … » is skipped), as given to the voice
"""
from __future__ import annotations

import argparse
import difflib
import re
import subprocess
import sys
from dataclasses import dataclass
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

PHRASE_CUT = re.compile(r"(?<=[،,….!?؟:])\s+")   # a phrase ends after « ، … . ! ؟ : », as on the cards
HEARD_ENOUGH = 0.6                                # under this share of its letters, a phrase is listed


@dataclass
class Phrase:
    text: str
    start: float                 # where it starts in the take (end of the pause before it)
    pause: tuple[float, float] | None   # the pause before it (None: said without a pause, or the first)
    heard: float                 # share of its letters Whisper heard
    said: str                    # what Whisper heard there


# Where a pause is looked for when nothing under the usual floor is found between two words.
LOUDER_FLOORS = ("-34dB", "-30dB", "-26dB")


def silences(path: Path, floor: str = "-38dB", least: float = 0.12) -> list[tuple[float, float]]:
    log = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(path), "-af", f"silencedetect=noise={floor}:d={least}",
                          "-f", "null", "-"], capture_output=True, text=True).stderr
    starts = [float(x) for x in re.findall(r"silence_start: (-?[\d.]+)", log)]
    ends = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", log)]
    return [(max(0.0, a), b) for a, b in zip(starts, ends)]


def words_of(path: Path, lang: str = "ar") -> list[tuple[str, float, float]]:
    """Every word Whisper hears in the take, with its start and end (`lang`: the language said)."""
    import listen
    samples, _ = listen.load(str(path))
    return [(w.word.strip(), float(w.start), float(w.end))
            for seg in listen.transcribe(samples, words=True, language=lang) for w in seg.words]


def phrases_of(lines: list[str]) -> list[str]:
    return [ph for line in lines for ph in PHRASE_CUT.split(line.strip()) if ph]


def align(phrases: list[str], words: list[tuple[str, float, float]], quiet: list[tuple[float, float]],
          louder: list[list[tuple[float, float]]] | None = None, before_its_word: bool = False) -> list[Phrase]:
    import listen
    letters = lambda text: "".join(listen.plain(text)).lower()      # lower: an English take (Whisper's capitals)
    wanted, begins = "", []
    for ph in phrases:
        begins.append(len(wanted))
        wanted += letters(ph)
    heard, owner = "", []                       # the letters heard, and the word each belongs to
    for i, (word, _, _) in enumerate(words):
        got = letters(word)
        heard += got
        owner += [i] * len(got)
    to_heard: dict[int, int] = {}
    for a, b, n in difflib.SequenceMatcher(None, wanted, heard, autojunk=False).get_matching_blocks():
        for k in range(n):
            to_heard[a + k] = b + k

    # Which phrase each word heard belongs to: the one that has most of its letters. Whisper heard « قده » for
    # « قدها » (`stone`, 2026-11-13): the « ا » left over was matched with the first letter of the next word,
    # « التالتة », which then counted as said by the phrase before, and « التالتة: » took the start of the phrase
    # after it: the cut before its segment would have clipped it.
    letters_of: dict[tuple[int, int], int] = {}
    for k in range(len(phrases)):
        for i in range(begins[k], begins[k + 1] if k + 1 < len(phrases) else len(wanted)):
            if i in to_heard:
                key = (owner[to_heard[i]], k)
                letters_of[key] = letters_of.get(key, 0) + 1
    holder: dict[int, int] = {}
    for (word, k), n in sorted(letters_of.items()):
        if n > letters_of.get((word, holder.get(word, -1)), 0):
            holder[word] = k

    out: list[Phrase] = []
    last_word = -1                              # last word heard of the phrase before
    for k, ph in enumerate(phrases):
        begin, end = begins[k], begins[k + 1] if k + 1 < len(phrases) else len(wanted)
        matched = [i for i in range(begin, end) if i in to_heard]
        if not matched:                         # nothing of it was heard: it starts where the last one stopped
            first = min(last_word + 1, len(words) - 1)
            out.append(Phrase(ph, words[first][1] if words else 0.0, None, 0.0, ""))
            continue
        first, final = owner[to_heard[matched[0]]], owner[to_heard[matched[-1]]]
        if before_its_word:                     # its own words: those it has most of the letters of
            own = [owner[to_heard[i]] for i in matched if holder.get(owner[to_heard[i]]) == k]
            if own:
                first, final = own[0], own[-1]
        # Its first letters heard as something else: the words between the phrase before and this match are its start.
        if matched[0] > begin and first > last_word + 1:
            first = last_word + 1
        first = max(first, min(last_word + 1, len(words) - 1)) if first <= last_word else first
        t = words[first][1]
        before = words[first - 1][2] if first > 0 else 0.0
        # The pause between the word before and this one: the longest silence that overlaps that gap, and
        # that starts after the word before did (a phrase said straight after a one-word question, « السر؟ »,
        # must not take the pause that came before the question).
        said_before = words[first - 1][1] + 0.05 if first > 0 else 0.0
        # And it ends before the phrase's first word does: a one-word phrase (« شكرًا. ») whose start Whisper
        # hears late was given the long pause AFTER it, and appeared on screen once the voice had said it.
        its_word_ends = words[first][2] if before_its_word else float("inf")
        around = [(a, b) for a, b in quiet if b > before - 0.25 and a < t + 0.3 and a >= said_before and (k > 0 or a <= 0.05)
                  and b < its_word_ends]
        # No silence there: the voice breathes in the pause, and a levelled take lifts that breath over the
        # floor. The pause is then looked for at higher floors (the quiet stretch between two words, not
        # silence), still after the word before; without it the cut falls on Whisper's word boundary, which
        # puts a pause inside the next word (« قال: » clipped before « بس فيه… », the du'a film).
        for level in louder or []:
            if around or k == 0:
                break
            around = [(a, b) for a, b in level if b > before - 0.1 and a < t + 0.3 and a >= said_before and b < its_word_ends]
        if k == 0:
            around = [(a, b) for a, b in quiet if a <= 0.05]
        pause = max(around, key=lambda g: g[1] - g[0]) if around else None
        # A pause is the pause before one phrase only: « نقول: ده تعبي… » said in one breath gave both phrases the
        # pause before « نقول », and the second one the same second as the first.
        if before_its_word and pause and out and out[-1].pause == pause:
            pause = None
        start = pause[1] if pause else max(0.0, t - 0.05)
        if k == 0 and pause is None:
            start = 0.0
        out.append(Phrase(ph, round(start, 3), pause if k > 0 else None, round(len(matched) / max(1, end - begin), 2),
                          " ".join(w for w, _, _ in words[first:final + 1])))
        last_word = max(last_word, final)
    for k in range(1, len(out)):                # never backwards
        if out[k].start < out[k - 1].start:
            out[k].start, out[k].pause = out[k - 1].start, None
    return out


def unwritten(phrases: list[str], words: list[tuple[str, float, float]], least: int = 2, lang: str = "ar") -> list[tuple[float, float, str]]:
    """Runs of words the voice said that no line of the text holds: at least `least` words in a row, each with
    under half of its letters found in the text. 2026-11-30, the take of `saay`: after « بس ربنا قال: » Gemini
    went on and said 53:39 itself, which the text did not hold; every phrase was found, so nothing showed it.
    The voice never says the Quran: such a run is cut out of the take, or the take is asked for again."""
    import listen
    letters = lambda text: "".join(listen.plain(text)).lower()
    # « ﷺ » is one sign in the text and four words in the voice (2026-12-02: every take that names the Prophet ﷺ was
    # reported as saying something outside its text).
    # In English the voice says it either way (« peace be upon him », « Sallallahu Alaihi Wasallam »): both are its words.
    blessing = " صلى الله عليه وسلم " if lang == "ar" else " peace be upon him sallallahu alaihi wasallam "
    wanted = "".join(letters(ph.replace("ﷺ", blessing)) for ph in phrases)
    heard, owner = "", []
    for i, (word, _, _) in enumerate(words):
        got = letters(word)
        heard += got
        owner += [i] * len(got)
    found = [0] * len(words)
    for _, b, n in difflib.SequenceMatcher(None, wanted, heard, autojunk=False).get_matching_blocks():
        for k in range(b, b + n):
            found[owner[k]] += 1
    alien = [len(letters(w)) > 0 and found[i] < len(letters(w)) / 2 for i, (w, _, _) in enumerate(words)]
    runs, i = [], 0
    while i < len(words):
        if not alien[i]:
            i += 1
            continue
        j = i
        while j + 1 < len(words) and alien[j + 1]:
            j += 1
        if j - i + 1 >= least:
            runs.append((words[i][1], words[j][2], " ".join(w for w, _, _ in words[i:j + 1])))
        i = j + 1
    return runs


def phrases_in_take(take: Path, lines: list[str], louder: bool = True, lang: str = "ar",
                    words: list[tuple[str, float, float]] | None = None) -> list[Phrase]:
    """`louder` False: the rule before 2026-11-11 (a pause is a silence under the usual floor, or there is none; it
    may end after the phrase's first word, and serve two phrases), for a take whose videos the owner validated
    with it. `lang`: the language of the take (ar; en for the TikTok channel's English narration)."""
    return align(phrases_of(lines), words if words is not None else words_of(take, lang), silences(take), [silences(take, floor) for floor in LOUDER_FLOORS] if louder else None,
                 before_its_word=louder)


def report(found: list[Phrase]) -> int:
    weak = 0
    for p in found:
        mark = "  " if p.heard >= HEARD_ENOUGH else "!!"
        weak += p.heard < HEARD_ENOUGH
        pause = f"pause {p.pause[1] - p.pause[0]:.2f}" if p.pause else "no pause "
        print(f"{mark} {p.start:7.2f}  {pause}  {p.heard:4.0%}  {p.text}" + (f"   [heard: {p.said}]" if p.heard < 1 else ""))
    return weak


def main() -> int:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("take", type=Path)
    p.add_argument("text", type=Path)
    p.add_argument("--lang", default="ar", help="the language the take says (en: the TikTok channel)")
    args = p.parse_args()
    lines = [l.strip() for l in args.text.read_text(encoding="utf-8").splitlines() if l.strip() and not l.startswith("#")]
    heard = words_of(args.take, args.lang)
    weak = report(phrases_in_take(args.take, lines, lang=args.lang, words=heard))
    if weak:
        print(f"{weak} phrase(s) mostly not heard (!!): listen, and put every line to redo in ONE correction request")
    extra = unwritten(phrases_of(lines), heard, lang=args.lang)
    for a, b, said in extra:
        print(f"!! {a:7.2f} to {b:.2f}  said, and in no line of the text: {said}")
    if extra:
        print("words said outside the text (!!): a verse said by the voice is cut out of the take, never used")
    return 1 if weak or extra else 0


if __name__ == "__main__":
    sys.exit(main())

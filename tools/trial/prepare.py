#!/usr/bin/env python3
"""Prepare the trial short of content/trial/<id>.yaml for one narration voice (docs/retention.md).

Writes video/public/trial/<id>-<voice>.json (the timeline the composition Trial916 plays) and copies the
audio beside it. Session only: the narration takes come from the release voice-test-latest (Gemini, by
the workflow voice-test), the clip from Pixabay (key of the environment). Verses and hadiths come from the
registry (tools/trial/sources.py: texts, the reciter's cut, the reader's recording), or, when the file names an
old episode in `verses` (the first film), from that episode already prepared here (npm run data,
tools/audio/build.py).

  cd video && npm run data && cd ..                                     # the verses, from the registry
  python3 tools/audio/build.py --episode khidr --require-committed --tts-python /bin/false && (cd video && npm run data)
  python3 tools/trial/clip.py --trial boat --out <dir>/sea.mp4            # the clip of the trial (PIXABAY_API_KEY)
  # the narration: workflow voice-test, gemini_voices "D=Algieba", gemini_texts
  # "content/voice-test/20-trial-boat.txt", voicetut_speakers "none"; then download D-trial-boat.flac
  # from the release voice-test-latest into content/trial/takes/ and commit it: a take that exists is
  # never asked for again (the four takes of voice D are there)
  uv run --with pyyaml --with faster-whisper==1.1.1 --with numpy python3 tools/trial/prepare.py --trial boat --voice D --takes content/trial/takes --clip <dir>/sea.mp4
  cd video && npx remotion render src/index.ts Trial916 out/essai/khidr-short-1-boat.mp4 --concurrency=4 --crf=21 --props='{"trial":"boat","voice":"D","data":null}'
  # TikTok: the same with "platform":"tiktok" in the props (signed with the page's TikTok name)
  # the film, after the three shorts: prepare.py --film --voice D --takes content/trial/takes, then
  # npx remotion render src/index.ts TrialFilm169 out/essai/khidr-film-16x9.mp4 --concurrency=4 --crf=21 --props='{"voice":"D","data":null}'

The ambience under the narration (the trial's `ambience`, tools/trial/ambience.py: a field recording, silent
under each verse) is made here too, <id>-<voice>-ambience.m4a; --no-ambience leaves it out.

A short whose file has `opening` (owner's trial, 2026-11-29, the review of 29 November: the theme shorts lose more than
half their viewers in their first seconds, the trailer opened on a word and was the one video to go further) starts on
the word's screen: a word of a verse of the registry, large (`opening.word`, `opening.index`), « تعرف معناها؟ » and
its English under it, and one of the three questions the narrator recorded for the morning reels' screen (voice D, take
D-trial-reel-hook, `opening.voice`, 1 to 3), which never says the word: it is written, then recited in the short. The
rest of the short is the same timeline, the length of the screen later; never in a cut version.

Before any voice (no request spent): --trial <id> --draft --clip <clip> writes <id>-X.json, the narration
silent and timed from its length, the recitation real; stills of Trial916 then show the script on its scenes.

Covers (proposed): after a draft of each short, `prepare.py --film` writes the film's thumbnail data; then
  npx remotion still TrialCover916 out/<id>-cover.png --frame=45 --props='{"trial":"<id>","voice":"X","data":null}'
  npx remotion still TrialThumb169 out/film-thumbnail.png --frame=45

One narration take per voice holds every line of the short (the free tier of Gemini gives 10 requests a
day): each line is cut into phrases after « … ! ؟ ? . : » as everywhere else, each phrase is found in the
take by its words as Whisper hears them (tools/audio/align.py; --by-pauses: by the longest silences, the
first way, for a few lines only), and the take is cut between its segments, in the pause.

Several voices in one short (`speakers` of the file; the sketches « فيه ناس كده », 2026-12-04): a narration segment
that carries `voice: <label>` is said by a character, from that voice's own take (`speakers.<label>.text`, the take
<label>-<text>.flac, one request per voice); the others stay the narrator's (--voice). Each voice has its own
text, phrases and level; a character's segment also carries `speaker` (the character drawn, `speakers.<label>.who`)
and `mouth`, how open its mouth is on each frame while it speaks (the level of its voice, 30 a second).
"""
from __future__ import annotations

import argparse
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parents[2]
PUBLIC = ROOT / "video" / "public"
GAP = 0.35          # seconds of the scene alone between two segments
LEAD = 0.5          # before the first word, the picture is already there
TAIL = 1.2          # after the last word
ON_CARD_LEAD = 0.6  # a narration said over a hadith's card (`on_card`): the card alone before the voice starts,
ON_CARD_TAIL = 1.0  # and after it ends
LEVEL = "loudnorm=I=-16:TP=-1.9:LRA=11"
PHRASE_CUT = re.compile(r"(?<=[،,….!?؟:])\s+")
MARKS = re.compile("[ً-ْٰـ]")
PAUSE = 0.5         # most silence kept inside a line, at a « … » (the Gemini voices hold up to 1.5 s there)
PAUSE_LINES = 0.7   # and between two lines of the same segment
DRAFT_PACE = 10.0   # letters a second while speaking: the Gemini voices D and E (189 letters and 12 pauses in 24 to 27 s)
DRAFT_PACES = {"en": 13.0}   # an English narration (the TikTok channel): about 2.6 words a second
HOOK_TEXT = "109-trial-reel-hook"   # the three questions of the word's screen, voice D (one request, validated 2026-11-23)
OPEN_BEFORE = 0.35  # the word alone, before the voice asks
OPEN_AFTER = 0.35   # after the question, before the short's own first second (LEAD) starts
QUESTION = {"ar": "تعرف معناها؟", "en": "Do you know what this word means?"}   # the screen's lines, as on the reels' screen
FPS = 30            # the videos' frames a second: a character's `mouth` has one value per frame


def run(*cmd: str) -> str:
    done = subprocess.run(cmd, capture_output=True, text=True)
    if done.returncode:
        sys.exit(f"error: {' '.join(cmd[:3])}…: {done.stderr[-400:]}")
    return done.stderr + done.stdout


def seconds(path: Path) -> float:
    return float(run("ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)).strip())


def silences(path: Path, floor: str = "-38dB", least: float = 0.12) -> list[tuple[float, float]]:
    log = run("ffmpeg", "-hide_banner", "-nostats", "-i", str(path), "-af", f"silencedetect=noise={floor}:d={least}", "-f", "null", "-")
    starts = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", log)]
    ends = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", log)]
    return list(zip(starts, ends))


def sound_at(made: dict, at) -> float:
    """When a sound of a segment plays (`sfx` of its file): `at` seconds after the segment `made` starts (before it
    when negative: the ring that opens a short), or « phrase N » (the N-th phrase of its lines, said or written), or
    « phrase N +0.3 » (that long after it, « -0.3 » before). A short and the film count the same way."""
    if isinstance(at, str):
        said = [ph for line in made.get("lines", []) for ph in line["phrases"]]
        words = at.split()
        if words[0] != "phrase" or len(words) not in (2, 3) or not 0 <= int(words[1]) < len(said):
            sys.exit(f"error: a sound at « {at} »: « phrase N » or « phrase N +0.3 », N from 0 to {len(said) - 1}")
        return made["start"] + said[int(words[1])]["start"] + (float(words[2]) if len(words) == 3 else 0.0)
    return made["start"] + at


def pauses(path: Path, count: int) -> list[tuple[float, float]]:
    """The `count` longest pauses inside a take, in order: the pauses between its phrases."""
    total = seconds(path)
    inner = [(a, b) for a, b in silences(path) if a > 0.05 and b < total - 0.05]
    if len(inner) < count:
        sys.exit(f"error: {path.name}: {len(inner)} pauses for {count + 1} phrases; listen to the take")
    return sorted(sorted(inner, key=lambda g: g[1] - g[0], reverse=True)[:count])


def letters(text: str) -> int:
    return len(re.sub(r"[^\w]", "", MARKS.sub("", text)))


def rule_of(spec: dict) -> int:
    """The rule a short or a film is prepared with: how its phrases are found in the take (`place`) and how loud
    its narration plays (`trim`). A film the owner validated keeps the rule it was validated with, so that its
    videos come out the same: the first film (the files that still name an old episode in `verses`) rule 2, the
    du'a rule 3 (`rule: 3` in its files). Everything after: rule 4."""
    return int(spec["rule"]) if spec.get("rule") else 2 if spec.get("verses") else 4


def trim(whole: Path | None, rule: int) -> float:
    """The decibels to add to what is cut from the levelled take `whole`, so that the narration plays at the
    loudness the recitation plays at. One-pass loudnorm lands under its target: by 0 to 1.9 dB on the twelve
    takes measured on 2026-11-11 (the first short of Dhul-Qarnayn at -17.9 LUFS, its voice two decibels under
    its verses). Since rule 4. The take itself is not changed: the phrases are found in it as before."""
    if whole is None or rule < 4:
        return 0.0
    sys.path.insert(0, str(ROOT / "tools" / "audio"))
    import build
    measured = build.loudness(whole)
    gain = 0.0 if measured is None else round(build.LEVEL["lufs"] - measured, 2)
    print(f"narration level: {whole.name} at {measured} LUFS after loudnorm, {gain:+.2f} dB on its segments")
    return gain


def place(lines: list[str], whole: Path | None, by_pauses: bool = False, rule: int = 3,
          lang: str = "ar") -> tuple[list[float], list, float]:
    """Where each phrase of `lines` starts in the levelled take `whole`, the pause before each one (None: none
    found, or the first phrase) and where the take ends. `whole` None: no voice yet, a draft timed from the
    length of the phrases. `rule` 2: how a pause was found until 2026-11-11 (a silence, or none); 3: when there
    is no silence between two words, the quiet stretch at a higher floor (a breath lifted by the levelling); a
    pause ends before the phrase's first word does and is the pause of one phrase only (added the same day: it
    moves no phrase of the du'a, checked on its four levelled takes). A file the owner validated keeps the rule it
    was validated with (`rule_of`), so its videos come out the same."""
    phrases = [ph for l in lines for ph in PHRASE_CUT.split(l.strip())]
    if whole is None:
        # Each phrase lasts what its letters take at the pace of the Gemini voices and is followed by a pause,
        # longer at the end of a line.
        line_ends, n = set(), 0
        for l in lines:
            n += len(PHRASE_CUT.split(l.strip()))
            line_ends.add(n - 1)
        starts, after, at = [], [], 0.1
        for i, ph in enumerate(phrases):
            starts.append(round(at, 2))
            stop = at + max(0.5, letters(ph) / DRAFT_PACES.get(lang, DRAFT_PACE))
            at = stop + (0.7 if i in line_ends else 0.45)
            after.append((round(stop, 2), round(at, 2)))
        return starts, [None] + after[:-1], after[-1][0] + 0.2
    if by_pauses:
        # The first way (five lines): the longest pauses of the take, in order. A voice that does not pause
        # at one « … » shifts every phrase after it.
        found = pauses(whole, len(phrases) - 1)
        lead = next((b for a, b in silences(whole) if a <= 0.05), 0.0)
        return [lead] + [b for _, b in found], [None] + found, seconds(whole)
    # Whisper hears the take and each phrase is found by its words (tools/audio/align.py): what makes one
    # request for thirty phrases, or for a chapter, safe to cut. Kept beside the take: Whisper is slow.
    kept = whole.with_suffix(".align.json")
    stamp = f"{min(rule, 3)}:{whole.stat().st_size}:{'|'.join(lines)}" + (f":{lang}" if lang != "ar" else "")   # 2: the pause before a phrase starts after the word before it; 3: see above (rule 4 finds the phrases as rule 3 does)
    if kept.is_file() and (old := json.loads(kept.read_text(encoding="utf-8"))).get("stamp") == stamp:
        return old["starts"], [tuple(g) if g else None for g in old["gaps"]], old["end"]
    sys.path.insert(0, str(ROOT / "tools" / "audio"))
    import align
    heard = align.phrases_in_take(whole, lines, louder=rule >= 3, lang=lang)
    if [h.text for h in heard] != phrases:
        sys.exit(f"error: {whole.name}: the phrases of the take and of the text differ")
    weak = align.report(heard)
    if weak:
        print(f"warning: {whole.name}: {weak} phrase(s) mostly not heard (!!): listen before rendering; lines to redo go in ONE request")
    starts, gaps, end = [h.start for h in heard], [h.pause for h in heard], seconds(whole)
    kept.write_text(json.dumps({"stamp": stamp, "starts": starts, "gaps": gaps, "end": end}), encoding="utf-8")
    return starts, gaps, end


def by_hand(starts: list[float], gaps: list, end: float, asked: dict, quiet: list[tuple[float, float]],
            phrases: list[str], name: str) -> tuple[list[float], list]:
    """The pauses set by hand in one take (`pauses.<voice text>` of a short: `{ <phrase, counted from 1>: [start,
    end] }`, in seconds of the take, read at the envelope: `tools/audio/listen.py --envelope`). For a phrase Whisper
    puts at the wrong second: in a take of one line and three seconds, a word drawn out before a « … » is timed short
    and the next phrase is given its tail (« وإنت… مرتبك كام؟ », 2026-12-06: the punchline was written on screen 1.3 s
    before the voice said it, and no pause was found before it). The phrase then starts at the end of that pause. It is
    refused when the stretch is not quiet in this take (`quiet`: its silences at the highest floor), which is what a
    new take of the same text gives: the pause is then read again, or the setting removed."""
    starts, gaps = list(starts), list(gaps)
    for n, span in sorted(asked.items()):
        if not (isinstance(n, int) and 2 <= n <= len(starts)):
            sys.exit(f"error: pauses.{name}.{n}: the take says {len(starts)} phrase(s); a pause is set before phrase 2 or later")
        a, b = float(span[0]), float(span[1])
        if not any(x <= a + 0.05 and b - 0.05 <= y for x, y in quiet):
            sys.exit(f"error: pauses.{name}.{n}: {a}-{b} s is not a pause of this take (a new take? read its envelope again)")
        if not (starts[n - 2] < b < (starts[n] if n < len(starts) else end)):
            sys.exit(f"error: pauses.{name}.{n}: {a}-{b} s is not between the phrase before and the one after")
        starts[n - 1], gaps[n - 1] = round(b, 3), (a, b)
        print(f"pause set by hand before « {phrases[n - 1]} »: {a:.2f}-{b:.2f} s of {name}")
    return starts, gaps


def cut(starts: list[float], gaps: list, end: float, first: int, after: int, what: str = "") -> tuple[float, float]:
    """Where to cut the phrases [first, after) out of a take: 0.15 s of the pause before the first word is
    kept, and 0.25 s of the one after the last."""
    if first == 0:
        begin = max(0.0, starts[0] - 0.08)
    elif gaps[first]:
        begin = max((gaps[first][0] + gaps[first][1]) / 2, gaps[first][1] - 0.15)
    else:
        begin = max(0.0, starts[first] - 0.03)
        print(f"warning: no pause before « {what} »: the cut before it may clip a word, listen")
    if after >= len(starts):
        stop = end
    elif gaps[after]:
        stop = min((gaps[after][0] + gaps[after][1]) / 2, gaps[after][0] + 0.25)
    else:
        stop = max(begin + 0.1, starts[after] - 0.03)
    return begin, stop


def narration(whole: Path | None, starts: list[float], gaps: list, end: float, first: int, lines: list[dict], out: Path,
              gain: float = 0.0) -> dict:
    """The phrases of `lines` (the first one is phrase `first` of the take) as a narration segment, its audio
    cut into `out` (`whole` None: a draft, no audio). The pauses of the voice are tightened: no more than PAUSE
    of silence at a « … », PAUSE_LINES between two lines; what is removed is the middle of the pause, so the
    end of a word and the attack of the next one are left alone. `gain`: decibels added to the cut (`trim`),
    with the limiter of the recitations for the few peaks it pushes over the ceiling."""
    parts = [PHRASE_CUT.split(l["ar"].strip()) for l in lines]
    after = first + sum(len(x) for x in parts)
    begin, stop = cut(starts, gaps, end, first, after, parts[0][0])
    line_firsts, k = set(), first
    for x in parts:
        line_firsts.add(k)
        k += len(x)
    removed, shift, rel = [], 0.0, []
    for k in range(first, after):
        if k > first and gaps[k]:
            a, b = gaps[k]
            most = PAUSE_LINES if k in line_firsts else PAUSE
            if b - a > most:
                removed.append((a + most * 0.4, b - most * 0.6))
                shift += (b - a) - most
        rel.append(round(starts[k] - begin - shift, 2))
    length = round(stop - begin - shift, 2)
    if whole is not None:
        keep = f"between(t,{begin:.3f},{stop:.3f})" + (f"*not({'+'.join(f'between(t,{x:.3f},{y:.3f})' for x, y in removed)})" if removed else "")
        run("ffmpeg", "-y", "-loglevel", "error", "-i", str(whole), "-af",
            f"asetnsamples=n=240,aselect='{keep}',asetpts=N/SR/TB,"
            + (f"volume={gain:.2f}dB,alimiter=limit=0.8:attack=5:release=50:level=0:latency=1," if gain else "")
            + f"afade=t=in:d=0.02,afade=t=out:st={max(0.0, length - 0.05):.3f}:d=0.05", str(out))
    made, k = [], 0
    for line, x in zip(lines, parts):
        made.append({"ar": line["ar"], "en": line["en"], "phrases": [{"text": ph, "start": rel[k + i]} for i, ph in enumerate(x)]})
        k += len(x)
    for i, line in enumerate(made):               # a line stays until the next one starts
        line["end"] = made[i + 1]["phrases"][0]["start"] if i + 1 < len(made) else length
    return {"kind": "narration", "seconds": length, "file": None if whole is None else f"trial/{out.name}", "lines": made}


def mouth(wav: Path | None, made: dict) -> list[float]:
    """How open the mouth of the character who says `made` is on each frame of it, 0 (closed) to 1: the level of its
    voice in the cut `wav`, against the loudest moments of that same cut, opened at once and closed over a few frames.
    No voice yet (a draft): the mouth flaps while each phrase is written, so that stills show who speaks."""
    frames = max(1, round(made["seconds"] * FPS))
    if wav is None:
        spoken = []
        phrases = [ph for line in made["lines"] for ph in line["phrases"]]
        for i, ph in enumerate(phrases):
            stop = phrases[i + 1]["start"] - 0.3 if i + 1 < len(phrases) else made["seconds"] - 0.2
            spoken.append((ph["start"], max(ph["start"] + 0.3, stop)))
        return [round(0.35 + 0.65 * (f % 6 < 3), 2) if any(a <= f / FPS < b for a, b in spoken) else 0.0 for f in range(frames)]
    import array
    rate = 8000
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", str(wav), "-ac", "1", "-ar", str(rate), "-f", "s16le", "-"],
                         capture_output=True, check=True).stdout
    pcm = array.array("h")
    pcm.frombytes(raw[:len(raw) // 2 * 2])
    levels = []
    for f in range(frames):
        piece = pcm[round(f * rate / FPS):round((f + 1) * rate / FPS)]
        levels.append((sum(x * x for x in piece) / len(piece)) ** 0.5 if piece else 0.0)
    loud = sorted(levels)[int(len(levels) * 0.97)] or 1.0     # wide open on the loudest syllables only, not on every vowel
    out, held = [], 0.0
    for level in levels:
        now = 0.0 if level < 0.1 * loud else min(1.0, level / loud) ** 0.8
        held = max(now, held * 0.55)                    # opens at once, closes over three or four frames
        out.append(round(held if held > 0.05 else 0.0, 2))
    return out


def take_of(takes: Path, voice: str, text: str, out_dir: Path, name: str) -> Path:
    """The take <voice>-<text> of `takes`, levelled into out_dir/<name>-<voice>.wav."""
    stem = f"{voice}-{re.sub(r'^[0-9]+-', '', text)}"
    take = next((f for f in (takes / f"{stem}{ext}" for ext in (".flac", ".wav", ".mp3")) if f.is_file()), None)
    if take is None:
        sys.exit(f"error: no take {stem}.(flac|wav|mp3) in {takes}")
    whole = out_dir / f"{name}-{voice}.wav"
    if not whole.is_file() or whole.stat().st_mtime < take.stat().st_mtime:
        run("ffmpeg", "-y", "-loglevel", "error", "-i", str(take), "-af", LEVEL, "-ar", "48000", "-ac", "1", str(whole))
    return whole


def verse_segment(by_source: dict, source: str, out_dir: Path, episode: str) -> dict:
    scene = by_source.get(source)
    if scene is None:
        sys.exit(f"error: {source} is not recited in the prepared episode {episode}")
    src, media = scene["source"], scene["media"]
    wav = out_dir / f"{source.replace('.', '-')}.wav"
    shutil.copyfile(PUBLIC / media["file"], wav)
    return {"kind": "verse", "seconds": media["seconds"], "file": f"trial/{wav.name}", "reference": src["reference"],
            "text": src["display_ar"], "en": src["display_en"], "words": media["words"],
            "credit": f"{media['credit'].split(': ')[-1]} · {src['translator']}"}


def drop_items(spec: dict, items: list, field: str) -> tuple[set[str], set[tuple[str, int]], set[str]]:
    """What a list of `drop` names: narration segments by name, one line of a narration as `name:i` (0-based), verse
    segments by a source id they recite. An item that matches nothing is an error: a typo must not leave the short as
    long as it was."""
    names = {seg["narration"]: len(seg["lines"]) for seg in spec["segments"] if "narration" in seg}
    ids = {i for seg in spec["segments"] for i in ([seg["verse"]] if "verse" in seg else seg.get("verses") or [])}
    whole, lines, verses = set(), set(), set()
    for item in map(str, items):
        name, _, at = item.rpartition(":")
        if item in names:
            whole.add(item)
        elif name in names and at.isdigit() and int(at) < names[name]:
            lines.add((name, int(at)))
        elif item in ids:
            verses.add(item)
        else:
            sys.exit(f"error: {spec.get('id')}: {field} « {item} » matches no narration, line (name:i) or verse of the file")
    return whole, lines, verses


def parse_drop(spec: dict) -> tuple[set[str], set[tuple[str, int]], set[str]]:
    """What `cut.drop` of a short names: the version for Facebook and Instagram has its own list, validated on its own
    (the owner, 2026-11-20, on Dhul-Qarnayn: « le reste de sa coupe ne change pas »); `drop` does not add to it."""
    items = (spec.get("cut") or {}).get("drop")
    if not items:
        sys.exit(f"error: {spec.get('id')}: --cut needs a `cut: {{drop: [...]}}` in its file")
    return drop_items(spec, items, "cut.drop")


def left_out(spec: dict) -> tuple[set[str], set[tuple[str, int]], set[str]]:
    """What `drop` of a short leaves out of its full version and its TikTok twin (the owner, 2026-11-20, on « آية
    وحكايتها »: « après le verset on parle trop »): lines the take still says, so that the voice text stays the take and
    no voice request is spent, and that these videos do not play. The short version has its own list (`cut.drop`).
    Same grammar."""
    items = spec.get("drop") or []
    return drop_items(spec, items, "drop") if items else (set(), set(), set())


def opened_with(spec: dict, dropped: set[str]) -> list[dict]:
    """The segments of the short version in the order it plays them: the narration segments `cut.open_with` names first,
    in that order, then the others as in the file. The owner on the first try (2026-11-15, « le hook doit partir
    d'abord »): the short version opens on its strongest question. Each segment keeps its own phrases of the take, so
    the order can change without a new voice."""
    names = [str(n) for n in (spec.get("cut") or {}).get("open_with") or []]
    by_name = {seg["narration"]: seg for seg in spec["segments"] if "narration" in seg}
    for name in names:
        if name not in by_name or name in dropped:
            sys.exit(f"error: {spec.get('id')}: cut.open_with « {name} » names no narration segment kept in the short version")
    front = [by_name[n] for n in names]
    return front + [seg for seg in spec["segments"] if all(seg is not f for f in front)]


def kept_runs(lines: list[dict], dropped: set[int]) -> list[tuple[list[dict], int]]:
    """The contiguous runs of lines not in `dropped` (indexes into `lines`), each with the number of phrases that
    come before it in the segment: the phrases of a line are contiguous in the take, so a run is cut from the
    phrase `segment's first + that number`. All lines dropped: no run."""
    runs, k = [], 0
    for i, line in enumerate(lines):
        if i not in dropped:
            if runs and runs[-1][2] == i:
                runs[-1][0].append(line)
                runs[-1][2] = i + 1
            else:
                runs.append([[line], k, i + 1])
        k += len(PHRASE_CUT.split(line["ar"].strip()))
    return [(run, before) for run, before, _ in runs]


def opening_word(spec: dict) -> tuple[str, str]:
    """The word of `opening` and the reference of its verse, taken from the registry, never typed."""
    import sources
    o = spec["opening"]
    src = sources.entry(o["word"])
    if src.get("type") != "ayah":
        sys.exit(f"error: opening: {o['word']} is not a verse of the registry")
    words = src["text_ar"].split()
    index = int(o.get("index", -1))
    if not -len(words) <= index < len(words):
        sys.exit(f"error: opening: {o['word']} has {len(words)} words, no word {index}")
    return words[index], f"{src['ref']['surah']}:{src['ref']['ayah']}"


def opening(spec: dict, args: argparse.Namespace, out_dir: Path) -> dict | None:
    """The word's screen before the short (`opening` of the file), as a segment that starts at 0: the word, the
    question written, and the narrator's question cut out of its take (`file`, OPEN_BEFORE of silence first)."""
    if not spec.get("opening") or args.cut:
        return None
    word, reference = opening_word(spec)
    n = int(spec["opening"].get("voice", 1))
    text = ROOT / "content" / "voice-test" / f"{HOOK_TEXT}.txt"
    asked = [l.strip() for l in text.read_text(encoding="utf-8").splitlines() if l.strip() and not l.startswith("#")]
    if not 1 <= n <= len(asked):
        sys.exit(f"error: opening.voice {n}: {HOOK_TEXT}.txt has {len(asked)} lines")
    first = sum(len(PHRASE_CUT.split(l)) for l in asked[:n - 1])
    line = [{"ar": asked[n - 1], "en": QUESTION["en"]}]
    file = None
    if args.draft:
        made = narration(None, *place([asked[n - 1]], None), 0, line, Path("-"))
    else:
        if args.voice != "D":
            sys.exit(f"error: opening: the question was recorded by voice D only, not {args.voice}")
        whole = take_of(args.takes, "D", HOOK_TEXT, out_dir, f"{args.trial}-opening")
        starts, gaps, end = place(asked, whole, False, rule_of(spec))
        cut_out = out_dir / f"{args.trial}-{args.voice}-opening-cut.wav"
        made = narration(whole, starts, gaps, end, first, line, cut_out, trim(whole, rule_of(spec)))
        padded = out_dir / f"{args.trial}-{args.voice}-opening.wav"
        run("ffmpeg", "-y", "-loglevel", "error", "-i", str(cut_out), "-af", f"adelay={round(OPEN_BEFORE * 1000)}:all=1", str(padded))
        file = f"trial/{padded.name}"
    return {"kind": "opening", "scene": spec["segments"][0]["scene"], "start": 0.0,
            "seconds": round(OPEN_BEFORE + made["seconds"] + OPEN_AFTER, 2), "file": file,
            "word": word, "reference": reference, "question": QUESTION, "voice_at": OPEN_BEFORE}


def main() -> None:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("--trial", default="boat")
    p.add_argument("--voice", help="label of the narration voice (D, E)")
    p.add_argument("--takes", type=Path, help="directory of the narration take <voice>-<text>.flac (or .wav, .mp3)")
    p.add_argument("--clip", type=Path, help="the filmed clip of the trial (not in the repository)")
    p.add_argument("--film", nargs="?", const="film", default=None, metavar="ID",
                   help="the long film content/trial/<ID>.yaml (ID: film when not given), built on the shorts already "
                        "prepared here (tools/trial/film.py): public/trial/<ID>-<voice>.json for TrialFilm169 and "
                        "<ID>.json, its YouTube thumbnail (TrialThumb169); with --draft, or --voice and --takes")
    p.add_argument("--episode", help="prepared episode the verses come from (default: `verses` of the trial)")
    p.add_argument("--draft", action="store_true",
                   help="no voice yet: the narration is silent and timed from its length (voice label X), to look at the "
                        "scenes and the script on stills before any request is spent")
    p.add_argument("--no-ambience", action="store_true", help="no bed under the narration (the trial's `ambience`)")
    p.add_argument("--picture", action="append", metavar="NAME=CLIP",
                   help="with --film: the clip of one of the film's own pictures (`pictures` of its file), once per picture")
    p.add_argument("--cut", action="store_true",
                   help="the short version for Facebook and Instagram: what `cut.drop` of the file names is left out, the "
                        "same take reused; writes <id>-<voice>-cut.json and files with -cut in their names")
    p.add_argument("--by-pauses", action="store_true", help="place the phrases on the longest pauses of the take, without Whisper (a few lines only)")
    args = p.parse_args()
    if args.film:
        import film
        film.prepare(args)
        return
    if not args.clip:
        sys.exit("error: --clip")
    if args.cut and args.film:
        sys.exit("error: --cut is for a short")
    if args.draft:
        args.voice = args.voice or "X"
    elif not args.voice or not args.takes:
        sys.exit("error: --voice and --takes, or --draft")

    spec = yaml.safe_load((ROOT / "content" / "trial" / f"{args.trial}.yaml").read_text(encoding="utf-8"))
    # The language the voice says and the one of the subtitles: Egyptian Arabic and English, or, for the TikTok
    # channel (owner's choice, 2026-11-29: docs/tiktok.md), `lang: en` and `subtitles: fr`. Each line of the file has
    # both keys; the timeline keeps `ar` for what is said and written large, `en` for the subtitle, whatever the language.
    say, sub = spec.get("lang", "ar"), spec.get("subtitles", "en")
    shown = lambda lines: [{"ar": l[say], "en": l.get(sub, "")} for l in lines]
    # Where the quotes come from: the registry (tools/trial/sources.py), or, for the first film, the old episode
    # its file names in `verses` (texts prepared by video/scripts/prepare.ts, audio built by tools/audio/build.py).
    args.episode = args.episode or spec.get("verses")
    by_source = None
    if args.episode:
        episode = json.loads((PUBLIC / "data" / f"{args.episode}.json").read_text(encoding="utf-8"))
        by_source = {s["source"]["id"]: s for s in episode["scenes"] if s.get("source") and s["audio"] == "recitation"}
    else:
        import sources
    out_dir = PUBLIC / "trial"
    out_dir.mkdir(parents=True, exist_ok=True)
    clip = out_dir / f"{args.trial}-clip.mp4"
    shutil.copyfile(args.clip, clip)

    # The narration: one take per voice for the whole short (the lines of content/voice-test/<text>.txt, in
    # order), cut here between its segments, in the middle of the pause before each one.
    # A short with no voice at all (adhkar to read: every narration `silent`) has no voice text.
    # A `silent` narration (the fast opening of « خريطة كلمة ») is written on screen only: no voice says it, it is not
    # in the voice text, and it is timed from its length (and its `hold`), as a draft is.
    # Several voices (`speakers`): the narrator's take holds the segments with no `voice`, each character's take its own;
    # `voices[label]` is where each one's phrases are (label None: the narrator).
    speakers = spec.get("speakers") or {}
    voices, first = {}, {}                                  # first: narration id -> its first phrase in its voice's take
    for label in [None, *speakers]:
        name = speakers[label]["text"] if label else spec.get("text")
        text = ROOT / "content" / "voice-test" / f"{name}.txt" if name else None
        said = [l.strip() for l in text.read_text(encoding="utf-8").splitlines() if l.strip() and not l.startswith("#")] if text else []
        narrated = [seg for seg in spec["segments"] if "narration" in seg and not seg.get("silent") and seg.get("voice") == label]
        if said != [l[say] for seg in narrated for l in seg["lines"]]:
            sys.exit(f"error: {text.name if text else 'no voice text'} and the lines of the trial differ" + (f" (voice {label})" if label else ""))
        # A draft made with --takes plays the voices whose take is already there (several voices are recorded over two days:
        # ten requests a day) and leaves the others silent.
        stem = f"{label or args.voice}-{re.sub(r'^[0-9]+-', '', name or '')}"
        there = bool(args.takes) and any((args.takes / f"{stem}{ext}").is_file() for ext in (".flac", ".wav", ".mp3"))
        whole = None if not narrated or (args.draft and not there) else take_of(args.takes, label or args.voice, name, out_dir, args.trial)
        starts, gaps, take_end = place(said, whole, args.by_pauses, rule_of(spec), say) if said else ([], [], 0.0)
        if whole is not None and (spec.get("pauses") or {}).get(name):      # a draft has no take to set a pause in
            sys.path.insert(0, str(ROOT / "tools" / "audio"))
            import align
            starts, gaps = by_hand(starts, gaps, take_end, spec["pauses"][name], align.silences(whole, align.LOUDER_FLOORS[-1]),
                                   [ph for l in said for ph in PHRASE_CUT.split(l.strip())], name)
        voices[label] = (whole, starts, gaps, take_end, trim(whole, rule_of(spec)))
        k = 0
        for seg in narrated:
            first[seg["narration"]] = k
            k += sum(len(PHRASE_CUT.split(l[say].strip())) for l in seg["lines"])
    tag = f"{args.trial}-{args.voice}" + ("-cut" if args.cut else "")   # the names of the files of this version
    drop_whole, drop_lines, drop_verses = parse_drop(spec) if args.cut else left_out(spec)
    trimmed = args.cut or bool(drop_whole or drop_lines or drop_verses)      # a segment may be played in several runs

    gap = float((spec.get("pace") or {}).get("gap", GAP))      # a short's `pace.gap`: a quicker passage between segments
    t, segments, pairs = LEAD, [], []             # pairs: (the segment of the file, what it made), for the sound effects
    opened = opening(spec, args, out_dir)
    if opened:                                    # the word's screen first; the short's own timeline after it, unchanged
        segments.append(opened)
        t += opened["seconds"]
    for seg in (opened_with(spec, drop_whole) if args.cut else spec["segments"]):
        if "narration" in seg:
            silent = bool(seg.get("silent"))
            if seg["narration"] in drop_whole:
                continue
            dropped = {i for name, i in drop_lines if name == seg["narration"]}
            # A cut version, or a short with `drop`, splits a segment at the lines left out: one segment per
            # contiguous run, in the same scene, from the same take; otherwise a segment is one run of every line.
            runs = kept_runs(seg["lines"], dropped) if trimmed else [(seg["lines"], 0)]
            for n, (lines, before) in enumerate(runs):
                if silent:
                    made = narration(None, *place([l[say] for l in lines], None, lang=say), 0, shown(lines), Path("-"))
                else:
                    wav = out_dir / (f"{tag}-{seg['narration']}-{n}.wav" if trimmed else f"{args.trial}-{args.voice}-{seg['narration']}.wav")
                    whole, starts, gaps, take_end, gain = voices[seg.get("voice")]
                    made = narration(whole, starts, gaps, take_end, first[seg["narration"]] + before, shown(lines), wav, gain)
                    if seg.get("voice"):
                        # A character speaks: who it is on the picture, and how open its mouth is on each frame.
                        made["speaker"] = speakers[seg["voice"]]["who"]
                        made["mouth"] = mouth(None if whole is None else wav, made)
                if seg.get("hold") and made["seconds"] < seg["hold"]:
                    # A series with no voice (« خريطة كلمة »): its text stays the time it takes to read it and to see what
                    # it shows, not the time a voice would take to say it.
                    made["seconds"] = made["lines"][-1]["end"] = float(seg["hold"])
                if silent:
                    made["silent"] = True
                    if seg.get("at_once"):
                        # A question written whole on the first frame (« معاك 5 ثواني »): every phrase of it is there
                        # before the segment starts (the drawing lets a phrase in when its start is reached), not one
                        # after the other at the pace of a voice.
                        for line in made["lines"]:
                            for phrase in line["phrases"]:
                                phrase["start"] = -1.0
                if seg.get("sources"):                         # what its lines rest on, written while they are said
                    if by_source is not None and not silent:
                        sys.exit("error: `sources` on a narration needs the registry (a file with no `verses`)")
                    made["refs"] = sources.references(seg["sources"], spec.get("digits"), grades=say != "ar")
                if seg.get("on_card"):
                    # Said while the hadith's card before it is on screen (the owner, 2026-12-03, on « فاهمينها غلط »: a card
                    # shown with no voice loses the viewer; « on affiche le hadith et le narrateur dit ce qu'il dit »): the
                    # card stays the time of the voice, not the time of a silent reading; the lines are not written, the
                    # card is (Trial.tsx draws it while this narration is said).
                    card = segments[-1] if segments else None
                    if not card or not card.get("card") or silent or len(runs) > 1:
                        sys.exit(f"error: {seg['narration']}: `on_card` is for a voiced narration said whole right after a `card:`")
                    made["on_card"] = True
                    segments.append({**made, "scene": seg["scene"], "start": round(card["start"] + ON_CARD_LEAD, 2)})
                    card["seconds"] = round(ON_CARD_LEAD + made["seconds"] + ON_CARD_TAIL, 2)
                    pairs.append((seg, segments[-1]))
                    t = card["start"] + card["seconds"] + gap
                    continue
                segments.append({**made, "scene": seg["scene"], "start": round(t, 2)})
                pairs.append((seg if n == 0 else {**seg, "sfx": None}, segments[-1]))   # sfx on the first run only
                t += segments[-1]["seconds"] + gap
            continue
        elif "verses" in seg and by_source is None:
            if drop_verses & set(seg["verses"]):
                continue
            # Verses that follow one another, recited without a break: one cut, one segment.
            segments.append({**sources.passage(seg["verses"], out_dir, seg.get("upto"), spec.get("digits")), "scene": seg["scene"], "start": round(t, 2)})
        elif "verse" in seg:
            if seg["verse"] in drop_verses:
                continue
            made = verse_segment(by_source, seg["verse"], out_dir, args.episode) if by_source is not None else sources.verse(seg["verse"], out_dir, spec.get("digits"))
            segments.append({**made, "scene": seg["scene"], "start": round(t, 2)})
        elif "card" in seg and by_source is None:
            # A dhikr to read, shown and never said (adhkar to save): the ambience goes on under it.
            segments.append({**sources.card(seg["card"], seg.get("part"), seg.get("count"), seg.get("label"), seg.get("hold"), spec.get("pace")),
                             "scene": seg["scene"], "start": round(t, 2)})
        elif "reading" in seg and by_source is None:
            # A hadith read by a real voice, in a short as in the film; never the synthetic voice.
            segments.append({**sources.reading(seg["reading"], out_dir, draft=args.draft, part=seg.get("part")), "scene": seg["scene"], "start": round(t, 2)})
        elif "pause" in seg:
            # A moment with no text at all (« الصاحب ساحب »: the moments played without a word, the drawing alone and its
            # sounds): the ambience goes on under it, as under a narration.
            segments.append({"kind": "pause", "seconds": float(seg["pause"]), "file": None, "scene": seg["scene"], "start": round(t, 2)})
        else:
            sys.exit(f"error: a segment that is neither a narration, a pause, a verse, a reading nor a card from the registry: {sorted(seg)}")
        pairs.append((seg, segments[-1]))
        t += segments[-1]["seconds"] + gap
    # `tail`: the seconds kept after the last word when the file says so (TAIL otherwise): an English version holds its last
    # screen (the page's name and the credits) long enough to read it, and so passes the minute TikTok pays for (docs/tiktok.md).
    total = round(t - gap + float(spec.get("tail", TAIL)), 2)
    # The ambience under the narration, silent under each verse (tools/trial/ambience.py).
    bed = None
    if spec.get("ambience") and not args.no_ambience:
        import ambience
        quiet = [(s["start"], s["start"] + s["seconds"]) for s in segments if s["kind"] not in ("narration", "pause", "opening") and not s.get("card")]
        bed = ambience.bed({args.trial: spec["ambience"]}, [(0.0, args.trial)], quiet, total, out_dir / f"{tag}-ambience")
    # The sound effects (tools/trial/sfx.py): made here from the times of the segments, never under a verse.
    effects = None
    if any(seg.get("sfx") for seg in spec["segments"]):
        import sfx
        events = [(sound_at(made, at), sound, *lowered) for seg, made in pairs for sound, at, *lowered in seg.get("sfx") or []]
        quiet = [(s["start"], s["start"] + s["seconds"]) for s in segments if s["kind"] not in ("narration", "pause", "opening") and not s.get("card")]
        effects = sfx.track(events, quiet, total, out_dir / f"{tag}-sfx.wav", word=spec.get("drawing", args.trial))   # an English version counts its Arabic short's word
        # A sound that lands on a loud word can pass full scale with it (sfx.with_voice): said here, before a render.
        loudest, when = sfx.with_voice(effects["file"], [(s["start"], out_dir.parent / s["file"]) for s in segments
                                                         if s["kind"] == "narration" and s.get("file")])
        if loudest > sfx.OVER:
            near = ", ".join(f"« {sound} » at {at:.2f} s" for at, sound, *_ in sorted(events, key=lambda e: e[0]) if when - 1.5 <= at <= when + 0.05)
            print(f"warning: the voice and the sounds reach {loudest:+.1f} dBFS at {when:.2f} s ({near or 'no sound starts just before'}): "
                  f"the video can clip there; lower that sound in the file (`sfx: [[name, at, -5]]`)")
    handles = yaml.safe_load((ROOT / "content" / "publish.yaml").read_text(encoding="utf-8")).get("handles", {})
    data = {"trial": args.trial, "voice": args.voice, "voice_name": spec["voices"][args.voice], "handle": spec["handle"],
            "handles": handles,                             # where the page has another name (TikTok): prop `platform`
            "clip": f"trial/{clip.name}", "clip_seconds": round(seconds(args.clip), 2),
            # How the clip sits in the frame (content/trial/<id>.yaml, `clip`): where it is cropped, how far it is
            # moved down (or up) to leave the text its place, how much it is darkened, the colour behind it.
            "picture": {k: spec["clip"][k] for k in ("position", "shift", "brightness", "ground", "horizon", "rate", "veil", "sharp") if k in spec["clip"]},
            "cover": spec.get("cover"),                     # the 9:16 cover of the short (TrialCover916)
            "seconds": total, "segments": segments}
    if say != "ar" or sub != "en":
        data["lang"], data["sub_lang"] = say, sub     # Trial.tsx: the direction and the faces of the texts
    if spec.get("drawing"):
        data["drawing"] = spec["drawing"]             # the drawings of another short, reused (an English version)
    if args.cut:
        data["version"] = "cut"
    if bed:
        data["ambience"] = f"trial/{bed['file'].name}"
    if effects:
        data["sfx"] = f"trial/{effects['file'].name}"
    out = out_dir / f"{tag}.json"
    out.write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding="utf-8")
    if by_source is None and sources.proposed:
        print("not validated by the owner yet: " + "; ".join(sources.proposed))
    for s in segments:
        what = " | ".join(f"{ph['text']}@{ph['start']}" for l in s.get("lines", []) for ph in l["phrases"]) or s.get("reference")
        if s.get("speaker"):
            what = f"[{s['speaker']}] {what}"
        if s["kind"] == "opening":
            what = f"«{s['word']}» ({s['reference']}) {s['question']['ar']}"
        print(f"{s['start']:6.2f}  {'(silent)' if s.get('silent') else s['kind']:9s} {s['seconds']:5.2f} s  {s['scene']:6s} {what}")
    if bed:
        print(f"ambience: {spec['ambience']['title']} at {spec['ambience'].get('level', -36)} LUFS, silent under "
              + ", ".join(f"{a:.1f}-{b:.1f} s" for a, b in bed["silent"]))
    if effects:
        print(f"sound effects: {effects['summary']}")
    print(f"{out.relative_to(ROOT)}: {total} s")


if __name__ == "__main__":
    main()

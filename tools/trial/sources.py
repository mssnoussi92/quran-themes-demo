"""A verse or a hadith of the registry, ready for a video of the model (docs/model.md): its texts as they are
shown, its audio (the reciter's verse cut from his surah, the reader's hadith cut from the recording), levelled
like every other part, and for a verse the time of each recited word.

Before this module a short or a film could only quote what an old episode already quoted (`verses: <episode>`:
the texts prepared by video/scripts/prepare.ts, the audio built by tools/audio/build.py for that episode). The
first film keeps that path, so that its data stays what the owner validated. A file with no `verses` reads the
registry here: the same texts (content/sources/), the same cuts (content/recitations/<reciter>.json,
tools/audio/build.py), the same levelling.

Nothing is typed: a quote is an id of the registry. An excluded source, a source with no text, a verse with no
cut, a hadith with no recorded reading (outside a draft) stop the preparation. A source or a reading that the
owner has not validated yet is played and listed (`proposed`): they hear it in the videos they validate.
"""
from __future__ import annotations

import re
import shutil
import subprocess
import sys
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "tools" / "audio"))
import build  # noqa: E402  (tools/audio/build.py: the cuts and the levelling of the episodes)
sys.path.insert(0, str(Path(__file__).resolve().parent))
import script  # noqa: E402  (first_words, first_sentence: the cut of a verse at a pause sign, shared with the script page and the rules)

WORK = ROOT / "build" / "trial" / "sources"
RECITERS = {"alafasy": "Mishari Rashid al-Afasy", "sayegh": "Tawfiq As-Sayegh"}                 # as video/scripts/prepare.ts
COLLECTIONS = {"bukhari": "Sahih al-Bukhari", "muslim": "Sahih Muslim", "tirmidhi": "Jami' at-Tirmidhi"}
DIGITS = str.maketrans("0123456789", "٠١٢٣٤٥٦٧٨٩")   # only for the number that closes an ayah inside the Quranic text (۝١٩), as the mushaf


def num(n, digits: str | None = None) -> str:
    """A number as it is written on screen: 1 2 3, never ١ ٢ ٣ (the owner, 2026-11-17, for every video). `digits` (the
    `digits: latin` of a file, written before the rule held for all) is kept for its callers and changes nothing."""
    return str(n)
READING_RATE = 48000
UNREAD = 12.0          # seconds given to a hadith with no reading yet, in a draft only


_registry: dict | None = None
proposed: list[str] = []      # what was played without the owner's validation yet (printed by the caller)


def registry() -> dict:
    global _registry
    if _registry is None:
        _registry = {}
        for path in sorted((ROOT / "content" / "sources").glob("*.yaml")):
            for entry in yaml.safe_load(path.read_text(encoding="utf-8")) or []:
                _registry[entry["id"]] = entry
    return _registry


def entry(sid: str) -> dict:
    found = registry().get(sid)
    if found is None:
        sys.exit(f"error: {sid} is not in the registry (content/sources/)")
    if found.get("status") == "excluded":
        sys.exit(f"error: {sid} is excluded from the registry")
    if not found.get("text_ar") or not (found.get("text_en") or exception(sid)):
        sys.exit(f"error: {sid} has no text: uv run --with ruamel.yaml tools/sources/fetch.py --only {sid}")
    if found.get("status") != "validated" and f"source {sid}" not in proposed:
        proposed.append(f"source {sid}")
    return found


def exception(sid: str) -> dict | None:
    """A hadith outside the collections, allowed alone on the owner's word (content/policy.yaml, hadith.exceptions): how the
    screen names it (`shown`) and the description cites it (`cited`). It has no published English: the narrator says its sense."""
    policy = yaml.safe_load((ROOT / "content" / "policy.yaml").read_text(encoding="utf-8")) or {}
    return ((policy.get("hadith") or {}).get("exceptions") or {}).get(sid)


def entry_of(sid: str) -> dict:
    """A source a narration rests on (a report told, a tafsir, a page of fiqh, a science source): its registry entry, or stop. It needs
    no English text; a science source needs its label, not a text."""
    found = registry().get(sid)
    usable = bool((found or {}).get("label")) if (found or {}).get("type") == "science" else bool((found or {}).get("text_ar"))
    if found is None or found.get("status") == "excluded" or not usable:
        sys.exit(f"error: {sid} is not a usable source of the registry (content/sources/)")
    return found


def grade_note(e: dict) -> str | None:
    """« Al-Albani: Hasan Sahih »: the scholar's grade exactly as hadith-api gives it (`origin.grades`), or the
    registry's grade; none when the grade is the collection itself (Bukhari, Muslim). As video/scripts/prepare.ts."""
    by, grade = e.get("graded_by"), e.get("grade")
    if not by or not grade or by in COLLECTIONS.values():
        return None
    exact = next((g for g in (e.get("origin") or {}).get("grades") or [] if g["name"].lower() == by.lower()), None)
    return f"{exact['name']}: {exact['grade']}" if exact else f"{by}: {grade[0].upper()}{grade[1:]}"


def clean(text: str) -> str:
    return " ".join(text.replace("‏", "").split())


def described(sid: str, part: str | None = None) -> dict:
    """How a source is named and shown: its references, the text on screen, its translation, who is credited.
    `part` (a hadith): one of its `parts` of the registry, the excerpts and the recording of that part."""
    e = entry(sid)
    if part is not None:
        if e["type"] != "hadith":
            sys.exit(f"error: {sid} is not a hadith: it has no parts")
        whole = e
        e = script.part_view(whole, part)
        if e is None:
            sys.exit(f"error: {sid} has no part « {part} » (parts of its registry entry: "
                     f"{', '.join(whole.get('parts') or {}) or 'none'})")
    ref, origin = e["ref"], e.get("origin") or {}
    translator = origin.get("translator")
    if e["type"] == "ayah":
        return {"type": "ayah", "id": sid,
                "reference": f"سورة {origin['surah_ar']} · الآية {ref['ayah']}" if origin.get("surah_ar") else f"Quran {ref['surah']}:{ref['ayah']}",
                "reference_en": f"{'Surah ' + origin['surah_en'] if origin.get('surah_en') else 'Quran'} ({ref['surah']}:{ref['ayah']})",
                "display_ar": e["text_ar"], "display_en": e["text_en"], "translator": translator, "url": e.get("url"), "recording": None,
                "grade_note": None,
                # the French translation (Hamidullah, `text_fr`): the subtitles of the TikTok channel (2026-11-29)
                "display_fr": e.get("text_fr"), "translator_fr": origin.get("translator_fr")}
    if e["type"] != "hadith":
        sys.exit(f"error: {sid}: a source of type « {e['type']} » cannot be shown")
    alone = exception(sid)
    if alone:      # its scholar's grade is said in `shown` itself; no reading, no translation of its own
        return {"type": "hadith", "id": sid, "reference": alone["shown"]["ar"], "reference_en": alone["shown"]["en"],
                "display_ar": clean(e.get("excerpt_ar") or e["text_ar"]), "display_en": "", "translator": None, "url": e.get("url"),
                "recording": None, "grade_note": None}
    name = COLLECTIONS.get(ref["collection"])
    if not name:
        sys.exit(f"error: {sid}: no display name for the collection « {ref['collection']} »")
    letter = chr(96 + ref["narration"]) if ref.get("narration") else ""
    text = e.get("excerpt_ar")
    if not text:                                  # the Prophet's words: from the first to the last quotation mark
        first, last = e["text_ar"].find('"'), e["text_ar"].rfind('"')
        if not 0 <= first < last:
            sys.exit(f"error: {sid}: no quotation marks in text_ar, cannot isolate the Prophet's words")
        text = e["text_ar"][first + 1:last]
    return {"type": "hadith", "id": sid, "reference": f"{name} {ref['number']}{letter}", "reference_en": f"{name} {ref['number']}{letter}",
            "display_ar": clean(text), "display_en": corrected_en(e),
            "translator": translator if translator and translator != "Unknown" else None, "url": e.get("url"), "recording": e.get("recording"),
            "grade_note": grade_note(e)}


def corrected_en(e: dict) -> str:
    """The English subtitle of a hadith: its excerpt (or its text) as published, with the misprints the registry corrects
    (`en_corrections`, decision of the owner, 2026-11-17) replaced; the registry's texts stay as published."""
    text = e.get("excerpt_en") or e["text_en"]
    for fix in e.get("en_corrections") or []:
        if fix["published"] not in text:
            sys.exit(f"error: {e['id']}: en_corrections « {fix['published']} » is not in the English text shown")
        text = text.replace(fix["published"], fix["corrected"])
    return text


def card(sid: str, part: str | None = None, count: str | None = None, label: str | None = None,
         hold: float | None = None, pace: dict | None = None) -> dict:
    """A dhikr to read (a `card:` segment): the words of a hadith of the registry (one of its `parts`, its excerpt),
    on screen with their reference and translation, and no sound at all: nobody reads them, the viewer does. `count`
    and `label` are our own words (« 3 مرات », « بعد المغرب »), written with it; `hold` overrides the reading time."""
    d = described(sid, part)
    if d["type"] != "hadith":
        sys.exit(f"error: {sid}: a card shows a hadith")
    seconds = script.card_seconds(d["display_ar"], hold, pace)
    return {"kind": "reading", "card": True, "reference": " · ".join(x for x in (d["reference"], d["grade_note"]) if x),
            "text": d["display_ar"], "en": d["display_en"], "seconds": seconds, "file": None,
            "credit": d["translator"] or "", "count": count, "label": label}


def name_of(sid: str) -> str:
    return sid.replace(".", "-")


def verse(sid: str, out_dir: Path, digits: str | None = None) -> dict:
    """A verse segment: recited by the reciter of content/policy.yaml, cut from his surah, levelled."""
    d = described(sid)
    if d["type"] != "ayah":
        sys.exit(f"error: {sid} is not a verse")
    reciter = build.reciter_from_policy()
    WORK.mkdir(parents=True, exist_ok=True)
    key = sid.removeprefix("quran.").replace(".", ":")
    cut = build.surah_cut({"id": name_of(sid), "source": {"id": sid}}, reciter, key, WORK)
    wav = out_dir / f"{name_of(sid)}.wav"
    build.level(WORK / cut["file"], wav)
    return {"kind": "verse", "seconds": round(build.seconds(wav), 3), "file": f"trial/{wav.name}", "reference": d["reference"],
            "reference_en": f"Quran {key}", "text": d["display_ar"], "en": d["display_en"], "fr": d.get("display_fr"), "words": cut["words"],
            "credit": " · ".join(x for x in (RECITERS.get(reciter, reciter), d["translator"]) if x),
            "credit_fr": d.get("translator_fr")}


def passage(ids: list[str], out_dir: Path, upto: int | None = None, digits: str | None = None) -> dict:
    """Verses that follow one another, recited without a break (`verses:`): one cut of the reciter's surah, from the
    start of the first verse to the end of the last (a reciter who chains short verses leaves no silence to cut
    at), levelled like a verse. One verse segment: the verses written one after the other, each closed by the sign
    of the end of a verse with its number (a sign, not a word: it is never counted nor lit), the time of every word
    counted from the start of the passage, and where each verse starts and ends among the words (`verses`), so
    that the screen turns its pages between two verses and shows each translation under its own verse.

    `upto: N` (one verse only): the verse is cut at a pause sign, so that a short recites the first sentence of a
    long verse. The audio ends where word N ends (the same fades as at a verse end), the text keeps its first N
    words, the timings stop at N, the translation stops at the end of its first sentence. No sign of the end of a
    verse: the verse does not end there."""
    described_ = [described(sid) for sid in ids]
    if any(d["type"] != "ayah" for d in described_):
        sys.exit(f"error: a passage is made of verses: {', '.join(ids)}")
    refs = [entry(sid)["ref"] for sid in ids]
    if any((b["surah"], b["ayah"]) != (a["surah"], a["ayah"] + 1) for a, b in zip(refs, refs[1:])):
        sys.exit(f"error: the verses of a passage follow one another in one surah: {', '.join(ids)}")
    reciter = build.reciter_from_policy()
    WORK.mkdir(parents=True, exist_ok=True)
    cuts = [build.verse_cut(reciter, f"{r['surah']}:{r['ayah']}")[0] for r in refs]
    if any(abs(a["end"] - b["start"]) > 0.005 for a, b in zip(cuts, cuts[1:])):
        sys.exit(f"error: the cuts of {ids[0]} to {ids[-1]} do not touch in the reciter's file (tools/audio/recitation.py --set)")
    # The surah's file is downloaded by the cut of one verse; the passage is then cut from it in one piece.
    build.surah_cut({"id": name_of(ids[0]), "source": {"id": ids[0]}}, reciter, f"{refs[0]['surah']}:{refs[0]['ayah']}", WORK)
    surah = ROOT / "build" / "recitations" / reciter / build.verse_cut(reciter, f"{refs[0]['surah']}:{refs[0]['ayah']}")[1].rsplit("/", 1)[1]
    start, end = cuts[0]["start"], cuts[-1]["end"]
    if upto is not None:
        if len(ids) != 1:
            sys.exit(f"error: `upto` cuts one verse, not {len(ids)}: {', '.join(ids)}")
        timed = cuts[0]["words"]
        if not isinstance(upto, int) or not 1 <= upto <= len(timed):
            sys.exit(f"error: `upto: {upto}` of {ids[0]}: the verse has {len(timed)} recited words")
        end = min(end, start + timed[upto - 1][2])       # where word N ends in the reciter's file
    name = f"{name_of(ids[0])}-{refs[-1]['ayah']}" + (f"-w{upto}" if upto is not None else "")
    raw = WORK / f"{name}.mp3"
    subprocess.run([build.ffmpeg_exe(), "-loglevel", "error", "-y", "-i", str(surah), "-af",
                          f"atrim=start={start:.3f}:end={end:.3f},asetpts=PTS-STARTPTS,afade=t=in:d=0.02,afade=t=out:st={max(0.0, end - start - 0.04):.3f}:d=0.04",
                          "-ac", "1", "-codec:a", "libmp3lame", "-qscale:a", "2", str(raw)], check=True)
    wav = out_dir / f"{name}.wav"
    build.level(raw, wav)
    words, verses, texts, position = [], [], [], 0
    for d, ref, cut in zip(described_, refs, cuts):
        first = position + 1
        for _, a, b in cut["words"][:upto]:              # upto None: every word
            position += 1
            words.append({"position": position, "start": round(cut["start"] - start + a, 3), "end": round(cut["start"] - start + b, 3)})
        if upto is not None:
            d = {**d, "display_ar": script.first_words(d["display_ar"], upto), "display_en": script.first_sentence(d["display_en"])}
            described_[0] = d
            texts.append(d["display_ar"])
        else:
            texts.append(f"{d['display_ar']} \u06dd{str(ref['ayah']).translate(DIGITS)}")
        verses.append({"en": d["display_en"], "fr": d.get("display_fr") if upto is None else None, "first": first, "last": position})
    origin = entry(ids[0]).get("origin") or {}
    one = len(ids) == 1                                  # a verse cut at a pause sign (`upto`): « الآية », not « الآيات »
    span = f"{refs[0]['ayah']}" if one else f"{refs[0]['ayah']}-{refs[-1]['ayah']}"     # 1 2 3, never ١ ٢ ٣ (the owner, 2026-11-17)
    span_en = f"{refs[0]['ayah']}" if one else f"{refs[0]['ayah']}-{refs[-1]['ayah']}"
    return {"kind": "verse", "seconds": round(build.seconds(wav), 3), "file": f"trial/{wav.name}",
            "reference": f"سورة {origin['surah_ar']} · {'الآية' if one else 'الآيات'} {span}" if origin.get("surah_ar") else f"Quran {refs[0]['surah']}:{span_en}",
            "reference_en": f"Quran {refs[0]['surah']}:{span_en}",
            "text": " ".join(texts), "en": " ".join(d["display_en"] for d in described_), "words": words, "verses": verses,
            "fr": " ".join(d.get("display_fr") or "" for d in described_).strip() or None if upto is None else None,
            "credit": " · ".join(x for x in (RECITERS.get(reciter, reciter), described_[0]["translator"]) if x),
            "credit_fr": described_[0].get("translator_fr")}


REPORTED_BY = {"bukhari": ("البخاري", "al-Bukhari"), "muslim": ("مسلم", "Muslim"), "tirmidhi": ("الترمذي", "at-Tirmidhi")}


def page_ranges(pages: list[int], digits: str | None = None, comma: str = ",", dash: str = "–") -> str:
    """Sorted pages, contiguous ones merged: [238, 239] -> « 238–239 », [234, 238, 239] -> « 234, 238–239 ». In an
    Arabic line the dash is a hyphen-minus: between two numbers the bidirectional algorithm keeps « 238-239 » in its
    order, where an en dash (a neutral) is laid out right to left and shows « 239–238 » (seen on a still, 2026-11-17)."""
    runs: list[list[int]] = []
    for pg in pages:
        if runs and pg == runs[-1][-1] + 1:
            runs[-1].append(pg)
        else:
            runs.append([pg])
    return f"{comma} ".join(num(r[0], digits) if len(r) == 1 else f"{num(r[0], digits)}{dash}{num(r[-1], digits)}" for r in runs)


def references(ids: list[str], digits: str | None = None, grades: bool = False) -> dict:
    """What a narration rests on (`sources:`), as it is written on screen while it is said: the reports it tells in
    its own words (« رواه مسلم 863 والبخاري 936 »), the tafsir its meaning comes from (its name, from
    content/policy.yaml), the pages of fiqh (the book's name and « volume/pages », contiguous pages merged: « 24/238-239 »)
    and the papers or data a claim rests on (a `science` source: its `label`, no text).
    Never read nor shown: a reference. An unvalidated source is listed as proposed.
    `grades`: a hadith of Tirmidhi carries al-Albani's grade (« at-Tirmidhi 3505 · Al-Albani: Sahih »): an English version,
    where the narrator tells a hadith's meaning instead of a reading, shows it as a reading shows it (docs/tiktok.md)."""
    policy = yaml.safe_load((ROOT / "content" / "policy.yaml").read_text(encoding="utf-8")) or {}
    editions = (policy.get("tafsir") or {}).get("editions") or {}
    reports, tafsirs, fiqhs, sciences = [], [], {}, []
    told: dict[tuple[str, str, int], list[int]] = {}          # the verses told in the narration's own words, by surah
    fiqh_editions = (policy.get("fiqh") or {}).get("editions") or {}
    for sid in ids:
        e = registry().get(sid)
        # A science source has no text (its label is what is written): it needs the label, not a text.
        has_text = bool((e or {}).get("label")) if (e or {}).get("type") == "science" else bool((e or {}).get("text_ar"))
        if e is None or e.get("status") == "excluded" or not has_text:
            sys.exit(f"error: {sid} is not a source of the registry a narration can rest on (tools/trial/rules.py)")
        if e.get("status") != "validated" and f"source {sid}" not in proposed:
            proposed.append(f"source {sid}")
        ref = e["ref"]
        if e["type"] == "ayah":
            origin = e.get("origin") or {}
            if not origin.get("surah_ar") or not origin.get("surah_en"):
                sys.exit(f"error: {sid}: no surah name in the registry (tools/sources/fetch.py)")
            told.setdefault((origin["surah_ar"], origin["surah_en"], ref["surah"]), []).append(ref["ayah"])
        elif e["type"] == "hadith" and exception(sid):
            shown = exception(sid)["shown"]
            reports.append((shown["ar"].removeprefix("رواه "), shown["en"]))
        elif e["type"] == "hadith":
            ar, en = REPORTED_BY[ref["collection"]]
            letter = chr(96 + ref["narration"]) if ref.get("narration") else ""
            note = grade_note(e) if grades else None
            reports.append((f"{ar} {ref['number']}", f"{en} {ref['number']}{letter}" + (f" · {note}" if note else "")))
        elif e["type"] == "tafsir":
            name = editions.get(ref["edition"])
            if not name:
                sys.exit(f"error: {sid}: tafsir « {ref['edition']} » is outside content/policy.yaml")
            if (name["ar"], name["en"]) not in tafsirs:
                tafsirs.append((name["ar"], name["en"]))
        elif e["type"] == "fiqh":
            if ref["edition"] not in fiqh_editions:
                sys.exit(f"error: {sid}: fiqh « {ref['edition']} » is outside content/policy.yaml")
            pages = fiqhs.setdefault(ref["edition"], {}).setdefault(ref["volume"], [])
            if ref["page"] not in pages:
                pages.append(ref["page"])
        elif e["type"] == "science":
            if (e["label"]["ar"], e["label"]["en"]) not in sciences:
                sciences.append((e["label"]["ar"], e["label"]["en"]))
        else:
            sys.exit(f"error: {sid}: a narration rests on a hadith, a tafsir, a page of fiqh, a science source or a verse it tells, not on a source of type « {e['type']} »")
    # A verse told (« يوسف 19، 21 » · « Yusuf 12:19, 12:21 ») comes first: the story, then who explains it.
    ar = [f"{name} {'، '.join(num(a, digits) for a in ayahs)}" for (name, _, _), ayahs in told.items()]
    en = [f"{name} {', '.join(f'{surah}:{a}' for a in ayahs)}" for (_, name, surah), ayahs in told.items()]
    ar += [("رواه " + " و".join(a for a, _ in reports))] if reports else []
    en += [", ".join(b for _, b in reports)] if reports else []
    ar += [a for a, _ in tafsirs]
    en += [b for _, b in tafsirs]
    for edition, volumes in fiqhs.items():       # the books of fiqh, after the tafsir names: « name volume/pages »
        name = fiqh_editions[edition]
        ar.append(f"{name['ar']} " + "؛ ".join(f"{num(v, digits)}/{page_ranges(sorted(pages), digits, '،', '-')}" for v, pages in volumes.items()))
        en.append(f"{name['en'].removeprefix('The ')} " + "; ".join(f"{v}/{page_ranges(sorted(pages), 'latin', ',')}" for v, pages in volumes.items()))
    ar += [a for a, _ in sciences]              # the papers and the data come last, after the fiqh
    en += [b for _, b in sciences]
    return {"ar": " · ".join(ar), "en": " · ".join(en), "ids": list(ids)}


def reading(sid: str, out_dir: Path, draft: bool = False, part: str | None = None) -> dict:
    """A hadith segment: the Prophet's words read by a real voice (the registry's `recording`), levelled.
    `part`: only that part of the reading (its excerpts, its start and end inside the recording); the whole reading
    when none. A part has its own clip and its own wav, so that a part and the whole never share a file."""
    d = described(sid, part)
    key = sid if part is None else f"{sid}.{part}"
    if d["type"] != "hadith":
        sys.exit(f"error: {sid} is not a hadith")
    # Under a hadith of Tirmidhi, al-Albani's grade as it is recorded (the hadith policy; as on the old cards).
    shown = {"kind": "reading", "reference": " · ".join(x for x in (d["reference"], d["grade_note"]) if x), "text": d["display_ar"], "en": d["display_en"]}
    rec = d["recording"]
    if not rec:
        if not draft:
            sys.exit(f"error: {sid} has no recorded reading (skill find-hadith-recording): the synthetic voice does not read a hadith here")
        proposed.append(f"reading of {key}: none yet ({UNREAD:.0f} s kept for it)")
        return {**shown, "seconds": UNREAD, "file": None, "credit": " · ".join(x for x in ("Reading: to be found", d["translator"]) if x)}
    if rec.get("status") != "validated":
        proposed.append(f"reading of {key} by {rec['reader']}")
    WORK.mkdir(parents=True, exist_ok=True)
    clip = build.reading_clip(rec, key, WORK, READING_RATE)
    levelled = clip.with_suffix(".level.wav")
    build.level(clip, levelled, build.LEVEL["reading"])
    wav = out_dir / f"{name_of(key)}.wav"
    shutil.copyfile(levelled, wav)
    said = phrases_of(d, rec, key)
    return {**shown, "seconds": round(build.seconds(wav), 2), "file": f"trial/{wav.name}", **({"phrases": said} if said else {}),
            "credit": " · ".join(x for x in (f"Reading: {rec['reader']}", d["translator"]) if x)}


def phrases_of(d: dict, rec: dict, key: str) -> list[dict] | None:
    """A reading phrase by phrase (the registry's `recording.phrases`: a parable played as it is read): the shown words
    of each phrase, the second of the clip where the reader starts it, and the words of the published translation that
    say it. The words are cut out of the texts shown; nothing is typed."""
    marks = rec.get("phrases")
    if not marks:
        return None
    words, english, said, first = d["display_ar"].split(), d["display_en"].split(), [], 0
    for mark in marks:
        en = " ".join(english[mark["en"][0] - 1:mark["en"][1]]) if mark.get("en") else ""
        said.append({"start": round(mark["at"] - rec["start"], 2), "text": " ".join(words[first:first + mark["words"]]), "en": unquoted(en)})
        first += mark["words"]
    if first != len(words) or any(not x["text"] for x in said):
        sys.exit(f"error: {key}: recording.phrases count {first} words, {len(words)} are shown (scripts/validate.py)")
    return said


def unquoted(piece: str) -> str:
    """A piece of a translation shown alone: without the quotation marks it only opens or only closes (the hadith's own
    marks, and a speech inside it that begins in one phrase and ends in another)."""
    piece = piece.replace('"', "")
    opening, closing = r"(^|\s)'", r"'(?=[.,;:!?)]*(?:\s|$))"
    if len(re.findall(opening, piece)) != len(re.findall(closing, piece)):
        piece = re.sub(closing, "", re.sub(opening, r"\1", piece))
    return piece

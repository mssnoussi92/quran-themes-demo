"""A long film (content/trial/<id>.yaml with `chapters`; docs/model.md): its timeline for TrialFilm169.

Called by tools/trial/prepare.py --film [<id>] (« film » when no id is given: the first one, Moses and
al-Khidr), after each of its shorts was prepared here (their clips are reused):

  uv run --with pyyaml --with numpy python3 tools/trial/prepare.py --film <id> --draft                 # no voice yet
  uv run --with pyyaml --with faster-whisper==1.1.1 --with numpy python3 tools/trial/prepare.py --film <id> --voice D --takes content/trial/takes

The film says three kinds of narration lines, and asks the voice for the third kind only:
- `reuse`: lines of a short, cut out of that short's take (the same take, the same words);
- `narration`: its own lines, one take for all of them (content/voice-test/<text>.txt). The voice text keeps the
  order the take was said in; the film may play its narrations in another order (`in_take_order`);
and recites the verses (the prepared episode `verses`), and plays a hadith read by a real voice (the
reader's extract cut by tools/audio/build.py for that episode: build/audio/<episode>/readings/).

Since « تخيّل لو… » (2026-12-03) a film also plays what its sketches need: a `pause` (a moment with no text, the drawing
alone) and the sound effects (`sfx`, tools/trial/sfx.py): a segment's own, or, for a `reuse` of every line of a short's
segment, the ones that segment has in its short (`sfx: []` on the film's segment: none). Never under a verse or a hadith.

Writes video/public/trial/<id>-<voice>.json and <id>.json (the thumbnail, for TrialThumb169).
"""
from __future__ import annotations

import json
import shutil
import sys
from pathlib import Path

import yaml

import prepare as P

OPENING = 0.5       # the picture is there before the first word
BETWEEN = 0.35      # the picture alone between two segments
BETWEEN_LINES = 0.2  # between two narration segments that follow each other


def lines_of(spec: dict) -> list[dict]:
    """Every narration line of a trial or of the film, in the order its voice text says them. A `silent` narration
    (written on screen only, the opening of a short of « مخيّر ولا مسيّر؟ » or of « خريطة كلمة ») is not in the voice text."""
    segments = spec["segments"] if "segments" in spec else [s for c in spec["chapters"] for s in c["segments"]]
    return [{"narration": seg["narration"], "index": i, **line} for seg in segments if "narration" in seg and not seg.get("silent")
            for i, line in enumerate(seg["lines"])]


def in_take_order(lines: list[dict], said: list[str]) -> list[dict] | None:
    """The lines of a file put back in the order its voice text says them, or None when they are not the same lines.

    A take is one recording and is never asked for twice: when the owner moves a narration of a film after its voice
    was made (2026-12-04, the parables' film opens on its second line: « تلات أمثال ضربها النبي… » before the three
    pictures), the voice text stays as the take was said and the file says the order played. A line said twice keeps
    the order of its two places. The lines of one narration must still follow each other in the take (`segment`)."""
    left: dict[str, list[dict]] = {}
    for line in lines:
        left.setdefault(line["ar"], []).append(line)
    found = [left[text].pop(0) if left.get(text) else None for text in said]
    return None if len(said) != len(lines) or None in found else found


class Take:
    """One voice text (a short's, or the film's own lines): where each of its phrases is in its take."""

    def __init__(self, name: str, spec: dict, args, out_dir: Path) -> None:
        text = P.ROOT / "content" / "voice-test" / f"{spec['text']}.txt"
        said = [l.strip() for l in text.read_text(encoding="utf-8").splitlines() if l.strip() and not l.startswith("#")]
        played = lines_of(spec)
        # A short says its lines in the order it plays them; a film (`chapters`) may play its own in another order.
        self.name, self.lines = name, (in_take_order(played, said) if "chapters" in spec else played)
        if self.lines is None or said != [l["ar"] for l in self.lines]:
            sys.exit(f"error: {text.name} and the lines of {name} differ")
        self.whole = None if args.draft else P.take_of(args.takes, args.voice, spec["text"], out_dir, name)
        self.starts, self.gaps, self.end = P.place(said, self.whole, rule=P.rule_of(spec))
        self.gain = P.trim(self.whole, P.rule_of(spec))
        self.first, k = [], 0                   # index of the first phrase of each line
        for l in self.lines:
            self.first.append(k)
            k += len(P.PHRASE_CUT.split(l["ar"].strip()))
        self.count = k

    def segment(self, narration: str, wanted: list[int] | None, out: Path | None) -> dict:
        """The lines `wanted` (all by default) of one narration, as a segment of the film, cut into `out`."""
        mine = [i for i, l in enumerate(self.lines) if l["narration"] == narration and (wanted is None or l["index"] in wanted)]
        if not mine or mine != list(range(mine[0], mine[-1] + 1)):
            sys.exit(f"error: {self.name}.{narration} {wanted}: no such lines, or lines that do not follow each other")
        return P.narration(self.whole, self.starts, self.gaps, self.end, self.first[mine[0]], [self.lines[i] for i in mine], out, self.gain)


def prepare(args) -> None:
    fid = args.film                          # the film's id: content/trial/<id>.yaml (the first one is « film »)
    path = P.ROOT / "content" / "trial" / f"{fid}.yaml"
    if not path.is_file():
        sys.exit(f"error: {path.relative_to(P.ROOT)} is missing")
    film = yaml.safe_load(path.read_text(encoding="utf-8"))
    if film.get("id") != fid or "chapters" not in film:
        sys.exit(f"error: {path.name} is not a film (its `id` must be « {fid} » and it must have `chapters`)")
    out_dir = P.PUBLIC / "trial"
    out_dir.mkdir(parents=True, exist_ok=True)
    thumb = out_dir / f"{fid}.json"
    shown = {k: film["thumbnail"][k] for k in ("title", "tag", "panels")}
    if film["thumbnail"].get("options"):           # the dedicated thumbnails (TrialThumbFrame, 2026-11-21)
        shown["options"] = film["thumbnail"]["options"]
    thumb.write_text(json.dumps({"title": film["title"], "handle": film["handle"], "thumbnail": shown}, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"{thumb.relative_to(P.ROOT)}: thumbnail of the film ({', '.join(film['thumbnail']['panels'])})")
    if args.draft:
        args.voice = args.voice or "X"
    elif not args.voice or not args.takes:
        return                                   # the thumbnail only
    # The quotes: from the registry (tools/trial/sources.py), or from the old episode the first film names in `verses`.
    episode_name = args.episode or film.get("verses")
    recited = read = None
    if episode_name:
        episode = json.loads((P.PUBLIC / "data" / f"{episode_name}.json").read_text(encoding="utf-8"))
        recited = {s["source"]["id"]: s for s in episode["scenes"] if s.get("source") and s["audio"] == "recitation"}
        read = {s["source"]["id"]: s for s in episode["scenes"] if s.get("source") and (s["source"].get("recording") or {}).get("status") == "validated"}
    else:
        import sources

    trials: dict[str, dict] = {}
    takes: dict[str, Take] = {fid: Take(fid, film, args, out_dir)}

    def trial(name: str) -> dict:
        if name not in trials:
            trials[name] = yaml.safe_load((P.ROOT / "content" / "trial" / f"{name}.yaml").read_text(encoding="utf-8"))
        return trials[name]

    def take(name: str) -> Take:
        if name not in takes:
            takes[name] = Take(name, trial(name), args, out_dir)
        return takes[name]

    t, n = OPENING, 0
    segments, shots, chapters, subscribe = [], [], [], []
    sounds: list[tuple[list, dict]] = []     # (the `sfx` of a segment, what it made), for the sound effects
    picture = scene = None
    for chapter in film["chapters"]:
        for seg in chapter["segments"]:
            first = (seg.get("shots") or [{}])[0]
            picture, scene = seg.get("picture", first.get("picture", picture)), seg.get("scene", first.get("scene", scene))
            if picture is None or scene is None:
                sys.exit(f"error: chapter {chapter['id']}: a first segment with no picture or scene")
            wav = out_dir / f"{fid}-{args.voice}-{n:03d}.wav"
            effects = seg.get("sfx")
            if "reuse" in seg:
                name, narration = seg["reuse"].split(".")
                own = next((s for s in trial(name)["segments"] if s.get("narration") == narration), None)
                if effects is None and own is not None and seg.get("lines") is None:
                    effects = own.get("sfx")       # the whole segment of the short: its sounds come with it
                if own is not None and own.get("silent"):
                    # A line written on screen and never said (the opening card of « وتحسبونه هيّنًا »): no take to cut,
                    # timed from its length and its `hold`, as the short does (prepare.py).
                    lines = [l for i, l in enumerate(own["lines"]) if seg.get("lines") is None or i in seg["lines"]]
                    made = P.narration(None, *P.place([l["ar"] for l in lines], None), 0, lines, Path("-"))
                    if own.get("hold") and made["seconds"] < own["hold"]:
                        made["seconds"] = made["lines"][-1]["end"] = float(own["hold"])
                    made["silent"] = True
                else:
                    made = take(name).segment(narration, seg.get("lines"), wav)
            elif "narration" in seg:
                made = takes[fid].segment(seg["narration"], None, wav)
            elif "verses" in seg and recited is None:
                # Verses recited in one piece, or one verse cut at a pause sign (`upto`), as in a short: the film of
                # the cave stops 18:21 before the building over them (tafsir.muyassar.18.21).
                made = sources.passage(seg["verses"], out_dir, seg.get("upto"), film.get("digits"))
            elif "verse" in seg:
                made = P.verse_segment(recited, seg["verse"], out_dir, episode_name) if recited is not None else sources.verse(seg["verse"], out_dir, film.get("digits"))
            elif "pause" in seg:
                # A moment with no text at all (a gag played without a word): the ambience goes on under it.
                made = {"kind": "pause", "seconds": float(seg["pause"]), "file": None}
            elif read is None:
                made = sources.reading(seg["reading"], out_dir, draft=args.draft, part=seg.get("part"))
            else:
                if seg.get("part"):
                    sys.exit(f"error: {seg['reading']}: `part` is for the registry path; a film that reads a prepared episode plays the whole reading")
                source = read.get(seg["reading"])
                if source is None:
                    sys.exit(f"error: {seg['reading']} has no validated reading in the prepared episode {episode_name}")
                # The reader's extract alone (the episode plays it after an introduction by its own voice).
                extract = P.ROOT / "build" / "audio" / episode_name / "readings" / f"{seg['reading']}.level.wav"
                if not extract.is_file():
                    sys.exit(f"error: {extract.relative_to(P.ROOT)} is missing: python3 tools/audio/build.py --episode {episode_name}")
                copy = out_dir / f"{seg['reading'].replace('.', '-')}.wav"
                shutil.copyfile(extract, copy)
                src = source["source"]
                made = {"kind": "reading", "seconds": round(P.seconds(copy), 2), "file": f"trial/{copy.name}", "reference": src["reference"],
                        "text": src["display_ar"], "en": src["display_en"],
                        "credit": f"Reading: {src['recording']['reader']} · {src['translator']}"}
            # Two narration segments that follow each other are closer than a narration and a verse.
            if segments:
                close = made["kind"] == "narration" and segments[-1]["kind"] == "narration" and segments[-1]["chapter"] == chapter["id"]
                t += BETWEEN_LINES if close else BETWEEN
            if not chapters or chapters[-1]["id"] != chapter["id"]:
                chapters.append({"id": chapter["id"], "title": chapter["title"], "number": chapter.get("number"), "start": round(max(0.0, t - 0.2), 2)})
            made = {**made, "chapter": chapter["id"], "start": round(t, 2)}
            if "reuse" in seg and made["kind"] == "narration":
                made["reused"] = seg["reuse"]      # a short's own lines: a sketch counts its phrases on them (Film.tsx)
            # What the lines rest on (the tafsir of a line of meaning), as the short writes it under them: the film's
            # own `sources`, or those of the short's narration it takes. Written by the sketches' film only so far.
            cited = seg.get("sources") or (own.get("sources") if "reuse" in seg and own is not None else None)
            if cited and made["kind"] == "narration" and recited is None:
                made["refs"] = sources.references(cited, film.get("digits"))
            # A picture per phrase (the opening), or one for the segment.
            if "shots" in seg:
                phrases = [ph for line in made["lines"] for ph in line["phrases"]]
                if len(phrases) != len(seg["shots"]):
                    sys.exit(f"error: {seg.get('narration')}: {len(seg['shots'])} shots for {len(phrases)} phrases")
                made["center"] = True              # its text stays in the middle while the pictures change
                for k, (ph, shot) in enumerate(zip(phrases, seg["shots"])):
                    picture, scene = shot["picture"], shot["scene"]
                    shots.append({"start": round(t + (ph["start"] - 0.15 if k else 0), 2), "picture": picture, "scene": scene})
            elif not shots or (shots[-1]["picture"], shots[-1]["scene"]) != (picture, scene):
                shots.append({"start": round(t, 2), "picture": picture, "scene": scene})
            if seg.get("subscribe"):
                if made["kind"] != "narration" or t < 30:
                    sys.exit(f"error: the subscribe reminder at {t:.0f} s: never over a verse or a hadith, never in the first 30 s")
                subscribe.append(round(t + 0.4, 2))
            segments.append(made)
            if effects:
                sounds.append((effects, made))
            n += 1
            t += made["seconds"]
    end = segments[-1]["start"] + segments[-1]["seconds"]
    total = round(end + film["outro"], 2)

    # The pictures: the clip of each short, in its wide setting; and the film's own pictures (`pictures` of its
    # file: a clip with nothing drawn over it, given with --picture <name>=<clip>).
    own = film.get("pictures") or {}
    given = dict(x.split("=", 1) for x in (args.picture or []))
    pictures = {}
    for name in sorted({s["picture"] for s in shots}):
        if name in own:
            clip = out_dir / f"{fid}-{name}-clip.mp4"
            if name in given:
                shutil.copyfile(given[name], clip)
            if not clip.is_file():
                sys.exit(f"error: the film's own picture « {name} » has no clip: python3 tools/trial/clip.py --film {fid} --picture {name} --out <file>, then --picture {name}=<file>")
            base = own[name]["clip"]
            if "side" not in base or "horizon" not in base:
                sys.exit(f"error: pictures.{name}.clip needs `side` and `horizon` (it is only shown in the wide frame)")
            pictures[name] = {"clip": f"trial/{clip.name}", "clip_seconds": round(P.seconds(clip), 2), "bare": True,
                              **{k: base[k] for k in ("ground", "rate", "brightness", "veil", "side", "horizon", "shift") if k in base},
                              # the vertical film (9:16): the clip's own settings there, `portrait` of its file
                              "portrait": {**{k: base[k] for k in ("ground", "rate", "brightness", "veil") if k in base}, **(base.get("portrait") or {})}}
            continue
        clip = out_dir / f"{name}-clip.mp4"
        if not clip.is_file():
            sys.exit(f"error: {clip.relative_to(P.ROOT)} is missing: prepare the short « {name} » first (--trial {name} --draft --clip …)")
        base = trial(name)["clip"]
        pictures[name] = {"clip": f"trial/{clip.name}", "clip_seconds": round(P.seconds(clip), 2),
                          **{k: base[k] for k in ("ground", "rate", "brightness", "veil") if k in base}, **base["landscape"],
                          # the vertical film (9:16) shows the clip as its short does
                          "portrait": {k: base[k] for k in ("position", "shift", "brightness", "ground", "horizon", "rate", "veil") if k in base}}
    data = {"film": film["id"], "voice": args.voice, "voice_name": film["voices"][args.voice], "handle": film["handle"],
            # where the page has another name (TikTok): prop `platform` of the vertical film, as for a short
            "handles": yaml.safe_load((P.ROOT / "content" / "publish.yaml").read_text(encoding="utf-8")).get("handles", {}),
            "title": film["title"], "seconds": total, "outro": film["outro"], "chapters": chapters, "pictures": pictures,
            "shots": shots, "subscribe": subscribe, "segments": segments}
    # The ambience of each picture under the narration, silent under every verse and the hadith; it stays under
    # the calm picture of the end and leaves with it (tools/trial/ambience.py).
    bed = None
    # A picture of the film alone takes the ambience its file names: a short's id, or a recording of its own.
    def ambience_of(name: str) -> dict | None:
        if name not in own:
            return trial(name).get("ambience")
        named = own[name].get("ambience")
        return trial(named).get("ambience") if isinstance(named, str) else named
    specs = {name: ambience_of(name) for name in pictures}
    if all(specs.values()) and not args.no_ambience:
        import ambience
        quiet = [(s["start"], s["start"] + s["seconds"]) for s in segments if s["kind"] not in ("narration", "pause")]
        bed = ambience.bed(specs, [(s["start"], s["picture"]) for s in shots], quiet, total, out_dir / f"{fid}-{args.voice}-ambience", end=3.0)
        data["ambience"] = f"trial/{bed['file'].name}"
    # The sound effects, at the times of the film's own timeline; a sound that would play under a verse stops the run.
    effects = None
    if sounds:
        import sfx
        events = [(P.sound_at(made, at), sound, *lowered) for wanted, made in sounds for sound, at, *lowered in wanted]
        if any(sound == "scan" for _, sound, *_ in events):
            sys.exit("error: « scan » counts the word of one short: a film cannot play it yet")
        quiet = [(s["start"], s["start"] + s["seconds"]) for s in segments if s["kind"] not in ("narration", "pause")]
        effects = sfx.track(events, quiet, total, out_dir / f"{fid}-{args.voice}-sfx.wav", word=fid)
        data["sfx"] = f"trial/{effects['file'].name}"
    out = out_dir / f"{fid}-{args.voice}.json"
    out.write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding="utf-8")

    stamp = lambda x: f"{int(x // 60)}:{int(x % 60):02d}"
    if recited is None and sources.proposed:
        print("  not validated by the owner yet: " + "; ".join(sources.proposed))
    recitation = sum(s["seconds"] for s in segments if s["kind"] == "verse")
    for c in chapters:
        print(f"  {stamp(c['start'])}  {c['title']['en']}")
    print(f"  subscribe reminder at {', '.join(stamp(x) for x in subscribe)}")
    if bed:
        print("  ambience: " + ", ".join(f"{stamp(a)} {specs[name]['title']}" for a, _, name in bed["runs"]) + f"; silent under {len(bed['silent'])} stretches")
    if effects:
        print(f"  sound effects: {effects['summary']}")
    print(f"{out.relative_to(P.ROOT)}: {stamp(total)} ({total} s), {len(segments)} segments, {len(shots)} shots, "
          f"{stamp(recitation)} of recitation, {film['outro']} s of calm picture at the end")

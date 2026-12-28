"""tools/trial/rules.py refuses what the rules of the film-and-shorts model forbid, tried on a copy of the real
content with one thing broken each time. It passing on the real files (the CI) says they are clean, not that
the rules still bite. No text of a verse or of a hadith is typed here: it is taken from the copied registry."""

from __future__ import annotations

import json
import re
import shutil
import subprocess
import sys
from pathlib import Path

import pytest
import yaml

REPO = Path(__file__).resolve().parents[1]
RULES = REPO / "tools" / "trial" / "rules.py"


class Copy:
    """A copy of content/ without the audio and the takes, to break and check."""

    def __init__(self, root: Path):
        self.root = root

    def load(self, rel: str):
        return yaml.safe_load((self.root / rel).read_text(encoding="utf-8"))

    def dump(self, rel: str, data) -> None:
        (self.root / rel).write_text(yaml.safe_dump(data, allow_unicode=True, sort_keys=False, width=10_000), encoding="utf-8")

    def rules(self, *args: str) -> subprocess.CompletedProcess:
        return subprocess.run([sys.executable, str(RULES), "--root", str(self.root), *args],
                              capture_output=True, text=True, check=False)

    def source(self, sid: str) -> dict:
        for path in (self.root / "content" / "sources").glob("*.yaml"):
            for entry in yaml.safe_load(path.read_text(encoding="utf-8")):
                if entry["id"] == sid:
                    return entry
        raise KeyError(sid)

    def change_line(self, short: str, narration: str, index: int, new) -> str:
        """Replace the Arabic of a narration line (`new` maps the old text to the new one), in the short's file
        and in its voice text, so that only the rule under test is broken. Returns the new line."""
        spec = self.load(f"content/trial/{short}.yaml")
        seg = next(s for s in spec["segments"] if s.get("narration") == narration)
        old = seg["lines"][index]["ar"]
        seg["lines"][index]["ar"] = new(old)
        self.dump(f"content/trial/{short}.yaml", spec)
        voice = self.root / "content" / "voice-test" / f"{spec['text']}.txt"
        voice.write_text(voice.read_text(encoding="utf-8").replace(old, seg["lines"][index]["ar"]), encoding="utf-8")
        return seg["lines"][index]["ar"]


def _change_line_en(self, short: str, narration: str, index: int, new_text: str) -> str:
    """change_line for an English version (`lang: en`): the English line, in the file and in its voice text."""
    spec = self.load(f"content/trial/{short}.yaml")
    seg = next(s for s in spec["segments"] if s.get("narration") == narration)
    old = seg["lines"][index]["en"]
    seg["lines"][index]["en"] = new_text
    self.dump(f"content/trial/{short}.yaml", spec)
    voice = self.root / "content" / "voice-test" / f"{spec['text']}.txt"
    voice.write_text(voice.read_text(encoding="utf-8").replace(old, new_text), encoding="utf-8")
    return new_text


Copy.change_line_en = _change_line_en


@pytest.fixture
def copy(tmp_path: Path) -> Copy:
    shutil.copytree(REPO / "content", tmp_path / "content", ignore=shutil.ignore_patterns("audio", "takes"))
    return Copy(tmp_path)


def refused(done, message: str) -> None:
    assert done.returncode == 1, done.stdout[-2000:] + done.stderr[-2000:]
    assert message in done.stdout, done.stdout[-2500:]


def test_the_real_repository_has_no_error():
    done = subprocess.run([sys.executable, str(RULES), "--all"], capture_output=True, text=True, check=False)
    assert done.returncode == 0, done.stdout[-3000:] + done.stderr[-2000:]
    assert " 0 error(s)" in done.stdout and "error content" not in done.stdout


def test_an_unknown_verse_id(copy):
    spec = copy.load("content/trial/asked.yaml")
    verse = next(s for s in spec["segments"] if "verse" in s)
    verse["verse"] = "quran.21.9999"
    copy.dump("content/trial/asked.yaml", spec)
    refused(copy.rules(), "verse quran.21.9999 is not in the registry")


def test_the_synthetic_voice_never_says_five_words_of_a_verse(copy):
    quoted = " ".join(copy.source("quran.21.84")["text_ar"].split()[:5])
    line = copy.change_line("asked", "turn", 0, lambda old: f"{old} {quoted}")
    done = copy.rules()
    refused(done, "the synthetic voice says")
    assert "quran.21.84" in done.stdout and line in done.stdout


def test_a_verse_said_in_everyday_spelling_is_caught_too(copy):
    """The registry holds the Uthmani script; a narration line would be typed in everyday spelling: no vowels,
    and the dagger alef written as an alef (the end of 21:83). Built from the registry, never typed."""
    words = copy.source("quran.21.83")["text_ar"].replace("\u0640\u0670", "ا").replace("\u0670", "ا").split()[-5:]
    plain = " ".join(re.sub("[\u0610-\u061a\u064b-\u065f\u06d6-\u06ed\u0640]", "", w) for w in words)
    assert plain != " ".join(copy.source("quran.21.83")["text_ar"].split()[-5:])
    copy.change_line("asked", "turn", 0, lambda old: f"{old} {plain}")
    done = copy.rules()
    refused(done, "the synthetic voice says")
    assert "quran.21.83" in done.stdout


def test_the_voice_text_follows_the_lines(copy):
    spec = copy.load("content/trial/asked.yaml")
    voice = copy.root / "content" / "voice-test" / f"{spec['text']}.txt"
    rows = voice.read_text(encoding="utf-8").splitlines()
    rows[2] = rows[2] + " يا"
    voice.write_text("\n".join(rows) + "\n", encoding="utf-8")
    refused(copy.rules(), f"voice text {spec['text']}.txt differs from the lines of the file")


def test_a_reuse_of_a_narration_that_does_not_exist(copy):
    spec = copy.load("content/trial/dua.yaml")
    reused = next(s for c in spec["chapters"] for s in c["segments"] if "reuse" in s)
    reused["reuse"] = reused["reuse"].split(".")[0] + ".nothing-here"
    copy.dump("content/trial/dua.yaml", spec)
    refused(copy.rules(), "has no narration « nothing-here »")


def test_a_reuse_of_lines_out_of_range(copy):
    spec = copy.load("content/trial/film.yaml")
    reused = next(s for c in spec["chapters"] for s in c["segments"] if s.get("lines") and "reuse" in s)
    reused["lines"] = [0, 2, 9]
    copy.dump("content/trial/film.yaml", spec)
    refused(copy.rules(), "out of range")


def test_a_tirmidhi_hadith_graded_outside_the_policy(copy):
    sid = "hadith.tirmidhi.3247"
    registry = copy.load("content/sources/hadith.yaml")
    entry = next(e for e in registry if e["id"] == sid)
    next(g for g in entry["origin"]["grades"] if g["name"] == "Al-Albani")["grade"] = "Daif"
    copy.dump("content/sources/hadith.yaml", registry)
    refused(copy.rules(), f"reading {sid}: Al-Albani grades it « Daif », outside content/policy.yaml")


def test_a_reading_without_a_recording_is_an_error_but_a_warning_in_a_draft(copy):
    sid = "hadith.tirmidhi.3247"
    registry = copy.load("content/sources/hadith.yaml")
    del next(e for e in registry if e["id"] == sid)["recording"]
    copy.dump("content/sources/hadith.yaml", registry)
    refused(copy.rules(), f"reading {sid} has no recording")
    draft = copy.rules("--draft")
    assert draft.returncode == 0, draft.stdout[-2000:]
    assert re.search(rf"warning content/trial/\w+\.yaml: reading {sid} has no recording", draft.stdout), draft.stdout[-2000:]


def test_a_verse_with_no_cut_is_refused(copy):
    cuts = copy.root / "content" / "recitations" / "sayegh.json"
    data = json.loads(cuts.read_text(encoding="utf-8"))
    del data["verses"]["21:84"]
    cuts.write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8")
    refused(copy.rules(), "verse quran.21.84 has no cut")


def test_a_missing_field_and_an_empty_line(copy):
    spec = copy.load("content/trial/wall.yaml")
    del spec["clip"]["author"]
    next(s for s in spec["segments"] if "narration" in s)["lines"][0]["en"] = ""
    copy.dump("content/trial/wall.yaml", spec)
    done = copy.rules()
    refused(done, "missing field `clip.author`")
    assert "an empty ar or en" in done.stdout


def test_the_dedicated_thumbnails_of_a_film_are_checked(copy):
    spec = copy.load("content/trial/qarnayn.yaml")
    assert spec["thumbnail"]["options"]                  # the real file declares them (2026-11-21)
    spec["thumbnail"]["options"] = [
        {"name": "Bad Name", "at": "soon", "lines": ["one only"], "place": "middle", "extra": 1},
        {"name": "ok", "at": 340, "lines": ["a", "b"], "tag": "t", "place": "top", "brightness": 1.3},
    ]
    copy.dump("content/trial/qarnayn.yaml", spec)
    done = copy.rules("--film", "qarnayn")
    refused(done, "thumbnail.options[1]: `name` is lowercase")
    for message in ("`at` is a time of the film", "`lines` is two lines", "missing `tag`", "`place` is top, left or right", "unknown field(s) extra"):
        assert message in done.stdout, done.stdout[-2500:]
    assert "thumbnail.options[2]" not in done.stdout


def test_a_sign_no_font_of_the_project_can_draw_is_refused(copy):
    """Left to the machine's own font, « ﷺ » was a pixel font in a session and an empty box on a GitHub runner."""
    spec = copy.load("content/trial/asked.yaml")
    line = next(s for s in spec["segments"] if "narration" in s)["lines"][0]
    line["en"] = line["en"] + " 中"
    copy.dump("content/trial/asked.yaml", spec)
    refused(copy.rules(), "no glyph for « 中 » U+4E2D in Lora.ttf or Amiri-Regular.ttf")


def test_what_the_english_font_lacks_is_drawn_by_the_arabic_one():
    sys.path.insert(0, str(REPO / "tools" / "trial"))
    import rules
    lora, amiri = rules.codepoints("Lora.ttf"), rules.codepoints("Amiri-Regular.ttf")
    for sign in "ﷺḍḥ":            # the Prophet ﷺ, al-Khiḍr, Muḥammad: in the translations and the English lines
        assert ord(sign) not in lora and ord(sign) in amiri, sign
    assert rules.no_glyph("And the Prophet ﷺ told us that al-Khiḍr said: “…”", "latin") == []
    assert rules.no_glyph("والنبي صلى الله عليه وسلم قال: «…»، ليه؟!", "lines") == []
    assert rules.no_glyph("a → b", "latin") == ["« → » U+2192"]


def test_a_refused_word_is_a_warning_not_an_error(copy):
    line = copy.change_line("asked", "turn", 0, lambda old: f"شالتهم {old}")
    done = copy.rules()
    assert done.returncode == 0, done.stdout[-2000:]
    assert "warning content/trial/asked.yaml: refused wording « shalathum »" in done.stdout and line in done.stdout


def test_the_refused_words_hit_what_they_must_and_nothing_else():
    sys.path.insert(0, str(REPO / "tools" / "trial"))
    import rules
    wording = yaml.safe_load((REPO / "content" / "wording.yaml").read_text(encoding="utf-8"))["refused"]
    patterns = {e["id"]: [rules.whole(p) for p in e["patterns"]] for e in wording}

    def hit(entry: str, text: str) -> bool:
        folded = " ".join(rules.words_of(text))
        return any(p.search(folded) for p in patterns[entry])

    assert hit("shalathum", "ده شالتهم")
    for text in ("اللي سكت", "ساكت", "بتسكّتنا", "مسكّتانا", "بتسكّتك"):
        assert hit("silence-for-not-asking", text), text
    assert hit("broke", "كل حاجة اتكسرت") and hit("broke", "اللي بتتكسر") and hit("kinds-of-decree", "أنواع القدر")
    assert hit("proverb-of-patience", "مضرب المثل في الصبر")
    assert hit("young-man", "راجل شاب كبير") and not hit("young-man", "راسه شابت") and not hit("young-man", "الشباب")


# ---- A series of shorts that stand alone: what a narration rests on, a passage recited without a break ----------

def set_sources(copy, short: str, narration: str, sources: list[str]) -> None:
    spec = copy.load(f"content/trial/{short}.yaml")
    next(s for s in spec["segments"] if s.get("narration") == narration)["sources"] = sources
    copy.dump(f"content/trial/{short}.yaml", spec)


def test_a_series_is_checked_with_its_shorts(copy):
    done = copy.rules("--film", "ayah", "--draft")
    assert done.returncode == 0, done.stdout[-3000:]
    shorts = len(copy.load("content/trial/ayah.yaml")["shorts"])
    assert f"series ayah: {shorts} short(s), 0 error(s)" in done.stdout


def test_a_narration_rests_on_a_hadith_or_a_tafsir_of_the_policy(copy):
    set_sources(copy, "caravan", "meaning", ["tafsir.muyassar.39.53"])           # the tafsir of a verse another short recites
    refused(copy.rules("--film", "ayah", "--draft"), "which this short does not recite")
    set_sources(copy, "caravan", "meaning", ["tafsir.razi.62.11"])               # not in the registry
    refused(copy.rules("--film", "ayah", "--draft"), "source tafsir.razi.62.11 is not in the registry")
    set_sources(copy, "caravan", "meaning", ["tafsir.muyassar.62.11"])
    assert copy.rules("--film", "ayah", "--draft").returncode == 0
    policy = copy.load("content/policy.yaml")                                    # a tafsir the owner did not let in
    del policy["tafsir"]["editions"]["muyassar"]
    copy.dump("content/policy.yaml", policy)
    refused(copy.rules("--film", "ayah", "--draft"), "tafsir « muyassar » is outside content/policy.yaml")


def test_a_narration_may_name_a_verse_it_tells_in_its_own_words(copy):
    """« تلات قمصان » (2026-12-03): a story told between two recitations writes the number of the verse it tells
    (`sources: [quran.S.A]`, « يوسف 15 »). A tafsir of that verse is then accepted in the short, the credits name the
    verse as told, and the voice still says none of its words (every line is checked against every verse)."""
    set_sources(copy, "caravan", "meaning", ["tafsir.muyassar.39.53"])           # the tafsir of a verse this short neither recites nor tells
    refused(copy.rules("--film", "ayah", "--draft"), "which this short does not recite")
    set_sources(copy, "caravan", "meaning", ["quran.39.53", "tafsir.muyassar.39.53"])   # told here, its number written: its tafsir explains it
    assert copy.rules("--film", "ayah", "--draft").returncode == 0
    refs = tool("sources").references(["quran.12.19", "quran.12.21", "tafsir.muyassar.12.19"])
    assert refs["ar"].startswith("يوسف 19، 21 · ") and refs["en"].startswith("Yusuf 12:19, 12:21 · ")
    publish = tool("publish")
    assert publish.quotes_of([{"narration": "x", "sources": ["quran.12.19"]}]) == [("told", "quran.12.19")]
    lines, hadith, verse = publish.quoted([("told", "quran.12.19")], {"quran.12.19": tool("sources").described("quran.12.19")})
    assert lines == ["• Surah Yusuf (12:19) (told in the narration's own words) · https://quran.com/12/19"] and not hadith and not verse


def test_a_report_outside_the_hadith_policy_is_refused(copy):
    path = copy.root / "content" / "sources" / "hadith.yaml"
    entries = yaml.safe_load(path.read_text(encoding="utf-8"))
    next(e for e in entries if e["id"] == "hadith.bukhari.936")["ref"]["collection"] = "wahidi"
    path.write_text(yaml.safe_dump(entries, allow_unicode=True, sort_keys=False, width=100_000), encoding="utf-8")
    refused(copy.rules("--film", "ayah", "--draft"), "source hadith.bukhari.936: collection « wahidi » is outside content/policy.yaml")


def test_one_hadith_outside_the_collections_is_allowed_alone_on_the_owner_s_word(copy):
    """2026-12-27, the bee of « أعطى كل شيء خلقه » (his choice: « Oui, ce hadith seulement »): content/policy.yaml names this one
    hadith, by its id. Any other of the same book stays refused, its scholar's grade is still asked, and it is never read."""
    sid = "hadith.jami.5846"
    assert copy.rules("--film", "khalq", "--draft").returncode == 0 and validate(copy).returncode == 0
    policy = copy.load("content/policy.yaml")
    assert "jami" not in policy["hadith"]["collections"] and list(policy["hadith"]["exceptions"]) == [sid]

    path = "content/sources/hadith.yaml"
    entries = copy.load(path)
    entry = next(e for e in entries if e["id"] == sid)
    entry["origin"]["grades"][0]["grade"] = "Daif"
    copy.dump(path, entries)
    refused(copy.rules("--film", "khalq", "--draft"), f"{sid}: Al-Albani grades it « Daif », outside content/policy.yaml")

    entry["origin"]["grades"][0]["grade"] = "Hasan"
    entries.append({**entry, "id": "hadith.jami.5847", "ref": {"collection": "jami", "number": 5847}})
    copy.dump(path, entries)
    assert "hadith.jami.5847]: collection 'jami' is outside content/policy.yaml" in validate(copy).stdout

    entries = entries[:-1]
    assert entry["status"] == "validated" and "text_en" not in entry          # no API publishes its translation: this one alone
    other = next(e for e in entries if e["id"] == "hadith.bukhari.5409")
    english = other.pop("text_en")
    copy.dump(path, entries)
    assert "hadith.bukhari.5409]: a validated hadith needs text_en" in validate(copy).stdout

    other["text_en"] = english
    copy.dump(path, entries)
    spec = copy.load("content/trial/nahla.yaml")
    next(s for s in spec["segments"] if "card" in s)["reading"] = sid
    for s in spec["segments"]:
        s.pop("card", None), s.pop("on_card", None)
    copy.dump("content/trial/nahla.yaml", spec)
    refused(copy.rules("--film", "khalq", "--draft"), f"reading {sid}: a hadith of hadith.exceptions (content/policy.yaml) is shown on a card, never read")


def test_the_voice_tells_a_report_and_never_reads_it(copy):
    """Four words in a row of the report a narration rests on are refused; what every line says of the Prophet ﷺ
    (the blessing after his name) is in the report too and is not a quotation."""
    assert copy.rules("--film", "ayah", "--draft").returncode == 0               # the lines say the blessing: accepted
    words = copy.source("hadith.bukhari.936")["text_ar"].rsplit("وسلم", 1)[1].split()[:4]
    line = copy.change_line("caravan", "open", 1, lambda old: old + " " + " ".join(words))
    done = copy.rules("--film", "ayah", "--draft")
    refused(done, "the synthetic voice says")
    # Both reports this narration rests on say these four words: the error names the one listed first. (Until the
    # sources were validated, a warning listed every proposed source and this passed whatever the error named.)
    said = next(row for row in done.stdout.splitlines() if "the synthetic voice says" in row)
    assert ("hadith.muslim.863a" in said or "hadith.bukhari.936" in said) and line in done.stdout


def test_a_hadith_read_keeps_its_words_and_not_the_blessing(copy):
    """The words of a hadith read by a real voice are never said by the synthetic one; the blessing after the
    Prophet's name ﷺ, in every line and in the hadith's words too, is not a quotation of it (as for a report told).
    The card of Muslim 2664 is made to show its whole text, chain and blessing included; no text is typed here."""
    path = copy.root / "content" / "sources" / "hadith.yaml"
    entries = yaml.safe_load(path.read_text(encoding="utf-8"))
    entry = next(e for e in entries if e["id"] == "hadith.muslim.2664")
    assert "صلى الله عليه وسلم" in entry["text_ar"]
    entry["excerpt_ar"] = entry["text_ar"]
    path.write_text(yaml.safe_dump(entries, allow_unicode=True, sort_keys=False, width=100_000), encoding="utf-8")
    line = next(l["ar"] for s in copy.load("content/trial/law.yaml")["segments"] for l in s.get("lines") or []
                if "صلى الله عليه وسلم" in l["ar"])
    done = copy.rules("--film", "qadar", "--draft")
    assert "the synthetic voice says" not in done.stdout, done.stdout[-2500:]     # the blessing alone: accepted
    assert line in (copy.root / "content" / "trial" / "law.yaml").read_text(encoding="utf-8")
    words = [w for w in entry["text_ar"].rsplit("وسلم", 1)[1].split() if re.search("[\u0621-\u064a]", w)][:5]
    copy.change_line("law", "turn", 0, lambda old: old + " " + " ".join(words))
    done = copy.rules("--film", "qadar", "--draft")
    refused(done, "the synthetic voice says")
    assert "hadith.muslim.2664" in done.stdout


def test_a_passage_is_verses_that_follow_one_another_with_cuts_that_touch(copy):
    spec = copy.load("content/trial/duha.yaml")
    first = next(s for s in spec["segments"] if "verses" in s)
    kept = list(first["verses"])
    first["verses"] = [kept[0], kept[2]]
    copy.dump("content/trial/duha.yaml", spec)
    refused(copy.rules("--film", "ayah", "--draft"), "a passage is made of verses that follow one another in one surah")
    first["verses"] = kept
    copy.dump("content/trial/duha.yaml", spec)
    cuts_path = copy.root / "content" / "recitations" / "sayegh.json"
    cuts = json.loads(cuts_path.read_text(encoding="utf-8"))
    cuts["verses"]["93:2"]["start"] += 0.4
    cuts_path.write_text(json.dumps(cuts, ensure_ascii=False), encoding="utf-8")
    refused(copy.rules("--film", "ayah", "--draft"), "their cuts do not touch in the reciter's file")


def test_a_short_without_a_clip_is_a_warning_until_its_videos_are_validated(copy):
    spec = copy.load("content/trial/caravan.yaml")
    spec.pop("clip", None)
    spec.pop("validated", None)          # the real short is validated: first, a short whose videos are not yet
    copy.dump("content/trial/caravan.yaml", spec)
    done = copy.rules("--film", "ayah", "--draft")
    assert done.returncode == 0 and "no `clip` yet" in done.stdout, done.stdout[-2000:]
    spec["validated"] = {"by": "owner", "on": "2026-11-11", "what": ["voice"]}
    copy.dump("content/trial/caravan.yaml", spec)
    refused(copy.rules("--film", "ayah", "--draft"), "missing field `clip.source`")



# ---- the series « سنريهم آياتنا »: science sources, a verse cut at a pause sign, a generated clip -----------------

HUBBLE = {
    "id": "science.hubble-1929", "type": "science",
    "ref": {"author": "Edwin Hubble", "title": "A relation between distance and radial velocity among extra-galactic nebulae",
            "publication": "Proceedings of the National Academy of Sciences 15 (3): 168-173", "year": 1929},
    "url": "https://doi.org/10.1073/pnas.15.3.168",
    "label": {"ar": "هابل، ١٩٢٩", "en": "Hubble, PNAS, 1929"},
    "claim": "galaxies recede from us, the faster the farther (1929)",
    "checked": {"on": "2026-11-12", "sources": ["https://en.wikipedia.org/wiki/Hubble%27s_law"]},
    "status": "proposed",
    "notes": "a paper, not a quoted text: it carries labels, no text",
}
PAUSES = "ۖۗۚۛۘۙۜ"


def add_science(copy, **change) -> dict:
    entry = {k: v for k, v in {**HUBBLE, **change}.items() if v is not None}
    (copy.root / "content" / "sources" / "science.yaml").write_text(
        yaml.safe_dump([entry], allow_unicode=True, sort_keys=False, width=10_000), encoding="utf-8")
    return entry


def validate(copy) -> subprocess.CompletedProcess:
    """scripts/validate.py on the copy (it reads the schemas and the content next to it)."""
    shutil.copytree(REPO / "schemas", copy.root / "schemas", dirs_exist_ok=True)
    (copy.root / "scripts").mkdir(exist_ok=True)
    shutil.copy(REPO / "scripts" / "validate.py", copy.root / "scripts" / "validate.py")
    return subprocess.run([sys.executable, str(copy.root / "scripts" / "validate.py")], capture_output=True, text=True, check=False)


def tool(name: str):
    """A module of tools/trial/ (they are scripts: put the directory on the path)."""
    sys.path.insert(0, str(REPO / "tools" / "trial"))
    return __import__(name)


def test_a_science_source_is_accepted_in_a_narration(copy):
    add_science(copy)
    set_sources(copy, "caravan", "meaning", ["tafsir.muyassar.62.11", "science.hubble-1929"])
    done = copy.rules("--film", "ayah", "--draft")
    assert done.returncode == 0, done.stdout[-2000:]
    assert "source science.hubble-1929" in done.stdout            # proposed, listed like the others
    set_sources(copy, "caravan", "meaning", ["science.hubble-1929"])     # no recited verse and no text needed
    assert copy.rules("--film", "ayah", "--draft").returncode == 0


def test_a_science_source_needs_its_label(copy):
    add_science(copy, label=None)
    set_sources(copy, "caravan", "meaning", ["science.hubble-1929"])
    refused(copy.rules("--film", "ayah", "--draft"), "science source science.hubble-1929 has no label")
    done = validate(copy)                                         # the registry refuses it too, at its schema
    assert done.returncode == 1 and "science" in done.stdout + done.stderr, done.stdout[-2000:] + done.stderr[-1000:]
    add_science(copy)
    done = validate(copy)
    assert done.returncode == 0, done.stdout[-2000:]


def test_a_science_source_is_a_label_never_a_text(copy):
    add_science(copy, text_ar="نص")
    assert validate(copy).returncode == 1
    add_science(copy, ref={**HUBBLE["ref"], "year": "1929"})
    assert validate(copy).returncode == 1


def test_a_science_source_is_not_a_verse_nor_a_reading(copy):
    add_science(copy)
    spec = copy.load("content/trial/caravan.yaml")
    next(s for s in spec["segments"] if "verse" in s)["verse"] = "science.hubble-1929"
    copy.dump("content/trial/caravan.yaml", spec)
    refused(copy.rules("--film", "ayah", "--draft"), "verse science.hubble-1929 is a source of type « science »")
    spec = copy.load("content/trial/duha.yaml")
    passage = next(s for s in spec["segments"] if "verses" in s)
    passage["verses"] = ["science.hubble-1929", *passage["verses"][1:]]
    copy.dump("content/trial/duha.yaml", spec)
    refused(copy.rules("--film", "ayah", "--draft"), "verse science.hubble-1929 is a source of type « science »")


def cut_at_a_pause(copy) -> tuple[str, str, int]:
    """A verse a short recites whose text has a pause sign inside it: its id, its short, and the number of the word
    the sign follows."""
    for sid, short in (("quran.62.11", "caravan"), ("quran.39.53", "hope")):
        tokens = copy.source(sid)["text_ar"].split()
        count = 0
        for i, token in enumerate(tokens):
            count += any(ch.isalpha() for ch in token)
            following = tokens[i + 1] if i + 1 < len(tokens) else ""
            if count and i + 1 < len(tokens) and any(c in PAUSES for c in token + following):
                return sid, short, count
    raise AssertionError("no verse with a pause sign among the ones the shorts recite")


def test_a_verse_is_never_cut_in_a_new_short(copy):
    # The owner's rule (2026-11-19): « ne jamais couper ayah au milieu ». A short made after it recites whole verses,
    # even at a pause sign; the shorts validated before it keep their cut (rules.CUT_BEFORE_THE_RULE).
    sid, short, n = cut_at_a_pause(copy)
    assert short not in tool("rules").CUT_BEFORE_THE_RULE
    spec = copy.load(f"content/trial/{short}.yaml")
    verse = next(s for s in spec["segments"] if s.get("verse") == sid)
    del verse["verse"]
    verse.update({"verses": [sid], "upto": n})
    copy.dump(f"content/trial/{short}.yaml", spec)
    refused(copy.rules("--film", "ayah", "--draft"), "a verse is always recited whole")


def test_the_shorts_cut_before_the_rule_still_pass(copy):
    rules = tool("rules")
    cut = {p.stem for p in (copy.root / "content" / "trial").glob("*.yaml") if "upto:" in p.read_text(encoding="utf-8")}
    assert cut == rules.CUT_BEFORE_THE_RULE


def test_a_pause_is_a_moment_with_no_text(copy):
    # « الصاحب ساحب »: moments played without a word, the drawing alone (a `pause` segment, tools/trial/prepare.py).
    spec = copy.load("content/trial/caravan.yaml")
    spec["segments"].insert(0, {"pause": 6, "scene": spec["segments"][0]["scene"]})
    copy.dump("content/trial/caravan.yaml", spec)
    done = copy.rules("--film", "ayah", "--draft")
    assert done.returncode == 0, done.stdout[-2000:]
    spec["segments"][0] = {"pause": 0, "scene": spec["segments"][1]["scene"]}
    copy.dump("content/trial/caravan.yaml", spec)
    refused(copy.rules("--film", "ayah", "--draft"), "is a length in seconds, a positive number")
    spec["segments"][0] = {"pause": 6}
    copy.dump("content/trial/caravan.yaml", spec)
    refused(copy.rules("--film", "ayah", "--draft"), "a pause shows a scene")


def test_upto_cuts_one_verse_only(copy):
    spec = copy.load("content/trial/duha.yaml")
    first = next(s for s in spec["segments"] if "verses" in s)
    assert len(first["verses"]) >= 2
    first["upto"] = 3
    copy.dump("content/trial/duha.yaml", spec)
    refused(copy.rules("--film", "ayah", "--draft"), "`upto` cuts one verse after its Nth word")
    first["verses"] = first["verses"][:1]                          # one verse and no `upto`: that is `verse:`
    del first["upto"]
    copy.dump("content/trial/duha.yaml", spec)
    refused(copy.rules("--film", "ayah", "--draft"), "`verses` is a list of two verses or more")


def test_a_cut_verse_lasts_what_its_kept_words_last(copy):
    rules = tool("rules")
    repo = rules.Repo(copy.root)
    checker = rules.Checker(repo, rules.Findings(), True)
    sid, _, n = cut_at_a_pause(copy)
    cut = checker.seconds_of({"verses": [sid], "upto": n})
    whole = repo.cuts[sid.removeprefix("quran.").replace(".", ":")]["seconds"]
    assert 0 < cut < whole


def test_a_generated_clip_needs_no_pixabay_id(copy):
    spec = copy.load("content/trial/caravan.yaml")
    spec["clip"] = {"source": "generated", "kind": "night", "seconds": 20, "brightness": 1.0}
    copy.dump("content/trial/caravan.yaml", spec)
    done = copy.rules("--film", "ayah", "--draft")
    assert done.returncode == 0, done.stdout[-2000:]
    del spec["clip"]["kind"]
    copy.dump("content/trial/caravan.yaml", spec)
    refused(copy.rules("--film", "ayah", "--draft"), "missing field `clip.kind`")


def test_a_generated_clip_is_not_credited_and_photos_are():
    publish = tool("publish")
    photo = {"file": "signs/webb.jpg", "credit": "NASA, ESA, CSA, STScI", "licence": "CC BY 4.0", "page": "https://esawebb.org/images/weic2209a/"}
    night = {"clip": {"source": "generated", "kind": "night", "seconds": 20}, "ambience": {"source": "bigsoundbank", "author": "J. S."}, "photos": [photo]}
    other = {"clip": {"source": "generated", "kind": "night", "seconds": 20}, "photos": [photo]}
    assert publish.footage([night, other]) == "Images: NASA, ESA, CSA, STScI (CC BY 4.0) · Ambience: BigSoundBank (J. S.)"
    filmed = {"clip": {"source": "pixabay", "id": 1, "author": "Someone"}}
    assert publish.footage([filmed, night]).startswith("Footage: Pixabay (Someone) · Images: ")
    assert publish.footage([{"clip": {"source": "generated"}}]) == ""


def test_the_references_of_a_narration_list_the_science_sources_last(monkeypatch):
    sources = tool("sources")
    monkeypatch.setattr(sources, "_registry", {**sources.registry(), HUBBLE["id"]: HUBBLE})
    monkeypatch.setattr(sources, "proposed", [])
    refs = sources.references(["science.hubble-1929", "tafsir.muyassar.62.11", "hadith.muslim.863a"])
    assert refs["ar"].endswith("هابل، ١٩٢٩") and refs["en"].endswith("Hubble, PNAS, 1929")
    assert refs["ar"].startswith("رواه") and refs["ar"].count(" · ") == 2
    assert "source science.hubble-1929" in sources.proposed
    line = tool("publish").rests_on("science", "science.hubble-1929")
    assert line == ("• Edwin Hubble, A relation between distance and radial velocity among extra-galactic nebulae, "
                    "Proceedings of the National Academy of Sciences 15 (3): 168-173, 1929 · https://doi.org/10.1073/pnas.15.3.168")
    with pytest.raises(SystemExit):                                # a science source is not a verse
        sources.described("science.hubble-1929")
    with pytest.raises(SystemExit):
        sources.references(["science.nowhere"])


def test_a_verse_cut_keeps_its_first_words_and_its_first_sentence():
    script = tool("script")
    text = "أَلَمْ تَرَ ۖ إِلَى ٱلَّذِينَ ۚ خَرَجُوا"
    assert script.first_words(text, 2) == "أَلَمْ تَرَ ۖ"
    assert script.first_words(text, 3) == "أَلَمْ تَرَ ۖ إِلَى"
    assert script.stops_after(text, 2) and script.stops_after(text, 4) and not script.stops_after(text, 3)
    attached = "قَالَ رَبِّ ٱشْرَحْ لِىۖ صَدْرِى"              # the sign is attached to word 4
    assert script.stops_after(attached, 4) and not script.stops_after(attached, 3)
    assert script.first_sentence("He said it. And then he left. Done") == "He said it."
    assert script.first_sentence("No full stop inside") == "No full stop inside"


def test_a_turn_refused_in_the_narration_only_is_not_checked_on_titles():
    """« tafsir-named-in-narration » (where: narration): the voice must not name the tafsir, a description may."""
    import importlib.util
    spec = importlib.util.spec_from_file_location("rules_where", REPO / "tools" / "trial" / "rules.py")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    warned = []

    class Out:
        def warn(self, file, message):
            warned.append(message)

    class Repo:
        refused_re = [({"id": "tafsir-named-in-narration", "where": "narration", "instead": "x"},
                       [module.whole("(?:وال|ال)سعدي")])]

    check = module.Checker.__new__(module.Checker)
    check.repo, check.out = Repo(), Out()
    check.wording("f.yaml", "السعدي قال: كده.")
    assert len(warned) == 1
    check.wording("f.yaml", "وكلام السعدي عنها.", "description")
    assert len(warned) == 1


def test_a_narration_rests_on_a_page_of_fiqh_of_the_policy(copy):
    set_sources(copy, "caravan", "meaning", ["fiqh.kuwaiti.24.238"])             # no recited verse needed, unlike a tafsir
    path = copy.root / "content" / "sources" / "fiqh.yaml"
    entries = yaml.safe_load(path.read_text(encoding="utf-8"))
    entry = next(e for e in entries if e["id"] == "fiqh.kuwaiti.24.238")
    entry["status"] = "proposed"                                                 # whatever the owner has validated since
    entry.pop("validated_by", None)
    path.write_text(yaml.safe_dump(entries, allow_unicode=True, sort_keys=False, width=100_000), encoding="utf-8")
    done = copy.rules("--film", "ayah", "--draft")
    assert done.returncode == 0, done.stdout[-2000:]
    assert "source fiqh.kuwaiti.24.238" in done.stdout                           # proposed, listed like the others
    text = entry.pop("text_ar")                                                  # a page with no text
    path.write_text(yaml.safe_dump(entries, allow_unicode=True, sort_keys=False, width=100_000), encoding="utf-8")
    refused(copy.rules("--film", "ayah", "--draft"), "source fiqh.kuwaiti.24.238 has no text in the registry")
    entry["text_ar"] = text
    path.write_text(yaml.safe_dump(entries, allow_unicode=True, sort_keys=False, width=100_000), encoding="utf-8")
    policy = copy.load("content/policy.yaml")                                    # an edition the owner did not let in
    del policy["fiqh"]["editions"]["kuwaiti"]
    copy.dump("content/policy.yaml", policy)
    refused(copy.rules("--film", "ayah", "--draft"), "fiqh « kuwaiti » is outside content/policy.yaml")
    assert "fiqh 'kuwaiti' is outside content/policy.yaml" in validate(copy).stdout                # and the registry check says the same


def test_the_references_merge_the_pages_of_fiqh(monkeypatch):
    sources = tool("sources")
    page = lambda n, text="x": {"id": f"fiqh.kuwaiti.24.{n}", "type": "fiqh", "ref": {"edition": "kuwaiti", "volume": 24, "page": n},
                                "text_ar": text, "status": "proposed"}
    monkeypatch.setattr(sources, "_registry", {**sources.registry(), **{f"fiqh.kuwaiti.24.{n}": page(n) for n in (234, 238, 239)}})
    monkeypatch.setattr(sources, "proposed", [])
    refs = sources.references(["fiqh.kuwaiti.24.239", "fiqh.kuwaiti.24.238"])
    assert refs["ar"] == "الموسوعة الفقهية الكويتية 24/238-239"          # 1 2 3 (the owner, 2026-11-17); a hyphen-minus in Arabic
    assert refs["en"] == "Kuwaiti Encyclopedia of Islamic Jurisprudence 24/238–239"
    apart = sources.references(["fiqh.kuwaiti.24.234", "fiqh.kuwaiti.24.238", "fiqh.kuwaiti.24.239"])
    assert apart["ar"].endswith("24/234، 238-239") and apart["en"].endswith("24/234, 238–239")
    assert sources.references(["fiqh.kuwaiti.24.238", "fiqh.kuwaiti.24.239"], "latin")["ar"] == "الموسوعة الفقهية الكويتية 24/238-239"
    assert sources.num(863) == "863" and sources.num(863, "latin") == "863"               # the old option changes nothing
    outside = {**page(238), "id": "fiqh.shafii.24.238", "ref": {"edition": "shafii", "volume": 24, "page": 238}}
    monkeypatch.setitem(sources.registry(), outside["id"], outside)
    with pytest.raises(SystemExit):
        sources.references([outside["id"]])
    nothing = {**page(235), "text_ar": None}
    monkeypatch.setitem(sources.registry(), nothing["id"], nothing)
    with pytest.raises(SystemExit):
        sources.references([nothing["id"]])


def test_a_misprint_of_the_english_is_corrected_on_screen_only(copy):
    # The owner's decision (2026-11-17): two misprints of the published translation are corrected in the subtitle, and
    # noted in the registry; the registry's text stays as published.
    sources = tool("sources")
    entry = sources.registry()["hadith.muslim.572a"]
    assert "for. get" in entry["text_en"] and "for. get" in entry["excerpt_en"]
    assert sources.described("hadith.muslim.572a")["display_en"] == "But I am a human being and I forget as you forget, so when I forget, remind me"
    entries = copy.load("content/sources/hadith.yaml")                         # a correction whose misprint is not there
    next(e for e in entries if e["id"] == "hadith.muslim.572a")["en_corrections"][0]["published"] = "no such misprint"
    copy.dump("content/sources/hadith.yaml", entries)
    assert "en_corrections: « no such misprint » is not in the English text shown" in validate(copy).stdout


# ---- a part of a hadith's reading (`parts` of the registry, `part:` of a segment) --------------------------------

PART_SID = "hadith.tirmidhi.3247"       # read by asked.yaml (a short), dua.yaml (a film)


def add_part(copy, name: str = "second", short: str | None = "asked", **change) -> dict:
    """Give PART_SID a part: its excerpts are cut from the copied registry's own text (never typed), its recording
    is the second half of the entry's recording. `change` overrides fields of the part; `short`: its segment
    plays the part."""
    registry = copy.load("content/sources/hadith.yaml")
    entry = next(e for e in registry if e["id"] == PART_SID)
    words = entry["text_ar"][entry["text_ar"].find('"') + 1:entry["text_ar"].rfind('"')].split()
    rec = entry["recording"]
    middle = (rec["start"] + rec["end"]) / 2
    part = {"excerpt_ar": " ".join(words[len(words) // 2:]), "excerpt_en": entry["text_en"][len(entry["text_en"]) // 2:],
            "recording": {"start": round(middle, 2), "end": rec["end"], "status": "proposed"}, **change}
    entry["parts"] = {name: part}
    copy.dump("content/sources/hadith.yaml", registry)
    if short:
        spec = copy.load(f"content/trial/{short}.yaml")
        seg = next(s for s in spec["segments"] if s.get("reading") == PART_SID)
        seg["part"] = name
        copy.dump(f"content/trial/{short}.yaml", spec)
    return part


def test_a_part_of_a_reading_is_accepted(copy):
    add_part(copy)
    done = copy.rules()
    assert done.returncode == 0, done.stdout[-2500:]
    checked = validate(copy)
    assert checked.returncode == 0 and " 0 error(s)" in checked.stdout, checked.stdout[-2500:]


def test_an_unknown_part_is_refused(copy):
    add_part(copy)
    spec = copy.load("content/trial/asked.yaml")
    next(s for s in spec["segments"] if s.get("reading") == PART_SID)["part"] = "first"
    copy.dump("content/trial/asked.yaml", spec)
    refused(copy.rules(), f"reading {PART_SID}: unknown part « first »")


def test_a_part_without_a_recording_is_an_error_but_a_warning_in_a_draft(copy):
    add_part(copy)
    registry = copy.load("content/sources/hadith.yaml")
    del next(e for e in registry if e["id"] == PART_SID)["recording"]
    copy.dump("content/sources/hadith.yaml", registry)
    refused(copy.rules(), f"reading {PART_SID} part second has no recording")
    assert copy.rules("--draft").returncode == 0


def test_a_part_outside_the_recording_is_refused_by_validate(copy):
    registry = copy.load("content/sources/hadith.yaml")
    end = next(e for e in registry if e["id"] == PART_SID)["recording"]["end"]
    add_part(copy, short=None, recording={"start": end - 1, "end": end + 5, "status": "proposed"})
    checked = validate(copy)
    assert checked.returncode == 1 and "is outside the hadith's recording" in checked.stdout, checked.stdout[-2500:]


def test_a_part_excerpt_is_a_passage_of_the_text(copy):
    add_part(copy, short=None, excerpt_ar="كلام ليس في الحديث")
    checked = validate(copy)
    assert checked.returncode == 1 and "excerpt_ar is not a passage of the Prophet's words" in checked.stdout, checked.stdout[-2500:]


def test_the_script_counts_the_length_of_a_part(copy):
    part = add_part(copy, short=None)
    script = tool("script")
    sources = {e["id"]: e for e in copy.load("content/sources/hadith.yaml")}
    whole, seconds_whole = script.quote(PART_SID, sources, {})
    shown, seconds = script.quote(PART_SID, sources, {}, "second")
    assert seconds == pytest.approx(part["recording"]["end"] - part["recording"]["start"])
    assert seconds < seconds_whole
    assert part["excerpt_ar"] in shown and "extrait « second »" in shown and "extrait" not in whole


def test_a_part_takes_reader_and_file_from_the_recording(copy):
    add_part(copy, short=None)
    script = tool("script")
    entry = next(e for e in copy.load("content/sources/hadith.yaml") if e["id"] == PART_SID)
    view = script.part_view(entry, "second")
    for key in ("reader", "item", "file", "license"):
        assert view["recording"][key] == entry["recording"][key]
    assert view["recording"]["start"] == entry["parts"]["second"]["recording"]["start"]
    assert script.part_view(entry, "nope") is None and "parts" not in view


def test_a_part_said_by_another_voice_has_its_own_file(copy):
    """A part may name its own reader, item, file and license (a dhikr said by a reciter, after the hadith read by the
    collection's reader): its times are in its own file, not inside the entry's recording, and it is played from there."""
    own = {"reader": "Another voice", "item": "https://archive.org/details/another-item",
           "file": "https://archive.org/download/another-item/another.mp3", "license": "none stated on the archive.org item"}
    add_part(copy, short=None, recording={"start": 5000.0, "end": 5010.0, "status": "proposed", **own})
    checked = validate(copy)
    assert checked.returncode == 0 and " 0 error(s)" in checked.stdout, checked.stdout[-2500:]
    entry = next(e for e in copy.load("content/sources/hadith.yaml") if e["id"] == PART_SID)
    view = tool("script").part_view(entry, "second")
    assert {k: view["recording"][k] for k in own} == own and view["recording"]["start"] == 5000.0


def test_a_part_naming_a_file_names_its_reader_too(copy):
    add_part(copy, short=None, recording={"start": 1.0, "end": 2.0, "status": "proposed",
                                          "file": "https://archive.org/download/another-item/another.mp3"})
    checked = validate(copy)
    assert checked.returncode == 1 and "schema" in checked.stdout, checked.stdout[-2500:]


def test_a_card_shows_a_hadith_of_the_policy_and_needs_no_recording(copy):
    """A `card:` (a dhikr to read, adhkar to save) shows the words of a hadith and no voice reads them: no recording is
    needed (the real files pass, `test_the_real_repository_has_no_error`), but the hadith must be one of the policy."""
    assert copy.rules("--film", "adhkar").returncode == 0
    path = copy.root / "content" / "sources" / "hadith.yaml"
    entries = yaml.safe_load(path.read_text(encoding="utf-8"))
    entry = next(e for e in entries if e["id"] == "hadith.muslim.591")
    assert "recording" not in entry and "recording" not in entry["parts"]["salam"]
    entry["ref"]["collection"] = "wahidi"
    path.write_text(yaml.safe_dump(entries, allow_unicode=True, sort_keys=False, width=100_000), encoding="utf-8")
    refused(copy.rules("--film", "adhkar"), "hadith.muslim.591")


def test_the_film_reads_no_silent_line_in_a_short_s_voice_text():
    """A short whose opening is written on screen only (`silent`, the shorts of « مخيّر ولا مسيّر؟ »): its silent lines
    are not in its voice text, so the film, which takes its other lines from that take, must not count them either."""
    film = tool("film")
    spec = {"segments": [
        {"narration": "hook", "silent": True, "lines": [{"ar": "«سطر على الشاشة»", "en": "on screen"}]},
        {"verse": "quran.92.5"},
        {"narration": "open", "lines": [{"ar": "سطر بالصوت", "en": "said"}, {"ar": "وسطر تاني", "en": "said too"}]},
    ]}
    lines = film.lines_of(spec)
    assert [l["ar"] for l in lines] == ["سطر بالصوت", "وسطر تاني"]
    assert [(l["narration"], l["index"]) for l in lines] == [("open", 0), ("open", 1)]


def test_a_film_may_play_its_own_lines_in_another_order_than_its_take(copy):
    """2026-12-04 (the owner's idea, his choice by question): the parables' film opens on « تلات أمثال ضربها النبي… »,
    its second line in the take. A take is never asked for twice: the voice text keeps the take's order, the file says
    the order played, tools/trial/film.py finds each line where the take has it and the rules say so without refusing.
    A short still says its lines in the order it plays them, and a moved line with a word changed is still refused."""
    film = tool("film")
    spec = copy.load("content/trial/amthal.yaml")
    played = film.lines_of(spec)
    voice = copy.root / "content" / "voice-test" / f"{spec['text']}.txt"
    said = [r.strip() for r in voice.read_text(encoding="utf-8").splitlines() if r.strip() and not r.startswith("#")]
    assert [l["narration"] for l in played[:2]] == ["film-three", "film-open"]      # his choice, in the real file
    assert [l["ar"] for l in played] != said and sorted(l["ar"] for l in played) == sorted(said)
    found = film.in_take_order(played, said)
    assert [l["ar"] for l in found] == said and [l["narration"] for l in found[:2]] == ["film-open", "film-three"]

    twice = [{"narration": "a", "ar": "والقرآن قال:"}, {"narration": "b", "ar": "سطر"}, {"narration": "c", "ar": "والقرآن قال:"}]
    assert [l["narration"] for l in film.in_take_order(twice, ["سطر", "والقرآن قال:", "والقرآن قال:"])] == ["b", "a", "c"]
    assert film.in_take_order(twice, ["سطر", "والقرآن قال:"]) is None
    assert film.in_take_order(twice, ["سطر", "والقرآن قال:", "سطر تاني"]) is None

    done = copy.rules("--film", "amthal")
    assert done.returncode == 0, done.stdout[-2500:]
    assert "the film plays its own lines in another order than voice text 147-trial-amthal.txt says them" in done.stdout

    opening = next(s for c in spec["chapters"] for s in c["segments"] if s.get("narration") == "film-three")
    opening["lines"][0]["ar"] += " يا"
    copy.dump("content/trial/amthal.yaml", spec)
    refused(copy.rules("--film", "amthal"), "voice text 147-trial-amthal.txt differs from the lines of the file")

    short = copy.load("content/trial/safina.yaml")
    said_at = [i for i, s in enumerate(short["segments"]) if "narration" in s][:2]
    a, b = said_at
    short["segments"][a], short["segments"][b] = short["segments"][b], short["segments"][a]
    copy.dump("content/trial/safina.yaml", short)
    refused(copy.rules("--film", "amthal"), f"voice text {short['text']}.txt differs from the lines of the file")


def test_a_drawn_thumbnail_and_the_chosen_one_are_checked(copy):
    """2026-11-21 (owner's choice): a thumbnail drawn for itself (`art`, a scene of ThumbArt.tsx) or a moment of the film
    (`at`), never both; `thumbnail.use` names the option YouTube gets."""
    spec = copy.load("content/trial/qarnayn.yaml")
    assert spec["thumbnail"]["use"] == "barrier"         # his choice, in the real file
    assert {o["art"] for o in spec["thumbnail"]["options"]} == {"qarnayn-barrier", "qarnayn-chest", "qarnayn-sunset"}
    spec["thumbnail"]["options"] = [
        {"name": "drawn", "art": "qarnayn-barrier", "lines": ["a", "b"], "tag": "t", "place": "left"},
        {"name": "both", "art": "qarnayn-chest", "at": "4:13", "lines": ["a", "b"], "tag": "t", "place": "top"},
        {"name": "nowhere", "art": "a-scene-nobody-drew", "lines": ["a", "b"], "tag": "t", "place": "top"},
    ]
    spec["thumbnail"]["use"] = "missing"
    copy.dump("content/trial/qarnayn.yaml", spec)
    done = copy.rules("--film", "qarnayn")
    refused(done, "thumbnail.options[2]: one of `art`")
    for message in ("« a-scene-nobody-drew » is not drawn in video/src/trial/ThumbArt.tsx", "thumbnail.use: « missing » is not one of"):
        assert message in done.stdout, done.stdout[-2500:]
    assert "thumbnail.options[1]" not in done.stdout


def test_the_hook_of_a_thumbnail_may_take_the_sketch_letters_and_no_other(copy):
    """2026-12-03 (« تخيّل لو… »): `face: sketch` writes the hook in the letters of the sketch titles; the scenes drawn for
    the sketches' film are among those `art` may name; any other face is refused."""
    spec = copy.load("content/trial/takhayyal.yaml")
    assert {(o["art"], o["face"]) for o in spec["thumbnail"]["options"]} == {("takhayyal-rich", "sketch"), ("takhayyal-three", "sketch")}
    assert "thumbnail.options" not in copy.rules("--film", "takhayyal").stdout          # the real file passes
    spec["thumbnail"]["options"][1]["face"] = "comic"
    copy.dump("content/trial/takhayyal.yaml", spec)
    done = copy.rules("--film", "takhayyal")
    refused(done, "thumbnail.options[2]: `face` is sketch")
    assert "thumbnail.options[1]" not in done.stdout


def test_the_word_of_an_opening_comes_from_a_verse_the_short_recites(copy):
    """The word's screen (`opening`, owner's trial of 2026-11-29): the word is taken from the registry by id and place,
    and its verse is recited in the short, where the question gets its answer."""
    spec = copy.load("content/trial/kanud.yaml")
    assert spec["opening"]["word"] == "quran.100.6"
    clean = copy.rules("--film", "kalima")
    assert clean.returncode == 0 and "error content" not in clean.stdout, clean.stdout[-2000:]

    spec["opening"]["word"] = "quran.999.1"
    copy.dump("content/trial/kanud.yaml", spec)
    refused(copy.rules("--film", "kalima"), "verse quran.999.1 is not in the registry")

    spec["opening"]["word"] = "quran.23.14"           # in the registry, but womb recites it, not kanud
    copy.dump("content/trial/kanud.yaml", spec)
    refused(copy.rules("--film", "kalima"), "the short does not recite 23:14")

    spec["opening"] = {"word": "quran.100.6", "index": 9, "voice": 1}
    copy.dump("content/trial/kanud.yaml", spec)
    refused(copy.rules("--film", "kalima"), "`index: 9` is none of them")

    spec["opening"] = {"word": "quran.100.6", "index": -1, "voice": 4}
    copy.dump("content/trial/kanud.yaml", spec)
    refused(copy.rules("--film", "kalima"), "`voice: 4` is not a line")


def test_an_english_version_never_says_a_verse_in_english(copy):
    """The TikTok channel (2026-11-29): an English version's voice says no six words in a row of a verse's English
    translation (Sahih International, from the registry), as the Egyptian voice says no four of its Arabic words."""
    assert copy.rules("--film", "tiktok").returncode == 0
    verse = copy.source("quran.21.88")["text_en"]
    words = verse.split()[:8]
    new = copy.change_line_en("written-en", "promise", 0, " ".join(words))
    refused(copy.rules("--film", "tiktok"), "the synthetic voice says 6 words in a row of quran.")
    assert new


def test_an_english_version_cuts_its_subtitle_where_the_voice_cuts_its_line(copy):
    """The TikTok channel writes one phrase at a time with its own piece of the French subtitle (the owner,
    2026-11-29: « une phrase à la fois »): a subtitle cut in another number of pieces than its line is refused."""
    assert copy.rules("--film", "tiktok").returncode == 0
    spec = copy.load("content/trial/written-en.yaml")
    seg = next(s for s in spec["segments"] if s.get("narration") == "promise")
    seg["lines"][0]["fr"] = "Pas seulement lui, tout croyant… qui appelle comme lui."
    copy.dump("content/trial/written-en.yaml", spec)
    refused(copy.rules("--film", "tiktok"), "says 2 phrases and its subtitle")


def test_a_short_with_several_voices_checks_each_voice_text(copy):
    """The sketches « فيه ناس كده » (2026-12-04): each character has its own voice, one take per voice (`speakers`). A
    line said by a character is in that voice's text and in no other; a character carries no source and says no
    card; a hadith's own words are refused in a character's mouth as in the narrator's."""
    assert copy.rules("--film", "nas").returncode == 0, copy.rules("--film", "nas").stdout[-2000:]
    spec = copy.load("content/trial/hasud.yaml")
    hasud = spec["speakers"]["H"]["text"]

    # a character's line changed in the file only: its own text no longer says it
    seg = next(s for s in spec["segments"] if s.get("narration") == "asleep")
    old = seg["lines"][0]["ar"]
    seg["lines"][0]["ar"] = old + " والله!"
    copy.dump("content/trial/hasud.yaml", spec)
    refused(copy.rules("--film", "nas"), f"voice text {hasud}.txt differs from the lines of the file")
    seg["lines"][0]["ar"] = old

    # a line moved to another voice: both texts differ
    seg["voice"] = "G"
    copy.dump("content/trial/hasud.yaml", spec)
    refused(copy.rules("--film", "nas"), f"voice text {spec['speakers']['G']['text']}.txt differs from the lines of the file")

    seg["voice"] = "Z"
    copy.dump("content/trial/hasud.yaml", spec)
    refused(copy.rules("--film", "nas"), "`voice: Z` is not a voice of `speakers`")
    seg["voice"] = "H"

    # a character carries no source and says no card
    seg["sources"] = ["hadith.muslim.2188"]
    copy.dump("content/trial/hasud.yaml", spec)
    refused(copy.rules("--film", "nas"), "`sources` is the narrator's, not a character's")
    del seg["sources"]

    # the narrator's label, a voice not described, a text or a character shared
    spec["speakers"]["D"] = {"text": "153-trial-hasud-hasud", "who": "hasud"}
    copy.dump("content/trial/hasud.yaml", spec)
    done = copy.rules("--film", "nas")
    refused(done, "`speakers.D`: D is the narrator's label")
    assert "`speakers.D.text` is `speakers.H.text` too" in done.stdout and "`speakers.D.who` is `speakers.H.who` too" in done.stdout
    del spec["speakers"]["D"]

    del spec["voices"]["J"]
    copy.dump("content/trial/hasud.yaml", spec)
    refused(copy.rules("--film", "nas"), "`speakers.J` is not in `voices`")


def test_a_character_never_says_the_words_of_a_hadith(copy):
    """The synthetic voice says no four words in a row of a hadith the short shows, whoever speaks: a character's
    line is checked like the narrator's (the card of Muslim 2188 is in the short)."""
    words = copy.source("hadith.muslim.2188")["excerpt_ar"].split()[2:7]      # taken from the registry, never typed
    spec = copy.load("content/trial/hasud.yaml")
    seg = next(s for s in spec["segments"] if s.get("narration") == "asleep")
    old = seg["lines"][0]["ar"]
    seg["lines"][0]["ar"] = " ".join(words)
    copy.dump("content/trial/hasud.yaml", spec)
    text = copy.root / "content" / "voice-test" / f"{spec['speakers']['H']['text']}.txt"
    text.write_text(text.read_text(encoding="utf-8").replace(old, seg["lines"][0]["ar"]), encoding="utf-8")
    refused(copy.rules("--film", "nas"), "the synthetic voice says 5 words of hadith.muslim.2188")

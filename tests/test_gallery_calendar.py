"""The calendar on the owner's page is read from docs/retention/calendar.md, never typed in tools/trial/gallery.py."""
from __future__ import annotations

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "tools" / "trial"))

import gallery  # noqa: E402
import witness  # noqa: E402

SAMPLE = """# Calendrier

Proposé le 2026-11-13.

## La grille de la semaine

| Jour | Quoi |
| --- | --- |
| lundi soir | le film |
| vendredi | « آية وحكايتها » : un épisode |

**L'heure : 19 h, heure de France**, pour tout.

## Le calendrier

| Date | Quoi | Où | Fichiers | Texte |
| --- | --- | --- | --- | --- |
| ~~jeu. 12 nov., soir~~ | ~~Khidr : le film~~ | YouTube (16:9) ; Facebook (vertical) | `a.mp4` | `publication-k.md` : « Le film » ; `publication-k-9x16.md` |
| sam. 14 nov. | Khidr, short 2 | les quatre | `b.mp4` | `publication-k.md` : « Short 2 » |
| dim. 15 nov. | Khidr, short 3 | les quatre | `c.mp4` | « Short 3 » |
| lun. 30 nov. → jeu. 3 déc. | **une histoire nouvelle** | | à faire | à faire |
| ven. 1 janv. | Série, short 1 | les quatre | release | `publication-s.md` : « Short 1 » |

## Les mesures

**Quand** : à 48 heures. Le plus simple : le jour où vous publiez, la capture d'avant-hier. Pour le reste, rien.
"""

FILMS = [
    {"out": "publication-k.md", "tall": {"slug": "khidr-film-9x16"},
     "cards": [{"slug": "khidr-film", "wide": True}] + [{"slug": f"khidr-short-{n}", "wide": False} for n in (1, 2, 3)]},
    {"out": "publication-s.md", "tall": None, "cards": [{"slug": "s-short-1", "wide": False}]},
]


def test_calendar_rows_hour_grid_and_routine(tmp_path):
    path = tmp_path / "calendar.md"
    path.write_text(SAMPLE, encoding="utf-8")
    cal = gallery.calendar(path, FILMS)
    assert cal["hour"] == "19 h, heure de France"
    assert cal["routine"] == "le jour où vous publiez, la capture d'avant-hier."
    assert cal["grid"] == [("lundi soir", "le film"), ("vendredi", "« آية وحكايتها » : un épisode")]
    film, two, three, new, january = cal["rows"]
    assert film["done"] and film["iso"] == "2026-11-12" and film["what"] == "Khidr : le film"
    assert film["links"] == [("Film 16:9", "khidr-film"), ("Film vertical", "khidr-film-9x16")]
    assert not two["done"] and two["links"] == [("Voir et copier", "khidr-short-2")]
    assert two["where"] == "les quatre plateformes"
    assert three["links"] == [("Voir et copier", "khidr-short-3")]      # the texts file carried from the row before
    assert new["todo"] and new["iso"] == "2026-11-30" and new["links"] == [] and new["what"] == "une histoire nouvelle"
    assert january["iso"] == "2027-01-01" and january["links"] == [("Voir et copier", "s-short-1")]


def test_the_real_calendar_parses():
    cal = gallery.calendar(ROOT / "docs" / "retention" / "calendar.md", [])
    assert cal["hour"] and cal["routine"] and len(cal["grid"]) == 5
    dates = [row["iso"] for row in cal["rows"]]
    assert dates == sorted(dates) and len(dates) >= 10
    html = gallery.schedule(cal)
    assert 'id="calendrier"' in html and html.count('<li class="day') == len(dates)


def test_a_row_takes_its_text_from_its_release_never_from_the_row_before(tmp_path):
    """« Short 1 » alone under another series' row: the release of « Fichiers » says which text, as quran-reels reads it
    (2026-12-03: the 25 December row of « لاحظت الفرق؟ » linked to the short 2 of the series above it). A row with no
    release (the first film, sent in the conversation) still follows the row before."""
    path = tmp_path / "calendar.md"
    path.write_text(SAMPLE.replace(
        "| ven. 1 janv. | Série, short 1 | les quatre | release | `publication-s.md` : « Short 1 » |",
        "| jeu. 24 déc. | Khidr, short 3 | les quatre | release `k-candidate` | `publication-k.md` : « Short 3 » |\n"
        "| ven. 25 déc. | Série, short 1 | les quatre | release `s-candidate` | « Short 1 » |\n"
        "| sam. 26 déc. | Khidr, short 2 | les quatre | release `k-candidate` | « Short 2 » |\n"
        "| lun. 28 déc. | Khidr : le film | YouTube (16:9) ; Facebook (vertical) | releases `k-candidate`, `k-9x16-candidate` | « Le film » ; `publication-k-9x16.md` |"),
        encoding="utf-8")
    rows = {row["iso"]: row["links"] for row in gallery.calendar(path, FILMS)["rows"]}
    assert rows["2026-11-15"] == [("Voir et copier", "khidr-short-3")]
    assert rows["2026-12-24"] == [("Voir et copier", "khidr-short-3")]
    assert rows["2026-12-25"] == [("Voir et copier", "s-short-1")]
    assert rows["2026-12-26"] == [("Voir et copier", "khidr-short-2")]
    assert rows["2026-12-28"] == [("Film 16:9", "khidr-film"), ("Film vertical", "khidr-film-9x16")]


def test_a_series_drawn_twice_links_the_published_drawing(tmp_path):
    path = tmp_path / "calendar.md"
    path.write_text(SAMPLE.replace("`publication-s.md`", "`publication-l.md`"), encoding="utf-8")
    lens = {"out": "publication-l.md", "tall": None, "published": "figure",
            "cards": [{"slug": f"lens-short-1-{c}", "wide": False} for c in ("pov", "figure")]}
    january = gallery.calendar(path, FILMS + [lens])["rows"][-1]
    assert january["links"] == [("Voir et copier", "lens-short-1-figure")]


def test_a_published_video_leaves_the_page(tmp_path):
    """A struck row takes its cards and their media off the page; the row stays, unlinked."""
    path = tmp_path / "calendar.md"
    path.write_text(SAMPLE, encoding="utf-8")
    films = [{**f, "series": f["out"] == "publication-s.md", "cards": [dict(c) for c in f["cards"]]} for f in FILMS]
    media = tmp_path / "media"
    media.mkdir()
    for name in ("khidr-film.mp4", "khidr-film.jpg", "khidr-film-9x16.mp4", "khidr-short-2.mp4"):
        (media / name).write_bytes(b"x")
    cal = gallery.calendar(path, films)
    kept = gallery.published_off(cal, films, media)
    khidr = kept[0]
    assert [c["slug"] for c in khidr["cards"]] == ["khidr-short-1", "khidr-short-2", "khidr-short-3"] and khidr["tall"] is None
    assert sorted(p.name for p in media.iterdir()) == ["khidr-short-2.mp4"]
    assert cal["rows"][0]["done"] and cal["rows"][0]["links"] == []
    assert cal["rows"][1]["links"] == [("Voir et copier", "khidr-short-2")]
    assert gallery.contents(khidr) == "3 shorts (le film 16:9 est publié)"
    # A series whose every short is published leaves the page.
    done = SAMPLE.replace("| ven. 1 janv. | Série, short 1 |", "| ~~ven. 1 janv.~~ | Série, short 1 |")
    path.write_text(done, encoding="utf-8")
    films = [{**f, "series": f["out"] == "publication-s.md", "cards": [dict(c) for c in f["cards"]]} for f in FILMS]
    assert [f["out"] for f in gallery.published_off(gallery.calendar(path, films), films, media)] == ["publication-k.md"]


def test_a_series_card_takes_its_published_number_and_no_twin(tmp_path, monkeypatch):
    """« بس ربنا قال » publishes its Sunday shorts as 1, 6, 7 and 8 (2026-12-02), and has no TikTok twin: the cards are
    named by that number, which the calendar's « Short 6 » links to, and name no twin."""
    import videos
    monkeypatch.setattr(gallery, "preview", lambda src, dest, *a, **k: dest.write_bytes(b""))
    monkeypatch.setattr(gallery, "still", lambda *a, **k: None)
    monkeypatch.setattr(gallery, "seconds", lambda path: 36.0)
    listed, stills = videos.listing("bonhomme", "D", "all")
    for item in [*listed, *stills]:
        name = item["name"] if item["name"].endswith(".jpg") else f"{item['name']}.mp4"
        (tmp_path / name).write_bytes(b"")
    film = gallery.film_data("bonhomme", tmp_path, tmp_path / "out", None)
    assert [c["slug"] for c in film["cards"]] == ["bonhomme-short-1", "bonhomme-short-6", "bonhomme-short-7", "bonhomme-short-8"]
    assert all(c["twin"] is None for c in film["cards"])


def test_a_witness_takes_each_video_s_length_from_its_file_line(tmp_path):
    """tools/trial/witness.py: the black videos that stand for a film already on the page have the length its texts state."""
    path = tmp_path / "publication-x.md"
    path.write_text("# X\n\n## Le film · X\n\n`x-film-16x9.mp4` · 6:58 · 16:9 · YouTube · miniature : `x-film-thumbnail.jpg`\n\n"
                    "**YouTube · Titre (1/100)**\n```\nx\n```\n\n## Short 1 · Y\n\n"
                    "`x-short-1-a.mp4` (TikTok : `x-short-1-a-tiktok.mp4`, signée `@quran.words.daily`) · 1:07 · 9:16\n\n"
                    "**Facebook · Titre**\n```\ny\n```\n", encoding="utf-8")
    assert witness.lengths(path) == {"x-film-16x9": 418, "x-short-1-a": 67, "x-short-1-a-tiktok": 67}


def test_a_series_delivered_out_of_order_keeps_the_shorts_that_are_there():
    """« فيه ناس كده », 2026-12-05: episodes 1 and 4 delivered and validated before 2, 3 and 5; the page stopped on
    « a short is missing before one that is there »."""
    assert gallery.delivered_shorts([True, False, False, True, False], 1) == [True, False, False, True, False]
    # a series drawn twice: a short is there when both of its drawings are, never with one alone
    assert gallery.delivered_shorts([True, True, False, False], 2) == [True, False]
    assert gallery.delivered_shorts([True, False, False, False], 2) is None


def test_a_short_given_to_another_page_only_is_left_off_the_owner_s_page(tmp_path, monkeypatch):
    """The quizzes 4 to 6 went to the test page on Meta (`elsewhere` of quiz.yaml) and, until 28 December 2026, never to
    the Page: they stayed on the owner's page of videos to publish until he had them taken off (2026-12-06), with their
    media. Read here from a copy of the series as it was then, without `page_too`."""
    import videos
    trial = tmp_path / "trial"
    trial.mkdir()
    for f in gallery.TRIAL.glob("*.yaml"):
        text = f.read_text(encoding="utf-8")
        if f.stem == "quiz":
            assert "\npage_too:" in text
            text = "\n".join(line for line in text.split("\n") if not line.startswith("page_too:"))
        (trial / f.name).write_text(text, encoding="utf-8")
    monkeypatch.setattr(gallery, "TRIAL", trial)
    monkeypatch.setattr(videos, "TRIAL", trial)
    assert gallery.other_page({"elsewhere": {"ma3ak": ["d", "e"]}}, ["a", "d", "e"], [True, True, False]) == [1]
    assert gallery.other_page({}, ["a", "d"], [True, True]) == []
    # a short the Page publishes as well (`page_too`) stays
    assert gallery.other_page({"elsewhere": {"ma3ak": ["d", "e"]}, "page_too": ["d"]}, ["a", "d", "e"], [True] * 3) == [2]
    monkeypatch.setattr(gallery, "preview", lambda src, dest, *a, **k: dest.write_bytes(b""))
    monkeypatch.setattr(gallery, "still", lambda *a, **k: None)
    monkeypatch.setattr(gallery, "seconds", lambda path: 50.0)
    listed, stills = videos.listing("quiz", "D", "all")
    for item in [*listed, *stills]:
        name = item["name"] if item["name"].endswith(".jpg") else f"{item['name']}.mp4"
        (tmp_path / name).write_bytes(b"")
    media = tmp_path / "out" / "media"
    media.mkdir(parents=True)
    for stale in ("quiz-short-4.mp4", "quiz-short-4.jpg", "quiz-short-3.mp4"):        # from an earlier build of the page
        (media / stale).write_bytes(b"")
    film = gallery.film_data("quiz", tmp_path, tmp_path / "out", None)
    # the quizzes 7 and 8 (« سفرة », 2026-12-20; « أمة », 2026-12-27) are the Page's again: on the owner's page, after the
    # three first ones
    assert [c["slug"] for c in film["cards"]] == ["quiz-short-1", "quiz-short-2", "quiz-short-3", "quiz-short-7", "quiz-short-8"]
    assert [c["file"] for c in film["cards"]] == ["quiz-short-1-sayyara.mp4", "quiz-short-2-khatima.mp4", "quiz-short-3-qalaha.mp4",
                                                  "quiz-short-7-safara.mp4", "quiz-short-8-umma.mp4"]
    assert sorted(f.name for f in media.iterdir()) == ["quiz-short-1.mp4", "quiz-short-2.mp4", "quiz-short-3.mp4", "quiz-short-7.mp4",
                                                       "quiz-short-8.mp4"]


def test_the_quizzes_of_the_test_page_are_on_the_owner_s_page_now_that_the_page_publishes_them():
    """« Oui, sur Instagram seul » (the owner, 2026-12-28): the quizzes 4 to 6 on the Page's Instagram, 4, 11 and 18 January."""
    film = gallery.yaml.safe_load((gallery.TRIAL / "quiz.yaml").read_text(encoding="utf-8"))
    assert gallery.other_page(film, film["shorts"], [True] * len(film["shorts"])) == []


def test_the_texts_of_a_series_are_matched_by_the_number_they_are_published_under():
    one, four = {"heading": "Short 1 · The envier is here!! · الحسود وصل!!"}, {"heading": "Short 4 · The miser's treating us!! · البخيل عازمنا!!"}
    assert gallery.sections_of([one, four], [1, 4], [0, 3]) == [one, four]
    # a short that is in the folder and not in the texts: nothing to show under it
    assert gallery.sections_of([one], [1, 4], [0, 3]) is None
    # texts with every short of the series, the first two delivered: by number too
    two = {"heading": "Short 2 · …"}
    assert gallery.sections_of([one, two, four], [1, 2], [0, 1]) == [one, two]
    # headings that carry no number: by their place in the file, as before
    a, b = {"heading": "Le premier"}, {"heading": "Le second"}
    assert gallery.sections_of([a, b], [1, 2], [0, 1]) == [a, b]


def test_a_video_struck_in_the_morning_calendar_leaves_the_page_too(tmp_path):
    """The morning shorts are in calendar-matin.md, not in calendar.md (2026-12-07): struck there, they leave the page; the
    page still shows calendar.md alone."""
    path, morning = tmp_path / "calendar.md", tmp_path / "calendar-matin.md"
    path.write_text(SAMPLE, encoding="utf-8")
    morning.write_text(SAMPLE.split("## Le calendrier")[0] + """## Le calendrier

| Date | Quoi | Où | Fichiers | Texte |
| --- | --- | --- | --- | --- |
| ~~ven. 1 janv.~~ | ~~Série, short 1~~ | les trois | release `s-candidate` | `publication-s.md` : « Short 1 » |
""", encoding="utf-8")
    films = [{**f, "series": f["out"] == "publication-s.md", "cards": [dict(c) for c in f["cards"]]} for f in FILMS]
    media = tmp_path / "media"
    media.mkdir()
    (media / "s-short-1.mp4").write_bytes(b"x")
    cal = gallery.calendar(path, films)
    kept = gallery.published_off(cal, films, media, [gallery.calendar(morning, films)])
    assert [f["out"] for f in kept] == ["publication-k.md"] and not (media / "s-short-1.mp4").exists()
    assert not cal["rows"][-1]["done"]                # calendar.md, the one shown, is not changed
    assert gallery.ALSO[0].exists()                   # the real morning calendar, read by default

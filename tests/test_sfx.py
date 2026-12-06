"""The sound effects of « خريطة كلمة » (tools/trial/sfx.py): the ticks of the scan fall inside the scan, one for each
row of the grid that holds the word, and no sound is ever put under a verse."""
import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "tools" / "trial"))
sfx = pytest.importorskip("sfx")


@pytest.mark.parametrize("word", ["qalb", "nur", "sadr"])
def test_scan_ticks_span_the_grid(word):
    data = sfx.word_data(word)
    rows = (data["grid"] - 1) // sfx.COLS
    assert data["grid"] == 6236 and rows == 64
    audio, ticks = sfx.scan(word)
    assert ticks == len({v // sfx.COLS for v, _, _ in data["each"]})
    times = [sfx.SCAN * sfx.scan_x((v // sfx.COLS) / rows) for v, _, _ in data["each"]]
    assert 0 <= min(times) and max(times) <= sfx.SCAN
    assert len(audio) >= int(sfx.SCAN * sfx.RATE)


def test_no_sound_under_a_verse(tmp_path):
    with pytest.raises(SystemExit, match="under the verse"):
        sfx.track([(5.0, "whoosh")], [(5.2, 9.0)], 10.0, tmp_path / "x.wav", word="qalb")
    made = sfx.track([(1.0, "whoosh"), (12.0, "click")], [(5.2, 9.0)], 14.0, tmp_path / "y.wav", word="qalb")
    assert made["file"].is_file()


def test_every_sound_a_file_names_is_made():
    """A sound no code makes stops the preparation of its short at the last moment (« knock » in `daawa`, 2026-12-03)."""
    import yaml
    root = Path(__file__).resolve().parents[1] / "content" / "trial"
    for path in sorted(root.glob("*.yaml")):
        spec = yaml.safe_load(path.read_text(encoding="utf-8")) or {}
        segments = list(spec.get("segments") or []) + [s for c in spec.get("chapters") or [] for s in c.get("segments") or []]
        for seg in segments:
            for sound, *_ in (seg.get("sfx") or []) if isinstance(seg, dict) else []:
                assert sound in sfx.names(), f"{path.name}: no sound « {sound} »"


def test_a_crack_is_short_and_not_clipped():
    made = sfx.crack()
    assert len(made) <= 0.6 * sfx.RATE and 0.2 < float(abs(made).max()) < 0.9


def test_a_recorded_sound_plays_as_it_is_stored_and_never_under_a_verse(tmp_path):
    """The recorded sounds of the bank (content/sfx/, tools/trial/foley.py): a file may name one as it names a made one."""
    clip = sfx.recorded("glass")
    assert clip is not None and 0.2 < len(clip) / sfx.RATE < 2 and float(abs(clip).max()) < 0.9
    assert sfx.recorded("no-such-sound") is None
    assert "glass" in sfx.names() and "glass" not in sfx.SOUNDS
    with pytest.raises(SystemExit, match="under the verse"):
        sfx.track([(5.0, "glass")], [(5.2, 9.0)], 10.0, tmp_path / "x.wav", word="qalb")
    made = sfx.track([(1.0, "glass"), (3.0, "whoosh")], [(5.2, 9.0)], 10.0, tmp_path / "y.wav", word="qalb")
    assert "glass 1" in made["summary"]
    with pytest.raises(SystemExit, match="no sound « glas »"):
        sfx.track([(1.0, "glas")], [], 3.0, tmp_path / "z.wav", word="qalb")


def samples(path):
    import wave

    import numpy as np
    with wave.open(str(path)) as w:
        return np.frombuffer(w.readframes(w.getnframes()), dtype="<i2").astype(float) / 32768.0


def test_a_sound_can_be_lowered_where_it_lands_and_never_raised(tmp_path):
    """« lock » over a line of « جاي حالًا!! » (2026-12-06): with the voice it passed full scale. Its file lowers it there."""
    plain = samples(sfx.track([(1.0, "lock")], [], 3.0, tmp_path / "a.wav", word="")["file"])
    lower = samples(sfx.track([(1.0, "lock", -6)], [], 3.0, tmp_path / "b.wav", word="")["file"])
    same = samples(sfx.track([(1.0, "lock", 0)], [], 3.0, tmp_path / "c.wav", word="")["file"])
    assert abs(abs(lower).max() / abs(plain).max() - 10 ** (-6 / 20)) < 0.01
    assert (same == plain).all()
    for wrong in ((1.0, "lock", 3), (1.0, "lock", -3, -3), (1.0, "lock", "soft"), (1.0, "lock", True)):
        with pytest.raises(SystemExit, match="lowered by"):
            sfx.track([wrong], [], 3.0, tmp_path / "d.wav", word="")
    # two sounds at the same second, one lowered: still sorted, both played
    both = sfx.track([(1.0, "lock", -6), (1.0, "click")], [], 3.0, tmp_path / "e.wav", word="")
    assert "lock 1" in both["summary"] and "click 1" in both["summary"]


def test_the_voice_and_a_sound_are_measured_together(tmp_path):
    import wave

    import numpy as np
    effects = sfx.track([(1.0, "lock")], [], 3.0, tmp_path / "fx.wav", word="")["file"]
    alone, at = sfx.with_voice(effects, [])
    assert -2.5 < alone < -1.0 and 1.0 <= at < 1.2
    peak = int(round(at * sfx.RATE))
    sign = 1.0 if samples(effects)[peak] > 0 else -1.0
    voice = tmp_path / "voice.wav"                      # a voice at -6 dBFS, the same way as the sound at its peak
    with wave.open(str(voice), "wb") as w:
        w.setnchannels(1), w.setsampwidth(2), w.setframerate(sfx.RATE)
        w.writeframes((np.full(sfx.RATE, sign * 0.5) * 32767).astype("<i2").tobytes())
    together, when = sfx.with_voice(effects, [(0.5, voice)])
    assert together > sfx.OVER and abs(when - at) < 0.001
    other = tmp_path / "recitation.wav"                 # not at RATE: left out, no sound plays under a recitation
    with wave.open(str(other), "wb") as w:
        w.setnchannels(1), w.setsampwidth(2), w.setframerate(44100)
        w.writeframes((np.full(44100, sign * 0.9) * 32767).astype("<i2").tobytes())
    assert sfx.with_voice(effects, [(0.5, other)])[0] == alone

#!/usr/bin/env python3
"""The sound effects of a short (« خريطة كلمة », owner's request, 2026-11-14: « il manque des effets sonores, sur le
compteur »), one track as long as the video, played under it as the ambience is (`sfx` of the prepared data).

Every sound is made here from noise and a falling sine (numpy), nothing downloaded, nothing to credit, and nothing
musical: no note, no melody, no instrument; ticks, a low knock, a breath of air, clicks. A sound never plays under a
verse (nor under a hadith): the track stops with an error rather than put one there.

The events come from the short's file, `sfx` of a segment: `[sound, seconds after the segment starts]`, and, when a
sound lands on a loud word, a third value, the decibels it is lowered by there (`[lock, 1.2, -5]`; never raised):

  scan     the counter of the opening: one tick each time the scan of the grid reaches a verse that holds the word,
           ticks closer and closer as the scan speeds up, over a breath that rises (times: SCAN_LEAD, SCAN and `scan_x`,
           the same as in video/src/trial/WordMap.tsx)
  impact   the number lands
  whoosh   the picture changes
  pops     the dots fall into their place (a roll of small pops)
  click    a ring is set on a dot
  lock     a padlock shuts
  sizzle   a coal on cloth (« الصاحب ساحب »): a short hiss, a few crackles
  shimmer  a breath of air that glitters: the musk, the good that stays on you (high noise, no note)
  puff     a puff of smoke, a low breath
  pop      one soft pop: a bubble, a label
  buzz     a phone that vibrates: two short rattles
  engine   a bus that comes and goes: a low rumble that swells and fades
  coins    coins on a counter: a few bright dry ticks
  crack    a screen that breaks (« تخيّل لو… »): a short dull hit, then dry splinters that thin out
  rewind   the picture runs backwards (« فاهمينها غلط »): a band of noise that climbs and chatters faster and faster, like a
           tape wound back, then a dry stop (1.7 s; never a whistle: no note)
  clock    a wall clock, time that passes and nobody calls: tick, tock, two a second for three seconds
  count    the countdown of « معاك 5 ثواني »: five ticks, one a second, the last ones a little louder (its time 0 is the
           first tick, when the five seconds start; video/src/trial/Quiz.tsx empties its ring over the same five seconds)

A file may also name a recorded sound (2026-12-03, « تخيّل لو… »): the sound of a real thing the picture shows (a phone
on a table, a car starter, a glass that breaks, a rooster), kept as content/sfx/<name>.wav and described in
content/sfx/bank.yaml (tools/trial/foley.py makes them, from recordings in the public domain; nothing musical there
either). It plays as it is stored, at the loudness its bank entry asks. Same rule: never under a verse.

Called by tools/trial/prepare.py; alone, to listen: python3 tools/trial/sfx.py --word qalb --out <file.wav>
"""
from __future__ import annotations

import argparse
import json
import math
import re
import wave
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[2]
BANK = ROOT / "content" / "sfx"     # the recorded sounds (bank.yaml, tools/trial/foley.py)
RATE = 48000
SCAN_LEAD = 0.5       # the scan starts this long before its segment: at the first frame of the video
SCAN = 3.3            # seconds the scan takes from the top of the grid to the bottom
COLS = 96             # verses on a row of the grid (video/src/trial/Count.tsx)


def scan_x(f: float) -> float:
    """The share of the scan's time at which it reaches the share `f` of the grid's rows: it goes 0.5x + 0.5x² of the
    way in x of its time (half speed at the start, one and a half at the end), so the ticks come closer and closer."""
    return (-1 + math.sqrt(1 + 8 * f)) / 2


def word_data(word: str) -> dict:
    text = (ROOT / "video" / "src" / "trial" / "mapData.ts").read_text(encoding="utf-8")
    data = json.loads(re.search(r"MAP = (\{.*\}) as const", text).group(1))
    return {**data["words"][word], "grid": data["verses"]}   # `verses` of a word: the verses that hold it


def rng(seed: int) -> np.random.Generator:
    return np.random.default_rng(seed)


def lowpass(x: np.ndarray, cutoff: np.ndarray | float) -> np.ndarray:
    """A one-pole low-pass, its cutoff (Hz) fixed or moving sample by sample."""
    a = 1 - np.exp(-2 * np.pi * np.broadcast_to(np.asarray(cutoff, dtype=float), x.shape) / RATE)
    y = np.empty_like(x)
    acc = 0.0
    for i in range(len(x)):
        acc += a[i] * (x[i] - acc)
        y[i] = acc
    return y


def tick(seed: int, gain: float = 1.0) -> np.ndarray:
    """A dry tick: noise between 1.2 and 5 kHz, gone in a few milliseconds, its peak near -8 dBFS."""
    n = int(0.03 * RATE)
    t = np.arange(n) / RATE
    noise = rng(seed).standard_normal(n)
    band = lowpass(noise, 5000.0) - lowpass(noise, 1200.0)
    x = band * np.exp(-t / 0.005)
    return gain * 0.4 * x / np.max(np.abs(x))


def knock() -> np.ndarray:
    """The number lands: a low knock (a sine falling from 95 to 42 Hz, half a second) and a short dull burst."""
    n = int(0.75 * RATE)
    t = np.arange(n) / RATE
    freq = 42 + 53 * np.exp(-t / 0.08)
    body = np.sin(2 * np.pi * np.cumsum(freq) / RATE) * np.exp(-t / 0.22)
    burst = lowpass(rng(7).standard_normal(n), 900.0) * np.exp(-t / 0.025)
    return 0.95 * (0.62 * body + 0.5 * burst)                          # a peak near -3 dBFS


def whoosh(seconds: float = 0.55, seed: int = 3) -> np.ndarray:
    n = int(seconds * RATE)
    t = np.arange(n) / RATE
    shape = np.sin(np.pi * np.clip(t / seconds, 0, 1)) ** 2
    out = lowpass(rng(seed).standard_normal(n), 300 + 2600 * shape)
    return 0.36 * out * shape


def pop(seed: int) -> np.ndarray:
    n = int(0.03 * RATE)
    t = np.arange(n) / RATE
    noise = rng(seed).standard_normal(n)
    band = lowpass(noise, 2400.0) - lowpass(noise, 500.0)
    return 0.45 * band * np.exp(-t / 0.006)


def pops(seconds: float = 0.8, count: int = 22, seed: int = 11) -> np.ndarray:
    out = np.zeros(int((seconds + 0.05) * RATE))
    r = rng(seed)
    for k, at in enumerate(np.sort(r.uniform(0, seconds, count))):
        p = pop(seed + k) * r.uniform(0.5, 1.0)
        i = int(at * RATE)
        out[i:i + len(p)] += p[:len(out) - i]
    return out


def click(seed: int = 21) -> np.ndarray:
    out = np.zeros(int(0.06 * RATE))
    for at, gain in ((0.0, 1.0), (0.022, 0.45)):
        c = tick(seed + int(at * 1000), 1.3 * gain)
        i = int(at * RATE)
        out[i:i + len(c)] += c
    return out


def lock() -> np.ndarray:
    k = knock()[: int(0.2 * RATE)] * 0.35
    out = np.zeros(int(0.2 * RATE))
    out[: len(k)] += k
    c = click(31) * 1.4
    out[: len(c)] += c
    return out


def sizzle() -> np.ndarray:
    n = int(0.9 * RATE)
    t = np.arange(n) / RATE
    noise = rng(41).standard_normal(n)
    hiss = (lowpass(noise, 9000.0) - lowpass(noise, 3000.0)) * np.exp(-t / 0.35) * np.clip(t / 0.02, 0, 1)
    out = 0.5 * hiss / np.max(np.abs(hiss))
    r = rng(43)
    for k, at in enumerate(np.sort(r.uniform(0.02, 0.6, 7))):
        c = tick(50 + k, r.uniform(0.4, 0.9))
        i = int(at * RATE)
        out[i:i + len(c)] += c[: n - i]
    return out


def shimmer() -> np.ndarray:
    n = int(1.1 * RATE)
    t = np.arange(n) / RATE
    shape = np.sin(np.pi * np.clip(t / 1.1, 0, 1)) ** 2
    noise = rng(61).standard_normal(n)
    air = lowpass(noise, 4000 + 6000 * shape) - lowpass(noise, 3000.0)
    out = 0.22 * air * shape / max(1e-9, float(np.max(np.abs(air))))
    r = rng(63)
    for k, at in enumerate(np.sort(r.uniform(0.1, 0.9, 9))):
        c = tick(70 + k, r.uniform(0.15, 0.35))
        i = int(at * RATE)
        out[i:i + len(c)] += c[: n - i]
    return out


def puff() -> np.ndarray:
    n = int(0.6 * RATE)
    t = np.arange(n) / RATE
    shape = np.sin(np.pi * np.clip(t / 0.6, 0, 1)) ** 1.5
    out = lowpass(rng(81).standard_normal(n), 300 + 500 * shape) * shape
    return 0.45 * out / max(1e-9, float(np.max(np.abs(out))))


def buzz() -> np.ndarray:
    n = int(0.95 * RATE)
    t = np.arange(n) / RATE
    rattle = lowpass(rng(91).standard_normal(n), 260.0)
    gate = ((t < 0.35) | ((t > 0.55) & (t < 0.9))).astype(float)
    tremble = 0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 24 * t))
    out = rattle * gate * tremble
    return 0.6 * out / max(1e-9, float(np.max(np.abs(out))))


def engine() -> np.ndarray:
    n = int(3.2 * RATE)
    t = np.arange(n) / RATE
    shape = np.sin(np.pi * np.clip(t / 3.2, 0, 1)) ** 2
    rumble = lowpass(rng(101).standard_normal(n), 140 + 120 * shape) * shape
    return 0.7 * rumble / max(1e-9, float(np.max(np.abs(rumble))))


def coins() -> np.ndarray:
    n = int(0.5 * RATE)
    out = np.zeros(n)
    r = rng(111)
    for k, at in enumerate(np.sort(r.uniform(0.0, 0.35, 6))):
        c = tick(120 + k, r.uniform(0.6, 1.1))
        i = int(at * RATE)
        out[i:i + len(c)] += c[: n - i]
    return out


def crack() -> np.ndarray:
    n = int(0.55 * RATE)
    out = np.zeros(n)
    hit = knock()[: int(0.12 * RATE)] * 0.5
    hit *= np.linspace(1.0, 0.0, len(hit)) ** 0.5            # cut short without a click
    out[: len(hit)] += hit
    r = rng(131)
    for k, at in enumerate(np.sort(r.uniform(0.01, 0.4, 12))):
        c = tick(140 + k, r.uniform(0.5, 1.2) * (1 - at))    # the splinters thin out
        i = int(at * RATE)
        out[i:i + len(c)] += c[: n - i]
    return out


def count() -> np.ndarray:
    """Five dry ticks one second apart, a clock that counts down; the last two a little louder."""
    out = np.zeros(int(4.1 * RATE))
    for k, gain in enumerate((0.9, 0.9, 1.0, 1.15, 1.3)):
        c = tick(60 + k, gain)
        i = int(k * RATE)
        out[i:i + len(c)] += c
    return out


def rewind() -> np.ndarray:
    """A tape wound back: noise whose band climbs (400 Hz to 4 kHz) and whose chatter speeds up (18 to 60 a second), then
    the dry stop of the reels."""
    seconds = 1.55
    n = int(seconds * RATE)
    t = np.arange(n) / RATE
    rise = np.clip(t / seconds, 0, 1)
    noise = rng(131).standard_normal(n)
    band = lowpass(noise, 400 + 3600 * rise ** 1.4) - lowpass(noise, 150 + 900 * rise)
    chatter = 0.55 + 0.45 * np.sign(np.sin(2 * np.pi * np.cumsum(18 + 42 * rise) / RATE))
    swell = np.clip(t / 0.12, 0, 1) * (0.5 + 0.5 * rise)
    out = band * chatter * swell
    out = 0.42 * out / max(1e-9, float(np.max(np.abs(out))))
    stop = click(141) * 1.3
    full = np.zeros(n + len(stop))
    full[:n] += out
    full[n:] += stop
    return full


def clock() -> np.ndarray:
    """Tick, tock: two a second for three seconds, the tock a little lower and softer."""
    out = np.zeros(int(3.1 * RATE))
    for k in range(6):
        c = tick(150 + k, 0.9) if k % 2 == 0 else lowpass(tick(160 + k, 1.2), 2200.0)
        i = int(k * 0.5 * RATE)
        out[i:i + len(c)] += c
    return out


def scan(word: str) -> tuple[np.ndarray, int]:
    """The ticks of the scan and the breath under it; returns the sound and how many ticks it has. Its time 0 is the
    start of the scan (SCAN_LEAD before its segment)."""
    data = word_data(word)
    rows = (data["grid"] - 1) // COLS
    times = sorted({round(SCAN * scan_x((v // COLS) / rows), 3) for v, _, _ in data["each"]})
    n = int((SCAN + 0.1) * RATE)
    t = np.arange(n) / RATE
    rise = np.clip(t / SCAN, 0, 1)
    out = 0.14 * lowpass(rng(5).standard_normal(n), 400 + 1800 * rise) * rise ** 1.5 * (t <= SCAN)
    for k, at in enumerate(times):
        c = tick(100 + k, 0.8 + 0.4 * at / SCAN)
        i = int(at * RATE)
        out[i:i + len(c)] += c[: n - i]
    return out, len(times)


def recorded(name: str) -> np.ndarray | None:
    """A recorded sound of the bank (content/sfx/<name>.wav, tools/trial/foley.py), as it is stored; None: no such file."""
    path = BANK / f"{name}.wav"
    if not path.is_file():
        return None
    with wave.open(str(path)) as w:
        if (w.getnchannels(), w.getsampwidth(), w.getframerate()) != (1, 2, RATE):
            raise SystemExit(f"error: {path.name} is not 16-bit mono at {RATE} Hz (tools/trial/foley.py writes it)")
        return np.frombuffer(w.readframes(w.getnframes()), dtype="<i2").astype(float) / 32768.0


def names() -> set[str]:
    """Every sound a file may name in `sfx`: the made ones, « scan », and the recorded ones of the bank."""
    return {"scan", *SOUNDS, *(path.stem for path in BANK.glob("*.wav"))}


# Every sound made here that a file may name in `sfx` (and « scan », which needs the word of its short).
SOUNDS = {"impact": knock, "whoosh": whoosh, "pops": pops, "click": click, "lock": lock, "count": count,
          "sizzle": sizzle, "shimmer": shimmer, "puff": puff, "pop": lambda: 1.4 * pop(5), "buzz": buzz, "engine": engine,
          "coins": coins, "crack": crack, "rewind": rewind, "clock": clock}


def track(events: list[tuple], quiet: list[tuple[float, float]], total: float, out: Path, word: str) -> dict:
    """The track of `events` ((seconds, sound), or (seconds, sound, decibels) for a sound lowered there), `total` seconds
    long, written to `out`. `quiet`: the verses."""
    made = SOUNDS
    audio = np.zeros(int((total + 1) * RATE))
    counts: dict[str, int] = {}
    for at, sound, *lowered in sorted(events, key=lambda e: (e[0], e[1])):
        if len(lowered) > 1 or any(isinstance(g, bool) or not isinstance(g, (int, float)) or g > 0 for g in lowered):
            raise SystemExit(f"error: the sound « {sound} » at {at:.2f} s: after its time, one number at most, the decibels "
                             f"it is lowered by (0 or less), not {lowered}")
        if sound == "scan":
            clip, ticks = scan(word)
            at -= SCAN_LEAD
            counts["ticks"] = ticks
        elif sound in made:
            clip = made[sound]()
        else:
            clip = recorded(sound)
            if clip is None:
                raise SystemExit(f"error: no sound « {sound} » ({', '.join(sorted(names()))})")
        if lowered and lowered[0]:
            clip = clip * 10 ** (lowered[0] / 20)
        begin, end = at, at + len(clip) / RATE
        hit = next(((a, b) for a, b in quiet if begin < b + 0.1 and end > a - 0.1), None)
        if hit:
            raise SystemExit(f"error: the sound « {sound} » at {begin:.2f}-{end:.2f} s would play under the verse at "
                             f"{hit[0]:.2f}-{hit[1]:.2f} s")
        i = max(0, int(at * RATE))
        audio[i:i + len(clip)] += clip[: len(audio) - i]
        counts[sound] = counts.get(sound, 0) + 1
    audio = audio[: int(total * RATE)]
    peak = float(np.max(np.abs(audio))) if len(audio) else 0.0
    if peak > 0.89:                                         # under -1 dBFS: never clipped
        audio *= 0.89 / peak
    with wave.open(str(out), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(RATE)
        w.writeframes((np.clip(audio, -1, 1) * 32767).astype("<i2").tobytes())
    return {"file": out, "summary": ", ".join(f"{k} {v}" for k, v in counts.items()) + f"; peak {20 * math.log10(max(peak, 1e-9)):.1f} dBFS"}


OVER = 0.5      # dBFS, of the voice and the sounds added as they are prepared, where `with_voice` warns (see there)


def with_voice(effects: Path, voiced: list[tuple[float, Path]]) -> tuple[float, float]:
    """The loudest sample of the effects track once the voice is on it: (dBFS, its second). `voiced`: (start, file) of
    every spoken segment. The sounds are made without the voice, and a hit that lands on a loud word adds to it: the
    key of « جاي حالًا!! » (2026-12-06) reached +1.2 dBFS here and +0.15 dBFS in its video, clipped. The video carries
    each track 3 dB lower in each of its two channels, and AAC lets a click pass its level by up to 2 dB (both measured
    on that video): over OVER here, lower that sound in the file (`sfx: [[lock, 1.2, -5]]`). A file that is not 16-bit
    mono at RATE (a recitation) is left out: no sound plays under one."""
    with wave.open(str(effects)) as w:
        mix = np.frombuffer(w.readframes(w.getnframes()), dtype="<i2").astype(float) / 32768.0
    for start, path in voiced:
        with wave.open(str(path)) as w:
            if (w.getnchannels(), w.getsampwidth(), w.getframerate()) != (1, 2, RATE):
                continue
            voice = np.frombuffer(w.readframes(w.getnframes()), dtype="<i2").astype(float) / 32768.0
        i = max(0, int(round(start * RATE)))
        mix[i:i + len(voice)] += voice[: max(0, len(mix) - i)]
    if not len(mix):
        return -180.0, 0.0
    at = int(np.argmax(np.abs(mix)))
    return 20 * math.log10(max(float(abs(mix[at])), 1e-9)), at / RATE


def main() -> None:
    p = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    p.add_argument("--word", default="qalb")
    p.add_argument("--out", type=Path, required=True)
    args = p.parse_args()
    events = [(SCAN_LEAD, "scan"), (4.0, "impact"), (5.0, "whoosh"), (6.0, "pops"), (7.2, "click"), (8.0, "lock")]
    print(track(events, [], 9.0, args.out, args.word)["summary"])


if __name__ == "__main__":
    main()

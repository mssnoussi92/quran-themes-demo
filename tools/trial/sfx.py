#!/usr/bin/env python3
"""The sound effects of a short (« خريطة كلمة », owner's request, 2026-11-14: « il manque des effets sonores, sur le
compteur »), one track as long as the video, played under it as the ambience is (`sfx` of the prepared data).

Every sound is made here from noise and a falling sine (numpy), nothing downloaded, nothing to credit, and nothing
musical: no note, no melody, no instrument; ticks, a low knock, a breath of air, clicks. A sound never plays under a
verse (nor under a hadith): the track stops with an error rather than put one there.

The events come from the short's file, `sfx` of a segment: `[sound, seconds after the segment starts]`:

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
          "coins": coins, "crack": crack}


CEILING = 0.94      # -0.5 dBFS: what the effects, added to what plays beside them, never pass


def beside_them(beside: list[tuple[float, Path]], n: int) -> np.ndarray:
    """What the video plays beside the effects (each segment's voice at its second, the ambience from 0), as `n` samples
    in one column per channel: a mono file plays the same in both."""
    others = np.zeros((n, 2))
    for at, path in beside:
        with wave.open(str(path)) as w:
            if (w.getsampwidth(), w.getframerate()) != (2, RATE) or w.getnchannels() not in (1, 2):
                raise SystemExit(f"error: {path.name} is not 16-bit at {RATE} Hz, mono or stereo")
            audio = np.frombuffer(w.readframes(w.getnframes()), dtype="<i2").astype(float).reshape(-1, w.getnchannels()) / 32768.0
        i = max(0, int(round(at * RATE)))
        audio = audio[: n - i]
        others[i:i + len(audio)] += audio          # one column added to both, or two to two
    return others


def fitted(audio: np.ndarray, others: np.ndarray) -> tuple[np.ndarray, int, float]:
    """The effects turned down just where, added to what plays beside them, they would pass CEILING; the voice is never
    touched, and an effect that clips nothing is not touched either. Until 2026-12-03 the track was held under -1 dBFS
    on its own, and a hit that fell on a word passed full scale with it (measured: +1 dB over, twice in one short).

    Returns the track, the number of moments turned down and the deepest cut (dB). Every 5 ms takes the largest gain
    that keeps each sample of the sum under the ceiling; the gain of a moment also holds for the 5 ms before and after
    it and is joined to the next by a ramp, so that nothing steps."""
    win = int(0.005 * RATE)
    k = len(audio) // win
    if not k:
        return audio, 0, 0.0
    f = audio[: k * win]
    need = np.ones(k)
    for channel in range(others.shape[1]):
        o = others[: k * win, channel]
        with np.errstate(divide="ignore", invalid="ignore"):
            room = np.where(np.abs(f) > 1e-6, (CEILING - o * np.sign(f)) / np.abs(f), np.inf)     # the gain each sample allows
        need = np.minimum(need, room.reshape(k, win).min(axis=1))
    need = np.clip(need, 0.1, 1.0)
    if float(need.min()) >= 1.0:
        return audio, 0, 0.0
    held = np.minimum(need, np.minimum(np.r_[need[1:], 1.0], np.r_[1.0, need[:-1]]))                 # 5 ms before and after
    held = np.minimum(held, np.minimum(np.r_[held[1:], 1.0], np.r_[1.0, held[:-1]]))                 # the ramp stays under it
    centres = (np.arange(k) + 0.5) * win
    gain = np.interp(np.arange(len(audio)), centres, held)
    moments = int(np.sum((need < 1.0) & (np.r_[1.0, need[:-1]] >= 1.0)))
    return audio * gain, moments, math.floor(200 * math.log10(float(need.min()))) / 10


def track(events: list[tuple[float, str]], quiet: list[tuple[float, float]], total: float, out: Path, word: str,
          beside: list[tuple[float, Path]] | None = None) -> dict:
    """The track of `events` ((seconds, sound)), `total` seconds long, written to `out`. `quiet`: the verses. `beside`:
    the sound files the video plays at the same time ((seconds, file): the voice of each segment, the ambience), so
    that an effect never clips with them (`fitted`)."""
    made = SOUNDS
    audio = np.zeros(int((total + 1) * RATE))
    counts: dict[str, int] = {}
    for at, sound in sorted(events):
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
    moments, deepest = 0, 0.0
    if beside:
        audio, moments, deepest = fitted(audio, beside_them(beside, len(audio)))
    with wave.open(str(out), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(RATE)
        w.writeframes((np.clip(audio, -1, 1) * 32767).astype("<i2").tobytes())
    return {"file": out, "summary": ", ".join(f"{k} {v}" for k, v in counts.items()) + f"; peak {20 * math.log10(max(peak, 1e-9)):.1f} dBFS"
            + (f"; turned down at {moments} moment(s) to leave the voice its room (at most {deepest} dB)" if moments else "")}


def main() -> None:
    p = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    p.add_argument("--word", default="qalb")
    p.add_argument("--out", type=Path, required=True)
    args = p.parse_args()
    events = [(SCAN_LEAD, "scan"), (4.0, "impact"), (5.0, "whoosh"), (6.0, "pops"), (7.2, "click"), (8.0, "lock")]
    print(track(events, [], 9.0, args.out, args.word)["summary"])


if __name__ == "__main__":
    main()

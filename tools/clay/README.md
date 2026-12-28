# tools/clay: clay characters in real 3D

Everything here is made from numbers: no model is downloaded, no image is generated. Blender 5.3.1 comes as a free
Python package (`bpy`, Python 3.13) and renders with Cycles on the processor, no graphics card needed.

| File | What it holds |
| --- | --- |
| `clay.py` | the kit: shapes that melt into each other, clay materials (thumb marks, fingerprints), camera, lamps, render settings |
| `bee.py` | the bee and the fly, with eyes, lids and mouths that can be posed |
| `elephant.py` | the elephant, with its trunk (a tube on a curve that can bend) or without it |
| `street.py` | the street (the houses of « فيه ناس كده »), the bin, the flowers, the dry twig that bends or breaks |
| `nahla.py`, `nahla.json` | a whole short, « إنت نحلة ولا دبّانة؟! »: its sets, its 22 shots, and the times of its voices they are posed on |
| `timeline.py` | writes that `.json` from the prepared short: when each line is said, how open the character's mouth is, when each word of the verse is recited |
| `shots.py` | draws a clip, picture by picture, 12 a second, as in a stop-motion film: `CLIPS` (short tests), `EPISODES` (whole shorts) |
| `ask.json` | the last clip asked for from a branch (pushing it starts the workflow `clay`) |

```bash
uv venv -p 3.13 <dir> && uv pip install -p <dir>/bin/python -r tools/clay/requirements.txt
<dir>/bin/python tools/clay/shots.py test --out <frames> --frames 0,47,80 --percent 25 --samples 6    # a quick look
```

The full size is rendered by the workflow `clay`, which shares the frames between runners.

## A new short

1. Script validated, voices made, `clip: { source: clay, clip: <id>, sharp: true, … }` in `content/trial/<id>.yaml`.
2. `tools/trial/prepare.py --trial <id> --voice D …` with any clip, then `python3 tools/clay/timeline.py <id>`: the shots are
   posed on the real voices, never on estimates. A line that changes means both again, and the shots after it drawn again.
3. The module `<id>.py` (sets, poses, `plan`, `pictures`), its line in `EPISODES`, one frame a shot at 25 % on a sheet.
4. `ask.json` with `"percent": 25, "samples": 6`: the whole short in small, in ten minutes, to judge the movement. Then
   `100` and `12`. A loop (`LOOPS`) is drawn once and played again: the pictures behind a card cost nothing twice.
5. The run keeps the video 7 days (artifact `clay-<id>`): write its number in the short (`clip.run`), `tools/trial/clip.py
   --trial <id>` takes it from there, and so does the workflow `film`, which puts the finished short in the draft release
   `khalq-candidate`. After 7 days the clip is drawn again (the short, once in its release, does not need it).

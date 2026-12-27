# tools/clay: clay characters in real 3D

Everything here is made from numbers: no model is downloaded, no image is generated. Blender 5.3.1 comes as a free
Python package (`bpy`, Python 3.13) and renders with Cycles on the processor, no graphics card needed.

| File | What it holds |
| --- | --- |
| `clay.py` | the kit: shapes that melt into each other, clay materials (thumb marks, fingerprints), camera, lamps, render settings |
| `bee.py` | the bee and the fly, with eyes, lids and mouths that can be posed |
| `elephant.py` | the elephant, with its trunk (a tube on a curve that can bend) or without it |
| `street.py` | the street (the houses of « فيه ناس كده »), the bin, the flowers, the dry twig that bends or breaks |
| `shots.py` | the shots, frame by frame at 12 pictures a second, as in a stop-motion film; `CLIPS` lists them |
| `ask.json` | the last clip asked for from a branch (pushing it starts the workflow `clay`) |

```bash
uv venv -p 3.13 <dir> && uv pip install -p <dir>/bin/python -r tools/clay/requirements.txt
<dir>/bin/python tools/clay/shots.py test --out <frames> --frames 0,47,80 --percent 25 --samples 6    # a quick look
```

The full size is rendered by the workflow `clay`, which shares the frames between runners.

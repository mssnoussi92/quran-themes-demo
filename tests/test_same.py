"""tools/trial/same.py: a redrawn patch is told, an edge moved by the encoder is not."""
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "tools/trial"))
import same


def test_a_patch_is_told_where_and_when_an_edge_is_not():
    before = np.full((12, same.H, same.W), 200, np.uint8)
    after = before.copy()
    after[2:5, 100, :] = 20                    # a line one point thick: an edge
    assert same.stretches(before, after) == []
    after[6:9, 300:320, 50:70] = 20            # an eye
    (only,) = same.stretches(before, after)
    assert (only["first"], only["last"]) == (6, 8)
    assert 90 < only["box"][0] < only["box"][1] < 150 and 590 < only["box"][2] < only["box"][3] < 650

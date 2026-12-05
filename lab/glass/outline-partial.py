# python3 lab/glass/outline-partial.py <still png> [x0 y0 x1 y1]
# The share of a body's outline crossings that are partial. A crossing is one row (from the box's left and from its
# right) or one column (from its top) walked inward from outside the body. Its first touched pixel is the first whose
# luma leaves the outside level (the median of the six pixels before it) by more than the floor; the crossing counts
# as partial where that pixel carries less than half of the step the pixel behind it carries. An outline with no
# partial cover touches each crossing with a whole pixel of the body, so few count; one with true cover gives a share
# near one half (a pixel covered by less than half). A lab tool: nothing of it is in src.
import sys
from PIL import Image
import numpy as np
png = sys.argv[1]
box = [int(v) for v in sys.argv[2:6]] if len(sys.argv) >= 6 else [860, 200, 1860, 800]
FLOOR = 8.0
a = np.asarray(Image.open(png).convert('RGB')).astype(float)
L = 0.2126 * a[:, :, 0] + 0.7152 * a[:, :, 1] + 0.0722 * a[:, :, 2]
x0, y0, x1, y1 = box
def walk(line):
    for k in range(6, len(line) - 2):
        out = line[k - 6:k]; o = np.median(out); floor = max(FLOOR, 3.0 * (out.max() - out.min()))
        if abs(line[k] - o) > floor:
            first, behind = abs(line[k] - o), abs(line[k + 1] - o)
            return first < 0.5 * behind
    return None
counts = {}
def add(name, lines):
    got = [walk(l) for l in lines]; got = [g for g in got if g is not None]
    counts[name] = (sum(got), len(got))
add('from the left', [L[y, x0:x1] for y in range(y0, y1)])
add('from the right', [L[y, x0:x1][::-1] for y in range(y0, y1)])
add('from the top', [L[y0:y1, x] for x in range(x0, x1)])
whole = (sum(c[0] for c in counts.values()), sum(c[1] for c in counts.values()))
for name, (p, n) in counts.items(): print(f'{name}: {p} of {n} crossings partial ({100 * p / max(n, 1):.1f} %)')
print(f'all: {whole[0]} of {whole[1]} crossings partial ({100 * whole[0] / max(whole[1], 1):.1f} %)')

#!/usr/bin/env python3
"""Profiles across three seams of the desktop still (2816 x 1584, frame 600), each beside the outline's first line next to it.

usage: python3 lab/glass/seam-profiles.py <still png> [more stills]
Each seam: luma along a short line across it, its peak, and its width (samples at or over the middle between the line's
lowest value and its peak; width 0 when no line stands there). The same for the outline's first line nearest to it. A seam passes when its line is no
brighter and no wider than that first line.
"""
import sys
from PIL import Image
import numpy as np

# name, the line across the seam (x0, y0, dx, dy, n), the line across the outline beside it
SEAMS = [
    ('under the body, left crease', (1170, 630, 1, 0, 80), (1200, 730, 0, 1, 70)),
    ('under the body, right crease', (1455, 630, 1, 0, 80), (1440, 730, 0, 1, 70)),
    ('the small left lobe meets the front lobe', (1010, 460, 0, 1, 80), (870, 560, 1, 0, 60)),
]

LEAST = 12  # a line is counted only when its peak stands this far over the lowest value on each side of it

def luma(im, line):
    x0, y0, dx, dy, n = line
    return [float(im[y0 + dy * i, x0 + dx * i] @ np.array([0.2126, 0.7152, 0.0722])) for i in range(n)]

def read(row):
    lo, hi = min(row), max(row)
    at = row.index(hi)
    # a line has a foot on both sides: a ramp of what is seen through the glass (its peak at the profile's end) is no line
    if hi - max(min(row[:at + 1]), min(row[at:])) < LEAST: return round(hi), 0, round(lo)  # no line stands here
    mid = (lo + hi) / 2
    a = at
    while a > 0 and row[a - 1] >= mid: a -= 1
    b = at
    while b < len(row) - 1 and row[b + 1] >= mid: b += 1
    return round(hi), b - a + 1, round(lo)

for path in sys.argv[1:]:
    im = np.asarray(Image.open(path).convert('RGB')).astype(float)
    print(path)
    for name, across, beside in SEAMS:
        s, o = luma(im, across), luma(im, beside)
        sp, sw, sl = read(s); op, ow, ol = read(o)
        verdict = 'pass' if sw == 0 or (sp <= op and sw <= ow) else 'FAIL'
        print(f'  {name}: seam peak {sp} width {sw} px (lowest {sl}); first line beside it peak {op} width {ow} px: {verdict}')
        print('    seam    ' + ' '.join(str(round(v)) for v in s))
        print('    outline ' + ' '.join(str(round(v)) for v in o))

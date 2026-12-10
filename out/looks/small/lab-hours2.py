#!/usr/bin/env python3
# hours2.py <dir/tag> <frames...>: is a forming hour's body darker than its ground? Each hour where it STANDS in the frame (ringfit.json, as lit2.py):
# body = mean luma within 9 px (rest's size) of the hour's middle; ground = mean 19..25 px from it, off the tube's band (10 px either side of the tube's middle).
# Prints per frame the least and the mean of body less ground over the twelve hours, and which hours are darker by 2 levels or more. env ALL=1 prints the twelve.
import sys, os, json, numpy as np
from PIL import Image
stem = sys.argv[1]; frames = [int(v) for v in sys.argv[2:]]
fit = json.load(open('/tmp/s110/ringfit.json')); fs = np.array(sorted(int(k) for k in fit)); P = [np.polyfit(fs, [fit[str(f)][i] for f in fs], 3) for i in range(3)]
yy, xx = np.mgrid[0:852, 0:1408]
for f in frames:
    cx, cy, r = [np.polyval(p, min(max(f, 62), 120)) for p in P]; s = r / 120
    band = np.abs(np.hypot(xx - cx, yy - cy) - r) / s < 10
    L = np.asarray(Image.open(f'{stem}-f{f}.png').convert('L'), dtype=np.float64); row = []
    for i in range(12):
        t = np.radians(i * 30); hx, hy = cx + r * np.sin(t), cy - r * np.cos(t)
        if not (26 * s < hx < 1408 - 26 * s): row.append(None); continue
        d = np.hypot(xx - hx, yy - hy) / s
        row.append(L[d <= 9].mean() - L[(d >= 19) & (d <= 25) & ~band].mean())
    have = [v for v in row if v is not None]
    print(f'{stem.rsplit("/", 1)[1]} f{f}: least {min(have):+.0f} mean {np.mean(have):+.0f} darker: {[i for i, v in enumerate(row) if v is not None and v <= -2]}' + (' | ' + ' '.join('--' if v is None else f'{v:+.0f}' for v in row) if os.environ.get('ALL') else ''))

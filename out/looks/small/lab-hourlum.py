#!/usr/bin/env python3
# hourlum.py <dir/tag> <frames...>: each hour's body and ground lumas themselves (as hours2.py), and the body's middle 4 px.
import sys, json, numpy as np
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
        if not (26 * s < hx < 1408 - 26 * s): row.append('--'); continue
        d = np.hypot(xx - hx, yy - hy) / s
        row.append(f'{L[d <= 9].mean():.0f}/{L[d <= 4].mean():.0f}|{L[(d >= 19) & (d <= 25) & ~band].mean():.0f}')
    print(f'{stem.rsplit("/", 1)[1]} f{f} body/middle|ground:', ' '.join(row))

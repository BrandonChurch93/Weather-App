#!/usr/bin/env python3
# split6.py <dir/tag> <hour> <frames...>: hours2.py's figure of one hour split into its two terms (body mean, ground mean), with the ring's fitted middle, radius and the hour's place, and the brightest px of the body.
import sys, json, numpy as np
from PIL import Image
stem, hour = sys.argv[1], int(sys.argv[2]) % 12; frames = [int(v) for v in sys.argv[3:]]
fit = json.load(open('/tmp/s110/ringfit.json')); fs = np.array(sorted(int(k) for k in fit)); P = [np.polyfit(fs, [fit[str(f)][i] for f in fs], 3) for i in range(3)]
yy, xx = np.mgrid[0:852, 0:1408]
for f in frames:
    cx, cy, r = [np.polyval(p, min(max(f, 62), 120)) for p in P]; s = r / 120
    band = np.abs(np.hypot(xx - cx, yy - cy) - r) / s < 10
    L = np.asarray(Image.open(f'{stem}-f{f}.png').convert('L'), dtype=np.float64)
    t = np.radians(hour * 30); hx, hy = cx + r * np.sin(t), cy - r * np.cos(t); d = np.hypot(xx - hx, yy - hy) / s
    b = L[d <= 9]; g = L[(d >= 19) & (d <= 25) & ~band]
    print(f'f{f}: ring ({cx:.1f}, {cy:.1f}) r {r:.1f}; hour at ({hx:.1f}, {hy:.1f}); body {b.mean():.1f} (max {b.max():.0f}, px over 200: {(b > 200).sum()} of {b.size}); ground {g.mean():.1f} (sd {g.std():.1f}); figure {b.mean() - g.mean():+.1f}')

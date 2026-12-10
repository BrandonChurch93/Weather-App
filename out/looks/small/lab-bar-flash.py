#!/usr/bin/env python3
# bar.py <dir/tag> [first last]: the lead's bar of Dec 10, 2:47 AM MT: per hour, px of its disc (17 px of the rest's scale about its place on the fitted ring)
# that are over 200 in one frame and under 150 in the frame before and after (luma, Rec. 709 as PIL's L). Frames first+1 .. last-1 are judged.
import sys, json, numpy as np
from PIL import Image
stem = sys.argv[1]; first, last = (int(sys.argv[2]), int(sys.argv[3])) if len(sys.argv) > 3 else (98, 120)
fit = json.load(open('/tmp/s110/ringfit.json')); fs = np.array(sorted(int(k) for k in fit)); P = [np.polyfit(fs, [fit[str(f)][i] for f in fs], 3) for i in range(3)]
yy, xx = np.mgrid[0:852, 0:1408]
L = {f: np.asarray(Image.open(f'{stem}-f{f}.png').convert('L'), dtype=np.float64) for f in range(first, last + 1)}
tot = {h: 0 for h in range(12)}; where = {h: [] for h in range(12)}
for f in range(first + 1, last):
    cx, cy, r = [np.polyval(p, min(max(f, 62), 120)) for p in P]; s = r / 120
    flash = (L[f] > 200) & (L[f - 1] < 150) & (L[f + 1] < 150)
    for h in range(12):
        t = np.radians(h * 30); hx, hy = cx + r * np.sin(t), cy - r * np.cos(t); d = np.hypot(xx - hx, yy - hy) / s
        m = flash & (d <= 17); n = int(m.sum()); tot[h] += n
        if n: ys, xs = np.nonzero(m); where[h].append(f'f{f}:{n} (rows {ys.min()}-{ys.max()}, dy {ys.min() - hy:+.0f}..{ys.max() - hy:+.0f})')
print(stem, 'frames judged', first + 1, 'to', last - 1, 'total', sum(tot.values()))
for h in range(12): print(f'  hour {h or 12}: {tot[h]}', '; '.join(where[h]))

#!/usr/bin/env python3
# split.py <dir/tag> <from> <to>: mean luma change per frame in the ring band, split into the hours' boxes and off them.
# iPhone: band 104..136 px from (195,456), hours at radius 120 every 30 degrees, box |dx|<=20 |dy|<=22. env MID=cx,cy,r0,r1,rh for another size.
import sys, os, numpy as np
from PIL import Image
stem, a, b = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
cx, cy, r0, r1, rh = [float(v) for v in os.environ.get('MID', '195,456,104,136,120').split(',')]
k = rh / 120.0
def lum(f):
    im = np.asarray(Image.open(f'{stem}-f{f}.png').convert('L'), dtype=np.float64)
    return im
first = lum(a)
h, w = first.shape
yy, xx = np.mgrid[0:h, 0:w]
d = np.hypot(xx - cx, yy - cy)
band = (d >= r0) & (d <= r1)
box = np.zeros_like(band)
for i in range(12):
    t = np.radians(i * 30)
    hx, hy = cx + rh * np.sin(t), cy - rh * np.cos(t)
    box |= (np.abs(xx - hx) <= 20 * k) & (np.abs(yy - hy) <= 22 * k)
inb, off = band & box, band & ~box
prev = first
rows = {}
for f in range(a + 1, b + 1):
    cur = lum(f)
    dd = np.abs(cur - prev)
    rows[f] = (dd[inb].mean(), dd[off].mean())
    prev = cur
for name, j in (('hours boxes', 0), ('off the hours', 1)):
    print(name + ': ' + ' '.join(f'{f}:{rows[f][j]:.2f}' for f in sorted(rows)))
    worst = []
    fs = sorted(rows)
    for i, f in enumerate(fs):
        nb = [rows[g][j] for g in (fs[i - 1] if i > 0 else None, fs[i + 1] if i + 1 < len(fs) else None) if g is not None]
        worst.append((rows[f][j] / max(max(nb), 1e-9), f, rows[f][j], max(nb)))
    worst.sort(reverse=True)
    print('  greatest against its greater neighbour: ' + ', '.join(f'{f} {v:.2f} is {r:.2f}x of {n:.2f}' for r, f, v, n in worst[:4]))
print(f'pixels: boxes {int(inb.sum())}, off {int(off.sum())}')

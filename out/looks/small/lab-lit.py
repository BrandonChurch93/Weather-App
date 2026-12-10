#!/usr/bin/env python3
# lit.py <dir/tag> <frames...>: how the tube reads off the hours, by its profile across the tube (mean luma at each px of radius, iPhone ring 195,456, off the hours' boxes):
# "rise" = the profile's greatest inside 106..134 px less the mean just outside the tube (98..102 and 138..142 px): a lit line stands above the sea and sky beside it;
# "dip" = the same for the least: a dull band sits under them. env PROFILE=1 prints the profile.
import sys, os, numpy as np
from PIL import Image
stem = sys.argv[1]; frames = [int(v) for v in sys.argv[2:]]
cx, cy, rh = 195.0, 456.0, 120.0
yy, xx = np.mgrid[0:852, 0:1408]; d = np.hypot(xx - cx, yy - cy); box = np.zeros(d.shape, bool)
for i in range(12):
    t = np.radians(i * 30); hx, hy = cx + rh * np.sin(t), cy - rh * np.cos(t)
    box |= (np.abs(xx - hx) <= 20) & (np.abs(yy - hy) <= 22)
ri = np.rint(d).astype(int)
out = []
for f in frames:
    L = np.asarray(Image.open(f'{stem}-f{f}.png').convert('L'), dtype=np.float64)
    prof = np.array([L[(ri == r) & ~box].mean() for r in range(96, 145)])
    outside = (prof[2:7].mean() + prof[42:47].mean()) / 2
    inside = prof[10:39]
    out.append(f'{f}:+{inside.max() - outside:.0f}/{inside.min() - outside:.0f}')
    if os.environ.get('PROFILE'): print(f, ' '.join(f'{v:.0f}' for v in prof))
print(stem.rsplit('/', 1)[1], 'rise/dip:', ' '.join(out))

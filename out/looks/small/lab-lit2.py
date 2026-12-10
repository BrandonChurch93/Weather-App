#!/usr/bin/env python3
# lit2.py <dir/tag> <frames...>: lit.py on the ring where it STANDS in the frame (the camera rides: radius 148 px at frame 62 to 120 at rest; ringfit.json, fitted on tree 36's frames, smoothed by a cubic of the frame):
# the tube's profile across it off the hours (+-9 degrees of each), in px of the rest's size; "rise" = its greatest within 9 px of the tube's middle less the mean 13..17 px inside and outside it; "dip" the least.
# "mean" = the mean of the middle 7 px less the same ground. env PROFILE=1 prints the profile.
import sys, os, json, numpy as np
from PIL import Image
stem = sys.argv[1]; frames = [int(v) for v in sys.argv[2:]]
fit = json.load(open('/tmp/s110/ringfit.json')); fs = np.array(sorted(int(k) for k in fit)); P = [np.polyfit(fs, [fit[str(f)][i] for f in fs], 3) for i in range(3)]
yy, xx = np.mgrid[0:852, 0:1408]
out = []
for f in frames:
    cx, cy, r = [np.polyval(p, min(max(f, 62), 120)) for p in P]; s = r / 120
    d = (np.hypot(xx - cx, yy - cy) - r) / s; a = np.degrees(np.arctan2(xx - cx, cy - yy)) % 30; off = np.minimum(a, 30 - a) > 9
    L = np.asarray(Image.open(f'{stem}-f{f}.png').convert('L'), dtype=np.float64); di = np.rint(d).astype(int)
    prof = np.array([L[(di == k) & off].mean() for k in range(-18, 19)])
    ground = (prof[1:6].mean() + prof[-6:-1].mean()) / 2; inside = prof[9:28]
    out.append(f'{f}:{inside.max() - ground:+.0f}/{inside.min() - ground:+.0f}/{prof[15:22].mean() - ground:+.0f}')
    if os.environ.get('PROFILE'): print(f, ' '.join(f'{v:.0f}' for v in prof))
print(stem.rsplit('/', 1)[1], 'rise/dip/mean:', ' '.join(out))

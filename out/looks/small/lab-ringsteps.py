# ringsteps.py <dir/tag> <from> <to> <step>: the same as steps.py, on the ring's own band alone (iPhone, the stage's road at scale 1: middle 195, 456, radius 120 CSS px, the band 104 to 136 px from the middle).
import sys, numpy as np
from PIL import Image
tag, a, b, st = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4]); d, t = tag.rsplit('/', 1); fr = list(range(a, b + 1, st))
import os
cx, cy, r0, r1 = (float(v) for v in os.environ.get('MID', '195,456,104,136').split(','))  # MID=598,370,165,203: the iPad's ring on the same road
yy, xx = np.mgrid[0:852, 0:1408]; r = np.hypot(xx - cx, yy - cy); m = (r >= r0) & (r <= r1)
L = [np.asarray(Image.open(f'{d}/{t}-f{f}.png').convert('L'), dtype=np.float32)[m] for f in fr]
s = [float(np.abs(L[i + 1] - L[i]).mean()) for i in range(len(L) - 1)]
worst = []
for i, v in enumerate(s):
    nb = max(s[i - 1] if i > 0 else 0, s[i + 1] if i + 1 < len(s) else 0); worst.append((v / nb if nb > 0 else 99, fr[i], fr[i + 1], v, nb))
print(t, 'band steps:', ' '.join(f'{fr[i+1]}:{v:.1f}' for i, v in enumerate(s)))
print(t, 'greatest against its greater neighbour:', ', '.join(f'{x[1]}>{x[2]} {x[3]:.2f} is {x[0]:.2f}x of {x[4]:.2f}' for x in sorted(worst, reverse=True)[:4]), '| greatest step', f'{max(s):.2f} at frame {fr[s.index(max(s)) + 1]}')

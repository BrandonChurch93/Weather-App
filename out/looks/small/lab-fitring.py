#!/usr/bin/env python3
# fitring.py <dir/tag> <from> <to> <out.json>: where the ring's tube stands in each frame of the iPhone way back (the camera rides, so the ring is not at its rest's place and size before the move ends):
# the circle (cx, cy, r) whose line stands most above the rings 9% inside and outside it, off the hours (every 30 degrees, +-7). Fitted on a build whose tube is bold (tree 36's white hoop).
import sys, json, numpy as np
from PIL import Image
stem, a, b, out = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
ang = np.radians(np.array([t for t in range(0, 360, 2) if min(t % 30, 30 - t % 30) > 7], dtype=float)); sx, sy = np.sin(ang), -np.cos(ang)
def score(L, cx, cy, r):
    def ring(rr):
        x = np.rint(cx + rr * sx).astype(int); y = np.rint(cy + rr * sy).astype(int); ok = (x >= 0) & (x < L.shape[1]) & (y >= 0) & (y < L.shape[0])
        return L[y[ok], x[ok]], ok
    mid, ok = ring(r); inn, oi = ring(r * 0.91); outr, oo = ring(r * 1.09)
    if ok.sum() < 60: return -1e9
    return mid.mean() - (inn.mean() + outr.mean()) / 2
res = {}; last = None
for f in (range(a, b + 1) if a <= b else range(a, b - 1, -1)):
    L = np.asarray(Image.open(f'{stem}-f{f}.png').convert('L'), dtype=np.float64)
    best = (-1e9, 0, 0, 0)
    grid = [(cx, cy, r) for cx in range(120, 280, 4) for cy in range(400, 540, 4) for r in range(104, 240, 3)] if last is None else [(last[0] + i, last[1] + j, last[2] + k) for i in range(-8, 9, 2) for j in range(-8, 9, 2) for k in range(-10, 11, 2)]
    for cx, cy, r in grid:
        s = score(L, cx, cy, r)
        if s > best[0]: best = (s, cx, cy, r)
    for _ in range(2):
        _, bx, by, br = best
        for cx in np.arange(bx - 2, bx + 2.1, 0.5):
            for cy in np.arange(by - 2, by + 2.1, 0.5):
                for r in np.arange(br - 2, br + 2.1, 0.5):
                    s = score(L, cx, cy, r)
                    if s > best[0]: best = (s, float(cx), float(cy), float(r))
    res[f] = best[1:]; last = best[1:]; print(f, [round(v, 1) for v in best[1:]], round(best[0], 1), flush=True)
json.dump(res, open(out, 'w'))

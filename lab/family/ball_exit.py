# ball_exit.py <layout> <still.png|picture> ...: the row sun's ball by FIRST EXIT, FRI in the week row.
# The middle is fitted as rays.py fits it (the last warm pixel on 720 directions, a circle through those near their median). Then on each direction the FIRST
# radius past 0.7 of that reading where the warm mask (red less blue over 45) ends; the ball's radius is the median of those first exits. A ray's foot does
# not hold a first exit back as it holds a last one, so the reading does not move when a foot widens: rays.py's own ball moved by a pixel and more on iPad.
import sys, numpy as np
sys.path.insert(0, __file__.rsplit('/', 1)[0]); import rays
from PIL import Image
def ball(path, lay, day='FRI'):
    a = np.asarray(Image.open(path).convert('RGB')).astype(float); cx, cy = rays.C[lay][day]; h = 150 if lay != 'iphone' else 90
    b = a[cy - h:cy + h, cx - h:cx + h]; m = (b[..., 0] - b[..., 2]) > 45; yy, xx = np.mgrid[0:2 * h, 0:2 * h]; mx, my = xx[m].mean(), yy[m].mean()
    t = 2 * np.pi * np.arange(720) / 720; rr = np.arange(0, h * 0.9, 0.25)
    grid = lambda: m[np.clip((my + np.outer(np.sin(t), rr)).round().astype(int), 0, 2 * h - 1), np.clip((mx + np.outer(np.cos(t), rr)).round().astype(int), 0, 2 * h - 1)]
    for _ in range(3):
        last = np.array([rr[np.where(row)[0][-1]] if row.any() else 0 for row in grid()]); ok = np.abs(last - np.median(last)) < 0.1 * np.median(last)
        ex, ey = mx + last[ok] * np.cos(t[ok]), my + last[ok] * np.sin(t[ok]); mx, my = np.linalg.lstsq(np.c_[2 * ex, 2 * ey, np.ones(ok.sum())], ex ** 2 + ey ** 2, rcond=None)[0][:2]
    i0 = int(np.searchsorted(rr, 0.7 * float(np.median(last[ok])))); first = np.array([rr[i0 + np.argmin(row[i0:])] if not row[i0:].all() else rr[-1] for row in grid()])
    return cx - h + mx, cy - h + my, float(np.median(first))
if __name__ == '__main__':
    lay = sys.argv[1]
    for p in sys.argv[2:]:
        x, y, r = ball(rays.AP[lay] if p == 'picture' else p, lay); print(f'{p}: middle ({x:.1f}, {y:.1f}) radius {r:.2f} px')

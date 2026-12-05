# python3 lab/glass/inner-edges.py <still png> [out jpg|-] [threshold] [px from the outline, 12 by default]
# Strong edges inside the large cloud's silhouette, more than IN px from its outline: the count the one-shell bar is
# read by (the lead's piece 15). The silhouette: per row the first pixel from the left and from the right, per column
# the first from the top, whose luma leaves the sky's level (the median of the eight before it) by FLOOR; the body is what lies
# between, down to the body's low row (rain and the bow stand under it). An edge: the luma's slope over a blur of
# SIGMA px, by Sobel, above the threshold (luma per px, 8 bit). The threshold is chosen on the approved picture: see
# the table this prints with no threshold given. A lab tool: nothing of it is in src.
import sys
from PIL import Image
import numpy as np
from scipy import ndimage as nd
png = sys.argv[1]; out = sys.argv[2] if len(sys.argv) > 2 and sys.argv[2] != '-' else None
T = float(sys.argv[3]) if len(sys.argv) > 3 else None
BOX = (860, 200, 1860, 800); IN = int(sys.argv[4]) if len(sys.argv) > 4 else 12; SIGMA = 1.5; FLOOR = 20.0
a = np.asarray(Image.open(png).convert('RGB')).astype(float)
L = 0.2126 * a[:, :, 0] + 0.7152 * a[:, :, 1] + 0.0722 * a[:, :, 2]
x0, y0, x1, y1 = BOX
def first(line):
    for k in range(8, len(line) - 2):
        if abs(line[k] - np.median(line[k - 8:k])) > FLOOR: return k
    return None
mask = np.zeros(L.shape, bool)
for y in range(y0, y1):
    l = first(L[y, x0:x1]); r = first(L[y, x0:x1][::-1])
    if l is not None and r is not None and x1 - 1 - r > x0 + l: mask[y, x0 + l:x1 - r] = True
top = np.zeros(L.shape, bool)
for x in range(x0, x1):
    t = first(L[y0:y1, x])
    if t is not None: top[y0 + t:y1, x] = True
mask &= top
mask = nd.binary_opening(mask, iterations=3)
lab, n = nd.label(mask)
if n > 1: mask = lab == (1 + np.argmax(nd.sum(mask, lab, range(1, n + 1))))
inner = nd.binary_erosion(mask, iterations=IN)
g = nd.gaussian_filter(L, SIGMA)
slope = np.hypot(nd.sobel(g, 0), nd.sobel(g, 1)) / 8.0
if T is None:
    for t in (4, 6, 8, 10, 12, 16, 20, 25, 30): print(f'threshold {t:2d}: {int((slope[inner] > t).sum()):7d} px of {int(inner.sum())} inside')
else:
    e = (slope > T) & inner
    lab2, n2 = nd.label(e, structure=np.ones((3, 3)))
    sizes = nd.sum(e, lab2, range(1, n2 + 1)) if n2 else []
    longs = int(sum(s for s in sizes if s >= 40))
    print(f'inside the silhouette past {IN} px: {int(inner.sum())} px; strong edges over {T:g}: {int(e.sum())} px; of them in runs of 40 px and more: {longs} px')
    if out:
        im = np.clip(a * 0.35, 0, 255); im[e] = (255, 80, 60); im[mask & ~inner] *= 0.5
        Image.fromarray(im.astype(np.uint8)).crop((x0 - 20, y0 - 20, x1 + 20, y1 + 20)).resize((1040 * 600 // 640, 600)).save(out, quality=85)

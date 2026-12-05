# python3 lab/glass/fillet.py <still png> ...
# The round in the creases of the large cloud's outline, in px: the silhouette (as lab/glass/inner-edges.py finds it)
# is closed by discs of growing radius; a disc smaller than a crease's round adds nothing there, a larger one fills
# the crease. Printed: per radius, the px added and in how many separate places (the creases whose round is smaller),
# each with its px and its middle in the still.
# A lab tool: nothing of it is in src.
import sys
from PIL import Image
import numpy as np
from scipy import ndimage as nd
BOX = (860, 200, 1860, 800); FLOOR = 20.0
def silhouette(png):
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
    return mask[y0 - 60:y1 - 150, x0 - 60:x1 + 60]  # the upper outline: the underside is rain and the bow
def disc(r):
    y, x = np.ogrid[-r:r + 1, -r:r + 1]; return x * x + y * y <= r * r
for png in sys.argv[1:]:
    m = np.pad(silhouette(png), 80); print(png.split('/')[-1])
    for r in (6, 9, 12, 15, 18, 22, 26, 32, 40):
        add = nd.binary_closing(m, disc(r)) & ~m; add = nd.binary_opening(add, iterations=1)
        lab, n = nd.label(add); ids = [k for k in range(1, n + 1) if (lab == k).sum() >= 12]
        big = [int((lab == k).sum()) for k in ids]
        at = [tuple(int(v) for v in np.add(nd.center_of_mass(lab == k)[::-1], (BOX[0] - 140, BOX[1] - 140))) for k in ids]  # x, y in the still
        print(f'  disc {r:2d} px: {sum(big):5d} px added in {len(big)} places {sorted(zip(big, at), reverse=True)[:6]}')

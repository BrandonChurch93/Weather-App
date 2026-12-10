# beadfall.py <label=png>...: the bead's disc beside the picture's (iPad 01 Now at 2388 x 1668): its light at the middle, and near its edge
# (2 to 4.5 px inside the outline) by eighth of the clock; and the ground about it at +10 to +14 px and +20 to +24 px from the outline (a haze shows as the first over the second).
import sys, numpy as np
from PIL import Image
P='/home/user/workspace/Weather-App/references/approved/screens/ipad/Weather App - iPad 01 Now - 2388x1668.png'
def read(p, at=(908, 970)):
    im = np.asarray(Image.open(p).convert('RGB')).astype(float); x0, y0 = 850, 905; c = im[y0:y0 + 120, x0:x0 + 120]; g = c.mean(2)
    Y, X = np.mgrid[0:120, 0:120]; m = (g > 225) & (np.hypot(X - (at[0] - x0), Y - (at[1] - y0)) < 17); ys, xs = np.nonzero(m); cx, cy = xs.mean(), ys.mean(); rad = np.sqrt(m.sum() / np.pi)
    R = np.hypot(X - cx, Y - cy); A = np.degrees(np.arctan2(X - cx, -(Y - cy))) % 360
    e = ['%.0f' % g[(R > rad - 4.5) & (R < rad - 2) & (((A - a + 22.5) % 360) < 45)].mean() for a in range(0, 360, 45)]
    return 'middle %.0f | near the edge at 12, 1:30, 3, 4:30, 6, 7:30, 9, 10:30: %s | ground +10..14: %.0f, +20..24: %.0f' % (g[R < 3].mean(), ' '.join(e), g[(R > rad + 10) & (R < rad + 14)].mean(), g[(R > rad + 20) & (R < rad + 24)].mean())
print('picture'.ljust(10), read(P, (910, 965)))
for it in sys.argv[1:]:
    n, p = it.split('='); print(n.ljust(10), read(p))

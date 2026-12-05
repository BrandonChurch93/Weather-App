#!/usr/bin/env python3
"""The stipple: dots on a wisp's edge. Usage: python3 lab/vapour/stipple-measure.py <2816x1584 png> [...]
In two windows of the whole Desktop frame (the upper lobe's wisps, x 1150 to 1450, y 330 to 530; the plume's right
edge, x 1380 to 1600, y 420 to 660) it counts the share of pixels whose luma stands more than 6 levels from the
median of their own 3 x 3: a dot is a pixel unlike its ring, which a soft edge never has. The grain number (luma less
its 1 px blur, root mean square over the window) did not see the stipple: it is an average over the whole window,
and the dots sit on a few edges. The approved picture is printed first: it has its own specks (bubbles on the glass).
Ruling D182: the measure looks where the eye does. A third window, the band along the mass's shaded edge (x 1330 to
1480, y 480 to 700: where the lit cream ends toward the far side), is counted too, and there a dot is also a pixel
more than 6 levels from the median of its own 5 x 5: a dot of the half-size march is 2 px across, which a 3 x 3 ring
half hides."""
import sys
from PIL import Image, ImageFilter
import numpy as np
A = 'references/approved/screens/desktop/Weather App - Desktop 01 Now - 2816x1584.png'
WIN = (('upper lobe wisps', (1150, 330, 1450, 530)), ('plume right edge', (1380, 420, 1600, 660)), ('shaded edge band', (1330, 480, 1480, 700)))
def measure(path):
    im = Image.open(path).convert('L'); out = []
    for name, (x0, y0, x1, y1) in WIN:
        c = im.crop((x0 - 2, y0 - 2, x1 + 2, y1 + 2))
        a = np.asarray(c).astype(float); m = np.asarray(c.filter(ImageFilter.MedianFilter(3))).astype(float)
        d = np.abs(a - m)[2:-2, 2:-2]
        txt = '%s %.2f%% dots (mean step %.2f levels)' % (name, 100 * (d > 6).mean(), d.mean())
        if name == 'shaded edge band':
            c5 = im.crop((x0 - 3, y0 - 3, x1 + 3, y1 + 3))
            d5 = np.abs(np.asarray(c5).astype(float) - np.asarray(c5.filter(ImageFilter.MedianFilter(5))).astype(float))[3:-3, 3:-3]
            txt += ', by 5 x 5 %.2f%% dots (mean step %.2f levels)' % (100 * (d5 > 6).mean(), d5.mean())
        out.append(txt)
    return ' | '.join(out)
print('picture |', measure(A))
for p in sys.argv[1:]:
    print(p.split('/')[-1], '|', measure(p))

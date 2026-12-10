# ptick.py <png...>: the most luma (and the mean of the ten brightest px) on a tick (box x 574-581, y 170-184) and on the tube beside it (box x 505-550, y 157-170), iPad still 1408 by 852.
import sys, numpy as np
from PIL import Image
for p in sys.argv[1:]:
    a = np.asarray(Image.open(p).convert('RGB')).astype(float); l = 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]
    t = np.sort(l[170:184, 574:581].ravel())[::-1]; u = np.sort(l[157:170, 505:550].ravel())[::-1]
    print(p.split('/')[-1], 'tick most', round(t[0]), 'top10', round(t[:10].mean()), '| tube most', round(u[0]), 'top10', round(u[:10].mean()), '| tube px 200+', int((u >= 200).sum()), 'tick px 200+', int((t >= 200).sum()))

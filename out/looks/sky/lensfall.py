#!/usr/bin/env python3
# Do the approved screens carry a lens fall toward the edges? For each of the approved screens, the mean linear
# light (sRGB decoded, Rec. 709 weights) of small patches at the four corners and at the middle of the left and
# right sides, over the patch on the centre column at the same height. A patch counts only where it is smooth
# (no type, no glass): the spread of its display luma is under SMOOTH. Run from the repo's root:
#   python3 out/looks/sky/lensfall.py   -> prints the table and writes out/looks/sky/lensfall.json
import glob, json, os, statistics
from PIL import Image
import numpy as np

SMOOTH = 6.0          # display values, the most a patch's luma may spread
SIZE = 0.035          # the patch's side as a share of the frame's short edge
XS = {'left': 0.025, 'centre': 0.5, 'right': 0.975}
YS = {'top': 0.022, 'middle': 0.5, 'foot': 0.978}

def lin(v):
    v = v / 255.0
    return np.where(v <= 0.04045, v / 12.92, ((v + 0.055) / 1.055) ** 2.4)

def patch(img, x, y):
    h, w, _ = img.shape
    s = int(round(SIZE * min(w, h) / 2))
    cx, cy = int(round(x * (w - 1))), int(round(y * (h - 1)))
    p = img[max(cy - s, 0):cy + s + 1, max(cx - s, 0):cx + s + 1, :3].astype(np.float64)
    disp = 0.2126 * p[..., 0] + 0.7152 * p[..., 1] + 0.0722 * p[..., 2]
    l = lin(p); light = 0.2126 * l[..., 0] + 0.7152 * l[..., 1] + 0.0722 * l[..., 2]
    return float(light.mean()), float(disp.std())

out = {'smooth': SMOOTH, 'size': SIZE, 'layouts': {}}
for layout in ['desktop', 'ipad', 'iphone']:
    files = sorted(glob.glob(f'references/approved/screens/{layout}/*.png'))
    ratios = {}
    rows = []
    for f in files:
        img = np.asarray(Image.open(f).convert('RGB'))
        row = {'file': os.path.basename(f)}
        for yn, y in YS.items():
            c, cs = patch(img, XS['centre'], y)
            for xn in ['left', 'right']:
                v, s = patch(img, XS[xn], y)
                name = f'{yn} {xn}'
                if cs < SMOOTH and s < SMOOTH and c > 1e-4:
                    row[name] = round(v / c, 3); ratios.setdefault(name, []).append(v / c)
                else:
                    row[name] = None
        rows.append(row)
    summary = {}
    for name in ['top left', 'top right', 'middle left', 'middle right', 'foot left', 'foot right']:
        r = ratios.get(name, [])
        summary[name] = {'n': len(r), 'mean': round(statistics.mean(r), 3) if r else None, 'sd': round(statistics.pstdev(r), 3) if len(r) > 1 else None,
                         'median': round(statistics.median(r), 3) if r else None, 'below1': sum(1 for v in r if v < 1)}
    out['layouts'][layout] = {'files': len(files), 'summary': summary, 'rows': rows}
    print(layout, len(files), 'pictures')
    for name, s in summary.items(): print('  %-13s n %2d  mean %s  median %s  sd %s  darker than centre in %d' % (name, s['n'], s['mean'], s['median'], s['sd'], s['below1']))
json.dump(out, open('out/looks/sky/lensfall.json', 'w'), indent=1)

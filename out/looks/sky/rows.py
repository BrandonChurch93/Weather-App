# Recipe of rows.json: reads the sky's and the sea's colour down columns of the approved Now pictures and of the
# app's stills (mean of a small patch every 40 px of the 1584 px desktop picture, scaled to each picture's height),
# and writes the key rows and the difference, still minus picture, in display values (sRGB 0 to 255).
# Run from the repo root: python3 out/looks/sky/rows.py [name-of-still-set]
import json, sys, os
import numpy as np
from PIL import Image

PICTURES = {
    'desktop': ('references/approved/screens/desktop/Weather App - Desktop 01 Now - 2816x1584.png', 492 / 792),
    'ipad': ('references/approved/screens/ipad/Weather App - iPad 01 Now - 2388x1668.png', 471 / 834),
    'iphone': ('references/approved/screens/iphone/Weather App - iPhone 01 Now - 1179x2556.png', 498 / 852),
}
# Columns as shares of the width, kept clear of the sculpture, the type and the bow on each picture.
COLUMNS = {
    'desktop': [0.02, 0.28, 0.30, 0.70, 0.98],
    'ipad': [0.015, 0.20, 0.30, 0.62, 0.985],
    'iphone': [0.02, 0.06, 0.50, 0.94, 0.98],
}
# Rows where a column crosses type or an object on the picture are left out of that row's mean (share of height: columns to skip).
def rows_of(h):
    return {'top of frame': 0.008, 'a third down': h / 3, 'two thirds down the sky': h * 2 / 3, 'just above the horizon': h - 0.022,
            'the horizon row': h, 'the sea just under': h + 0.022, 'the sea a third down': h + (1 - h) / 3, 'the sea at the foot': 0.985}

def patch(im, x, y, half):
    H, W, _ = im.shape
    xi, yi = int(round(x * (W - 1))), int(round(y * (H - 1)))
    p = im[max(0, yi - half):yi + half + 1, max(0, xi - half):xi + half + 1].reshape(-1, 3)
    return [round(float(v), 1) for v in p.mean(0)]

def read(path, layout, horizon):
    im = np.asarray(Image.open(path).convert('RGB')).astype(np.float64)
    H = im.shape[0]
    step = 40 / 1584
    half = max(2, round(H * step * 0.3))
    table = {'file': os.path.basename(path), 'size': [im.shape[1], H], 'columns': {}}
    for c in COLUMNS[layout]:
        ys = np.arange(step / 2, 1, step)
        table['columns'][str(c)] = [[round(float(y), 4)] + patch(im, c, y, half) for y in ys]
    key = {}
    for name, y in rows_of(horizon).items():
        key[name] = {str(c): patch(im, c, y, half) for c in COLUMNS[layout]}
    table['keyRows'] = key
    return table

def main():
    name = sys.argv[1] if len(sys.argv) > 1 else None
    out = {'unit': 'sRGB display values 0 to 255, mean of a small patch', 'horizonShare': {k: round(v[1], 4) for k, v in PICTURES.items()}, 'pictures': {}, 'stills': {}, 'stillMinusPicture': {}}
    for layout, (path, horizon) in PICTURES.items():
        pic = read(path, layout, horizon)
        out['pictures'][layout] = pic
        still = f'out/work/stills/{name}-{layout}.png' if name else None
        if still and os.path.exists(still):
            mine = read(still, layout, horizon)
            out['stills'][layout] = {'file': mine['file'], 'size': mine['size'], 'keyRows': mine['keyRows']}
            diff = {}
            for row, cols in pic['keyRows'].items():
                diff[row] = {c: [round(mine['keyRows'][row][c][i] - v[i], 1) for i in range(3)] for c, v in cols.items()}
            out['stillMinusPicture'][layout] = diff
            print(layout)
            for row, cols in pic['keyRows'].items():
                print(f'  {row:26s}', ' | '.join(f"{c}: {int(v[0]):3d},{int(v[1]):3d},{int(v[2]):3d} -> {int(mine['keyRows'][row][c][0]):3d},{int(mine['keyRows'][row][c][1]):3d},{int(mine['keyRows'][row][c][2]):3d}" for c, v in cols.items()))
        else:
            print(layout)
            for row, cols in pic['keyRows'].items():
                print(f'  {row:26s}', ' | '.join(f"{c}: {int(v[0]):3d},{int(v[1]):3d},{int(v[2]):3d}" for c, v in cols.items()))
    json.dump(out, open('out/looks/sky/rows.json', 'w'), indent=1)

main()

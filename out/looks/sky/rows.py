# Recipe of rows.json: reads the sky's and the sea's colour down columns of the approved Now pictures and of the
# app's stills (mean of a small patch every 40 px of the 1584 px desktop picture, scaled to each picture's height),
# and writes the key rows and the difference, still minus picture, in display values (sRGB 0 to 255).
# Run from the repo root: python3 out/looks/sky/rows.py [name-of-still-set]
import json, sys, os
import numpy as np
from PIL import Image, ImageFilter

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

# Two measures by window, picture against still (piece 5). The windows are shares of the frame (x0, x1, y0, y1) in
# the sky, kept clear of the type, the glass and the bow on each picture.
WINDOWS = {
    'desktop': {'left third, type masked': (0.0, 0.31, 0.06, 0.60), 'left of the glass': (0.245, 0.31, 0.06, 0.60), 'right of the glass': (0.655, 0.735, 0.06, 0.46),
                'low left': (0.005, 0.30, 0.575, 0.612), 'right edge': (0.975, 0.998, 0.06, 0.60)},
    'ipad': {'left third, type masked': (0.0, 0.28, 0.05, 0.555), 'left edge': (0.0, 0.03, 0.05, 0.555), 'low left': (0.01, 0.27, 0.50, 0.555), 'right': (0.74, 0.99, 0.29, 0.555)},
    'iphone': {'left edge': (0.0, 0.055, 0.31, 0.58), 'right edge': (0.915, 1.0, 0.31, 0.58),
               'low left': (0.0, 0.17, 0.49, 0.58), 'low right': (0.83, 1.0, 0.49, 0.58)},
}

def lab_of(rgb):
    c = rgb / 255.0
    lin = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    m = np.array([[0.4124564, 0.3575761, 0.1804375], [0.2126729, 0.7151522, 0.0721750], [0.0193339, 0.1191920, 0.9503041]])
    xyz = lin @ m.T / np.array([0.95047, 1.0, 1.08883])
    f = np.where(xyz > 0.008856, np.cbrt(xyz), 7.787 * xyz + 16 / 116)
    return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], -1)

def measures(path, layout):
    """Form: the spread (standard deviation) of luma in the window, on a grid of 96 cells along its longer side, after
    the smooth fade is taken off (a surface of the second order in x and y; the up-and-down trend and the fade toward
    the sun's side both go, cloud masses stay). Colour: the mean CIELAB chroma, and
    the rose share: of the chroma that lies in rose (hue -45 to 75 degrees) or blue (hue -135 to -45), the part in rose."""
    im = Image.open(path).convert('RGB')
    W, H = im.size
    out = {}
    for name, (x0, x1, y0, y1) in WINDOWS[layout].items():
        box = im.crop((round(x0 * W), round(y0 * H), round(x1 * W), round(y1 * H)))
        k = 96 / max(box.size)
        size = (max(4, round(box.size[0] * k)), max(4, round(box.size[1] * k)))
        # The type is left out: pixels brighter than 190 in luma, grown by 1 percent of the frame's height, and any
        # grid cell less than 0.7 clear of them. A window named without a mask holds no type; the mask does nothing there.
        grow = max(3, round(H * 0.01) | 1)
        clear = box.convert('L').point(lambda v: 0 if v > 190 else 255).filter(ImageFilter.MinFilter(grow))
        keep = np.asarray(clear.resize(size, Image.BOX)).astype(np.float64) / 255 >= 0.7
        rgb = np.asarray(box).astype(np.float64) * (np.asarray(clear)[..., None] / 255.0)
        share = np.maximum(np.asarray(clear.resize(size, Image.BOX)).astype(np.float64) / 255, 1e-6)
        small = np.stack([np.asarray(Image.fromarray(rgb[..., i]).resize(size, Image.BOX)) for i in range(3)], -1) / share[..., None]
        luma = small @ np.array([0.2126, 0.7152, 0.0722])
        # The smooth fade is taken off: a surface of the second order in x and y, fitted by least squares to the clear cells.
        yy, xx = np.mgrid[0:luma.shape[0], 0:luma.shape[1]]
        u, v = xx[keep] / luma.shape[1], yy[keep] / luma.shape[0]
        basis = np.stack([np.ones_like(u), u, v, u * u, u * v, v * v], 1)
        coef = np.linalg.lstsq(basis, luma[keep], rcond=None)[0]
        spread = float((luma[keep] - basis @ coef).std())
        lab = lab_of(np.clip(small, 0, 255))[keep]
        chroma = np.hypot(lab[..., 1], lab[..., 2])
        hue = np.degrees(np.arctan2(lab[..., 2], lab[..., 1]))
        rose = chroma[(hue >= -45) & (hue <= 75)].sum()
        blue = chroma[(hue >= -135) & (hue < -45)].sum()
        out[name] = {'spread': round(spread, 2), 'chroma': round(float(chroma.mean()), 2), 'roseShare': round(float(rose / max(rose + blue, 1e-9)), 3)}
    return out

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
    out['measures'] = {}
    print('form and colour by window: picture / still (ratio)')
    for layout, (path, horizon) in PICTURES.items():
        pic = measures(path, layout)
        still = f'out/work/stills/{name}-{layout}.png' if name else None
        mine = measures(still, layout) if still and os.path.exists(still) else None
        out['measures'][layout] = {'picture': pic, 'still': mine}
        for w, v in pic.items():
            if mine:
                u = mine[w]
                print(f"  {layout:8s}{w:20s} spread {v['spread']:5.1f} / {u['spread']:5.1f} ({u['spread'] / max(v['spread'], 1e-9):.2f}) | chroma {v['chroma']:5.1f} / {u['chroma']:5.1f} ({u['chroma'] / max(v['chroma'], 1e-9):.2f}) | rose share {v['roseShare']:.2f} / {u['roseShare']:.2f}")
            else:
                print(f"  {layout:8s}{w:20s} spread {v['spread']:5.1f} | chroma {v['chroma']:5.1f} | rose share {v['roseShare']:.2f}")
    json.dump(out, open('out/looks/sky/rows.json', 'w'), indent=1)

main()

#!/usr/bin/env python3
"""How far a still stands from the approved picture it is built from, by region.

  python3 tools/against.py --still <png> --approved <png> [--grid 16x9] [--name <name>] [--top 12]

Both pictures are laid on one grid. For every cell it takes the mean colour of each picture in CIELAB
and prints how far the two means stand apart (dE, the plain 1976 distance), and what the difference
is made of: dL (ours minus the picture: below zero is darker), da (above zero is redder), db (above
zero is yellower, below zero bluer). It also takes each cell's contrast (the spread of L inside it) and
prints ours over the picture's, so a flat slab where the picture has form shows as a low ratio.

It is a measure of colour and weight by place, not of likeness: two pictures can have every cell's
mean right and still read unlike. It is for seeing where the largest differences are and whether a
join moved them, never for passing a part.

Writes out/work/against/<name>.json and <name>.jpg (our still with the grid, each cell's dE written on
it and tinted by its size) and prints the whole frame's figures and the worst cells.
"""
import argparse, json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'


def lab_of(rgb8):
    """sRGB 8 bit to CIELAB, D65."""
    c = rgb8.astype(np.float64) / 255.0
    lin = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    m = np.array([[0.4124564, 0.3575761, 0.1804375], [0.2126729, 0.7151522, 0.0721750], [0.0193339, 0.1191920, 0.9503041]])
    xyz = lin @ m.T
    xyz /= np.array([0.95047, 1.0, 1.08883])
    f = np.where(xyz > 216 / 24389, np.cbrt(xyz), (24389 / 27 * xyz + 16) / 116)
    return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], axis=-1)


def load(path):
    im = Image.open(path)
    if im.mode != 'RGB':
        flat = Image.new('RGB', im.size, (0, 0, 0))
        im = im.convert('RGBA')
        flat.paste(im, mask=im.split()[-1])
        im = flat
    return im


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--still', required=True)
    ap.add_argument('--approved', required=True)
    ap.add_argument('--grid', default='16x9')
    ap.add_argument('--name', default=None)
    ap.add_argument('--top', type=int, default=12)
    a = ap.parse_args()
    cols, rows = (int(v) for v in a.grid.lower().split('x'))
    ours, theirs = load(a.still), load(a.approved)
    resized = ours.size != theirs.size
    if resized:
        if abs(ours.size[0] / ours.size[1] - theirs.size[0] / theirs.size[1]) > 0.01:
            sys.exit(f'The two pictures are not one shape: {ours.size} against {theirs.size}.')
        ours = ours.resize(theirs.size, Image.LANCZOS)
    w, h = theirs.size
    lo, lt = lab_of(np.asarray(ours)), lab_of(np.asarray(theirs))
    cells = []
    for r in range(rows):
        for c in range(cols):
            x0, x1, y0, y1 = w * c // cols, w * (c + 1) // cols, h * r // rows, h * (r + 1) // rows
            mo, mt = lo[y0:y1, x0:x1].reshape(-1, 3).mean(0), lt[y0:y1, x0:x1].reshape(-1, 3).mean(0)
            so, st = float(lo[y0:y1, x0:x1, 0].std()), float(lt[y0:y1, x0:x1, 0].std())
            d = mo - mt
            cells.append({
                'col': c, 'row': r, 'box': [x0, y0, x1, y1], 'dE': float(np.sqrt((d ** 2).sum())),
                'dL': float(d[0]), 'da': float(d[1]), 'db': float(d[2]),
                'spreadOurs': so, 'spreadPicture': st, 'spreadRatio': so / st if st > 0.05 else None,
            })
    de = np.array([cell['dE'] for cell in cells])
    whole = lo.reshape(-1, 3).mean(0) - lt.reshape(-1, 3).mean(0)
    ratios = [cell['spreadRatio'] for cell in cells if cell['spreadRatio'] is not None]
    record = {
        'still': os.path.relpath(os.path.abspath(a.still), ROOT), 'approved': os.path.relpath(os.path.abspath(a.approved), ROOT),
        'size': [w, h], 'stillResized': resized, 'grid': [cols, rows],
        'meanCellDE': float(de.mean()), 'medianCellDE': float(np.median(de)), 'worstCellDE': float(de.max()),
        'cellsOver10': int((de > 10).sum()), 'cellsOver20': int((de > 20).sum()), 'cells': len(cells),
        'wholeFrame': {'dL': float(whole[0]), 'da': float(whole[1]), 'db': float(whole[2])},
        'medianSpreadRatio': float(np.median(ratios)) if ratios else None,
        'cellList': cells,
    }
    name = a.name or os.path.splitext(os.path.basename(a.still))[0]
    out = os.path.join(ROOT, 'out', 'work', 'against')
    os.makedirs(out, exist_ok=True)
    with open(os.path.join(out, f'{name}.json'), 'w', encoding='utf-8') as f:
        json.dump(record, f, indent=2)
        f.write('\n')

    # The sheet: our still, 1600 px wide, each cell tinted by its dE (clear at 0, full at 30) with the figure on it.
    sw = 1600
    sh = round(h * sw / w)
    sheet = ours.resize((sw, sh), Image.LANCZOS).convert('RGBA')
    over = Image.new('RGBA', sheet.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(over)
    try:
        font = ImageFont.truetype(FONT, max(11, sw // cols // 5))
    except OSError:
        font = ImageFont.load_default()
    for cell in cells:
        x0, y0, x1, y1 = (round(v * sw / w) for v in cell['box'])
        t = min(cell['dE'] / 30.0, 1.0)
        draw.rectangle([x0, y0, x1 - 1, y1 - 1], fill=(255, 40, 40, round(150 * t)), outline=(255, 255, 255, 60))
        draw.text((x0 + 4, y0 + 3), f"{cell['dE']:.0f}", font=font, fill=(255, 255, 255, 235), stroke_width=2, stroke_fill=(0, 0, 0, 220))
    Image.alpha_composite(sheet, over).convert('RGB').save(os.path.join(out, f'{name}.jpg'), quality=88)

    print(f"{name}: {cols}x{rows} cells of {w}x{h}{' (still resized)' if resized else ''}")
    print(f"  cell dE mean {record['meanCellDE']:.1f}, median {record['medianCellDE']:.1f}, worst {record['worstCellDE']:.1f}; over 10: {record['cellsOver10']} of {len(cells)}, over 20: {record['cellsOver20']}")
    print(f"  whole frame, ours minus the picture: dL {whole[0]:+.1f}, da {whole[1]:+.1f}, db {whole[2]:+.1f}; contrast inside cells, ours over the picture's, median {record['medianSpreadRatio']:.2f}")
    for cell in sorted(cells, key=lambda cell: -cell['dE'])[:a.top]:
        ratio = f"{cell['spreadRatio']:.2f}" if cell['spreadRatio'] is not None else 'n/a'
        print(f"  col {cell['col']:2d} row {cell['row']:2d} box {cell['box']}: dE {cell['dE']:5.1f} (dL {cell['dL']:+6.1f}, da {cell['da']:+6.1f}, db {cell['db']:+6.1f}), contrast {ratio}")
    print(os.path.join(out, f'{name}.jpg'))


if __name__ == '__main__':
    main()

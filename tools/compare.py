#!/usr/bin/env python3
"""npm run compare: a frame beside its approved picture at the same scale, with the difference measured on a grid.

  npm run compare -- --unit <unit> [--still <id>] [--grid 16x9]
  npm run compare -- --still <png> --approved <png> --name <name> [--grid 16x9]

The measure is that of tools/against.py (its own `lab_of` is used): both pictures on one grid, each
cell's mean colour in CIELAB, the distance between the two means (dE, 1976) and what it is made of
(dL, da, db: ours minus the picture), and the spread of L inside the cell, ours over the picture's.
It is a measure of colour and weight by place, never of likeness, and it passes nothing.

Writes out/work/compare/<name>.jpg (ours and the approved picture side by side at one scale, and
under them ours with each cell's dE written on it) and <name>.json (every cell, and the record).
"""
import argparse, os, sys
sys.dont_write_bytecode = True  # these scripts import one another; no __pycache__ is left in tools/
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'lib'))
import numpy as np
from PIL import Image, ImageDraw
from against import lab_of
from pictures import drawable, BG, INK, READ_EDGE, WORK, font, load, rel, save_jpg, source, unit_pair, unit_record, write_record

GAP = 8
CAP = 20


def measure(ours, theirs, cols, rows):
    """The cells and the whole frame's figures, as tools/against.py takes them. `ours` is already at `theirs`' size."""
    w, h = theirs.size
    lo, lt = lab_of(np.asarray(ours)), lab_of(np.asarray(theirs))
    cells = []
    for r in range(rows):
        for c in range(cols):
            x0, x1, y0, y1 = w * c // cols, w * (c + 1) // cols, h * r // rows, h * (r + 1) // rows
            mo, mt = lo[y0:y1, x0:x1].reshape(-1, 3).mean(0), lt[y0:y1, x0:x1].reshape(-1, 3).mean(0)
            so, st = float(lo[y0:y1, x0:x1, 0].std()), float(lt[y0:y1, x0:x1, 0].std())
            d = mo - mt
            cells.append({'col': c, 'row': r, 'box': [x0, y0, x1, y1], 'dE': round(float(np.sqrt((d ** 2).sum())), 3), 'dL': round(float(d[0]), 3), 'da': round(float(d[1]), 3),
                          'db': round(float(d[2]), 3), 'spreadOurs': round(so, 3), 'spreadPicture': round(st, 3), 'spreadRatio': round(so / st, 3) if st > 0.05 else None})
    de = np.array([cell['dE'] for cell in cells])
    whole = lo.reshape(-1, 3).mean(0) - lt.reshape(-1, 3).mean(0)
    ratios = [cell['spreadRatio'] for cell in cells if cell['spreadRatio'] is not None]
    return {
        'grid': [cols, rows], 'cells': len(cells), 'meanCellDE': round(float(de.mean()), 3), 'medianCellDE': round(float(np.median(de)), 3), 'worstCellDE': round(float(de.max()), 3),
        'cellsOver10': int((de > 10).sum()), 'cellsOver20': int((de > 20).sum()),
        'wholeFrame': {'dL': round(float(whole[0]), 3), 'da': round(float(whole[1]), 3), 'db': round(float(whole[2]), 3)},
        'medianSpreadRatio': round(float(np.median(ratios)), 3) if ratios else None, 'cellList': cells,
    }


def compare(ours_path, approved_path, name, grid='16x9', says=''):
    cols, rows = (int(v) for v in grid.lower().split('x'))
    ours, theirs = load(ours_path), load(approved_path)
    resized = ours.size != theirs.size
    if resized:
        if abs(ours.size[0] / ours.size[1] - theirs.size[0] / theirs.size[1]) > 0.01:
            raise SystemExit(f'The two pictures are not one shape: {ours.size} against {theirs.size}.')
        ours = ours.resize(theirs.size, Image.LANCZOS)
    found = measure(ours, theirs, cols, rows)
    w, h = theirs.size
    # Side by side at one scale; tall frames three across, wide ones two over one.
    tall = h > w
    pw = (READ_EDGE - GAP * (2 if tall else 1)) // (3 if tall else 2)
    ph = round(h * pw / w)
    a, b = ours.resize((pw, ph), Image.LANCZOS), theirs.resize((pw, ph), Image.LANCZOS)
    gw = pw if tall else READ_EDGE
    gh = round(h * gw / w)
    heat = ours.resize((gw, gh), Image.LANCZOS).convert('RGBA')
    over = Image.new('RGBA', heat.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(over)
    f = font(max(10, gw // cols // 4), True)
    for cell in found['cellList']:
        x0, y0, x1, y1 = (round(v * gw / w) for v in cell['box'])
        t = min(cell['dE'] / 30.0, 1.0)
        draw.rectangle([x0, y0, x1 - 1, y1 - 1], fill=(255, 40, 40, round(150 * t)), outline=(255, 255, 255, 60))
        draw.text((x0 + 3, y0 + 2), f"{cell['dE']:.0f}", font=f, fill=(255, 255, 255, 235), stroke_width=2, stroke_fill=(0, 0, 0, 220))
    heat = Image.alpha_composite(heat, over).convert('RGB')
    if tall:
        sheet = Image.new('RGB', (READ_EDGE, ph + CAP * 2), BG)
        places = [(0, a, 'ours'), (pw + GAP, b, 'approved'), (2 * (pw + GAP), heat, f'ours, dE of each cell ({cols}x{rows})')]
        for x, im, word in places:
            sheet.paste(im, (x, CAP))
            ImageDraw.Draw(sheet).text((x + 4, 3), word, font=font(12, True), fill=INK)
        foot_y = CAP + ph + 3
    else:
        sheet = Image.new('RGB', (READ_EDGE, CAP + ph + CAP + gh + CAP), BG)
        d = ImageDraw.Draw(sheet)
        sheet.paste(a, (0, CAP))
        sheet.paste(b, (pw + GAP, CAP))
        d.text((4, 3), 'ours', font=font(12, True), fill=INK)
        d.text((pw + GAP + 4, 3), 'approved', font=font(12, True), fill=INK)
        d.text((4, CAP + ph + 3), f'ours, dE of each cell ({cols}x{rows}; red is far)', font=font(12, True), fill=INK)
        sheet.paste(heat, (0, CAP + ph + CAP))
        foot_y = CAP + ph + CAP + gh + 3
    wf = found['wholeFrame']
    ImageDraw.Draw(sheet).text((4, foot_y), f"{says}  cell dE mean {found['meanCellDE']:.1f}, median {found['medianCellDE']:.1f}, worst {found['worstCellDE']:.1f}; whole frame dL {wf['dL']:+.1f}, da {wf['da']:+.1f}, db {wf['db']:+.1f}"[:200], font=font(12), fill=INK)
    out = os.path.join(WORK, 'compare')
    path = os.path.join(out, f'{name}.jpg')
    save_jpg(sheet, path)
    write_record(os.path.join(out, f'{name}.json'), 'compare.py', {'file': rel(path), 'ours': source(ours_path), 'approved': source(approved_path), 'size': [w, h], 'oursResized': resized, 'says': says, **found})
    print(f"{rel(path)}: {cols}x{rows} cells of {w}x{h}{' (ours resized)' if resized else ''}; cell dE mean {found['meanCellDE']:.1f}, median {found['medianCellDE']:.1f}, worst {found['worstCellDE']:.1f}; over 10: {found['cellsOver10']} of {found['cells']}, over 20: {found['cellsOver20']}; whole frame dL {wf['dL']:+.1f}, da {wf['da']:+.1f}, db {wf['db']:+.1f}")
    return found


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--unit')
    ap.add_argument('--still')
    ap.add_argument('--approved')
    ap.add_argument('--grid', default='16x9')
    ap.add_argument('--name')
    a = ap.parse_args()
    if a.unit:
        for row in drawable(unit_record(a.unit)['stills']):
            if (a.still and row['id'] != a.still) or not row.get('key'):
                continue
            ours, approved, _ = unit_pair(a.unit, row['id'])
            how = 'camera match.' if row['compare'] == 'camera' else 'look comparison, not a camera match.'
            compare(ours, approved, f'{a.name or a.unit}-{row["id"]}', a.grid, how)
    else:
        if not a.still or not a.approved or not a.name:
            raise SystemExit('Give --unit <unit>, or --still <png> --approved <png> --name <name>.')
        compare(a.still, a.approved, a.name, a.grid)


if __name__ == '__main__':
    main()

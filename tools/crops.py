#!/usr/bin/env python3
"""npm run crops: full-size crops of named regions of a frame, the same regions cut from the approved picture.

  npm run crops -- --unit <unit> [--still <id>] [--region name=x0,y0,x1,y1 ...] [--grid]
  npm run crops -- --still <png> [--approved <png>] --region name=x0,y0,x1,y1 [...] --name <name>

A region is a box in shares of the frame, 0 to 1 from the top left (so the same region is the same
place in two pictures of unlike pixel sizes). Each crop is cut at the picture's own pixels and never
scaled. With `--unit` the regions are those the unit's judged rows name for each still, with any
given here; `--grid` adds the fixed grid of tiles, none over 1568 px on an edge, that covers the
whole frame (kit/07-QUALITY-BAR.md, Judged stills and frames, Size).

Writes out/work/crops/<name>/<region>-ours.png and <region>-approved.png, with <name>/crops.json.
"""
import argparse, os, sys
sys.dont_write_bytecode = True  # these scripts import one another; no __pycache__ is left in tools/
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'lib'))
from pictures import drawable, READ_EDGE, ROOT, WORK, load, rel, save_png, source, unit_pair, unit_record, write_record


def grid_regions(size, edge=READ_EDGE):
    """The fixed grid: the fewest equal tiles with no edge over `edge` px."""
    w, h = size
    cols, rows = -(-w // edge), -(-h // edge)
    return [{'name': f'tile-r{r + 1}c{c + 1}', 'box': [c / cols, r / rows, (c + 1) / cols, (r + 1) / rows]} for r in range(rows) for c in range(cols)]


def box_px(box, size):
    w, h = size
    return (round(box[0] * w), round(box[1] * h), round(box[2] * w), round(box[3] * h))


def cut(path, regions):
    """[(region, box in px, the crop)] of one picture."""
    im = load(path)
    return [(region, box_px(region['box'], im.size), im.crop(box_px(region['box'], im.size))) for region in regions]


def parse_region(word):
    name, _, numbers = word.partition('=')
    box = [float(v) for v in numbers.split(',')]
    if not name or len(box) != 4 or any(v < 0 or v > 1 for v in box) or box[2] <= box[0] or box[3] <= box[1]:
        raise SystemExit(f'Not a region: {word}. Write name=x0,y0,x1,y1 in shares of the frame, 0 to 1.')
    return {'name': name, 'box': box}


def crops_of(ours, approved, regions, name):
    out = os.path.join(WORK, 'crops', name)
    done = []
    for who, path in (('ours', ours), ('approved', approved)):
        if not path:
            continue
        for region, box, crop in cut(path, regions):
            file = os.path.join(out, f'{region["name"]}-{who}.png')
            save_png(crop, file)
            done.append({'region': region['name'], 'of': who, 'share': region['box'], 'boxPx': list(box), 'size': list(crop.size), 'file': rel(file)})
            print(f'{rel(file)}  {crop.size[0]}x{crop.size[1]}  box {list(box)}')
    write_record(os.path.join(out, 'crops.json'), 'crops.py', {'ours': source(ours), 'approved': source(approved) if approved else None, 'crops': done})
    return done


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--unit')
    ap.add_argument('--still')
    ap.add_argument('--approved')
    ap.add_argument('--region', action='append', default=[])
    ap.add_argument('--grid', action='store_true')
    ap.add_argument('--name')
    a = ap.parse_args()
    given = [parse_region(word) for word in a.region]
    if a.unit:
        for row in drawable(unit_record(a.unit)['stills']):
            if a.still and row['id'] != a.still:
                continue
            ours, approved, _ = unit_pair(a.unit, row['id'])
            regions = list(row.get('regions', [])) + given
            if a.grid:
                from PIL import Image
                regions += grid_regions(Image.open(ours).size)
            if regions:
                crops_of(ours, approved, regions, f'{a.name or a.unit}-{row["id"]}')
            else:
                print(f'{a.unit}, {row["id"]}: no region named in the rows and none given (add --region or --grid).')
    else:
        if not a.still or not a.name or not (given or a.grid):
            raise SystemExit('Give --unit <unit>, or --still <png> --name <name> with --region or --grid.')
        regions = given
        if a.grid:
            from PIL import Image
            regions = regions + grid_regions(Image.open(a.still).size)
        crops_of(a.still, a.approved, regions, a.name)


if __name__ == '__main__':
    main()

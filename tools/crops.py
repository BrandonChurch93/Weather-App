#!/usr/bin/env python3
"""npm run crops: full-size crops of named regions of a frame, the same regions cut from the approved picture.

  npm run crops -- --unit <unit> [--still <id>] [--region name=x0,y0,x1,y1[,whole] ...] [--grid]
  npm run crops -- --still <png> [--approved <png>] --region name=x0,y0,x1,y1[,whole] [...] --name <name>

A region is a box in shares of the frame, 0 to 1 from the top left (so the same region is the same
place in two pictures of unlike pixel sizes). Each crop is cut at the picture's own pixels and never
scaled. With `--unit` the regions are those the unit's judged rows name for each still, with any
given here; `--grid` adds the fixed grid of tiles, none over 1568 px on an edge, that covers the
whole frame (kit/07-QUALITY-BAR.md, Judged stills and frames, Size).

A REGION AGAINST THE WHOLE (a row's region that says `"against": "whole"`; here `,whole` after the
box): the approved picture is of that region's thing alone (a free icon), so the same box of it is
nothing. Then our crop is magnified by the largest whole number that keeps it no larger than the
approved picture, its pixels kept and never smoothed, and the approved picture is given whole at its
own pixels. The number is printed and recorded (`magnified`). With no approved picture the region is
cut as any other.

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


AGAINST_WHOLE = 'whole'


def magnified(crop, within):
    """(the crop magnified by the largest whole number that keeps it no larger than `within`, pixels kept; the number, 1 at the least)."""
    from PIL import Image
    times = max(1, min(within[0] // crop.size[0], within[1] // crop.size[1]))
    return (crop.resize((crop.size[0] * times, crop.size[1] * times), Image.NEAREST) if times > 1 else crop), times


def region_pair(region, ours, approved):
    """A region of two loaded pictures: {'ours': (box in px, picture, times), 'approved': ...}; `approved` may be None.
    Each is cut at its own pixels (times 1), but a region against the whole: ours magnified, the approved picture whole."""
    pair = {}
    whole = region.get('against') == AGAINST_WHOLE and approved is not None
    if ours is not None:
        box = box_px(region['box'], ours.size)
        pair['ours'] = (box, *(magnified(ours.crop(box), approved.size) if whole else (ours.crop(box), 1)))
    if approved is not None:
        box = (0, 0, *approved.size) if whole else box_px(region['box'], approved.size)
        pair['approved'] = (box, approved if whole else approved.crop(box), 1)
    return pair


def parse_region(word):
    name, _, numbers = word.partition('=')
    against = numbers.endswith(',' + AGAINST_WHOLE)
    try:
        box = [float(v) for v in (numbers[:-len(AGAINST_WHOLE) - 1] if against else numbers).split(',')]
    except ValueError:
        box = []
    if not name or len(box) != 4 or any(v < 0 or v > 1 for v in box) or box[2] <= box[0] or box[3] <= box[1]:
        raise SystemExit(f'Not a region: {word}. Write name=x0,y0,x1,y1 in shares of the frame, 0 to 1, and ,whole after it for a region against the whole approved picture.')
    return {'name': name, 'box': box, 'against': AGAINST_WHOLE} if against else {'name': name, 'box': box}


def crops_of(ours, approved, regions, name):
    out = os.path.join(WORK, 'crops', name)
    done = []
    held = {who: load(path) if path else None for who, path in (('ours', ours), ('approved', approved))}
    pairs = [(region, region_pair(region, held['ours'], held['approved'])) for region in regions]
    for who in ('ours', 'approved'):
        for region, pair in pairs:
            if who not in pair:
                continue
            box, crop, times = pair[who]
            file = os.path.join(out, f'{region["name"]}-{who}.png')
            save_png(crop, file)
            entry = {'region': region['name'], 'of': who, 'share': region['box'], 'boxPx': list(box), 'size': list(crop.size), 'file': rel(file)}
            # A region against the whole says so in its two records, and in no other region's (those are as they were, to the byte).
            if region.get('against') == AGAINST_WHOLE and held['approved'] is not None:
                entry.update({'against': AGAINST_WHOLE, **({'magnified': times} if who == 'ours' else {'whole': True})})
            done.append(entry)
            said = f'  magnified {times} times, pixels kept' if 'magnified' in entry else '  the picture whole' if 'whole' in entry else ''
            print(f'{rel(file)}  {crop.size[0]}x{crop.size[1]}  box {list(box)}{said}')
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

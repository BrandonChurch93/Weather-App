#!/usr/bin/env python3
"""npm run sheet: contact sheets (kit/05-ARCHITECTURE.md, The helper commands; AGENTS.md, Showing the work).

  npm run sheet -- pairs --unit <unit> [--name <name>] [--per 8] [--order ours-first|approved-first|by-key --key <file>] [--captions on|off]
  npm run sheet -- pairs --pair <ours> <approved> [--pair ...] --name <name>
      Our frame beside the approved picture it is built from, the two at one size, at most 8 pairs to a
      sheet and as many sheets as it takes. `--unit` takes the unit's judged stills and their keys from
      out/work/unit/<unit>/unit.json. With `--captions off` nothing on the sheet says which is which,
      and `--order by-key` puts each pair left and right as a pack's key file says.
  npm run sheet -- motion --unit <unit> [--name <name>] [--across 4]
  npm run sheet -- motion --frames <folder> --fps <n> [--count 16] --name <name>
      Frames of a clip in a row for judging motion: evenly spaced, each with its frame number and its
      time in the clip. `--unit` takes the frames `npm run unit` drew for the sheet, a sheet a part.

Writes out/work/sheets/<name>-NN.jpg, each with a record <name>-NN.json beside it, and prints the paths.
No sheet is wider or taller than 1568 px, the largest a reviewer reads unscaled. The same inputs give
the same bytes: no date is written anywhere.
"""
import argparse, json, os, sys
sys.dont_write_bytecode = True  # these scripts import one another; no __pycache__ is left in tools/
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'lib'))
from PIL import Image, ImageDraw
from pictures import drawable, BG, INK, READ_EDGE, ROOT, WORK, config, fit, font, load, rel, save_jpg, source, unit_pair, unit_record, write_record

PAIRS_A_SHEET = 8   # AGENTS.md, Showing the work: at most 8 pairs to a sheet
GAP = 6
PAD = 10
CAP = 20


def pair_sheets(pairs, name, out, captions=True, edge=READ_EDGE, title=None, per=PAIRS_A_SHEET, records=None):
    """pairs: [(left path, right path, left caption, right caption, line under the pair)]. Returns the files written."""
    files = []
    per = max(1, min(per, PAIRS_A_SHEET))
    count = (len(pairs) + per - 1) // per
    for n in range(count):
        part = pairs[n * per:(n + 1) * per]
        across = 1 if len(part) <= 4 else 2          # pairs across
        down = (len(part) + across - 1) // across
        cell_w = (edge - PAD * (across + 1)) // across  # one pair
        pic_w = (cell_w - GAP) // 2
        head = CAP + 6 if title else 0
        pic_h = (edge - head - PAD * (down + 1)) // down - CAP
        tiles = []
        for left, right, cl, cr, under in part:
            a, b = load(left), load(right)
            # The two at one size: both are fitted into the same box, so the same scale where they are one shape.
            a, b = fit(a, pic_w, pic_h), fit(b, pic_w, pic_h)
            tiles.append((a, b, cl, cr, under))
        row_h = [max(max(t[0].size[1], t[1].size[1]) for t in tiles[r * across:(r + 1) * across]) + CAP for r in range(down)]
        sheet = Image.new('RGB', (edge, head + PAD + sum(row_h) + PAD * down), BG)
        draw = ImageDraw.Draw(sheet)
        if title:
            draw.text((PAD, 6), f'{title}  ·  sheet {n + 1} of {count}', font=font(13, True), fill=INK)
        y = head + PAD
        for i, (a, b, cl, cr, under) in enumerate(tiles):
            r, c = divmod(i, across)
            if c == 0 and r > 0:
                y += row_h[r - 1] + PAD
            x = PAD + c * (cell_w + PAD)
            sheet.paste(a, (x + (pic_w - a.size[0]) // 2, y))
            sheet.paste(b, (x + pic_w + GAP + (pic_w - b.size[0]) // 2, y))
            base = y + max(a.size[1], b.size[1]) + 3
            if captions:
                draw.text((x, base), cl, font=font(12), fill=INK)
                draw.text((x + pic_w + GAP, base), cr, font=font(12), fill=INK)
            elif under:
                draw.text((x, base), under, font=font(12), fill=INK)
        path = os.path.join(out, f'{name}-{n + 1:02d}.jpg')
        save_jpg(sheet, path)
        write_record(os.path.join(records or out, f'{name}-{n + 1:02d}.json'), 'sheet.py', {
            'form': 'pairs', 'file': rel(path), 'size': list(sheet.size), 'sheet': n + 1, 'sheets': count, 'captions': captions,
            'pairs': [{'left': source(l), 'right': source(r), 'leftSays': cl, 'rightSays': cr, 'under': under} for l, r, cl, cr, under in part],
        })
        files.append(path)
    return files


def motion_sheet(frames, fps, first, name, out, across=4, title=None, edge=READ_EDGE, labels=True, records=None):
    """frames: [(frame number, path)] in order. One sheet; each frame with its number and its time in the clip."""
    across = min(across, len(frames))
    down = (len(frames) + across - 1) // across
    pic_w = (edge - PAD * (across + 1)) // across
    head = CAP + 6 if title else 0
    pic_h = (edge - head - PAD * (down + 1)) // down - CAP
    tiles = [(n, fit(load(path), pic_w, pic_h)) for n, path in frames]
    tile_h = max(t.size[1] for _, t in tiles)
    sheet = Image.new('RGB', (edge, head + PAD + down * (tile_h + CAP + PAD)), BG)
    draw = ImageDraw.Draw(sheet)
    if title:
        draw.text((PAD, 6), title, font=font(13, True), fill=INK)
    for i, (n, tile) in enumerate(tiles):
        r, c = divmod(i, across)
        x, y = PAD + c * (pic_w + PAD), head + PAD + r * (tile_h + CAP + PAD)
        sheet.paste(tile, (x + (pic_w - tile.size[0]) // 2, y))
        if labels:
            draw.text((x, y + tile.size[1] + 3), f'frame {n}  ·  {(n - first) / fps:.2f} s', font=font(12), fill=INK)
    path = os.path.join(out, f'{name}.jpg')
    save_jpg(sheet, path)
    write_record(os.path.join(records or out, f'{name}.json'), 'sheet.py', {
        'form': 'motion', 'file': rel(path), 'size': list(sheet.size), 'fps': fps, 'firstFrameOfClip': first,
        'frames': [{'frame': n, 'seconds': round((n - first) / fps, 4), **source(p)} for n, p in frames],
    })
    return path


def unit_motion(unit, name, out, across=4, records=None):
    """A unit's motion sheets: one a part of its clip, from the frames `npm run unit` drew for the sheet."""
    held = unit_record(unit)
    clip = held['clip']
    if not clip:
        raise SystemExit(f'The rows of {unit} give no clip.')
    files = []
    for at, part in enumerate(clip['parts']):
        # A part the page cannot draw (its own words, or the clip's) has no sheet; the pack says so.
        if part.get('notDrawable') or clip.get('notDrawable'):
            print(f'  clip part {part["name"]}: NOT DRAWABLE, no sheet: {part.get("notDrawable") or clip.get("notDrawable")}')
            continue
        wanted = [n for n in clip['sheetFrameList'] if part['firstFrame'] <= n < part['firstFrame'] + part['frames']]
        frames = [(n, os.path.join(ROOT, clip['folder'], f'f{n:05d}.png')) for n in wanted]
        missing = [n for n, p in frames if not os.path.exists(p)]
        if missing:
            raise SystemExit(f'Frames {missing} of the clip are not drawn. Run `npm run unit -- {unit}` first.')
        seconds = part['frames'] / held['fps']
        title = f'Clip part {at + 1} of {len(clip["parts"])}: {part["name"]}, {part["frames"]} frames, {seconds:.2f} s at {held["fps"]} frames a second; {len(frames)} frames evenly spaced'
        files.append(motion_sheet(frames, held['fps'], clip['firstFrame'], f'{name}-{at + 1:02d}', out, across, title, records=records))
    return files


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('form', choices=['pairs', 'motion'])
    ap.add_argument('--unit')
    ap.add_argument('--pair', nargs=2, action='append', default=[])
    ap.add_argument('--frames')
    ap.add_argument('--fps', type=float)
    ap.add_argument('--count', type=int, default=16)
    ap.add_argument('--across', type=int, default=4)
    ap.add_argument('--name')
    ap.add_argument('--captions', choices=['on', 'off'], default='on')
    ap.add_argument('--order', choices=['ours-first', 'approved-first', 'by-key'], default='ours-first')
    ap.add_argument('--key')
    ap.add_argument('--per', type=int, default=PAIRS_A_SHEET, help='pairs to a sheet, at most 8')
    a = ap.parse_args()
    out = os.path.join(WORK, 'sheets')
    if a.form == 'pairs':
        found = []
        if a.unit:
            for row in drawable(unit_record(a.unit)['stills']):
                if row.get('key'):
                    ours, approved, _ = unit_pair(a.unit, row['id'])
                    how = 'camera match' if row['compare'] == 'camera' else 'look comparison, not a camera match'
                    found.append((row['id'], ours, approved, f'{row["shows"]} ({how})'))
        for at, (ours, approved) in enumerate(a.pair):
            found.append((f'pair-{at + 1}', ours, approved, ''))
        if not found:
            raise SystemExit('No pair: give --unit <unit> or --pair <ours> <approved>.')
        key = json.load(open(a.key, encoding='utf-8')) if a.order == 'by-key' else None
        pairs = []
        for ident, ours, approved, says in found:
            first = 'ours' if a.order == 'ours-first' else 'approved' if a.order == 'approved-first' else key['stills'][ident]['A']
            left, right = (ours, approved) if first == 'ours' else (approved, ours)
            cl, cr = ('ours', 'approved') if first == 'ours' else ('approved', 'ours')
            pairs.append((left, right, f'{cl}: {says}'[:90], cr, f'A left, B right: {says}'))
        name = a.name or (f'{a.unit}-pairs' if a.unit else 'pairs')
        files = pair_sheets(pairs, name, out, a.captions == 'on', title=None if a.captions == 'off' else f'{a.unit or name}: ours beside the approved picture', per=a.per)
    else:
        if a.unit:
            files = unit_motion(a.unit, a.name or f'{a.unit}-motion', out, a.across)
        else:
            if not a.frames or not a.fps or not a.name:
                raise SystemExit('motion: give --unit <unit>, or --frames <folder> --fps <n> --name <name>.')
            names = sorted(f for f in os.listdir(a.frames) if f.startswith('f') and f.endswith('.png'))
            numbered = [(int(f[1:-4]), os.path.join(a.frames, f)) for f in names]
            count = min(a.count, len(numbered))
            picked = [numbered[round(i * (len(numbered) - 1) / max(1, count - 1))] for i in range(count)]
            files = [motion_sheet(picked, a.fps, numbered[0][0], a.name, out, a.across, f'{len(picked)} frames evenly spaced of {len(numbered)}, at {a.fps:g} frames a second')]
    for path in files:
        im = Image.open(path)
        print(f'{rel(path)}  {im.size[0]}x{im.size[1]}  {os.path.getsize(path)} bytes')


if __name__ == '__main__':
    main()

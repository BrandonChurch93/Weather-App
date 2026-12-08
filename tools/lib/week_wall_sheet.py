#!/usr/bin/env python3
"""The sheets of `npm run week-wall` (tools/week-wall.mjs): for each day the approved picture's cell over ours, at 1 to 1.

  python3 tools/lib/week_wall_sheet.py out/work/week-wall-<layout>.json

Each cell is cut at the picture's own pixels and never scaled. Over each cut a strip of ticks: white at the body's two ends,
yellow at each wall's inner end (no yellow tick: no wall). Beside it, in the gap, a white tick at the first and last row
read. Under the pair the three numbers of each, with a patch of the wall's colours and of the middle colour. A side or a cell under
the guard says NOT READ and carries no tick on that side (a cell not read, no tick at all). At most
SHEET_PX wide, so a layout is cut into sheets a, b. Prints each sheet's path. Ours is drawn from the ACROSS still (the
walls are read on it); the label is the stills' mark and both frames (across, height), and under each cell of ours a line
says both frames again (the camera breathes aside and in height, and the drops under a cloud are a loop).
"""
import json, os, sys
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import Image, ImageDraw
from pictures import BG, INK, ROOT, font, load, rel, save_png

SHEET_PX = 1200
GAP = 8
STRIP = 12
YELLOW = (255, 220, 0)
DIM = (150, 154, 166)


def main():
    path = sys.argv[1]
    with open(path, encoding='utf-8') as f:
        record = json.load(f)
    layout = record['layout']
    word = lambda n: 'UNKNOWN' if n is None else str(n)
    frames = record['frames']
    pictures = {'PICTURE': load(os.path.join(ROOT, record['approved'])), 'OURS': load(os.path.join(ROOT, record['still']))}
    cells = record['cells']
    wide = max(c['cell']['x1'] - c['cell']['x0'] for c in cells)
    # A cut narrower than the cell where four would not fit a sheet: the icon stands in the cell's middle.
    cut = min(wide, (SHEET_PX - 3 * GAP) // 4) if 7 * wide + 6 * GAP > SHEET_PX else wide
    across = 7 if 7 * cut + 6 * GAP <= SHEET_PX else 4
    high = cells[0]['cell']['y1'] - cells[0]['cell']['y0']
    small, bold = font(11), font(12, True)
    narrow = cut < 220
    text_h = 76 if narrow else 62
    frame_line = f"across {word(frames['across'])}, height {word(frames['height'])}" if narrow else f"drawn at frame {word(frames['across'])} (across); rows of frame {word(frames['height'])}"
    head = 40
    groups = [cells[i:i + across] for i in range(0, 7, across)]
    out = []
    for g, group in enumerate(groups):
        w = len(group) * cut + (len(group) - 1) * GAP
        w = max(w, 560)
        sheet = Image.new('RGB', (w, head + 2 * (STRIP + high + text_h) + 6), BG)
        d = ImageDraw.Draw(sheet)
        d.text((4, 3), f"week row, Now, {layout}: the approved picture's cell over ours, 1 to 1; wall left | right px, middle colour", font=bold, fill=INK)
        d.text((4, 20), f"ours: {record['mark']}, across frame {word(frames['across'])} (drawn), height frame {word(frames['height'])}; ticks: white the body's ends, yellow the walls' inner ends", font=small, fill=DIM)
        for i, c in enumerate(group):
            x = i * (cut + GAP)
            box = c['cell']
            middle = (box['x0'] + box['x1']) // 2
            cx0 = max(box['x0'], middle - cut // 2)
            for k, who in enumerate(('PICTURE', 'OURS')):
                y = head + k * (STRIP + high + text_h)
                sheet.paste(pictures[who].crop((cx0, box['y0'], cx0 + cut, box['y1'])), (x, y + STRIP))
                read = c['picture' if who == 'PICTURE' else 'ours']
                label = f"{c['day']} {who}"
                # Both frames of ours in each cell's label, on its last line (the picture has none).
                if who == 'OURS':
                    d.text((x + 2, y + STRIP + high + 3 + text_h - 14), frame_line, font=small, fill=DIM)
                if not read['found']:
                    d.text((x + 2, y + STRIP + high + 3), f"{label}: NOT READ", font=small, fill=INK)
                    continue
                ends = (read['body']['x0'], None if read['body']['x1'] is None else read['body']['x1'] - 1)
                for px in ends:
                    if px is not None:
                        d.line((x + px - cx0, y + 1, x + px - cx0, y + STRIP - 2), fill=INK)
                for px, way, n in ((ends[0], 1, read['left']), (ends[1], -1, read['right'])):
                    if n and px is not None:
                        d.line((x + px + way * n - cx0, y + 1, x + px + way * n - cx0, y + STRIP - 2), fill=YELLOW)
                # The rows ticked are those the walls were read on, on the still drawn here.
                for row in read.get('rowsAcross') or read['rows'] or ():
                    d.line((x + cut, y + STRIP + row - box['y0'], x + cut + GAP - 3, y + STRIP + row - box['y0']), fill=INK)
                ty = y + STRIP + high + 3
                said = ['NOT READ' if read[side] is None else str(read[side]) for side in ('left', 'right')]
                # A narrow cell (iPhone's) with a side not read: the small letters, so the line stays in its cell.
                d.text((x + 2, ty), f"{label}: {said[0]} | {said[1]}{'' if read['right'] is None else ' px'}", font=small if narrow and 'NOT READ' in said else bold, fill=INK)
                sx = x + 2
                for colour in (read['walls']['left']['colour'], read['middle'], read['walls']['right']['colour']):
                    if colour:
                        d.rectangle((sx, ty + 17, sx + 22, ty + 31), fill=tuple(colour), outline=DIM)
                    else:
                        d.rectangle((sx, ty + 17, sx + 22, ty + 31), outline=DIM)
                    sx += 26
                words = 'middle ' + ' '.join(str(v) for v in read['middle'])
                # A narrow cell (iPhone's): the middle colour's numbers go under the patches, not beside them.
                d.text((x + 2, ty + 34) if narrow else (sx + 2, ty + 18), words, font=small, fill=INK)
        name = os.path.join(os.path.dirname(path), f"week-wall-{layout}{'' if len(groups) == 1 else '-' + 'ab'[g]}.png")
        save_png(sheet, name)
        out.append(rel(name))
    print('\n'.join(out))


if __name__ == '__main__':
    main()

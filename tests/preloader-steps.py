"""The steps of colour of a launch, out of the stills `node tests/preloader-page.mjs` left in out/work/preloader/
(fault 154; the lead's rulings of Dec 6, 2026, 10:48 PM MT). For each layout and each launch (with an opening, with
none): the largest step in any channel between the first paint and the last still of the preloader, and between the
last still of the preloader and the first frame, at five points of the screen (its middle and the four points a
quarter in from each corner), each the mean of 5 by 5 pixels. A MEASURE: it prints and writes
out/work/preloader/steps.json, and makes one strip a launch (three layouts, five stills each). It asserts nothing.
    python3 tests/preloader-steps.py
"""
import json, os, sys
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'tools', 'lib'))
from pictures import WORK, BG, INK, font, load

OUT = os.path.join(WORK, 'preloader')
SIZES = ['desktop', 'ipad', 'iphone']
STILLS = ['1-first-paint', '2-bar-middle', '3-last-preloader', '4-first-frame', '5-one-beat-on']
NAMES = ['first paint', 'the bar near its middle', 'last of the preloader', 'first frame', 'one beat on']
POINTS = [('middle', 0.5, 0.5), ('upper left', 0.25, 0.25), ('upper right', 0.75, 0.25), ('lower left', 0.25, 0.75), ('lower right', 0.75, 0.75)]


def at(im, fx, fy):
    """The mean of 5 by 5 pixels round a point, as three numbers."""
    x, y = int(im.width * fx), int(im.height * fy)
    box = im.crop((x - 2, y - 2, x + 3, y + 3))
    px = list(box.getdata())
    return [sum(p[c] for p in px) / len(px) for c in range(3)]


def step(a, b):
    out = []
    for name, fx, fy in POINTS:
        pa, pb = at(a, fx, fy), at(b, fx, fy)
        out.append({'point': name, 'from': [round(v, 1) for v in pa], 'to': [round(v, 1) for v in pb], 'step': round(max(abs(pa[c] - pb[c]) for c in range(3)), 1)})
    return out


steps = {}
for launch in ['opening', 'none']:
    rows = []
    for size in SIZES:
        paths = [os.path.join(OUT, f'{size}-{launch}-{still}.png') for still in STILLS]
        if not all(os.path.exists(path) for path in paths):
            continue
        ims = [load(path) for path in paths]
        rows.append((size, ims))
        paint_to_last = step(ims[0], ims[2])
        last_to_first = step(ims[2], ims[3])
        steps[f'{size}-{launch}'] = {'firstPaintToLastOfPreloader': paint_to_last, 'lastOfPreloaderToFirstFrame': last_to_first}
        print(f'{size}, a launch with {"an opening" if launch == "opening" else "none"}:')
        print(f'  first paint to the last of the preloader: largest step {max(p["step"] for p in paint_to_last)} of 255 ({", ".join(str(p["step"]) for p in paint_to_last)})')
        print(f'  the last of the preloader to the first frame: largest step {max(p["step"] for p in last_to_first)} of 255 ({"; ".join(p["point"] + " " + str(p["from"]) + " to " + str(p["to"]) + " = " + str(p["step"]) for p in last_to_first)})')
    if not rows:
        continue
    # One strip a launch: a row a layout, five stills, each row the same height.
    row_h, gap, head = 300, 10, 26
    widths = [[round(im.width * row_h / im.height) for im in ims] for _, ims in rows]
    # A still's column is as wide as its label where the still is narrower, so that no label runs into the next.
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    columns = [[max(w, round(probe.textlength(f'{size}: {name}', font=font(13))) + 6) for w, name in zip(ws, NAMES)] for (size, _), ws in zip(rows, widths)]
    sheet_w = max(sum(c) + gap * (len(c) + 1) for c in columns)
    sheet = Image.new('RGB', (sheet_w, (row_h + head + gap) * len(rows) + gap), BG)
    draw = ImageDraw.Draw(sheet)
    y = gap
    for (size, ims), ws, cs in zip(rows, widths, columns):
        x = gap
        for im, w, column, name in zip(ims, ws, cs, NAMES):
            draw.text((x, y + 4), f'{size}: {name}', fill=INK, font=font(13))
            sheet.paste(im.resize((w, row_h), Image.LANCZOS), (x, y + head))
            x += column + gap
        y += row_h + head + gap
    scale = min(1, 1200 / max(sheet.size))
    if scale < 1:
        sheet = sheet.resize((round(sheet.width * scale), round(sheet.height * scale)), Image.LANCZOS)
    path = os.path.join(OUT, f'strip-{launch}.jpg')
    sheet.save(path, 'JPEG', quality=85)
    print(f'  strip: {path} {sheet.size[0]}x{sheet.size[1]} {os.path.getsize(path)} B')
with open(os.path.join(OUT, 'steps.json'), 'w') as out:
    json.dump(steps, out, indent=1)

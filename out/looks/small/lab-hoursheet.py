#!/usr/bin/env python3
# hoursheet.py <out> <rest dir/tag> <rest frame> <dir/tag> <frames...>: each hour's box (columns: 12, 1 .. 11) of a build at its frames (rows) over the rest's row.
# The camera rides (ringfit.json), so a box is 44 px of the REST's size about the hour where it stands in that frame, scaled to the rest's size, then times ZOOM (3): the crop is named in the row's label.
import sys, os, json, numpy as np
from PIL import Image, ImageDraw
out, rest, restf, stem, frames = sys.argv[1], sys.argv[2], int(sys.argv[3]), sys.argv[4], [int(v) for v in sys.argv[5:]]
fit = json.load(open('/tmp/s110/ringfit.json')); fs = np.array(sorted(int(k) for k in fit)); P = [np.polyfit(fs, [fit[str(f)][i] for f in fs], 3) for i in range(3)]
z = int(os.environ.get('ZOOM', '3')); side = 44; rows = [(stem, f) for f in frames] + [(rest, restf)]
sheet = Image.new('RGB', (12 * (side * z + 4), len(rows) * (side * z + 16)), (20, 20, 20)); d = ImageDraw.Draw(sheet)
for r, (st, f) in enumerate(rows):
    cx, cy, rad = [np.polyval(p, min(max(f, 62), 120)) for p in P]; s = rad / 120; im = Image.open(f'{st}-f{f}.png').convert('RGB')
    d.text((2, r * (side * z + 16) + 2), f'{st.rsplit("/", 1)[1]} f{f}: each hour, {side * s:.0f} px box scaled to {side} px (the rest\'s size), x{z}', fill=(255, 255, 255))
    for i in range(12):
        t = np.radians(i * 30); hx, hy = cx + rad * np.sin(t), cy - rad * np.cos(t); h = side * s / 2
        cell = im.crop((int(round(hx - h)), int(round(hy - h)), int(round(hx + h)), int(round(hy + h)))).resize((side, side), Image.LANCZOS).resize((side * z, side * z), Image.NEAREST)
        sheet.paste(cell, (i * (side * z + 4), r * (side * z + 16) + 14))
sheet.save(out); print(out, sheet.size)

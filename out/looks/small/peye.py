# peye.py <out> <frames,> <way> <label=path-pattern>...: one box of each at 6x nearest (box x 500-610, y 155-200: a tube's arc and the ticks under it), and the most luma on a tick and on the tube beside it.
import sys, numpy as np
from PIL import Image, ImageDraw
out, fr, way = sys.argv[1], [int(v) for v in sys.argv[2].split(',')], sys.argv[3]; rows = [a.split('=', 1) for a in sys.argv[4:]]
B = (500, 155, 610, 200); s = 6; W = (B[2] - B[0]) * s; H = (B[3] - B[1]) * s
im = Image.new('RGB', (W * len(fr) + 4 * (len(fr) + 1), (H + 18) * len(rows) + 4), (18, 18, 22)); d = ImageDraw.Draw(im)
for r, (lab, p) in enumerate(rows):
    for c, f in enumerate(fr):
        try: a = Image.open(p % f).convert('RGB').crop(B)
        except Exception: continue
        im.paste(a.resize((W, H), Image.NEAREST), (4 + c * (W + 4), r * (H + 18) + 18)); d.text((8 + c * (W + 4), r * (H + 18) + 4), f'{lab}  {way} frame {f}  6x nearest, box x {B[0]}-{B[2]} y {B[1]}-{B[3]}', fill=(255, 220, 140))
im.save(out); print(out, im.size)

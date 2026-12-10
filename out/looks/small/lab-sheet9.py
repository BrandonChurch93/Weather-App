#!/usr/bin/env python3
# sheet9.py <out> <frames,comma> <dir/tag>...: the ring's box (iPhone way back) of each tag (rows) at each frame (columns), 1 to 1; env ZOOM, BOX=x,y,w,h.
import sys, os
from PIL import Image, ImageDraw
out, frames, tags = sys.argv[1], [int(v) for v in sys.argv[2].split(',')], sys.argv[3:]
x, y, w, h = [int(v) for v in os.environ.get('BOX', '45,300,300,310').split(',')]; z = int(os.environ.get('ZOOM', '1'))
sheet = Image.new('RGB', (len(frames) * (w * z + 4), len(tags) * (h * z + 16)), (20, 20, 20)); d = ImageDraw.Draw(sheet)
for r, tag in enumerate(tags):
    for c, f in enumerate(frames):
        p = f'{tag}-f{f}.png'
        if not os.path.exists(p): continue
        im = Image.open(p).convert('RGB').crop((x, y, x + w, y + h))
        if z > 1: im = im.resize((w * z, h * z), Image.NEAREST)
        sheet.paste(im, (c * (w * z + 4), r * (h * z + 16) + 14)); d.text((c * (w * z + 4) + 3, r * (h * z + 16) + 2), f'{tag.rsplit("/",1)[1]} f{f}', fill=(255, 255, 255))
sheet.save(out); print(out, sheet.size)

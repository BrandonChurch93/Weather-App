# nsmall.py <size tag> <x0,y0,x1,y1> <frames,> <out> <title>: tree 36 beside form N, the same box of both, 1 to 1 (stills /tmp/s114/t36<tag>-nw-fNNN.png and N<tag>-nw-fNNN.png).
import sys, os, numpy as np
from PIL import Image, ImageDraw, ImageFont
tag, box, frames, out, title = sys.argv[1], tuple(int(v) for v in sys.argv[2].split(',')), [int(v) for v in sys.argv[3].split(',')], sys.argv[4], sys.argv[5]
font = ImageFont.load_default(); W, H = box[2] - box[0], box[3] - box[1]; pad, top, lab = 8, 34, 16
im = Image.new('RGB', (pad * 3 + W * 2, top + (H + lab + pad) * len(frames)), (18, 18, 22)); d = ImageDraw.Draw(im)
d.text((pad, 4), title, fill=(255, 255, 255), font=font); d.text((pad, 18), f'left tree 36 (dist-36), right form N (LAB on 157d2c69, knob out); box x {box[0]}-{box[2]}, y {box[1]}-{box[3]} of the still, 1 to 1', fill=(200, 200, 200), font=font)
for r, f in enumerate(frames):
    a = []
    for c, name in enumerate([f't36{tag}', f'N{tag}']):
        p = f'/tmp/s114/{name}-nw-f{f:03d}.png'; x, y = pad + c * (W + pad), top + r * (H + lab + pad)
        if not os.path.exists(p): d.text((x, y), f'frame {f} (not drawn)', fill=(160, 160, 160), font=font); continue
        src = Image.open(p).convert('RGB').crop(box); a.append(np.asarray(src).astype(float)); im.paste(src, (x, y + lab))
        d.text((x, y), f'{"tree 36" if c == 0 else "form N"}   frame {f}', fill=(255, 220, 140), font=font)
    if len(a) == 2:
        diff = np.abs(a[0] - a[1]).max(axis=2); print(f, 'px that differ in the box', int((diff > 0).sum()), 'by 8 or more', int((diff >= 8).sum()), 'most', int(diff.max()))
im.save(out); print(out, im.size)

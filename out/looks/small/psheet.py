# psheet.py <way nw|wn> <from> <to> <out> <title>: form P's sheet, every frame at 1 to 1: tree 36 (left, /tmp/s113/t36-<way>-fNNN.png) beside form P (right, /tmp/s115/P-<way>-fNNN.png), the same box of both; each cell says the band's px of luma 200 or over and of 150 or over.
import sys, os, numpy as np
from PIL import Image, ImageDraw, ImageFont
way, f0, f1, out, title = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4], sys.argv[5]
B = (362, 135, 832, 300); W, H = B[2] - B[0], B[3] - B[1]; font = ImageFont.load_default()
path = lambda c, f: (f'/tmp/s113/t36-{way}-f{f:03d}.png' if c == 0 else f'/tmp/s115/P-{way}-f{f:03d}.png')
def band(a):
    h, w, _ = a.shape; y, x = np.mgrid[0:h, 0:w]; d = np.hypot(x - 597, y - 370)
    m = (d >= 180) & (d <= 235) & (y < 300); l = 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]
    return int((m & (l >= 200)).sum()), int((m & (l >= 150)).sum())
frames = list(range(f0, f1 + 1)); pad, top, lab = 8, 34, 16
im = Image.new('RGB', (pad * 3 + W * 2, top + (H + lab + pad) * len(frames)), (18, 18, 22)); d = ImageDraw.Draw(im)
d.text((pad, 4), title, fill=(255, 255, 255), font=font); d.text((pad, 18), 'left tree 36 (dist-36), right form P (LAB on 157d2c69, knob out); box x 362-832, y 135-300 of the still, 1 to 1; px of luma 200+ / 150+ in the band', fill=(200, 200, 200), font=font)
for r, f in enumerate(frames):
    for c in (0, 1):
        p = path(c, f); x, y = pad + c * (W + pad), top + r * (H + lab + pad); name = 'tree 36' if c == 0 else 'form P'
        if not os.path.exists(p): d.text((x, y), f'{name}   frame {f}   (not drawn)', fill=(160, 160, 160), font=font); continue
        src = Image.open(p).convert('RGB'); n200, n150 = band(np.asarray(src).astype(float))
        d.text((x, y), f'{name}   frame {f}   200+: {n200}   150+: {n150}', fill=(255, 220, 140), font=font); im.paste(src.crop(B), (x, y + lab))
        print(way, f, name, n200, n150)
im.save(out); print(out, im.size)

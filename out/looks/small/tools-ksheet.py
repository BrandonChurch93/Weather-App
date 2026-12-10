# ksheet.py <K label> <out prefix>: form K's sheets. Tree 36 beside form K, the same box of both, 1 to 1.
import sys, os, numpy as np
from PIL import Image, ImageDraw, ImageFont
K, OUT = sys.argv[1], sys.argv[2]
B = (362, 135, 832, 300); W, H = B[2] - B[0], B[3] - B[1]
font = ImageFont.load_default()
def band(a):
    h, w, _ = a.shape; y, x = np.mgrid[0:h, 0:w]; d = np.hypot(x - 597, y - 370)
    m = (d >= 180) & (d <= 235) & (y < 300); l = 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]
    return int((m & (l >= 200)).sum())
def sheet(way, frames, out, title, cols=2):
    pad, top, lab = 8, 34, 16; rows = -(-len(frames) // cols)
    im = Image.new('RGB', (pad + (W * 2 + pad * 2 + 8) * cols, top + (H + lab + pad) * rows), (18, 18, 22)); d = ImageDraw.Draw(im)
    d.text((pad, 4), title, fill=(255, 255, 255), font=font); d.text((pad, 18), f'each pair: left tree 36 (dist-36), right form K ({K}, LAB on 157d2c69); box x 362-832, y 135-300, 1 to 1; "bright" = px of luma 200 or over in the band', fill=(200, 200, 200), font=font)
    for i, f in enumerate(frames):
        r, cc = i % rows, i // rows
        for c, name in enumerate(['t36', K]):
            p = f'/tmp/s113/{name}-{way}-f{f:03d}.png'
            x, y = pad + cc * (W * 2 + pad * 2 + 8) + c * (W + pad), top + r * (H + lab + pad)
            if not os.path.exists(p): d.text((x, y), f'frame {f}   (not drawn)', fill=(160, 160, 160), font=font); continue
            src = Image.open(p).convert('RGB'); n = band(np.asarray(src).astype(float))
            d.text((x, y), f'{"tree 36" if c == 0 else "form K"}   frame {f}   bright {n}', fill=(255, 220, 140), font=font); im.paste(src.crop(B), (x, y + lab))
    im.save(out); print(out, im.size)
sheet('nw', list(range(36, 61)), f'{OUT}-sheet-nw-36-60.png', 'iPad (tools case 1408x852), rain, Now to This Week, move frames 36 to 60: the ring leaving')
wn = [f for f in range(60, 85) if os.path.exists(f'/tmp/s113/{K}-wn-f{f:03d}.png')]
sheet('wn', wn, f'{OUT}-sheet-wn-{wn[0]}-{wn[-1]}.png', f'iPad (tools case 1408x852), rain, This Week to Now, move frames {wn[0]} to {wn[-1]}: the ring coming back')
# the whole ring, chosen frames, 1 to 1: box x 362-832, y 135-600
B2 = (362, 135, 832, 600); W2, H2 = B2[2] - B2[0], B2[3] - B2[1]
fr = [36, 40, 44, 48, 52, 56, 60]; pad, top, lab = 8, 34, 16
im = Image.new('RGB', (pad + (W2 + pad) * len(fr), top + (H2 + lab + pad) * 2), (18, 18, 22)); d = ImageDraw.Draw(im)
d.text((pad, 4), 'iPad (tools case), rain, Now to This Week: the whole ring, box x 362-832, y 135-600, 1 to 1', fill=(255, 255, 255), font=font)
d.text((pad, 18), f'top row tree 36; bottom row form K ({K}, LAB)', fill=(200, 200, 200), font=font)
for i, f in enumerate(fr):
    for r, name in enumerate(['t36', K]):
        src = Image.open(f'/tmp/s113/{name}-nw-f{f:03d}.png').convert('RGB'); x, y = pad + i * (W2 + pad), top + r * (H2 + lab + pad)
        d.text((x, y), f'{"tree 36" if r == 0 else "form K"}   frame {f}', fill=(255, 220, 140), font=font); im.paste(src.crop(B2), (x, y + lab))
im.save(f'{OUT}-whole-ring-nw.png'); print(im.size)

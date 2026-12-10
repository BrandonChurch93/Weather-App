# nsheet.py <N label> <out prefix>: form N's sheets. Tree 36 beside form N, the same box of both, 1 to 1.
import sys, os, numpy as np
from PIL import Image, ImageDraw, ImageFont
N, OUT = sys.argv[1], sys.argv[2]
B = (362, 135, 832, 300); W, H = B[2] - B[0], B[3] - B[1]
font = ImageFont.load_default()
path = lambda c, way, f: (f'/tmp/s113/t36-{way}-f{f:03d}.png' if c == 0 else f'/tmp/s114/{N}-{way}-f{f:03d}.png')
def band(a):
    h, w, _ = a.shape; y, x = np.mgrid[0:h, 0:w]; d = np.hypot(x - 597, y - 370)
    m = (d >= 180) & (d <= 235) & (y < 300); l = 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]
    return int((m & (l >= 200)).sum())
def sheet(way, frames, out, title, cols=2):
    pad, top, lab = 8, 34, 16; rows = -(-len(frames) // cols)
    im = Image.new('RGB', (pad + (W * 2 + pad * 2 + 8) * cols, top + (H + lab + pad) * rows), (18, 18, 22)); d = ImageDraw.Draw(im)
    d.text((pad, 4), title, fill=(255, 255, 255), font=font); d.text((pad, 18), f'each pair: left tree 36 (dist-36), right form N ({N}, LAB on 157d2c69); box x 362-832, y 135-300, 1 to 1; "bright" = px of luma 200 or over in the band', fill=(200, 200, 200), font=font)
    for i, f in enumerate(frames):
        r, cc = i % rows, i // rows
        for c in (0, 1):
            p = path(c, way, f); x, y = pad + cc * (W * 2 + pad * 2 + 8) + c * (W + pad), top + r * (H + lab + pad)
            if not os.path.exists(p): d.text((x, y), f'{"tree 36" if c == 0 else "form N"}   frame {f}   (not drawn)', fill=(160, 160, 160), font=font); continue
            src = Image.open(p).convert('RGB'); n = band(np.asarray(src).astype(float))
            d.text((x, y), f'{"tree 36" if c == 0 else "form N"}   frame {f}   bright {n}', fill=(255, 220, 140), font=font); im.paste(src.crop(B), (x, y + lab))
    im.save(out); print(out, im.size)
nw = [f for f in range(30, 61) if os.path.exists(path(1, 'nw', f))]
sheet('nw', nw, f'{OUT}-sheet-nw-{nw[0]}-{nw[-1]}.png', 'iPad (tools case 1408x852), rain, Now to This Week: the ring leaving')
wn = [f for f in range(60, 91) if os.path.exists(path(1, 'wn', f))]
if wn: sheet('wn', wn, f'{OUT}-sheet-wn-{wn[0]}-{wn[-1]}.png', 'iPad (tools case 1408x852), rain, This Week to Now: the ring coming back')

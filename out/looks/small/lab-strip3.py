# strip3.py <out png> <from> <to> <label> <dir/tag> ...: a 1 to 1 strip, every frame, one row a build. env SBOX=x0,y0,x1,y1 (page px at scale 1).
import sys, os
from PIL import Image, ImageDraw, ImageFont
out, f0, f1 = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); cols = [(sys.argv[i], sys.argv[i + 1]) for i in range(4, len(sys.argv), 2)]
sb = tuple(int(v) for v in os.environ.get('SBOX', '195,326,331,462').split(',')); sw, sh = sb[2] - sb[0], sb[3] - sb[1]
font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 13)
fr = list(range(f0, f1 + 1)); strip = Image.new('RGB', (len(fr) * (sw + 3), len(cols) * (sh + 3) + 20), (16, 20, 28)); d = ImageDraw.Draw(strip)
for i, f in enumerate(fr):
    for k, (lab, tag) in enumerate(cols):
        dd, t = tag.rsplit('/', 1); strip.paste(Image.open(f'{dd}/{t}-f{f}.png').convert('RGB').crop(sb), (i * (sw + 3), 20 + k * (sh + 3))); d.text((i * (sw + 3) + 3, 22 + k * (sh + 3)), lab, fill=(255, 255, 0), font=font)
    d.text((i * (sw + 3) + 3, 3), f'f{f}', fill=(235, 235, 235), font=font)
strip.save(out); print(out, strip.size)

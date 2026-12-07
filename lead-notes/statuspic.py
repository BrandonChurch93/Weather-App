# usage: statuspic.py <src> <dst> "<caption>"   : the source at 1200 px wide at most under a bar "NEW: <caption>"
import sys
from PIL import Image, ImageDraw, ImageFont
src, dst, cap = sys.argv[1], sys.argv[2], sys.argv[3]
im = Image.open(src).convert('RGB')
if im.width > 1200:
    im = im.resize((1200, round(im.height * 1200 / im.width)), Image.LANCZOS)
B = 30
out = Image.new('RGB', (im.width, im.height + B), (13, 13, 18))
out.paste(im, (0, B))
d = ImageDraw.Draw(out)
fb = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 13)
fr = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 13)
d.text((10, 7), 'NEW:', font=fb, fill=(125, 220, 140))
w = d.textlength('NEW: ', font=fb)
d.text((10 + w + 4, 7), cap, font=fr, fill=(225, 225, 230))
assert 10 + w + 4 + d.textlength(cap, font=fr) < im.width - 6, 'caption too long for the bar'
out.save(dst, quality=88)
print(dst, out.size)

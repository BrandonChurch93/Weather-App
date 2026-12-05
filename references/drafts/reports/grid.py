#!/usr/bin/env python3
"""Lay a labelled grid of CSS pixels over a crop of an approved screen picture.

usage: grid.py <picture> <css_scale> <x0> <y0> <x1> <y1> <zoom> <pitch> <out.jpg>
  css_scale  picture px per CSS px: 2 for desktop (1408x792) and iPad (1194x834), 3 for iPhone (393x852)
  x0 y0 x1 y1  the crop, in CSS px
  zoom       output px per CSS px (3 to 6 reads well)
  pitch      grid pitch in CSS px (10 is usual); every fifth line is brighter and labelled
"""
import sys
from PIL import Image, ImageDraw
p, s, x0, y0, x1, y1, zoom, pitch, out = sys.argv[1], float(sys.argv[2]), *map(float, sys.argv[3:7]), float(sys.argv[7]), int(sys.argv[8]), sys.argv[9]
im = Image.open(p).convert('RGB')
c = im.crop((int(x0*s), int(y0*s), int(x1*s), int(y1*s))).resize((int((x1-x0)*zoom), int((y1-y0)*zoom)), Image.LANCZOS)
d = ImageDraw.Draw(c)
x = (int(x0)//pitch)*pitch
while x <= x1:
    if x >= x0:
        X = (x-x0)*zoom; major = (x // pitch) % 5 == 0
        d.line([(X, 0), (X, c.size[1])], fill=(255, 255, 0) if major else (110, 110, 110), width=1)
        if major: d.text((X+2, 2), str(int(x)), fill=(255, 255, 0))
    x += pitch
y = (int(y0)//pitch)*pitch
while y <= y1:
    if y >= y0:
        Y = (y-y0)*zoom; major = (y // pitch) % 5 == 0
        d.line([(0, Y), (c.size[0], Y)], fill=(255, 255, 0) if major else (110, 110, 110), width=1)
        if major: d.text((2, Y+2), str(int(y)), fill=(255, 255, 0))
    y += pitch
c.save(out, quality=88)
print(out, c.size)

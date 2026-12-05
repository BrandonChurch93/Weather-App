#!/usr/bin/env python3
"""The difference of two frames, for the loop check of `npm run unit -- <unit> --loop`: prints one line of JSON."""
import json, sys
from PIL import Image, ImageChops

a = Image.open(sys.argv[1]).convert('RGB')
b = Image.open(sys.argv[2]).convert('RGB')
if a.size != b.size:
    raise SystemExit(f'The two frames are not one size: {a.size} and {b.size}.')
diff = ImageChops.difference(a, b)
# The largest of the three colours at each pixel.
red, green, blue = diff.split()
most = ImageChops.lighter(ImageChops.lighter(red, green), blue)
counts = most.histogram()
print(json.dumps({'largestOf255': max((v for v, n in enumerate(counts) if n), default=0), 'pixelsOver3': sum(counts[4:]), 'pixelsDiffer': sum(counts[1:]), 'pixels': a.size[0] * a.size[1]}))

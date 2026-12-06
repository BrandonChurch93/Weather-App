# The stipple at 4x: how far each pixel's luma stands from the mean of its four neighbours, in a box of the whole
# Desktop frame (default: the shaded edge's box, x 1330..1430, y 520..620), and the box's luma spread.
# usage, from the repo's root: python3 lab/vapour/stipple-4x.py <png 2816x1584> ... [box=x0,y0,x1,y1]
import sys
from PIL import Image
import numpy as np
bx=(1330,520,1430,620)
for a in sys.argv[1:]:
    if a.startswith('box='): bx=tuple(int(v) for v in a[4:].split(','))
for p in [a for a in sys.argv[1:] if not a.startswith('box=')]:
    c=np.asarray(Image.open(p).convert('RGB')).astype(float)[bx[1]-1:bx[3]+1,bx[0]-1:bx[2]+1]; l=c@np.array([0.2126,0.7152,0.0722])
    n=(l[:-2,1:-1]+l[2:,1:-1]+l[1:-1,:-2]+l[1:-1,2:])/4; m=l[1:-1,1:-1]
    print('%-40s luma %5.1f spread %5.1f stipple %.2f'%(p.split('/')[-1][:40],m.mean(),m.std(),np.abs(m-n).mean()))

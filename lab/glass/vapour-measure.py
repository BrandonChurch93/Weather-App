# The vapour's measures against approved Desktop 01. usage: python3 lab/glass/vapour-measure.py <still 2816x1584 png>
# Box of the sculpture in px: x 898..1790, y 244..788. A pixel counts as vapour when its mean of r,g,b is over 125 and max-min of r,g,b under 70.
# inside: the box's part from a third to five sixths of its height and a fifth to three quarters of its width; luma there is the mean of r,g,b.
import sys
from PIL import Image
import numpy as np
A=np.asarray(Image.open('references/approved/screens/desktop/Weather App - Desktop 01 Now - 2816x1584.png').convert('RGB')).astype(int)
B=np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(int)
x0,x1,y0,y1=898,1790,244,788
for n,I in (('picture',A),('mine',B)):
    c=I[y0:y1,x0:x1]; l=c.mean(2); s=c.max(2)-c.min(2); v=(l>125)&(s<70); h,w=v.shape
    inner=l[h//3:h-h//6, w//5:w-w//4]
    print(n,'vapour share of box %.1f%%'%(100*v.mean()),'top fifth %.1f%%'%(100*v[:h//5].mean()),'upper right quarter %.1f%%'%(100*v[:h//2,w//2:].mean()),'lower left quarter %.1f%%'%(100*v[h//2:,:w//2].mean()),'inside luma mean %.0f sd %.0f'%(inner.mean(),inner.std()))

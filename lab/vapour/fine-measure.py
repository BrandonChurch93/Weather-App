# The fine detail of the body, ONE number (the lead's order of 11:12 AM, Dec 6): how much of the luma stands in
# features between 2 and 8 px wide, in levels, in a box of the close-up at 1:1 (the picture and ours are both
# 2816x1584 and the cloud stands at the same place on both).
#   fine = blur(luma, sigma 1) - blur(luma, sigma 4)     (sigma 1 first, so the picture's grain and a still's own
#                                                         pixel noise are not counted as wisps)
#   the number = 1.4826 * the median of |fine| over the box (a robust spread: the picture's few bright specks and the
#                glass's glints do not carry it); "rms" is the plain root mean square, for the record.
#   share = the fine band's variance over the variance of blur(luma, sigma 1) in the box (how much of the box's
#           whole variation is finer than 8 px).
# usage, from the repo's root: python3 lab/vapour/fine-measure.py [box=x0,y0,x1,y1] <png 2816x1584> ...
# The picture's is printed first. Default box: the lit middle of the body, clear of the hoop and the walls.
import sys, glob
from PIL import Image
import numpy as np
from scipy.ndimage import gaussian_filter as G
bx=(1150,420,1450,660); pad=16
for a in sys.argv[1:]:
    if a.startswith('box='): bx=tuple(int(v) for v in a[4:].split(','))
A=glob.glob('references/approved/showcases/Weather App - Showcase Rain With a Rainbow - 2816x1584.jpg'); assert len(A)==1
def one(p,name):
    c=np.asarray(Image.open(p).convert('RGB')).astype(float)[bx[1]-pad:bx[3]+pad,bx[0]-pad:bx[2]+pad]; l=c@np.array([0.2126,0.7152,0.0722])
    l1=G(l,1.0); f=(l1-G(l,4.0))[pad:-pad,pad:-pad]; l1=l1[pad:-pad,pad:-pad]
    print('%-28s box %s luma %5.1f | fine (2 to 8 px) %.2f levels | rms %.2f | share of the variation %.3f'%(name[:28],','.join(map(str,bx)),l1.mean(),1.4826*np.median(np.abs(f-np.median(f))),f.std(),f.var()/max(l1.var(),1e-9)))
one(A[0],'approved')
for p in [a for a in sys.argv[1:] if not a.startswith('box=')]: one(p,p.split('/')[-1])

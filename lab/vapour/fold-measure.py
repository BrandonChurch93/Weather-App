# The folds (ruling D156): a measure that sees creases, which the comb does not. Inside the mass (the lobes' inside,
# set in by the wall, where the new fill rule says "vapour"), two numbers:
#   creases: the share of the mass darker than its own 20 px mean by STEP levels or more: dark lines a few px wide
#            between lit ridges count, soft cotton does not;
#   edge:    the mean size of the difference between the luma's 3 px mean and its 13 px mean: the energy of marks 2 to
#            6 px wide.
# usage, from the repo's root: python3 lab/vapour/fold-measure.py <png of the whole Desktop frame, 2816x1584> ...
import sys
from PIL import Image
import numpy as np
STEP=6
x0,x1,y0,y1=898,1790,244,788; w=x1-x0; h=y1-y0
A='references/approved/screens/desktop/Weather App - Desktop 01 Now - 2816x1584.png'
def box(a,n):
    # the mean over an n x n window (n odd), by sums
    p=n//2; b=np.pad(a.astype(float),p,mode='edge'); S=np.zeros((b.shape[0]+1,b.shape[1]+1)); S[1:,1:]=b.cumsum(0).cumsum(1)
    H,W=a.shape
    return (S[n:n+H,n:n+W]-S[0:H,n:n+W]-S[n:n+H,0:W]+S[0:H,0:W])/(n*n)
def lobes():
    # the same eight lobes as mask-measure.py, read from it so the two cannot part
    src=open('lab/vapour/mask-measure.py').read(); i=src.index('L=[['); j=src.index(']]',i)+2
    return eval(src[i+2:j])
def row(name,path):
    c=np.asarray(Image.open(path).convert('RGB')).astype(float)[y0:y1,x0:x1]; l=c.mean(2); flat=(c.max(2)-c.min(2))<70
    yy,xx=np.mgrid[0:h,0:w]; m=np.zeros((h,w),bool)
    for f in lobes(): m|=((xx-f[0]*w)**2+(yy-f[1]*h)**2)<(f[2]*w*0.8)**2
    lo,hi=np.percentile(l[m],10),np.percentile(l[m],90); level=lo+0.5*(hi-lo)
    v=m&(l>level)&flat
    # the mass with a 10 px margin taken off, so its own rim is not counted as a crease
    inner=box(v.astype(float),21)>0.999
    cre=(l<box(l,21)-STEP)&inner
    edge=np.abs(box(l,3)-box(l,13))[inner].mean()
    return name,100*cre.sum()/max(inner.sum(),1),edge,100*inner.mean()
rows=[row('picture',A)]+[row(p.split('/')[-1],p) for p in sys.argv[1:]]
for n,cs,e,sh in rows:
    print('%s | creases %.2f%% of the mass (%.2f of the picture\'s) | edge %.2f levels (%.2f of the picture\'s) | mass counted %.1f%% of the box'%(n,cs,cs/rows[0][1],e,e/rows[0][2],sh))

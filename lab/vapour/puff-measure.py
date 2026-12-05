# The puffs and the upper lobe, as numbers (ruling D207, piece 15, items 2 and 3). On the lit body (the fitted lobes'
# inside where the pixel is vapour by mask-measure's new rule), at full size:
#  - smooth share: the share of the lit body where the luma's marks 3 to 12 px wide (blurred by 1.5 px less blurred by
#    6 px) are under SMOOTH levels as a root mean square over 8 px round the pixel: smooth smoke between threads;
#  - puffs: the bright lumps of the luma blurred by 6 px less blurred by 24 px (over nothing, inside the lit body):
#    how many are over 30 px across, their median width (the width of a circle of the lump's area) and the largest.
# The upper lobe (item 3): the fit's upper lobe (the first of mask-measure's eight), set in by the wall, where no other
# lobe's own circle lies in front of it: the share of it that is vapour by the same rule, and its mean luma.
# usage, from the repo's root: python3 lab/vapour/puff-measure.py <png of the whole Desktop frame, 2816x1584> ...
import sys
from PIL import Image, ImageFilter
import numpy as np
from scipy import ndimage as nd
SMOOTH=4.0
src=open('lab/vapour/mask-measure.py').read(); i=src.index('L=[['); j=src.index(']]',i)+2; L=eval(src[i+2:j])
x0,x1,y0,y1=898,1790,244,788; w=x1-x0; h=y1-y0; PAD=64
yy,xx=np.mgrid[0:h,0:w]; m=np.zeros((h,w),bool)
for f in L: m|=((xx-f[0]*w)**2+(yy-f[1]*h)**2)<(f[2]*w*0.8)**2
up=((xx-L[0][0]*w)**2+(yy-L[0][1]*h)**2)<(L[0][2]*w*0.8)**2
for f in L[1:]: up&=~(((xx-f[0]*w)**2+(yy-f[1]*h)**2)<(f[2]*w)**2)
A='references/approved/screens/desktop/Weather App - Desktop 01 Now - 2816x1584.png'
def row(name,path):
    im=Image.open(path).convert('RGB'); c=np.asarray(im).astype(int)[y0:y1,x0:x1]; l=c.mean(2); flat=(c.max(2)-c.min(2))<70
    lo,hi=np.percentile(l[m],10),np.percentile(l[m],90); v=(l>lo+0.5*(hi-lo))&flat&m
    body=nd.binary_erosion(nd.binary_closing(v,iterations=3),iterations=4)
    g=im.convert('L').crop((x0-PAD,y0-PAD,x1+PAD,y1+PAD))
    bl=lambda r: np.asarray(g.filter(ImageFilter.GaussianBlur(r))).astype(float)[PAD:-PAD,PAD:-PAD]
    fine=bl(1.5)-bl(6); rms=np.sqrt(nd.gaussian_filter(fine*fine,8)); smooth=100*(rms<SMOOTH)[body].mean()
    lab,n=nd.label(((bl(6)-bl(24))>0)&body); sizes=np.sqrt(4*np.bincount(lab.ravel())[1:]/np.pi); big=sizes[sizes>30]
    print('%s | lit body %d px | smooth share %.1f%% (marks 3 to 12 px under %.1f levels) | puffs over 30 px: %d, median %.0f px, largest %.0f px | upper lobe (%d px): vapour on %.1f%%, mean luma %.0f, mean rgb %d %d %d'%(name,body.sum(),smooth,SMOOTH,len(big),np.median(big) if len(big) else 0,big.max() if len(big) else 0,up.sum(),100*v[up].mean(),l[up].mean(),*c[up].mean(0)))
row('picture',A)
for p in sys.argv[1:]: row(p.split('/')[-1],p)

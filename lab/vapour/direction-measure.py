# The grain's direction, as numbers (ruling D196, piece 14): are the strands combed one way, or do they roll?
# On the body (the fitted lobes' inside, where the pixel is vapour by mask-measure's new rule), at full size:
#  - the structure tensor of the luma blurred by 2 px: each pixel's gradient, its energy the square of its length;
#  - the dominant direction: the tensor's main axis over the whole body, given as the STRANDS' own direction (across
#    the gradient), in degrees from the horizontal (90 is upright);
#  - the direction share: the share of gradient energy whose gradient lies within 20 degrees of the dominant one
#    (an even spread gives 22%; one comb gives near 100%);
#  - the curls: closed dark hollows inside the body (the luma blurred by 4 px less blurred by 32 px, under nothing,
#    wholly ringed by brighter body, not touching the body's edge): how many are over 24 px across, and the largest's
#    width (the width of a circle of its area).
# usage, from the repo's root: python3 lab/vapour/direction-measure.py <png of the whole Desktop frame, 2816x1584> ...
import sys
from PIL import Image, ImageFilter
import numpy as np
from scipy import ndimage as nd
L=[[0.41660562720637145,0.34927208653349834,0.2100550025534701],[0.683342138385381,0.4462921105705811,0.1633761130971434],[0.14153360005301782,0.6819121689463538,0.14170377156384886],[0.8633892834312126,0.6957721723802227,0.13670246197924243],[0.3082439195398988,0.7234921792479605,0.16671031948688103],[0.6916776543597252,0.7234921792479605,0.1633761130971434],[0.49996078694981205,0.6541921620786157,0.1967181769945196],[0.44994769110374766,0.5433121346076639,0.18338135143556913]]
import os
SC=float(os.environ.get("SC","1.5")); BAND=os.environ.get("BAND","1")=="1"
x0,x1,y0,y1=898,1790,244,788; w=x1-x0; h=y1-y0; PAD=64
yy,xx=np.mgrid[0:h,0:w]; m=np.zeros((h,w),bool)
for fx,fy,fr in L: m|=((xx-fx*w)**2+(yy-fy*h)**2)<(fr*w*0.8)**2
A='references/approved/screens/desktop/Weather App - Desktop 01 Now - 2816x1584.png'
def row(name,path):
    im=Image.open(path).convert('RGB'); c=np.asarray(im).astype(int)[y0:y1,x0:x1]; l=c.mean(2); flat=(c.max(2)-c.min(2))<70
    lo,hi=np.percentile(l[m],10),np.percentile(l[m],90); body=(l>lo+0.5*(hi-lo))&flat&m
    body=nd.binary_erosion(nd.binary_closing(body,iterations=3),iterations=4)
    g=im.convert('L').crop((x0-PAD,y0-PAD,x1+PAD,y1+PAD))
    bl=lambda r: np.asarray(g.filter(ImageFilter.GaussianBlur(r))).astype(float)[PAD:-PAD,PAD:-PAD]
    s=bl(SC)-bl(4*SC) if BAND else bl(SC); gx=nd.sobel(s,axis=1)/8; gy=nd.sobel(s,axis=0)/8; e=gx*gx+gy*gy
    # The glass's own lines (its rims and glints through the body) are not the vapour's grain: MEASURED on ours, the
    # top hundredth of the pixels held 29% of the energy, all on the lobes' rims. So the pixels over the body's 98th
    # centile, and 6 px round them, are left out, and what is left counts up to the 90th centile and no more.
    body=body&~nd.binary_dilation(e>np.percentile(e[body],98),iterations=6)
    cap=np.percentile(e[body],90); k=np.minimum(1.0,np.sqrt(cap/np.maximum(e,1e-9))); gx=gx*k; gy=gy*k; e=(gx*gx+gy*gy)*body
    jxx,jyy,jxy=(gx*gx*body).sum(),(gy*gy*body).sum(),(gx*gy*body).sum()
    dom=0.5*np.arctan2(2*jxy,jxx-jyy)                      # the gradient's main axis
    coh=np.hypot(jxx-jyy,2*jxy)/(jxx+jyy)
    # The comb where it stands: the same tensor gathered over 16 px round each pixel (strands a few px wide, side by
    # side, give a local coherence near 1; billows and curls a low one), as the body's mean weighed by the energy.
    G=lambda v: nd.gaussian_filter(v*body,16); lxx,lyy,lxy=G(gx*gx),G(gy*gy),G(gx*gy)
    lc=np.hypot(lxx-lyy,2*lxy)/np.maximum(lxx+lyy,1e-9); local=(lc*(lxx+lyy))[body].sum()/(lxx+lyy)[body].sum()
    th=np.arctan2(gy,gx); d=np.abs(((th-dom)+np.pi/2)%np.pi-np.pi/2)
    share=100*e[d<np.radians(20)].sum()/e.sum()
    strand=(90-np.degrees(dom))%180                         # image y runs down: turn to the eye's sense, across the gradient
    band=bl(4)-bl(32); dark=(band<0)&body; lab,n=nd.label(dark)
    edge=nd.binary_dilation(~body,iterations=2); touch=set(np.unique(lab[edge]))
    sizes=[np.sqrt(4*(lab==i).sum()/np.pi) for i in range(1,n+1) if i not in touch]
    big=[z for z in sizes if z>24]
    print('%s | body %d px | strands lie at %.0f deg (90 upright) | direction share %.1f%% (even 22%%) | coherence %.3f, local (16 px) %.3f | closed hollows over 24 px: %d, largest %.0f px, mean %.0f px'%(name,body.sum(),strand,share,coh,local,len(big),max(sizes) if sizes else 0,np.mean(big) if big else 0))
    return share,local
p,pl=row('picture',A)
for q in sys.argv[1:]:
    r,rl=row(q.split('/')[-1],q); print("   ours over the picture's: direction share %.2f (within 25%%: %s), local coherence %.2f (within 25%%: %s)"%(r/p,'yes' if 0.75<=r/p<=1.25 else 'NO',rl/pl,'yes' if 0.75<=rl/pl<=1.25 else 'NO'))

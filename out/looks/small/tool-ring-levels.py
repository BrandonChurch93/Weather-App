# ring.py: levels along the hour ring's tube. Fit the circle on the change between a picture with the ring and one without (or with less);
# then at an angle (degrees, 0 = three o'clock, counter-clockwise, y up) read the luma across the tube: most and mean over the tube's width.
import sys, numpy as np
from PIL import Image
def L(path, box=None):
    im=Image.open(path).convert('RGB');
    if box: im=im.crop(box)
    A=np.asarray(im).astype(float); return 0.2126*A[...,0]+0.7152*A[...,1]+0.0722*A[...,2]
def fit(withring, without, thr=12):
    d=np.abs(withring-without); ys,xs=np.nonzero(d>thr)
    A=np.c_[2*xs,2*ys,np.ones(len(xs))]; b=xs**2+ys**2
    cx,cy,c=np.linalg.lstsq(A,b,rcond=None)[0]; r=np.sqrt(c+cx*cx+cy*cy)
    # refine: keep points within 12% of r
    rr=np.hypot(xs-cx,ys-cy); keep=np.abs(rr-r)<0.12*r
    A=A[keep]; b=b[keep]; cx,cy,c=np.linalg.lstsq(A,b,rcond=None)[0]; r=np.sqrt(c+cx*cx+cy*cy)
    return cx,cy,r,int(keep.sum())
def across(l, cx, cy, r, deg, half, n=None):
    t=np.radians(deg); n=n or int(4*half)+1; rs=np.linspace(r-half,r+half,n)
    xs=cx+rs*np.cos(t); ys=cy-rs*np.sin(t)
    x0=np.clip(np.floor(xs).astype(int),0,l.shape[1]-2); y0=np.clip(np.floor(ys).astype(int),0,l.shape[0]-2); fx=xs-x0; fy=ys-y0
    v=l[y0,x0]*(1-fx)*(1-fy)+l[y0,x0+1]*fx*(1-fy)+l[y0+1,x0]*(1-fx)*fy+l[y0+1,x0+1]*fx*fy
    return v

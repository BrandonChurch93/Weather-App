# preview.py: the neck's outline by formula alone (no render): two round ends of radius 14 px on a straight axis, their middles d apart, joined by a fillet of radius rho = c * (1 - near) tube radii
# (near: the half distance over the tube's radius; c = 0 is the union of D442). Filled at 8 samples a px each way, shown at 6x. Rows: c; columns: the seven steps of the strip and the stage's frame 116 (224.23).
import numpy as np
from PIL import Image, ImageDraw
r=14.0; steps=[223.25,223.5,224,224.23,224.75,225.5,226.0625]; cs=[0,2,4,8]
W,H,Z,SS=84,40,6,8
def waist(x,rho): return np.sqrt((1+rho)**2-x*x)-rho
def half(s,x,rho):
    # the body's half width at the axial place s (px from the mid plane), ends' middles at +-x*r
    a=np.abs(s); D=x*r
    out=np.where(a>=D, r, 0.0)  # the tube beyond the middles
    if x>=1: # apart: plain caps
        g=a-D; return np.where(a>=D, r, np.sqrt(np.maximum(0,r*r-g*g)))
    st=D*rho/(1+rho)  # tangent's place from the mid plane
    g=D-a; cap=np.sqrt(np.maximum(0,r*r-g*g))
    if rho<=1e-9: return np.where(a>=D,r,cap)
    h=np.sqrt((1+rho)**2-x*x)*r; fil=h-np.sqrt(np.maximum(0,(rho*r)**2-a*a))
    return np.where(a>=D,r,np.where(a>=st,cap,fil))
S=Image.new('RGB',(len(steps)*(W*Z+6)+6,len(cs)*(H*Z+18)+20),(18,18,22)); d=ImageDraw.Draw(S)
d.text((6,3),'BY FORMULA, not a render: the outline of the two ends as one body, tube radius 14 px, 6x; rows c = 0 (the union of D442), 2, 4, 8 (fillet radius c * (1 - near) tube radii)',fill=(230,230,230))
for i,c in enumerate(cs):
    for j,st in enumerate(steps):
        x=(226.03-st)/2.73
        xs=(np.arange(W*SS)+0.5)/SS-W/2; ys=(np.arange(H*SS)+0.5)/SS-H/2
        if x>=1: # gap: ends apart by (x-1)*2r between tips
            hw=half(xs,x,0)
        elif x<=0: hw=np.full_like(xs,r)
        else: hw=half(xs,x,c*(1-x))
        m=(np.abs(ys)[:,None]<=hw[None,:]).astype(float)
        m=m.reshape(H,SS,W,SS).mean(axis=(1,3))
        img=(np.array([98,122,150])[None,None,:]*(1-m[...,None])+np.array([170,176,188])[None,None,:]*m[...,None]).astype(np.uint8)
        x0=6+j*(W*Z+6); y0=18+i*(H*Z+18)
        S.paste(Image.fromarray(img).resize((W*Z,H*Z),Image.NEAREST),(x0,y0+12))
        dip=0 if x<=0 else (r if x>=1 else r*(1-waist(x,c*(1-x))))
        d.text((x0,y0),'c %g step %g near %.2f dip %.1f px'%(c,st,x,dip),fill=(230,230,230))
S.save('preview.png'); print(S.size)

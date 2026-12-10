import sys, numpy as np
from PIL import Image
cx,cy,r0,r1=195,456,104,136
pairs=[(90,91),(91,92),(92,93),(95,96),(96,97),(99,100),(100,101),(103,104),(104,105),(107,108),(108,109)]
def lum(p):
    a=np.asarray(Image.open(p).convert('RGB')).astype(float)
    return a[...,0]*0.2126+a[...,1]*0.7152+a[...,2]*0.0722
m=None
for t in sys.argv[1:]:
    d,tag=t.rsplit('/',1)
    out=[]
    for a,b in pairs:
        try:
            A=lum(f'{d}/{tag}-f{a}.png'); B=lum(f'{d}/{tag}-f{b}.png')
        except Exception as e:
            out.append('  -- '); continue
        if m is None:
            h,w=A.shape; y,x=np.mgrid[0:h,0:w]; rr=np.hypot(x-cx,y-cy); m=(rr>=r0)&(rr<=r1)
        out.append(f'{np.abs(B-A)[m].mean():5.2f}')
    print(f'{tag:6s}',' '.join(out))
print('pairs ',' '.join(f'{b:5d}' for a,b in pairs))

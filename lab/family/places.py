# places.py: the three places of FRI's ball and its rim on a Desktop still, by a NAMED circle (the lead's term of Dec 8, 2026, 10:13 PM MT: every sheet names the circle it reads by).
# Use, from the repo's root: python3 lab/family/places.py <still under out/work/stills, or 'approved'>[@cx,cy,r] ...
# The circles: the picture (751.1, 1181.2) r 53.3; a tree at frame 600 (744.4, 1180.2) r 55.8 (r 53.3 where the ball stands at 0.955, the lead's (4) of 9:28 PM MT). The tools' own: (744.5, 1180) r 54 at frame 600.
# The places: the centre, 0.30 of the radius to the left, 0.30 down and right (on the diagonal); each a 3 by 3 mean. The rim: the mean of the ring 53 to 60 px and of 60 to 80 px from the centre, for a 53.3 px ball.
import sys, numpy as np
from PIL import Image
sys.path.insert(0,__file__.rsplit('/',1)[0]); import rays
CIRCLE={'approved':(751.1,1181.2,53.3),'tree':(744.4,1180.2,55.8)}
PL=[('centre',0,0,0),('left 0.30',-1,0,0.30),('down-right 0.30',1,1,0.30)]
def read(path,circ):
    a=np.asarray(Image.open(path).convert('RGB')).astype(float); cx,cy,r=circ; out=[]
    for n,dx,dy,s in PL:
        k=max(np.hypot(dx,dy),1); x=int(round(cx+dx/k*s*r)); y=int(round(cy+dy/k*s*r)); out.append(a[y-1:y+2,x-1:x+2].reshape(-1,3).mean(axis=0))
    yy,xx=np.mgrid[0:a.shape[0],0:a.shape[1]]; d=np.hypot(xx-cx,yy-cy); k=r/53.3
    return out, a[(d>=53*k)&(d<60*k)].mean(0), a[(d>=60*k)&(d<80*k)].mean(0)
if __name__=='__main__':
    f=lambda v:'(%3.0f,%3.0f,%3.0f)'%tuple(v); t=read(rays.AP['desktop'],CIRCLE['approved'])[0]
    for nm in sys.argv[1:]:
        name,*c=nm.split('@'); circ=tuple(float(x) for x in c[0].split(',')) if c else CIRCLE['approved' if name=='approved' else 'tree']
        v,ring,out=read(rays.src('desktop',name),circ)
        print(f"{name:18s} circle ({circ[0]:.1f}, {circ[1]:.1f}) r {circ[2]:.1f}: "+' | '.join(f(x) for x in v)+'  off the picture '+' '.join('%.1f'%np.abs(a-b).mean() for a,b in zip(v,t))+'  rim '+f(ring)+' rays '+f(out))

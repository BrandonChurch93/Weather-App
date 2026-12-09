# profile.py: the row sun's body beside the picture's, after the lead's measure of Dec 8, 2026, 8:18 PM MT (its /tmp/sunkit/sun-profile.py is on the lead's disk; this is written from its words).
# A circle fitted through the ball's outer edge (the amber, R-B > 45), then the mean R,G,B of a 3 by 3 box at shares of the radius along eight directions.
# Use, from the repo's root: python3 lab/family/profile.py [fit] approved <still.png> [<still.png> ...]   (Desktop, FRI; the picture is references/approved/screens/desktop/... 01 Now)
import sys, os, numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import rays
SH=[0,0.15,0.30,0.45,0.60,0.75,0.85]
DIRS=[('up',0,-1),('up-right',1,-1),('right',1,0),('down-right',1,1),('down',0,1),('down-left',-1,1),('left',-1,0),('up-left',-1,-1)]
def circle(path,layout='desktop',day='FRI'):
    a=np.asarray(Image.open(path).convert('RGB')).astype(float); cx,cy=rays.C[layout][day]; h=150 if layout!='iphone' else 90
    b=a[cy-h:cy+h,cx-h:cx+h]; m=(b[...,0]-b[...,2])>45; yy,xx=np.mgrid[0:2*h,0:2*h]; mx=xx[m].mean(); my=yy[m].mean(); n=720; t=2*np.pi*np.arange(n)/n; rr=np.arange(0,h*0.9,0.5)
    for _ in range(3):
        px=np.clip((mx+np.outer(np.cos(t),rr)).round().astype(int),0,2*h-1); py=np.clip((my+np.outer(np.sin(t),rr)).round().astype(int),0,2*h-1)
        am=m[py,px]; last=np.array([rr[np.where(row)[0][-1]] if row.any() else 0 for row in am]); ok=np.abs(last-np.median(last))<0.1*np.median(last)
        ex=mx+last*np.cos(t); ey=my+last*np.sin(t); M=np.c_[2*ex[ok],2*ey[ok],np.ones(ok.sum())]; sol=np.linalg.lstsq(M,ex[ok]**2+ey[ok]**2,rcond=None)[0]; mx,my=sol[0],sol[1]
    r=float(np.sqrt(sol[2]+mx*mx+my*my)); return a,cx-h+mx,cy-h+my,r
# The lead's own circles (its mail of Dec 8, 2026, 8:18 PM MT), used by default so the table is the lead's to the level: with them fam50-desktop reads the lead's 49.0 (MEASURED 8:50 PM MT).
# A still whose sun has moved or changed size is read with `fit` instead (this file's own circle; it reads the picture's radius 57.1 where the lead's reads 53.3, so the two are not mixed in one table).
LEAD={'approved':(751.1,1181.2,53.3),'tree':(744.4,1180.2,55.8)}
def table(path,layout='desktop',day='FRI',given=None):
    if given: a=np.asarray(Image.open(path).convert('RGB')).astype(float); cx,cy,r=given
    else: a,cx,cy,r=circle(path,layout,day)
    out={}
    for name,dx,dy in DIRS:
        k=np.hypot(dx,dy); row=[]
        for s in SH:
            x=int(round(cx+dx/k*s*r)); y=int(round(cy+dy/k*s*r)); row.append(a[y-1:y+2,x-1:x+2].reshape(-1,3).mean(axis=0))
        out[name]=np.array(row)
    return out,(cx,cy,r)
if __name__=='__main__':
    fit='fit' in sys.argv[1:]; names=[n for n in sys.argv[1:] if n!='fit']; ref=None
    for nm in names:
        path=rays.AP['desktop'] if nm=='approved' else nm
        t,(cx,cy,r)=table(path,given=None if fit else LEAD['approved' if nm=='approved' else 'tree']); print(f"{nm}: centre ({cx:.1f}, {cy:.1f}) radius {r:.1f}")
        for name,_,_ in DIRS: print(f"  {name:10s} "+' '.join('(%3.0f,%3.0f,%3.0f)'%tuple(v) for v in t[name]))
        if ref is None: ref=t
        else:
            per={name:float(np.abs(t[name]-ref[name]).mean()) for name,_,_ in DIRS}
            print(f"  mean difference a channel against the first: {np.mean(list(per.values())):.1f}; by direction (worst {max(per.values()):.0f}): "+', '.join(f"{k} {v:.0f}" for k,v in per.items()))

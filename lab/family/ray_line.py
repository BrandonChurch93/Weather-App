# ray_line.py: the picture's ray read ACROSS its width (the lead's order of Dec 9, 2026, 4:20 AM MT, item 3): the bright lines, the darker place between them, the sea just outside.
# Use, from the repo's root: python3 lab/family/ray_line.py desktop|ipad|iphone [<our still.png> <middle x> <middle y> <ball px> <tips px>] [u ...]   (u: the share of the seen way out, from 1.04 of the ball's outline to the tips; unsaid 0.35 0.5 0.65)
# The week row's lone sun (FRI) on the approved Now page, at 1 to 1, or on a still of ours. The twelve rays' ways out: how far the colour stands off its ground (the median of a 41 px
# window, summed over the channels), summed on nine circles from 0.3 to 0.7 of the seen way out and smoothed over 6 degrees; the twelve highest tops at least 18 degrees apart. Through each middle one straight cut ACROSS the ray, 14 px to each side, read every quarter pixel (bilinear). On a cut: the sea is the median of the two ends (the
# outer 4 px of each); the ray runs from the first to the last place, within 10 px of the middle (8.5 on iPad, 7 on iPhone), that stands above the sea by a quarter of the highest rise (two lines with a dim middle are one ray); an edge's line is the highest place in that edge's 40% of the ray,
# its width where it stands above half way from the middle's lowest to its peak; the middle is the lowest place between the two lines, its colour the mean of 1 px about it.
# A side is named by the way its edge FACES on the screen (the outward normal of that edge, degrees, 0 right, 90 down, 270 up).
import sys, glob, numpy as np
from PIL import Image
from scipy import ndimage as nd
P={'desktop':(glob.glob('references/approved/screens/desktop/*01 Now*')[0],(752.0,1184.3),56.25,90.8),'ipad':(glob.glob('references/approved/screens/ipad/*01 Now*')[0],(653.2,1338.9),41.75,67.8),'iphone':(glob.glob('references/approved/screens/iphone/*01 Now*')[0],(281.3,2039.9),31.0,53.5)}
def rays_at(A,cx,cy,R,tip,x0,y0):
    d=np.abs(A-np.stack([nd.median_filter(A[:,:,k],size=41) for k in range(3)],axis=2)).sum(axis=2); n=1440; th=np.arange(n)*2*np.pi/n; sc=np.zeros(n)
    for u in np.linspace(0.3,0.7,9):
        r=R*1.04+u*(tip-R*1.04); sc+=nd.map_coordinates(d,[cy-y0+r*np.sin(th),cx-x0+r*np.cos(th)],order=1)
    sc=nd.uniform_filter1d(sc,size=24,mode='wrap'); out=[]
    for i in np.argsort(-sc):
        if sc[i]>=sc[(i-1)%n] and sc[i]>=sc[(i+1)%n] and all(min(abs(i-j),n-abs(i-j))>72 for j in out): out.append(i)
        if len(out)==12: break
    return sorted(th[i] for i in out)
def col(v): return '(%d,%d,%d)'%tuple(int(round(t)) for t in v)
def read(layout,u,say=True,ours=None):
    f,(cx,cy),R,tip=ours or P[layout]; a=np.asarray(Image.open(f).convert('RGB')).astype(float)
    h=int(tip*1.6); x0=int(cx)-h; y0=int(cy)-h; L=a[y0:y0+2*h,x0:x0+2*h].mean(2)
    r=R*1.04+u*(tip-R*1.04); out=[]
    for t in rays_at(a[y0:y0+2*h,x0:x0+2*h],cx,cy,R,tip,x0,y0):
        s=np.arange(-14,14.01,0.25); tx,ty=-np.sin(t),np.cos(t)
        c=np.stack([nd.map_coordinates(a[:,:,k],[cy+r*np.sin(t)+s*ty,cx+r*np.cos(t)+s*tx],order=1) for k in range(3)],axis=1); l=c.mean(axis=1)
        ends=np.concatenate([c[:16],c[-16:]]); sea=np.median(ends,axis=0); sl=sea.mean()
        reach={'desktop':10,'ipad':8.5,'iphone':7}[layout]; inside=np.abs(s)<=reach
        on=(l>sl+0.25*(l[inside].max()-sl))&inside; idx=np.where(on)[0]; a0,a1=idx[0],idx[-1]; w=(a1-a0+1)/4
        if w<3: continue
        k=max(int((a1-a0)*0.4),1); p0=a0+int(l[a0:a0+k+1].argmax()); p1=a1-k+int(l[a1-k:a1+1].argmax())
        lo=p0+int(l[p0:p1+1].argmin()); mcol=c[max(lo-2,0):lo+3].mean(axis=0)
        def line(p):
            half=l>=(l[p]+l[lo])/2; lb,_=nd.label(half); q=lb==lb[p]; return q.sum()/4, c[q].mean(axis=0)
        w0,m0=line(p0); w1,m1=line(p1)
        # the first edge faces against the cut's way (-tangent), the last with it
        f0=np.degrees(np.arctan2(-ty,-tx))%360; f1=np.degrees(np.arctan2(ty,tx))%360
        out.append(dict(deg=np.degrees(t),w=w,sea=sea,first=(c[p0],m0,w0,f0),last=(c[p1],m1,w1,f1),mid=mcol,whole=c[a0:a1+1].mean(axis=0),between=(p1-p0)/4))
        if say:
            o=out[-1]; print(f'  ray {o["deg"]:5.0f} deg: {w:4.1f} px wide | edge facing {f0:3.0f}: peak {col(c[p0])}, line {col(m0)} {w0:3.1f} px | middle {col(mcol)} | edge facing {f1:3.0f}: peak {col(c[p1])}, line {col(m1)} {w1:3.1f} px | peaks {o["between"]:4.1f} px apart | sea {col(sea)}')
    return r,out
if __name__=='__main__':
    layout=sys.argv[1]; ours=None; rest=sys.argv[2:]
    if rest and rest[0].endswith('.png'): ours=(rest[0],(float(rest[1]),float(rest[2])),float(rest[3]),float(rest[4])); rest=rest[5:]
    us=[float(v) for v in rest] or [0.35,0.5,0.65]; every=[]
    for u in us:
        r,rs=read(layout,u,say=len(us)==1,ours=ours); every+=rs
        print(f'{layout} u {u:.2f} (circle {r:.1f} px): {len(rs)} rays')
    med=lambda vs: np.median(np.array(vs),axis=0)
    hi=[(o['first'] if o['first'][0].mean()>=o['last'][0].mean() else o['last']) for o in every]; lw=[(o['last'] if o['first'][0].mean()>=o['last'][0].mean() else o['first']) for o in every]
    v=np.array([[np.cos(np.radians(q[3])),np.sin(np.radians(q[3]))] for q in hi]).mean(axis=0)
    print(f'{layout}, {len(every)} cuts over u {us}: MEDIANS')
    print(f'  the ray {med([o["w"] for o in every]):.1f} px wide; the two peaks {med([o["between"] for o in every]):.1f} px apart')
    print(f'  the brighter line: peak {col(med([q[0] for q in hi]))}, mean over its width {col(med([q[1] for q in hi]))}, {med([q[2] for q in hi]):.1f} px wide')
    print(f'  the other edge\'s line: peak {col(med([q[0] for q in lw]))}, mean over its width {col(med([q[1] for q in lw]))}, {med([q[2] for q in lw]):.1f} px wide')
    print(f'  the middle between them {col(med([o["mid"] for o in every]))}; the whole ray\'s mean {col(med([o["whole"] for o in every]))}; the sea just outside {col(med([o["sea"] for o in every]))}')
    print(f'  the brighter edge faces, as a mean way, {np.degrees(np.arctan2(v[1],v[0]))%360:.0f} deg (0 right, 90 down, 270 up), with a steadiness of {np.hypot(*v):.2f} (1: every ray the same way, 0: no way); per ray: '+' '.join(f'{o["deg"]:.0f}:{(o["first"] if o["first"][0].mean()>=o["last"][0].mean() else o["last"])[3]:.0f}' for o in every[:12]))

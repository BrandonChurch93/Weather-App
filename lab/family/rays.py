# rays.py: the rays' reach in ball radii on the row's lone sun (FRI). One ruler for the picture, the head and a tree.
# Use, from the repo's root: python3 lab/family/rays.py <T> approved <still's name under out/work/stills, @ for the layout> ...   (T: 10 to 24 levels; they agree within 1 px)
# (Dec 8, 2026: the 7:01 PM MT ruler was typed inline and not kept; this one is written down and read every column again. The lead's word of 7:31 PM MT: kept under lab/.)
# ball: the centre is the amber mass's own middle (R-B > 45); the radius is the 25th percentile over 720 angles of the last amber pixel outward.
# rays: the pixels T levels lighter than their ground (the median of a 41 px window), joined to the ball in one piece; on each angle the farthest one;
#       the reach is the median of the K highest local tops (K = 12 on the picture's row, 14 on ours).
import sys, os, numpy as np
from PIL import Image
ROOT=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
A=ROOT+'/references/approved/screens/'
AP={'desktop':A+'desktop/Weather App - Desktop 01 Now - 2816x1584.png','ipad':A+'ipad/Weather App - iPad 01 Now - 2388x1668.png','iphone':A+'iphone/Weather App - iPhone 01 Now - 1179x2556.png'}
k=2816/1010
# The week row's days on the approved Now pages, in the still's own pixels (a day's icon stands about here; the sun's own middle is read from its amber).
DESK={'TODAY':(int(150*k),int(422*k)-20),'FRI':(int(267.5*k),int(425*k)-20),'SAT':(int(385*k),int(425*k)-20),'SUN':(int(502.5*k),int(425*k)-20),'MON':(int(620*k),int(425*k)-20),'TUE':(int(738*k),int(422*k)-20),'WED':(int(855*k),int(425*k)-20)}
IPAD={'TODAY':(382,1340),'FRI':(654,1340),'SAT':(920,1350),'SUN':(1196,1340),'MON':(1470,1340),'TUE':(1740,1340),'WED':(2020,1350)}
IPH={'TODAY':(118,2042),'FRI':(279,2042),'SAT':(440,2050),'SUN':(600,2042),'MON':(762,2042),'TUE':(920,2042),'WED':(1085,2050)}
C={'desktop':DESK,'ipad':IPAD,'iphone':IPH}
def src(layout,name): return AP[layout] if name=='approved' else (name if name.endswith('.png') else ROOT+'/out/work/stills/'+name+'.png')
from scipy import ndimage as nd
def read(layout,name,K,day='FRI',T=14,fit=True):
    a=np.asarray(Image.open(src(layout,name)).convert('RGB')).astype(float)
    cx,cy=C[layout][day]; h=150 if layout!='iphone' else 90
    b=a[cy-h:cy+h,cx-h:cx+h]; rb=b[...,0]-b[...,2]
    yy,xx=np.mgrid[0:2*h,0:2*h]; m=rb>45
    mx=xx[m].mean(); my=yy[m].mean(); n=720
    r=np.hypot(xx-mx,yy-my); th=np.arctan2(yy-my,xx-mx)
    rr=np.arange(0,h*0.9,0.5); t=2*np.pi*np.arange(n)/n
    px=np.clip((mx+np.outer(np.cos(t),rr)).round().astype(int),0,2*h-1); py=np.clip((my+np.outer(np.sin(t),rr)).round().astype(int),0,2*h-1)
    am=m[py,px]; last=np.array([rr[np.where(row)[0][-1]] if row.any() else 0 for row in am]); rball=np.percentile(last,25)
    if fit:
        # The amber's mass sits off the ball's middle where the ball is lit on one side: a circle is laid through the amber's outer edge (the angles within a tenth of the median), twice.
        for _ in range(2):
            ex=mx+last*np.cos(t); ey=my+last*np.sin(t); ok=np.abs(last-np.median(last))<0.1*np.median(last)
            M=np.c_[2*ex[ok],2*ey[ok],np.ones(ok.sum())]; sol=np.linalg.lstsq(M,ex[ok]**2+ey[ok]**2,rcond=None)[0]; mx,my=sol[0],sol[1]
            px=np.clip((mx+np.outer(np.cos(t),rr)).round().astype(int),0,2*h-1); py=np.clip((my+np.outer(np.sin(t),rr)).round().astype(int),0,2*h-1)
            am=m[py,px]; last=np.array([rr[np.where(row)[0][-1]] if row.any() else 0 for row in am])
        rball=np.median(last[np.abs(last-np.median(last))<0.1*np.median(last)]); r=np.hypot(xx-mx,yy-my); th=np.arctan2(yy-my,xx-mx)
    lum=b.max(axis=2); w=41 if layout!='iphone' else 25
    g=nd.median_filter(np.where(r<rball*1.02,np.median(lum[(r>rball*1.3)&(r<rball*2.3)]),lum),size=w,mode='nearest')
    mask=((lum-g)>T)|(r<rball*1.02); mask&=r<2.4*rball
    lab,_=nd.label(mask,structure=np.ones((3,3))); piece=lab==lab[int(round(my)),int(round(mx))]
    idx=((th+np.pi)/(2*np.pi)*n).astype(int)%n; tip=np.zeros(n)
    np.maximum.at(tip,idx[piece],r[piece])
    s=max(2,n//(K*3))
    tops=sorted(tip[i] for i in range(n) if tip[i]>rball*1.1 and tip[i]==max(tip[(i+k)%n] for k in range(-s,s+1)))[-K:]
    return rball,float(np.median(tops)),tops
if __name__=='__main__':
    T=int(sys.argv[1])
    for layout in ('desktop','ipad','iphone'):
        out=[]
        for name in sys.argv[2:]:
            nm=name.replace('@',layout); K=12 if nm=='approved' else 14
            try: b,t,tp=read(layout,nm,K,T=T); out.append(f"{nm} ball {b:.1f} tips {t:.1f} = {t/b:.2f} r [{len(tp)}: {min(tp):.0f}..{max(tp):.0f}]")
            except Exception as e: out.append(f"{nm} ERR {e}")
        print(layout,' | '.join(out))

# tube7.py: D447 item 4, read-only. The iPad ring's tube across its width, the picture (approved iPad 01) and ours (main at rest, /tmp/s110/seat/sun1-a0.png), the same device px of both.
# A cut runs from the ring's middle (1192.1, 739.1) outward at a named angle (degrees, counter-clockwise from the right, y up), r 330 to 400 px; each px the median of three cuts 0.3 degrees apart.
# The ground: the median of the cut's first 8 and last 8 px. The tube's own span on each is READ BY EYE from the printed luma of the cut (its two edge lines; the sea's waves and a stray drop defeat a threshold) and handed in:
# an argument is <degrees>:<picture's inner r>-<outer r>,<ours inner r>-<outer r>. Seven points evenly from its outer edge to its inner edge, each one px of the cut. tube7sheet.py draws the sheet from the same reads.
import sys
from PIL import Image
import numpy as np
A='/home/user/workspace/Weather-App/references/approved/screens/ipad/Weather App - iPad 01 Now - 2388x1668.png'
S={'picture':np.asarray(Image.open(A).convert('RGB')).astype(float),'ours':np.asarray(Image.open('/tmp/s110/seat/sun1-a0.png').convert('RGB')).astype(float)}
cx,cy=1192.1,739.1; r=np.arange(330,401)
lum=lambda p:0.2126*p[...,0]+0.7152*p[...,1]+0.0722*p[...,2]
for arg in sys.argv[1:]:
    deg=float(arg.split(':')[0]); spans=dict(zip(S,[tuple(int(v) for v in t.split('-')) for t in arg.split(':')[1].split(',')]))
    for name,a in S.items():
        cuts=[]
        for d in (-0.3,0,0.3):
            t=np.radians(deg+d); xs=(cx+r*np.cos(t)).round().astype(int); ys=(cy-r*np.sin(t)).round().astype(int); cuts.append(a[ys,xs])
        px=np.median(np.array(cuts),axis=0); l=lum(px)
        g=np.median(np.concatenate([px[:8],px[-8:]]),axis=0); gl=lum(g)
        i0,i1=spans[name][0]-r[0],spans[name][1]-r[0]
        print('%s at %g deg: span r %d to %d (%d px wide); ground %3d %3d %3d luma %3d'%(name,deg,r[i0],r[i1],i1-i0+1,g[0],g[1],g[2],gl))
        print('   luma a px, inner (r %d) to outer (r %d): %s'%(r[0],r[-1],' '.join('%d'%v for v in l)))
        for k in range(7):
            j=int(round(i1-(i1-i0)*k/6)); p=px[j]
            print('   point %d of 7 (%s) r %d: %3d %3d %3d luma %3d (%+d of the ground)'%(k+1,'outer edge' if k==0 else 'inner edge' if k==6 else 'middle' if k==3 else '',r[j],p[0],p[1],p[2],l[j],l[j]-gl))
        seg=l[i0:i1+1]-gl; print('   inside the span: darker than the ground by over 8: %d %%; within 8: %d %%; brighter by over 8: %d %%; darkest %+d, brightest %+d'%(100*np.mean(seg<-8),100*np.mean(np.abs(seg)<=8),100*np.mean(seg>8),seg.min(),seg.max()))

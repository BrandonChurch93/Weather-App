# step.py: the outer line across the join, the union against the neck, MEASURED the same way on the same box (1335,392 64x48, device px).
# The union's cells are read back from the pushed close sheet (12x nearest, so one px per 12x12 block); the neck's from the held stills.
# At each angle about the ring's middle (1194,744) from 57 to 63.5 degrees by 0.25 (1.67 px along the line), kept where the whole walk from r 391 to 370 lies in the box: the radius where the luma, walked from outside in, first reaches half way
# between the ground (median of the walk's first 3 samples) and the line's peak (max of the next 8 px), to a tenth of a px. Printed: the line's level (median of the first and last 4 angles kept),
# the deepest dip under it, the largest change between neighbours, and the largest change of that change (a ledge shows there; a round dip does not).
import numpy as np
from PIL import Image
lum=lambda a:0.2126*a[...,0]+0.7152*a[...,1]+0.0722*a[...,2]
OLD=Image.open('/home/user/workspace/Weather-App/out/looks/small/lab-353-D442-union-ipad-rain-close-box64x48-12x.png').convert('RGB')
def old(k):
    r,c=divmod(k,4); ox=8+c*776; oy=32+r*598
    return np.asarray(OLD.crop((ox,oy,ox+768,oy+576)).resize((64,48),Image.NEAREST)).astype(float)
def new(n): return np.asarray(Image.open('/tmp/s110/seat/neck-%s.png'%n).convert('RGB').crop((1335,392,1399,440))).astype(float)
def line(a):
    l2=lum(a); degs=np.arange(57,63.51,0.25); e=[]
    for dg in degs:
        t=np.radians(dg); rs=np.arange(391,370,-0.25); xs=1194+rs*np.cos(t)-1335; ys=744-rs*np.sin(t)-392
        ok=(xs>=0)&(xs<63)&(ys>=0)&(ys<47); rr=rs
        if not ok.all(): e.append(np.nan); continue
        x0=np.floor(xs).astype(int); y0=np.floor(ys).astype(int); fx=xs-x0; fy=ys-y0
        l=l2[y0,x0]*(1-fx)*(1-fy)+l2[y0,x0+1]*fx*(1-fy)+l2[y0+1,x0]*(1-fx)*fy+l2[y0+1,x0+1]*fx*fy
        g=np.median(l[:12]); i=np.argmax(l>g+12); pk=l[i:i+32].max(); half=(g+pk)/2; j=np.argmax(l>=half)
        e.append(rr[j-1]+(half-l[j-1])/(l[j]-l[j-1])*(rr[j]-rr[j-1]) if j>0 else np.nan)
    e=np.array(e); keep=~np.isnan(e); degs=degs[keep]; e=e[keep]; base=np.median(np.concatenate([e[:4],e[-4:]])); d=np.diff(e); dd=np.diff(d)
    return '%.2f to %.2f deg, level r %.1f, deepest dip %.1f px at %.2f deg, largest change between neighbours %.1f px at %.2f deg, largest change of the change %.1f px'%(degs[0],degs[-1],base,base-np.nanmin(e),degs[np.nanargmin(e)],np.nanmax(np.abs(d)),degs[np.nanargmax(np.abs(d))],np.nanmax(np.abs(dd)))
for cap,k,n in [('223.5',2,'s223_5'),('224',3,'s224'),('224.25',None,'s224_25'),('224.75',4,'s224_75'),('225.5',5,'s225_5'),('one place',6,'s226_0625')]:
    print('step %s'%cap)
    if k is not None: print('   union: '+line(old(k)))
    print('   neck:  '+line(new(n)))

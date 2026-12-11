# outline.py: the tube's outline across the join, MEASURED on the held stills: at each angle about the ring's middle (found here by a fit to the outline away from the join) the radius where the luma
# crosses half way between the ground outside and the outer line's peak (outer side), and the same from inside (inner side), to a tenth of a px by a straight line between px. Printed: the deepest dip
# of each side against its own level away from the join, and the largest change of the outline between neighbours 0.25 degrees apart (a step shows as a large change; a soft dip as small ones).
import sys
import numpy as np
from PIL import Image
lum=lambda a:0.2126*a[...,0]+0.7152*a[...,1]+0.0722*a[...,2]
def edge(l,rs,outer):
    # l: luma along r (inner to outer). outer: walk from outside in; the ground is the mean of the far 4 px, the peak the max within the first 10 px of the line
    if outer: l=l[::-1]; rs=rs[::-1]
    g=l[:4].mean(); i=np.argmax(l>g+12) if (l>g+12).any() else None
    if i is None: return np.nan
    pk=l[i:i+8].max(); half=(g+pk)/2; j=np.argmax(l>=half)
    if j==0: return rs[0]
    t=(half-l[j-1])/(l[j]-l[j-1]); return rs[j-1]+t*(rs[j]-rs[j-1])
for path in sys.argv[1:]:
    a=lum(np.asarray(Image.open(path).convert('RGB')).astype(float)); cx,cy=1194.0,744.0
    degs=np.arange(52,74.01,0.25); out=[]; inn=[]
    for dg in degs:
        t=np.radians(dg); rs=np.arange(352,412,0.5); xs=cx+rs*np.cos(t); ys=cy-rs*np.sin(t)
        x0=np.floor(xs).astype(int); y0=np.floor(ys).astype(int); fx=xs-x0; fy=ys-y0
        l=a[y0,x0]*(1-fx)*(1-fy)+a[y0,x0+1]*fx*(1-fy)+a[y0+1,x0]*(1-fx)*fy+a[y0+1,x0+1]*fx*fy
        out.append(edge(l,rs,True)); inn.append(edge(l,rs,False))
    out=np.array(out); inn=np.array(inn)
    def say(name,e,sign):
        base=np.nanmedian(np.concatenate([e[:16],e[-16:]])); dev=(e-base)*sign   # + : outward of its level
        k=np.nanargmin(dev); st=np.abs(np.diff(e)); ks=np.nanargmax(st)
        return '%s level r %.1f, deepest dip %.1f px at %.2f deg, largest change between neighbours %.1f px at %.2f deg, px under its level by over 0.5: %d of %d'%(name,base,-dev[k],degs[k],st[ks],degs[ks],int(np.nansum(dev<-0.5)),len(e))
    print(path.split('/')[-1]); print('   '+say('outer line:',out,1)); print('   '+say('inner line:',inn,-1))

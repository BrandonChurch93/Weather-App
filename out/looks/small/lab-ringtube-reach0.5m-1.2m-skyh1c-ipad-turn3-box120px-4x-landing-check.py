# landing.py: D450 (2) item 3, a check of the reckoning by the still itself (read only): for each of the seven points of a cut, where the glass's small-solid path lands the leaving sight
# (shaders.ts lines 78 to 98: a ball of the tube's radius, index 1.52, the sight landed `reach` on and read from the frame behind there), and the still's own colour at that place (median of 9 by 9 px),
# beside what the tube shows at the point. Ring's distance 3.0 m, focal 1433 page px, axis at the frame's middle column and the horizon's row 471 (pitch 0). Device px are page px doubled.
import sys
import numpy as np
from PIL import Image
n=1.52; d=3.0; f=1433.0; ax,ay=597.0,471.0; cx,cy=1192.1/2,739.1/2
lum=lambda p:0.2126*p[0]+0.7152*p[1]+0.0722*p[2]
for arg in sys.argv[1:]:
    L=float(arg.split('=')[0]); a=np.asarray(Image.open(arg.split('=')[1]).convert('RGB')).astype(float); print('reach %g m'%L)
    for deg,(i0,i1) in ((255,(352,379)),(285,(352,379)),(75,(352,377))):
        t=np.radians(deg); mid=(i0+i1)/2; half=(i1-i0)/2
        for k in range(7):
            r=int(round(i1-(i1-i0)*k/6)); b=max(-0.999,min(0.999,(r-mid)/half))   # +: the outer side
            dev=2*(np.arcsin(abs(b))-np.arcsin(abs(b)/n)); u=np.array([-np.cos(t),np.sin(t)])*np.sign(b)  # page: toward the ring's middle for the outer side (y down)
            p=np.array([cx+r/2*np.cos(t),cy-r/2*np.sin(t)]); q=np.array([ax,ay])+((p-np.array([ax,ay]))*d+f*L*np.sin(dev)*u)/(d+L*np.cos(dev))
            X,Y=int(round(2*q[0])),int(round(2*q[1])); x,y=int(round(2*p[0])),int(round(2*p[1]))
            shown=np.median(a[y-1:y+2,x-1:x+2].reshape(-1,3),axis=0)
            if 4<=X<a.shape[1]-5 and 4<=Y<a.shape[0]-5: at=np.median(a[Y-4:Y+5,X-4:X+5].reshape(-1,3),axis=0); land='%3d %3d %3d (luma %3d)'%(at[0],at[1],at[2],lum(at))
            else: land='out of the frame'
            print('  %3d deg r %d (%+.2f of the radius): turn %4.1f deg, lands at device %5d,%5d, %+5.1f deg from the line: the still there %s | the tube shows %3d %3d %3d (luma %3d)'%(deg,r,b,np.degrees(dev),X,Y,np.degrees(np.arctan((ay-q[1])/f)),land,shown[0],shown[1],shown[2],lum(shown)))

# The mass's three regions (left third, middle, right third of the sculpture's box), inside the fitted lobes' mask of
# mask-measure.py: mean colour, luma (0.2126 R + 0.7152 G + 0.0722 B of the 8-bit values) and blue over red, for the
# approved picture and ours, on Desktop 01 (box x 898..1790, y 244..788) or on the close-up (`diag=closeup&ui=0`
# against the approved showcase; the glass's box there by eye, x 810..2126, y 178..960, the same for both).
# iPad 01 (2388x1668) and iPhone 01 (1179x2556): the glass's box by eye off a 100 px grid, within about 10 px, the
# same for the picture and ours (x 900..1478, y 497..850; x 300..878, y 1130..1483).
# usage, from the repo's root: python3 lab/vapour/thirds-measure.py d01|close|ipad|iphone <png of the whole frame> ...
import sys
from PIL import Image
import numpy as np
L=[[0.41660562720637145,0.34927208653349834,0.2100550025534701],[0.683342138385381,0.4462921105705811,0.1633761130971434],[0.14153360005301782,0.6819121689463538,0.14170377156384886],[0.8633892834312126,0.6957721723802227,0.13670246197924243],[0.3082439195398988,0.7234921792479605,0.16671031948688103],[0.6916776543597252,0.7234921792479605,0.1633761130971434],[0.49996078694981205,0.6541921620786157,0.1967181769945196],[0.44994769110374766,0.5433121346076639,0.18338135143556913]]
which=sys.argv[1]
A,box={'d01':('references/approved/screens/desktop/Weather App - Desktop 01 Now - 2816x1584.png',(898,1790,244,788)),'close':('references/approved/showcases/Weather App - Showcase Rain With a Rainbow - 2816x1584.jpg',(810,2126,178,960)),
  'ipad':('references/approved/screens/ipad/Weather App - iPad 01 Now - 2388x1668.png',(900,1478,497,850)),'iphone':('references/approved/screens/iphone/Weather App - iPhone 01 Now - 1179x2556.png',(300,878,1130,1483))}[which]
x0,x1,y0,y1=box; w=x1-x0; h=y1-y0
yy,xx=np.mgrid[0:h,0:w]; m=np.zeros((h,w),bool)
for fx,fy,fr in L: m|=((xx-fx*w)**2+(yy-fy*h)**2)<(fr*w*0.8)**2
def row(name,path):
    c=np.asarray(Image.open(path).convert('RGB')).astype(float)[y0:y1,x0:x1]
    out=[]
    for a,b in ((0,w//3),(w//3,2*w//3),(2*w//3,w)):
        t=c[m&(xx>=a)&(xx<b)].mean(0); out.append('%3d %3d %3d luma %5.1f b/r %.2f'%(t[0],t[1],t[2],0.2126*t[0]+0.7152*t[1]+0.0722*t[2],t[2]/max(t[0],1)))
    print('%-22s %s | left %s | middle %s | right %s'%(name,which,out[0],out[1],out[2]))
row('approved',A)
for p in sys.argv[2:]: row(p.split('/')[-1],p)

# The olive line of a row sun: the count of dim yellow-green pixels in the ring 0.80 to 1.03 r, whole and upper arc (FRI, Desktop f600). python3 lab/family/olive.py <still names>
import sys, numpy as np
from PIL import Image
S='/home/user/workspace/wa/out/work/stills/'
def olive(n,c=(744.4,1180.2,53.3)):
    a=np.asarray(Image.open(n).convert('RGB')).astype(float); yy,xx=np.mgrid[0:a.shape[0],0:a.shape[1]]; r=np.hypot(xx-c[0],yy-c[1]); m=(r>0.8*c[2])&(r<1.03*c[2])
    p=a[m]; o=(p[:,1]>0.78*p[:,0])&(p[:,2]<0.6*p[:,1])&(p[:,0]<215)&(p[:,0]>60); th=np.degrees(np.arctan2(-(yy[m]-c[1]),xx[m]-c[0]))
    up=o&(th>20)&(th<160); return 'olive px upper arc %d, all %d of %d; upper mean %s'%(up.sum(),o.sum(),m.sum(),p[up].mean(0).round(0) if up.any() else None)
if __name__=='__main__':
    print('picture',olive('/home/user/workspace/wa/references/approved/screens/desktop/Weather App - Desktop 01 Now - 2816x1584.png',(751.1,1181.2,53.3)))
    for n in sys.argv[1:]: print(n,olive(S+n+'.png'))

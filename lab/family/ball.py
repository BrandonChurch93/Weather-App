# The whole ball against the picture: mean difference of the three channels inside 0.9 r, both blurred 2 px, and by eight directions (FRI, Desktop f600). python3 lab/family/ball.py <still names>
import sys, numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
S='/home/user/workspace/wa/out/work/stills/'
P='/home/user/workspace/wa/references/approved/screens/desktop/Weather App - Desktop 01 Now - 2816x1584.png'
def patch(n,c,h=60):
    a=np.asarray(Image.open(n).convert('RGB')).astype(float); x,y=int(round(c[0])),int(round(c[1])); p=a[y-h:y+h+1,x-h:x+h+1]
    return np.stack([gaussian_filter(p[...,k],2.0) for k in range(3)],-1)
pp=patch(P,(751.1,1181.2)); yy,xx=np.mgrid[-60:61,-60:61]; r=np.hypot(xx,yy); th=(np.degrees(np.arctan2(-yy,xx))+360)%360; m=r<0.9*53.3
print('whole ball inside 0.9 r, blur 2 px: mean |diff| of the three channels; then eight directions E NE N NW W SW S SE; then mean colour')
print('picture'.ljust(14),'mean colour (%3.0f,%3.0f,%3.0f)'%tuple(pp[m].mean(0)))
for n in sys.argv[1:]:
    q=patch(S+n+'.png',(744.4,1180.2)); d=np.abs(q-pp).mean(-1)
    sec=[d[m&(np.abs(((th-a+180)%360)-180)<22.5)].mean() for a in range(0,360,45)]
    print(n.ljust(14),'%5.1f'%d[m].mean(),' '.join('%4.1f'%s for s in sec),'| (%3.0f,%3.0f,%3.0f)'%tuple(q[m].mean(0)))

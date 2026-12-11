# skyrows.py: D450 item 1, read only. The sky's and the near sea's colour at named heights over and under the horizon, ours (a still of the app at rest on iPad) and approved iPad 01, the same device px of both.
# Rows by the lead's reckoning, checked: focal 1433 page px (config/showcase.json camera.focalPx.ipad), pitch 0, horizon at page row 471 (MEASURED here: the luma's largest fall in the side strips is at device rows 937 to 947 of ours and 937 to 941 of the picture, page rows 469 to 474);
# row = 471 - 1433 * tan(degrees), doubled for the 2388 by 1668 still. Each read is the median colour of a box 21 rows high: over the lower arc (x 1100 to 1290), and to the left (x 300 to 700) and the right (x 1700 to 2100) of the ring.
import sys
from PIL import Image
import numpy as np
A='/home/user/workspace/Weather-App/references/approved/screens/ipad/Weather App - iPad 01 Now - 2388x1668.png'
S=[('picture',A)]+[(a.split('=')[0],a.split('=')[1]) for a in sys.argv[1:]]
lum=lambda p:0.2126*p[0]+0.7152*p[1]+0.0722*p[2]
for name,p in S:
    a=np.asarray(Image.open(p).convert('RGB')).astype(float); print(name)
    for deg in (15,10,6,3,1,-5,-10):
        row=int(round(2*(471-1433*np.tan(np.radians(deg))))); out=[]
        for x0,x1 in ((1100,1290),(300,700),(1700,2100)):
            m=np.median(a[row-10:row+11,x0:x1].reshape(-1,3),axis=0); out.append('%3d %3d %3d (luma %3d)'%(m[0],m[1],m[2],lum(m)))
        print('  %+3d deg, device row %4d: over the lower arc %s | left %s | right %s'%(deg,row,*out))

# The comb, as a number (ruling D109): how much the light changes over 2 to 4 px against how much it changes over
# 16 to 32 px, inside the lower left window of the body (whole Desktop frame, 2816x1584: x 1040..1300, y 500..720).
# Soft billows give a small share; combed strands and grain a large one. Fine: the luma blurred by 1 px less the luma
# blurred by 2 px; coarse: blurred by 8 px less blurred by 16 px; each as the root of its mean square in the window.
# usage, from the repo's root: python3 lab/vapour/comb-measure.py <png of the whole Desktop frame, 2816x1584> ...
import sys
from PIL import Image, ImageFilter
import numpy as np
A='references/approved/screens/desktop/Weather App - Desktop 01 Now - 2816x1584.png'
X0,X1,Y0,Y1=1040,1300,500,720; PAD=64
def row(name,path):
    im=Image.open(path).convert('L').crop((X0-PAD,Y0-PAD,X1+PAD,Y1+PAD))
    g=lambda r: np.asarray(im.filter(ImageFilter.GaussianBlur(r))).astype(float)[PAD:-PAD,PAD:-PAD]
    fine=g(1)-g(2); coarse=g(8)-g(16)
    rf=np.sqrt((fine**2).mean()); rc=np.sqrt((coarse**2).mean())
    print('%s | fine (2 to 4 px) %.2f levels | coarse (16 to 32 px) %.2f levels | fine over coarse %.3f | mean luma %.0f'%(name,rf,rc,rf/rc,g(0.01).mean()))
    return rf/rc
p=row('picture',A)
for q in sys.argv[1:]:
    r=row(q.split('/')[-1],q); print('   ours over the picture\'s: %.2f (within 20%%: %s)'%(r/p,'yes' if 0.8<=r/p<=1.2 else 'NO'))

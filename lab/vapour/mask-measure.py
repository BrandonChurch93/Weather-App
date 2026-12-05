# The vapour's fill inside ONE mask for the picture and ours: the fitted lobes' inside, each lobe's circle set in by the
# wall (0.2 of its radius), placed by the sculpture's box in px (x 898..1790, y 244..788). Which pixels count as vapour: see the two rules below. usage, from the repo's root: python3 lab/vapour/mask-measure.py <png of the whole Desktop frame, 2816x1584> ...
# The lobes: the eight fitted lobes of the big cloud as [middle x, middle y (shares of the box's width and height),
# radius (share of the box's width), depth], printed once from the sculpture's own fit.
import sys, json
from PIL import Image
import numpy as np
L=[[0.41660562720637145,0.34927208653349834,0.2100550025534701,-0.03500916709224502],[0.683342138385381,0.4462921105705811,0.1633761130971434,-0.03500916709224502],[0.14153360005301782,0.6819121689463538,0.14170377156384886,-0.010002619169212862],[0.8633892834312126,0.6957721723802227,0.13670246197924243,-0.010002619169212862],[0.3082439195398988,0.7234921792479605,0.16671031948688103,0.030007857507638583],[0.6916776543597252,0.7234921792479605,0.1633761130971434,0.025006547923032155],[0.49996078694981205,0.6541921620786157,0.1967181769945196,0.05001309584606431],[0.44994769110374766,0.5433121346076639,0.18338135143556913,-0.020005238338425723]]
x0,x1,y0,y1=898,1790,244,788; w=x1-x0; h=y1-y0
yy,xx=np.mgrid[0:h,0:w]; m=np.zeros((h,w),bool)
for fx,fy,fr,_ in L: m|=((xx-fx*w)**2+(yy-fy*h)**2)<(fr*w*0.8)**2
A='references/approved/screens/desktop/Weather App - Desktop 01 Now - 2816x1584.png'
# Two rules for "this pixel is vapour". The old one (through piece 5): mean of r,g,b over 125 and max-min under 70; it
# falls when the light falls. The new one (ruling D109) follows the mass: the level is set from the image's own body,
# half way between its clear glass (the 10th centile of the luma inside the mask) and its body (the 90th), and the
# same max-min under 70 keeps the glass's glints and the bow out.
def row(name,path):
    c=np.asarray(Image.open(path).convert('RGB')).astype(int)[y0:y1,x0:x1]; l=c.mean(2); flat=(c.max(2)-c.min(2))<70
    lo,hi=np.percentile(l[m],10),np.percentile(l[m],90); level=lo+0.5*(hi-lo)
    top=(yy<h//5); ur=(yy<h//2)&(xx>=w//2); ll=(yy>=h//2)&(xx<w//2)
    out=[]
    for rule,v in (('old rule',(l>125)&flat),('new rule (level %.0f)'%level,(l>level)&flat)):
        sh=lambda sel: 100*v[sel&m].mean()
        out.append('%s: share of mask %.1f%%, top fifth %.1f%%, upper right quarter %.1f%%, lower left quarter %.1f%%'%(rule,sh(m|True),sh(top),sh(ur),sh(ll)))
    th=[c[m&(xx>=a)&(xx<b)].mean(0) for a,b in ((0,w//3),(w//3,2*w//3),(2*w//3,w))]
    print('%s | mask %.1f%% of box | '%(name,100*m.mean())+' | '.join(out)+' | thirds '+' / '.join('%d %d %d'%tuple(t) for t in th))
row('picture',A)
for p in sys.argv[1:]: row(p.split('/')[-1],p)

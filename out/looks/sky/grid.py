# Sky of the look sample by degrees over the horizon: approved / main / yours, 0 to 255, mean of a small box.
# Stills: node tools/still.mjs --size <layout> --frame 600 --out <set>-<layout> (written to out/work/stills/), then
#   python3 out/looks/sky/grid.py <main-set> <yours-set>
# Degrees are taken with our own camera on both (horizon row and focal length of each layout's frame).
import sys, math
import numpy as np
from PIL import Image
A='references/approved/screens/'
L={'desktop':(A+'desktop/Weather App - Desktop 01 Now - 2816x1584.png',492/792,1046/792,[0.02,0.28,0.70,0.98]),
   'ipad':(A+'ipad/Weather App - iPad 01 Now - 2388x1668.png',471/834,1433/834,[0.015,0.20,0.62,0.985]),
   'iphone':(A+'iphone/Weather App - iPhone 01 Now - 1179x2556.png',498/852,890/852,[0.02,0.06,0.94,0.98])}
CLOSE=('desktop',[0.02,0.09,0.16,0.24],[1.0,3.0,6.0])
def px(im,x,y):
    H,W,_=im.shape; xi=int(round(x*(W-1))); yi=int(round(y*(H-1))); r=max(2,round(H*0.0075))
    p=im[max(0,yi-r):yi+r+1,max(0,xi-r):xi+r+1].reshape(-1,3).mean(0); return [int(round(v)) for v in p]
def load(p): return np.asarray(Image.open(p).convert('RGB')).astype(float)
ma,yo=sys.argv[1],sys.argv[2]
tot=0; inside={'main':0,'yours':0}
def block(name,layout,cols,degs):
    global tot
    path,h,f,_=L[layout]; a=load(path); m=load(f'out/work/stills/{ma}-{layout}.png'); y=load(f'out/work/stills/{yo}-{layout}.png')
    print(name)
    for d in degs:
        yy=h-math.tan(math.radians(d))*f
        if yy<0.006: continue
        for c in cols:
            pa,pm,py=px(a,c,yy),px(m,c,yy),px(y,c,yy); tot+=1
            for k,p in (('main',pm),('yours',py)):
                if max(abs(p[i]-pa[i]) for i in range(3))<=15: inside[k]+=1
            print(f'  {d:4.1f} deg up, x {c:.3f}: {pa[0]},{pa[1]},{pa[2]} / {pm[0]},{pm[1]},{pm[2]} / {py[0]},{py[1]},{py[2]}  (yours less approved {py[0]-pa[0]:+d},{py[1]-pa[1]:+d},{py[2]-pa[2]:+d})')
for lay in ('desktop','ipad','iphone'):
    top={'desktop':24,'ipad':17.5,'iphone':28}[lay]
    block(lay.upper()+' 01', lay, L[lay][3], [1.5,5,10,16,top])
block('CLOSE-UP, Desktop low left', *CLOSE)
print(f'points {tot}; within 15 a channel: main {inside["main"]}, yours {inside["yours"]}')

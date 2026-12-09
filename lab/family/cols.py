# Use, from the repo's root: python3 lab/family/cols.py <L> approved <still's name> ...   (L: the level a pixel must pass, 120 to 150; a sheet with the extents drawn goes to /tmp/colsee.jpg)
# cols.py: the week row's columns on Desktop: each icon's middle across against its plate's middle across, on the picture and on a still.
# plate: in its band of rows, the columns holding 3 or more pixels lighter than L; its extent is the outermost runs of 4 such columns. icon: the same in its own band.
import sys, os, numpy as np
from PIL import Image, ImageDraw
ROOT=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
A=ROOT+'/references/approved/screens/'
AP={'desktop':A+'desktop/Weather App - Desktop 01 Now - 2816x1584.png','ipad':A+'ipad/Weather App - iPad 01 Now - 2388x1668.png','iphone':A+'iphone/Weather App - iPhone 01 Now - 1179x2556.png'}
k=2816/1010
# The week row's days on the approved Now pages, in the still's own pixels (a day's icon stands about here; the sun's own middle is read from its amber).
DESK={'TODAY':(int(150*k),int(422*k)-20),'FRI':(int(267.5*k),int(425*k)-20),'SAT':(int(385*k),int(425*k)-20),'SUN':(int(502.5*k),int(425*k)-20),'MON':(int(620*k),int(425*k)-20),'TUE':(int(738*k),int(422*k)-20),'WED':(int(855*k),int(425*k)-20)}
IPAD={'TODAY':(382,1340),'FRI':(654,1340),'SAT':(920,1350),'SUN':(1196,1340),'MON':(1470,1340),'TUE':(1740,1340),'WED':(2020,1350)}
IPH={'TODAY':(118,2042),'FRI':(279,2042),'SAT':(440,2050),'SUN':(600,2042),'MON':(762,2042),'TUE':(920,2042),'WED':(1085,2050)}
C={'desktop':DESK,'ipad':IPAD,'iphone':IPH}
def src(layout,name): return AP[layout] if name=='approved' else (name if name.endswith('.png') else ROOT+'/out/work/stills/'+name+'.png')
def extent(a,cx,y0,y1,half,L,rows=3):
    b=a[y0:y1,cx-half:cx+half].astype(float).mean(axis=2); d=(b>L).sum(axis=0)>=rows
    run=np.convolve(d,np.ones(4),'same')>=4; k=np.where(run)[0]
    return (cx-half+k[0]-1,cx-half+k[-1]+2) if len(k) else (0,0)
def read(name,L=150,LP=150):
    a=np.asarray(Image.open(src('desktop',name)).convert('RGB')); out=[]
    for day,(cx,cy) in DESK.items():
        il,ir=extent(a,cx,cy-125,cy+50,150,L); pl,pr=extent(a,cx,cy+100,cy+150,163,LP)
        out.append((day,il,ir,pl,pr))
    return out
if __name__=='__main__':
    L=int(sys.argv[1]); o=[]
    for name in sys.argv[2:]:
        r=read(name,L,L); print(name); print('  '+' | '.join(f"{d} icon {(il+ir)/2:.0f} plate {(pl+pr)/2:.0f} off {(il+ir)/2-(pl+pr)/2:+.1f} (icon {ir-il}, plate {pr-pl})" for d,il,ir,pl,pr in r))
        im=Image.open(src('desktop',name)).convert('RGB'); dr=ImageDraw.Draw(im)
        for d,il,ir,pl,pr in r:
            cy=DESK[d][1]
            for x,c in ((il,(0,255,0)),(ir,(0,255,0))): dr.line((x,cy-125,x,cy+50),fill=c)
            for x,c in ((pl,(255,0,255)),(pr,(255,0,255))): dr.line((x,cy+100,x,cy+150),fill=c)
        o.append(im.crop((240,1020,2580,1340)).resize((1200,164),Image.LANCZOS))
    s=Image.new('RGB',(1200,164*len(o)))
    for i,c in enumerate(o): s.paste(c,(0,164*i))
    s.save('/tmp/colsee.jpg',quality=88)

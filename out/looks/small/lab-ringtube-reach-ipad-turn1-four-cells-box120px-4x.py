# tube4.py: D449 item 1. The iPad ring's tube across its width at three places, the picture (approved iPad 01) and the four lab cells of tube turn 1 (the tube's own landing distance 0.06 m as it stands, 0.5, 10, 100 m),
# the same device px of all. A cut runs from the ring's middle (1192.1, 739.1) outward at a named angle (degrees, counter-clockwise from the right, y up), r 330 to 400 px; each px the median of three cuts 0.3 degrees apart.
# The ground: the median of the cut's first 8 and last 8 px. The spans are those of the read of D447 item 4 (read by eye from the printed luma then; the tube's shape is not changed by the knob). Seven points, outer edge to inner edge.
# Prints the numbers and draws the sheet: each place a row, the picture and the four cells on the same 120 px box at 4 times, the cut marked outside the tube, the 7 points as swatches with luma less the ground.
import sys
from PIL import Image, ImageDraw, ImageFont
import numpy as np
A='/home/user/workspace/Weather-App/references/approved/screens/ipad/Weather App - iPad 01 Now - 2388x1668.png'
N=sys.argv[1] if len(sys.argv)>1 else 'tube1'
S=[('picture',A),('ours 0.06 m (as it stands)','/tmp/s110/seat/%s-t0.png'%N),('ours 0.5 m','/tmp/s110/seat/%s-t05.png'%N),('ours 10 m','/tmp/s110/seat/%s-t10.png'%N),('ours 100 m','/tmp/s110/seat/%s-t100.png'%N)]
I=[(n,Image.open(p).convert('RGB')) for n,p in S]
cx,cy=1192.1,739.1; R=np.arange(330,401)
places=[(255,(353,380),(352,379),'lower arc, between 7 AM and 6 AM'),(285,(357,383),(352,379),'lower arc, right of 6 AM'),(75,(360,387),(352,377),'upper arc')]
lum=lambda p:0.2126*p[...,0]+0.7152*p[...,1]+0.0722*p[...,2]
try: f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',13)
except Exception: f=ImageFont.load_default()
B,Z=120,4; CW=B*Z+8; RH=B*Z+96
sheet=Image.new('RGB',(5*CW+8,3*RH+26),(16,18,24)); d=ImageDraw.Draw(sheet)
d.text((8,5),"D449 item 1, lab, tube turn 1: the iPad ring's tube with its own landing distance at four values, beside approved iPad 01; the same 120 px box at 4x; magenta: the cut's line outside the tube; swatches: 7 points, outer edge to inner edge, luma less the ground under each",font=f,fill=(230,230,230))
for row,(deg,sp,so,word) in enumerate(places):
    t=np.radians(deg); mx,my=cx+366*np.cos(t),cy-366*np.sin(t); x0,y0=int(round(mx))-B//2,int(round(my))-B//2
    for col,(name,im) in enumerate(I):
        a=np.asarray(im).astype(float); cuts=[]
        for dd in (-0.3,0,0.3):
            tt=np.radians(deg+dd); xs=(cx+R*np.cos(tt)).round().astype(int); ys=(cy-R*np.sin(tt)).round().astype(int); cuts.append(a[ys,xs])
        px=np.median(np.array(cuts),axis=0); l=lum(px); g=np.median(np.concatenate([px[:8],px[-8:]]),axis=0); gl=lum(g)
        i0,i1=(sp if col==0 else so); j0,j1=i0-R[0],i1-R[0]
        pts=[int(round(j1-(j1-j0)*k/6)) for k in range(7)]
        seg=l[j0:j1+1]-gl; half=(j1-j0+1)//2
        # the tube's two halves: the outer half and the inner half of the span, the mean luma less the ground, and the mean colour
        outer=px[j1-half+1:j1+1].mean(axis=0); inner=px[j0:j0+half].mean(axis=0)
        print('%-27s %3d deg: ground %3d %3d %3d luma %3d | 7 points less ground: %s | outer half %3d %3d %3d (%+d) inner half %3d %3d %3d (%+d) | darker>8: %2d %% brighter>8: %2d %% darkest %+d brightest %+d'%(name,deg,g[0],g[1],g[2],gl,' '.join('%+4d'%(l[j]-gl) for j in pts),outer[0],outer[1],outer[2],lum(outer)-gl,inner[0],inner[1],inner[2],lum(inner)-gl,100*np.mean(seg<-8),100*np.mean(seg>8),seg.min(),seg.max()))
        X=8+col*CW; Y=24+row*RH
        d.text((X,Y),'%s at %d deg, %s'%(name,deg,word) if col==0 else '%s, box %d,%d, %d deg'%(name,x0,y0,deg),font=f,fill=(255,255,255))
        crop=im.crop((x0,y0,x0+B,y0+B)).resize((B*Z,B*Z),Image.NEAREST); dc=ImageDraw.Draw(crop)
        for ra,rb in ((316,326),(404,414)):
            dc.line([((cx+ra*np.cos(t)-x0)*Z,(cy-ra*np.sin(t)-y0)*Z),((cx+rb*np.cos(t)-x0)*Z,(cy-rb*np.sin(t)-y0)*Z)],fill=(255,0,255),width=2)
        sheet.paste(crop,(X,Y+18))
        for k,j in enumerate(pts):
            sx=X+k*68; sy=Y+18+B*Z+4; d.rectangle([sx,sy,sx+62,sy+34],fill=tuple(int(v) for v in px[j])); d.text((sx+2,sy+38),'%+d r%d'%(l[j]-gl,R[j]),font=f,fill=(220,220,220))
        d.text((X,Y+18+B*Z+56),'outer edge                                                                  inner edge',font=f,fill=(150,150,150))
    print()
sheet.save('/tmp/s110/rest/tube4-%s-sheet.png'%N); print(sheet.size)

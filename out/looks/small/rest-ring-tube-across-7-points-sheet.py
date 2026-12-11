# tube7sheet.py: the sheet of tube7.py's reads: each place the picture and ours on the same 120 px box (device px) at 4 times, the cut marked outside the tube (r 316 to 326 and 404 to 414), and under each its 7 points as swatches, outer edge first, with their luma.
from PIL import Image, ImageDraw, ImageFont
import numpy as np
A='/home/user/workspace/Weather-App/references/approved/screens/ipad/Weather App - iPad 01 Now - 2388x1668.png'
S={'picture':Image.open(A).convert('RGB'),'ours (main, at rest)':Image.open('/tmp/s110/seat/sun1-a0.png').convert('RGB')}
cx,cy=1192.1,739.1
places=[(255,(353,380),(352,379),'lower arc, between 7 AM and 6 AM'),(75,(360,387),(352,377),'upper arc (extra)'),(285,(357,383),(352,379),'lower arc, right of 6 AM'),(105,(359,386),(352,377),'upper arc (extra)')]
try: f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',13)
except Exception: f=ImageFont.load_default()
B,Z=120,4; CW=B*Z+8; RH=B*Z+92
sheet=Image.new('RGB',(4*CW+8,2*RH+26),(16,18,24)); d=ImageDraw.Draw(sheet)
d.text((8,5),"D447 item 4, read only: the iPad ring's tube across its width, approved iPad 01 and ours (main at rest), the same 120 px box at 4x; magenta marks: the cut's line outside the tube; swatches: 7 points, outer edge to inner edge, luma under each",font=f,fill=(230,230,230))
lum=lambda p:0.2126*p[0]+0.7152*p[1]+0.0722*p[2]
for n,(deg,sp,so,word) in enumerate(places):
    t=np.radians(deg); mx,my=cx+366*np.cos(t),cy-366*np.sin(t); x0,y0=int(round(mx))-B//2,int(round(my))-B//2
    for m,(name,im) in enumerate(S.items()):
        col=(n%2)*2+m; row=n//2; X=8+col*CW; Y=24+row*RH
        d.text((X,Y),'%s at %d deg, %s'%(name,deg,word) if m==0 else '%s, box %d,%d'%(name,x0,y0),font=f,fill=(255,255,255))
        crop=im.crop((x0,y0,x0+B,y0+B)).resize((B*Z,B*Z),Image.NEAREST); dc=ImageDraw.Draw(crop)
        for ra,rb in ((316,326),(404,414)):
            dc.line([((cx+ra*np.cos(t)-x0)*Z,(cy-ra*np.sin(t)-y0)*Z),((cx+rb*np.cos(t)-x0)*Z,(cy-rb*np.sin(t)-y0)*Z)],fill=(255,0,255),width=2)
        sheet.paste(crop,(X,Y+18))
        a=np.asarray(im).astype(float); i0,i1=(sp if m==0 else so)
        for k in range(7):
            r=int(round(i1-(i1-i0)*k/6)); cuts=[a[int(round(cy-r*np.sin(np.radians(deg+dd)))),int(round(cx+r*np.cos(np.radians(deg+dd))))] for dd in (-0.3,0,0.3)]; p=np.median(np.array(cuts),axis=0)
            sx=X+k*68; sy=Y+18+B*Z+4; d.rectangle([sx,sy,sx+62,sy+34],fill=tuple(int(v) for v in p)); d.text((sx+2,sy+38),'%d r%d'%(lum(p),r),font=f,fill=(220,220,220))
        d.text((X,Y+18+B*Z+56),'outer edge                                                                  inner edge',font=f,fill=(150,150,150))
sheet.save('tube7-sheet.png'); print(sheet.size)

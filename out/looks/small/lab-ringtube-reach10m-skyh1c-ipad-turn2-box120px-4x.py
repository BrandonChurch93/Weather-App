# tube5.py: D450 item 2. The iPad ring's tube with its landing distance at 10 m on the sky's lab h1c (SKY-h1c-lab.patch over tree 37), beside approved iPad 01 and beside the same 10 m on main's sky (tube turn 1; its still was given back, so its cells are taken as they stand from the pushed sheet of record 5.127 and its numbers from that record).
# The same cuts as tube4.py: from the ring's middle (1192.1, 739.1) outward at 255, 285 and 75 degrees, r 330 to 400, each px the median of three cuts 0.3 degrees apart; the ground the median of the cut's first 8 and last 8 px; seven points outer edge to inner edge.
from PIL import Image, ImageDraw, ImageFont
import numpy as np
A='/home/user/workspace/Weather-App/references/approved/screens/ipad/Weather App - iPad 01 Now - 2388x1668.png'
OLD=Image.open('/home/user/workspace/Weather-App/out/looks/small/lab-ringtube-reach-ipad-turn1-four-cells-box120px-4x.png').convert('RGB')
I=[('picture',Image.open(A).convert('RGB')),('ours 10 m, the sky lab h1c',Image.open('/tmp/s110/seat/tube2-t10.png').convert('RGB'))]
cx,cy=1192.1,739.1; R=np.arange(330,401)
places=[(255,(353,380),(352,379),'lower arc, between 7 AM and 6 AM'),(285,(357,383),(352,379),'lower arc, right of 6 AM'),(75,(360,387),(352,377),'upper arc')]
lum=lambda p:0.2126*p[...,0]+0.7152*p[...,1]+0.0722*p[...,2]
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',13)
B,Z=120,4; CW=B*Z+8; RH=B*Z+96
sheet=Image.new('RGB',(3*CW+8,3*RH+26),(16,18,24)); d=ImageDraw.Draw(sheet)
d.text((8,5),"D450 item 2, lab, tube turn 2: the tube's landing distance 10 m on the sky's lab h1c, beside approved iPad 01 and the same 10 m on main's sky (turn 1); 120 px box at 4x; swatches: 7 points, outer to inner edge, luma less the ground",font=f,fill=(230,230,230))
for row,(deg,sp,so,word) in enumerate(places):
    t=np.radians(deg); mx,my=cx+366*np.cos(t),cy-366*np.sin(t); x0,y0=int(round(mx))-B//2,int(round(my))-B//2
    for col,(name,im) in zip((0,2),I):
        a=np.asarray(im).astype(float); cuts=[]
        for dd in (-0.3,0,0.3):
            tt=np.radians(deg+dd); xs=(cx+R*np.cos(tt)).round().astype(int); ys=(cy-R*np.sin(tt)).round().astype(int); cuts.append(a[ys,xs])
        px=np.median(np.array(cuts),axis=0); l=lum(px); g=np.median(np.concatenate([px[:8],px[-8:]]),axis=0); gl=lum(g)
        i0,i1=(sp if col==0 else so); j0,j1=i0-R[0],i1-R[0]
        pts=[int(round(j1-(j1-j0)*k/6)) for k in range(7)]; seg=l[j0:j1+1]-gl
        print('%-27s %3d deg: ground %3d %3d %3d luma %3d | 7 points less ground: %s | colours: %s | darker>8: %2d %% brighter>8: %2d %% darkest %+d brightest %+d'%(name,deg,g[0],g[1],g[2],gl,' '.join('%+4d'%(l[j]-gl) for j in pts),', '.join('%d %d %d'%tuple(px[j]) for j in pts),100*np.mean(seg<-8),100*np.mean(seg>8),seg.min(),seg.max()))
        X=8+col*CW; Y=24+row*RH
        d.text((X,Y),'%s at %d deg, %s'%(name,deg,word) if col==0 else '%s, box %d,%d, %d deg'%(name,x0,y0,deg),font=f,fill=(255,255,255))
        crop=im.crop((x0,y0,x0+B,y0+B)).resize((B*Z,B*Z),Image.NEAREST); dc=ImageDraw.Draw(crop)
        for ra,rb in ((316,326),(404,414)):
            dc.line([((cx+ra*np.cos(t)-x0)*Z,(cy-ra*np.sin(t)-y0)*Z),((cx+rb*np.cos(t)-x0)*Z,(cy-rb*np.sin(t)-y0)*Z)],fill=(255,0,255),width=2)
        sheet.paste(crop,(X,Y+18))
        for k,j in enumerate(pts):
            sx=X+k*68; sy=Y+18+B*Z+4; d.rectangle([sx,sy,sx+62,sy+34],fill=tuple(int(v) for v in px[j])); d.text((sx+2,sy+38),'%+d r%d'%(l[j]-gl,R[j]),font=f,fill=(220,220,220))
        d.text((X,Y+18+B*Z+56),'outer edge                                                                  inner edge',font=f,fill=(150,150,150))
    # the middle column: turn 1's 10 m cell as it stands in the pushed sheet (column 4 of 5), its own header replaced
    X=8+CW; Y=24+row*RH; cell=OLD.crop((8+3*CW,24+row*RH+18,8+3*CW+B*Z,24+row*RH+RH)); sheet.paste(cell,(X,Y+18))
    d.text((X,Y),"ours 10 m, main's sky (turn 1, from the pushed sheet), %d deg"%deg,font=f,fill=(255,255,255))
    print()
sheet.save('/tmp/s110/rest/tube5-sheet.png'); print(sheet.size)

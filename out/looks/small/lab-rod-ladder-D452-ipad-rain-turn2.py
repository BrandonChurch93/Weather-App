# rod2.py: D452 (the rod), lab, rod turn 2: a ladder of one change a page on p1 (turn 1's kept still): q1 the band's shape, q2 its colour, q3 the dark high half. Made from rod1.py. The iPad ring's tube at rest under rain on main (48716011) + the lab rod knob, beside approved iPad 01.
# Cuts as tube4.py: from the ring's middle (1192.1, 739.1) outward, r 330 to 400, each px the median of three cuts 0.3 degrees apart; the ground the median of the cut's first 8 and last 8 px;
# seven points outer edge to inner edge over each one's own span (the picture's tube lies farther out on the top arc). Under the cells the whole ring at 1 to 1, the same box of both.
from PIL import Image, ImageDraw, ImageFont
import numpy as np
A='/home/user/workspace/Weather-App/references/approved/screens/ipad/Weather App - iPad 01 Now - 2388x1668.png'
S='/tmp/s110/seat/rod1-%s.png'
S2='/tmp/s110/seat/rod2-%s.png'
I=[('picture',Image.open(A).convert('RGB')),('p1: full width (turn 1)',Image.open(S%'p1').convert('RGB')),('q1: p1 + SHAPE',Image.open(S2%'q1').convert('RGB')),('q2: q1 + COLOUR',Image.open(S2%'q2').convert('RGB')),('q3: q2 + DARK high half',Image.open(S2%'q3').convert('RGB'))]
cx,cy=1192.1,739.1; R=np.arange(330,401)
places=[(255,(353,380),(352,379),'bottom arc'),(285,(357,383),(352,379),'bottom arc'),(75,(360,387),(352,377),'top arc'),(105,(359,386),(352,377),'top arc')]
lum=lambda p:0.2126*p[...,0]+0.7152*p[...,1]+0.0722*p[...,2]
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',13)
B,Z=96,4; CW=B*Z+8; RH=B*Z+96; W=5*CW+8; RB=(772,330,1612,1150); rw,rh=RB[2]-RB[0],RB[3]-RB[1]
sheet=Image.new('RGB',(W,4*RH+26+rh+30),(16,18,24)); d=ImageDraw.Draw(sheet)
d.text((8,5),"D452, lab, rod turn 2: a ladder on p1, one change a page; iPad, rest, rain, main's sky, the tree's reach; 96 px box at 4x; swatches: 7 points, outer to inner edge, luma less the ground; below: the whole ring at 1 to 1",font=f,fill=(230,230,230))
out=[]
for row,(deg,sp,so,word) in enumerate(places):
    t=np.radians(deg); mx,my=cx+366*np.cos(t),cy-366*np.sin(t); x0,y0=int(round(mx))-B//2,int(round(my))-B//2
    for col,(name,im) in enumerate(I):
        a=np.asarray(im).astype(float); cuts=[]
        for dd in (-0.3,0,0.3):
            tt=np.radians(deg+dd); xs=(cx+R*np.cos(tt)).round().astype(int); ys=(cy-R*np.sin(tt)).round().astype(int); cuts.append(a[ys,xs])
        px=np.median(np.array(cuts),axis=0); l=lum(px); g=np.median(np.concatenate([px[:8],px[-8:]]),axis=0); gl=lum(g)
        i0,i1=(sp if col==0 else so); j0,j1=i0-R[0],i1-R[0]
        pts=[int(round(j1-(j1-j0)*k/6)) for k in range(7)]
        out.append('%-40s %3d deg: ground %3d %3d %3d luma %3d | 7 points less ground: %s | colours: %s'%(name,deg,g[0],g[1],g[2],gl,' '.join('%+4d'%(l[j]-gl) for j in pts),', '.join('%d %d %d'%tuple(px[j]) for j in pts)))
        out.append('    whole cut r %d..%d, outer to inner, less ground: %s'%(i1+3,i0-3,' '.join('%+d'%(l[j]-gl) for j in range(j1+3,j0-4,-1))))
        X=8+col*CW; Y=24+row*RH
        d.text((X,Y),'%s, %d deg, box %d,%d'%(name,deg,x0,y0),font=f,fill=(255,255,255))
        crop=im.crop((x0,y0,x0+B,y0+B)).resize((B*Z,B*Z),Image.NEAREST); dc=ImageDraw.Draw(crop)
        for ra,rb in ((316,326),(404,414)):
            dc.line([((cx+ra*np.cos(t)-x0)*Z,(cy-ra*np.sin(t)-y0)*Z),((cx+rb*np.cos(t)-x0)*Z,(cy-rb*np.sin(t)-y0)*Z)],fill=(255,0,255),width=2)
        sheet.paste(crop,(X,Y+18))
        for k,j in enumerate(pts):
            sx=X+k*54; sy=Y+18+B*Z+4; d.rectangle([sx,sy,sx+50,sy+34],fill=tuple(int(v) for v in px[j])); d.text((sx+2,sy+38),'%+d r%d'%(l[j]-gl,R[j]),font=f,fill=(220,220,220))
        d.text((X,Y+18+B*Z+56),'outer edge                                                inner edge',font=f,fill=(150,150,150))
    out.append('')
Y=24+4*RH+4
for n,(name,im) in enumerate((('approved iPad 01, box %d,%d %dx%d at 1 to 1'%(RB[0],RB[1],rw,rh),I[0][1]),('q3: the ladder\'s last page, the same box',I[4][1]),('p1 (turn 1), the same box, cut to the sheet\'s width',I[1][1]))):
    X=8+n*(rw+8); d.text((X,Y),name,font=f,fill=(255,255,255)); c=im.crop(RB)
    if X+rw>W: c=c.crop((0,0,W-X-8,rh))
    sheet.paste(c,(X,Y+18))
sheet.save('/tmp/s110/rest/rod2-sheet.png'); open('/tmp/s110/rest/rod2-numbers.txt','w').write('\n'.join(out)+'\n'); print('\n'.join(out)); print(sheet.size)

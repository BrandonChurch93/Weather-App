# lens.py: the lead's ruling of Dec 11, 1:31 AM MT, 2: THE LENS, lab only, a probe (made from ior.py). The iPad ring's tube at rest beside approved iPad 01:
# tree 37 (939550c6) + my lab lens (lablens.ts and its hook); ONE page, three frames: the lens off, the lens at index 1.2, at 1.33.
# Boxes and cuts as rod3.py (the tube sheets): 96 px box at 4x about r 366 from the ring's middle (1192.1, 739.1); cuts r 330 to 400, each px the median of three cuts
# 0.3 degrees apart; the ground the median of the cut's first 8 and last 8 px; seven points outer edge to inner edge over each one's own span. A fifth row, 315 degrees: the rainbow behind the tube.
from PIL import Image, ImageDraw, ImageFont
import numpy as np
A='/home/user/workspace/Weather-App/references/approved/screens/ipad/Weather App - iPad 01 Now - 2388x1668.png'
op=lambda p:Image.open(p).convert('RGB')
I=[('picture',op(A))]+[('%s (tree 37, lab)'%n,op('/tmp/s110/seat/lens1-%s.png'%k)) for n,k in (('lens OFF, as it stands','b0'),('LENS, index 1.2','b120'),('LENS, index 1.33','b133'))]
cx,cy=1192.1,739.1; R=np.arange(330,401)
places=[(255,(353,380),(352,379),'bottom arc'),(285,(357,383),(352,379),'bottom arc'),(75,(360,387),(352,377),'top arc'),(105,(359,386),(352,377),'top arc'),(315,(355,382),(352,379),'low right, the rainbow behind')]
lum=lambda p:0.2126*p[...,0]+0.7152*p[...,1]+0.0722*p[...,2]
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',13)
B,Z=96,4; CW=B*Z+8; RH=B*Z+96; W=4*CW+8
sheet=Image.new('RGB',(W,len(places)*RH+26),(16,18,24)); d=ImageDraw.Draw(sheet)
d.text((8,5),"LAB PROBE, THE LENS (a band of my own over the tube: the picture behind read FAR along the sight turned across the width): iPad, rest, rain, tree 37 + lab; 96 px box at 4x, the same box of picture and page; swatches: 7 points, outer to inner edge, luma less the ground. Not a candidate.",font=f,fill=(230,230,230))
out=[]
def cut(im,deg,span):
    a=np.asarray(im).astype(float); cuts=[]
    for dd in (-0.3,0,0.3):
        tt=np.radians(deg+dd); xs=(cx+R*np.cos(tt)).round().astype(int); ys=(cy-R*np.sin(tt)).round().astype(int); cuts.append(a[ys,xs])
    px=np.median(np.array(cuts),axis=0); l=lum(px); g=np.median(np.concatenate([px[:8],px[-8:]]),axis=0); gl=lum(g)
    i0,i1=span; j0,j1=i0-R[0],i1-R[0]; pts=[int(round(j1-(j1-j0)*k/6)) for k in range(7)]
    return px,l,g,gl,pts,j0,j1,i0,i1
for row,(deg,sp,so,word) in enumerate(places):
    t=np.radians(deg); mx,my=cx+366*np.cos(t),cy-366*np.sin(t); x0,y0=int(round(mx))-B//2,int(round(my))-B//2
    for col,(name,im) in enumerate(I):
        X=8+col*CW; Y=24+row*RH
        px,l,g,gl,pts,j0,j1,i0,i1=cut(im,deg,sp if col==0 else so)
        out.append('%-40s %3d deg: ground %3d %3d %3d luma %3d | 7 points less ground: %s | colours: %s'%(name,deg,g[0],g[1],g[2],gl,' '.join('%+4d'%(l[j]-gl) for j in pts),', '.join('%d %d %d'%tuple(px[j]) for j in pts)))
        out.append('    whole cut r %d..%d, outer to inner, less ground: %s'%(i1+3,i0-3,' '.join('%+d'%(l[j]-gl) for j in range(j1+3,j0-4,-1))))
        d.text((X,Y),'%s, %d deg, box %d,%d'%(name,deg,x0,y0),font=f,fill=(255,255,255))
        crop=im.crop((x0,y0,x0+B,y0+B)).resize((B*Z,B*Z),Image.NEAREST); dc=ImageDraw.Draw(crop)
        for ra,rb in ((316,326),(404,414)):
            dc.line([((cx+ra*np.cos(t)-x0)*Z,(cy-ra*np.sin(t)-y0)*Z),((cx+rb*np.cos(t)-x0)*Z,(cy-rb*np.sin(t)-y0)*Z)],fill=(255,0,255),width=2)
        sheet.paste(crop,(X,Y+18))
        for k,j in enumerate(pts):
            sx=X+k*54; sy=Y+18+B*Z+4; d.rectangle([sx,sy,sx+50,sy+34],fill=tuple(int(v) for v in px[j])); d.text((sx+2,sy+38),'%+d r%d'%(l[j]-gl,R[j]),font=f,fill=(220,220,220))
        d.text((X,Y+18+B*Z+56),'outer edge                                                inner edge',font=f,fill=(150,150,150))
    out.append('')
sheet.save('/tmp/s110/ior/lens-sheet.png')
a={n:np.asarray(im).astype(int) for n,im in I[1:]}; names=list(a)
H,Wd,_=a[names[0]].shape; yy,xx=np.mgrid[0:H,0:Wd]; r=np.hypot(xx-cx,yy-cy)
out.append('CHANGED PIXELS against the page as it stands (any channel by more than 2); the tube is r 347..383 from (1192.1, 739.1); one page, four frames')
for n in names[1:]:
    dd=np.abs(a[n]-a[names[0]]).max(2); dm=dd>2; row=[]
    for lo,hi in [(0,300),(300,347),(347,383),(383,420),(420,3000)]:
        m=(r>=lo)&(r<hi); row.append('r %d..%d: %d px, max %d'%(lo,hi,int((dm&m).sum()),int(dd[m].max())))
    m=(r>=347)&(r<383); out.append('%s: all %d | '%(n,int(dm.sum()))+' | '.join(row)+' | in the tube: mean abs change %.1f levels, mean luma change %+.1f'%(dd[m].mean(),(lum(a[n].astype(float))-lum(a[names[0]].astype(float)))[m].mean()))
open('/tmp/s110/ior/lens-numbers.txt','w').write('\n'.join(out)+'\n'); print('\n'.join(l for l in out if 'whole cut' not in l)); print(sheet.size)

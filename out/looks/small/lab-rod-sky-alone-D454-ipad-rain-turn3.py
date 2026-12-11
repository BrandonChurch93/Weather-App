# rod3.py: D454/D455, lab, rod turn 3: the band lit by the sky alone (the sun's share out), its weight down on the top arc, and the frame's glow off. Made from rod2.py.
# The iPad ring's tube at rest under rain beside approved iPad 01. s1, s2, s3 on TREE 37 (939550c6) + the lab rod knob; p1 and q1 were drawn on MAIN (48716011): p1's cells are pasted from turn 2's sheet (its still was given back), q1 is its kept still.
# Cuts as tube4.py: from the ring's middle (1192.1, 739.1) outward, r 330 to 400, each px the median of three cuts 0.3 degrees apart; the ground the median of the cut's first 8 and last 8 px; seven points outer edge to inner edge over each one's own span.
from PIL import Image, ImageDraw, ImageFont
import numpy as np
A='/home/user/workspace/Weather-App/references/approved/screens/ipad/Weather App - iPad 01 Now - 2388x1668.png'
T2=Image.open('/tmp/s110/rest/rod2-sheet.png').convert('RGB')
op=lambda p:Image.open(p).convert('RGB')
I=[('picture',op(A)),('p1: full width (turn 1, MAIN)',None),('q1: level table (turn 2, MAIN)',op('/tmp/s110/seat/rod2-q1.png')),('s1: THE CELL (tree 37)',op('/tmp/s110/seat/rod3-s1.png')),('s2: the cell, GLOW OFF (tree 37)',op('/tmp/s110/seat/rod3-off-s2.png'))]
S3=op('/tmp/s110/seat/rod3-off-s3.png')
cx,cy=1192.1,739.1; R=np.arange(330,401)
places=[(255,(353,380),(352,379),'bottom arc'),(285,(357,383),(352,379),'bottom arc'),(75,(360,387),(352,377),'top arc'),(105,(359,386),(352,377),'top arc')]
lum=lambda p:0.2126*p[...,0]+0.7152*p[...,1]+0.0722*p[...,2]
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',13)
B,Z=96,4; CW=B*Z+8; RH=B*Z+96; W=5*CW+8; RB=(772,330,1612,1150); rw,rh=RB[2]-RB[0],RB[3]-RB[1]
sheet=Image.new('RGB',(W,4*RH+26+rh+30),(16,18,24)); d=ImageDraw.Draw(sheet)
d.text((8,5),"D454, lab, rod turn 3: the band lit by the sky alone, its weight down on the top arc, the glow off; iPad, rest, rain; s1, s2 on TREE 37, p1 and q1 on MAIN; 96 px box at 4x; swatches: 7 points, outer to inner edge, luma less the ground",font=f,fill=(230,230,230))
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
    for col,(name,im) in enumerate(I+[('s3: turn 2\'s q2, GLOW OFF (tree 37)',S3)]):
        X=8+col*CW; Y=24+row*RH
        if im is None:
            sheet.paste(T2.crop((8+1*CW,24+row*RH,8+2*CW,24+(row+1)*RH)),(X,Y)); continue
        px,l,g,gl,pts,j0,j1,i0,i1=cut(im,deg,sp if col==0 else so)
        out.append('%-40s %3d deg: ground %3d %3d %3d luma %3d | 7 points less ground: %s | colours: %s'%(name,deg,g[0],g[1],g[2],gl,' '.join('%+4d'%(l[j]-gl) for j in pts),', '.join('%d %d %d'%tuple(px[j]) for j in pts)))
        out.append('    whole cut r %d..%d, outer to inner, less ground: %s'%(i1+3,i0-3,' '.join('%+d'%(l[j]-gl) for j in range(j1+3,j0-4,-1))))
        if col>4: continue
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
for n,(name,im) in enumerate((('approved iPad 01, box %d,%d %dx%d at 1 to 1'%(RB[0],RB[1],rw,rh),I[0][1]),('s1: THE CELL, glow on, tree 37, the same box',I[3][1]),('s2: the cell, glow off, the same box, cut to the sheet\'s width',I[4][1]))):
    X=8+n*(rw+8); d.text((X,Y),name,font=f,fill=(255,255,255)); c=im.crop(RB)
    if X+rw>W: c=c.crop((0,0,W-X-8,rh))
    sheet.paste(c,(X,Y+18))
sheet.save('/tmp/s110/rest/rod3-sheet.png')
# The glow's question: turn 2's q3 whole ring (glow ON, main; its upper half is q2's, MEASURED the same cuts at 75 and 105 degrees) beside s3 (q2, glow OFF, tree 37) and s2 (the cell, glow OFF), the same box at 1 to 1.
q3=T2.crop((8+1*(rw+8),24+4*RH+4+18,8+1*(rw+8)+rw,24+4*RH+4+18+rh))
g=Image.new('RGB',(3*(rw+8)+8,rh+30),(16,18,24)); dg=ImageDraw.Draw(g)
for n,(name,c) in enumerate((('turn 2\'s q3 (upper half = q2), glow ON, MAIN, box %d,%d %dx%d at 1 to 1'%(RB[0],RB[1],rw,rh),q3),('s3: turn 2\'s q2, glow OFF, tree 37, the same box',S3.crop(RB)),('s2: the cell, glow OFF, tree 37, the same box',I[4][1].crop(RB)))):
    dg.text((8+n*(rw+8),5),name,font=f,fill=(255,255,255)); g.paste(c,(8+n*(rw+8),24))
g.save('/tmp/s110/rest/rod3-glow.png')
a={k:np.asarray(v).astype(int) for k,v in (('s1',I[3][1]),('s2',I[4][1]),('s3',S3))}
H,Wd,_=a['s1'].shape; yy,xx=np.mgrid[0:H,0:Wd]; r=np.hypot(xx-cx,yy-cy); ang=(np.degrees(np.arctan2(-(yy-cy),xx-cx))+360)%360
out.append('CHANGED PIXELS (any channel by more than 2); the tube is r 347..383 from (1192.1, 739.1); all three pages on tree 37')
for x,y,word in (('s2','s3','the cell against q2, BOTH GLOW OFF: what a band of another brightness changes outside the tube without the glow'),('s2','s1','the cell, glow off against glow on: what the glow adds with the cell')):
    dd=np.abs(a[x]-a[y]).max(2); dm=dd>2; row=[]
    for lo,hi in [(0,200),(200,300),(300,347),(347,383),(383,420),(420,500),(500,3000)]:
        m=(r>=lo)&(r<hi); row.append('r %d..%d: %d px, max %d'%(lo,hi,int((dm&m).sum()),int(dd[m].max())))
    out.append('%s -> %s (%s): all %d | '%(x,y,word,int(dm.sum()))+' | '.join(row))
    m=dm&((r<347)|(r>383)); h=np.histogram(ang[m],bins=12,range=(0,360))[0]; out.append('   outside the tube by 30 degree sector from 0: '+' '.join(map(str,h)))
    if m.any(): out.append('   mean rgb change outside the tube where changed: %s'%np.round((a[y]-a[x])[m].mean(0),1).tolist())
# the glow's own field beside the tube, by sector, as luma added (s1 - s2) in the two belts r 300..347 and 383..420
gl=lum(a['s1'].astype(float))-lum(a['s2'].astype(float)); belt=((r>=300)&(r<347))|((r>=383)&(r<420))
out.append('the glow\'s luma (s1 less s2) in the belts beside the tube, mean by 30 degree sector from 0: '+' '.join('%+.1f'%gl[belt&(ang>=k*30)&(ang<k*30+30)].mean() for k in range(12)))
open('/tmp/s110/rest/rod3-numbers.txt','w').write('\n'.join(out)+'\n'); print('\n'.join(out)); print(sheet.size,g.size)

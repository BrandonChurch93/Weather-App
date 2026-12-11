# heart.py: the lead's ruling of Dec 11, 8:31:53 AM MT: ONE small dark heart, the turn heart-t1, beside approved iPad 01 at 1 to 1 and 4 times, the level row through the left lobes on it.
# ONE box of 200 px, x 774..974 y 814..1014, for the picture and every frame. One tool for the picture and ours.
from PIL import Image, ImageDraw, ImageFont
import numpy as np, sys
A='/home/user/workspace/Weather-App/references/approved/screens/ipad/Weather App - iPad 01 Now - 2388x1668.png'
op=lambda p:Image.open(p).convert('RGB')
I=[('PICTURE, approved iPad 01 Now',op(A))]+[(n,op('/tmp/s110/seat/hrt1-%s.png'%k)) for n,k in (('k: bright 3, rim 6, NO heart','k'),('ab: the foil, absorb 1.4 a span','ab'),('h50: heart 0.5, half over 0.1','h50'),('h75: heart 0.75, half over 0.1','h75'),('w75: heart 0.75, half over 0.16','w75'))]
lum=lambda im:np.asarray(im).astype(float)@[0.2126,0.7152,0.0722]
x0,y0,B,Z=774,814,200,4
# The marks are at FIXED PLACES OF THE PAGE, the same for the picture and every frame (no cut found the cloud's own box cleanly: the tube crosses it):
# P (cyan) 11 px square about 873, 924: the picture's heart. M (magenta) 11 px square about 875, 906: our body's own middle, where the lab's heart stands (the mesh's own nought, read from the family's lobes).
# The left lobes' row (yellow): rows 909 to 911, x 826 to 850. The ground (green): rows 905 to 915, x 796 to 812, left of both clouds.
out=[]
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',14)
CW=B+8+B*Z+8; RH=20+B*Z+8+40
sheet=Image.new('RGB',(3*CW+8,44+2*RH),(16,18,24)); d=ImageDraw.Draw(sheet)
d.text((8,4),"LAB CELL, ONE DARK HEART in the ring's cloud (the glass's milk.tint and milk.heart, the heart under nought; the foil the glass's absorb) at bright 3, cover 0.52, rim 6. iPad, rest, rain, the 8 PM cloud. The build: tree 37 (939550c6) with one lab knob. Tree 37's own bright is 7.6, rim 30. Not a candidate, not passed.",font=f,fill=(230,230,230))
d.text((8,22),"ONE box of 200 px, x %d..%d y %d..%d, for the picture and every frame: 1 to 1 at the left, 4 times at the right. Marks at fixed places of the page, the same for all: P cyan the picture's heart; M magenta our body's middle; yellow the left lobes' row; green the ground. Luma, (r g b), share of ground."%(x0,x0+B,y0,y0+B),font=f,fill=(230,230,230))
for i,(name,im) in enumerate(I):
    X=8+(i%3)*CW; Y=44+(i//3)*RH; c=im.crop((x0,y0,x0+B,y0+B)); L=lum(im); a=np.asarray(im).astype(float)
    box=lambda cx,cy,r=5:(L[cy-r:cy+r+1,cx-r:cx+r+1].mean(),a[cy-r:cy+r+1,cx-r:cx+r+1].reshape(-1,3).mean(0))
    (pl,pc),(ml,mc)=box(873,924),box(875,906); row=L[909:912,826:851].mean(0); rc=a[909:912,826:851].reshape(-1,3).mean(0); ground=L[905:916,796:813].mean()
    t1='P %.0f (%.0f %.0f %.0f) = %.2f of ground;  M %.0f (%.0f %.0f %.0f) = %.2f'%(pl,pc[0],pc[1],pc[2],pl/ground,ml,mc[0],mc[1],mc[2],ml/ground)
    t2='left lobes\' row: %.0f to %.0f, mean %.0f (%.0f %.0f %.0f) = %.2f of ground; ground %.0f'%(row.min(),row.max(),row.mean(),rc[0],rc[1],rc[2],row.mean()/ground,ground)
    out.append(name+'\n   '+t1+'\n   '+t2)
    d.text((X,Y),name+('' if i==0 else ' (tree 37 939550c6 + lab knob)'),font=f,fill=(255,255,255)); sheet.paste(c,(X,Y+20)); big=c.resize((B*Z,B*Z),Image.NEAREST); bd=ImageDraw.Draw(big)
    R=lambda x1,y1,x2,y2,c:bd.rectangle(((x1-x0)*Z,(y1-y0)*Z,(x2-x0)*Z-1,(y2-y0)*Z-1),outline=c)
    R(868,919,879,930,(0,255,255)); R(870,901,881,912,(255,0,255)); R(826,909,851,912,(255,255,0)); R(796,905,813,916,(0,255,0))
    sheet.paste(big,(X+B+8,Y+20)); d.text((X,Y+20+B*Z+4),t1,font=f,fill=(200,230,255)); d.text((X,Y+20+B*Z+22),t2,font=f,fill=(200,230,255))
sheet.save('heart-sheet.png'); open('heart-numbers.txt','w').write('\n'.join(out)+'\n'); print('\n'.join(out)); print(sheet.size)
sheet.crop((0,0,2*CW+8,44+RH)).save('_h1.png'); sheet.crop((2*CW,0,3*CW+8,44+RH)).save('_h2.png'); sheet.crop((0,44+RH-4,3*CW+8,44+2*RH)).save('_h3.png')

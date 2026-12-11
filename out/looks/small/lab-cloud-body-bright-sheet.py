# bright.py: the lead's ruling of Dec 11, 2:17 AM MT, 3: ONE lab cell, the ring's cloud's body against its ground (CLEAR_CLOUD.ring.bright, settings.ts 376; read at index.ts 135).
# Tree 37's build (939550c6) + one lab knob (in no tree); ONE page, iPad at rest (frame 600, rain), four frames: 7.6 as it stands, 5, 3, 1.5.
# ONE box of 200 px, x 774..974 y 814..1014, for the picture and every frame; 1 to 1 above, 3 times below (nearest). The same upright cut and boxes as the read on the sky's lab (sky.py).
from PIL import Image, ImageDraw, ImageFont
import numpy as np
A='/home/user/workspace/Weather-App/references/approved/screens/ipad/Weather App - iPad 01 Now - 2388x1668.png'
op=lambda p:Image.open(p).convert('RGB')
I=[('PICTURE, approved iPad 01 Now',op(A))]+[('%s (tree 37 939550c6 + lab knob)'%n,op('/tmp/s110/seat/cb1-%s.png'%k)) for n,k in (('bright 7.6, AS IT STANDS','v0'),('bright 5','v5'),('bright 3','v3'),('bright 1.5','v1'))]
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',13)
B,Z=200,3; mx,my=874,914; x0,y0=mx-B//2,my-B//2; CW=B*Z+8
sheet=Image.new('RGB',(len(I)*CW+8,26+18+B+8+18+B*Z+8),(16,18,24)); d=ImageDraw.Draw(sheet)
d.text((8,5),"LAB CELL, THE RING'S CLOUD'S BODY AGAINST ITS GROUND (CLEAR_CLOUD.ring.bright, the vapour's own light): iPad, rest, rain, the 8 PM cloud; the build is tree 37's (939550c6) with one lab knob; ONE box of 200 px, x %d..%d y %d..%d, for the picture and every frame; 1 to 1 above, 3 times below. Not a candidate."%(x0,x0+B,y0,y0+B),font=f,fill=(230,230,230))
for col,(name,im) in enumerate(I):
    X=8+col*CW; c=im.crop((x0,y0,x0+B,y0+B))
    d.text((X,26),name+', 1 to 1',font=f,fill=(255,255,255)); sheet.paste(c,(X,44))
    d.text((X,44+B+8),name+', 3 times',font=f,fill=(255,255,255)); sheet.paste(c.resize((B*Z,B*Z),Image.NEAREST),(X,44+B+26))
sheet.save('/tmp/s110/cloud/bright-sheet.png')
lum=lambda p:0.2126*p[...,0]+0.7152*p[...,1]+0.0722*p[...,2]
a={n:np.asarray(im).astype(float) for n,im in I}; names=list(a); out=[]
out.append('UPRIGHT CUT down through the big lobe top, luma a px (mean of 3 columns), y 866..895; the picture at x 865, ours at x 869:')
for n in names:
    x=865 if n.startswith('PICTURE') else 869; l=lum(a[n][866:896,x-1:x+2]).mean(1); out.append('%-52s %s'%(n,' '.join('%3d'%v for v in l)))
out.append('')
out.append("THE BODY, median R G B (luma): a 16 px box at the body's middle (the picture's at 871,912; ours at 876,905); a 12 px box on the upper left lobe (the picture's at 858,888; ours at 862,884); THE GROUND: 12 px boxes left at the lobe top's level (790,870), left at the body's middle (790,905), right at the body's middle (950,905):")
for n in names:
    p=n.startswith('PICTURE'); (bx,by),(ux,uy)=((871,912),(858,888)) if p else ((876,905),(862,884))
    m=np.median(a[n][by-8:by+8,bx-8:bx+8].reshape(-1,3),0); u=np.median(a[n][uy-6:uy+6,ux-6:ux+6].reshape(-1,3),0)
    g=[np.median(a[n][y-6:y+6,x-6:x+6].reshape(-1,3),0) for x,y in ((790,870),(790,905),(950,905))]
    out.append('%-52s middle %3d %3d %3d (%3d); lobe %3d %3d %3d (%3d); ground %s'%(n,m[0],m[1],m[2],lum(m),u[0],u[1],u[2],lum(u),', '.join('%d'%lum(v) for v in g)))
out.append('')
out.append('A LEVEL ROW through the body, luma a px (mean of 5 rows), every 4th px: the picture y 912 x 812..932; ours y 905 x 820..940:')
for n in names:
    p=n.startswith('PICTURE'); y=912 if p else 905; xa=812 if p else 820; l=lum(a[n][y-2:y+3,xa:xa+121]).mean(0)[::4]; out.append('%-52s %s'%(n,' '.join('%3d'%v for v in l)))
out.append('')
base=a[names[1]]
out.append('PX CHANGED against the page as it stands (any channel by over 2):')
for n in names[2:]:
    dd=np.abs(a[n]-base).max(2); m=dd>2; ys,xs=np.nonzero(m); out.append('%s: all %d, in the box %d; span x %d..%d y %d..%d; mean luma change over them %+.1f'%(n,m.sum(),m[y0:y0+B,x0:x0+B].sum(),xs.min(),xs.max(),ys.min(),ys.max(),(lum(a[n])-lum(base))[m].mean()))
open('/tmp/s110/cloud/bright-numbers.txt','w').write('\n'.join(out)+'\n'); print('\n'.join(out)); print(sheet.size)
s=Image.open('/tmp/s110/cloud/bright-sheet.png'); s.crop((0,250,1832,878)).save('_b1.png'); s.crop((1224,250,3048,878)).save('_b2.png')

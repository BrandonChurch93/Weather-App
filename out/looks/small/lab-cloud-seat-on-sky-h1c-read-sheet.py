# sky.py: the lead's ruling of Dec 11, 2:17 AM MT, 2: ONE read with no change of mine. The 8 PM cloud's seat on the sky's lab:
# tree 37's build (939550c6) + the sky's SKY-h1c-lab.patch.txt unchanged (11,961 B, sha256 b241f4a683bf058d; in no tree), beside tree 37's own page (the turn of 2:03 AM, hash 12d7c8c1fe) and approved iPad 01 Now.
# iPad at rest (frame 600, rain). ONE box of 200 px, x 774..974 y 814..1014, for all three; 1 to 1 above, 3 times below (nearest). The same upright cut and ground boxes as the paper of 2:20 AM.
from PIL import Image, ImageDraw, ImageFont
import numpy as np
A='/home/user/workspace/Weather-App/references/approved/screens/ipad/Weather App - iPad 01 Now - 2388x1668.png'
op=lambda p:Image.open(p).convert('RGB')
I=[('PICTURE, approved iPad 01 Now',op(A)),('TREE 37 939550c6, as it stands',op('/tmp/s110/seat/cloud1-c0.png')),("TREE 37 + the sky's lab h1c",op('/tmp/s110/seat/skyc1-s0.png'))]
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',13)
B,Z=200,3; mx,my=874,914; x0,y0=mx-B//2,my-B//2; CW=B*Z+8
sheet=Image.new('RGB',(len(I)*CW+8,26+18+B+8+18+B*Z+8),(16,18,24)); d=ImageDraw.Draw(sheet)
d.text((8,5),"A READ, no change of mine: the 8 PM cloud's seat on the sky's lab h1c; iPad, rest, rain; ONE box of 200 px, x %d..%d y %d..%d, for all three; 1 to 1 above, 3 times below. Lab only."%(x0,x0+B,y0,y0+B),font=f,fill=(230,230,230))
for col,(name,im) in enumerate(I):
    X=8+col*CW; c=im.crop((x0,y0,x0+B,y0+B))
    d.text((X,26),name+', 1 to 1',font=f,fill=(255,255,255)); sheet.paste(c,(X,44))
    d.text((X,44+B+8),name+', 3 times',font=f,fill=(255,255,255)); sheet.paste(c.resize((B*Z,B*Z),Image.NEAREST),(X,44+B+26))
sheet.save('/tmp/s110/cloud/sky-sheet.png')
lum=lambda p:0.2126*p[...,0]+0.7152*p[...,1]+0.0722*p[...,2]
a={n:np.asarray(im).astype(float) for n,im in I}; names=list(a); out=[]
out.append('UPRIGHT CUT down through the big lobe top, luma a px (mean of 3 columns), y 866..895; the picture at x 865, ours at x 869:')
for n in names:
    x=865 if n.startswith('PICTURE') else 869; l=lum(a[n][866:896,x-1:x+2]).mean(1); out.append('%-32s %s'%(n,' '.join('%3d'%v for v in l)))
out.append('')
out.append('THE GROUND beside the cloud, clear of the tube and the body: median R G B (luma) of 12 px boxes:')
for name,(x,y) in [('left, level with the lobe top',(790,870)),('left, level with the body middle',(790,905)),('left, level with the foot',(790,935)),('right, level with the lobe top',(950,870)),('right, level with the body middle',(950,905)),('above the cloud',(900,830)),('under the drops',(840,985))]:
    r=[]
    for n in names:
        m=np.median(a[n][y-6:y+6,x-6:x+6].reshape(-1,3),0); r.append('%3d %3d %3d (%3d)'%(m[0],m[1],m[2],lum(m)))
    out.append('%-34s x %d y %d: picture %s | tree 37 %s | + h1c %s'%(name,x,y,r[0],r[1],r[2]))
out.append('')
out.append('A COLUMN of ground at x 786..794, left of the clouds, luma each 8 px, y 820..1010:')
for n in names: out.append('%-32s %s'%(n,' '.join('%3d'%lum(np.median(a[n][y:y+8,786:794].reshape(-1,3),0)) for y in range(820,1010,8))))
out.append('')
out.append("THE BODY, median of a 16 px box at the body's middle (the picture's at 871,912; ours at 876,905) and of a 12 px box on the upper left lobe (the picture's at 858,888; ours at 862,884):")
for n in names:
    p=n.startswith('PICTURE'); (bx,by),(ux,uy)=((871,912),(858,888)) if p else ((876,905),(862,884))
    m=np.median(a[n][by-8:by+8,bx-8:bx+8].reshape(-1,3),0); u=np.median(a[n][uy-6:uy+6,ux-6:ux+6].reshape(-1,3),0)
    out.append('%-32s middle %3d %3d %3d (%3d); upper left lobe %3d %3d %3d (%3d)'%(n,m[0],m[1],m[2],lum(m),u[0],u[1],u[2],lum(u)))
dd=np.abs(a[names[2]]-a[names[1]]).max(2); m=dd>2; out.append('')
out.append('PX CHANGED by h1c against tree 37 (any channel by over 2): the whole page %d of %d; in the box %d of 40000; mean luma change in the box %+.1f'%(m.sum(),m.size,m[y0:y0+B,x0:x0+B].sum(),(lum(a[names[2]])-lum(a[names[1]]))[y0:y0+B,x0:x0+B].mean()))
open('/tmp/s110/cloud/sky-numbers.txt','w').write('\n'.join(out)+'\n'); print('\n'.join(out)); print(sheet.size)

# cloud.py: the lead's ruling of Dec 11, 2:00 AM MT: ONE lab cell, the ring's cloud's fold line (CLEAR_CLOUD.ring.line, settings.ts 376; read at index.ts 135).
# Tree 37's build (939550c6) + one lab knob (in no tree); ONE page, iPad at rest (frame 600, rain), four frames: 0.5 as it stands, 2, 4, 6.5.
# The 8 PM cloud: ONE 200 px box (device px) for the picture and every frame, middle (874, 914), between the picture's cloud (middle 871, 908) and ours (876, 921); 1 to 1 above, 3 times below (nearest).
from PIL import Image, ImageDraw, ImageFont
import numpy as np
A='/home/user/workspace/Weather-App/references/approved/screens/ipad/Weather App - iPad 01 Now - 2388x1668.png'
op=lambda p:Image.open(p).convert('RGB')
I=[('PICTURE, approved iPad 01 Now',op(A))]+[('%s (tree 37 939550c6 + lab knob)'%n,op('/tmp/s110/seat/cloud1-%s.png'%k)) for n,k in (('line 0.5, AS IT STANDS','c0'),('line 2','c2'),('line 4','c4'),('line 6.5','c6'))]
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',13)
B,Z=200,3; mx,my=874,914; x0,y0=mx-B//2,my-B//2; CW=B*Z+8
sheet=Image.new('RGB',(len(I)*CW+8,26+18+B+8+18+B*Z+8),(16,18,24)); d=ImageDraw.Draw(sheet)
d.text((8,5),"LAB CELL, THE RING'S CLOUD'S FOLD LINE (CLEAR_CLOUD.ring.line): iPad, rest, rain, the 8 PM cloud; the build is tree 37's (939550c6) with one lab knob; ONE box of 200 px, x %d..%d y %d..%d, for the picture and every frame; 1 to 1 above, 3 times below. Not a candidate."%(x0,x0+B,y0,y0+B),font=f,fill=(230,230,230))
for col,(name,im) in enumerate(I):
    X=8+col*CW; c=im.crop((x0,y0,x0+B,y0+B))
    d.text((X,26),name+', 1 to 1',font=f,fill=(255,255,255)); sheet.paste(c,(X,44))
    d.text((X,44+B+8),name+', 3 times',font=f,fill=(255,255,255)); sheet.paste(c.resize((B*Z,B*Z),Image.NEAREST),(X,44+B+26))
sheet.save('/tmp/s110/cloud/cloud-sheet.png'); print(sheet.size)
lum=lambda p:0.2126*p[...,0]+0.7152*p[...,1]+0.0722*p[...,2]
a={n:np.asarray(im).astype(int) for n,im in I}; names=list(a); out=[]
base=a[names[1]]; H,W,_=base.shape
out.append('CHANGED PIXELS against the page as it stands (any channel by more than 2), the whole page 2388 x 1668 and the box:')
for n in names[2:]:
    dd=np.abs(a[n]-base).max(2); m=dd>2; ys,xs=np.nonzero(m); inb=m[y0:y0+B,x0:x0+B].sum()
    out.append('%s: all %d, in the box %d, outside it %d; the changed px span x %d..%d y %d..%d; max change %d; mean luma change over the changed px %+.1f'%(n,m.sum(),inb,m.sum()-inb,xs.min(),xs.max(),ys.min(),ys.max(),dd.max(),(lum(a[n].astype(float))-lum(base.astype(float)))[m].mean()))
open('/tmp/s110/cloud/cloud-numbers.txt','w').write('\n'.join(out)+'\n'); print('\n'.join(out))
# Cuts (added after the first look): an upright cut down through the top of the big lobe, luma a px, from the sky above into the body; the picture at its own lobe's column (x 865), ours at x 869.
# And the white of the edge: px in the box of luma 200 or more, and 170 or more (the box holds the hour's white mark and the letters too: the same in all four of ours, so the DIFFERENCE between frames is the cloud's).
out.append('')
out.append('UPRIGHT CUT down through the big lobe top, luma a px (mean of 3 columns), y 866..895:')
for n in names:
    x=865 if n.startswith('PICTURE') else 869; l=lum(a[n][866:896,x-1:x+2].astype(float)).mean(1)
    out.append('%-42s x %d: %s'%(n,x,' '.join('%3d'%v for v in l)))
out.append('')
for n in names:
    l=lum(a[n][y0:y0+B,x0:x0+B].astype(float)); out.append('%-42s px in the box of luma >= 200: %d; >= 170: %d'%(n,(l>=200).sum(),(l>=170).sum()))
open('/tmp/s110/cloud/cloud-numbers.txt','w').write('\n'.join(out)+'\n'); print('\n'.join(out[4:]))

# cell.py <rim|cover|joint|mass>: the lead's ruling of Dec 11, 2:28 AM MT, 2 and 3: two lab cells on the ring's cloud (CLEAR_CLOUD.ring, settings.ts 376; read at index.ts 135).
# rim: the rim alone (30 as it stands, 15, 6, 2, 0) with bright 3. cover: the cover alone (0.52 as it stands, 0.7, 0.85, 1.0) with bright 1.5 and the rim at 30.
# joint (my pick carried as lab only by the lead's word of Dec 11, 8:16 AM MT): a check, then bright 0.45, 0.2, 0 with cover 1.0 and rim 6, then bright 0 with cover 0.52 and rim 6.
# mass (the same word): shrink 0.78 as it stands, 1.0, 1.25, 1.6, and 1.25 with thinBright 4, all at bright 0.1, cover 1.0, rim 6.
# Tree 37's build (939550c6) + one lab knob (in no tree); ONE page, iPad at rest (frame 600, rain).
# ONE box of 200 px, x 774..974 y 814..1014, for the picture and every frame; 1 to 1 above, 3 times below (nearest). The same upright cut and boxes as bright.py and sky.py.
import sys
from PIL import Image, ImageDraw, ImageFont
import numpy as np
which=sys.argv[1]
A='/home/user/workspace/Weather-App/references/approved/screens/ipad/Weather App - iPad 01 Now - 2388x1668.png'
op=lambda p:Image.open(p).convert('RGB')
if which=='rim':
    F=[('rim 30 AS IT STANDS, bright 3','rim1-r30'),('rim 15, bright 3','rim1-r15'),('rim 6, bright 3','rim1-r6'),('rim 2, bright 3','rim1-r2'),('rim 0, bright 3','rim1-r0')]
    T="LAB CELL, THE RING'S CLOUD'S RIM ALONE (CLEAR_CLOUD.ring.rim, the outline's lit line) with the body at bright 3"
elif which=='joint':
    F=[('CHECK bright 1.5, cover 1.0, rim 30','jn1-k'),('bright 0.45, cover 1.0, rim 6','jn1-j45'),('bright 0.2, cover 1.0, rim 6','jn1-j20'),('bright 0, cover 1.0, rim 6','jn1-j0'),('bright 0, cover 0.52, rim 6','jn1-s0')]
    T="LAB CELL, THE RING'S CLOUD, JOINT (CLEAR_CLOUD.ring.bright, .cover and .rim together)"
elif which=='mass':
    F=[('shrink 0.78 AS IT STANDS; bright 0.1, cover 1, rim 6','ms1-m78'),('shrink 1.0; bright 0.1, cover 1, rim 6','ms1-m100'),('shrink 1.25; bright 0.1, cover 1, rim 6','ms1-m125'),('shrink 1.6; bright 0.1, cover 1, rim 6','ms1-m160'),('shrink 1.25, thinBright 4; bright 0.1, cover 1, rim 6','ms1-t125')]
    T="LAB CELL, THE RING'S CLOUD'S MASSES (CLEAR_CLOUD.ring.shrink, and .thinBright) at bright 0.1, cover 1.0, rim 6"
else:
    F=[('cover 0.52 AS IT STANDS, bright 1.5','cov1-c52'),('cover 0.7, bright 1.5','cov1-c70'),('cover 0.85, bright 1.5','cov1-c85'),('cover 1.0, bright 1.5','cov1-c100')]
    T="LAB CELL, THE RING'S CLOUD'S COVER ALONE (CLEAR_CLOUD.ring.cover, the most the vapour hides) with bright 1.5 and the rim at 30"
I=[('PICTURE, approved iPad 01 Now',op(A))]+[('%s (tree 37 + lab knob)'%n,op('/tmp/s110/seat/%s.png'%k)) for n,k in F]
STAND=op('/tmp/s110/seat/cb1-v0.png')
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',13)
B,Z=200,3; mx,my=874,914; x0,y0=mx-B//2,my-B//2; CW=B*Z+8
sheet=Image.new('RGB',(len(I)*CW+8,26+18+B+8+18+B*Z+8),(16,18,24)); d=ImageDraw.Draw(sheet)
d.text((8,5),T+": iPad, rest, rain, the 8 PM cloud; the build is tree 37's (939550c6) with one lab knob; ONE box of 200 px, x %d..%d y %d..%d, for the picture and every frame; 1 to 1 above, 3 times below. Not a candidate."%(x0,x0+B,y0,y0+B),font=f,fill=(230,230,230))
for col,(name,im) in enumerate(I):
    X=8+col*CW; c=im.crop((x0,y0,x0+B,y0+B))
    d.text((X,26),name+', 1 to 1',font=f,fill=(255,255,255)); sheet.paste(c,(X,44))
    d.text((X,44+B+8),name+', 3 times',font=f,fill=(255,255,255)); sheet.paste(c.resize((B*Z,B*Z),Image.NEAREST),(X,44+B+26))
sheet.save('/tmp/s110/cloud/%s-sheet.png'%which)
lum=lambda p:0.2126*p[...,0]+0.7152*p[...,1]+0.0722*p[...,2]
a={n:np.asarray(im).astype(float) for n,im in I}; names=list(a); out=[]
out.append('UPRIGHT CUT down through the big lobe top, luma a px (mean of 3 columns), y 866..895; the picture at x 865, ours at x 869:')
for n in names:
    x=865 if n.startswith('PICTURE') else 869; l=lum(a[n][866:896,x-1:x+2]).mean(1); out.append('%-52s %s'%(n,' '.join('%3d'%v for v in l)))
out.append('')
out.append("THE BODY, median R G B (luma): a 16 px box at the body's middle (the picture's at 871,912; ours at 876,905); a 12 px box on the upper left lobe (the picture's at 858,888; ours at 862,884); THE GROUND: 12 px boxes left at the lobe top's level (790,870), left at the body's middle (790,905), right at the body's middle (950,905). THE ORDER: each over the first ground box (the lead's marks from the picture: middle about 0.8, lobe about 1.05):")
for n in names:
    p=n.startswith('PICTURE'); (bx,by),(ux,uy)=((871,912),(858,888)) if p else ((876,905),(862,884))
    m=np.median(a[n][by-8:by+8,bx-8:bx+8].reshape(-1,3),0); u=np.median(a[n][uy-6:uy+6,ux-6:ux+6].reshape(-1,3),0)
    g=[np.median(a[n][y-6:y+6,x-6:x+6].reshape(-1,3),0) for x,y in ((790,870),(790,905),(950,905))]
    out.append('%-58s middle %3d %3d %3d (%3d); lobe %3d %3d %3d (%3d); ground %s; middle/ground %.2f, lobe/ground %.2f'%(n,m[0],m[1],m[2],lum(m),u[0],u[1],u[2],lum(u),', '.join('%d'%lum(v) for v in g),lum(m)/lum(g[0]),lum(u)/lum(g[0])))
out.append('')
out.append('A LEVEL ROW through the body, luma a px (mean of 5 rows), every 4th px: the picture y 912 x 812..932; ours y 905 x 820..940:')
for n in names:
    p=n.startswith('PICTURE'); y=912 if p else 905; xa=812 if p else 820; l=lum(a[n][y-2:y+3,xa:xa+121]).mean(0)[::4]; out.append('%-52s %s'%(n,' '.join('%3d'%v for v in l)))
out.append('')
base=np.asarray(STAND).astype(float); first=a[names[1]]
out.append('PX CHANGED (any channel by over 2), against the page as it stands (tree 37, cb1-v0) and against this turn\'s first frame:')
for n in names[1:]:
    r=[]
    for nm,b in (('the page as it stands',base),("this turn's first frame",first)):
        dd=np.abs(a[n]-b).max(2); m=dd>2
        if m.sum()==0: r.append('%s: none'%nm); continue
        ys,xs=np.nonzero(m); r.append('%s: all %d, in the box %d; span x %d..%d y %d..%d; mean luma change %+.1f'%(nm,m.sum(),m[y0:y0+B,x0:x0+B].sum(),xs.min(),xs.max(),ys.min(),ys.max(),(lum(a[n])-lum(b))[m].mean()))
    out.append('%s: %s'%(n,'; '.join(r)))
out.append('')
out.append("THE OUTLINE: over the cloud's own box (ours x 826..922, y 866..940), the px brighter than 180 luma, than 150, and the brightest:")
for n in names[1:]:
    l=lum(a[n][866:941,826:923]); out.append('%-52s over 180: %4d; over 150: %4d; brightest %3d'%(n,(l>180).sum(),(l>150).sum(),l.max()))
open('/tmp/s110/cloud/%s-numbers.txt'%which,'w').write('\n'.join(out)+'\n'); print('\n'.join(out)); print(sheet.size)

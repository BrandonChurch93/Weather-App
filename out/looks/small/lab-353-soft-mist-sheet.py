# mist.py: row 353, my half, LAB (the lead's ruling of Dec 11, 2026, 8:29 AM MT, 5): the turn mist-t1. No picture stands beside it: no approved picture shows an hour forming.
# Sheet B: three hours (the same boxes of the page in every frame), each 1 to 1 and 4 times (nearest), the five frames in rows. Sheet A: the ring's box of the page at 1 to 1, k beside the pick.
from PIL import Image, ImageDraw, ImageFont
import sys
N=sys.argv[1] if len(sys.argv)>1 else 'mst1'
F=[('k','k: AS IT STANDS on the lab base (cover 1, soft 0.2, by the face\'s turn alone)'),('c6','c6: cover 0.6'),('r10','r10: cover 0.6, thinning from the middle to nothing at 1.0 half widths, soft 0.6'),('r13','r13: cover 0.75, to nothing at 1.3 half widths, soft 0.6'),('l10','l10: as r10, lumps 3, eat 0.25')]
H=[('the 9 PM seat',(764,672)),('the 8 PM seat',(814,854)),('the top seat',(1133,304))]  # each box 120 x 110 px of the page
bw,bh,Z=120,110,4
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',14)
cw=bw+8+bw*Z+12; rh=20+bh*Z+10
B=Image.new('RGB',(8+3*cw,64+len(F)*rh),(16,18,24)); d=ImageDraw.Draw(B)
d.text((8,4),"LAB, ROW 353, THE HOUR'S MIST (way B's cell 3, RING_FORM): iPad, rain, AT REST, all twelve hours HELD at glass 0, vapour 1 (the mist whole and alone). A held stage, not a film frame. Not passed, not a candidate.",font=f,fill=(230,230,230))
d.text((8,22),"The build: lab/markBase17 00496738 + the stage's cell \"ii at 3 beats\" (patch sha256 8f73106c087352ca) + one lab name of mine (`radius`). No approved picture shows an hour forming: nothing stands beside it.",font=f,fill=(230,230,230))
d.text((8,40),"Three hours, the same boxes of the page (120 x 110 px) in every frame: each 1 to 1 at the left, 4 times at the right. "+'; '.join('%s x %d..%d y %d..%d'%(n,x,x+bw,y,y+bh) for n,(x,y) in H),font=f,fill=(230,230,230))
for r,(k,name) in enumerate(F):
    im=Image.open('/tmp/s110/seat/%s-%s.png'%(N,k)).convert('RGB'); Y=64+r*rh; d.text((8,Y),name,font=f,fill=(255,255,255))
    for c,(hn,(x,y)) in enumerate(H):
        X=8+c*cw; cr=im.crop((x,y,x+bw,y+bh)); B.paste(cr,(X,Y+20)); B.paste(cr.resize((bw*Z,bh*Z),Image.NEAREST),(X+bw+8,Y+20))
B.save('mist-sheetB.png'); print(B.size)
pick=sys.argv[2] if len(sys.argv)>2 else 'r13'
A=Image.new('RGB',(8+2*1008,44+1000),(16,18,24)); d=ImageDraw.Draw(A)
d.text((8,4),"LAB, ROW 353, THE HOUR'S MIST, the ring's box of the page (x 560..1560, y 330..1330) at 1 to 1. Left: k, as it stands on the lab base. Right: "+dict(F)[pick]+". All twelve hours HELD at glass 0, vapour 1. Not passed.",font=f,fill=(230,230,230))
d.text((8,22),"The build: lab/markBase17 00496738 + the stage's cell \"ii at 3 beats\" + one lab name of mine (`radius`). iPad, rain, at rest.",font=f,fill=(230,230,230))
for i,k in enumerate(('k',pick)): A.paste(Image.open('/tmp/s110/seat/%s-%s.png'%(N,k)).convert('RGB').crop((560,330,1560,1330)),(8+i*1008,44))
A.save('mist-sheetA.png'); print(A.size)
for r in range(len(F)): B.crop((0,64+r*rh-2,8+3*cw,64+(r+1)*rh)).save('_mB%d.png'%r)

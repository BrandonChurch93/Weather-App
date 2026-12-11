# mist3.py: row 353, my half, LAB: THE BODY OUT OF THE HEART OF THE BREATH, a held ladder (turns mist-t1, mist-t2, mist-t3). Two hours, the same boxes of the page in every frame, 3 times (nearest) with the 1 to 1 at its corner.
from PIL import Image, ImageDraw, ImageFont
C=[('mst1','r13','glass 0'),('mst3','g12','glass 1/8'),('mst3','g25','glass 1/4'),('mst3','g37','glass 3/8'),('mst3','g50','glass 1/2'),('mst3','g75','glass 3/4'),('mst2','s50','THE BASE at glass 1/2 (half glass, half its cover)')]
H=[('the 9 PM seat',(764,672)),('the top seat',(1133,304))]
bw,bh,Z=120,110,3
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',14)
cw=bw*Z+10; rh=20+bh*Z+8+bh+8
W=8+len(C)*cw; S=Image.new('RGB',(W,64+len(H)*rh),(16,18,24)); d=ImageDraw.Draw(S)
d.text((8,4),"LAB, ROW 353, THE BODY OUT OF THE HEART OF THE BREATH: iPad, rain, AT REST, all twelve hours HELD at each stage, vapour 1. Held stages, not film frames. Not passed, not a candidate. The mist: r13 (cover 0.75, to nothing at 1.3 half widths, soft 0.6), going over the whole of the glass. The body: no cover of its own, its glass clearing from its middle outward (spread 1, by 1.3 half widths).",font=f,fill=(230,230,230))
d.text((8,22),"The build: lab/markBase17 00496738 + the stage's cell \"ii at 3 beats\" (patch sha256 8f73106c087352ca) + two lab names of mine (`radius`, the forming body's own numbers). No approved picture shows an hour forming: nothing stands beside it.",font=f,fill=(230,230,230))
d.text((8,40),"Each cell: 3 times above, 1 to 1 below, the same boxes of the page (120 x 110 px). "+'; '.join('%s x %d..%d y %d..%d'%(n,x,x+bw,y,y+bh) for n,(x,y) in H),font=f,fill=(230,230,230))
Y=64
for hn,(x,y) in H:
    for c,(t,k,lab) in enumerate(C):
        im=Image.open('/tmp/s110/seat/%s-%s.png'%(t,k)).convert('RGB'); X=8+c*cw
        d.text((X,Y),lab[:52],font=f,fill=(255,255,255))
        cr=im.crop((x,y,x+bw,y+bh)); S.paste(cr.resize((bw*Z,bh*Z),Image.NEAREST),(X,Y+20)); S.paste(cr,(X,Y+20+bh*Z+8))
    Y+=rh
S.save('mist-sheetD.png'); print(S.size)
for r in range(len(H)): S.crop((0,(64+r*rh) if r else 0,W//2+60,64+(r+1)*rh)).save('_mD%da.png'%r); S.crop((W//2-200,(64+r*rh),W,64+(r+1)*rh)).save('_mD%db.png'%r)

# mist2.py: row 353, my half, LAB (the lead's ruling of Dec 11, 2026, 8:29 AM MT, 5): THE HANDOVER, a held ladder. Turns mist-t1 (glass 0) and mist-t2 (glass 1/8, 1/4, 1/2).
# Two rows of four stages: the base's mist above, the soft mist r13 below, three hours, the same boxes of the page in every frame, 4 times (nearest) with the 1 to 1 at its corner.
from PIL import Image, ImageDraw, ImageFont
R=[('AS IT STANDS on the lab base (cover 1, soft 0.2)',[('mst1','k','glass 0'),('mst2','b12','glass 1/8'),('mst2','b25','glass 1/4'),('mst2','s50','glass 1/2 (the mist gone: one frame serves both rows)')]),
   ('SOFT, r13 (cover 0.75, to nothing at 1.3 half widths, soft 0.6)',[('mst1','r13','glass 0'),('mst2','s12','glass 1/8'),('mst2','s25','glass 1/4'),('mst2','s50','glass 1/2')])]
H=[('the 9 PM seat',(764,672)),('the top seat',(1133,304))]
bw,bh,Z=120,110,3
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',14)
cw=bw+6+bw*Z+10; rh=20+bh*Z+8
W=8+4*cw; S=Image.new('RGB',(W,64+2*len(H)*rh+2*24),(16,18,24)); d=ImageDraw.Draw(S)
d.text((8,4),"LAB, ROW 353, THE HANDOVER from the mist to the glass: iPad, rain, AT REST, all twelve hours HELD at each stage, vapour 1. Held stages, not film frames. Not passed, not a candidate.",font=f,fill=(230,230,230))
d.text((8,22),"The build: lab/markBase17 00496738 + the stage's cell \"ii at 3 beats\" (patch sha256 8f73106c087352ca) + one lab name of mine (`radius`). No approved picture shows an hour forming: nothing stands beside it.",font=f,fill=(230,230,230))
d.text((8,40),"Each cell: 1 to 1 at the left, 3 times at the right, the same boxes of the page (120 x 110 px). "+'; '.join('%s x %d..%d y %d..%d'%(n,x,x+bw,y,y+bh) for n,(x,y) in H),font=f,fill=(230,230,230))
Y=64
for name,cells in R:
    d.text((8,Y+4),name,font=f,fill=(255,220,120)); Y+=24
    for hn,(x,y) in H:
        for c,(t,k,lab) in enumerate(cells):
            im=Image.open('/tmp/s110/seat/%s-%s.png'%(t,k)).convert('RGB'); X=8+c*cw
            d.text((X,Y),'%s, %s'%(lab[:44],hn) if c<3 or True else lab,font=f,fill=(255,255,255))
            cr=im.crop((x,y,x+bw,y+bh)); S.paste(cr,(X,Y+20)); S.paste(cr.resize((bw*Z,bh*Z),Image.NEAREST),(X+bw+6,Y+20))
        Y+=rh
S.save('mist-sheetC.png'); print(S.size)
S.crop((0,0,W,64+24+2*rh)).save('_mC0.png'); S.crop((0,64+24+2*rh,W,S.size[1])).save('_mC1.png')

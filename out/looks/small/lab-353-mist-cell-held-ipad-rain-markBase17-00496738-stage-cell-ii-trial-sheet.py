# The mist cell, turn A: the breath's light. Two seats, the same boxes of the page in every frame, 1 to 1 and 3 times; the hour at rest on this base last.
from PIL import Image, ImageDraw, ImageFont
import numpy as np, sys
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',13)
cells=[('mc1-k','k: as it stands (sun 1, fill 1)'),('mc1-a','a: sun 0, fill 1'),('mc1-b','b: sun 1, fill 0.5'),('mc1-c','c: sun 0.5, fill 0.5'),('mc1-d','d: sun 0, fill 0.5'),('mst4-rest','THE HOUR AT REST (the glass it becomes)')]
boxes=[(764,672,884,782),(1133,304,1253,414)]
W=len(cells)*364+4; S=Image.new('RGB',(W,56+2*(330+16+114)),(16,18,24)); d=ImageDraw.Draw(S)
d.text((4,3),"LAB, ROW 353, THE MIST CELL, turn A: THE BREATH'S LIGHT. iPad, rain, AT REST, all twelve hours HELD at glass 0, vapour 1 (held stages, not film frames). Not passed, not a candidate. The mist: cover 0.75, to nothing at 1.3 half widths, soft 0.6.",font=f,fill=(230,230,230))
d.text((4,19),"The build: lab/markBase17 00496738 + the stage's cell \"ii at 3 beats\" + my lab lines. 'sun' and 'fill': times the family's own shares for a small body's vapour. No approved picture shows an hour forming: nothing stands beside it.",font=f,fill=(230,230,230))
d.text((4,35),"Each cell: 3 times above, 1 to 1 below, the same boxes of the page (120 x 110 px): the 9 PM seat x 764..884 y 672..782; the top seat x 1133..1253 y 304..414. Under each: the mean of 9 x 9 px at the seat's heart, R G B.",font=f,fill=(230,230,230))
for i,(k,name) in enumerate(cells):
    im=Image.open('/tmp/s110/seat/%s.png'%k).convert('RGB'); a=np.asarray(im).astype(float)
    for j,b in enumerate(boxes):
        c=im.crop(b); y=56+j*(330+16+114)
        cx,cy=(b[0]+b[2])//2,(b[1]+b[3])//2+ (0 if j==0 else 0)
        m=a[cy-4:cy+5,cx-4:cx+5].reshape(-1,3).mean(0)
        d.text((4+i*364,y),name+'   %d %d %d'%tuple(m.round()),font=f,fill=(255,255,255))
        S.paste(c.resize((360,330),Image.LANCZOS),(4+i*364,y+16)); S.paste(c,(4+i*364,y+16+334))
S.save('mc1-sheet.png'); print(S.size)

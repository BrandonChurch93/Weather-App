# Row 353, the mist cell: the 5 PM seat, EVERY film frame of its forming, the mist cell's pane over the 9:15 clip's cell, the same box of the capture (x 295..415 y 372..472 of the 540) at 2 times (nearest). [glass, vapour] of hour 5 over each.
import json
from PIL import Image, ImageDraw, ImageFont
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12)
rows={j['frame']:j for j in map(json.loads,open('/tmp/s110/m353/s3.jsonl'))}; F=list(range(139,161)); B=(295,372,415,472)
S=Image.new('RGB',(len(F)//2*244+4,22+2*(2*(200+2)+18)),(16,20,28)); d=ImageDraw.Draw(S)
d.text((4,3),"Row 353, THE MIST CELL (lab), the 5 PM seat, EVERY film frame of its forming, 2 times (nearest), box x 295..415 y 372..472 of the capture. In each pair: ABOVE the mist cell (blue grey breath, rim held back), BELOW the 9:15 clip's cell (white breath, line whole). [glass, vapour] over each.",font=f,fill=(235,235,235))
for n,fr in enumerate(F):
    x=4+(n%11)*244; y=22+(n//11)*(2*202+18); h=[q for q in rows[fr]['hours'] if q[0]==5][0]
    d.text((x,y),'f%d [%s, %s]'%(fr,h[1],h[2]),font=f,fill=(255,255,255))
    for r,s in enumerate(('s3','s1')): S.paste(Image.open('/tmp/s110/m353/%s-cell-f%d.png'%(s,fr)).convert('RGB').crop(B).resize((240,200),Image.NEAREST),(x,y+16+r*202))
S.save('/tmp/s110/m353/mc-seat5.png'); print(S.size)
w,h=S.size; S.crop((0,0,w//2+2,h)).save('/tmp/s110/m353/_mcs5a.png'); S.crop((w//2-2,0,w,h)).save('/tmp/s110/m353/_mcs5b.png')

# sheet8.py: row 353's lab cell "the hour grows from the tube": the FIRST hour to form in the ring's entrance (the stage's road: 1408 x 852, size=ipad, rain, Desktop to iPad,
# started at bar 33), eight film frames of its forming, captured at scale 2 and shown px for px (2 to 1 of the page). Above: the lab base (lab/markBase17 00496738, way B). Below: the cell.
import json, sys
from PIL import Image, ImageDraw, ImageFont
D='/tmp/s110/g353/'; F=(121,122,123,124,126,128,130,132); cx,cy=int(sys.argv[1]),int(sys.argv[2]); hw,hh=120,110
rows={r['frame']:r for r in map(json.loads,open(D+'s2.jsonl'))}
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',15)
W=2*hw; H=2*hh; s=Image.new('RGB',(len(F)*(W+6)+6,2*(H+6)+84),(16,20,28)); d=ImageDraw.Draw(s)
d.text((6,4),"Row 353, LAB cell \"the hour grows from the tube\": the first hour to form, eight film frames of the entrance (30 a beat), scale 2 px for px (2 to 1), box %d by %d px of the page." % (hw,hh),fill=(235,235,235),font=font)
d.text((6,24),"ABOVE: the lab base (lab/markBase17 00496738, way B): the mist grows from a point at the hour's middle. BELOW: the cell: it swells out of the tube's line. Not a candidate; nothing in a tree.",fill=(235,235,235),font=font)
for k,f in enumerate(F):
    h=[x for x in rows[f]['hours'] if x[0]==2][0]; x=6+k*(W+6)
    d.text((x,46),'frame %d' % f,fill=(235,235,235),font=font); d.text((x,64),'vapour %.2f glass %.2f' % (h[2],h[1]),fill=(200,210,225),font=font)
    for r,p in enumerate(('base','cell')):
        s.paste(Image.open(D+'s2-%s-f%d.png' % (p,f)).convert('RGB').crop((cx-hw,cy-hh,cx+hw,cy+hh)),(x,84+r*(H+6)))
s.save(sys.argv[3]); print(s.size)

# sheet.py: D449 (2), the neck: the strip at 6x (the same box as D442's strip) of the seven held steps and the stage's frame, and the close box at 12x beside the union's (cut from the pushed close sheet of D442, 82d37fd5).
from PIL import Image, ImageDraw, ImageFont
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',12)
W,H,Z=210,84,6; box=(1205,372,1205+W,372+H)
cells=[('s222_5','step 222.5: before the touch'),('s223_25','223.25: just short of the touch'),('s223_5','223.5: touched'),('s224','224'),('s224_25','224.25: the stage\'s frame 116 (224.23) to the sixteenth, EXTRA'),('s224_75','224.75'),('s225_5','225.5'),('s226_0625','226.0625: one place, the ring\'s own tube')]
S=Image.new('RGB',(2*(W*Z+8)+8,4*(H*Z+22)+24),(18,18,22)); d=ImageDraw.Draw(S)
d.text((6,4),"D449 (2) lab, THE NECK over the D442 lab base (lab/markBase17 00496738 + cell C + D442) | iPad capture 2x, frame 600, rain, bare tube held by the knob | box %d,%d %dx%d at %dx, where the two ends meet"%(box[0],box[1],W,H,Z),fill=(230,230,230),font=f)
for n,(nm,cap) in enumerate(cells):
    im=Image.open('/tmp/s110/seat/neck-%s.png'%nm).convert('RGB').crop(box); r,c=divmod(n,2); x0=8+c*(W*Z+8); y0=22+r*(H*Z+22)
    d.text((x0,y0),cap,fill=(230,230,230),font=f); S.paste(im.resize((W*Z,H*Z),Image.NEAREST),(x0,y0+14))
S.save('/tmp/s110/neck/neck-strip.png'); print(S.size)
# the close: box 1335,392 64x48 at 12x; top row the union's cells cut from the pushed close sheet (7 cells of 768x576 from y 16, 4 a row, 8 px apart), bottom rows the neck's own
OLD=Image.open('/home/user/workspace/Weather-App/out/looks/small/lab-353-D442-union-ipad-rain-close-box64x48-12x.png').convert('RGB')
cb=(1335,392,1335+64,392+48); CZ=8; cw,ch=64*CZ,48*CZ
pick=[('s223_5','223.5',2),('s224','224',3),('s224_25','224.25 (the stage\'s frame; no union cell was drawn at it)',None),('s224_75','224.75',4),('s225_5','225.5',5)]
C=Image.new('RGB',(len(pick)*(cw+8)+8,2*(ch+20)+24),(18,18,22)); d=ImageDraw.Draw(C)
d.text((6,4),"D449 (2) lab, close: box 1335,392 64x48 at 8x | top row: THE UNION (D442, cut from the pushed close sheet, scaled from its 12x) | bottom row: THE NECK",fill=(230,230,230),font=f)
for n,(nm,cap,old) in enumerate(pick):
    x0=8+n*(cw+8)
    d.text((x0,22),'union, step '+cap if old is not None else 'union: '+cap,fill=(230,230,230),font=f)
    if old is not None:
        r,c=divmod(old,4); ox=8+c*776; oy=32+r*598
        C.paste(OLD.crop((ox,oy,ox+768,oy+576)).resize((cw,ch),Image.NEAREST),(x0,36))
    d.text((x0,36+ch+4),'neck, step '+cap,fill=(230,230,230),font=f)
    C.paste(Image.open('/tmp/s110/seat/neck-%s.png'%nm).convert('RGB').crop(cb).resize((cw,ch),Image.NEAREST),(x0,36+ch+18))
C.save('/tmp/s110/neck/neck-close.png'); print(C.size, OLD.size)

# sheet4.py: the lead's word of Dec 11, 8:26:54 AM MT: the masses' turn (mass-t1) beside approved iPad 01 at 1 to 1 and 4 times. From the held stills, no draw.
# ONE box of 200 px, x 774..974 y 814..1014, for the picture and every frame; 1 to 1 above, 4 times below (nearest). Two rows of three so each cell is whole on a screen.
from PIL import Image, ImageDraw, ImageFont
A='/home/user/workspace/Weather-App/references/approved/screens/ipad/Weather App - iPad 01 Now - 2388x1668.png'
op=lambda p:Image.open(p).convert('RGB')
I=[('PICTURE, approved iPad 01 Now',op(A))]+[(n+' (tree 37 939550c6 + lab knob)',op('/tmp/s110/seat/ms1-%s.png'%k)) for n,k in (('shrink 0.78 AS IT STANDS','m78'),('shrink 1.0','m100'),('shrink 1.25','m125'),('shrink 1.6','m160'),('shrink 1.25, thinBright 4','t125'))]
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',14)
B,Z=200,4; x0,y0=774,814; CW=B+8+B*Z+8; RH=20+B*Z+8
sheet=Image.new('RGB',(3*CW+8,44+2*RH),(16,18,24)); d=ImageDraw.Draw(sheet)
d.text((8,4),"LAB CELL, THE RING'S CLOUD'S MASSES (CLEAR_CLOUD.ring.shrink, .thinBright) at bright 0.1, cover 1.0, rim 6: iPad, rest, rain, the 8 PM cloud. The build: tree 37 (939550c6) with one lab knob. Not a candidate, not passed.",font=f,fill=(230,230,230))
d.text((8,22),"ONE box of 200 px, x %d..%d y %d..%d, for the picture and every frame: each cell 1 to 1 at the left, 4 times at the right."%(x0,x0+B,y0,y0+B),font=f,fill=(230,230,230))
for i,(name,im) in enumerate(I):
    X=8+(i%3)*CW; Y=44+(i//3)*RH; c=im.crop((x0,y0,x0+B,y0+B))
    d.text((X,Y),name,font=f,fill=(255,255,255)); sheet.paste(c,(X,Y+20)); sheet.paste(c.resize((B*Z,B*Z),Image.NEAREST),(X+B+8,Y+20))
sheet.save('mass-sheet-4x.png'); print(sheet.size)
sheet.crop((0,0,CW+8+CW,44+RH)).save('_s4a.png'); sheet.crop((CW*2,0,3*CW+8,44+RH)).save('_s4b.png'); sheet.crop((CW,44+RH-4,3*CW+8,44+2*RH)).save('_s4c.png')

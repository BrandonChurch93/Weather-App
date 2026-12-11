# Row 353, the mist cell: the cell's held ladder above the soft mist's as it stands. Two seats at 1 to 1 (200 x 150 px boxes of the page), then the 9 PM seat at 2 times (120 x 110 px box).
from PIL import Image, ImageDraw, ImageFont
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',13)
st=['vapour 1/2, glass 0','vapour 1, glass 0','glass 1/8','glass 1/4','glass 3/8','glass 1/2','glass 3/4','AT REST']
cell=['mc5-v50','mc5-v100','mc5-g12','mc5-g25','mc5-g37','mc5-g50','mc5-g75','mst4-rest']
was=['mst4-v50','mc1-k','mst3-g12','mst3-g25','mst3-g37','mst3-g50','mst3-g75','mst4-rest']
im={k:Image.open('/tmp/s110/seat/%s.png'%k).convert('RGB') for k in set(cell+was)}
A=(725,652,925,802); T=(1093,284,1293,434); A2=(764,672,884,782)
W=8*244+8; H=74+4*168+2*240+8; S=Image.new('RGB',(W,H),(16,18,24)); d=ImageDraw.Draw(S)
d.text((4,3),"LAB, ROW 353, THE MIST CELL (the lead's GO of 10:22 AM MT, Dec 11): iPad, rain, AT REST, all twelve hours HELD at each stage (held stages, not film frames). Not passed, not a candidate. No approved picture shows an hour forming: nothing stands beside it.",font=f,fill=(230,230,230))
d.text((4,19),"THE CELL: the breath takes the horizon's blue for the zenith's white (fill 0.35 of the family's, horizon 6); the body's rim line starts at 0.05 of its own and comes by the square of the glass. AS IT STANDS: the soft mist of the 9:15 clip (white breath, line whole).",font=f,fill=(230,230,230))
d.text((4,35),"The build: lab/markBase17 00496738 + the stage's cell \"ii at 3 beats\" + my lab lines (soft mist, ride, mist cell). The last column is the hour at rest on this base, the same still in every row.",font=f,fill=(230,230,230))
d.text((4,51),"Rows 1 to 4 at 1 TO 1: the 9 PM seat (x 725..925 y 652..802), the cell over as it stands; then the top seat (x 1093..1293 y 284..434), the same. Rows 5, 6 at 2 TIMES: the 9 PM seat (x 764..884 y 672..782), the cell over as it stands.",font=f,fill=(230,230,230))
y=74
for box,rows in ((A,(('CELL',cell),('AS IT STANDS',was))),(T,(('CELL',cell),('AS IT STANDS',was)))):
    for name,row in rows:
        for i,k in enumerate(row):
            d.text((4+i*244,y),('%s: %s'%(name,st[i]))[:36],font=f,fill=(255,255,255)); S.paste(im[k].crop(box),(4+i*244+20,y+16))
        y+=168
for name,row in (('CELL',cell),('AS IT STANDS',was)):
    for i,k in enumerate(row):
        d.text((4+i*244,y),('%s: %s, 2x'%(name,st[i]))[:36],font=f,fill=(255,255,255)); S.paste(im[k].crop(A2).resize((240,220),Image.LANCZOS),(4+i*244,y+16))
    y+=240
S.save('mc5-sheet.png'); print(S.size)
S.crop((0,74,W,74+2*168)).save('_mc5-a.png'); S.crop((0,74+2*168,W,74+4*168)).save('_mc5-b.png'); S.crop((0,74+4*168,W,H)).save('_mc5-c.png')

# cuts.py: approved iPad 01, the ring's tube cut across at seventeen places (no draw). From the ring's middle (1192.1, 739.1), angle counted counterclockwise from the right (90 = top), r 344 to 396 by 2 device px, inner to outer; each value the middle of three cuts 0.3 degrees apart, luma 0.2126 R + 0.7152 G + 0.0722 B. Places 120, 160, 200, 225, 240, 300, 340 cross an hour's icon or the NOW light and are not read.
import math
from PIL import Image
P='references/approved/screens/ipad/Weather App - iPad 01 Now - 2388x1668.png'
im=Image.open(P).convert('RGB'); cx,cy=1192.1,739.1
def lum(p): return round(0.2126*p[0]+0.7152*p[1]+0.0722*p[2])
for a in (0,20,45,60,75,105,120,135,160,200,225,240,255,285,300,315,340):
    row=[]
    for r in range(344,398,2):
        v=[]
        for da in (-0.3,0,0.3):
            t=math.radians(a+da); v.append(lum(im.getpixel((round(cx+r*math.cos(t)),round(cy-r*math.sin(t))))))
        row.append(sorted(v)[1])
    print(f'{a:3d} deg, row {round(cy-370*math.sin(math.radians(a)))} ({(939-(cy-370*math.sin(math.radians(a))))/50.6:+.1f} deg to the sky line at row 939, 50.6 rows a degree): '+' '.join(f'{x:3d}' for x in row))

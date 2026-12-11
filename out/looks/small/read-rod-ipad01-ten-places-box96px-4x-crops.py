# crops.py: approved iPad 01 at 4x on the ring's tube, eight places (no draw; the picture alone). Boxes 96 px square about the tube's middle line r 370 from the ring's middle (1192.1, 739.1); y down, angle counted counterclockwise from the right (90 = top).
import math
from PIL import Image
P='/home/user/workspace/Weather-App/references/approved/screens/ipad/Weather App - iPad 01 Now - 2388x1668.png'
im=Image.open(P).convert('RGB'); cx,cy=1192.1,739.1
for a in (0,45,75,105,135,180,225,255,285,315):
    x=cx+370*math.cos(math.radians(a)); y=cy-370*math.sin(math.radians(a))
    b=(int(x-48),int(y-48),int(x+48),int(y+48))
    im.crop(b).resize((384,384),Image.LANCZOS).save(f'p-{a}.png')
    print(a,b)

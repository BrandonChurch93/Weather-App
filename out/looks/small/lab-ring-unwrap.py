# unwrap.py <out> <png>...: the ring unwrapped about the config's middle (1196, 740 at 2x): x the clock angle (0 at 12, clockwise), y the radius 326..406 (outward down), 4x in radius, 4 px a degree.
import sys, numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import map_coordinates
out,*ims=sys.argv[1:]
cx,cy=1196.,740.; r=np.arange(326,406,0.25); a=np.radians(np.arange(0,360,0.25))
R,A=np.meshgrid(r,a,indexing='ij'); X=cx+R*np.sin(A); Y=cy-R*np.cos(A)
rows=[]
for n in ims:
    im=np.asarray(Image.open(n).convert('RGB')).astype(float)
    rows.append(np.stack([map_coordinates(im[:,:,c],[Y,X],order=1,mode='nearest') for c in range(3)],2))
s=Image.fromarray(np.clip(np.vstack(rows),0,255).astype(np.uint8)); d=ImageDraw.Draw(s)
for k in range(len(ims)):
    y=k*len(r)+int((366-326)*4); d.line([(0,y),(s.size[0],y)],fill=(0,255,0))
s.save(out); print(s.size)

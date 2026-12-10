# m440.py <label>:<frames,comma>[:way] ... : row 440's measure on stills /tmp/s110/m440/<label>-<way>-fNNN.png (Desktop 2816 by 1584).
# For each of the ten boxes: px of luma 40 or more over the box's median / its most over that median; then the hour label's most over its own median (the six rows).
import sys, numpy as np
from PIL import Image
ROWS=['rain cloud','cloud+moon','moon 10PM','moon 11PM','stars 12AM','stars 1AM']
READ=(('wind',(2110,785,2190,850)),('drop',(2410,785,2480,860)),('gauge',(2110,920,2190,990)),('sunset',(2410,920,2480,990)))
def L(im,b):
    A=np.asarray(im.crop(b)).astype(float); return 0.2126*A[...,0]+0.7152*A[...,1]+0.0722*A[...,2]
def one(path):
    im=Image.open(path).convert('RGB'); out={}
    for i,n in enumerate(ROWS):
        l=L(im,(2226,296+72*i,2310,372+72*i)); g=np.median(l); t=L(im,(2110,296+72*i,2200,372+72*i)); tg=np.median(t)
        out[n]=(int((l>=g+40).sum()), l.max()-g, t.max()-tg, l.min()-g)
    for n,b in READ:
        l=L(im,b); g=np.median(l); out[n]=(int((l>=g+40).sum()), l.max()-g, None, l.min()-g)
    return out
for arg in sys.argv[1:]:
    parts=arg.split(':'); label=parts[0]; frames=[x for x in parts[1].split(',')]; way=parts[2] if len(parts)>2 else 'nw'
    res={f:one(f'/tmp/s110/m440/{label}-{way}-f{int(f):03d}.png' if f.isdigit() else f'/tmp/s110/m440/{label}-{f}.png') for f in frames}
    print(f'== {label} {way}: px over ground+40 / most over ground / label over its ground / darkest under ground')
    for n in ROWS+[r[0] for r in READ]:
        print(f'{n:11s}', ' | '.join(f"f{f} {res[f][n][0]:4d} / {res[f][n][1]:5.0f}"+(f" / {res[f][n][2]:3.0f}" if res[f][n][2] is not None else '')+f" / {res[f][n][3]:4.0f}" for f in frames))

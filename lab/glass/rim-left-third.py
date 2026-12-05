# The left third's rim (the sun's side), approved Desktop 01 against a still of the app (both 2816x1584).
# usage: python3 lab/glass/rim-left-third.py <still png> [v]
# For every fourth row from 300 to 720 the outline is the first rise of luma of 30 or more over 3 px, read from the
# left (x 840 to 1320); the rim is the 20 px inside it. Prints the mean colour over the rows, the picture's and the
# app's, and the app's less the picture's (the lead's D167 bar: within 20 a channel).
import sys
from PIL import Image
import numpy as np
A=np.asarray(Image.open('references/approved/screens/desktop/Weather App - Desktop 01 Now - 2816x1584.png').convert('RGB')).astype(float)
B=np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float)
def rim(img):
    out=[]; xs=[]
    for y in range(300,721,4):
        row=img[y,840:1320]; l=0.299*row[:,0]+0.587*row[:,1]+0.114*row[:,2]
        d=l[3:]-l[:-3]
        hit=np.where(d>=30)[0]
        if len(hit)==0: continue
        x=hit[0]+2
        out.append(row[x:x+20].mean(axis=0)); xs.append(x+840)
    return np.array(out).mean(axis=0), len(out), xs
a,na,xa=rim(A); b,nb,xb=rim(B)
print('rim, left third: picture %s (%d rows) app %s (%d rows) app less picture %s'%(a.round(0),na,b.round(0),nb,(b-a).round(0)))
if len(sys.argv)>2: print('picture x',xa[::6]); print('app x',xb[::6])

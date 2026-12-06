import sys
from PIL import Image
import numpy as np
boxes={'dome':tuple(int(v) for v in sys.argv[1].split(',')),'shoulder':tuple(int(v) for v in sys.argv[2].split(','))}
for a in sys.argv[3:]:
    name,p=a.split('=',1); im=Image.open(p).convert('RGB')
    if im.size[0]!=2816: im=im.resize((2816,1584),Image.LANCZOS)
    A=np.asarray(im).astype(float); out=[]
    for k,b in boxes.items():
        c=A[b[1]:b[3],b[0]:b[2]].reshape(-1,3); L=c@np.array([0.2126,0.7152,0.0722]); t=np.percentile(L,98); s=c[L>=t]
        out.append('%s b/r %.2f (luma %.0f)'%(k,s[:,2].mean()/s[:,0].mean(),L[L>=t].mean()))
    print('%-10s'%name,' | '.join(out))

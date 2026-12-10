import sys, json, numpy as np
from PIL import Image
from scipy import ndimage as ndi
P='/tmp/s110/seat/'
def rgb(n): return np.asarray(Image.open(P+n+'.png').convert('RGB')).astype(float)
cx,cy,r=[float(v) for v in open('/tmp/s110/r353/b5-circle.txt').read().split()]
ref=rgb('b5-ref'); rest=rgb('b5-rest'); H=json.load(open('/tmp/s110/r353/hours.json'))
def mask(a,thr=10): return np.abs(a-ref).max(2)>thr
mr=ndi.binary_fill_holes(ndi.binary_closing(mask(rest,5),iterations=3)); far=ndi.distance_transform_edt(~mr)
off=lambda x,y:(np.hypot(x-cx,y-cy)-r)/2
order=(10,11,0,1,2,3,4,5,6,7,8,9)
print('the hours at (degrees):      '+' '.join('%5d'%round(H[k]['ang']) for k in order))
for name in sys.argv[1:]:
    a=rgb(name); m=mask(a); B=[];W=[];R=[];N=[];C=[]
    for k in order:
        h=H[k]; x0,y0,x1,y1=[int(v) for v in h['box']]; pad=40; sl=(slice(y0-pad,y1+pad),slice(x0-pad,x1+pad)); mm=m[sl]
        lab,n=ndi.label(mm); big=1+np.argmax(ndi.sum(mm,lab,range(1,n+1))); mm=lab==big
        ys,xs=np.nonzero(mm); B.append(off((xs.min()+xs.max())/2+x0-pad,(ys.min()+ys.max())/2+y0-pad)); W.append(off(xs.mean()+x0-pad,ys.mean()+y0-pad)); f=far[sl][mm]; R.append(f.max()/2); N.append(int((f>4).sum())); C.append(a[sl][mm].mean(0))
    C=np.array(C)
    print('== %s'%name); print(' middle off the line, box:    '+' '.join('%+5.1f'%v for v in B)); print(' middle off the line, weight: '+' '.join('%+5.1f'%v for v in W)); print(' most past the bodies at rest:'+' '.join('%5.1f'%v for v in R)+' ; px past 2 px: '+str(sum(N)))
    print(' rgb, mean of twelve: %d %d %d ; blue over red %+.1f'%(*C.mean(0).round(),(C[:,2]-C[:,0]).mean()))

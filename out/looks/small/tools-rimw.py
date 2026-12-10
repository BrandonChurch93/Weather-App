# rimw.py: a width measure for the bright outline line of the ring's hours, device px, on stills that exist (no draw).
# For every px on a bright ridge (the luminance's Hessian at sigma 1: strongest curvature negative, a local greatest along that way) inside the rim box:
# the profile across the line (bilinear, quarter px steps, 6 px each way); half height between the peak and the HIGHER of the two sides' least; the run over half height about the peak is the width.
# Kept: ridges standing 40 levels or more over that ground. Printed: count, quartiles of the width, share of them 2 px wide or wider, median peak.
import sys, numpy as np
from PIL import Image
from scipy import ndimage as ndi
LUM=np.array([.2126,.7152,.0722],dtype=np.float32)
def widths(path, box, least=40):
    x0,y0,x1,y1=box; pad=10
    a=np.asarray(Image.open(path).convert('RGB').crop((x0-pad,y0-pad,x1+pad,y1+pad)),dtype=np.float32)@LUM
    s=1.0
    Lxx=ndi.gaussian_filter(a,s,order=(0,2)); Lyy=ndi.gaussian_filter(a,s,order=(2,0)); Lxy=ndi.gaussian_filter(a,s,order=(1,1)); Ls=ndi.gaussian_filter(a,s)
    # eigen of [[Lxx,Lxy],[Lxy,Lyy]]: the most negative value and its way
    tr=Lxx+Lyy; df=np.sqrt(((Lxx-Lyy)/2)**2+Lxy**2); lam=tr/2-df
    vx=Lxy; vy=lam-Lxx; n=np.hypot(vx,vy); flat=n<1e-6; vx=np.where(flat,1,vx/np.maximum(n,1e-6)); vy=np.where(flat,0,vy/np.maximum(n,1e-6))
    H,W=a.shape; yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
    up=ndi.map_coordinates(Ls,[yy+vy,xx+vx],order=1,mode='nearest'); dn=ndi.map_coordinates(Ls,[yy-vy,xx-vx],order=1,mode='nearest')
    ridge=(lam<-3)&(Ls>=up)&(Ls>=dn); ridge[:pad]=ridge[-pad:]=False; ridge[:,:pad]=ridge[:,-pad:]=False
    ys,xs=np.nonzero(ridge); t=np.arange(-6,6.01,.25,dtype=np.float32); mid=len(t)//2
    out=[];peaks=[]
    for y,x in zip(ys,xs):
        p=ndi.map_coordinates(a,[y+t*vy[y,x],x+t*vx[y,x]],order=1,mode='nearest')
        k=mid-6+int(np.argmax(p[mid-6:mid+7])); peak=p[k]; ground=max(p[:k+1].min(),p[k:].min())
        if peak-ground<least: continue
        half=(peak+ground)/2; l=k; r=k
        while l>0 and p[l-1]>half: l-=1
        while r<len(p)-1 and p[r+1]>half: r+=1
        out.append((r-l+1)*.25); peaks.append(peak)
    return np.array(out),np.array(peaks)
if __name__=='__main__':
    boxes={'ipad':(796,862,950,976),'iphone':(206,1488,334,1596)}
    cut={'ipad':'/home/user/workspace/Weather-App/references/approved/screens/ipad/Weather App - iPad 01 Now - 2388x1668.png','iphone':'/home/user/workspace/Weather-App/references/approved/screens/iphone/Weather App - iPhone 01 Now - 1179x2556.png'}
    for size in ('iphone','ipad'):
        for nm,p in [('the cut',cut[size])]+[(n,f'/tmp/s110/seat/rest-{n}-{size}-R.png') for n in ('r7','rimhead','rimlabA','c157')]:
            w,pk=widths(p,boxes[size])
            if len(w)==0: print(size,nm,'no ridge'); continue
            q=np.percentile(w,[25,50,75,90])
            print(f'{size:6s} {nm:8s} ridge px {len(w):4d}  width quartiles {q[0]:.2f} {q[1]:.2f} {q[2]:.2f}  ninth tenth {q[3]:.2f}  2 px or wider {100*(w>=2).mean():.0f}%  median peak {np.median(pk):.0f}')

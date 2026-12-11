# lensout.py: where the lab lens's turned sight LEAVES THE FRAME (and so reads the frame's edge px, a stand-in), reckoned by the shader's own formula from the camera
# the band was drawn by (lens1.json, lensSeen: projection, view, the ring's place, radius, half width). By degree of the ring (0 = right, 90 = top, counter-clockwise),
# over the band's width h in -1..1 (-1 the inner edge, +1 the outer); the band is drawn whole to |h| 0.85 and fades to 1.
import json, numpy as np
rows={r['label']:r for r in json.load(open('/tmp/s110/seat/lens1.json'))}
out=[]
for label in ('b120','b133'):
    L=rows[label]['lensSeen']; P=np.array(L['project']).reshape(4,4).T; V=np.array(L['view']).reshape(4,4).T; at=np.array(L['at']); R=L['ringM']; w=L['halfM']; n=L['n']
    hs=np.linspace(-0.995,0.995,399); th=np.radians(np.arange(0,360,0.5)); H,T=np.meshgrid(hs,th)
    r=R+H*w; pos=np.stack([at[0]+r*np.cos(T),at[1]+r*np.sin(T),np.full_like(r,at[2]),np.ones_like(r)],-1)@V.T
    sight=pos[...,:3]/np.linalg.norm(pos[...,:3],axis=-1,keepdims=True); o=np.stack([np.cos(T),np.sin(T),np.zeros_like(T)],-1)
    ac=o-sight*(o*sight).sum(-1,keepdims=True); ac/=np.linalg.norm(ac,axis=-1,keepdims=True)
    t=2*(np.arcsin(H)-np.arcsin(H/n)); turned=sight*np.cos(t)[...,None]-ac*np.sin(t)[...,None]
    clip=np.concatenate([turned,np.zeros_like(turned[...,:1])],-1)@P.T; ww=clip[...,3]; u=clip[...,0]/ww*0.5+0.5; v=clip[...,1]/ww*0.5+0.5
    top=(ww>0)&(v>1); bot=(ww>0)&(v<0)&~top; side=(ww>0)&((u<0)|(u>1))&~top&~bot; back=ww<=0; gone=top|bot|side|back
    body=np.abs(H)<=0.85
    def degs(m,share): # degrees of the ring where at least `share` of the band's drawn width is m
        f=(m&body).sum(1)/body.sum(1); return 0.5*(f>=share).sum()
    out.append('LENS at index %.2f (turn at h 0.3, 0.5, 0.7, 0.85: %s degrees)'%(n,', '.join('%.1f'%np.degrees(2*(np.arcsin(q)-np.arcsin(q/n))) for q in (0.3,0.5,0.7,0.85))))
    out.append('  share of the band\'s drawn area (|h| to 0.85) whose turned sight leaves the frame: %.1f %% (by the TOP edge %.1f, the BOTTOM %.1f, a SIDE %.1f, behind the eye %.1f)'%tuple(100*(m&body).sum()/body.sum() for m in (gone,top,bot,side,back)))
    for name,m in (('the TOP row',top),('any edge',gone)):
        out.append('  degrees of the ring where %s is read by ANY of the width: %.1f; by a QUARTER of the width or more: %.1f; by HALF or more: %.1f'%(name,degs(m,1e-9),degs(m,0.25),degs(m,0.5)))
    f=(top&body).sum(1)/body.sum(1); a=np.degrees(th)
    out.append('  the TOP row by ring degree, share of the width: '+', '.join('%d: %.2f'%(d,f[int(d*2)]) for d in range(0,181,15)))
    f=(bot&body).sum(1)/body.sum(1); out.append('  the BOTTOM row by ring degree: '+', '.join('%d: %.2f'%(d,f[int(d*2)]) for d in range(180,361,15) if d<360))
    f=(side&body).sum(1)/body.sum(1); out.append('  a SIDE by ring degree: '+', '.join('%d: %.2f'%(d,f[int(d*2)]) for d in range(0,360,30)))
    # at the top (90 degrees): from which h the sight leaves by the top
    i=int(90*2); hh=hs[(top[i])]; out.append('  at 90 degrees the sight leaves by the top for h %.2f to %.2f (the inner, lower side looks up)'%(hh.min(),hh.max()) if len(hh) else '  at 90 degrees: none')
    out.append('')
open('/tmp/s110/ior/lens-out-of-frame.txt','w').write('\n'.join(out)+'\n'); print('\n'.join(out))

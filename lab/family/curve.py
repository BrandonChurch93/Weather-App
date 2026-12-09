# curve.py: the last pass's tone curve and grade reckoned in a script (src/world/light/post.ts lines 20 to 24), after the lead's order of Dec 8, 2026, 9:42 PM MT (fault 302).
# three 0.187's AgX and ACES Filmic are written out from node_modules/three/src/renderers/shaders/ShaderChunk/tonemapping_pars_fragment.glsl.js; the glow, the grain and the dither are left out.
# CHECKED against the page (Dec 8, 2026, 9:33 PM MT): the `diag=raw` still's values put through agx_grade() give the `diag=no-glow` still to one level at two places of FRI's ball.
import numpy as np
LUM=np.array([0.2126,0.7152,0.0722])
def lin(s): s=np.asarray(s,float)/255; return np.where(s<=0.04045,s/12.92,((s+0.055)/1.055)**2.4)
def srgb(c): c=np.clip(c,0,1); return 255*np.where(c<0.0031308,c*12.92,1.055*c**(1/2.4)-0.055)
T=lambda cols: np.array(cols).T
A=T([[0.6274,0.0691,0.0164],[0.3293,0.9195,0.0880],[0.0433,0.0113,0.8956]]); B=T([[1.6605,-0.1246,-0.0182],[-0.5876,1.1329,-0.1006],[-0.0728,-0.0083,1.1187]])
I=T([[0.856627153315983,0.137318972929847,0.11189821299995],[0.0951212405381588,0.761241990602591,0.0767994186031903],[0.0482516061458583,0.101439036467562,0.811302368396859]])
O=T([[1.1271005818144368,-0.1413297634984383,-0.14132976349843826],[-0.11060664309660323,1.157823702216272,-0.11060664309660294],[-0.016493938717834573,-0.016493938717834257,1.2519364065950405]])
AI=T([[0.59719,0.07600,0.02840],[0.35458,0.90834,0.13383],[0.04823,0.01566,0.83777]]); AO=T([[1.60475,-0.10208,-0.00327],[-0.53108,1.10813,-0.07276],[-0.07367,-0.00605,1.07602]])
def agx(c):  # c: (...,3) linear light at the frame's exposure
    x=np.clip((np.log2(np.maximum(c@(I@A).T,1e-10))+12.47393)/(4.026069+12.47393),0,1); x2=x*x; x4=x2*x2
    x=15.5*x4*x2-40.14*x4*x+31.96*x4-6.868*x2*x+0.4298*x2+0.1191*x-0.00232
    return np.clip((np.maximum(x@O.T,0)**2.2)@B.T,0,1)
def aces(c, factor=1.0):
    v=(c*factor/0.6)@AI.T; v=(v*(v+0.0245786)-0.000090537)/(v*(0.983729*v+0.4329510)+0.238081); return np.clip(v@AO.T,0,1)
def grade(c, sat, con):  # returns the graded light and whether the saturation took a channel under 0
    l=(c@LUM)[...,None]; m=l+(c-l)*sat; return np.maximum(m,1e-6)**con, (m<0).any(axis=-1)
# agx() cuts at 0 AFTER the inset, as three's own text does. The page's line 20 cuts BEFORE it (`AgXToneMapping(max(c, vec3(0.0)))`), so for a colour with a channel under 0 this script says what the page gives only with that outer cut dropped
# (the lead's order (iv) of Dec 8, 2026, 9:55 PM MT; checked on one scratch draw at 10:02 PM MT: script (237,165,64) at the centre of FRI's ball, the page (239,170,76) with the glow and the sky's mirror on it).
ARMS={'K0':('agx',1.08,1.06),'K1':('agx',1.25,1.06),'S1.30':('agx',1.30,1.06),'S1.35':('agx',1.35,1.06),'K2':('agx',1.40,1.06),'K3':('agx',1.40,1.15),'K4':('aces',1.08,1.06)}
def arm(name, c, factor=1.0):
    curve,sat,con=ARMS[name]; g,cut=grade(agx(c) if curve=='agx' else aces(c,factor),sat,con); return srgb(g),cut

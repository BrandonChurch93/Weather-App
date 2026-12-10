# The close view's ruler (the lead's order of 6:40 PM MT, Dec 8, 2026): the sculpture's box BY ITS OUTLINE in a close-up picture of
# 2816 by 1584 px, ours and the approved one read by the SAME rule. A lab script (numpy, scipy, PIL), not a tool of the tree and in no gate.
# `python3 lab/tools/close/ruler.py solid|fall <picture>...` (solid: a sun or another whole body; fall: a cloud with a fall under it).
# What it read on the approved pictures, and every side an eye had to correct, is in lab/tools/close/approved-boxes.txt.
# HOW IT READS: luminance (times GAIN, 1 unless said), blurred 2 px; the strength of its slope (Sobel); a px is "edge" where the slope
# is over E levels a px. The edge px are grown by GROW px so one body's lines join, holes filled, taken in again by GROW px; the body
# is the largest joined piece whose box crosses the frame's middle and begins above 0.62 of its height. LEFT, RIGHT and TOP are the
# outermost column or row of that piece holding at least RUN px of it. The BOTTOM of a solid body (a sun) is the piece's lowest such
# row; of a cloud with a fall under it, the lowest row, going down from the row of the widest span, whose span (first px of the piece
# to its last) is still SHARE (0.7) of the widest: under the cloud's floor the span falls to the fall's own width.
# THE GUARD: every side is read at five strengths E (4, 5, 6, 7, 9). A side is a READING only where at least three of the five agree
# with their median within AGREE (12) px; it is then that median. Otherwise the side prints NOT READ, never a number.
# A side the piece carries to the frame's own edge (within GROW px of it) is NOT READ too: the body is cut there or was not found.
# A piece that runs from the frame's left edge to its right at one strength is no body: that strength gives no reading.
# It judges nothing; the sheet draws each box on its picture so the eye can strike a side that did not stop on the outline.
import sys, os, numpy as np
from PIL import Image
from scipy import ndimage as ndi
ES=(4,5,6,7,9); GROW=int(os.environ.get('GROW','12')); RUN=6; SHARE=0.7; AGREE=12
def one(slope, E, fall):
    H,W=slope.shape
    grown=ndi.binary_fill_holes(ndi.binary_dilation(slope>E,iterations=GROW))
    lab,n=ndi.label(grown)
    if n==0: return None
    counts=ndi.sum(grown,lab,index=np.arange(1,n+1)); boxes=ndi.find_objects(lab); best=None
    for i in np.argsort(-counts):
        sl=boxes[i]
        if sl[1].start < W*0.6 and sl[1].stop > W*0.4 and sl[0].start < H*0.62: best=i+1; break
    if best is None: return None
    piece=ndi.binary_erosion(lab==best,iterations=GROW)
    xs=np.nonzero(piece.sum(0)>=RUN)[0]; ys=np.nonzero(piece.sum(1)>=RUN)[0]
    if not len(xs) or not len(ys): return None
    x0,x1,y0,y1=int(xs[0]),int(xs[-1]),int(ys[0]),int(ys[-1])
    if x0<=GROW+1 and x1>=W-GROW-2: return None   # a piece from the frame's left edge to its right is the sea or the sky, not a body
    if fall:
        span=np.zeros(H,int)
        for y in range(H):
            q=np.nonzero(piece[y])[0]
            if len(q): span[y]=q[-1]-q[0]+1
        most=int(span.max()); y=int(np.argmax(span))
        while y+1<H and span[y+1]>=most*SHARE: y+=1
        y1=min(y1,y)
    # where each side's outermost px is (for the hand's window): the middle of the piece's px on that column or row
    mid=lambda a: int(np.median(np.nonzero(a)[0])) if a.any() else None
    return dict(x0=x0,x1=x1,y0=y0,y1=y1,at=dict(x0=(x0,mid(piece[:,x0])),x1=(x1,mid(piece[:,x1])),y0=(mid(piece[y0]),y0),y1=(mid(piece[y1]),y1)))
def read(path, fall, gain=1.0):
    rgb=np.asarray(Image.open(path).convert('RGB')).astype(np.float64); H,W=rgb.shape[:2]
    lum=ndi.gaussian_filter(np.clip(gain*(0.2126*rgb[...,0]+0.7152*rgb[...,1]+0.0722*rgb[...,2]),0,255),2)
    slope=np.hypot(ndi.sobel(lum,axis=1),ndi.sobel(lum,axis=0))/8
    got=[one(slope,E,fall) for E in ES]; b=dict(W=W,H=H,gain=gain,at={})
    for s in ('x0','x1','y0','y1'):
        v=[g[s] for g in got if g]; b['at'][s]=[(g[s] if g else None) for g in got]
        b.setdefault('pts',{})[s]=[(g['at'][s] if g else None) for g in got]
        if len(v)>=3:
            m=float(np.median(v)); ok=[x for x in v if abs(x-m)<=AGREE]
            b[s]=int(round(np.median(ok))) if len(ok)>=3 else None
        else: b[s]=None
        lim=W-1 if s[0]=='x' else H-1
        if b[s] is not None and (b[s]<=GROW+1 or b[s]>=lim-GROW-1): b[s]=None; b.setdefault('edge',[]).append(s)
    # GUARD (Dec 8, 2026, 7:28 PM MT): the bottom of a cloud with a fall under it is NOT a reading by this rule. Seen at 1 to 1 on the
    # approved pictures it stopped 43 to 64 px short (Rain 1013 for 1056, Rainbow 908 for 972, Snow 920 for 972, Thunderstorm 939 for
    # about 985) and on Freezing Rain ran 39 px into the icicles. It prints NOT READ; the five strengths' numbers stay on the second line.
    if fall and b['y1'] is not None: b['y1']=None; b['guard']='the bottom of a cloud with a fall is read by hand'
    b['w']=b['x1']-b['x0']+1 if b['x0'] is not None and b['x1'] is not None else None
    b['h']=b['y1']-b['y0']+1 if b['y0'] is not None and b['y1'] is not None else None
    b['cx']=(b['x0']+b['x1'])/2 if b['w'] else None; b['cy']=(b['y0']+b['y1'])/2 if b['h'] else None
    return b
NR='NOT READ'
def n(v,fmt='{}'): return NR if v is None else fmt.format(v)
def line(name,b):
    W,H=b['W'],b['H']
    return (f"{name}: left {n(b['x0'])}, right {n(b['x1'])}, top {n(b['y0'])}, bottom {n(b['y1'])}; width {n(b['w'])} px ({n(b['w'] and b['w']/W,'{:.3f}')} of the frame's), "
            f"height {n(b['h'])} px ({n(b['h'] and b['h']/H,'{:.3f}')} of the frame's); centre {n(b['cx'] and b['cx']-W/2,'{:+.0f}')} px right, {n(b['cy'] and H/2-b['cy'],'{:+.0f}')} px up of the frame's"
            + (f"; AT THE FRAME'S EDGE: {' '.join({'x0':'left','x1':'right','y0':'top','y1':'bottom'}[e] for e in b['edge'])}" if b.get('edge') else '')
            + (f"; GUARD: {b['guard']}" if b.get('guard') else '')
            + (f"; read on levels times {b['gain']:g}" if b['gain']!=1 else '')
            + f"\n      the five strengths {ES}: left {b['at']['x0']} right {b['at']['x1']} top {b['at']['y0']} bottom {b['at']['y1']}")
if __name__=='__main__':
    for p in sys.argv[2:]: print(line(p, read(p, sys.argv[1]=='fall', float(os.environ.get('GAIN','1')))))

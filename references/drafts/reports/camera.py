"""Planner's working sheet for MOTION section 12 (The camera): every derived figure of Now from the settled inputs.
Inputs are CSS px read off desktop-01, ipad-01, iphone-01 (Dec 4, 2026). Run: python3 camera.py"""
import math, json
W_M=0.60      # sculpture width, m
LOW_M=0.23    # lowest point over the resting water, m
RING_M=0.22   # radius of the ring's centre line, m
BOW_BACK=0.15 # bow plane behind the sculpture's centre, m
SUN_ALT=7.5
L={
 "desktop":dict(W=1408,H=792,box=(449,895,122,394),hor=492,f=1046,plate=(643,132,165)),
 "ipad":   dict(W=1194,H=834,box=(452,739,246,426),hor=471,f=1433,plate=(715,112,137),ring=(598,370,183)),
 "iphone": dict(W=393, H=852,box=(100,292,377,497),hor=498,f=890, plate=(698,49,54),  ring=(195,456,120)),
}
BOW={"desktop":dict(R=0.36,lift=0.0),"ipad":dict(R=0.26,lift=0.12),"iphone":dict(R=0.26,lift=0.12)}
def solve(k):
    v=L[k]; x0,x1,y0,y1=v["box"]; w=x1-x0; f=v["f"]; hor=v["hor"]
    o=dict(layout=k,W=v["W"],H=v["H"],box=v["box"],hor=hor,f=f,width_px=w)
    o["d"]=f*W_M/w
    o["h"]=LOW_M-(hor-y1)*W_M/w
    o["land"]=y1+LOW_M*w/W_M
    o["cx"]=(x0+x1)/2
    o["cx_pct"]=100*o["cx"]/v["W"]; o["hor_pct"]=100*hor/v["H"]
    o["px_per_mm"]=w/(W_M*1000)
    o["vfov"]=2*math.degrees(math.atan(v["H"]/2/f))
    o["left"]=math.degrees(math.atan(o["cx"]/f)); o["right"]=math.degrees(math.atan((v["W"]-o["cx"])/f))
    o["up"]=math.degrees(math.atan(hor/f)); o["down"]=math.degrees(math.atan((v["H"]-hor)/f))
    o["halfw"]=math.degrees(math.atan(v["W"]/2/f))
    py,pw,pp=v["plate"]
    o["plate_d"]=f*o["h"]/(py-hor); o["plate_w"]=pw*o["h"]/(py-hor); o["plate_pitch"]=pp*o["h"]/(py-hor)
    o["top_m"]=o["h"]+(hor-y0)*o["d"]/f
    if "ring" in v:
        rx,ry,rr=v["ring"]
        D=f*RING_M/rr
        o["ring_D"]=D; o["ring_front"]=o["d"]-D; o["ring_zc"]=o["h"]+(hor-ry)*RING_M/rr; o["ring_low"]=o["ring_zc"]-RING_M
        o["ring_side_m"]=(rx-o["cx"])*D/f
    b=BOW[k]; db=o["d"]+BOW_BACK
    zc=b["lift"]-b["R"]*math.tan(math.radians(SUN_ALT))/math.tan(math.radians(42))
    o["bow_zc"]=zc; o["bow_seen"]=(o["cx"], hor+f*(o["h"]-zc)/db, f*b["R"]/db)
    return o
if __name__=="__main__":
    for k in L:
        o=solve(k)
        print(json.dumps({a:(round(b,4) if isinstance(b,float) else b) for a,b in o.items()}))

# ---- The other screens (MOTION 12.6 to 12.8). Run: python3 camera.py others
# Inputs: what the three FRAMING files read (CSS px), one focal length per layout, one real size per hero.
F={"desktop":1046,"ipad":1433,"iphone":890}
def cam(layout, hor, width_px, width_m, ref_row, ref_m=None, cam_h=None):
    """Level camera. width_px is the drawn width of a thing width_m wide. ref_row is a row of known height:
    ref_m given (0 for standing in the water, the ruled hover for a floater) -> camera height follows;
    cam_h given instead -> the height of the thing at ref_row follows."""
    mpp=width_m/width_px; d=F[layout]*mpp
    if cam_h is None: h=ref_m+(ref_row-hor)*mpp; z=ref_m
    else: h=cam_h; z=cam_h-(ref_row-hor)*mpp
    return dict(layout=layout,mm_per_px=round(mpp*1000,3),dist=round(d,2),cam_h=round(h,3),ref_m=round(z,3))
def others():
    out=[]
    # Instruments: solved from the ring of Wind and Pressure, 0.66 m across as seen, lowest tip ruled 0.03 m up.
    ring=dict(desktop=(552,488,727),ipad=(565,490,741),iphone=(519,212,602)); H={}
    for k,(hor,w,low) in ring.items():
        r=cam(k,hor,w,0.66,low,ref_m=0.03); H[k]=r["cam_h"]; out.append(("ring 0.66",r))
    for name,wm,data in [
        ("ball 0.66",0.66,dict(desktop=(552,487,696),ipad=(565,495,710),iphone=(519,218,589))),
        ("drop 0.40",0.40,dict(desktop=(552,298,709),ipad=(565,303,723),iphone=(519,162,628))),
        ("arch wide 1.68",1.68,dict(desktop=(552,717,666),ipad=(564,726,678.5))),
        ("arch narrow 0.95",0.95,dict(iphone=(519,284,605)))]:
        for k,(hor,w,low) in data.items():
            out.append((name,cam(k,hor,w,wm,low,cam_h=H[k])))
    # Tonight: an hour sculpture 0.16 m wide; the ribbon's lowest row; hover ruled per layout.
    for k,(hor,w,low,z) in dict(desktop=(516,128,580,0.02),ipad=(498,108,556,0.02),iphone=(600,71,576,0.11)).items():
        out.append(("tonight, hour sculpture 0.16",cam(k,hor,w,0.16,low,ref_m=z)))
    # This week: pillars stand in the water. Desktop and iPad by the pillar's width 0.10 m; iPhone by the tallest pillar 0.41 m.
    out.append(("week, pillar 0.10 wide",cam("desktop",490,71.5,0.10,626,ref_m=0)))
    out.append(("week, pillar 0.10 wide",cam("ipad",500,63,0.10,621.5,ref_m=0)))
    out.append(("week, tallest 0.41 tall",cam("iphone",496,171,0.41,618,ref_m=0)))
    out.append(("week, iphone by width (not ruled)",cam("iphone",496,34.5,0.10,618,ref_m=0)))
    # Storm: the rod is 0.48 m from its foot to its top mark; height is over the slab's top face.
    for k,(hor,rod,foot) in dict(desktop=(395,474,612),ipad=(400,419,580),iphone=(424,292,533)).items():
        out.append(("storm, rod 0.48",cam(k,hor,rod,0.48,foot,ref_m=0)))
    # Places: plates 1.00 m wide on the water.
    out.append(("places, plate 1.00",cam("desktop",492,258,1.00,641,ref_m=0)))
    out.append(("places, plate 1.00",cam("ipad",557,214,1.00,677,ref_m=0)))
    out.append(("places near row, plate 1.00",cam("iphone",333,165,1.00,673,ref_m=0)))
    # Map: the cloud over Denver is the 0.60 m showcase; distance is along the line of sight; 45 degrees down.
    for k,w in dict(desktop=205,ipad=202,iphone=239).items():
        mpp=0.60/w; d=F[k]*mpp
        out.append(("map, cloud 0.60",dict(layout=k,mm_per_px=round(mpp*1000,3),sight=round(d,2),cam_h=round(d*math.sin(math.radians(45)),2))))
    for n,r in out: print(n,json.dumps(r))
    # iPhone Places: two rows on flat water, plates 132 and 165 px, rows 394 and 655 -> the look-down a true view needs
    sep=math.atan((655-426)/890)-math.atan((394-426)/890); a1=math.atan(math.sin(sep)/(165/132-math.cos(sep)))
    print("iphone places: rows",round(math.degrees(sep),1),"deg apart; depression",round(math.degrees(a1),1),"and",round(math.degrees(a1+sep),1))
import sys
if __name__=="__main__" and len(sys.argv)>1 and sys.argv[1]=="others": others()

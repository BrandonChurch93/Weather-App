# Lab, fault row 526: what a free forecast gives for the pressure of the coming hours at places outside the HRRR grid of
# the lower 48 (Anchorage, Honolulu, San Juan). Read by byte range, as the job reads HRRR: GFS 0.25 degree (the globe),
# HRRR Alaska, and HRRR of the lower 48 at Denver as the yardstick. Prints S(k) - S(0) in hPa for k = 1 to 7, and bytes.
# Use, with numpy and eccodes (no key):
#   python far-pressure.py        GFS (surface, then sea level) and HRRR Alaska, each from the first hour of its newest whole run
#   python far-pressure.py yard   HRRR of the lower 48 alone, the yardstick at Denver
#   python far-pressure.py same   GFS 00Z read from its hours 3 and 5, beside the HRRR runs of 03Z and 05Z
# The stations' own pressure was read by hand from api.weather.gov/stations/<id>/observations (lab/sources/far-pressure.md).
import sys, json, time, datetime, urllib.request
import numpy as np, eccodes
GFS='https://noaa-gfs-bdp-pds.s3.amazonaws.com'; HRRR='https://noaa-hrrr-bdp-pds.s3.amazonaws.com'
PLACES=[('Anchorage',61.2181,-149.9003),('Fairbanks',64.8378,-147.7164),('Juneau',58.3019,-134.4197),('Honolulu',21.3069,-157.8583),('San Juan',18.4655,-66.1057),('Denver',39.7392,-104.9903)]
def get(url, rng=None):
    for k in range(3):
        try:
            h={'User-Agent':'weather-app-check'}
            if rng: h['Range']=f'bytes={rng[0]}-{rng[1]}'
            with urllib.request.urlopen(urllib.request.Request(url,headers=h),timeout=60) as r: return r.read()
        except urllib.error.HTTPError as e:
            if e.code in (403,404): return None
        except Exception: pass
        time.sleep(2)
    return None
def field(base, var, level):
    idx=get(base+'.idx')
    if idx is None: return None, 0
    L=[l.split(':') for l in idx.decode().strip().split('\n')]
    for n,l in enumerate(L):
        if l[3]==var and l[4]==level:
            a=int(l[1]); b=int(L[n+1][1])-1 if n+1<len(L) else ''
            msg=get(base,(a,b)); return msg, len(msg) if msg else 0
    return None, 0
def at(msg, places):
    h=eccodes.codes_new_from_message(msg); out={}
    try:
        for name,lat,lon in places:
            try:
                n=eccodes.codes_grib_find_nearest(h, lat, lon % 360 if eccodes.codes_get(h,'gridType')=='regular_ll' else lon)[0]
                out[name]=(n.value/100.0, n.distance)
            except Exception as e: out[name]=None
        size=(eccodes.codes_get(h,'Ni') if eccodes.codes_is_defined(h,'Ni') else eccodes.codes_get(h,'Nx'), eccodes.codes_get(h,'Nj') if eccodes.codes_is_defined(h,'Nj') else eccodes.codes_get(h,'Ny'), eccodes.codes_get(h,'gridType'))
    finally: eccodes.codes_release(h)
    return out, size
def newest(make, hours):
    now=datetime.datetime.now(datetime.timezone.utc)
    for back in range(0, 30):
        t=(now-datetime.timedelta(hours=back)).replace(minute=0,second=0,microsecond=0)
        if t.hour not in hours: continue
        if get(make(t,7)+'.idx') is not None: return t
    return None
def series(label, make, hours, var, level, places):
    now=datetime.datetime.now(datetime.timezone.utc)
    for back in range(0, 30):
        t=(now-datetime.timedelta(hours=back)).replace(minute=0,second=0,microsecond=0)
        if t.hour not in hours or get(make(t,7)+'.idx') is None: continue
        rows={}; total=0; size=None; whole=True
        for k in range(0,8):
            msg,n=field(make(t,k),var,level); total+=n
            if msg is None: whole=False; break
            got,size=at(msg,places)
            for name,v in got.items(): rows.setdefault(name,[]).append(v)
        if not whole: continue
        print(f'{label}: run {t:%Y-%m-%d %H}Z, {var} {level}, grid {size}, {total} bytes for 8 steps')
        for name,vals in rows.items():
            if any(v is None for v in vals) or vals[0][1]>40: print(f'  {name}: outside the grid'); continue
            s0=vals[0][0]
            print(f'  {name}: cell {vals[0][1]:.1f} km off, S(0) {s0:.2f} hPa, change at steps 1 to 7 (hPa): '+', '.join(f'{v[0]-s0:+.2f}' for v in vals[1:])+f' ; next 6 hours {(vals[6][0]-s0)*0.02953:+.2f} in')
        return
    print(label,'no whole run found')
ONLY=sys.argv[1] if len(sys.argv)>1 else ''
if ONLY=='same':
    # GFS 00Z of Dec 13 read at the hours of the HRRR runs measured beside it: 03Z (Alaska) and 05Z (lower 48).
    for off in (3,5):
        series(f'GFS 0.25, surface, from its hour {off}', lambda t,k,off=off: f'{GFS}/gfs.{t:%Y%m%d}/{t:%H}/atmos/gfs.t{t:%H}z.pgrb2.0p25.f{k+off:03d}', (0,), 'PRES', 'surface', PLACES)
    sys.exit(0)
print('read', datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%d %H:%M:%SZ'))
if ONLY=='': series('GFS 0.25, surface', lambda t,k: f'{GFS}/gfs.{t:%Y%m%d}/{t:%H}/atmos/gfs.t{t:%H}z.pgrb2.0p25.f{k:03d}', (0,6,12,18), 'PRES', 'surface', PLACES)
if ONLY=='': series('GFS 0.25, sea level', lambda t,k: f'{GFS}/gfs.{t:%Y%m%d}/{t:%H}/atmos/gfs.t{t:%H}z.pgrb2.0p25.f{k:03d}', (0,6,12,18), 'PRMSL', 'mean sea level', PLACES)
if ONLY=='': series('HRRR Alaska, surface', lambda t,k: f'{HRRR}/hrrr.{t:%Y%m%d}/alaska/hrrr.t{t:%H}z.wrfsfcf{k:02d}.ak.grib2', (0,3,6,9,12,15,18,21), 'PRES', 'surface', PLACES)
series('HRRR lower 48, surface', lambda t,k: f'{HRRR}/hrrr.{t:%Y%m%d}/conus/hrrr.t{t:%H}z.wrfsfcf{k:02d}.grib2', tuple(range(24)), 'PRES', 'surface', PLACES)

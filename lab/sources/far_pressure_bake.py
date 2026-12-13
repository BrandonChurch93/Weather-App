# Lab cell, fault row 537 (ruling D974): the pressure of the coming hours at places outside the HRRR grid of the lower 48
# (Alaska, Hawaii, Puerto Rico and the Virgin Islands), baked from GFS 0.25 degree in the form the app's fields have.
# A LAB bake: it writes into a folder on this machine. Nothing here is in the job of the data repo and nothing is published.
#
# Use, with numpy and eccodes (no key):   python far_pressure_bake.py <out folder> [hours]
# Writes <out>/far/<run>/meta.json, <out>/far/<run>/pres-fNNN.png (one an hour) and <out>/far/family.json (the entry
# the list of fields, index.json, would carry under families.far). Prints what it read and a read-back check.
#
# The form:
#   one picture of latitude and longitude, 0.25 degree a cell, from 17N 172E (south-west) to 72N 64W, north row first;
#   a cell is the surface pressure in hPa, 2 bytes (red high, green low, blue 0), value = 400 + 0.02 x stored;
#   65535 marks a cell outside the three boxes below, so the lower 48, Canada and the open sea hold no value.
import datetime
import json
import pathlib
import struct
import sys
import time
import urllib.error
import urllib.request
import zlib

import numpy as np

GFS = 'https://noaa-gfs-bdp-pds.s3.amazonaws.com'
UA = 'Weather-App-Data (https://github.com/BrandonChurch93/Weather-App)'
CELL = 0.25
SOUTH, NORTH = 17.0, 72.0
WEST, EAST = 172.0, 296.0  # degrees east, 0 to 360: 172E to 64W
# (south, north, west, east), west and east in degrees east 0 to 360
BOXES = {
    'alaska': (50.0, 72.0, 172.0, 230.0),
    'hawaii': (18.0, 23.5, 199.0, 206.0),
    'puerto-rico-virgin-islands': (17.0, 19.5, 291.5, 296.0),
}
OFFSET, STEP, HIGHEST, NO_DATA = 400.0, 0.02, 65534, 65535
PLACES = [('anchorage-ak', 61.2181, -149.9003), ('honolulu-hi', 21.3069, -157.8583), ('san-juan-pr', 18.4655, -66.1057),
          ('fairbanks-ak', 64.8378, -147.7164), ('juneau-ak', 58.3019, -134.4197), ('denver-co', 39.7392, -104.9903)]


def get(url, rng=None, tries=3):
    for k in range(tries):
        headers = {'User-Agent': UA}
        if rng:
            headers['Range'] = f'bytes={rng[0]}-{"" if rng[1] is None else rng[1]}'
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=headers), timeout=90) as r:
                return r.read()
        except urllib.error.HTTPError as e:
            if e.code in (403, 404):
                return None
        except Exception:  # noqa: BLE001  a network fault is tried again
            pass
        time.sleep(3)
    return None


def surface_pressure(base):
    """The PRES surface message of one GFS file by byte range: (hPa rows north to south over the globe, bytes read)."""
    import eccodes
    idx = get(base + '.idx')
    if idx is None:
        return None, 0
    lines = [l.split(':') for l in idx.decode().strip().split('\n')]
    for n, l in enumerate(lines):
        if l[3] == 'PRES' and l[4] == 'surface':
            msg = get(base, (int(l[1]), int(lines[n + 1][1]) - 1 if n + 1 < len(lines) else None))
            if msg is None:
                return None, len(idx)
            gid = eccodes.codes_new_from_message(msg)
            try:
                kind = eccodes.codes_get(gid, 'gridType')
                ni, nj = eccodes.codes_get(gid, 'Ni'), eccodes.codes_get(gid, 'Nj')
                first_lat = eccodes.codes_get(gid, 'latitudeOfFirstGridPointInDegrees')
                first_lon = eccodes.codes_get(gid, 'longitudeOfFirstGridPointInDegrees')
                step = eccodes.codes_get(gid, 'iDirectionIncrementInDegrees')
                south_first = eccodes.codes_get(gid, 'jScansPositively')
                values = np.asarray(eccodes.codes_get_values(gid), dtype=np.float64).reshape(nj, ni)
            finally:
                eccodes.codes_release(gid)
            if kind != 'regular_ll' or abs(step - CELL) > 1e-9 or abs(first_lon) > 1e-9 or ni != 1440 or nj != 721:
                raise SystemExit(f'a grid this bake does not read: {kind} {ni}x{nj} step {step} first {first_lat},{first_lon}')
            if south_first:
                values = values[::-1]
            return values / 100.0, len(idx) + len(msg)
    return None, len(idx)


def cut(globe):
    """The picture's cells out of the globe (rows north to south, columns from 0 east), with no value outside the boxes."""
    r0, r1 = int(round((90 - NORTH) / CELL)), int(round((90 - SOUTH) / CELL))
    c0, c1 = int(round(WEST / CELL)), int(round(EAST / CELL))
    part = globe[r0:r1 + 1, c0:c1 + 1].copy()
    lat = NORTH - CELL * np.arange(part.shape[0])[:, None]
    lon = WEST + CELL * np.arange(part.shape[1])[None, :]
    inside = np.zeros(part.shape, bool)
    for s, n, w, e in BOXES.values():
        inside |= (lat >= s) & (lat <= n) & (lon >= w) & (lon <= e)
    part[~inside] = np.nan
    return part


def pack(field):
    b = np.rint((field - OFFSET) / STEP)
    b = np.where(np.isnan(field), NO_DATA, np.clip(b, 0, HIGHEST)).astype(np.uint16)
    return np.stack([(b >> 8).astype(np.uint8), (b & 255).astype(np.uint8), np.zeros(b.shape, np.uint8)], axis=-1)


def unpack(arr):
    b = arr[..., 0].astype(np.uint32) * 256 + arr[..., 1]
    return np.where(b == NO_DATA, np.nan, OFFSET + STEP * b)


def png(arr):
    """An 8 bit RGB PNG, as the job writes its fields: three row filters tried, the smallest kept."""
    h, w, ch = arr.shape
    flat = np.ascontiguousarray(arr).reshape(h, w * ch)
    up = flat.copy()
    up[1:] = flat[1:] - flat[:-1]
    sub = flat.copy()
    sub[:, ch:] = flat[:, ch:] - flat[:, :-ch]
    best = None
    for code, d in ((0, flat), (2, up), (1, sub)):
        z = zlib.compress(np.concatenate([np.full((h, 1), code, np.uint8), d], axis=1).tobytes(), 9)
        if best is None or len(z) < len(best):
            best = z

    def chunk(t, d):
        return struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d) & 0xffffffff)
    return b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 2, 0, 0, 0)) + chunk(b'IDAT', best) + chunk(b'IEND', b'')


def at(field, lat, lon):
    """The nearest cell of the picture to a place, or None outside it."""
    r = int(round((NORTH - lat) / CELL))
    c = int(round(((lon - WEST) % 360) / CELL))
    if r < 0 or c < 0 or r >= field.shape[0] or c >= field.shape[1] or np.isnan(field[r, c]):
        return None
    return float(field[r, c])


def iso(t):
    return t.strftime('%Y-%m-%dT%H:%M:%SZ')


def main():
    out = pathlib.Path(sys.argv[1])
    hours = int(sys.argv[2]) if len(sys.argv) > 2 else 14
    now = datetime.datetime.now(datetime.timezone.utc)
    first = now.replace(minute=0, second=0, microsecond=0)
    name = lambda run, lead: f'{GFS}/gfs.{run:%Y%m%d}/{run:%H}/atmos/gfs.t{run:%H}z.pgrb2.0p25.f{lead:03d}'
    run = None
    for back in range(0, 30):
        t = first - datetime.timedelta(hours=back)
        if t.hour % 6 != 0:
            continue
        last = int((first - t).total_seconds() // 3600) + hours - 1
        if get(name(t, last) + '.idx') is not None:
            run = t
            break
    if run is None:
        raise SystemExit('no whole GFS run found')
    lead0 = int((first - run).total_seconds() // 3600)
    key = f'{run:%Y%m%d%H}'
    folder = out / 'far' / key
    folder.mkdir(parents=True, exist_ok=True)
    files, fetched, worst, sizes, series = [], 0, 0.0, [], {p[0]: [] for p in PLACES}
    for k in range(hours):
        lead = lead0 + k
        globe, n = surface_pressure(name(run, lead))
        fetched += n
        if globe is None:
            raise SystemExit(f'hour f{lead:03d} did not come')
        field = cut(globe)
        packed = pack(field)
        back = unpack(packed)
        worst = max(worst, float(np.nanmax(np.abs(back - field))))
        if np.isnan(back).sum() != np.isnan(field).sum():
            raise SystemExit('the marks of no value did not survive the packing')
        data = png(packed)
        path = folder / f'pres-f{lead:03d}.png'
        path.write_bytes(data)
        sizes.append(len(data))
        valid = run + datetime.timedelta(hours=lead)
        files.append({'path': f'far/{key}/pres-f{lead:03d}.png', 'valid': iso(valid), 'bytes': len(data)})
        for pid, lat, lon in PLACES:
            series[pid].append(at(back, lat, lon))
    rows, cols = packed.shape[:2]
    meta = {
        'schema': 1,
        'grid': {'projection': 'latitude_longitude', 'firstPoint': {'latitude': SOUTH, 'longitude': WEST - 360, 'corner': 'south-west'},
                 'cellDegrees': CELL, 'columns': cols, 'rows': rows},
        'source': 'GFS 0.25 degree, PRES at the surface, NOAA', 'run': key,
        'boxes': {k: {'south': b[0], 'north': b[1], 'west': b[2] - 360, 'east': b[3] - 360} for k, b in BOXES.items()},
        'layers': {'pres': {
            'unit': 'hPa', 'columns': cols, 'rows': rows, 'rowOrder': 'north to south', 'stride': 1, 'centreOfFirstCell': 0,
            'channels': [{'name': 'pressure', 'offset': OFFSET, 'step': STEP, 'bytes': 2, 'order': 'red is the high byte, green the low byte, blue is 0', 'highest': HIGHEST}],
            'noData': NO_DATA, 'value': 'offset + step x stored',
        }},
    }
    (folder / 'meta.json').write_text(json.dumps(meta, separators=(',', ':')) + '\n')
    family = {'generated': iso(datetime.datetime.now(datetime.timezone.utc)), 'run': key, 'runTime': iso(run), 'meta': f'far/{key}/meta.json', 'files': files}
    (out / 'far' / 'family.json').write_text(json.dumps(family, separators=(',', ':')) + '\n')
    cells = int((~np.isnan(field)).sum())
    print(f'MEASURE far run={key} leads={lead0}..{lead0 + hours - 1} picture={cols}x{rows} cellsWithValue={cells} fetchedBytes={fetched} '
          f'pngBytes={sum(sizes)} largestFile={max(sizes)} largestReadBackError={worst:.4f} hPa read={iso(now)}')
    for pid, vals in series.items():
        if vals[0] is None:
            print(f'PLACE {pid}: no value (outside the boxes)')
            continue
        print(f'PLACE {pid}: S(0) {vals[0]:.2f} hPa at {files[0]["valid"]}; change at hours 1 to 7 (hPa): ' + ', '.join(f'{v - vals[0]:+.2f}' for v in vals[1:8])
              + f'; next 6 hours {(vals[6] - vals[0]) * 0.02953:+.2f} in')


if __name__ == '__main__':
    main()

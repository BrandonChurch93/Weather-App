#!/usr/bin/env python3
"""The land's bake, steps 2 and 3 of 3: cut and write (kit/spec/DATA.md 7.4; kit/03-METHOD.md part 13).

Reads what scripts/land/fetch.mjs fetched (default /tmp/land-src) and the fields' own projection numbers from a
`meta.json` of the data (they are written nowhere else: not here, not in the baked files), and writes the land in
that projection, on the rectangle the map's field pictures cover (grid position -0.5 to columns + 0.5 and -0.5 to
rows + 0.5, north row first), so a texel of the land and a cell of a field lie on the same place:

  public/land/relief.png        2048 x 1206, two bytes a texel (grey, alpha): the height
  public/land/lines.png         2048 x 1206, three bytes a texel: the coast, the state lines, the lakes, as distances
  scripts/land/fine/c-r.png     the finer set: 9 x 6 slices of 600 x 530, one texel a kilometre, the height as above;
                                only the slices that hold land of the lower 48. NOT SHIPPED: no line of the page reads
                                it, so it lives beside this bake (a bake into another folder keeps it in that folder)
  public/land/land.json         sizes, the bytes' meaning, the slices, the sources and their terms

  python3 scripts/land/bake.py [source folder] [meta.json] [out folder]
"""
import glob
import hashlib
import json
import math
import os
import sys

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

Image.MAX_IMAGE_PIXELS = None

SRC = sys.argv[1] if len(sys.argv) > 1 else '/tmp/land-src'
META = sys.argv[2] if len(sys.argv) > 2 else sorted(glob.glob('data/showcase/day/fields/now/*/meta.json'))[0]
OUT = sys.argv[3] if len(sys.argv) > 3 else 'public/land'
FINE_AT = 'scripts/land' if OUT == 'public/land' else OUT   # where the finer set's folder `fine/` is written: not in the folder that ships

# ---- named settings of the bake ----
COUNTRY = (2048, 1206)      # METHOD 13: one texture for the whole country
FINE_PER_CELL = 3           # the finer set: texels a grid cell (3 km cells: one texel a kilometre, zoom 7's grain)
SLICES = (9, 6)             # the finer set is cut into this many slices across and down
ZOOM = 7
TILE = 256
HEIGHT_OFFSET_M = 100       # stored = round(metres) + this, so the land under sea level (Death Valley) keeps its depth
OVER = 4                    # shapes are drawn at this many times the country texture, then distances are measured
COAST_PER_TEXEL = 8         # lines.png, red: 128 + 8 x the distance to the outline in texels (inside the land: more)
STATE_PER_TEXEL = 16        # lines.png, green: 16 x the distance to the nearest state line in texels, 255 at most
LAKE_PER_TEXEL = 8          # lines.png, blue: 128 + 8 x the distance to the nearest lake shore (inside a lake: more)
MARGIN_TEXELS = 6           # heights are kept this far outside the outline (country texels), 0 beyond
NOT_THE_48 = {'US-AK', 'US-HI'}
# The lakes the slab's edge goes round, as the approved Map pictures have Lake Michigan and the north shore: the land's outline
# is the states' shapes less these (the states' shapes run out over them to the border). Every other lake is a flat on the land.
OPEN_LAKES = {'Lake Superior', 'Lake Michigan', 'Lake Huron', 'Lake Erie', 'Lake Ontario', 'Lake Saint Clair', 'Lake St. Clair'}

meta = json.load(open(META))
G = meta['grid']
assert G['projection'] == 'lambert_conformal'
RAD = math.pi / 180
N = math.sin(G['standardParallel'] * RAD)
F = math.cos(G['standardParallel'] * RAD) * math.tan(math.pi / 4 + G['standardParallel'] * RAD / 2) ** N / N
R = G['earthRadiusMetres']
RHO0 = R * F / math.tan(math.pi / 4 + G['referenceLatitude'] * RAD / 2) ** N
COLS, ROWS, CELL = G['columns'], G['rows'], G['cellMetres']
# The rectangle of the map's field pictures, in grid positions.
X0, X1, Y0, Y1 = -0.5, COLS + 0.5, -0.5, ROWS + 0.5


def metres_of(lat, lon):
    rho = R * F / np.tan(math.pi / 4 + np.asarray(lat) * RAD / 2) ** N
    theta = N * (((np.asarray(lon) - G['centralLongitude'] + 540) % 360) - 180) * RAD
    return rho * np.sin(theta), RHO0 - rho * np.cos(theta)


FIRST = metres_of(G['firstPoint']['latitude'], G['firstPoint']['longitude'])


def grid_of(lat, lon):
    """Latitude and longitude to grid position, as src/data/fields.ts gridPosition has it."""
    x, y = metres_of(lat, lon)
    return (x - FIRST[0]) / CELL, (y - FIRST[1]) / CELL


def place_of(gx, gy):
    """Grid position to latitude and longitude."""
    x = FIRST[0] + gx * CELL
    y = RHO0 - (FIRST[1] + gy * CELL)
    rho = np.sqrt(x * x + y * y)
    lat = (2 * np.arctan((R * F / rho) ** (1 / N)) - math.pi / 2) / RAD
    lon = G['centralLongitude'] + np.arctan2(x, y) / N / RAD
    return lat, lon


def texel_centres(width, height):
    gx = X0 + (np.arange(width) + 0.5) * (X1 - X0) / width
    gy = Y1 - (np.arange(height) + 0.5) * (Y1 - Y0) / height     # north row first
    return np.meshgrid(gx, gy)


def to_texel(lonlat, width, height):
    """A ring of [lon, lat] to texel positions of a picture of the rectangle."""
    a = np.asarray(lonlat, dtype=np.float64)
    gx, gy = grid_of(a[:, 1], a[:, 0])
    return np.stack([(gx - X0) / (X1 - X0) * width, (Y1 - gy) / (Y1 - Y0) * height], axis=1)


# ---- the relief: the tiles as one picture in Web Mercator, then read at every texel of the finer set ----
names = sorted(glob.glob(os.path.join(SRC, f'z{ZOOM}-*.png')))
xs = sorted({int(os.path.basename(n).split('-')[1]) for n in names})
ys = sorted({int(os.path.basename(n).split('-')[2].split('.')[0]) for n in names})
tx0, ty0 = xs[0], ys[0]
mosaic = np.zeros(((ys[-1] - ty0 + 1) * TILE, (xs[-1] - tx0 + 1) * TILE), dtype=np.float32)
for name in names:
    _, x, y = os.path.basename(name).split('.')[0].split('-')
    rgb = np.asarray(Image.open(name).convert('RGB'), dtype=np.float32)
    h = rgb[:, :, 0] * 256 + rgb[:, :, 1] + rgb[:, :, 2] / 256 - 32768     # DATA 7.4: the terrarium form
    mosaic[(int(y) - ty0) * TILE:(int(y) - ty0 + 1) * TILE, (int(x) - tx0) * TILE:(int(x) - tx0 + 1) * TILE] = h
print(f'relief: {len(names)} tiles, {mosaic.shape[1]} x {mosaic.shape[0]} px, {mosaic.min():.0f} to {mosaic.max():.0f} m')

FW, FH = COLS * FINE_PER_CELL + FINE_PER_CELL, ROWS * FINE_PER_CELL + FINE_PER_CELL
assert FW % SLICES[0] == 0 and FH % SLICES[1] == 0
gx, gy = texel_centres(FW, FH)
lat, lon = place_of(gx, gy)
world = TILE * 2 ** ZOOM
px = (lon + 180) / 360 * world - tx0 * TILE - 0.5
py = (1 - np.arcsinh(np.tan(lat * RAD)) / math.pi) / 2 * world - ty0 * TILE - 0.5
fine = ndimage.map_coordinates(mosaic, [py, px], order=1, mode='constant', cval=0).astype(np.float32)
del mosaic, px, py, lat, lon, gx, gy

# ---- the shapes: the 48 states, the state lines, the lakes, drawn large and measured ----
W, H = COUNTRY
BW, BH = W * OVER, H * OVER
states = json.load(open(os.path.join(SRC, 'ne_50m_admin_1_states_provinces.geojson')))['features']
states = [f for f in states if f['properties'].get('iso_a2') == 'US' and f['properties'].get('iso_3166_2') not in NOT_THE_48]
assert len(states) == 49, len(states)     # 48 states and the District of Columbia


def polygons(geometry):
    return [geometry['coordinates']] if geometry['type'] == 'Polygon' else geometry['coordinates']


def draw_shapes(features, width, height):
    picture = Image.new('L', (width, height), 0)
    pen = ImageDraw.Draw(picture)
    for f in features:
        for rings in polygons(f['geometry']):
            pen.polygon([tuple(p) for p in to_texel(rings[0], width, height)], fill=255)
            for hole in rings[1:]:
                pen.polygon([tuple(p) for p in to_texel(hole, width, height)], fill=0)
    return np.asarray(picture) > 0


def signed_distance(inside):
    """Texels of the country texture to the edge of a shape drawn OVER times as large: positive inside."""
    d = ndimage.distance_transform_edt(inside) - ndimage.distance_transform_edt(~inside)
    d = np.where(d > 0, d - 0.5, d + 0.5) / OVER
    return d.reshape(H, OVER, W, OVER).mean(axis=(1, 3))


lakes = json.load(open(os.path.join(SRC, 'ne_50m_lakes.geojson')))['features']
open_lakes = [f for f in lakes if f['properties'].get('name') in OPEN_LAKES]
lakes = [f for f in lakes if f['properties'].get('name') not in OPEN_LAKES]
land_big = draw_shapes(states, BW, BH) & ~draw_shapes(open_lakes, BW, BH)
coast = signed_distance(land_big)
lake_big = draw_shapes(lakes, BW, BH) & land_big
lake = signed_distance(lake_big) if lake_big.any() else np.full((H, W), -99.0)

lines = json.load(open(os.path.join(SRC, 'ne_50m_admin_1_states_provinces_lines.geojson')))['features']
picture = Image.new('L', (BW, BH), 0)
pen = ImageDraw.Draw(picture)
kept = 0
for f in lines:
    g = f['geometry']
    for line in ([g['coordinates']] if g['type'] == 'LineString' else g['coordinates']):
        pts = to_texel(line, BW, BH)
        if pts[:, 0].max() < 0 or pts[:, 0].min() > BW or pts[:, 1].max() < 0 or pts[:, 1].min() > BH:
            continue
        pen.line([tuple(p) for p in pts], fill=255, width=1)
        kept += 1
state_big = (np.asarray(picture) > 0) & ndimage.binary_dilation(land_big, iterations=OVER)
state = (ndimage.distance_transform_edt(~state_big) / OVER).reshape(H, OVER, W, OVER).mean(axis=(1, 3))
del lake_big, state_big, picture

# ---- the sea is level, and a lake is a flat: both are settled in the heights before anything is averaged ----
land_fine = draw_shapes(states, FW, FH) & ~draw_shapes(open_lakes, FW, FH)
# Off the land the sea's floor is not the slab's: every height under 0 there is the sea's level (the land's own low ground keeps its depth).
fine = np.where(land_fine, fine, np.maximum(fine, 0)).astype(np.float32)
flats = 0
for f in lakes:
    for rings in polygons(f['geometry']):
        pts = to_texel(rings[0], FW, FH)
        x0, y0 = int(math.floor(pts[:, 0].min())), int(math.floor(pts[:, 1].min()))
        x1, y1 = int(math.ceil(pts[:, 0].max())) + 1, int(math.ceil(pts[:, 1].max())) + 1
        if x1 <= 0 or y1 <= 0 or x0 >= FW or y0 >= FH:
            continue
        x0, y0, x1, y1 = max(x0, 0), max(y0, 0), min(x1, FW), min(y1, FH)
        crop = Image.new('L', (x1 - x0, y1 - y0), 0)
        pen = ImageDraw.Draw(crop)
        pen.polygon([(px_ - x0, py_ - y0) for px_, py_ in pts], fill=255)
        for hole in rings[1:]:
            pen.polygon([(px_ - x0, py_ - y0) for px_, py_ in to_texel(hole, FW, FH)], fill=0)
        inside_lake = (np.asarray(crop) > 0) & land_fine[y0:y1, x0:x1]
        if not inside_lake.any():
            continue
        part = fine[y0:y1, x0:x1]
        part[inside_lake] = np.median(part[inside_lake])     # the lake's own level, one height from shore to shore
        flats += 1
del land_big, land_fine
print(f'lakes: {flats} flats laid in the heights')
print(f'shapes: {len(states)} states, {kept} state lines in the rectangle, {len(lakes)} lakes read, {len(open_lakes)} lakes cut from the outline: {sorted(f["properties"]["name"] for f in open_lakes)}')

# ---- write ----
os.makedirs(os.path.join(FINE_AT, 'fine'), exist_ok=True)
for old in glob.glob(os.path.join(FINE_AT, 'fine', '*.png')):
    os.remove(old)


def two_bytes(heights):
    stored = np.clip(np.rint(heights) + HEIGHT_OFFSET_M, 0, 65535).astype(np.uint16)
    return np.stack([(stored >> 8).astype(np.uint8), (stored & 255).astype(np.uint8)], axis=2)


def write(path, array, mode):
    Image.fromarray(array, mode).save(path, optimize=True, compress_level=9)
    return os.path.getsize(path)


# The country: the finer set averaged down (both cover the same rectangle), 0 beyond the margin round the land.
country = np.asarray(Image.fromarray(fine, 'F').resize((W, H), Image.BOX), dtype=np.float32)
country = np.where(coast > -MARGIN_TEXELS, country, -HEIGHT_OFFSET_M)
files = {}
files['relief.png'] = write(os.path.join(OUT, 'relief.png'), two_bytes(country), 'LA')
packed = np.stack([
    np.clip(np.rint(128 + COAST_PER_TEXEL * coast), 0, 255),
    np.clip(np.rint(STATE_PER_TEXEL * state), 0, 255),
    np.clip(np.rint(128 + LAKE_PER_TEXEL * lake), 0, 255),
], axis=2).astype(np.uint8)
files['lines.png'] = write(os.path.join(OUT, 'lines.png'), packed, 'RGB')

# The finer set: the same margin, read from the country's distance at the finer set's size.
near = np.asarray(Image.fromarray(coast.astype(np.float32), 'F').resize((FW, FH), Image.BILINEAR)) > -MARGIN_TEXELS
fine = np.where(near, fine, -HEIGHT_OFFSET_M)
SW, SH = FW // SLICES[0], FH // SLICES[1]
slices = []
for r in range(SLICES[1]):
    for c in range(SLICES[0]):
        part = near[r * SH:(r + 1) * SH, c * SW:(c + 1) * SW]
        if not part.any():
            continue
        name = f'fine/{c}-{r}.png'
        files[name] = write(os.path.join(FINE_AT, name), two_bytes(fine[r * SH:(r + 1) * SH, c * SW:(c + 1) * SW]), 'LA')
        slices.append({'file': name, 'column': c, 'row': r})

inside = coast > 0
top = np.unravel_index(np.argmax(np.where(inside, country, -1e9)), country.shape)
top_lat, top_lon = place_of(X0 + (top[1] + 0.5) * (X1 - X0) / W, Y1 - (top[0] + 0.5) * (Y1 - Y0) / H)
grid_text = json.dumps(G, sort_keys=True).encode()
sheet = {
    'schema': 1,
    'cutBy': {'meta': META.replace(os.sep, '/'), 'gridSha256': hashlib.sha256(grid_text).hexdigest(),
              'note': 'the projection numbers are the data\'s meta.json grid and are written nowhere else; this is the mark of the grid the land was cut by'},
    'rectangle': {'note': 'every picture covers grid positions -0.5 to columns + 0.5 east and -0.5 to rows + 0.5 north of the first point, the north row first: the rectangle of the map\'s field pictures'},
    'country': {'width': W, 'height': H, 'relief': 'relief.png', 'lines': 'lines.png'},
    'height': {'bytes': 2, 'offsetMetres': -HEIGHT_OFFSET_M, 'stepMetres': 1, 'value': 'offset + step x (256 x first byte + second byte)', 'beyondTheLand': 0},
    'lines': {
        'coast': {'channel': 0, 'middle': 128, 'perTexel': COAST_PER_TEXEL, 'note': 'texels of the country picture to the outline of the lower 48, more than the middle inside the land'},
        'state': {'channel': 1, 'perTexel': STATE_PER_TEXEL, 'note': 'texels to the nearest state line, 255 at most'},
        'lake': {'channel': 2, 'middle': 128, 'perTexel': LAKE_PER_TEXEL, 'note': 'texels to the nearest lake shore, more than the middle inside a lake'},
    },
    'openLakes': sorted(f['properties']['name'] for f in open_lakes),
    'fine': {'texelsPerCell': FINE_PER_CELL, 'width': FW, 'height': FH, 'across': SLICES[0], 'down': SLICES[1], 'sliceWidth': SW, 'sliceHeight': SH, 'slices': slices},
    'measured': {'highestMetres': float(np.max(np.where(inside, country, -1e9))), 'highestAt': {'latitude': round(float(top_lat), 3), 'longitude': round(float(top_lon), 3)},
                 'landShare': round(float(inside.mean()), 4)},
    'sources': [
        {'what': 'relief', 'from': 'Terrain Tiles, terrarium format, zoom 7', 'address': 'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/', 'terms': 'https://github.com/tilezen/joerd/blob/master/docs/attribution.md', 'tiles': len(names)},
        {'what': 'coastline, state lines, lakes, the states as shapes', 'from': 'Natural Earth, 1 to 50 million', 'address': 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/', 'terms': 'https://www.naturalearthdata.com/about/terms-of-use/'},
    ],
}
with open(os.path.join(OUT, 'land.json'), 'w') as out:
    json.dump(sheet, out, indent=1)
    out.write('\n')
files['land.json'] = os.path.getsize(os.path.join(OUT, 'land.json'))
total = sum(files.values())
for name, size in files.items():
    print(f'{size:>10} {name}')
print(f'{total:>10} bytes in {len(files)} files ({total / 1e6:.2f} MB); highest {sheet["measured"]["highestMetres"]:.0f} m at {sheet["measured"]["highestAt"]}; land {sheet["measured"]["landShare"]} of the rectangle')

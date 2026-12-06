"""What the picture tools share (sheet, crops, compare, pack): loading a picture flat, the caption type,
the record beside an output, and the judged rows of a unit as `npm run unit` left them. Reads only."""
import hashlib, json, os, platform
from PIL import Image, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
WORK = os.path.join(ROOT, 'out', 'work')
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
FONT_B = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
BG = (12, 14, 20)
INK = (236, 238, 244)
# The largest picture a reviewer reads unscaled (kit/PROGRESS.md, Workspace record, P4: 1568 px on the longest edge, 9 of 9 read).
READ_EDGE = 1568


def font(size, bold=False):
    try:
        return ImageFont.truetype(FONT_B if bold else FONT, size)
    except OSError:
        return ImageFont.load_default()


def load(path):
    """A picture as plain RGB: transparency is laid on black, and nothing of the file's own record is kept."""
    im = Image.open(path)
    if im.mode != 'RGB':
        flat = Image.new('RGB', im.size, (0, 0, 0))
        im = im.convert('RGBA')
        flat.paste(im, mask=im.split()[-1])
        im = flat
    clean = Image.new('RGB', im.size)
    clean.paste(im)
    return clean


def sha_file(path):
    h = hashlib.sha256()
    with open(path, 'rb') as f:
        for block in iter(lambda: f.read(1 << 20), b''):
            h.update(block)
    return h.hexdigest()


def rel(path):
    return os.path.relpath(os.path.abspath(path), ROOT)


def config():
    with open(os.path.join(ROOT, 'config', 'showcase.json'), encoding='utf-8') as f:
        return json.load(f)


def frame_record(path):
    """What the record beside a drawn frame says of it (code hash, config hash, format, tier, machine, frame), or None."""
    side = os.path.splitext(path)[0] + '.json'
    if not os.path.exists(side):
        return None
    with open(side, encoding='utf-8') as f:
        held = json.load(f)
    if 'codeHash' not in held:
        return None
    return {name: held.get(name) for name in ('codeHash', 'configHash', 'distHash', 'format', 'tier', 'machine', 'frame', 'kind', 'worldTime', 'standIns', 'standInNames', 'pixelSha256', 'asked')}


def source(path):
    """One input of an output, for its record: where it is, its hash, and the frame's own record if it has one."""
    return {'file': rel(path), 'sha256': sha_file(path), 'frame': frame_record(path)}


def machine():
    return {'host': os.environ.get('HOSTNAME'), 'platform': platform.system().lower(), 'arch': platform.machine(), 'python': platform.python_version(), 'pillow': Image.__version__}


def write_record(path, tool, record):
    """The record beside an output. It holds no date: the same inputs give the same bytes."""
    body = {'tool': tool, 'toolSha256': sha_file(os.path.join(ROOT, 'tools', tool)), 'machine': machine(), **record}
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'w', encoding='utf-8') as f:
        json.dump(body, f, indent=2)
        f.write('\n')


def save_png(im, path):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    im.save(path, format='PNG', optimize=False, compress_level=6)


def save_jpg(im, path, quality=90):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    im.convert('RGB').save(path, format='JPEG', quality=quality, subsampling=0, optimize=False)


def fit(im, width=None, height=None):
    """The picture scaled, never enlarged, to a width or a height."""
    w, h = im.size
    k = min(1.0, (width / w) if width else 1.0, (height / h) if height else 1.0)
    return im if k == 1.0 else im.resize((max(1, round(w * k)), max(1, round(h * k))), Image.LANCZOS)


def unit_record(unit):
    """out/work/unit/<unit>/unit.json, which `npm run unit` writes."""
    path = os.path.join(WORK, 'unit', unit, 'unit.json')
    if not os.path.exists(path):
        raise SystemExit(f'out/work/unit/{unit}/unit.json is not there. Run `npm run unit -- {unit}` first.')
    with open(path, encoding='utf-8') as f:
        return json.load(f)


def drawable(rows, say=True):
    """The rows the page can draw. A row marked not drawable (tools/judged/README.md) is left out and said."""
    kept = []
    for row in rows:
        if row.get('notDrawable'):
            if say:
                print(f'  {row.get("id") or row.get("name")}: NOT DRAWABLE, left out: {row["notDrawable"]}')
        else:
            kept.append(row)
    return kept


def approved_of(key):
    """The file of an approved key (config, keys)."""
    for entry in config()['keys']:
        if entry['id'] == key:
            return os.path.join(ROOT, entry['file'])
    raise SystemExit(f'No approved key named {key} in the config.')


def unit_pair(unit, still_id):
    """A unit's still and the approved picture it is judged beside: (still path, approved path or None, the row)."""
    held = unit_record(unit)
    for row in held['stills']:
        if row['id'] == still_id:
            path = os.path.join(ROOT, row['file'])
            if row.get('notDrawable'):
                raise SystemExit(f'The still {still_id} of {unit} is NOT DRAWABLE: {row["notDrawable"]}')
            if not os.path.exists(path):
                raise SystemExit(f'{row["file"]} is not drawn. Run `npm run unit -- {unit}` first.')
            return path, (approved_of(row['key']) if row.get('key') else None), row
    raise SystemExit(f'The unit {unit} has no still named {still_id}.')

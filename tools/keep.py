#!/usr/bin/env python3
"""npm run keep: copies outputs from out/work/ into a tracked folder (kit/05-ARCHITECTURE.md, The helper commands).

  npm run keep -- --to out/looks/<name> <file> [<file> ...] [--as <name> ...] [--edge 1200] [--most 8]
  npm run keep -- --to <tracked folder> --whole <file> [...]

A look (the default): each picture is written new as a JPEG, at most `--edge` px on its longest edge
(1200), quality 85 and lowered step by step until the file is at most 400 kB, with nothing of the
source file's own record. `--as` gives the kept names in order (else the source's name). A folder
holds at most `--most` looks (8): a new name over that is refused, a name already there is replaced
(kit/agents/RULES.md, Heartbeat). `--whole` copies a file byte for byte, for a record or a sheet,
and refuses one over 50 MB.

It never writes under references/, src/, config/, kit/ or node_modules/, nor outside the repo, and it
commits nothing. Writes <to>/KEPT.json: each kept file with its source, the source's hash and the
record of the frame it came from.
"""
import argparse, json, os, shutil, sys
sys.dont_write_bytecode = True  # no __pycache__ is left in tools/
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'lib'))
from pictures import ROOT, fit, frame_record, load, rel, sha_file

MOST_BYTES = 400_000
QUALITY = 85
LEAST_QUALITY = 40
WHOLE_MOST = 50 * 1024 * 1024
NEVER = ('references', 'src', 'config', 'kit', 'node_modules', 'tools', 'tests', 'parts', os.path.join('out', 'work'))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('files', nargs='+')
    ap.add_argument('--to', required=True)
    ap.add_argument('--as', dest='names', nargs='*', default=[])
    ap.add_argument('--edge', type=int, default=1200)
    ap.add_argument('--most', type=int, default=8)
    ap.add_argument('--whole', action='store_true')
    a = ap.parse_args()
    to = os.path.abspath(os.path.join(ROOT, a.to))
    inside = os.path.relpath(to, ROOT)
    if inside.startswith('..') or any(inside == folder or inside.startswith(folder + os.sep) for folder in NEVER):
        raise SystemExit(f'{a.to} is not a folder outputs are kept in.')
    if a.names and len(a.names) != len(a.files):
        raise SystemExit('--as gives one name for each file, in order.')
    os.makedirs(to, exist_ok=True)
    kept_path = os.path.join(to, 'KEPT.json')
    kept = json.load(open(kept_path, encoding='utf-8')) if os.path.exists(kept_path) else {'kept': {}}
    for at, file in enumerate(a.files):
        if not os.path.exists(file):
            raise SystemExit(f'{file} is not there.')
        stem = a.names[at] if a.names else os.path.splitext(os.path.basename(file))[0]
        if a.whole:
            name = stem if a.names else os.path.basename(file)
            if os.path.getsize(file) > WHOLE_MOST:
                raise SystemExit(f'{file} is over 50 MB and is not kept.')
            shutil.copyfile(file, os.path.join(to, name))
            quality = None
        else:
            name = f'{stem}.jpg'
            looks = [n for n in os.listdir(to) if n.lower().endswith(('.jpg', '.jpeg'))]
            if name not in looks and len(looks) >= a.most:
                raise SystemExit(f'{a.to} already holds {len(looks)} looks, the most kept. Give --as the name of the look this one replaces.')
            im = fit(load(file), a.edge, a.edge)
            quality = QUALITY
            while True:
                im.save(os.path.join(to, name), format='JPEG', quality=quality, optimize=False)
                if os.path.getsize(os.path.join(to, name)) <= MOST_BYTES or quality <= LEAST_QUALITY:
                    break
                quality -= 5
            if os.path.getsize(os.path.join(to, name)) > MOST_BYTES:
                raise SystemExit(f'{name} is still over 400 kB at quality {quality}. Keep it smaller with --edge.')
        path = os.path.join(to, name)
        kept['kept'][name] = {'from': rel(file), 'fromSha256': sha_file(file), 'sha256': sha_file(path), 'bytes': os.path.getsize(path), 'quality': quality, 'frame': frame_record(file)}
        print(f'{rel(path)}  {os.path.getsize(path)} bytes' + (f'  quality {quality}' if quality else '  byte for byte'))
    kept['kept'] = dict(sorted(kept['kept'].items()))
    with open(kept_path, 'w', encoding='utf-8') as f:
        json.dump(kept, f, indent=2)
        f.write('\n')


if __name__ == '__main__':
    main()

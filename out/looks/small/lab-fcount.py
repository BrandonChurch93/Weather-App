#!/usr/bin/env python3
# fcount.py <rest dir/tag> <rest frame> <dir/tag> <frames...>: the lead's bar (f) of Dec 10, 1:24 AM MT, by hours2.py's own figures: how many hours' body over ground exceeds the rest's own figure by more than 8.
import sys, subprocess, os
def rows(stem, frames):
    out = subprocess.run(['python3', '/tmp/s110/hours2.py', stem, *map(str, frames)], capture_output=True, text=True, env={**os.environ, 'ALL': '1', 'RAW': '1'}).stdout.strip().splitlines()
    return [[None if v == '--' else float(v) for v in line.split('|')[1].split()] for line in out]
rest = rows(sys.argv[1], [sys.argv[2]])[0]; frames = sys.argv[4:]
print('rest', ' '.join(f'{v:+.0f}' for v in rest))
for f, row in zip(frames, rows(sys.argv[3], frames)):
    over = [(i, v - r) for i, (v, r) in enumerate(zip(row, rest)) if v is not None and r is not None and v - r > 8]
    print(f'f{f}: {len(over)} hours over by more than 8: ' + ', '.join(f'hour {i or 12} {d:+.1f}' for i, d in over) + ' | ' + ' '.join(f'{v:+.0f}' for v in row))

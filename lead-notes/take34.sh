#!/bin/bash
# usage: take34.sh <head> <name> "<subject>"  : merge into int21, strict, size under the lock, push when not over 614,400 B
cd /home/user/workspace/wt/try || exit 1
/tmp/m34.sh "$1" "$3" || exit 1
H=$(git rev-parse --short=8 HEAD)
echo "STRICT: $(node tools/strict.mjs | tail -1)"
(flock /tmp/heavy.lock /tmp/size34.sh $H $2)
cat /tmp/size34-$2.log
B=$(python3 -c "import json;print(json.load(open('/tmp/qc33/out/work/hostcheck.json'))['program']['gzip'])")
echo "PROGRAM $B B; room $((614400-B)) B; head in qc33 $(cd /tmp/qc33 && git rev-parse --short=8 HEAD)"
if [ "$B" -le 614400 ]; then git push -q origin HEAD:lead/tree34 && echo "PUSHED $H $(TZ=America/Boise date +%H:%M:%S)"; else echo "OVER: not pushed"; fi

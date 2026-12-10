#!/bin/bash
# beadtrial.sh <name> <label=json of the bead's lab knobs> ...: the bead at rest on iPad Now (the lab build dist-bead), one still a label, then its numbers beside the picture's.
name=$1; shift; labels=""; items=""
K=${KBASE:-'"ring":{"glow":0.85,"seen":1,"tint":[1,0.75,0.5]},"lift":1.8,"steps":48,"rings":24'}
for it in "$@"; do l=${it%%=*}; j=${it#*=}; export SET_$l="{\"bead\":{$K${j:+,$j}}}"; labels="$labels $l"; items="$items $l=/tmp/s110/seat/$name-$l.png"; done
cd /tmp/t36 && SIZE=ipad WEATHER_DIST=/tmp/s110/dist-bead flock /tmp/heavy.lock timeout 172 node /tmp/s110/seat.mjs $name $labels 2>&1 | cut -c1-130
cd /tmp/s110 && python3 beadnum.py $items && python3 bead10.py seat/$name-sheet.png $items

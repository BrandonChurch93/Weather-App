#!/bin/bash
# progs.sh <tag> <dist>: the programs' count across the iPhone way back and the iPad way (the stage's road), a few frames each.
cd /tmp/t36 || exit 2
mkdir -p /tmp/s110/progs
STAGE=8.4 OUT=/tmp/s110/progs WEATHER_DIST=$2 node /tmp/s110/scene.mjs $1-iphone iphone "/week?kind=rain&size=iphone" "/now?kind=rain&size=iphone" 1 30 60 62 70 80 90 91 92 96 100 104 108 112 116 120 121 150 2>&1 | grep -o "frame [0-9]* .*programs [0-9-]*" | sed 's/pixels [0-9a-f]* //;s/share [0-9.]* //'
STAGE=8.2 OUT=/tmp/s110/progs WEATHER_DIST=$2 node /tmp/s110/scene.mjs $1-ipad ipad "/now?kind=rain&size=ipad" "/week?kind=rain&size=ipad" 1 10 20 28 30 32 40 50 58 60 64 90 120 150 2>&1 | grep -o "frame [0-9]* .*programs [0-9-]*" | sed 's/pixels [0-9a-f]* //;s/share [0-9.]* //'
echo done

#!/bin/bash
# pair9.sh <tag> <LB json>: R7 then the lab trial, the same frames in the same order, each on a fresh page (lead 1:41 AM Dec 10).
cd /tmp/s110; FR="${FR:-$(seq 60 2 96)}"
flock /tmp/heavy.lock timeout 172 ./trial.sh r7b /tmp/s110/dist-r7 "" $FR > pair9-r7b.log 2>&1
flock /tmp/heavy.lock timeout 172 ./trial.sh $1 /tmp/s110/dist-r8lab "$2" $FR > pair9-$1.log 2>&1
TZ=America/Denver date +%H:%M:%S >> pair9-$1.log

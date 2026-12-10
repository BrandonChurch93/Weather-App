#!/bin/bash
# trials9.sh <tag> <LB json> ...: R8's lab build, the lit vapour's knobs, frames of beat 1 and the first of beat 2.
cd /tmp/s110
while [ $# -gt 1 ]; do flock /tmp/heavy.lock timeout 172 ./trial.sh $1 /tmp/s110/dist-r8lab "$2" ${FR:-66 74 82 88 90 92 96 104} 2>&1 | grep -c "LAB-ASSERT" | sed "s/^/lab assert lines: /"; python3 lit.py clip/$1/$1 ${FR:-66 74 82 88 90 92 96 104}; shift 2; done

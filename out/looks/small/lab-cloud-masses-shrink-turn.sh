#!/bin/bash
# turnmass.sh <name>: my pick carried as lab only by the lead's word of Dec 11, 8:16 AM MT (3): the ring's cloud's MASSES. Tree 37 (939550c6) + one lab knob (in no tree):
# CLEAR_CLOUD.ring.shrink (the masses' size) with bright 0.1, cover 1.0, rim 6 (settings.ts 376, read at index.ts 135). iPad at rest, ONE page, five frames:
# m78 shrink 0.78 as it stands; m100 1.0; m125 1.25; m160 1.6; t125 shrink 1.25 with thinBright 4 (0.3 as it stands).
B='"bright":0.1,"cover":1,"rim":6'
SET_m78="{\"cloud\":{$B}}" SET_m100="{\"cloud\":{$B,\"shrink\":1}}" SET_m125="{\"cloud\":{$B,\"shrink\":1.25}}" SET_m160="{\"cloud\":{$B,\"shrink\":1.6}}" SET_t125="{\"cloud\":{$B,\"shrink\":1.25,\"thinBright\":4}}" SIZE=ipad QUERY= node /tmp/s110/seat.mjs "$1" m78 m100 m125 m160 t125

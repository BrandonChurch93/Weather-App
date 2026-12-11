#!/bin/bash
# turnclip.sh <from> <to>: one lock turn of row 353's clip, the CELL's pane: film frames <from>..<to> of the entrance, one page, budget 120 s.
export PUFF='{"cover":0.75,"radius":1.3,"soft":0.6,"gone":1,"from":1.25}' BODY='{"spread":1,"radius":1.3,"inside":0}' BUDGET=120
node /tmp/s110/mist353.mjs s1 $(seq $1 $2)

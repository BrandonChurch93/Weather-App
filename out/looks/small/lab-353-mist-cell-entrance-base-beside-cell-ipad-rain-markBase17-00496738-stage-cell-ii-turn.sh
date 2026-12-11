#!/bin/bash
# turnclip3.sh <from> <to>: one lock turn of row 353's MIST CELL clip (the lead's GO of Dec 11, 10:47 AM MT, 4), the CELL's pane: film frames <from>..<to> of the entrance, one page, budget 120 s.
# The cell: the breath fill 0.35 of the family's with the horizon's share 6; the body from its middle, its rim's line from 0.05 of its own by the square of the glass.
export PUFF='{"cover":0.75,"radius":1.3,"soft":0.6,"gone":1,"from":1.25,"fill":0.35,"hor":6}' BODY='{"spread":1,"radius":1.3,"inside":0,"rimFrom":0.05,"rimBy":2}' BUDGET=120
node /tmp/s110/mist353.mjs s3 $(seq $1 $2)

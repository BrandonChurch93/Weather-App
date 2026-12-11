#!/bin/bash
# turnrod2.sh <name>: D452 (the rod), rod turn 2: a ladder of one change a page on p1 (the band at full width where the tube runs along the light), iPad at rest, rain, main (48716011) + the lab rod knob.
# q1 the band's own table there (nothing over the middle, a rise in one strip, then level at full cover); q2 = q1 + the core's own shade 18 to 1 (the horizon's light comes onto those arcs); q3 = q2 + a dark ribbon on the tube's high half under the horizon.
L='[0.001,0.001,0.5,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]'
SET_q1="{\"rod\":{\"thin\":1,\"level\":$L}}" SET_q2="{\"rod\":{\"thin\":1,\"level\":$L,\"shade\":1}}" SET_q3="{\"rod\":{\"thin\":1,\"level\":$L,\"shade\":1,\"dark\":{\"cover\":0.7,\"fill\":4,\"half\":0.45,\"off\":0.45}}}" SIZE=ipad QUERY= node /tmp/s110/seat.mjs "$1" q1 q2 q3

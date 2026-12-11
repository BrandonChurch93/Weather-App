#!/bin/bash
# turnrod3.sh <name>: D454/D455, rod turn 3, lab only: tree 37 (939550c6) + the lab rod knob, iPad at rest, rain.
# s1 THE CELL: a band of its own on the arcs where the tube runs along the light (turn 2's level table, width by 1 - across^2), lit by the sky's two shares as q2 had them with the sun's share at 0, its cover on the top arc at 0.3; the tree's core untouched under it.
# s2 the same cell with the frame's glow off (diag=no-glow). s3 turn 2's q2 as it was (thin 1, level, shade 1), glow off: the bright band the question is about.
L='[0.001,0.001,0.5,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]'
CELL="{\"rod\":{\"low\":{\"sun\":0,\"shade\":1,\"top\":0.3,\"level\":$L}}}"
SET_s1="$CELL" SIZE=ipad QUERY= node /tmp/s110/seat.mjs "$1" s1
SET_s2="$CELL" SET_s3="{\"rod\":{\"thin\":1,\"level\":$L,\"shade\":1}}" SIZE=ipad QUERY=diag=no-glow node /tmp/s110/seat.mjs "$1-off" s2 s3

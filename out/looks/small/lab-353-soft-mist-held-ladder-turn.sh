#!/bin/bash
# turnmist4.sh <name>: row 353, my half, LAB ONLY: THE BREATH GATHERING, a held ladder, and the hour AT REST on this base. Base as turnmist3.sh + the lab name `from` (the mist gathers in from 1.25 of its size as its cover comes, in place of growing from a point).
# iPad, rain, AT REST, the mark off, all twelve hours held. ONE page, five frames: vapour 1/4, 1/2, 3/4 at glass 0 (v25, v50, v75); glass 7/8, vapour 1 (g87); and no forming at all (rest: the hours as this base draws them at rest).
P='{"cover":0.75,"radius":1.3,"soft":0.6,"gone":1,"from":1.25}'; B='{"spread":1,"radius":1.3,"inside":0}'; L=()
for a in v25=0,0.25 v50=0,0.5 v75=0,0.75 g87=0.875,1; do l=${a%%=*}; g=${a#*=}; f=""; for i in 0 1 2 3 4 5 6 7 8 9 10 11; do f="$f\"$i\":[$g],"; done
  L+=("$l"); export "SET_$l={\"drawn\":1,\"road\":\"B\",\"noMark\":true,\"form\":{${f%,}},\"puff\":$P,\"body\":$B}"; done
L+=(rest); export 'SET_rest={"drawn":1,"road":"B","noMark":true}'
SIZE=ipad QUERY=kind=rain node /tmp/s110/seat.mjs "$1" "${L[@]}"

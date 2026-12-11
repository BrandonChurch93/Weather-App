#!/bin/bash
# turnride.sh <name>: THE RIDE (the lead's order of Dec 11, 2026, 9:48 AM MT), a check of my own patch before it is sent. LAB ONLY. Base: lab/markBase17 00496738 + the stage's cell "ii at 3 beats" + my soft mist's lab lines + the ride.
# iPad, rain, AT REST, the mark off, the tube whole. ONE page, four frames: rest (every hour on its seat: the hash must be turn mist-t4's `rest`, 6f19379fab);
# r: the hours 3, 6, 9 and 0 of the staged row drawn 10, 45, 100 and 200 degrees behind their seats, whole glass; rm: the same four as the soft breath (glass 0, vapour 1); rg: the same four at glass 1/2.
P='{"cover":0.75,"radius":1.3,"soft":0.6,"gone":1,"from":1.25}'; B='{"spread":1,"radius":1.3,"inside":0}'; R='{"3":10,"6":45,"9":100,"0":200}'
export 'SET_rest={"drawn":1,"road":"B","noMark":true}'
export "SET_r={\"drawn\":1,\"road\":\"B\",\"noMark\":true,\"behind\":$R}"
export "SET_rm={\"drawn\":1,\"road\":\"B\",\"noMark\":true,\"behind\":$R,\"form\":{\"3\":[0,1],\"6\":[0,1],\"9\":[0,1],\"0\":[0,1]},\"puff\":$P,\"body\":$B}"
export "SET_rg={\"drawn\":1,\"road\":\"B\",\"noMark\":true,\"behind\":$R,\"form\":{\"3\":[0.5,1],\"6\":[0.5,1],\"9\":[0.5,1],\"0\":[0.5,1]},\"puff\":$P,\"body\":$B}"
SIZE=ipad QUERY=kind=rain node /tmp/s110/seat.mjs "$1" rest r rm rg

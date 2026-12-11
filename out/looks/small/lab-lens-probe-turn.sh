#!/bin/bash
# turnlens.sh <name>: the lead's ruling of Dec 11, 1:31 AM MT, 2: THE LENS, a lab PROBE. Tree 37 (939550c6) + my lab lens (src/world/small/lablens.ts and its hook, in no tree).
# iPad at rest, ONE page, three frames: b0 the lens off (tree 37 as it stands), b120 the lens at index 1.2, b133 at 1.33.
SET_b0='{}' SET_b120='{"lens":{"n":1.2}}' SET_b133='{"lens":{"n":1.33}}' SIZE=ipad QUERY= node /tmp/s110/seat.mjs "$1" b0 b120 b133

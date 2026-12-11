#!/bin/bash
# turnrim.sh <name>: the lead's ruling of Dec 11, 2:28 AM MT, 2: ONE lab cell, the rim alone with the body at 3. Tree 37 (939550c6) + one lab knob (in no tree):
# CLEAR_CLOUD.ring.rim (settings.ts 376, read at index.ts 135) with .bright 3. iPad at rest, ONE page, five frames: r30 the rim as it stands (the check: the same page as cb1-v3, 2033505575), r15, r6, r2, r0.
SET_r30='{"cloud":{"bright":3}}' SET_r15='{"cloud":{"bright":3,"rim":15}}' SET_r6='{"cloud":{"bright":3,"rim":6}}' SET_r2='{"cloud":{"bright":3,"rim":2}}' SET_r0='{"cloud":{"bright":3,"rim":0}}' SIZE=ipad QUERY= node /tmp/s110/seat.mjs "$1" r30 r15 r6 r2 r0

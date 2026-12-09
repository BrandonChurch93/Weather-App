#!/bin/bash
# Tree 34 as the thirty-second join's check, run in wt/int. $1 is the cut head, eight letters; the tree must stand on it.
# Order: the build and the unit rainbow's judged stills first (the look sample's pictures), then the whole check
# (typecheck, test, build, determinism, showcase, places, frame-checks, every-address, no-magenta), the by-hand line, the motion sheet's frames.
# Not run here, and said so in the join's message: the Desktop frame budget, still-clock, the film's four proofs.
T() { TZ=America/Boise date '+%H:%M:%S'; }
LOG=/tmp/chain34.log
: > $LOG
cd /home/user/workspace/wt/int || exit 1
[ "$(git rev-parse --short=8 HEAD)" = "$1" ] || { echo "STOPPED_HEAD_NOT $1 $(T)" >> $LOG; exit 1; }
echo "INT_AT $(git rev-parse --short=8 HEAD) $(T)" >> $LOG
rm -f out/work/live-move.log out/work/stills.log out/work/budget.log out/work/verify.log
flock /tmp/heavy.lock npm run build > out/work/pre34-build.log 2>&1; echo "PRE_BUILD_EXIT $? $(T)" >> $LOG
flock /tmp/heavy.lock node tools/unit.mjs rainbow --only stills --minutes 25 > /tmp/unit34-stills.log 2>&1; echo "UNIT_STILLS_EXIT $? $(T)" >> $LOG
/tmp/verify33.sh > /dev/null 2>&1
echo "VERIFY_DONE $(T)" >> $LOG
flock /tmp/heavy.lock node tests/live-move.mjs > out/work/live-move.log 2>&1
echo "LIVE_MOVE_EXIT $? $(T)" >> out/work/live-move.log
echo "LIVE_MOVE_DONE $(T)" >> $LOG
flock /tmp/heavy.lock node tools/unit.mjs rainbow --only sheet --minutes 25 > /tmp/unit34-sheet.log 2>&1; echo "UNIT_SHEET_EXIT $? $(T)" >> $LOG
echo "CHAIN34_DONE $(T)" >> $LOG

#!/bin/bash
# take (50): the rain's give-back 498362e0 into tree 34 after take 49, quick check 159 green; then quick check 160
cd /home/user/workspace/wt/try || exit 1
for i in $(seq 1 720); do rg -q "^NODE_CHUNKS_EXIT" /tmp/q34-qc159.log 2>/dev/null && break; [ -f /tmp/take49.log ] && rg -q "not made" /tmp/take49.log && break; sleep 5; done
flock /tmp/heavy.lock true
if ! (rg -q "^TSC_EXIT 0" /tmp/q34-qc159.log && rg -q "^VITEST_EXIT 0" /tmp/q34-qc159.log && rg -q "^END" /tmp/q34-qc159.log && rg -q "^NODE_CHUNKS_EXIT 0" /tmp/q34-qc159.log); then echo "QC156 NOT GREEN at $(TZ=America/Boise date +%H:%M:%S): take 50 not made" > /tmp/take50.log; exit 1; fi
if [ -f /tmp/t50.stop ]; then echo "STOPPED by the lead: take 50 not made" > /tmp/take50.log; exit 1; fi
B=$(rg "^HEAD_AFTER" /tmp/take49.log | cut -d' ' -f2)
if [ -z "$B" ] || [ "$(git rev-parse --short=8 HEAD)" != "$B" ]; then echo "HEAD moved: take 50 not made" > /tmp/take50.log; exit 1; fi
/tmp/take34.sh 498362e0 t50 "Take (50) into tree 34: the rain's give-back 498362e0 (the three entries of the retired row smoke-embers out of the stand-in's tables in src/world/standin/settings.ts, 3 lines deleted, nothing else, by the lead's ruling of 5:16 PM MT; MEASURED by the rain on tree b9246426: program 587,028 B to 587,012 B, 16 B back; tsc 0; the stand-ins', the rain's, level-rule and kinds tests 29 files, 376 passed, 1 skipped; no stamp follows the file; no draw and no whole compile, no shader text; with it take (47) costs 808 B by the lead's pair against its 800 B ceiling, 8 B over, let stand by the lead's ruling, where the gate read 671 B on its own tree)" > /tmp/take50.log 2>&1
H=$(git rev-parse --short=8 HEAD)
echo "HEAD_AFTER $H" >> /tmp/take50.log
if [ "$H" = "$B" ]; then exit 1; fi
SMALL=$(ls tests/small-*.test.ts | tr '\n' ' ')
flock /tmp/heavy.lock /tmp/qc34n.sh $H qc160 "tests/stage-rods.test.ts tests/stage.test.ts tests/cloud-body.test.ts tests/water-plate-mark.test.ts tests/standin-thin.test.ts tests/standin-kept-materials.test.ts tests/places-cells.test.ts tests/values-place-by-id.test.ts tests/values-shipped-list.test.ts tests/source.test.ts tests/map-land-hung.test.ts tests/values-shipped-pictures.test.ts $(ls tests/world-warm-*.test.ts tests/world-light-of*.test.ts tests/wind-*.test.ts tests/moon-*.test.ts tests/instrument*.test.ts tests/rain-*.test.ts tests/stage-*.test.ts tests/stage.test.ts tests/water-*.test.ts tests/vapour-*.test.ts tests/cloud-*.test.ts tests/family-*.test.ts tests/motion*.test.ts 2>/dev/null | sort -u | tr '\n' ' ') $SMALL"
(cd /tmp/qc33 && flock /tmp/heavy.lock node --test tests/world-three-chunks.test.mjs tests/tools-compile.test.mjs tests/tools-links.test.mjs tests/tools-ready.test.mjs > /tmp/q34-qc160-node.log 2>&1; echo "NODE_CHUNKS_EXIT $? $(rg '^# (tests|pass|fail)' /tmp/q34-qc160-node.log | tr '\n' ' ')" >> /tmp/q34-qc160.log)

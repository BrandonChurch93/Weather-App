#!/bin/bash
# Join 32: fills the message, merges the checked tree 34 (d8cffe97) into main, pushes, copies dist.
# Run only when every line of verify.log and live-move.log is 0 and the chain ended CHAIN34_DONE.
# args: END (h:mm:ss, the chain's last line) TRAILER (the trailer script's line, without its first word) COMPILE (the tools' one line of the whole compile set)
set -e
END="$1"; TRAILER="$2"; COMPILE="$3"; test -n "$TRAILER"; test -n "$COMPILE"
TREE=d8cffe97
cd /home/user/workspace/Weather-App
git fetch -q origin
# the shared pictures are rewritten in place by the share step: take the committed ones back
git checkout -q -- out/status
test "$(git rev-parse HEAD)" = "$(git rev-parse origin/main)"
test -z "$(git status --porcelain)"
MAIN="$(git rev-parse --short=8 HEAD)"
FULL="$(git rev-parse d8cffe97^{commit})"  # the checked tree by its own hash: origin/lead/tree34 may have moved on with the second cut
test "$(git rev-parse --short=8 $FULL)" = "$TREE"
test "$(git -C /home/user/workspace/wt/int rev-parse --short=8 HEAD)" = "$TREE"
test -z "$(git -C /home/user/workspace/wt/int status --porcelain --untracked-files=no)"
# main since the thirty-first join holds records only
test -z "$(git diff --name-only 54777995 HEAD -- . ':!kit' ':!out/rounds' ':!out/status')"
python3 - "$END" "$MAIN" "$TRAILER" "$COMPILE" <<'PY'
import sys
END,MAIN,TRAILER,COMPILE=sys.argv[1:5]
s=open('/tmp/join32.msg.tpl2',encoding='utf8').read()
rep={'@@END@@':(END,1),'@@MAIN@@':(MAIN,2),'@@TRAILER@@':(TRAILER,1),'@@COMPILE@@':(COMPILE,1)}
for k,(v,n) in rep.items():
    assert s.count(k)==n,k
    s=s.replace(k,v)
assert '@@' not in s
assert '\u2014' not in s and '!' not in s
open('/tmp/join32.msg','w',encoding='utf8').write(s)
lines=s.rstrip('\n').split('\n')
assert lines[-1]=='Co-authored-by: Perplexity <noreply@perplexity.ai>' and s.count('Co-authored-by: Perplexity')==1
print('msg ok',len(lines),'lines')
PY
git -c gc.auto=0 -c maintenance.auto=false -c user.name="Brandon Church" -c user.email="200545962+BrandonChurch93@users.noreply.github.com" merge --no-ff "$FULL" -F /tmp/join32.msg > /tmp/join32.merge.log 2>&1 || { echo MERGE_FAILED; tail -5 /tmp/join32.merge.log; exit 1; }
echo "MERGED $(git rev-parse --short=8 HEAD) $(TZ=America/Boise date '+%-I:%M:%S %p')"
git log -1 --format=%B | tail -1
# the source equals the tree's but for kit/, out/rounds/, out/status/
echo "DIFF_TO_TREE: [$(git diff --stat "$FULL" HEAD -- . ':!kit' ':!out/rounds' ':!out/status' | tail -1)]"
git push -q origin main 2>&1 | tail -2
git fetch -q origin; echo "PUSHED origin/main $(git rev-parse --short=8 origin/main) $(TZ=America/Boise date '+%-I:%M:%S %p')"
rsync -a --delete /home/user/workspace/wt/int/dist/ /home/user/workspace/Weather-App/dist/
echo "DIST $(find dist -type f | wc -l) files $(du -sk dist | cut -f1) kB"
W=/home/user/workspace/wt/int/out/work
mkdir -p /tmp/join32 && cp $W/verify.log $W/live-move.log /tmp/chain34.log /tmp/join32.msg /tmp/unit34-stills.log /tmp/unit34-sheet.log /tmp/trailer-join32.log /tmp/join32/ 2>/dev/null; ls /tmp/join32 | wc -l

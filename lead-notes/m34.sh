#!/bin/bash
# usage: m34.sh <head> "<subject line>"   (merges into wt/try's int21; a conflict that is a stamp alone in
# parts/PARTS.json is resolved by /tmp/parts_fix.py; every stamp is set from the merged files after each merge)
cd /home/user/workspace/wt/try || exit 1
[ "$(git branch --show-current)" = "int21" ] || { echo "not on int21"; exit 1; }
M=/tmp/m34.msg; printf '%s\n\nCo-authored-by: Perplexity <noreply@perplexity.ai>\n' "$2" > $M
if git merge --no-ff -q -F $M "$1" >/tmp/m34.out 2>&1; then
  R="MERGED"
else
  U=$(git diff --name-only --diff-filter=U | tr '\n' ' ')
  if [ "$U" = "parts/PARTS.json " ] && python3 /tmp/parts_fix.py >/tmp/m34.fix 2>&1; then
    node parts/restamp.mjs --all >/tmp/m34.stamp 2>&1; git add parts/PARTS.json && git commit -q -F $M || { echo "COMMIT FAILED"; exit 1; }
    R="MERGED (stamp conflict fixed: $(tail -1 /tmp/m34.fix); $(tail -1 /tmp/m34.stamp))"
  else
    echo "CONFLICT merging $1: $U"; cat /tmp/m34.fix 2>/dev/null | tail -2; tail -3 /tmp/m34.out | cut -c1-200; exit 1
  fi
fi
S=$(node parts/restamp.mjs --all | tail -1)
if [ "$S" != "restamp: 0 rows changed" ]; then
  printf 'Restamp the parts after the merge of %s\n\nCo-authored-by: Perplexity <noreply@perplexity.ai>\n' "$1" > $M.2
  git add parts/PARTS.json && git commit -q -F $M.2 && R="$R; then $S, committed"
fi
N=$(python3 -c "import json;print(len(json.load(open('parts/PARTS.json'))['parts']))")
echo "$R $1 -> $(git rev-parse --short=8 HEAD); parts $N; last line: $(git log -1 --format=%B | sed '/^$/d' | tail -1 | cut -c1-40)"

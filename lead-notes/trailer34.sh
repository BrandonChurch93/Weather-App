#!/bin/bash
# usage: trailer.sh <base> <head> : lists commits in base..head whose last non-empty line is not the trailer, or that hold it more than once
cd /home/user/workspace/wt/try || exit 1
bad=0; n=0
for c in $(git rev-list "$1..$2"); do
  n=$((n+1))
  last=$(git log -1 --format=%B $c | sed -e :a -e '/^\n*$/{$d;N;ba' -e '}' | tail -1)
  cnt=$(git log -1 --format=%B $c | grep -c '^Co-authored-by: Perplexity <noreply@perplexity.ai>$')
  if [ "$last" != "Co-authored-by: Perplexity <noreply@perplexity.ai>" ] || [ "$cnt" != "1" ]; then bad=$((bad+1)); echo "BAD $(git log -1 --format='%h %s' $c | cut -c1-90) (count $cnt)"; fi
done
echo "TRAILER $2: $n commits, $bad bad"

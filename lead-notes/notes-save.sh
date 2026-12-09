#!/bin/bash
# usage: notes-save.sh "<subject>"  : the lead's notes and scripts to origin lead/notes (folder lead-notes/)
cd /home/user/workspace/Weather-App || exit 1
git fetch -q origin lead/notes
export GIT_INDEX_FILE=/tmp/notes.index
git read-tree origin/lead/notes
for f in /tmp/d334-notes.txt /tmp/d334-st.txt /tmp/d334-last.txt /tmp/t46.sh /tmp/t47.sh /tmp/t48.sh /tmp/t49.sh /tmp/t50.sh /tmp/p163/kit167.py /tmp/p163/kit167b.py /tmp/p163/d333_parse.py /tmp/p163/d333_build.py /tmp/p163/d333_table.py /tmp/p163/D333-TODO.md /tmp/d333-notes.txt /tmp/d333-st.txt /tmp/d333-last.txt /tmp/d332-notes.txt /tmp/d332-qc.txt /tmp/d332-st.txt /tmp/d332-last.txt /tmp/d332-cut3.txt /tmp/d332-run3.txt /tmp/p163/kit165.py /tmp/p163/kit166.py /tmp/p163/mk166.py /tmp/d332-takes2.txt /tmp/d332-l.txt /tmp/d332-tails.json /tmp/d332-qcline.txt /tmp/join32.sh /tmp/m34.sh /tmp/qc34n.sh /tmp/size34.sh /tmp/statuspic.py /tmp/trailer34.sh /tmp/take34.sh /tmp/join33.sh /tmp/join33.gen.py /tmp/join33.heads.txt /tmp/p243.py /tmp/p243b.py /tmp/chain34.sh /tmp/verify33.sh /tmp/mkcut.py /tmp/s242.py /tmp/notes-save.sh; do
  [ -f "$f" ] || continue
  h=$(git hash-object -w "$f"); git update-index --add --cacheinfo 100644,$h,lead-notes/$(basename $f)
done
t=$(git write-tree)
c=$(GIT_AUTHOR_NAME="Brandon Church" GIT_AUTHOR_EMAIL="200545962+BrandonChurch93@users.noreply.github.com" GIT_COMMITTER_NAME="Brandon Church" GIT_COMMITTER_EMAIL="200545962+BrandonChurch93@users.noreply.github.com" git commit-tree $t -p origin/lead/notes -m "$1" -m "Co-authored-by: Perplexity <noreply@perplexity.ai>")
git push -q origin $c:refs/heads/lead/notes && echo "NOTES SAVED $(git rev-parse --short=8 $c)"

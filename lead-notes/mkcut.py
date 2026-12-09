# The lead's cut of several gated heads in one go: each head is its own take (its own merge commit, size line and push),
# then ONE quick check on the last tip.  Usage:
#   python3 /tmp/mkcut.py <lastTake> <prevqc> <newqc> <listfile> "<extra test files>"
# listfile: one head a line, "<hash>|<subject>" (no double quote, backtick, dollar, bang in a subject).
# Writes /tmp/t<lastTake>.sh (named by its LAST take so the next chain can wait on chain<lastTake>.log).
import sys, os
last=int(sys.argv[1]); prevqc=int(sys.argv[2]); newqc=int(sys.argv[3]); rows=[l.rstrip('\n') for l in open(sys.argv[4],encoding='utf8') if l.strip()]; extra=sys.argv[5] if len(sys.argv)>5 else ''
heads=[]
for r in rows:
    h,subj=r.split('|',1); h=h.strip(); subj=subj.strip()
    assert len(h)>=8 and all(c in '0123456789abcdef' for c in h), h
    for bad in '"`$!\n': assert bad not in subj, repr(bad)
    heads.append((h,subj))
n=len(heads); first=last-n+1; prev=first-1
T=open('/tmp/t199.sh',encoding='utf8').read().split('\n')
assert T[14].startswith('flock /tmp/heavy.lock /tmp/qc34n.sh $H qc309 "') and T[14].rstrip().endswith('$SMALL"')
assert 'q34-qc309' in T[15]
out=['#!/bin/bash',
 '# cut of takes %d to %d: heads %s into tree 34 after take %d, quick check %d green; then quick check %d on the last tip'%(first,last,' '.join(h for h,_ in heads),prev,prevqc,newqc),
 'cd /home/user/workspace/wt/try || exit 1',
 'for i in $(seq 1 900); do rg -q "^NODE_CHUNKS_EXIT" /tmp/q34-qc%d.log 2>/dev/null && break; [ -f /tmp/take%d.log ] && rg -q "not made" /tmp/take%d.log && break; sleep 5; done'%(prevqc,prev,prev),
 'flock /tmp/heavy.lock true',
 'if ! (rg -q "^TSC_EXIT 0" /tmp/q34-qc%d.log && rg -q "^VITEST_EXIT 0" /tmp/q34-qc%d.log && rg -q "^END" /tmp/q34-qc%d.log && rg -q "^NODE_CHUNKS_EXIT 0" /tmp/q34-qc%d.log); then echo "QC%d NOT GREEN at $(TZ=America/Boise date +%%H:%%M:%%S): take %d not made" > /tmp/take%d.log; exit 1; fi'%(prevqc,prevqc,prevqc,prevqc,prevqc,last,last),
 'if [ -f /tmp/t%d.stop ]; then echo "STOPPED by the lead: take %d not made" > /tmp/take%d.log; exit 1; fi'%(last,last,last),
 'B=$(rg "^HEAD_AFTER" /tmp/take%d.log | tail -1 | cut -d\' \' -f2)'%prev,
 'if [ -z "$B" ] || [ "$(git rev-parse --short=8 HEAD)" != "$B" ]; then echo "HEAD moved: take %d not made" > /tmp/take%d.log; exit 1; fi'%(last,last),
 'B0=$B; MADE=0; : > /tmp/cut%d.log'%last]
for k,(h,subj) in enumerate(heads):
    t=first+k
    out+=[
     'if [ -z "$STOPCUT" ]; then',
     '  P=$(git rev-parse --short=8 HEAD)',
     '  /tmp/take34.sh %s t%d "%s" > /tmp/take%d.log 2>&1'%(h,t,subj,t),
     '  H=$(git rev-parse --short=8 HEAD)',
     '  if [ "$H" = "$P" ]; then echo "TAKE %d NOT MADE (%s): $(head -c 300 /tmp/take%d.log | tr \'\\n\' \' \')" >> /tmp/cut%d.log; git merge --abort 2>/dev/null; git reset -q --hard $P; '%(t,h,t,last)+('STOPCUT=1; ' if False else '')+'echo "HEAD_AFTER $P" >> /tmp/take%d.log;'%t,
     '  elif rg -q "^OVER: not pushed" /tmp/take%d.log; then git reset -q --hard $P; echo "TAKE %d UNDONE (%s): over the limit" >> /tmp/cut%d.log; echo "HEAD_AFTER $P" >> /tmp/take%d.log;'%(t,t,h,last,t),
     '  elif ! rg -q "^PUSHED " /tmp/take%d.log; then git reset -q --hard $P; echo "TAKE %d UNDONE (%s): not pushed: $(tail -2 /tmp/take%d.log | tr \'\\n\' \' \' | cut -c1-300)" >> /tmp/cut%d.log; echo "HEAD_AFTER $P" >> /tmp/take%d.log;'%(t,t,h,t,last,t),
     '  else MADE=$((MADE+1)); echo "TAKE %d MADE %s -> $H $(rg \'^PROGRAM\' /tmp/take%d.log | cut -c1-80)" >> /tmp/cut%d.log; echo "HEAD_AFTER $H" >> /tmp/take%d.log; fi'%(t,h,t,last,t),
     'fi']
out+=[
 'H=$(git rev-parse --short=8 HEAD)',
 'rg -q "^HEAD_AFTER" /tmp/take%d.log 2>/dev/null || echo "HEAD_AFTER $H" >> /tmp/take%d.log'%(last,last),
 'echo "CUT END made $MADE of %d, tip $H, $(TZ=America/Boise date +%%H:%%M:%%S)" >> /tmp/cut%d.log'%(n,last),
 'if [ "$H" = "$B0" ]; then echo "NOTHING MADE: quick check %d not run; its log copied from %d" >> /tmp/cut%d.log; cp /tmp/q34-qc%d.log /tmp/q34-qc%d.log; exit 1; fi'%(newqc,prevqc,last,prevqc,newqc),
 "SMALL=$(ls tests/small-*.test.ts | tr '\\n' ' ')"]
l=T[14].replace('qc309','qc%d'%newqc)
if extra:
    l=l.rstrip(); assert l.endswith(' $SMALL"'); l=l[:-len(' $SMALL"')]+' '+extra+' $SMALL"'
out.append(l)
out.append(T[15].replace('qc309','qc%d'%newqc))
out.append('')
p='/tmp/t%d.sh'%last
open(p,'w',encoding='utf8').write('\n'.join(out)); os.chmod(p,0o755)
c=open('/tmp/chain138.sh',encoding='utf8').read().replace('138',str(last)).replace('137',str(prev))
pc='/tmp/chain%d.sh'%last
open(pc,'w',encoding='utf8').write(c); os.chmod(pc,0o755)
print('written',p,pc,'takes',first,'to',last,'after take',prev,'qc',prevqc,'->',newqc)

# makes /tmp/p163/kit166.py from kit165.py: each replacement must occur exactly once
s = open('/tmp/p163/kit165.py', encoding='utf8').read()
def rep(a, b):
    global s
    assert s.count(a) == 1, (s.count(a), a[:70])
    s = s.replace(a, b)

# (1) one line per input file, whatever its newlines
rep("def rd(p): return open(p, encoding='utf8').read().strip()",
    "def rd(p): return ' '.join(open(p, encoding='utf8').read().split())")
# (2a) the new inputs
rep("LAST = rd('/tmp/d332-last.txt')\n",
    "LAST = rd('/tmp/d332-last.txt')\nTAKES2 = rd('/tmp/d332-takes2.txt')   # takes 15 to 27\nPARTL = rd('/tmp/d332-l.txt')         # part (l), what stands at the record's time\nimport json\nTAILS = json.load(open('/tmp/d332-tails.json', encoding='utf8'))\n")
# (2b) the takes after cut 3
rep("''' + CUT3 + ''' Quick checks one hundred twelve to ''' + QC,",
    "''' + CUT3 + ' ' + TAKES2 + ''' Quick checks one hundred twelve to ''' + QC,")
# (3) the header
rep("and the quality check sent to Brandon when it did (j). Each builder's number is STATED by it unless marked.",
    "the quality check sent to Brandon when it did (j), and what stands at the record's time (l, placed first). Each builder's number is STATED by it unless marked.")
rep("` in cuts of gated heads, the thirty-second join's whole check",
    "` in cuts and single takes of gated heads, the thirty-second join's whole check")
# (4) the quality check went out
rep("The quality check's message is drafted (`/tmp/qc/qc-message.md`) and goes out when the clock tool says the hours are used up, with the six sheets",
    "The quality check's message went out at 8:56 AM MT, when the clock tool said the hours were used up (j), with the six sheets")
# (5) the tails of 184, 185, 186 and 154
rep("t.insert(k + 1, r183); t.insert(k + 2, r184); t.insert(k + 3, r185); t.insert(k + 4, r186)\n",
    "t.insert(k + 1, r183); t.insert(k + 2, r184); t.insert(k + 3, r185); t.insert(k + 4, r186)\nfor n in ('184', '185', '186', '154'):\n    tail(int(n), ' ' + TAILS[n])\n")
# (6) the counts' end
rep("183 to 186 entered, 174's mend in tree 34, seen by the lead on its builder's stills and not yet walked, so not counted, D332), none closed yet.",
    "183 to 186 entered; the mends of 174, 184 and 186 are in tree 34, seen by the lead on their builders' stills or measured by their builders, and not yet walked on main, so not counted, D332), none closed yet.")
# (7) the step in hand
rep("; THE THIRTY-SECOND JOIN IS HELD by fault 186, main stays at the thirty-first.)",
    "; THE THIRTY-SECOND JOIN IS NOT MADE YET: fault 186's mend is in tree 34 and the whole check begins when the frame's small head `6bfb4f4f` is in the tree with a green quick check (D332 l, to be read first); main stays at the thirty-first.)")
# (8) part (l) first
rep(" '''(a) STATUSES. One hundred twenty-two went out",
    " PARTL.replace('{STAMP}', STAMP).replace('{TREE}', TREE).replace('{SIZE}', SIZE).replace('{ROOM}', ROOM),\n '''(a) STATUSES. One hundred twenty-two went out")
open('/tmp/p163/kit166.py', 'w', encoding='utf8').write(s)
print('kit166 written', len(s))

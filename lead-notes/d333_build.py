# Builds FAULTS rows for D333 from the drafts (d333_parse) plus the lead's tables.
# cells: Found | Where | What | Kind | Level | State | Owner
import re, sys
sys.path.insert(0, '/tmp/p163')
import d333_parse as P
WHAT_L = ('What', 'Also STATED', 'Cause', 'Measure', 'Seen by the lead', 'Beside it', 'An older wrong', 'Price', 'Left by')
DROP_L = ('Level', 'Owner')
def up(l):
    return '`'.join(q.upper() if n % 2 == 0 else q for n, q in enumerate(l.split('`')))
def refs(s, xref):
    s = re.sub(r'\[(\d+)\]', r'(D332 k \1)', s)
    for a, n in xref.items():
        s = re.sub(r'\b(?:row |rows )?' + a + r'\b', 'fault %d' % n, s)
    return s
def dot(s):
    s = s.strip()
    return s if s.endswith(('.', '?', ')')) and not s.endswith('..') else s + '.'
def cells(sec, joined=None, where_time="AT D332'S TIME"):
    """returns dict found, where, what (list), state (list)"""
    out = {'found': '', 'where': '', 'what': [], 'state': []}
    cur = 'what'
    for lab, txt in sec['bul']:
        l = lab.strip()
        if l.startswith('Found') and not out['found'] and not out['what']:
            out['found'] = txt; continue
        if l == 'Where':
            out['where'] = txt; continue
        if l.startswith(DROP_L):
            continue
        if l == 'What':
            out['what'].append(dot(txt)); cur = 'what'; continue
        if l.startswith('What, '):
            x = l[6:]; out['what'].append(dot(x[0].upper() + x[1:] + ': ' + txt)); cur = 'what'; continue
        if l.startswith(WHAT_L):
            out['what'].append(dot(l + ': ' + txt)); cur = 'what'; continue
        if not l and txt.startswith(WHAT_L):
            out['what'].append(dot(txt)); cur = 'what'; continue
        if l == 'State':
            x = re.sub(r'^[Oo]pen[.;,]?\s*', '', txt).strip()
            x = re.sub(r'\s*Owner: [^.]*\.?', '', x).strip()
            if x: out['state'].append(dot(where_time + ': ' + x[0].upper() + x[1:]))
            cur = 'state'; continue
        if l:
            out['state'].append(dot(up(l) + ': ' + txt) if l in ('Ruled', 'Trial', 'Mend', 'Mend in work', 'The take', 'The mend', 'Joins') or l.startswith('Trial') else dot(l + ': ' + txt)); cur = 'state'; continue
        out[cur].append(dot(txt))
    if joined:
        for lab, txt in joined['bul']:
            l = lab.strip()
            if l in ('Owner', 'Level', 'Joins'):
                continue
            if l == 'State':
                y = re.sub(r'^[Oo]pen[.;,]?\s*', '', txt).strip()
                y = re.sub(r'\s*Owner: [^.]*\.?', '', y).strip()
                if y: out['state'].append(dot("AT THE NOTES' TIME (about 1:30 PM MT): " + y[0].upper() + y[1:]))
                continue
            x = (l + ': ' + txt) if l else txt
            x = re.sub(r'\s*Open\.$', '', x).strip()
            x = re.sub(r'^Open; ', '', x).strip()
            if not x or x == 'Open.':
                continue
            x = x[0].upper() + x[1:]
            (out['what'] if l.startswith('Left by') else out['state']).append(dot(x))
    return out
def row(n, sec, kind, level, owner, E, joined=None, extra_what='', now='', xref=None, where_time="AT D332'S TIME"):
    xref = xref or {}
    c = cells(sec, joined, where_time)
    assert c['found'] and c['where'] and c['what'], (n, c['found'][:30], c['where'][:30], len(c['what']))
    what = ' '.join(c['what']) + ((' ' + extra_what) if extra_what else '')
    state = E + '. ' + ' '.join(c['state']) + ((' ' + now) if now else '')
    r = '| %d | %s | %s | %s | %s | %s | %s | %s | none |' % (n, refs(c['found'], xref), refs(c['where'], xref), refs(what, xref), kind, level, refs(state.strip(), xref), owner)
    return r
if __name__ == '__main__':
    E = 'open. Entered at 0:00 PM MT, Dec 7 (D333)'
    for k, v in list(P.A.items()) + [(k, v) for k, v in P.B.items() if k.startswith('B')]:
        r = row(999, v, 'kind', 'Major', 'x', E)
        print(k, r.count(' | '), len(r), '|', r[:10])
    print(row(187, P.A['A1'], 'kind', 'Minor', 'frame', E)[:1500])

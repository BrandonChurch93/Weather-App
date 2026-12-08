# Parses the sheet writer's drafts in /tmp/d333-rows/ into sections of labelled bullets.
import re
D = '/tmp/d333-rows/'
def sections(name, stop=None, head=r'^## ([A-Z]\d+)\. (.*)$'):
    txt = open(D + name, encoding='utf8').read()
    if stop:
        assert stop in txt, stop
        txt = txt.split(stop)[0]
    out, cur = {}, None
    for line in txt.split('\n'):
        m = re.match(head, line)
        if m:
            cur = m.group(1); out[cur] = {'title': m.group(2).strip(), 'bul': []}; continue
        if line.startswith('# '):
            cur = None; continue
        if cur is None or not line.strip():
            continue
        if line.startswith('- '):
            m2 = re.match(r"^- ([A-Z][^:]{1,90}?): (.*)$", line)
            if m2: out[cur]['bul'].append([m2.group(1), m2.group(2).strip()])
            else: out[cur]['bul'].append(['', line[2:].strip()])
        else:
            # a continuation line belongs to the bullet before it
            assert out[cur]['bul'], (name, cur, line[:60])
            out[cur]['bul'][-1][1] += ' ' + line.strip()
    return out
A = sections('A-rows-d332.md')
B = sections('B-rows-notes.md', stop='# Not drafted as rows, with the reason')
TA = sections('A-tails-d332.md', head=r'^## Fault (\d+) \((.*)\)\s*$')
TB = sections('B-tails-notes.md', head=r'^## Fault (\d+) \((.*)\)\s*$')
if __name__ == '__main__':
    for nm, S in (('A', A), ('B', B), ('TA', TA), ('TB', TB)):
        for k, v in S.items():
            print(nm, k, '|', v['title'][:70], '|', [(l or '-') + ':' + str(len(x)) for l, x in v['bul']])

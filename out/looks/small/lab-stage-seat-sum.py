# stagefit.py: the stage's seat (heart 5x5 over the sky) as a function of the mark's mapped opacity, from its K2 cross table; then a map's falls and rises by sum
import json, sys, numpy as np
sw = lambda t: (lambda u: 3*u*u - 2*u**3)(np.clip(t, 0, 1))
def mapped(m, o):
    m = [tuple(k) for k in m]
    for k, (s, a) in enumerate(m):
        if s >= o:
            if k == 0: return a * o / s
            s0, a0 = m[k-1]; return a0 * (a / a0) ** ((o - s0) / (s - s0))
    return m[-1][1]
K2 = json.load(open('keep/bead-K2-map2.json'))['map']; K4 = json.load(open('keep/bead-K4-even.json'))['map']
cross = lambda f: 1 - sw((f - 173.14) / 12.857)
k2 = {175:110,176:100,177:92,178:80,179:67,180:47,181:34,182:26,183:17,184:10}
pts = sorted((mapped(K2, cross(f)), v) for f, v in k2.items()); pts = [(0, 0)] + pts
A = np.array([p[0] for p in pts]); L = np.array([p[1] for p in pts])
if __name__ == '__main__':
    for f, v in k2.items(): print(f, 'share %.4f opacity %.4f level %d' % (cross(f), mapped(K2, cross(f)), v))
def Lof(a):
    a = max(a, 1e-9); P = [(0.0019,10),(0.0056,17),(0.0145,26),(0.0311,34),(0.0624,47),(0.1182,67),(0.1968,80),(0.2762,92),(0.3775,100),(0.5212,110),(1,120)]
    if a <= P[0][0]: return 10 * (a / 0.0019) ** 0.43
    for (a0, l0), (a1, l1) in zip(P, P[1:]):
        if a <= a1: return l0 * (l1 / l0) ** (np.log(a / a0) / np.log(a1 / a0))
    return 120
def aof(l):
    lo, hi = 1e-9, 1.0
    for _ in range(60):
        mid = (lo * hi) ** 0.5
        if Lof(mid) < l: lo = mid
        else: hi = mid
    return hi
def sums(m):
    cr = [Lof(mapped(m, cross(f))) for f in range(172, 188)]; back = [Lof(mapped(m, float(sw((f - 197.14) / 12.857)))) for f in range(197, 213)]; come = [Lof(mapped(m, float(sw((f - 66) / 15)))) for f in range(66, 82)]
    return cr, back, come

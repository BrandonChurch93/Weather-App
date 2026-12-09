# ball_light.py <layout> <still.png|picture> ...: the row sun's ball's OUTLINE by light, FRI in the week row (Dec 9, 2026, 2:13 AM MT).
# ball_exit.py reads the warm mask (red less blue over 45). The picture has a warm halo round its glass, so its warm reading runs past its outline; ours has a
# white line outside its amber, which the mask does not count: on Desktop it read the picture 56.25 and ours 57.00 where the eye had ours about 4 px larger.
# This ruler: the middle by ball_exit's own fit; the light (mean of the three thirds) on 720 directions, bilinear, a quarter pixel a step; the directions clear of
# rays are those whose light 8 to 14 px past the warm radius is in the lower 45 in 100; on their median the outline is where the light falls half way from its
# peak to the ground (`half`), and where it falls steepest (`steep`). The two agree within 1.5 px on the picture, whose edge is soft.
import sys, numpy as np
sys.path.insert(0, __file__.rsplit('/', 1)[0]); import rays, ball_exit
from PIL import Image
from scipy.ndimage import map_coordinates, gaussian_filter
def edge(a, x, y, r):
    """The outline as a circle fitted to the light's steepest fall on the directions clear of rays, four rounds: the middle and the radius of the fit, and how far the edge's points lie from it (rms, px)."""
    t = 2 * np.pi * np.arange(720) / 720; span = 9.0
    at = lambda radii: map_coordinates(a, [y + np.outer(np.sin(t), radii), x + np.outer(np.cos(t), radii)], order=1)
    for _ in range(4):
        rr = np.arange(r - span, r + span, 0.25); far = at(np.arange(r + 8, r + 14)).mean(axis=1); keep = far <= np.percentile(far, 45)
        e = rr[np.argmin(np.gradient(at(rr), 0.25, axis=1), axis=1)][keep]; px, py = x + e * np.cos(t[keep]), y + e * np.sin(t[keep])
        ok = np.abs(e - np.median(e)) < 3; sol = np.linalg.lstsq(np.c_[2 * px[ok], 2 * py[ok], np.ones(ok.sum())], px[ok] ** 2 + py[ok] ** 2, rcond=None)[0]
        x, y = sol[0], sol[1]; r = float(np.sqrt(sol[2] + x * x + y * y)); span = 6.0
    return x, y, r, float(np.sqrt(np.mean((np.hypot(px - x, py - y) - r) ** 2)))
def outline(path, lay, ours=True):
    x, y, r = ball_exit.ball(path, lay); a = np.asarray(Image.open(path).convert('RGB')).astype(float).mean(axis=2)
    # THE MIDDLE (Dec 9, 2026, 2:45 AM MT): the warm mask's middle is drawn aside by a warm halo (iPad on the merged base with the row's gold dress: 3.5 px left and 3 px low, so `half` read
    # 37.75 where the eye at 4x had 41.75). Where the outline is one sharp edge (the fit's points within 1 px rms of their circle: our stills) the fit's middle is taken and its radius said;
    # The picture keeps the warm middle always (a soft edge and a shell with two: the fit takes the inner one on Desktop, 53.75 at rms 0.80, and the eye at 4x has the outline on the warm
    # circle, 56.25); its fit is printed and not used.
    ex, ey, er, rms = edge(gaussian_filter(a, 0.7), x, y, r); sharp = ours and rms < 1.0
    if sharp: x, y = ex, ey
    t = 2 * np.pi * np.arange(720) / 720; rr = np.arange((er if sharp else r) - 5, (er if sharp else r) + 8, 0.25)
    at = lambda radii: map_coordinates(a, [y + np.outer(np.sin(t), radii), x + np.outer(np.cos(t), radii)], order=1)
    far = at(np.arange(r + 8, r + 14)).mean(axis=1); m = np.median(at(rr)[far <= np.percentile(far, 45)], axis=0)
    ground, peak = m[-4:].mean(), m.max()
    return r, float(rr[np.where(m > ground + (peak - ground) * 0.5)[0][-1]]), float(rr[np.argmin(np.gradient(m, 0.25))]), er, rms, sharp
if __name__ == '__main__':
    lay = sys.argv[1]
    for p in sys.argv[2:]:
        warm, half, steep, fit, rms, sharp = outline(rays.AP[lay] if p == 'picture' else p, lay, p != 'picture'); print(f'{p}: warm {warm:.2f} | outline by light: half {half:.2f}, steep {steep:.2f} px | edge fit {fit:.2f} px, rms {rms:.2f} ({"sharp: its middle taken" if sharp else "not sharp: the warm middle kept"})')

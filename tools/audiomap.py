#!/usr/bin/env python3
"""npm run audiomap: prove the committed map of the film's track against the music file.

  npm run audiomap             prove cut/MAP.json, print one line per check, write audio/records/audiomap.md
  npm run audiomap -- --quiet  the same, without the lines of plain numbers

What it reads: config/showcase.json (music.file, music.sha256, film.bodySeconds), cut/MAP.json and the
music file. What it writes: audio/records/audiomap.md and audio/records/audiomap.json, and nothing else;
with no music file the record goes to out/work/audiomap/ instead, so the record of a proof is never replaced.
It never writes cut/MAP.json while the proof passes. When the proof fails it writes what it measured to
out/work/audiomap/measured.json (never committed) and says what kit/spec/FILM.md, If the track changes,
asks for. With no music file it says so and checks the map against itself.

The proof is the two checks of the beat-sync skill that need no ears, done here with numpy and scipy alone
so the command stands without the skill:
  way 1, the grid: a straight line fitted by least squares through the sharpest onsets (2 to 8 kHz), from a
         tempo found here without the map; then every such onset against the map's own bar and beat times.
  way 2, the hits: what starts on every eighth note of every bar, read with the map's own thresholds
         (detect), against the map's cells, bar for bar; with it the bar count, the landmarks and the tail.

Needs: Python 3, numpy, scipy. ffmpeg if it is on the path (the file is then decoded as the skill decodes
it, to 44.1 kHz in a temporary folder outside the repo); without ffmpeg a 16 bit WAV is read directly.
No audio is ever written inside the repo, and no sample is printed.
"""
import datetime, hashlib, json, math, os, shutil, subprocess, sys, tempfile, wave

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CONFIG = os.path.join(ROOT, 'config', 'showcase.json')
MAP = os.path.join(ROOT, 'cut', 'MAP.json')
RECORD_MD = os.path.join(ROOT, 'audio', 'records', 'audiomap.md')
RECORD_JSON = os.path.join(ROOT, 'audio', 'records', 'audiomap.json')
MEASURED = os.path.join(ROOT, 'out', 'work', 'audiomap', 'measured.json')

# The limits of the proof. Each is the beat-sync skill's own gate unless it says otherwise.
LIMITS = {
    'fit_rms_ms': 5.0,          # grid_residual_ms: onsets within 5 ms RMS of the fitted line
    'fit_min_onsets': 16,       # the fit needs 16 sharp onsets of one class
    'drift_ms': 3.0,            # constant tempo: under 3 ms from the first third to the last third
    'tempo_share': 0.005,       # tracker_agreement: within half a percent, or exactly half or double
    'grid_ms': 5.0,             # kit/spec/FILM.md: the played hits sit within 5 ms of the grid
    'closes_s': 0.002,          # bar_count_closes: pickup plus bars plus tail equals the file length
    'thin_db': 1.0,             # hits_detected: a call nearer than 1 dB to its threshold is a thin margin
    'cells_other': 0,           # cells that differ and are not thin margins: none allowed
    'landmark_ms': 5.0,         # kit/spec/FILM.md: within 5 ms of the grid; and within 5 ms of the map's own reading
    'landmark_rise': 1.0,       # the rise (natural log of the envelope) that counts as an attack in a band
    'seconds': 0.01,            # the file's length against the map's
}

lines = []      # (name, state, text): state is PASS, FAIL or NOTE
facts = {}


def say(name, state, text):
    lines.append((name, state, text))
    print(f"{state:<4} {name}: {text}")


def check(name, ok, text):
    say(name, 'PASS' if ok else 'FAIL', text)
    return ok


def sha256_file(path):
    h = hashlib.sha256()
    with open(path, 'rb') as f:
        for chunk in iter(lambda: f.read(1 << 20), b''):
            h.update(chunk)
    return h.hexdigest()


# ---------- the map against itself (needs no file) ----------

def parse_pos(s):
    s = str(s).strip(); plus = s.endswith('+'); s = s.rstrip('+')
    bar, _, beat = s.partition('.')
    return int(bar), float(beat or 1) + (0.5 if plus else 0.0)


def map_consistency(mp, cfg):
    ok = True
    bars = mp.get('bars', []); n = len(bars)
    meter = mp.get('meter', {}); bpb = meter.get('beats_per_bar'); cpb = meter.get('cells_per_bar')
    beat_s = meter.get('beat_s'); bar_s = meter.get('bar_s'); bar1 = mp.get('grid', {}).get('bar1_s')
    ok &= check('map-schema', mp.get('schema') == 'beat-sync/map 1' and n > 0 and bpb and cpb and beat_s and bar_s and bar1 is not None,
                f"schema {mp.get('schema')}, {n} bars, {bpb} beats and {cpb} cells a bar")
    if not n:
        return False
    nums = [b.get('bar') for b in bars]
    ok &= check('map-bars-numbered', nums == list(range(1, n + 1)), f"bars run 1 to {n} with none missing or twice")
    ts = [b['t'] for b in bars]
    rising = all(b > a for a, b in zip(ts, ts[1:]))
    ok &= check('map-bars-rising', rising and abs(ts[0] - bar1) < 1e-6, f"bar times rise; bar 1 at {ts[0]:.6f} s against grid.bar1_s {bar1:.6f} s")
    if mp.get('tempo', {}).get('constant', True):
        worst = max(abs(t - (bar1 + i * bar_s)) for i, t in enumerate(ts))
        ok &= check('map-constant-grid', worst < 5e-5, f"constant tempo: every bar time is bar 1 plus whole bars of {bar_s:.6f} s, worst difference {worst * 1000:.4f} ms")
    bpm = mp['tempo']['bpm']
    ok &= check('map-tempo-meter', abs(60.0 / bpm - beat_s) < 2e-6 and abs(bpb * beat_s - bar_s) < 2e-6,
                f"{bpm:g} BPM gives a beat of {60.0 / bpm:.6f} s; the map has {beat_s:.6f} s and a bar of {bar_s:.6f} s")
    bad_cells = [b['bar'] for b in bars if len(b.get('cells', '')) != cpb or any(c not in 'KkSXh.' for c in b['cells'])]
    ok &= check('map-cells', not bad_cells, f"every bar has {cpb} cells of K k S X h or a dot" + (f"; not so in bars {bad_cells}" if bad_cells else ''))
    with_beats = [b for b in bars if 'beats' in b]
    if with_beats:
        worst = 0.0; shape = True
        for b in with_beats:
            if len(b['beats']) != bpb:
                shape = False; continue
            end = bars[b['bar']]['t'] if b['bar'] < n else b['t'] + bar_s
            for k, bt in enumerate(b['beats']):
                worst = max(worst, abs(bt - (b['t'] + k * (end - b['t']) / bpb)))
        ok &= check('map-beats', shape and len(with_beats) == n and worst < 5e-5,
                    f"{len(with_beats)} of {n} bars carry {bpb} beat times; worst difference from an even share of the bar {worst * 1000:.4f} ms")
    en = mp.get('energy', {}).get('values', [])
    ok &= check('map-energy', len(en) == n * cpb, f"{len(en)} energy values for {n} bars of {cpb} cells ({n * cpb})")
    g = mp.get('gates', {}).get('bar_count_closes', {})
    end = bar1 + n * bar_s; secs = mp['source']['seconds']
    ok &= check('map-closes', g.get('bars') == n and abs(g.get('bars_end_s', -1) - end) < 0.001 and abs(g.get('pickup_s', -1) + n * bar_s + g.get('tail_s', -1) - secs) < LIMITS['closes_s'],
                f"pickup {g.get('pickup_s')} s plus {n} bars plus tail {g.get('tail_s')} s is {g.get('pickup_s', 0) + n * bar_s + g.get('tail_s', 0):.3f} s; the file is {secs} s; the bars end at {end:.3f} s")
    secs_ok = True; cover = []
    for s in mp.get('sections', []):
        if 'bars' in s:
            cover += list(range(s['bars'][0], s['bars'][1] + 1))
        else:
            secs_ok &= abs(s.get('from_s', -1) - end) < 0.001 and abs(s.get('to_s', -1) - secs) < 0.001
    ok &= check('map-sections', cover == list(range(1, n + 1)) and secs_ok, f"the sections cover bars 1 to {n} once each and the tail runs {end:.3f} to {secs} s")
    bad = []
    for e in mp.get('events', []):
        for b in e.get('bars', []):
            if not 1 <= b <= n:
                bad.append(f"{e['type']} bar {b}")
        if 'at' in e:
            b, beat = parse_pos(e['at'])
            if not (1 <= b <= n and 1 <= beat < bpb + 1):
                bad.append(f"{e['type']} at {e['at']}")
    last = next((e for e in mp.get('events', []) if e['type'] == 'last_hit'), None)
    if last:
        b, beat = parse_pos(last['at']); c = int(round((beat - 1) * cpb / bpb))
        if bars[b - 1]['cells'][c] not in 'KkSX' or any(ch in 'KkSX' for ch in bars[b - 1]['cells'][c + 1:]) or any(any(ch in 'KkSX' for ch in x['cells']) for x in bars[b:]):
            bad.append(f"last_hit at {last['at']} is not the last hit of the cells")
    ok &= check('map-events', not bad, f"{len(mp.get('events', []))} events, each on a bar and beat the map has" + (f"; not so: {bad}" if bad else ''))
    want = cfg['music']['sha256']
    ok &= check('map-names-track', mp['source']['sha256'] == want, f"source.sha256 {mp['source']['sha256'][:12]} against music.sha256 {want[:12]}")
    body = cfg['film']['bodySeconds']
    ok &= check('map-holds-film', secs >= body and end <= body, f"the film's body is {body} s: the bars end at {end:.3f} s and the file runs to {secs} s")
    facts['map'] = {'bpm': bpm, 'bars': n, 'bar1_s': bar1, 'beat_s': beat_s, 'bar_s': bar_s, 'bars_end_s': round(end, 6), 'seconds': secs,
                    'fit_bpm': mp['tempo'].get('fit', {}).get('bpm')}
    return bool(ok)


# ---------- reading the file ----------

def wav_info(path):
    with wave.open(path, 'rb') as w:
        return {'rate': w.getframerate(), 'channels': w.getnchannels(), 'bits': 8 * w.getsampwidth(), 'frames': w.getnframes(),
                'seconds': w.getnframes() / w.getframerate()}


def read_wav(path, np):
    with wave.open(path, 'rb') as w:
        if w.getsampwidth() != 2:
            raise SystemExit('audiomap reads 16 bit WAV. Put ffmpeg on the path for other files.')
        raw = w.readframes(w.getnframes()); sr = w.getframerate(); ch = w.getnchannels()
    y = np.frombuffer(raw, dtype='<i2').astype(np.float64) / 32768.0
    return y.reshape(-1, ch).mean(axis=1), sr


def mono_441(path, np, signal):
    """The file as the skill hears it: mono, 44.1 kHz. Decoded outside the repo and deleted after."""
    SR = 44100
    if shutil.which('ffmpeg'):
        tmp = tempfile.mkdtemp(prefix='audiomap-')
        try:
            out = os.path.join(tmp, 'decoded.wav')
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', path, '-c:a', 'pcm_s16le', '-ar', str(SR), '-ac', '2', out], check=True)
            m, sr = read_wav(out, np)
        finally:
            shutil.rmtree(tmp, ignore_errors=True)
        return m, sr, 'ffmpeg, as the skill decodes'
    m, sr = read_wav(path, np)
    if sr != SR:
        g = math.gcd(SR, sr)
        m = signal.resample_poly(m, SR // g, sr // g); sr = SR
    return m, sr, 'read directly, resampled by scipy'


# ---------- the skill's measures, with numpy and scipy only ----------

def rms_env(x, sr, np, win_s=0.008):
    w = int(win_s * sr)
    c = np.cumsum(np.concatenate([[0.0], x * x]))
    half = w // 2
    idx = np.arange(len(x))
    a = np.clip(idx - half, 0, len(x)); b = np.clip(idx - half + w, 0, len(x))
    return np.sqrt((c[b] - c[a]) / w + 1e-14)


def band_envelopes(m, sr, np, signal):
    sos = {'sub': signal.butter(4, 100, 'lowpass', fs=sr, output='sos'),
           'mid': signal.butter(4, [300, 3000], 'bandpass', fs=sr, output='sos'),
           'hi': signal.butter(4, 6000, 'highpass', fs=sr, output='sos')}
    return {n: 20 * np.log10(rms_env(signal.sosfiltfilt(s, m), sr, np) + 1e-9) for n, s in sos.items()}


def peak(e, t, sr, np):
    a = max(0, int((t - 0.010) * sr)); b = int((t + 0.070) * sr)
    c = max(0, int((t - 0.090) * sr)); d = max(c + 1, int((t - 0.020) * sr))
    if b > len(e) or a >= b:
        return (-99.0, 0.0)
    p = float(e[a:b].max())
    return (p, p - float(np.median(e[c:d])))


def cell(E, thr, t, sr, np):
    s, sa = peak(E['sub'], t, sr, np); md, ma = peak(E['mid'], t, sr, np); h, ha = peak(E['hi'], t, sr, np)
    low = 'K' if (s > thr['K_db'] and sa > thr['K_rise']) else ('k' if (s > thr['k_db'] and sa > thr['k_rise']) else '')
    sn = md > thr['S_db'] and ma > thr['S_rise']
    sym = 'X' if (low and sn) else ('S' if sn else (low if low else ('h' if (h > thr['h_db'] and ha > thr['h_rise']) else '.')))
    near = min(abs(s - thr['K_db']), abs(sa - thr['K_rise']), abs(md - thr['S_db']), abs(ma - thr['S_rise']), abs(h - thr['h_db']), abs(ha - thr['h_rise']),
               abs(s - thr['k_db']), abs(sa - thr['k_rise']))
    return sym, near


def fit_env(m, sr, np, signal, lo=2000, hi=8000, hop=16, win=256):
    sos = signal.butter(4, [lo, hi], btype='band', fs=sr, output='sos')
    x = signal.sosfiltfilt(sos, m)
    c = np.cumsum(np.concatenate([[0.0], x * x]))
    idx = np.arange(0, len(x), hop)
    a = np.clip(idx - win // 2, 0, len(x)); b = np.clip(idx - win // 2 + win, 0, len(x))
    return np.sqrt((c[b] - c[a]) / win), hop


def onset(e, hop, t, sr, np, half=0.045):
    """The time the envelope crosses half of its rise, near t (the skill's measure of an attack)."""
    a = int((t - half) * sr / hop); b = int((t + half) * sr / hop)
    if a < 2 or b >= len(e) - 2:
        return None
    seg = e[a:b]
    d = np.convolve(np.diff(np.log(seg + 1e-6)), np.ones(9) / 9, mode='same')
    i = int(np.argmax(d))
    rise = np.log(seg.max() + 1e-6) - np.log(seg[:max(3, i - 10)].min() + 1e-6) if i > 12 else 0
    pk = seg[i:i + 60].max() if i + 60 <= len(seg) else seg[i:].max()
    base = seg[max(0, i - 20):i + 1].min()
    thr = base + 0.5 * (pk - base)
    j = i
    while j > 0 and seg[j] > thr:
        j -= 1
    while j < len(seg) - 1 and seg[j] < thr:
        j += 1
    return (a + j) * hop / sr, float(rise)


def own_tempo(e, hop, sr, np):
    """A tempo found without the map: the lag between 70 and 140 beats a minute at which the onset envelope best repeats."""
    o = np.maximum(0, np.diff(np.log(e + 1e-6)))
    k = np.hanning(41); o = np.convolve(o, k / k.sum(), mode='same')
    o = o - o.mean()
    n = 1 << int(np.ceil(np.log2(2 * len(o))))
    f = np.fft.rfft(o, n); ac = np.fft.irfft(f * np.conj(f))[:len(o)]
    rate = sr / hop
    lo = int(rate * 60 / 140); hi = int(rate * 60 / 70)
    # A beat repeats at 1, 2, 3 and 4 beats: add the four so a half or a double does not win by chance.
    lags = np.arange(lo, hi + 1)
    score = sum(ac[np.round(lags * mul).astype(int)] / mul for mul in (1, 2, 3, 4))
    i = int(np.argmax(score))
    best = float(lags[i])
    if 0 < i < len(lags) - 1:
        y0, y1, y2 = score[i - 1], score[i], score[i + 1]
        den = y0 - 2 * y1 + y2
        if den != 0:
            best += 0.5 * (y0 - y2) / den
    return 60.0 * rate / best


def comb(e, hop, sr, bpm0, np):
    o = np.maximum(0, np.diff(np.log(e + 1e-6)))
    k = np.hanning(41); o = np.convolve(o, k / k.sum(), mode='same')
    rate = sr / hop; dur = len(o) / rate
    best = (-1, None, None)
    for scale in np.linspace(0.99, 1.01, 201):
        E8 = 30.0 / (bpm0 * scale)
        n = int(dur / E8) - 1
        kk = np.arange(n)
        t0s = np.arange(0, E8, 0.002)
        idx = np.round((t0s[:, None] + kk[None, :] * E8) * rate).astype(int)
        idx = np.clip(idx, 0, len(o) - 1)
        sums = o[idx].sum(axis=1)
        j = int(np.argmax(sums))
        if sums[j] > best[0]:
            best = (float(sums[j]), E8, float(t0s[j]))
    return best[1], best[2]


def fit_grid(m, e, hop, sr, bpm0, np):
    E8, t0 = comb(e, hop, sr, bpm0, np)
    dur = len(m) / sr
    n = int((dur - t0) / E8)
    fits = []
    for group in range(4):
        js = []; ts = []
        for j in range(group, n, 4):
            r = onset(e, hop, t0 + j * E8, sr, np)
            if r and r[1] > 1.5:
                js.append(j); ts.append(r[0])
        if len(js) < LIMITS['fit_min_onsets']:
            continue
        js = np.array(js, dtype=float); ts = np.array(ts)
        A = np.vstack([js, np.ones_like(js)]).T
        (p, c), *_ = np.linalg.lstsq(A, ts, rcond=None)
        r = ts - (p * js + c)
        g = np.abs(r) < 0.006
        if g.sum() >= 12:
            (p, c), *_ = np.linalg.lstsq(A[g], ts[g], rcond=None)
        r = ts[g] - (p * js[g] + c)
        fits.append({'group': group, 'n': int(g.sum()), 'dropped': int((~g).sum()), 'p8': float(p), 'c': float(c),
                     'rms': float(r.std()), 'worst': float(np.abs(r).max()), 'js': js[g], 'ts': ts[g]})
    if not fits:
        return None
    return min(fits, key=lambda x: (x['rms'], -x['n']))


def level_db(m, sr, t0, t1, np):
    a = max(0, int(t0 * sr)); b = min(len(m), int(t1 * sr))
    return -120.0 if b <= a else float(10 * np.log10(np.mean(m[a:b] ** 2) + 1e-12))


# ---------- the proof ----------

def beat_times(mp):
    """Every beat of every bar, read from the map bar by bar (never bar 1 plus a constant)."""
    bars = mp['bars']; bpb = mp['meter']['beats_per_bar']; out = []
    for i, b in enumerate(bars):
        end = bars[i + 1]['t'] if i + 1 < len(bars) else b['t'] + mp['meter']['bar_s']
        beats = b.get('beats') or [b['t'] + k * (end - b['t']) / bpb for k in range(bpb)]
        out.append((b['bar'], beats, end))
    return out


def prove(path, mp, cfg, quiet):
    import numpy as np
    from scipy import signal
    ok = True
    m, sr, how = mono_441(path, np, signal)
    dur = len(m) / sr
    say('decode', 'NOTE', f"{len(m)} mono samples at {sr} Hz, {dur:.4f} s ({how}); the map has {mp['source']['samples']} samples")
    e, hop = fit_env(m, sr, np, signal)

    # Way 1: the grid.
    bpm_own = own_tempo(e, hop, sr, np)
    bpm_map = mp['tempo']['bpm']
    agrees = any(abs(bpm_own * f - bpm_map) / bpm_map < LIMITS['tempo_share'] for f in (1, 2, 0.5))
    ok &= check('tempo-own', agrees, f"found without the map {bpm_own:.3f} BPM; the map has {bpm_map:g} BPM; difference {100 * (bpm_own - bpm_map) / bpm_map:+.3f}% (limit {100 * LIMITS['tempo_share']:.1f}%)")
    fit = fit_grid(m, e, hop, sr, bpm_own, np)
    if not fit:
        ok &= check('grid-fit', False, 'no onset class with 16 or more sharp onsets: no line could be fitted')
        facts['measured'] = {'own_bpm': round(bpm_own, 3)}
        return False
    bpm_fit = 30.0 / fit['p8']
    r_all = fit['ts'] - (fit['p8'] * fit['js'] + fit['c'])
    third = max(1, len(r_all) // 3)
    drift_fit = float(np.median(r_all[-third:]) - np.median(r_all[:third]))
    ok &= check('grid-fit', fit['n'] >= LIMITS['fit_min_onsets'] and 1000 * fit['rms'] < LIMITS['fit_rms_ms'] and abs(1000 * drift_fit) < LIMITS['drift_ms'],
                f"a line through {fit['n']} sharp onsets ({fit['dropped']} dropped) gives {bpm_fit:.4f} BPM, {1000 * fit['rms']:.2f} ms RMS, {1000 * fit['worst']:.2f} ms at worst, drift {1000 * drift_fit:+.2f} ms (limits {LIMITS['fit_rms_ms']:g} ms RMS, {LIMITS['drift_ms']:g} ms drift); the map's own fit: {mp['tempo']['fit'].get('bpm')} BPM, {mp['tempo']['fit'].get('rms_ms')} ms RMS, {mp['tempo']['fit'].get('worst_ms')} ms at worst on {mp['tempo']['fit'].get('count')} onsets")
    slip = (bpm_fit - bpm_map) / bpm_map * dur
    ok &= check('tempo-fit', abs(1000 * slip) < LIMITS['grid_ms'], f"fitted {bpm_fit:.4f} BPM against the map's {bpm_map:g}: {1000 * slip:+.2f} ms over the file's {dur:.2f} s (limit {LIMITS['grid_ms']:g} ms)")

    # The same onsets against the map's own grid, bar by bar.
    grid = []
    for bar, beats, end in beat_times(mp):
        for k, bt in enumerate(beats):
            nxt = beats[k + 1] if k + 1 < len(beats) else end
            grid.append(bt); grid.append((bt + nxt) / 2)
    grid = np.array(grid)
    res = []
    for t in fit['ts']:
        i = int(np.argmin(np.abs(grid - t)))
        res.append(t - grid[i])
    res = np.array(res)
    med = float(np.median(res)); rms = float(np.sqrt(np.mean((res - med) ** 2))); worst = float(np.abs(res).max())
    third = max(1, len(res) // 3)
    drift = float(np.median(res[-third:]) - np.median(res[:third]))
    ok &= check('grid-map', abs(1000 * med) < LIMITS['grid_ms'] and 1000 * rms < LIMITS['fit_rms_ms'] and 1000 * worst < 2 * LIMITS['grid_ms'] and abs(1000 * drift) < LIMITS['drift_ms'],
                f"the {len(res)} onsets against the map's beats: median {1000 * med:+.2f} ms, {1000 * rms:.2f} ms RMS round it, {1000 * worst:.2f} ms at worst, drift {1000 * drift:+.2f} ms (limits {LIMITS['grid_ms']:g} ms median, {LIMITS['fit_rms_ms']:g} ms RMS, {2 * LIMITS['grid_ms']:g} ms worst, {LIMITS['drift_ms']:g} ms drift)")
    origin_own = fit['c'] % fit['p8']
    origin_map = mp['grid']['bar1_s'] % (mp['meter']['beat_s'] / 2)
    d = (origin_own - origin_map + fit['p8'] / 2) % fit['p8'] - fit['p8'] / 2
    say('grid-origin', 'NOTE', f"the fitted line puts an eighth note at {origin_own:.4f} s; the map's bar 1 is at {mp['grid']['bar1_s']:.4f} s; {1000 * d:+.2f} ms apart")

    # Way 2: the hits.
    E = band_envelopes(m, sr, np, signal)
    thr = mp['detect']
    ref = {n: float(v.max()) for n, v in E.items()}
    ref_d = max(abs(ref[n] - thr['reference_db'][n]) for n in ref)
    ok &= check('hits-reference', ref_d < 0.5, "the loudest 8 ms of each band, in dB: " + ', '.join(f"{n} {ref[n]:.3f} (map {thr['reference_db'][n]})" for n in ('sub', 'mid', 'hi')) + f"; worst difference {ref_d:.3f} dB (limit 0.5)")
    cpb = mp['meter']['cells_per_bar']; bpb = mp['meter']['beats_per_bar']
    same = 0; total = 0; thin = []; other = []; redet = []
    for (bar, beats, end), b in zip(beat_times(mp), mp['bars']):
        row = ''
        for c in range(cpb):
            k = c // 2; bt = beats[k]; nxt = beats[k + 1] if k + 1 < len(beats) else end
            t = bt if c % 2 == 0 else (bt + nxt) / 2
            sym, near = cell(E, thr, t, sr, np)
            row += sym; total += 1
            if sym == b['cells'][c]:
                same += 1
            else:
                pos = f"{bar}.{k + 1}" + ('+' if c % 2 else '')
                (thin if near < LIMITS['thin_db'] else other).append(f"{pos} map {b['cells'][c]} file {sym} ({near:.2f} dB from a threshold)")
        redet.append(row)
    bars_same = sum(1 for r, b in zip(redet, mp['bars']) if r == b['cells'])
    ok &= check('hits-redetected', len(other) <= LIMITS['cells_other'],
                f"{same} of {total} eighth notes read the same as the map, {bars_same} of {len(mp['bars'])} bars whole; {len(thin)} differ on a thin margin (under {LIMITS['thin_db']:g} dB), {len(other)} differ otherwise (limit {LIMITS['cells_other']})"
                + (': ' + '; '.join((other + thin)[:8]) if (other or thin) else ''))
    # The bar count, read past the map's last bar on the same grid.
    bar_s = mp['meter']['bar_s']; n = len(mp['bars']); last_t = mp['bars'][-1]['t']
    extra = 0; b = n
    while last_t + (b - n + 1) * bar_s + 0.07 < dur:
        t0 = last_t + (b - n + 1) * bar_s
        row = ''.join(cell(E, thr, t0 + c * bar_s / cpb, sr, np)[0] for c in range(cpb) if t0 + c * bar_s / cpb + 0.07 < dur)
        b += 1
        if row.strip('.'):
            extra = b - n
    last_with_hit = max((i + 1 for i, r in enumerate(redet) if r.strip('.')), default=0)
    count = (n + extra) if extra else last_with_hit
    ok &= check('bar-count', count == n, f"the last bar in which a hit starts is bar {count}; the map has {n} bars")
    end_s = mp['grid']['bar1_s'] + n * bar_s
    ok &= check('bar-count-closes', 0 <= dur - end_s and abs(mp['source']['seconds'] - dur) < LIMITS['seconds'],
                f"bar 1 at {mp['grid']['bar1_s']:.4f} s plus {n} bars ends at {end_s:.3f} s; the tail is {dur - end_s:.3f} s; the file is {dur:.4f} s and the map says {mp['source']['seconds']} s")
    first = int(np.flatnonzero(np.abs(m) > 0.1)[0]) if np.any(np.abs(m) > 0.1) else -1
    say('first-loud-sample', 'NOTE', f"the first mono sample over 0.1 of full scale is {first}; the map has {mp['source'].get('first_sample_over_0.1')}")

    # The landmarks: the places the film stands on.
    # An attack is read in the highest band that shows it, because that is where an envelope rises fastest
    # (the skill fits its grid on 2 to 8 kHz for the same reason): 2 to 8 kHz, then the skill's mid band, then the whole band.
    bands = [('2 to 8 kHz', fit_env(m, sr, np, signal)), ('300 Hz to 3 kHz', fit_env(m, sr, np, signal, lo=300, hi=3000)),
             ('40 Hz to 12 kHz', fit_env(m, sr, np, signal, lo=40, hi=12000))]
    lm_rows = []; lm_bad = []
    by_bar = {bar: (beats, end) for bar, beats, end in beat_times(mp)}
    beat_s = mp['meter']['beat_s']
    for L in mp.get('landmarks', []):
        bar, beat = parse_pos(L['at']); beats, end = by_bar[bar]
        k = int(beat) - 1; bt = beats[k]; nxt = beats[k + 1] if k + 1 < len(beats) else end
        t = bt if beat == int(beat) else (bt + nxt) / 2
        r = None; band = None
        for name, (be, bh) in bands:
            got = onset(be, bh, t, sr, np)
            if got and got[1] >= LIMITS['landmark_rise']:
                r = got; band = name; break
        step = level_db(m, sr, t, t + beat_s / 2, np) - level_db(m, sr, t - beat_s / 2, t, np)
        if r is None:
            lm_bad.append(L['at']); lm_rows.append(f"{L['at']} no attack read"); continue
        off = 1000 * (r[0] - t); off_map = L.get('onset_minus_grid_ms')
        lm_rows.append(f"{L['at']} {off:+.1f} ms (map {off_map:+.1f}; {band}), level step {step:+.1f} dB (map {L.get('level_jump_db'):+.1f})")
        if abs(off) > LIMITS['landmark_ms'] or abs(off - off_map) > LIMITS['landmark_ms']:
            lm_bad.append(L['at'])
    if mp.get('landmarks'):
        ok &= check('landmarks', not lm_bad, f"{len(lm_rows) - len(lm_bad)} of {len(lm_rows)} landmarks have their attack within {LIMITS['landmark_ms']:g} ms of the grid and within {LIMITS['landmark_ms']:g} ms of the map's own reading: " + '; '.join(lm_rows))
    # The bar lines: the music changes on the map's bar lines and not a beat to either side.
    lines_ok = 0; rows = []
    for L in mp.get('gates', {}).get('bar_phase_check', {}).get('bar_lines', []):
        bar, beat = parse_pos(L['at']); t = by_bar[bar][0][0]
        jumps = {k: abs(level_db(m, sr, t + k * beat_s, t + k * beat_s + beat_s / 2, np) - level_db(m, sr, t + k * beat_s - beat_s / 2, t + k * beat_s, np)) for k in (-2, -1, 0, 1, 2)}
        best = max(jumps, key=jumps.get)
        lines_ok += best == 0
        rows.append(f"{L['at']} {jumps[0]:.1f} dB on the line, next largest {max(v for k, v in jumps.items() if k != 0):.1f} dB" + ('' if best == 0 else f" ({best:+d} beat)"))
    if rows:
        ok &= check('bar-lines', lines_ok >= len(rows) - 1, f"at {lines_ok} of {len(rows)} changes of section the largest step in level within two beats is on the map's bar line (one may differ): " + '; '.join(rows))
    # The tail.
    tails = []
    for T in mp.get('tail_level', []):
        lv = level_db(m, sr, T['from_s'], T['from_s'] + 0.5, np)
        tails.append((T['from_s'], lv, T['level_db']))
    if tails:
        worst = max(abs(a - b) for _, a, b in tails if b > -70)
        ok &= check('tail', worst < 1.5, f"the ring-out in half seconds from {tails[0][0]} s: worst difference from the map {worst:.1f} dB above -70 dB (limit 1.5); at 106.0 s {next((a for f, a, _ in tails if f == 106.0), float('nan')):.1f} dB")
    body = cfg['film']['bodySeconds']
    left = level_db(m, sr, body, dur, np) if dur > body else None
    if left is not None:
        ok &= check('left-off', left < -60, f"what the film leaves off, {body} s to {dur:.2f} s, is at {left:.1f} dB (limit -60 dB)")
    facts['measured'] = {'own_bpm': round(bpm_own, 3), 'fit_bpm': round(bpm_fit, 4), 'fit_onsets': fit['n'], 'fit_rms_ms': round(1000 * fit['rms'], 2),
                         'fit_worst_ms': round(1000 * fit['worst'], 2), 'fit_drift_ms': round(1000 * drift_fit, 2), 'grid_median_ms': round(1000 * med, 2),
                         'grid_rms_ms': round(1000 * rms, 2), 'grid_worst_ms': round(1000 * worst, 2), 'grid_drift_ms': round(1000 * drift, 2),
                         'bars': count, 'cells_same': same, 'cells': total, 'bars_same': bars_same, 'cells_thin': len(thin), 'cells_other': len(other),
                         'seconds': round(dur, 4), 'cells_redetected': redet}
    return bool(ok)


def main():
    quiet = '--quiet' in sys.argv
    cfg = json.load(open(CONFIG)); mp = json.load(open(MAP))
    path = os.path.join(ROOT, cfg['music']['file'])
    print('npm run audiomap: the committed cut/MAP.json against the music file')
    have = os.path.exists(path)
    proof = None; identity = None
    if have:
        info = wav_info(path) if path.lower().endswith('.wav') else None
        digest = sha256_file(path); size = os.path.getsize(path)
        identity = check('file-sha256', digest == cfg['music']['sha256'] and digest == mp['source']['sha256'],
                         f"the file {digest}; music.sha256 {cfg['music']['sha256']}; the map's source.sha256 {mp['source']['sha256']}")
        identity &= check('file-bytes', size == mp['source']['bytes'], f"{size} bytes; the map has {mp['source']['bytes']}")
        if info:
            say('file-format', 'NOTE', f"{info['seconds']:.2f} s, {info['rate']} Hz, {info['channels']} channels, {info['bits']} bit, {info['frames']} frames")
            identity &= check('file-length', abs(info['seconds'] - mp['source']['seconds']) < LIMITS['seconds'], f"{info['seconds']:.4f} s; the map has {mp['source']['seconds']} s")
            facts['file'] = {**info, 'bytes': size, 'sha256': digest}
        else:
            facts['file'] = {'bytes': size, 'sha256': digest}
    else:
        say('file', 'NOTE', f"the music file is not here ({cfg['music']['file']}): the map is checked against itself only, and the proof against the file is UNKNOWN")
    consistent = map_consistency(mp, cfg)
    if have:
        try:
            proof = prove(path, mp, cfg, quiet)
        except ImportError as err:
            say('proof', 'FAIL', f"numpy and scipy are needed for the proof and one is missing ({err}); the proof against the file is UNKNOWN")
            proof = False
    g = mp.get('gates', {})
    say('map-gate-trackers', 'NOTE', f"the map's own gate tracker_agreement is {g.get('tracker_agreement', {}).get('pass')} ({g.get('tracker_agreement', {}).get('trackers')}); it is left as the map has it: the grid comes from the fit, and tempo-own above stands where the two trackers stood")
    say('by-ear', 'NOTE', 'click_track_by_ear is UNKNOWN: nobody in the build can hear. What would test it: a person listening to a click laid on the map\'s beats at the start, the middle and the end')

    fails = [n for n, s, _ in lines if s == 'FAIL']
    if not have:
        verdict = 'NO FILE: the map is consistent with itself' if consistent else 'NO FILE: the map is not consistent with itself'
    elif not fails:
        verdict = 'PROVEN: cut/MAP.json is the map of this file and is left as it is'
    else:
        verdict = 'NOT PROVEN: ' + ', '.join(fails)
    print(verdict)
    if have and fails and 'measured' in facts:
        os.makedirs(os.path.dirname(MEASURED), exist_ok=True)
        json.dump({'facts': facts, 'lines': lines}, open(MEASURED, 'w'), indent=1)
        print(f"What was measured is in {os.path.relpath(MEASURED, ROOT)} (never committed). cut/MAP.json is not changed by this command.")
        print('kit/spec/FILM.md, If the track changes: make the map again from the file with the beat-sync skill (scripts/analyze.py), place the nine fixed cues on the new landmarks, fit the other cues between them, then run npm run cut.')
    write_record(cfg, mp, have, verdict)
    sys.exit(0 if not fails else 1)


def write_record(cfg, mp, have, verdict):
    now = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=-7)))
    stamp = now.strftime('%b %-d, %Y, %-I:%M %p MT')
    f = facts.get('file'); me = facts.get('measured', {}); ma = facts.get('map', {})
    out = ['# The map of the track: its proof', '',
           f"Written by `npm run audiomap` ({stamp}). This file holds no audio. Every number here was printed by the command: MEASURED.", '',
           f"Result: {verdict}.", '', '## The file', '']
    if have and f:
        out += [f"- `music.file`: `{cfg['music']['file']}` (in the private sound repo; git ignores it here).",
                f"- sha256 `{f['sha256']}`, {f['bytes']:,} bytes.".replace(',', ',')]
        if 'rate' in f:
            out += [f"- {f['seconds']:.2f} s, {f['rate']:,} Hz, {f['channels']} channels, {f['bits']} bit, {f['frames']:,} frames."]
    else:
        out += [f"- `music.file` (`{cfg['music']['file']}`) was not on this machine. The proof against the file is UNKNOWN; what would test it: this command, run where the file is."]
    out += ['', '## Tempo and bars, measured beside the map', '', '| | Measured here | The map |', '| --- | --- | --- |']
    if me:
        out += [f"| Tempo found without the map | {me.get('own_bpm')} BPM | {ma.get('bpm'):g} BPM |",
                f"| Tempo of the fitted line | {me.get('fit_bpm')} BPM on {me.get('fit_onsets')} onsets, {me.get('fit_rms_ms')} ms RMS, {me.get('fit_worst_ms')} ms at worst | {ma.get('fit_bpm')} BPM (the map's own fit) |",
                f"| Bars | {me.get('bars')} | {ma.get('bars')} |",
                f"| Eighth notes read the same | {me.get('cells_same')} of {me.get('cells')} | all {me.get('cells')} are the map's |",
                f"| Length | {me.get('seconds')} s | {ma.get('seconds')} s |"]
    else:
        out += [f"| Tempo | UNKNOWN | {ma.get('bpm')} BPM |", f"| Bars | UNKNOWN | {ma.get('bars')} |"]
    out += ['', '## The checks', '', '| Check | Result | Numbers |', '| --- | --- | --- |']
    for n, s, t in lines:
        out.append(f"| `{n}` | {s.lower()} | {t.replace('|', '/')} |")
    out += ['', '## How to read it', '',
            '- Way 1, the grid (`tempo-own`, `grid-fit`, `tempo-fit`, `grid-map`): a tempo found from the file alone, a straight line fitted through the sharpest onsets, and the same onsets against the map\'s own beat times.',
            '- Way 2, the hits (`hits-reference`, `hits-redetected`, `bar-count`, `bar-count-closes`, `landmarks`, `bar-lines`, `tail`, `left-off`): what starts on every eighth note, read with the map\'s own thresholds, against the map\'s cells; the bar count; the places the film stands on.',
            '- The `map-` checks need no file: they are the map against itself and against the config.',
            '- A `note` is a number given for the record and is neither a pass nor a fail.',
            '- The limits are in `tools/audiomap.py`, `LIMITS`, each with where it comes from.', '']
    # A run with no file never replaces the record of a proof: its own record goes beside the working files.
    md, js = (RECORD_MD, RECORD_JSON) if have else (os.path.join(os.path.dirname(MEASURED), 'no-file.md'), os.path.join(os.path.dirname(MEASURED), 'no-file.json'))
    os.makedirs(os.path.dirname(md), exist_ok=True)
    open(md, 'w').write('\n'.join(out))
    json.dump({'made': stamp, 'verdict': verdict, 'file_present': have, 'file': f, 'map': ma, 'measured': me, 'limits': LIMITS,
               'checks': [{'check': n, 'result': s, 'numbers': t} for n, s, t in lines]}, open(js, 'w'), indent=1)
    open(js, 'a').write('\n')
    print(f"record: {os.path.relpath(md, ROOT)}, {os.path.relpath(js, ROOT)}" + ('' if have else ' (never committed; the record of the last proof under audio/records/ is left as it is)'))


if __name__ == '__main__':
    main()

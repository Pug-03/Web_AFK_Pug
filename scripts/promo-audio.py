# Original soundtrack, synthesized from scratch for each clip from the cues the page exports.
# usage: python3 audio.py cues.json out.wav seed
import json, sys, wave
import numpy as np

cfg = json.load(open(sys.argv[1]))
SEED = int(sys.argv[3]) if len(sys.argv) > 3 else 1
SR = 48000
D = float(cfg['dur'])
N = int(SR * D)
rng = np.random.default_rng(SEED)
L, R = np.zeros(N), np.zeros(N)
BPM = 120
BEAT = 60 / BPM


def add(sig, t, g=1.0, pan=0.0):
    i = int(t * SR)
    if i < 0:
        sig, i = sig[-i:], 0
    n = min(len(sig), N - i)
    if n > 0:
        L[i:i + n] += sig[:n] * g * np.sqrt(.5 - pan / 2) * 1.414
        R[i:i + n] += sig[:n] * g * np.sqrt(.5 + pan / 2) * 1.414


def tt(d):
    return np.arange(int(d * SR)) / SR


def midi(m):
    return 440 * 2 ** ((m - 69) / 12)


def lp1(x, fc):
    # one-pole low pass, vectorised by blocks of constant cutoff
    fc = np.broadcast_to(fc, x.shape)
    y = np.zeros_like(x)
    v = 0.0
    B = 256
    for s in range(0, len(x), B):
        a = 1 - np.exp(-2 * np.pi * fc[s] / SR)
        seg = x[s:s + B]
        out = np.empty_like(seg)
        for k in range(len(seg)):
            v += a * (seg[k] - v)
            out[k] = v
        y[s:s + B] = out
    return y


def lp(x, fc):
    from scipy.signal import lfilter  # noqa
    return x


try:
    from scipy.signal import butter, sosfilt

    def lp(x, fc):
        if np.ndim(fc) == 0:
            return sosfilt(butter(2, min(fc, SR / 2 - 100), fs=SR, output='sos'), x)
        return lp1(x, fc)
except ImportError:
    lp = lp1


def fades(n, a, b):
    e = np.ones(n)
    if a: e[:a] = np.sin(np.linspace(0, np.pi / 2, a)) ** 2
    if b: e[-b:] *= np.cos(np.linspace(0, np.pi / 2, b)) ** 2
    return e


# ── instruments
def kick(g=1):
    t = tt(.42)
    return np.sin(2 * np.pi * np.cumsum(44 + 110 * np.exp(-t * 30)) / SR) * np.exp(-t * 8) * fades(len(t), 40, 2000) * g


def hat(d=.08):
    n = rng.standard_normal(int(d * SR))
    n = n - lp(n, 6000)
    return n * np.exp(-tt(d) * 50) * fades(len(n), 20, 400)


def clap():
    t = tt(.25)
    n = rng.standard_normal(len(t))
    n = lp(n - lp(n, 900), 5000)
    env = np.exp(-t * 18) + .6 * np.exp(-((t - .012) * 300) ** 2) + .5 * np.exp(-((t - .024) * 300) ** 2)
    return n * env * fades(len(t), 20, 800)


def bell(f, d=.8, bright=1.0):
    t = tt(d)
    s = np.sin(2 * np.pi * f * t) + .25 * bright * np.sin(4 * np.pi * f * t) * np.exp(-t * 7) + .07 * bright * np.sin(2 * np.pi * f * 3.01 * t) * np.exp(-t * 12)
    return s * np.exp(-t * 5) * fades(len(t), 200, 3000)


def click():
    t = tt(.06)
    return (np.sin(2 * np.pi * 1700 * t) * np.exp(-t * 120) + .7 * np.sin(2 * np.pi * 600 * t) * np.exp(-t * 80)) * fades(len(t), 60, 600)


def key():
    t = tt(.035)
    n = rng.standard_normal(len(t))
    return lp(n - lp(n, 1500), 7000) * np.exp(-t * 140) * fades(len(t), 20, 300)


def swell(d, peak=.75, hi=7000, lo=300):
    n = int(d * SR)
    x = np.linspace(0, 1, n)
    e = np.where(x < peak, np.sin(x / peak * np.pi / 2) ** 2, np.cos((x - peak) / (1 - peak) * np.pi / 2) ** 2)
    fc = lo + (hi - lo) * np.where(x < peak, x / peak, 1 - (x - peak) / (1 - peak)) ** 1.5
    return lp1(rng.standard_normal(n), fc) * e


def low_hit(d=1.8, g=1.0):
    t = tt(d)
    s = np.sin(2 * np.pi * np.cumsum(32 + 70 * np.exp(-t * 18)) / SR) * np.exp(-t * 3)
    n = lp(rng.standard_normal(len(t)), 600) * np.exp(-t * 12) * .45
    return (s + n) * fades(len(t), 80, int(.4 * SR)) * g


def lid():
    t = tt(1.0)
    s = np.sin(2 * np.pi * np.cumsum(46 + 50 * np.exp(-t * 26)) / SR) * np.exp(-t * 9)
    n = lp(rng.standard_normal(len(t)), 700) * np.exp(-t * 34) * .6
    return (s + n) * fades(len(t), 100, 6000)


def glitch(d=.32):
    n = int(d * SR)
    t = np.arange(n) / SR
    sq = np.sign(np.sin(2 * np.pi * (180 + 900 * rng.random()) * t)) * .5
    gate = (np.floor(t * 40) % 2 == 0).astype(float)
    nz = lp(rng.standard_normal(n), 3500) * .6
    return (sq + nz) * gate * np.exp(-t * 6) * fades(n, 40, 800)


def alert():
    out = np.zeros(int(.9 * SR))
    for i, m in enumerate([84, 88]):
        b = bell(midi(m), .6, 1.4)
        j = int(i * .12 * SR)
        out[j:j + len(b)] += b[:len(out) - j]
    return out


def success():
    out = np.zeros(int(1.2 * SR))
    for i, m in enumerate([76, 81, 88]):
        b = bell(midi(m), .8, 1.0)
        j = int(i * .08 * SR)
        out[j:j + len(b)] += b[:len(out) - j]
    return out


# ── music bed: four chords, a pad and a soft pluck pattern; drums arrive with the first hit
BARS = [[45, 57, 60, 64, 67], [41, 53, 57, 60, 64], [48, 55, 60, 64, 67], [43, 55, 59, 62, 66]]
BAR = 4 * BEAT
cues = cfg['cues']
first_hit = min([c['t'] for c in cues if c['type'] == 'hit'] or [D])
end_hit = max([c['t'] for c in cues if c['type'] == 'hit'] or [D])


def chord(ms, d, seed):
    t = tt(d)
    r = np.random.default_rng(seed)
    s = np.zeros(len(t))
    for m in ms:
        for dt in (-.003, 0, .003):
            ph = r.uniform(0, 6.28)
            f = midi(m) * (1 + dt)
            s += np.sin(2 * np.pi * f * t + ph) + .3 * np.sin(4 * np.pi * f * t + ph)
    return s / (3 * len(ms))


pad, bass = np.zeros(N), np.zeros(N)
t0, k = 0.0, 0
while t0 < D:
    d = BAR + .5
    e = fades(int(d * SR), int(.5 * SR), int(.5 * SR))
    s = chord(BARS[k % 4], d, k + SEED * 10) * e
    i = int(t0 * SR)
    n = min(len(s), N - i)
    pad[i:i + n] += s[:n]
    bt = tt(d)
    bass[i:i + n] += (np.sin(2 * np.pi * midi(BARS[k % 4][0] - 12) * bt) * e)[:n]
    t0 += BAR
    k += 1
time = np.arange(N) / SR
pad_g = np.interp(time, [0, 1.0, first_hit, first_hit + .2, end_hit, end_hit + .5, D], [0, .2, .26, .3, .32, .26, .0])
cut = np.interp(time, [0, first_hit - .1, first_hit + .3, end_hit, D], [700, 1500, 3500, 4500, 1200])
bass_g = np.interp(time, [0, first_hit - .05, first_hit, D - 1, D], [0, 0, .35, .3, 0])
# sidechain pump on every beat after the first hit
env = np.zeros(N)
for tm in np.arange(first_hit, D, BEAT):
    i = int(tm * SR)
    m = int(.4 * SR)
    sh = np.exp(-np.arange(m) / SR * 8)
    env[i:i + m] = np.maximum(env[i:i + m], sh[:len(env[i:i + m])])
pump = 1 - .35 * env
x = lp1(pad, cut) * pad_g * pump + lp(bass, 300) * bass_g * pump
L += x
R += x
# drums, quantised to the grid from the first hit
grid0 = first_hit
for j, tm in enumerate(np.arange(grid0, D - .6, BEAT)):
    add(kick(), tm, .62)
    add(hat(), tm + BEAT / 2, .1, .2)
    if j % 2 == 1:
        add(clap(), tm, .16)
for j, tm in enumerate(np.arange(grid0, D - .6, BEAT / 4)):
    if j % 4 != 0:
        add(hat(.04), tm, .035, -.25)
# plucks before the first hit (quiet intro) and over the groove
for j, tm in enumerate(np.arange(.3, D - .8, BEAT / 2)):
    ch = BARS[int(tm // BAR) % 4]
    m = [ch[2] + 12, ch[3] + 12, ch[4] + 12, ch[3] + 24][j % 4]
    add(bell(midi(m), .5, .6), tm, .045 if tm < first_hit else .06, .4 * np.sin(j))

# ── sound effects from the cues
for c in cues:
    t, typ, g = c['t'], c['type'], c.get('g', 1)
    if typ == 'hit':
        add(low_hit(1.8, .9 * g), t)
        add(kick(), t, .6 * g)
        add(swell(.5, peak=.05, hi=9000, lo=2000), t, .12 * g)
    elif typ == 'whoosh':
        d = .7
        add(swell(d, hi=5000), t - d * .75, .3 * g, .3 * np.sin(t))
    elif typ == 'swell':
        add(swell(1.0, peak=.9, hi=1500, lo=200), t, .25 * g)
    elif typ == 'swell_down':
        add(swell(1.2, peak=.1, hi=2500, lo=150), t, .2 * g)
    elif typ == 'riser_end':
        d = 1.6
        add(swell(d, peak=.97, hi=9000, lo=300), t - d * .97, .3 * g)
    elif typ == 'lid':
        add(lid(), t, .95 * g)
    elif typ == 'glitch':
        add(glitch(), t, .22 * g)
    elif typ == 'click':
        add(click(), t, .32 * g)
    elif typ == 'pop':
        add(bell(midi(84), .4, 1.6), t, .16 * g)
        add(click(), t, .18 * g)
    elif typ == 'tick':
        add(bell(midi(91), .5, .8), t, .1 * g)
    elif typ == 'bell':
        add(bell(midi(88), 1.6, .9), t, .16 * g)
        add(bell(midi(81), 1.6, .6), t + .02, .1 * g)
    elif typ == 'alert':
        add(alert(), t, .22 * g)
    elif typ == 'blink':
        add(bell(midi(88), .25, 1.2), t, .07 * g)
    elif typ == 'success':
        add(success(), t, .18 * g)
    elif typ == 'kick_accent':
        add(kick(), t, .4 * g)
    elif typ == 'type':
        for i in range(int(9 * g)):
            add(key(), t + i * .075 + rng.uniform(0, .02), .14, rng.uniform(-.3, .3))
    elif typ == 'typing':
        for i in range(int(20 * g)):
            add(key(), t + i * .055 + rng.uniform(0, .015), .12, rng.uniform(-.3, .3))
    elif typ == 'count':
        ts = t + 1.3 * np.linspace(0, 1, 16) ** .8
        for i, tm in enumerate(ts):
            add(bell(midi(72 + i * 1.3), .22, .4), tm, .07, .2 * np.sin(i))
    elif typ == 'tick_roll':
        for i, tm in enumerate(t + np.linspace(0, 1.0, 22) ** 1.2):
            add(click(), tm, .09, .3 * np.sin(i * 1.7))

# end ring and short reverb
irn = int(1.8 * SR)
ti = np.arange(irn) / SR


def verb(x, seed):
    r = np.random.default_rng(seed).standard_normal(irn) * np.exp(-ti * 2.8)
    r = lp(r, 5000)
    r /= np.sqrt((r ** 2).sum())
    return np.fft.irfft(np.fft.rfft(x, N + irn) * np.fft.rfft(r, N + irn))[:N]


L, R = L + .25 * verb(L, 1), R + .25 * verb(R, 2)
end = fades(N, int(.02 * SR), int(1.2 * SR))
L, R = L * end, R * end
pk = max(abs(L).max(), abs(R).max())
L, R = L / pk, R / pk
L, R = np.tanh(L * 1.3) / np.tanh(1.3) * .9, np.tanh(R * 1.3) / np.tanh(1.3) * .9
with wave.open(sys.argv[2], 'wb') as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((np.stack([L, R], 1) * 32767).astype('<i2').tobytes())
print('audio', sys.argv[2])

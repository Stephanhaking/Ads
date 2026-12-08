"""Original synthesized SFX for the Prince film -> audio/sfx.wav. Signature: the castle bell (one deep toll per death)
and the silver spoon (a cold, falling shimmer when it blackens). No room tone, no noise beds, no hiss."""
import json, numpy as np, scipy.io.wavfile as wav, scipy.signal as sg, os
P = os.path.dirname(os.path.abspath(__file__)); D = json.load(open(os.path.join(P, '..', 'story', 'landmarks.json'))); L = D['L']; SR = 48000
N = int((D['duration'] + 1) * SR); out = np.zeros((N, 2)); rng = np.random.default_rng(17)
def add(sig, t, gain=1.0, pan=0.0):
    i = int(t * SR); sig = sig[:max(0, N - i)]
    if i < 0 or len(sig) == 0: return
    l, r = np.sqrt(0.5 * (1 - pan)), np.sqrt(0.5 * (1 + pan)); out[i:i + len(sig), 0] += sig * gain * l; out[i:i + len(sig), 1] += sig * gain * r
def env(n, a=0.002, d=0.1): t = np.arange(n) / SR; return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d)
def bp(x, lo, hi, o=2): b, a = sg.butter(o, [lo / (SR / 2), hi / (SR / 2)], 'band'); return sg.lfilter(b, a, x)
def lp(x, f, o=2): b, a = sg.butter(o, f / (SR / 2)); return sg.lfilter(b, a, x)
def bell(t, g=0.6, f0=110.0, dur=6.0):  # church bell: hum, prime, tierce (minor third), quint, nominal; long decay
    n = int(dur * SR); tt = np.arange(n) / SR
    s = sum(a * np.sin(2 * np.pi * f0 * r * tt + ph) * np.exp(-tt / d) for r, a, d, ph in [(0.5, .8, 3.5, 0), (1, 1, 2.4, .3), (1.2, .55, 1.6, .7), (1.5, .35, 1.2, 1.1), (2, .5, 1.0, .2), (2.51, .25, .6, .5), (3.01, .15, .4, .9)])
    s *= (1 + 0.15 * np.sin(2 * np.pi * 2.3 * tt)); add(s * np.minimum(1, tt / 0.003), t, g)
def tarnish(t, g=0.3):  # the spoon blackening: a soft glassy chime that bends downward
    n = int(1.2 * SR); tt = np.arange(n) / SR; f = 2600 * np.exp(-tt * 1.2); ph = 2 * np.pi * np.cumsum(f) / SR
    add((np.sin(ph) + 0.4 * np.sin(1.5 * ph)) * env(n, 0.01, 0.4), t, g, 0.2)
def clang(t, g=0.45, pan=0.2):  # a metal cup on stone
    n = int(0.8 * SR); tt = np.arange(n) / SR
    s = sum(a * np.sin(2 * np.pi * f * tt) * np.exp(-tt / d) for f, a, d in [(1340, 1, .2), (2210, .6, .12), (3570, .4, .07), (4890, .2, .04)])
    add(s * np.minimum(1, tt / 0.0005), t, g, pan)
def clatter(t, g=0.4):  # a bowl hits the floor and rattles
    for k, d in enumerate([0, 0.09, 0.16, 0.21, 0.25]): clang(t + d, g * (0.9 ** k) * (1 if k == 0 else 0.5), 0.1)
def thud(t, g=0.6): n = int(0.2 * SR); tt = np.arange(n) / SR; add((lp(rng.standard_normal(n), 300) * 2 + np.sin(2 * np.pi * 90 * tt)) * env(n, 0.001, 0.05), t, g)
def splash(t, g=0.35): n = int(0.45 * SR); add(lp(bp(rng.standard_normal(n), 250, 2500), 1800) * env(n, 0.005, 0.12), t, g)
def lap(t0, dur, g=0.12):
    t = t0
    while t < t0 + dur: n = int(0.08 * SR); add(lp(rng.standard_normal(n), 900) * env(n, 0.004, 0.02), t, g, -0.2); t += 0.22
def door(t, g=0.5): thud(t, g); n = int(0.4 * SR); tt = np.arange(n) / SR; add(np.sin(2 * np.pi * (180 + 60 * tt) * tt) * env(n, 0.05, 0.15) * 0.3, t - 0.2, g)
def chains(t0, dur, g=0.12):
    t = t0
    while t < t0 + dur:
        n = int(0.15 * SR); tt = np.arange(n) / SR; add(sum(np.sin(2 * np.pi * f * tt) * np.exp(-tt / .03) for f in (3100, 4300)) * 0.5, t, g, rng.uniform(-.3, .3)); t += rng.uniform(0.25, 0.45)
def chomp(t, g=0.4): n = int(0.08 * SR); add(lp(rng.standard_normal(n), 1500) * env(n, 0.001, 0.02), t, g)
def heart(t, g=0.6):
    for k in range(2): n = int(0.18 * SR); tt = np.arange(n) / SR; add(np.sin(2 * np.pi * 55 * tt) * env(n, 0.005, 0.06) * 1.4, t + k * 0.28, g)
bell(L['c1'] + 0.2, 0.7); bell(L['toll2'], 0.75, 98.0, 7.0)
for k in range(3): bell(L['rang3'] + 0.2 + k * 0.9, 0.18, 110.0, 2.5)
for t in [L['black1'], L['dawn'] + 0.4, L['black3'], L['black4']]: tarnish(t, 0.35)
clatter(L['bowlDrop'] + 0.45, 0.4); splash(L['bowlDrop'] + 0.5, 0.3); lap(L['dog'] + 0.7, L['dogDown'] - L['dog'] - 0.7)
chomp(L['bite'] + 0.05, 0.5); door(L['handDoor'] + 0.1, 0.45); door(L['behind'], 0.5)
clang(L['hitCup'], 0.5, 0.1); clang(L['marble'], 0.6, 0.3); splash(L['marble'] + 0.02, 0.35); heart(L['see'] + 0.1, 0.5)
chains(L['behind'] + 0.5, 3.0, 0.1); chains(L['gates'], L['backs'] - L['gates'] + 1, 0.12); heart(L['last'], 0.5)
pk = np.abs(out).max() or 1; out = out / pk * 0.6
wav.write(os.path.join(P, 'sfx.wav'), SR, (out * 32767).astype(np.int16)); print('sfx', round(D['duration'], 1), 's')

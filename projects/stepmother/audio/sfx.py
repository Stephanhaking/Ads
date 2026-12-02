"""Original synthesized sound effects + ambience for the Stepmother film -> audio/sfx.wav (48 kHz stereo).
Every sound is generated here (noise, filters, envelopes); no samples are used."""
import json, numpy as np, scipy.io.wavfile as wav, scipy.signal as sg, os
P = os.path.dirname(os.path.abspath(__file__)); D = json.load(open(os.path.join(P, '..', 'story', 'landmarks.json'))); L = D['L']; SR = 48000
N = int((D['duration'] + 1) * SR); out = np.zeros((N, 2)); rng = np.random.default_rng(7)
def add(sig, t, gain=1.0, pan=0.0):
    i = int(t * SR); sig = sig[:max(0, N - i)]
    if i < 0 or len(sig) == 0: return
    l, r = np.sqrt(0.5 * (1 - pan)), np.sqrt(0.5 * (1 + pan)); out[i:i + len(sig), 0] += sig * gain * l; out[i:i + len(sig), 1] += sig * gain * r
def env(n, a=0.002, d=0.1): t = np.arange(n) / SR; return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d)
def bp(x, lo, hi, o=2): b, a = sg.butter(o, [lo / (SR / 2), hi / (SR / 2)], 'band'); return sg.lfilter(b, a, x)
def lp(x, f, o=2): b, a = sg.butter(o, f / (SR / 2)); return sg.lfilter(b, a, x)
def hp(x, f, o=2): b, a = sg.butter(o, f / (SR / 2), 'high'); return sg.lfilter(b, a, x)
def click(t, g=0.9):   # a deadbolt click: a sharp metallic transient + a short resonant ping + a body thump
    n = int(0.12 * SR); tt = np.arange(n) / SR
    s = bp(rng.standard_normal(n), 2500, 7000) * env(n, 0.0005, 0.008) * 1.6 + np.sin(2 * np.pi * 3100 * tt) * env(n, 0.0005, 0.02) * 0.35 + lp(rng.standard_normal(n), 300) * env(n, 0.001, 0.025) * 1.2
    add(s, t, g, 0.1)
def bang(t, g=0.8):    # metal plate hitting a wooden rail
    n = int(0.25 * SR); tt = np.arange(n) / SR
    s = lp(rng.standard_normal(n), 900) * env(n, 0.001, 0.04) * 1.4 + np.sin(2 * np.pi * 180 * tt) * env(n, 0.001, 0.06) + np.sin(2 * np.pi * 1900 * tt) * env(n, 0.0005, 0.03) * 0.3
    add(s, t, g, -0.1)
def rain(t0, t1, g=0.25):
    n = int((t1 - t0) * SR); s = bp(rng.standard_normal(n), 800, 6000, 1) * 0.5 + hp(rng.standard_normal(n), 5000) * 0.15
    drops = np.zeros(n); idx = rng.integers(0, n, int((t1 - t0) * 40)); drops[idx] = rng.uniform(0.3, 1, len(idx)); s += lp(drops, 3000) * 2
    fade = np.minimum(1, np.minimum(np.arange(n) / (0.6 * SR), (n - np.arange(n)) / (0.4 * SR))); add(s * fade, t0, g)
def beep(t, g=0.18): n = int(0.14 * SR); tt = np.arange(n) / SR; add(np.sin(2 * np.pi * 1046 * tt) * np.minimum(1, np.minimum(tt / 0.005, (0.14 - tt) / 0.01)), t, g, 0.4)
def rattle(t, g=0.5):  # a door handle tried: two quick clacks + a creak
    for k in range(3): click(t + k * 0.09, g * 0.6)
    n = int(0.3 * SR); tt = np.arange(n) / SR; add(bp(rng.standard_normal(n), 400, 1200) * env(n, 0.05, 0.12) * 0.5, t + 0.25, g)
def whoosh(t0, t1, g=0.5):  # an approaching car: rising engine + tyre hiss, cut at the impact
    n = int((t1 - t0) * SR); tt = np.arange(n) / SR; k = tt / tt[-1]
    s = bp(rng.standard_normal(n), 200, 1500, 1) * k ** 2 * 0.8 + np.sin(2 * np.pi * (60 + 60 * k) * tt) * k ** 3 * 0.6
    add(s, t0, g)
def clatter(t, g=0.5):
    for k, dt in enumerate([0, 0.12, 0.21, 0.28, 0.33]):
        n = int(0.06 * SR); add(bp(rng.standard_normal(n), 1500, 6000) * env(n, 0.0005, 0.015), t + dt, g * (1 - k * 0.15), 0.3)
def clink(t, g=0.5): n = int(0.4 * SR); tt = np.arange(n) / SR; add((np.sin(2 * np.pi * 2400 * tt) + 0.5 * np.sin(2 * np.pi * 3700 * tt)) * env(n, 0.0005, 0.06), t, g)
def siren(t0, t1, g=0.08):
    n = int((t1 - t0) * SR); tt = np.arange(n) / SR; f = 700 + 250 * np.sin(2 * np.pi * 0.5 * tt); ph = 2 * np.pi * np.cumsum(f) / SR
    fade = np.minimum(1, np.minimum(tt / 1.0, (tt[-1] - tt) / 1.0)); add(lp(np.sin(ph), 2500) * fade, t0, g, 0.5)
def birds(t0, t1, g=0.06):
    t = t0
    while t < t1:
        n = int(0.18 * SR); tt = np.arange(n) / SR; f0 = rng.uniform(2500, 4200); add(np.sin(2 * np.pi * (f0 + 900 * np.sin(2 * np.pi * 18 * tt)) * tt) * env(n, 0.01, 0.05), t, g, rng.uniform(-0.6, 0.6)); t += rng.uniform(0.4, 1.6)
def room(t0, t1, g=0.04):  # quiet room tone
    n = int((t1 - t0) * SR); s = lp(rng.standard_normal(n), 400); fade = np.minimum(1, np.minimum(np.arange(n) / (0.5 * SR), (n - np.arange(n)) / (0.5 * SR))); add(s * fade, t0, g)
# --- the cue sheet ---
room(0, D['duration'], 0.03)
for k in ['click1', 'click2', 'click3', 'nc1', 'nc2', 'nc3']: click(L[k], 0.95)
for dt in (0.6, 1.0, 1.4): click(L['doesnt'] + dt, 0.8)
rain(0, L['window'], 0.12); rain(L['window'], L['light'] - 0.05, 0.3)
whoosh(L['headl'] - 0.6, L['light'] - 0.05, 0.6)
for k in range(int((L['c2'] - L['light'] - 2) / 1.1)): beep(L['light'] + 2 + k * 1.1)
rattle(L['twoAM'] + 0.6, 0.5); rattle(L['twoAM'] + 1.5, 0.5)
clatter(L['knock'] + 0.5, 0.6)
t = L['grab'] + 0.6
while t < L['drops']: bang(t, 0.7); t += np.pi / 9
clink(L['drops'] + 0.55, 0.45)
siren(L['c9'], L['trial'] - 0.3, 0.07)
birds(L['sundays'], D['duration'], 0.05)
pk = np.abs(out).max() or 1; out = out / pk * 0.6
wav.write(os.path.join(P, 'sfx.wav'), SR, (out * 32767).astype(np.int16)); print('sfx', round(D['duration'], 1), 's')

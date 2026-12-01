"""Synthesised (original) sound design + ambience for the 30 s test. Writes takes/amb.wav (48 kHz stereo).
Take 01: fluorescent hum, Leo's breathing, the phone buzzing in Victor's pocket, cloth grab, the push whoosh, three
impacts on the stairs, a heartbeat in the dark, tinnitus, the hum again. Takes 02-04: a quiet music-box pad, a low
tension drone, a cold room tone with soft piano."""
import sys, numpy as np, scipy.io.wavfile as wav
SR = 48000; T = float(sys.argv[1]) if len(sys.argv) > 1 else 34.6; S = [float(x) for x in sys.argv[2].split(',')] if len(sys.argv) > 2 else [0, 10.2, 16.6, 27.2]
N = int(T * SR); out = np.zeros(N); rng = np.random.default_rng(7)
t = np.arange(N) / SR
def add(sig, at, g=1.0):
    i = int(at * SR); j = min(N, i + len(sig)); out[i:j] += sig[:j - i] * g
def env(n, a=0.01, r=0.1):
    e = np.ones(n); ka, kr = int(a * SR), int(r * SR); e[:ka] = np.linspace(0, 1, ka); e[-kr:] *= np.linspace(1, 0, kr); return e
def lp(x, k=0.05):
    y = np.zeros_like(x); acc = 0.0
    for i in range(len(x)): acc += k * (x[i] - acc); y[i] = acc
    return y
def noise(d): return rng.standard_normal(int(d * SR))

# --- garage: hum, breathing, phone buzz, grab, whoosh, impacts, heartbeat, tinnitus ---
hum = lambda d: (0.6 * np.sin(2 * np.pi * 120 * np.arange(int(d * SR)) / SR) + 0.25 * np.sin(2 * np.pi * 240 * np.arange(int(d * SR)) / SR))
add(hum(4.5) * env(int(4.5 * SR), 0.3, 0.05), 0, 0.025); add(hum(7.0) * env(int(7.0 * SR), 1.0, 0.6), 6.6, 0.02)
for k, b in enumerate([0.2, 0.85, 1.5, 2.05, 2.55, 2.95, 3.3, 3.65, 3.95]):
    dur = 0.4; x = lp(noise(dur), 0.08) * np.sin(np.linspace(0, np.pi, int(dur * SR))) ** 2; add(x, b, 0.22)
for b0 in (1.6, 2.15):
    d = 0.4; n = int(d * SR); x = np.sign(np.sin(2 * np.pi * 170 * np.arange(n) / SR)) * (0.5 + 0.5 * np.sin(2 * np.pi * 28 * np.arange(n) / SR)); add(lp(x, 0.2) * env(n, 0.01, 0.05), b0, 0.16)
add(lp(noise(0.25), 0.3) * env(int(0.25 * SR), 0.01, 0.15), 3.4, 0.22)
n = int(0.5 * SR); add(lp(noise(0.5), 0.02) * np.linspace(0, 1, n) ** 2 * env(n, 0.3, 0.05) * 6, 3.95, 0.18)
for h in (4.92, 5.37, 5.76):
    n = int(0.5 * SR); tt = np.arange(n) / SR; add(np.sin(2 * np.pi * (70 - 30 * tt) * tt) * np.exp(-tt * 9) + lp(noise(0.5), 0.15) * np.exp(-tt * 30) * 0.6, h, 0.55)
for hb in list(np.arange(5.95, 6.6, 0.55)) + list(np.arange(13.7, 16.0, 0.75)):
    for o, g in ((0, 1.0), (0.14, 0.6)):
        n = int(0.18 * SR); tt = np.arange(n) / SR; add(np.sin(2 * np.pi * 52 * tt) * np.exp(-tt * 22), hb + o, 0.4 * g)
n = int(3.0 * SR); add(np.sin(2 * np.pi * 3600 * np.arange(n) / SR) * np.linspace(1, 0, n) ** 2, 5.9, 0.012)
for st in (11.9, 12.3, 12.45):  # light flicker ticks
    n = int(0.04 * SR); add(lp(noise(0.04), 0.5) * env(n, 0.002, 0.02), st, 0.15)
# --- the delivery room: a bright swell into a warm pad, a monitor beeping, room tone ---
n = int(1.6 * SR); tt = np.arange(n) / SR; add(lp(noise(1.6), 0.03) * np.linspace(0, 1, n) ** 2 * env(n, 0.8, 0.2) * 5, 14.9, 0.12)
d = T - 16.2; n = int(d * SR); tt = np.arange(n) / SR
pad = sum(np.sin(2 * np.pi * fr * tt) for fr in (130.8, 196.0, 261.6, 329.6)) * env(n, 2.0, 1.5); add(pad, 16.2, 0.03)
for b in np.arange(16.8, T - 0.5, 1.0):
    n = int(0.09 * SR); tt = np.arange(n) / SR; add(np.sin(2 * np.pi * 1320 * tt) * env(n, 0.005, 0.03), b, 0.05)
add(lp(noise(d), 0.01) * env(int(d * SR), 1.0, 1.0), 16.2, 0.12)
out = out / max(1e-6, np.abs(out).max()) * 0.5
wav.write(sys.argv[3], SR, (np.stack([out, out], 1) * 32767).astype(np.int16)); print('amb ok')

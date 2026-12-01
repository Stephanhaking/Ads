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
s0, s1, s2, s3 = S
# --- take 01 ---
hum = lambda d: (0.6 * np.sin(2 * np.pi * 120 * np.arange(int(d * SR)) / SR) + 0.25 * np.sin(2 * np.pi * 240 * np.arange(int(d * SR)) / SR)) * (1 + 0.1 * np.sin(np.arange(int(d * SR)) / SR * 7))
add(hum(4.0) * env(int(4.0 * SR), 0.2, 0.05), s0, 0.025); add(hum(3.8) * env(int(3.8 * SR), 0.8, 0.5), s0 + 6.4, 0.02)
for k, b in enumerate(np.arange(0.1, 3.7, 0.62 - 0.0)):  # breaths, quicker after the buzz
    dur = 0.45; x = lp(noise(dur), 0.08) * np.sin(np.linspace(0, np.pi, int(dur * SR))) ** 2; add(x, s0 + b - (0.15 * k if b > 2 else 0), 0.25)
for b0 in (1.0, 1.65):  # phone buzz
    d = 0.4; n = int(d * SR); x = np.sign(np.sin(2 * np.pi * 170 * np.arange(n) / SR)) * (0.5 + 0.5 * np.sin(2 * np.pi * 28 * np.arange(n) / SR)); add(lp(x, 0.2) * env(n, 0.01, 0.05), s0 + b0, 0.16)
x = lp(noise(0.25), 0.3) * env(int(0.25 * SR), 0.01, 0.15); add(x, s0 + 2.9, 0.22)  # cloth grab
n = int(0.5 * SR); x = lp(noise(0.5), 0.02) * np.linspace(0, 1, n) ** 2 * env(n, 0.3, 0.05); add(x * 6, s0 + 3.5, 0.18)  # whoosh
for h in (4.42, 4.87, 5.26):  # impacts on concrete
    n = int(0.5 * SR); tt = np.arange(n) / SR; x = np.sin(2 * np.pi * (70 - 30 * tt) * tt) * np.exp(-tt * 9) + lp(noise(0.5), 0.15) * np.exp(-tt * 30) * 0.6; add(x, s0 + h, 0.55)
for hb in np.arange(5.5, 6.6, 0.55):  # heartbeat
    for o, g in ((0, 1.0), (0.14, 0.6)):
        n = int(0.18 * SR); tt = np.arange(n) / SR; add(np.sin(2 * np.pi * 52 * tt) * np.exp(-tt * 22), s0 + hb + o, 0.4 * g)
n = int(2.5 * SR); add(np.sin(2 * np.pi * 3600 * np.arange(n) / SR) * np.linspace(1, 0, n) ** 2, s0 + 5.4, 0.012)  # tinnitus
# --- take 02: music box pad (C major, soft) ---
notes = [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880.0, 698.46]
for i, fr in enumerate(notes * 2):
    n = int(1.2 * SR); tt = np.arange(n) / SR; add((np.sin(2 * np.pi * fr * tt) + 0.3 * np.sin(4 * np.pi * fr * tt)) * np.exp(-tt * 4), s1 + 0.2 + i * 0.38, 0.05)
n = int(6.4 * SR); tt = np.arange(n) / SR; add((np.sin(2 * np.pi * 130.8 * tt) + np.sin(2 * np.pi * 196 * tt)) * env(n, 1.0, 1.0), s1, 0.02)
# --- take 03: tension drone ---
n = int(10.6 * SR); tt = np.arange(n) / SR; dr = np.sin(2 * np.pi * 55 * tt) + 0.5 * np.sin(2 * np.pi * 58.3 * tt) + 0.3 * np.sin(2 * np.pi * 110.2 * tt); add(dr * env(n, 1.5, 1.0) * (0.6 + 0.4 * np.clip((tt - 4) / 3, 0, 1)), s2, 0.05)
for b0 in (4.4,):
    n = int(1.2 * SR); tt = np.arange(n) / SR; add(np.sin(2 * np.pi * 41 * tt) * np.exp(-tt * 3), s2 + b0, 0.3)
# --- take 04: cold room tone + soft piano ---
add(lp(noise(7.4), 0.01) * env(int(7.4 * SR), 0.5, 0.8), s3, 0.15)
for i, ch in enumerate([(220, 261.6, 329.6), (196, 246.9, 293.7), (174.6, 220, 261.6), (196, 246.9, 329.6)]):
    for fr in ch:
        n = int(2.2 * SR); tt = np.arange(n) / SR; add((np.sin(2 * np.pi * fr * tt) + 0.2 * np.sin(4 * np.pi * fr * tt)) * np.exp(-tt * 1.6), s3 + 0.3 + i * 1.8, 0.035)
out = out / max(1e-6, np.abs(out).max()) * 0.5
wav.write(sys.argv[3] if len(sys.argv) > 3 else 'amb.wav', SR, (np.stack([out, out], 1) * 32767).astype(np.int16))
print('ambience', T, 's')

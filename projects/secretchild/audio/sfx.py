"""Original synthesized SFX for the Secret Child film -> audio/sfx.wav. The film's signature: Walter's two-note
whistle (low, high) and Nora's third note (high, short). No room tone, no noise beds."""
import json, numpy as np, scipy.io.wavfile as wav, scipy.signal as sg, os
P = os.path.dirname(os.path.abspath(__file__)); D = json.load(open(os.path.join(P, '..', 'story', 'landmarks.json'))); L = D['L']; SR = 48000
N = int((D['duration'] + 1) * SR); out = np.zeros((N, 2)); rng = np.random.default_rng(11)
def add(sig, t, gain=1.0, pan=0.0):
    i = int(t * SR); sig = sig[:max(0, N - i)]
    if i < 0 or len(sig) == 0: return
    l, r = np.sqrt(0.5 * (1 - pan)), np.sqrt(0.5 * (1 + pan)); out[i:i + len(sig), 0] += sig * gain * l; out[i:i + len(sig), 1] += sig * gain * r
def env(n, a=0.002, d=0.1): t = np.arange(n) / SR; return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d)
def bp(x, lo, hi, o=2): b, a = sg.butter(o, [lo / (SR / 2), hi / (SR / 2)], 'band'); return sg.lfilter(b, a, x)
def lp(x, f, o=2): b, a = sg.butter(o, f / (SR / 2)); return sg.lfilter(b, a, x)
def tone(f0, dur, vib=5.0, breath=0.08):  # a human whistle: sine + slight vibrato + breath noise, soft attack/release
    n = int(dur * SR); t = np.arange(n) / SR; fm = f0 * (1 + 0.006 * np.sin(2 * np.pi * vib * t)); ph = 2 * np.pi * np.cumsum(fm) / SR
    e = np.minimum(1, np.minimum(t / 0.04, (dur - t) / 0.06)).clip(0); return (np.sin(ph) + breath * bp(rng.standard_normal(n), f0 * 0.8, f0 * 1.3)) * e
def whistle2(t, g=0.35, pan=0): add(tone(880, 0.42), t, g, pan); add(tone(1320, 0.55), t + 0.5, g, pan)
def whistle3(t, g=0.32): add(tone(1760, 0.22, 7), t, g, 0.1)   # the third note: high, short
def knock(t, g=0.6):
    for k in range(3): n = int(0.08 * SR); add(lp(rng.standard_normal(n), 400) * env(n, 0.001, 0.02) * 2, t + k * 0.22, g)
def shutter(t, g=0.4): n = int(0.06 * SR); s = bp(rng.standard_normal(n), 2000, 8000) * env(n, 0.0005, 0.01); add(s, t, g); add(s, t + 0.05, g * 0.7)
def bell(t, g=0.35): n = int(1.2 * SR); tt = np.arange(n) / SR; add((np.sin(2 * np.pi * 1568 * tt) + 0.6 * np.sin(2 * np.pi * 2093 * tt) + 0.3 * np.sin(2 * np.pi * 3136 * tt)) * env(n, 0.002, 0.35), t, g, 0.5)
def thud(t, g=0.6): n = int(0.2 * SR); tt = np.arange(n) / SR; add((lp(rng.standard_normal(n), 300) * 2 + np.sin(2 * np.pi * 90 * tt)) * env(n, 0.001, 0.05), t, g)
def tick(t, g=0.4): n = int(0.05 * SR); add(bp(rng.standard_normal(n), 2500, 7000) * env(n, 0.0005, 0.008), t, g)
def heart(t, g=0.6):
    for k in range(2): n = int(0.18 * SR); tt = np.arange(n) / SR; add(np.sin(2 * np.pi * 55 * tt) * env(n, 0.005, 0.06) * 1.4, t + k * 0.28, g)
def ring(t0, dur, g=0.18):
    t = t0
    while t < t0 + dur: n = int(0.4 * SR); tt = np.arange(n) / SR; add((np.sin(2 * np.pi * 440 * tt) + np.sin(2 * np.pi * 480 * tt)) * 0.5 * np.minimum(1, tt / 0.01), t, g, -0.4); t += 0.8
def chair(t, g=0.6): thud(t, g); thud(t + 0.12, g * 0.6); n = int(0.25 * SR); add(bp(rng.standard_normal(n), 300, 1500) * env(n, 0.01, 0.08), t - 0.05, g * 0.4)
# --- cue sheet ---
whistle2(L['twoNotes'] - 0.1, 0.3, -0.5); whistle2(L['third'] - 0.6, 0.25); whistle3(L['third'] + 0.9, 0.28)
whistle2(L['whistle1'] + 0.2, 0.22)
knock(L['c3'] + 0.3); [shutter(L['sixPhotos'] + 0.2 + i * 0.28) for i in range(6)]
ring(L['scream'] + 2.4, 1.6)
bell(L['fiveAM'] + 0.6); heart(L['itsJoan'] + 0.2)
thud(L['kick'] + 0.4, 0.55)
p = L['bounces'] - 0.3
for k in range(8): tick(p + k * 0.27, 0.5 - k * 0.03)
ring(L['call'] - 0.9, 0.8, 0.12)
chair(L['stands'] + 0.1)
whistle2(L['whistles7'] - 0.1, 0.32); whistle3(L['answer'] + 0.35, 0.34)
tick(L['dropsPen'] + 0.2, 0.6); tick(L['dropsPen'] + 0.35, 0.4)
whistle2(L['rented'] + 2.6, 0.28, 0.3)
whistle3(L['thirdSoft'] + 0.4, 0.22)
pk = np.abs(out).max() or 1; out = out / pk * 0.6
wav.write(os.path.join(P, 'sfx.wav'), SR, (out * 32767).astype(np.int16)); print('sfx', round(D['duration'], 1), 's')

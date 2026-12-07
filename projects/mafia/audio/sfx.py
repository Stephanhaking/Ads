"""Original synthesized SFX for the Mafia film -> audio/sfx.wav. Signature: the coin (flip whoosh + metallic clink).
No room tone, no noise beds, no hiss."""
import json, numpy as np, scipy.io.wavfile as wav, scipy.signal as sg, os
P = os.path.dirname(os.path.abspath(__file__)); D = json.load(open(os.path.join(P, '..', 'story', 'landmarks.json'))); L = D['L']; SR = 48000
N = int((D['duration'] + 1) * SR); out = np.zeros((N, 2)); rng = np.random.default_rng(13)
def add(sig, t, gain=1.0, pan=0.0):
    i = int(t * SR); sig = sig[:max(0, N - i)]
    if i < 0 or len(sig) == 0: return
    l, r = np.sqrt(0.5 * (1 - pan)), np.sqrt(0.5 * (1 + pan)); out[i:i + len(sig), 0] += sig * gain * l; out[i:i + len(sig), 1] += sig * gain * r
def env(n, a=0.002, d=0.1): t = np.arange(n) / SR; return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d)
def bp(x, lo, hi, o=2): b, a = sg.butter(o, [lo / (SR / 2), hi / (SR / 2)], 'band'); return sg.lfilter(b, a, x)
def lp(x, f, o=2): b, a = sg.butter(o, f / (SR / 2)); return sg.lfilter(b, a, x)
def clink(t, g=0.4, pan=0.0):  # metallic coin ring: inharmonic partials, fast decay
    n = int(0.9 * SR); tt = np.arange(n) / SR
    s = sum(a * np.sin(2 * np.pi * f * tt) * np.exp(-tt / d) for f, a, d in [(3150, 1, .25), (5230, .6, .15), (7410, .35, .09), (9800, .2, .05)])
    add(s * np.minimum(1, tt / 0.0005), t, g, pan)
def flip(t0, dur=0.9, g=0.35, pan=0.0):  # thumb flick + spinning flutter + catch
    clink(t0, g * 0.7, pan); n = int(dur * SR); tt = np.arange(n) / SR
    flut = bp(rng.standard_normal(n), 3000, 9000) * (0.5 + 0.5 * np.sin(2 * np.pi * 22 * tt)) * np.sin(np.pi * tt / dur) * 0.12
    add(flut, t0, g, pan); n2 = int(0.06 * SR); add(lp(rng.standard_normal(n2), 900) * env(n2, 0.001, 0.015) * 1.5, t0 + dur, g, pan)
def thud(t, g=0.6): n = int(0.2 * SR); tt = np.arange(n) / SR; add((lp(rng.standard_normal(n), 300) * 2 + np.sin(2 * np.pi * 90 * tt)) * env(n, 0.001, 0.05), t, g)
def ring(t0, dur, g=0.16, pan=-0.4):  # old wall phone bell
    t = t0
    while t < t0 + dur: n = int(0.9 * SR); tt = np.arange(n) / SR; s = (np.sin(2 * np.pi * 1200 * tt) + 0.6 * np.sin(2 * np.pi * 1640 * tt)) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 20 * tt))) * np.minimum(1, tt / 0.005) * np.minimum(1, (0.9 - tt) / 0.03); add(s, t, g, pan); t += 2.0
def shutter(t, g=0.45): n = int(0.06 * SR); s = bp(rng.standard_normal(n), 2000, 8000) * env(n, 0.0005, 0.01); add(s, t, g); add(s, t + 0.05, g * 0.7)
def buzz(t, g=0.25): n = int(0.5 * SR); tt = np.arange(n) / SR; add(np.sign(np.sin(2 * np.pi * 150 * tt)) * lp(np.ones(n), 50) * (np.sin(2 * np.pi * 8 * tt) > 0) * 0.3, t, g)
def heart(t, g=0.6):
    for k in range(2): n = int(0.18 * SR); tt = np.arange(n) / SR; add(np.sin(2 * np.pi * 55 * tt) * env(n, 0.005, 0.06) * 1.4, t + k * 0.28, g)
def door(t, g=0.5): thud(t, g); n = int(0.3 * SR); add(bp(rng.standard_normal(n), 200, 900) * env(n, 0.02, 0.1), t - 0.1, g * 0.3)
def engine(t0, dur, g=0.12): n = int(dur * SR); tt = np.arange(n) / SR; s = lp(rng.standard_normal(n), 140, 4) * 6 + 0.3 * np.sin(2 * np.pi * 42 * tt); add(s * np.minimum(1, np.minimum(tt / 0.8, (dur - tt) / 0.8)).clip(0), t0, g)
def water(t0, dur, g=0.05):  # gentle slaps on the pilings (no constant bed)
    t = t0
    while t < t0 + dur: n = int(0.25 * SR); add(lp(rng.standard_normal(n), 500) * env(n, 0.03, 0.08), t, g, rng.uniform(-.6, .6)); t += rng.uniform(1.2, 2.4)
def pot(t0, dur, g=0.3):
    t = t0
    while t < t0 + dur: n = int(0.3 * SR); tt = np.arange(n) / SR; add((np.sin(2 * np.pi * 620 * tt) + .5 * np.sin(2 * np.pi * 1480 * tt)) * np.exp(-tt / .08), t, g, 0.2); t += 0.52
FL = 0.0  # coin tosses as drawn in film.mjs (coinToss starts at the landmark)
flip(L['clink1'], L['catch1'] - L['clink1'] + 0.2, 0.4)
flip(L['clink2'], L['catch2'] - L['clink2'] + 0.2, 0.4)
flip(L['clink3'], 0.45, 0.4); flip(L['clink4'], L['catch4'] - L['clink4'] + 0.2, 0.4)
for t in [L['eleven'] + 0.2, L['eleven'] + 1.3]: flip(t, 0.9, 0.25)
flip(L['nobodySpeaks'] + 0.6, 0.9, 0.3); flip(L['garden'] + 1.2, 0.9, 0.2)
clink(L['kick6'] + 1.0, 0.5, 0.4); clink(L['kick6'] + 1.15, 0.3, 0.45); clink(L['kick6'] + 1.25, 0.18, 0.45)  # bounces at Orr's feet
ring(L['ring'] + 0.1, 1.5)
buzz(L['secretPhone'] + 0.1); thud(L['falls'] + 0.5, 0.4)
shutter(L['camera'] + 0.2, 0.6); heart(L['understand'] + 0.3); heart(L['twoHeads'] + 0.1)
thud(L['kickBag'] + 0.15, 0.5); thud(L['kickBag'] + 0.7, 0.3); thud(L['kneels'] + 0.4, 0.45)
door(L['blocks'] + 0.1, 0.4); door(L['c5'] + 1.2, 0.35); engine(L['drives'] - 0.5, L['warehouse'] - L['drives'] + 1.5)
water(L['c6'], L['c7'] + 12 - L['c6']); pot(L['yearLater'], L['drawer'] - L['yearLater'])
pk = np.abs(out).max() or 1; out = out / pk * 0.6
wav.write(os.path.join(P, 'sfx.wav'), SR, (out * 32767).astype(np.int16)); print('sfx', round(D['duration'], 1), 's')

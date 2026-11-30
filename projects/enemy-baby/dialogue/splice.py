"""Replace each quoted line in the narration with that character's own voice.
Keeps the originals (audio/voiceover_narrator.wav, timeline/words_narrator.json, story/plan_narrator.json), then writes:
audio/voiceover.wav, timeline/words.json, timeline/captions.srt, story/plan.json (all re-timed), story/speak.json
(who speaks when + a 30 fps loudness envelope for lip-sync)."""
import json, os, re, shutil, numpy as np, scipy.io.wavfile as wav, subprocess
P = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); J = lambda *a: os.path.join(P, *a)
for src, dst in [('audio/voiceover.wav', 'audio/voiceover_narrator.wav'), ('timeline/words.json', 'timeline/words_narrator.json'), ('story/plan.json', 'story/plan_narrator.json'), ('timeline/captions.srt', 'timeline/captions_narrator.srt')]:
    if not os.path.exists(J(dst)): shutil.copy(J(src), J(dst))
SR = 48000
def load(p):
    tmp = '/tmp/claude-0/-home-user-Ads/39da0d2d-0a28-5f4d-8f2b-387f68a03331/scratchpad/_spl.wav'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', p, '-ac', '1', '-ar', str(SR), tmp], check=True)
    r, a = wav.read(tmp); return a.astype(np.float32) / 32768
NARR = load(J('audio/voiceover_narrator.wav'))
WD = json.load(open(J('timeline/words_narrator.json'))); W = WD['words']
norm = lambda s: re.sub(r'[^a-z0-9 ]', '', s.lower().replace('-', ' ').replace("'", ''))
toks, idx = [], []
for i, w in enumerate(W):
    for p in norm(w['word']).split(): toks.append(p); idx.append(i)
LINES = json.load(open(J('dialogue/lines.json')))
SEARCH = {'d15': 'Pry', 'd26': 'Hi, Pry'}
cur = 0; spans = []
for lid, who, voice, txt in LINES:
    p = norm(SEARCH.get(lid, txt)).split()
    for j in range(cur, len(toks)):
        if toks[j:j + len(p)] == p: break
    else: raise SystemExit('not found ' + lid)
    i0, i1 = idx[j], idx[j + len(p) - 1]; cur = j + len(p)
    spans.append((lid, who, i0, i1, W[i0]['start'] - 0.04, W[i1]['end'] + 0.06))
# build the new track + a piecewise-linear time map
out, segs, pos, t_new = [], [], 0.0, 0.0
gap = np.zeros(int(0.12 * SR), np.float32); speak = []
for lid, who, i0, i1, a, b in spans:
    out.append(NARR[int(pos * SR):int(a * SR)]); segs.append((pos, a, t_new, t_new + (a - pos))); t_new += a - pos
    c = load(J(f'dialogue/{lid}.wav')); c = c / (np.abs(c).max() + 1e-6) * max(0.05, np.abs(NARR[int(a * SR):int(b * SR)]).max())
    s0 = t_new + 0.12; out += [gap, c, gap]; segs.append((a, b, t_new, t_new + 0.24 + len(c) / SR))
    hop = SR // 30; env = [float(np.sqrt(np.mean(c[k:k + hop] ** 2))) for k in range(0, len(c), hop)]; mx = max(env) or 1
    speak.append({'id': lid, 'who': who, 'start': round(s0, 3), 'end': round(s0 + len(c) / SR, 3), 'env': [round(e / mx, 3) for e in env]})
    t_new += 0.24 + len(c) / SR; pos = b
out.append(NARR[int(pos * SR):]); segs.append((pos, len(NARR) / SR, t_new, t_new + len(NARR) / SR - pos))
def tmap(t):
    for a, b, na, nb in segs:
        if t <= b: return na + (min(max(t, a), b) - a) * ((nb - na) / max(1e-6, b - a))
    return segs[-1][3]
def ramp(x, n=int(0.01 * SR)):
    x = x.copy(); n = min(n, len(x) // 2)
    if n > 0: x[:n] *= np.linspace(0, 1, n); x[-n:] *= np.linspace(1, 0, n)
    return x
out = [ramp(x) for x in out]
audio = np.concatenate(out); wav.write(J('audio/voiceover.wav'), SR, (np.clip(audio, -1, 1) * 32767).astype(np.int16))
for w in W: w['start'] = round(tmap(w['start']), 3); w['end'] = round(tmap(w['end']), 3)
json.dump(WD, open(J('timeline/words.json'), 'w'))
PL = json.load(open(J('story/plan_narrator.json')))
for s in PL['shots']: s['start'] = round(tmap(s['start']), 3); s['end'] = round(tmap(s['end']), 3)
PL['secs'] = [[n, round(tmap(t), 2)] for n, t in PL['secs']]; PL['duration'] = len(audio) / SR
json.dump(PL, open(J('story/plan.json'), 'w'), indent=0)
json.dump(speak, open(J('story/speak.json'), 'w'))
def srt_t(s): s = max(0, s); return '%02d:%02d:%02d,%03d' % (s // 3600, s % 3600 // 60, s % 60, round((s % 1) * 1000) % 1000)
def parse(x): h, m, r = x.split(':'); s, ms = r.split(','); return int(h) * 3600 + int(m) * 60 + int(s) + int(ms) / 1000
txt = open(J('timeline/captions_narrator.srt')).read()
txt = re.sub(r'(\d\d:\d\d:\d\d,\d\d\d) --> (\d\d:\d\d:\d\d,\d\d\d)', lambda m: srt_t(tmap(parse(m.group(1)))) + ' --> ' + srt_t(tmap(parse(m.group(2)))), txt)
open(J('timeline/captions.srt'), 'w').write(txt)
print('new duration %.2f s (was %.2f); %d lines voiced' % (len(audio) / SR, len(NARR) / SR, len(speak)))
print([(n, '%d:%02d' % (t // 60, t % 60)) for n, t in PL['secs']])

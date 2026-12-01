"""timeline/words.json + script/script_final.txt + story/chapters.json -> story/plan.json (one beat per sentence or
clause, <= ~3.6 s, contiguous), with the chapter, the on-screen card and the chapter chip for every beat."""
import json, os, re
P = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); J = lambda *a: os.path.join(P, *a)
W = json.load(open(J('timeline/words.json')))['words']
paras = open(J('script/script_final.txt')).read().strip().split('\n\n'); CH = json.load(open(J('story/chapters.json')))
pidx = []
for i, p in enumerate(paras): pidx += [i] * len(p.split())
assert len(pidx) == len(W), (len(pidx), len(W))
SEC = {2: 'rebirth', 3: 'key', 4: 'study', 5: 'man', 6: 'friday', 7: 'rabbit', 8: 'leo', 9: 'second'}
ROM = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX']
def chap_of(pi):
    sec, card, chip, title, first = 'garage', '11:47 P.M.', 'I · The Garage', None, None
    for c in CH:
        if c['para'] <= pi:
            card = c['card']
            if c['n']: sec, chip, title, first = SEC[c['n']], f"{ROM[c['n']]} · {c['title']}", c['title'], c['para']
    return sec, card, chip, title, first
# sentences -> beats
beats, cur = [], []
for i, w in enumerate(W):
    cur.append(i); end_s = re.search(r'[.!?]["”]?$', w['word']); last = i + 1 == len(W) or pidx[i + 1] != pidx[i]
    if end_s or last: beats.append(cur); cur = []
def dur(b): return W[b[-1]]['end'] - W[b[0]]['start']
out = []
for b in beats:
    parts = [b]
    while any(dur(p) > 3.6 for p in parts):
        q = max(parts, key=dur); k = parts.index(q); best = None
        for j in range(1, len(q)):
            if re.search(r'[,;:]["”]?$', W[q[j - 1]]['word']) and dur(q[:j]) >= 1.0 and dur(q[j:]) >= 1.0:
                sc = abs(dur(q[:j]) - dur(q[j:]))
                if best is None or sc < best[0]: best = (sc, j)
        if best is None:
            if len(q) < 4: break
            j = len(q) // 2; best = (0, j)
        parts[k:k + 1] = [q[:best[1]], q[best[1]:]]
    out += parts
# merge very short beats into the previous one of the same paragraph
m = []
for b in out:
    if m and dur(b) < 0.9 and pidx[m[-1][0]] == pidx[b[0]] and dur(m[-1]) + dur(b) < 4.5: m[-1] = m[-1] + b
    else: m.append(b)
shots, ks, seen = [], {}, set()
for n, b in enumerate(m):
    sec, card, chip, title, first = chap_of(pidx[b[0]])
    st = 0.0 if n == 0 else round(W[b[0]]['start'] - 0.08, 3)
    if shots: shots[-1]['end'] = st
    k = ks.get(sec, 0); ks[sec] = k + 1
    isfirst = first is not None and first not in seen and pidx[b[0]] == first
    if isfirst: seen.add(first)
    shots.append({'id': f's{n + 1:03d}', 'start': st, 'end': None, 'line': ' '.join(W[i]['word'] for i in b), 'sec': sec, 'k': k, 'card': card, 'chap': chip, 'title': title if isfirst else None, 'first': isfirst})
shots[-1]['end'] = round(W[-1]['end'] + 2.5, 3)
json.dump({'duration': shots[-1]['end'], 'shots': shots}, open(J('story/plan.json'), 'w'), indent=0)
print(len(shots), 'beats; longest %.2f s' % max(s['end'] - s['start'] for s in shots), '; chapters:', [(s['sec'], round(s['start'])) for s in shots if s['first']])

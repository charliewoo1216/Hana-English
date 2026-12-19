"""Show the auto-caption words around each middle clip that still lacks dialogue lines.

Usage: python tools/dump-middle-clip-captions.py --cache DIR [--from N] [--to N] [--only 2,7]
Prints, per clip, the caption sentences around the card's word so the dialogue lines can be written.
"""
import argparse, json, re, importlib.util
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
spec = importlib.util.spec_from_file_location('wt', ROOT / 'tools' / 'build-middle-word-times.py')
wt = importlib.util.module_from_spec(spec); spec.loader.exec_module(wt)
SONGS = {'zi5Z6rNU9Hw', 'sLkDCF_EbqI'}

def sentences(words):
    """Split [(t, word)] into sentences on end punctuation, speaker marks or long pauses."""
    out, cur = [], []
    for i, (t, w) in enumerate(words):
        if w.startswith('>>') and cur:
            out.append(cur); cur = []
        w = w.replace('>>', '').strip()
        if not w or re.fullmatch(r'\[.*\]', w):
            continue
        if cur and t - cur[-1][0] > 1.6:
            out.append(cur); cur = []
        cur.append((t, w))
        if re.search(r'[.!?]["’\']?$', w):
            out.append(cur); cur = []
    if cur: out.append(cur)
    return out

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--cache', required=True); ap.add_argument('--from', dest='lo', type=int, default=1)
    ap.add_argument('--to', dest='hi', type=int, default=1200); ap.add_argument('--only')
    a = ap.parse_args()
    cache = Path(a.cache); cache.mkdir(parents=True, exist_ok=True)
    only = set(a.only.split(',')) if a.only else None
    clips = json.loads(wt.CLIPS_RE.search(wt.PAGE.read_text(encoding='utf-8', newline='')).group(1))
    for n, c in clips.items():
        if c.get('line') or c.get('provider') or not c.get('id') or c['id'] in SONGS: continue
        if not (a.lo <= int(n) <= a.hi) or (only and n not in only): continue
        caps = wt.caption_words(c['id'], cache)
        lo = min(c['start'], (c.get('contextRange') or [c['start']])[0]) - 8
        hi = max(c['end'], (c.get('contextRange') or [0, c['end']])[1]) + 8
        sents = sentences([(t, w) for t, w in caps if lo <= t <= hi])
        key = wt.norm(c['term'].split()[0])[:4]
        ex = ' '.join(wt.norm(w) for w in ''.join(c.get('expression', {}).get('en', ['', c['term'], ''])).split())
        cue = c.get('scriptCue', c['start'] + 3)
        def score(s):
            text = ' '.join(wt.norm(w) for _, w in s)
            return (ex in text) * 100 + (key in text) * 10 - abs(s[0][0] - cue) / 10
        best = max(range(len(sents)), key=lambda i: score(sents[i])) if sents else -1
        print(f'#{n} {c["term"]} | {c.get("meaning", "")} | ex: {"".join(c.get("expression", {}).get("en", []))} | {c["start"]}-{c["end"]} cue {cue}')
        for i in range(max(0, best - 2), min(len(sents), best + 3)):
            s = sents[i]
            print(f'  {"*" if i == best else " "} {s[0][0]:9.2f}-{s[-1][0]:.2f}  ' + ' '.join(w for _, w in s))

if __name__ == '__main__':
    main()

"""List candidate scenes for target words from the caption warehouse (source-data/caps).

Usage: python tools/list-warehouse-candidates.py QUERIES.json [--max 3] [--only 280,281] [--days 1-10]
  QUERIES.json is the file given to grow-caption-warehouse.py ({"n", "word", "rx"} per word).
  Ranking: manual captions first, then videos that also have auto captions (needed for word timings),
  then shorter caption lines. Prints the hit line with two lines either side.
  --american leaves out British and Australian sources; --skip-videos leaves out given ids.
"""
import argparse, json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CAPS = ROOT / 'source-data' / 'caps'
NON_US = ['peppa', 'bluey', '블루이', '페파', 'bbc', 'twinkl', 'cbeebies', 'hey duggee', 'ben and holly', 'fireman sam', 'octonauts',
          'numberblocks', 'alphablocks', 'british council', 'cambridge', '?']   # '?': unknown channel

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('queries'); ap.add_argument('--max', type=int, default=3)
    ap.add_argument('--only'); ap.add_argument('--days')
    ap.add_argument('--american', action='store_true', help='skip British and Australian sources (Peppa Pig, Bluey, BBC, ...)')
    ap.add_argument('--skip-videos', default='', help='comma-separated video ids to leave out (e.g. embed-blocked)')
    ap.add_argument('--meta', help='extra @videos.json-style file to merge (channel labels)')
    a = ap.parse_args()
    items = json.loads(Path(a.queries).read_text(encoding='utf-8'))
    if a.only: items = [i for i in items if str(i['n']) in a.only.split(',')]
    if a.days:
        lo, hi = map(int, a.days.split('-')); items = [i for i in items if lo <= (i['n'] - 1) // 30 + 1 <= hi]
    meta = json.loads((CAPS / '@videos.json').read_text(encoding='utf-8')) if (CAPS / '@videos.json').exists() else {}
    if a.meta: meta = {**json.loads(Path(a.meta).read_text(encoding='utf-8')), **meta}
    srcs = json.loads((ROOT / 'tools' / 'middle-video-sources.json').read_text(encoding='utf-8'))
    caps = {p.stem: json.loads(p.read_text(encoding='utf-8')) for p in CAPS.glob('*.json') if not p.stem.startswith('@')}
    label = lambda v: (meta.get(v, {}).get('channel') or (srcs.get(v) or ['?'])[0])
    if a.american:
        caps = {v: c for v, c in caps.items() if not any(b in label(v).lower() for b in NON_US)}
    skip = set(filter(None, a.skip_videos.split(',')))
    caps = {v: c for v, c in caps.items() if v not in skip}
    for it in items:
        rx = re.compile(r'(?<![a-z])(' + it['rx'] + r')(?:s|es)?(?![a-z])', re.I); hits = []
        for vid, c in caps.items():
            cues = c['cues']
            for i, cue in enumerate(cues):
                if rx.search(cue[2]) and not re.fullmatch(r'[\[\(].*[\]\)]', cue[2].strip()):
                    asr_ok = c.get('asr', c.get('kind') == 'asr')
                    hits.append(((c.get('kind') != 'manual'), (not asr_ok), abs(len(cue[2]) - 45), vid, i))
        hits.sort()
        seen, picked = set(), []
        for h in hits:                       # at most two scenes per video
            if sum(1 for p in picked if p[3] == h[3]) >= 2: continue
            picked.append(h)
            if len(picked) >= a.max: break
        print(f"##### {it['n']} {it['word']} | {len(hits)} hits in {len({h[3] for h in hits})} videos")
        for _, _, _, vid, i in picked:
            c = caps[vid]; cues = c['cues']
            label = meta.get(vid, {}).get('channel') or (srcs.get(vid) or ['?'])[0]
            print(f"--- {vid} ({c.get('kind')}{'' if c.get('asr', c.get('kind') == 'asr') else ', NO-ASR'}) {label[:30]}")
            for j in range(max(0, i - 2), min(len(cues), i + 3)):
                print(('  >> ' if j == i else '     ') + f'{cues[j][0]:8.1f} {cues[j][2][:150]}')

if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    main()

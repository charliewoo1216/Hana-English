"""Search stored caption files for middle words that have no video clip yet.

Usage: python tools/find-middle-word-scenes.py --caps DIR            (coverage per lesson)
       python tools/find-middle-word-scenes.py --caps DIR --day 6    (candidate scenes for one lesson)
       python tools/find-middle-word-scenes.py --caps DIR --word 151 --max 8
DIR holds caption files {video, kind, cues:[[start, dur, text], ...]} named VIDEOID.json.
"""
import argparse, glob, json, os, re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
HTML = (ROOT / 'web' / 'index.html').read_text(encoding='utf-8', newline='')

def js(name, end):
    a = HTML.index('const ' + name + '=') + len(name) + 7
    return json.loads(HTML[a:HTML.index(end, a)].rstrip().rstrip(';'))

def pattern(word):
    """Regex for a headword: 'be[become] interested in' -> interested in, plus simple inflections."""
    w = re.sub(r'\[[^\]]*\]', '', word).lower()
    w = re.sub(r"^(be|a|an|the) ", '', w).replace("one's ", r"(?:my|your|his|her|our|their|its) ").replace(' a and b', '').strip()
    parts = w.split(' ')
    head = re.escape(parts[0]) if '(?:' not in parts[0] else parts[0]
    stem = head[:-1] if head.endswith('e') else head
    forms = f'(?:{head}(?:s|es|d|ed|ing|er|est|ly)?|{stem}(?:ed|ing|ier|ies|ied|iest))'
    rest = ''.join(r'\s+(?:\w+\s+)?' + (re.escape(p) if '(?:' not in p else p) for p in parts[1:]) if len(parts) > 1 else ''
    return re.compile(r'(?<![a-z])' + forms + rest + r'(?![a-z])', re.I)

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--caps', required=True); ap.add_argument('--day', type=int); ap.add_argument('--word', type=int)
    ap.add_argument('--max', type=int, default=4)
    a = ap.parse_args()
    rows = js('middleRows', '\nconst middleTitles'); titles = js('middleTitles', '\nconst middleStories')
    clips = json.loads(re.search(r'const middleYoutubeClips=(\{.*?\});\nconst middleRows=', HTML, re.S).group(1))
    caps = {os.path.basename(f)[:-5]: json.load(open(f, encoding='utf-8')) for f in glob.glob(os.path.join(a.caps, '*.json')) if not f.endswith('.words.json') and not os.path.basename(f).startswith('@')}
    todo = [r for r in rows if str(r[0]) not in clips and (not a.day or (r[0] - 1) // 30 + 1 == a.day) and (not a.word or r[0] == a.word)]
    per_day = {}
    for n, word, meaning, *_ in todo:
        rx = pattern(word); hits = []
        for vid, c in caps.items():
            cues = c['cues']
            for i, cue in enumerate(cues):
                joined = cue[2] + ' ' + (cues[i + 1][2] if i + 1 < len(cues) else '')
                m = rx.search(joined)
                if m and m.start() < len(cue[2]): hits.append((vid, i))
        day = (n - 1) // 30 + 1
        d = per_day.setdefault(day, [0, 0, []]); d[0] += 1; d[1] += bool(hits)
        if not hits: d[2].append(word)
        if a.day or a.word:
            print(f'##### {n} {word} | {meaning} | {len(hits)} hits in {len({v for v, _ in hits})} videos')
            step = max(1, len(hits) // a.max)
            for vid, i in hits[::step][:a.max]:
                cues = caps[vid]['cues']
                print(f'--- {vid} ({caps[vid].get("kind", "?")})')
                for j in range(max(0, i - 2), min(len(cues), i + 3)):
                    print(('  >> ' if j == i else '     ') + f'{cues[j][0]:9.2f} {cues[j][2]}')
    if not (a.day or a.word):
        print('day | title | no video | found in captions | not found')
        tot = [0, 0]
        for day in sorted(per_day):
            n, f, miss = per_day[day]; tot[0] += n; tot[1] += f
            print(f'{day:>3} | {titles[day - 1]:22} | {n:>3} | {f:>3} | {n - f:>3}')
        print(f'TOTAL no video {tot[0]}, found {tot[1]} ({100 * tot[1] / tot[0]:.0f}%), not found {tot[0] - tot[1]}')

if __name__ == '__main__':
    main()

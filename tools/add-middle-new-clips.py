"""Add clips for middle words that had no video, from tools/middle-new-clips/day*.json.

Usage: python tools/add-middle-new-clips.py     (safe to re-run; then run tools/build-middle-word-times.py)
Each day file is {"clips": [ {...}, ... ], "skipped": [ {"n":.., "word":.., "reason":..}, ... ]}; a clip is
  {"n": 181, "video": "VIDEOID", "start": 100, "end": 112, "cue": 104,
   "line": "Mix the |flour| first.", "ko": "먼저 |밀가루|를 섞어.",
   "before": ["English.", "한글."], "after": ["English.", "한글."],        (either may be ["", ""])
   "exEn": "the |flour|", "exKo": "|밀가루|", "context": "장면 설명 한 줄이에요."}
  Add "replace": true to swap out an existing clip that has no dialogue (a song or PBS clip); without it such
  a clip is left alone.
Source labels come from tools/middle-video-sources.json; term and meaning from the word list in web/index.html.
"""
import json, re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PAGE = ROOT / 'web' / 'index.html'

def parts(s):
    seg = s.split('|')
    if len(seg) == 3: return seg
    if len(seg) == 5: return [seg[0], seg[1] + seg[2] + seg[3], seg[4]]
    raise ValueError('need exactly one |marked| span: ' + s)

def main():
    html = PAGE.read_text(encoding='utf-8', newline='')
    m = re.search(r'const middleYoutubeClips=(\{.*?\});\nconst middleRows=', html, re.S)
    clips = json.loads(m.group(1))
    a = html.index('const middleRows=') + 17
    rows = {r[0]: r for r in json.loads(html[a:html.index('\nconst middleTitles', a)].rstrip().rstrip(';'))}
    sources = json.loads((ROOT / 'tools' / 'middle-video-sources.json').read_text(encoding='utf-8'))
    ex = ROOT / 'tools' / 'middle-new-clips' / 'exclude.json'   # {"293": "reason", ...}: clips left out on review
    exclude = json.loads(ex.read_text(encoding='utf-8')) if ex.exists() else {}
    for n in exclude:
        if n in clips and clips[n].get('line') and str(n) not in ('1',): clips.pop(n)
    added = fresh = 0; problems = []
    for f in sorted((ROOT / 'tools' / 'middle-new-clips').glob('day*.json')):
        try: data = json.loads(f.read_text(encoding='utf-8-sig'))
        except Exception as e: problems.append(f'{f.name}: not valid JSON ({e})'); continue
        for c in data.get('clips', []):
            n = c.get('n')
            if str(n) in exclude: continue
            try:
                row = rows[n]; source, title = sources[c['video']]
                term = re.sub(r'\[[^\]]*\]', '', row[1]).strip()
                line, ko = parts(c['line']), parts(c['ko'])
                both = lambda p: [{'en': p[0].strip(), 'ko': p[1].strip()}] if p and p[0].strip() and p[1].strip() else []
                if not (0 <= c['start'] <= c['cue'] < c['end']) or c['end'] - c['start'] > 24: raise ValueError('bad times')
                new = {'id': c['video'], 'start': int(c['start']), 'end': int(c['end']), 'scriptCue': int(c['cue']),
                       'contextRange': [int(c['start']), int(c['end']) + 1], 'source': source, 'title': title,
                       'term': term, 'meaning': c.get('meaning') or row[2].split(',')[0].strip(),
                       'expression': {'en': parts(c['exEn']), 'ko': parts(c['exKo'])},
                       'line': line, 'koLine': ko, 'before': both(c.get('before')), 'following': both(c.get('after')),
                       'context': c['context']}
            except Exception as e:
                problems.append(f'{f.name} #{n}: {type(e).__name__} {e}'); continue
            old = clips.get(str(n))
            if old and old.get('id') != new['id'] and not old.get('line') and not c.get('replace'):
                problems.append(f'{f.name} #{n}: word already has a different clip, left alone'); continue
            if old and old.get('wordTimes') and all(old.get(k) == new[k] for k in ('id', 'line', 'before', 'following')):
                for k in ('wordTimes', 'start', 'end', 'contextRange'): new[k] = old[k]
            fresh += str(n) not in clips
            clips[str(n)] = new; added += 1
    clips = dict(sorted(clips.items(), key=lambda kv: int(kv[0])))
    html = html[:m.start(1)] + json.dumps(clips, ensure_ascii=False, separators=(',', ':')) + html[m.end(1):]
    PAGE.write_text(html, encoding='utf-8', newline='')
    print(added, 'clips from day files,', fresh, 'new; total', len(clips))
    for p in problems: print('PROBLEM', p)

if __name__ == '__main__':
    main()

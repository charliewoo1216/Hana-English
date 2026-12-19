"""Put real dialogue lines (tools/middle-dialogue-lines*.txt) into web/index.html's middleYoutubeClips.

Usage: python tools/add-middle-dialogue-lines.py     (safe to re-run)
Each data row:  n @@ line @@ koLine @@ beforeEn @@ beforeKo @@ afterEn @@ afterKo
  `|...|` marks the card's word in line and koLine. before/after may be empty.
Run tools/build-middle-word-times.py afterwards to add the per-word times.
"""
import json, re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PAGE = ROOT / 'web' / 'index.html'
CLIPS_RE = re.compile(r'const middleYoutubeClips=(\{.*?\});\nconst middleRows=', re.S)

def parts(s):
    seg = s.split('|')
    if len(seg) == 3: return seg
    if len(seg) == 5: return [seg[0], seg[1] + seg[2] + seg[3], seg[4]]
    raise ValueError('need exactly one |marked| span: ' + s)

def main():
    html = PAGE.read_text(encoding='utf-8', newline='')
    m = CLIPS_RE.search(html)
    clips = json.loads(m.group(1))
    done, problems = 0, []
    for f in sorted((ROOT / 'tools').glob('middle-dialogue-lines*.txt')):
        for raw in f.read_text(encoding='utf-8').splitlines():
            if not raw.strip() or raw.startswith('#'): continue
            cols = [c.strip() for c in raw.split('@@')]
            if len(cols) != 7: problems.append(f'{f.name}: bad column count: {raw[:50]}'); continue
            n, line, ko, ben, bko, aen, ako = cols
            clip = clips.get(n)
            if not clip: problems.append(f'{n}: no such clip'); continue
            try: en3, ko3 = parts(line), parts(ko)
            except ValueError as e: problems.append(f'{n}: {e}'); continue
            if bool(ben) != bool(bko) or bool(aen) != bool(ako): problems.append(f'{n}: before/after needs both en and ko'); continue
            changed = clip.get('line') != en3 or [x.get('en') for x in clip.get('before', [])] != ([ben] if ben else []) or [x.get('en') for x in clip.get('following', [])] != ([aen] if aen else [])
            clip['line'], clip['koLine'] = en3, ko3
            clip['before'] = [{'en': ben, 'ko': bko}] if ben else []
            clip['following'] = [{'en': aen, 'ko': ako}] if aen else []
            if changed: clip.pop('wordTimes', None)   # English text changed, old times no longer fit
            done += 1
    html = html[:m.start(1)] + json.dumps(clips, ensure_ascii=False, separators=(',', ':')) + html[m.end(1):]
    PAGE.write_text(html, encoding='utf-8', newline='')
    print(done, 'clips given dialogue lines; with line now:', sum(1 for c in clips.values() if c.get('line')))
    for p in problems: print('PROBLEM', p)

if __name__ == '__main__':
    main()

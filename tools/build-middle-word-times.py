"""Build per-word start times (wordTimes) for middle clips that already carry dialogue lines.

Usage: python tools/build-middle-word-times.py [--cache DIR] [--only 52,91] [--force]
  Reads web/index.html, and for every middleYoutubeClips entry with `line` (and no wordTimes unless --force)
  fetches the video's auto-generated English captions (they carry word-level timing), aligns the card's
  English words to them, writes tools/middle-word-times.json and puts wordTimes into web/index.html.
  Words the captions do not contain are spaced evenly between their matched neighbours.
  Videos with no auto captions fall back to the manual caption lines in source-data/caps, each line's
  words spread over its time by length (marked "estimated" in tools/middle-word-times.json).
"""
import argparse, difflib, json, math, re, time, urllib.error, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PAGE = ROOT / 'web' / 'index.html'
OUT = ROOT / 'tools' / 'middle-word-times.json'
UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36'
CLIPS_RE = re.compile(r'const middleYoutubeClips=(\{.*?\});\nconst middleRows=', re.S)

def get(url, data=None, headers=None):
    req = urllib.request.Request(url, data=data, headers={'User-Agent': UA, 'Accept-Language': 'en-US,en;q=0.9', **(headers or {})})
    with urllib.request.urlopen(req, timeout=90) as r:
        return r.read().decode('utf-8', 'replace')

ESTIMATED = set()   # videos whose word times were estimated from manual caption lines
ESTIMATE_ON_BLOCK = False   # --estimate-on-block: when YouTube answers 429, estimate from the stored caption file

def manual_words(vid):
    """No auto captions: spread each manual caption line's words over the line's time, by word length.
    Uses the stored caption file source-data/caps/<vid>.json. Speaker labels like 'Neil:' are dropped."""
    f = ROOT / 'source-data' / 'caps' / (vid + '.json')
    if not f.exists():
        return []
    cues = json.loads(f.read_text(encoding='utf-8')).get('cues', [])
    out = []
    for i, (st, du, text) in enumerate(cues):
        text = re.sub(r'\[[^\]]*\]|\([^)]*\)|♪', ' ', text)
        text = re.sub(r"^\s*(?:-\s*)?(?:[A-Z][\w ]{0,20}:)\s*", '', text)
        words = [w for w in text.replace('—', ' — ').split() if norm(w)]
        if not words:
            continue
        end = cues[i + 1][0] if i + 1 < len(cues) else st + (du or 2)
        end = min(end, st + (du or end - st)) if du else end
        span = max(end - st, 0.3 * len(words)) * 0.92
        weights = [len(norm(w)) + 2 for w in words]; total = sum(weights); acc = 0
        for w, k in zip(words, weights):
            out.append([round(st + span * acc / total, 2), w]); acc += k
    ESTIMATED.add(vid)
    return out

def caption_words(vid, cache):
    """[[seconds, word], ...] from the auto-generated English track."""
    try:
        return asr_words(vid, cache)
    except urllib.error.HTTPError as e:
        stored = ROOT / 'source-data' / 'caps' / (vid + '.json')
        if e.code == 429 and ESTIMATE_ON_BLOCK and stored.exists() and manual_words(vid):
            return manual_words(vid)
        raise

def asr_words(vid, cache):
    stored = ROOT / 'source-data' / 'caps' / (vid + '.json')
    if stored.exists() and json.loads(stored.read_text(encoding='utf-8')).get('asr') is False:
        return manual_words(vid)          # known to have no auto captions: no need to ask YouTube
    f = cache / (vid + '.words.json') if cache else None
    if f and f.exists():
        words = json.loads(f.read_text(encoding='utf-8'))
        return words or manual_words(vid)
    page = get('https://www.youtube.com/watch?v=' + vid + '&hl=en')
    key = re.search(r'"INNERTUBE_API_KEY":"([^"]+)"', page).group(1)
    body = json.dumps({'context': {'client': {'clientName': 'ANDROID', 'clientVersion': '20.10.38', 'androidSdkVersion': 30, 'hl': 'en'}}, 'videoId': vid}).encode()
    out = json.loads(get('https://www.youtube.com/youtubei/v1/player?key=' + key + '&prettyPrint=false', body, {'Content-Type': 'application/json'}))
    tracks = out.get('captions', {}).get('playerCaptionsTracklistRenderer', {}).get('captionTracks', [])
    asr = [t for t in tracks if t.get('languageCode', '').startswith('en') and t.get('kind') == 'asr']
    if not asr:
        return manual_words(vid)
    events = json.loads(get(re.sub(r'&fmt=[^&]*', '', asr[0]['baseUrl']) + '&fmt=json3')).get('events', [])
    words = [[round((e.get('tStartMs', 0) + s.get('tOffsetMs', 0)) / 1000, 2), s.get('utf8', '').strip()]
             for e in events for s in e.get('segs', []) or [] if s.get('utf8', '').strip()]
    if f:
        f.write_text(json.dumps(words, ensure_ascii=False), encoding='utf-8')
    time.sleep(1.5)
    return words

def norm(word):
    return re.sub(r"[^a-z0-9']", '', word.lower().replace('’', "'"))

def card_words(clip):
    rows = lambda key: [x['en'] for x in clip.get(key) or [] if x.get('en') and x.get('ko')]
    text = rows('before') + [''.join(clip['line'])] + rows('following')
    return [w for s in text for w in s.split()]

def align(clip, caps):
    words = card_words(clip)
    lo, hi = clip['start'] - 4, clip['end'] + 4
    near = [(t, norm(w)) for t, w in caps if lo <= t <= hi and norm(w)]
    want = [norm(w) for w in words]
    times = [None] * len(words)
    for a, b, size in difflib.SequenceMatcher(None, want, [w for _, w in near], autojunk=False).get_matching_blocks():
        for k in range(size):
            if want[a + k]:
                times[a + k] = near[b + k][0]
    matched = sum(t is not None for t in times)
    if not matched:
        return None, 0, len(words)
    known = [i for i, t in enumerate(times) if t is not None]
    for i in range(len(times)):  # fill the gaps
        if times[i] is not None:
            continue
        before = max((k for k in known if k < i), default=None)
        after = min((k for k in known if k > i), default=None)
        if before is None:
            times[i] = times[after] - 0.28 * (after - i)
        elif after is None:
            times[i] = times[before] + 0.28 * (i - before)
        else:
            times[i] = times[before] + (times[after] - times[before]) * (i - before) / (after - before)
    for i in range(1, len(times)):  # never go backwards
        times[i] = max(times[i], times[i - 1])
    return [round(t, 2) for t in times], matched, len(words)

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--cache'); ap.add_argument('--only'); ap.add_argument('--force', action='store_true')
    ap.add_argument('--estimate-on-block', action='store_true', help='on HTTP 429, estimate times from the stored caption file instead of failing')
    args = ap.parse_args()
    global ESTIMATE_ON_BLOCK; ESTIMATE_ON_BLOCK = args.estimate_on_block
    cache = Path(args.cache) if args.cache else None
    if cache:
        cache.mkdir(parents=True, exist_ok=True)
    only = set(args.only.split(',')) if args.only else None
    html = PAGE.read_text(encoding='utf-8', newline='')
    m = CLIPS_RE.search(html)
    clips = json.loads(m.group(1))
    saved = json.loads(OUT.read_text(encoding='utf-8')) if OUT.exists() else {}
    done = skipped = 0
    for n, clip in clips.items():
        if not clip.get('line') or clip.get('provider') or not clip.get('id'):
            continue
        if only and n not in only:
            continue
        if clip.get('wordTimes') and not args.force:
            continue
        try:
            caps = caption_words(clip['id'], cache)
        except Exception as e:
            print(f'{n:>4} {clip["term"]:18} FETCH ERROR {str(e)[:60]}'); skipped += 1; continue
        times, matched, total = align(clip, caps)
        if not times or matched / total < 0.6:
            print(f'{n:>4} {clip["term"]:18} SKIPPED matched {matched}/{total}'); skipped += 1; continue
        start = max(0, min(clip['start'], math.floor(times[0] - 0.8)))
        end = max(clip['end'], math.ceil(times[-1] + 1.2))
        if end - start > 20:  # keep long clips close to the spoken lines
            start, end = max(start, math.floor(times[0] - 1.5)), min(end, math.ceil(times[-1] + 1.5))
        note = '' if (start, end) == (clip['start'], clip['end']) else f'  range {clip["start"]}-{clip["end"]} -> {start}-{end}'
        clip['wordTimes'] = times
        clip['start'], clip['end'] = start, end
        if 'contextRange' in clip:
            clip['contextRange'] = [max(0, min(clip['contextRange'][0], start)), max(clip['contextRange'][1], end + 1)]
        saved[n] = {'term': clip['term'], 'id': clip['id'], 'start': start, 'end': end, 'matched': matched, 'words': total, 'wordTimes': times, **({'estimated': True} if clip['id'] in ESTIMATED else {})}
        print(f'{n:>4} {clip["term"]:18} matched {matched}/{total}{note}' + (' (estimated from manual captions)' if clip['id'] in ESTIMATED else '')); done += 1
    html = html[:m.start(1)] + json.dumps(clips, ensure_ascii=False, separators=(',', ':')) + html[m.end(1):]
    PAGE.write_text(html, encoding='utf-8', newline='')
    OUT.write_text(json.dumps(dict(sorted(saved.items(), key=lambda kv: int(kv[0]))), ensure_ascii=False, indent=1), encoding='utf-8')
    print(f'done {done}, skipped {skipped}; with wordTimes now: {sum(1 for c in clips.values() if c.get("wordTimes"))}')

if __name__ == '__main__':
    main()

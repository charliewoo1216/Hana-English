"""Grow the caption warehouse (source-data/caps) with official-channel videos found by searching for words.

Usage: python tools/grow-caption-warehouse.py QUERIES.json [--per-query 3] [--max-minutes 120]
  QUERIES.json: [{"n": 280, "queries": ["printer Peppa Pig", "printer for kids"], "rx": "printers?"}, ...]
  For every query it searches YouTube, keeps results from the official channels in OFFICIAL below,
  and saves English captions (manual preferred, else auto) as source-data/caps/<id>.json.
  Videos already in the warehouse are not fetched again. Search results are logged to
  source-data/caps/@search-log.json so a re-run skips queries already made.
  --part X keeps separate logs (@search-log-X.json, @videos-X.json) so several copies can run at once;
  python tools/grow-caption-warehouse.py --merge folds them back into one.
"""
import argparse, json, re, sys, time, urllib.parse, urllib.request, html as htmllib
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CAPS = ROOT / 'source-data' / 'caps'
LOG = CAPS / '@search-log.json'
UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36'

# Official channels only (lower-case substrings of the channel name).
OFFICIAL = ['peppa pig - official', 'peppa pig official', 'bluey - official', 'bluey official', 'disney junior', 'disney jr',
            'disney channel', 'pbs kids', 'sesame street', 'scishow kids', 'scishow', 'crash course', 'national geographic',
            'nat geo kids', 'bbc learning english', 'voa learning english', 'cbeebies', 'octonauts', 'hey duggee', 'blippi',
            'peekaboo kidz', 'free school', 'homeschool pop', 'learn bright', 'numberblocks', 'alphablocks', 'daniel tiger',
            'wild kratts', 'arthur', 'curious george', 'bbc earth', 'bbc kids', 'ben and holly', 'fireman sam', 'paw patrol',
            'thomas & friends', 'thomas and friends', 'miraculous', 'mickey mouse', 'big city greens', 'ducktales', 'gravity falls',
            'phineas and ferb', 'the magic school bus', 'magic school bus', 'storybots', 'netflix jr', 'nick jr', 'pinkfong',
            'crashcourse', 'twinkl', 'binogi', 'british council', 'cambridge english', 'smithsonian', 'nasa', 'noaa', 'kids learning tube']
BLOCK = ['song', 'nursery', 'karaoke', 'sing-along', 'sing along', 'lyrics', 'music video', 'asmr', 'reaction', 'shorts']

def get(url, data=None, headers=None, timeout=60):
    req = urllib.request.Request(url, data=data, headers={'User-Agent': UA, 'Accept-Language': 'en-US,en;q=0.9', **(headers or {})})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read().decode('utf-8', 'replace')

def walk(o):
    if isinstance(o, dict):
        if 'videoRenderer' in o: yield o['videoRenderer']
        for v in o.values(): yield from walk(v)
    elif isinstance(o, list):
        for v in o: yield from walk(v)

def minutes(s):
    p = [int(x) for x in s.split(':')] if s else []
    return sum(v * 60 ** i for i, v in enumerate(reversed(p))) / 60 if p else 0

def search(q):
    page = get('https://www.youtube.com/results?hl=en&gl=US&search_query=' + urllib.parse.quote(q))
    m = re.search(r'var ytInitialData = (\{.*?\});</script>', page, re.S)
    out = []
    for v in (walk(json.loads(m.group(1))) if m else []):
        out.append({'id': v.get('videoId'), 'title': ''.join(r.get('text', '') for r in v.get('title', {}).get('runs', [])),
                    'channel': ''.join(r.get('text', '') for r in v.get('ownerText', {}).get('runs', [])),
                    'minutes': round(minutes(v.get('lengthText', {}).get('simpleText', '')), 1)})
    return out[:20]

def parse(text):
    text = text.strip(); cues = []
    if text.startswith('{'):
        for ev in json.loads(text).get('events', []):
            s = ''.join(x.get('utf8', '') for x in ev.get('segs', []) or []).replace('\n', ' ').strip()
            if s: cues.append([ev.get('tStartMs', 0) / 1000, ev.get('dDurationMs', 0) / 1000, s])
    else:
        for m in re.finditer(r'<(?:text|p)\b([^>]*)>(.*?)</(?:text|p)>', text, re.S):
            a = dict(re.findall(r'(\w+)="([^"]*)"', m.group(1)))
            s = htmllib.unescape(htmllib.unescape(re.sub(r'<[^>]+>', '', m.group(2)))).replace('\n', ' ').strip()
            st, du = (float(a['start']), float(a.get('dur', 0))) if 'start' in a else (int(a.get('t', 0)) / 1000, int(a.get('d', 0)) / 1000)
            if s: cues.append([st, du, s])
    return cues

def fetch_caps(vid):
    page = get('https://www.youtube.com/watch?v=' + vid + '&hl=en')
    key = re.search(r'"INNERTUBE_API_KEY":"([^"]+)"', page)
    embed = re.search(r'"playableInEmbed":(true|false)', page)
    if embed and embed.group(1) == 'false': return None, 'not embeddable'
    body = json.dumps({'context': {'client': {'clientName': 'ANDROID', 'clientVersion': '20.10.38', 'androidSdkVersion': 30, 'hl': 'en'}}, 'videoId': vid}).encode()
    out = json.loads(get('https://www.youtube.com/youtubei/v1/player?key=' + (key.group(1) if key else '') + '&prettyPrint=false', body, {'Content-Type': 'application/json'}))
    tracks = out.get('captions', {}).get('playerCaptionsTracklistRenderer', {}).get('captionTracks', [])
    en = sorted([t for t in tracks if t.get('languageCode', '').startswith('en')], key=lambda t: t.get('kind') == 'asr')
    if not en: return None, 'no English captions'
    for t in en:
        for fmt in ('&fmt=json3', ''):
            try: cues = parse(get(re.sub(r'&fmt=[^&]*', '', t['baseUrl']) + fmt))
            except Exception: continue
            if cues:
                return {'video': vid, 'kind': t.get('kind', 'manual'), 'lang': t['languageCode'], 'asr': any(x.get('kind') == 'asr' for x in tracks), 'cues': cues}, 'ok'
    return None, 'empty captions'

def merge():
    log, meta = {}, {}
    for f in sorted(CAPS.glob('@search-log*.json')): log.update(json.loads(f.read_text(encoding='utf-8')))
    for f in sorted(CAPS.glob('@videos*.json')): meta.update(json.loads(f.read_text(encoding='utf-8')))
    for f in list(CAPS.glob('@search-log-*.json')) + list(CAPS.glob('@videos-*.json')): f.unlink()
    LOG.write_text(json.dumps(log, ensure_ascii=False), encoding='utf-8')
    (CAPS / '@videos.json').write_text(json.dumps(meta, ensure_ascii=False, indent=0), encoding='utf-8')
    print(len(log), 'queries,', len(meta), 'videos')

def main():
    if sys.argv[1:] == ['--merge']: return merge()
    ap = argparse.ArgumentParser(); ap.add_argument('queries'); ap.add_argument('--per-query', type=int, default=3)
    ap.add_argument('--max-minutes', type=float, default=120); ap.add_argument('--part', default='')
    a = ap.parse_args()
    global LOG
    if a.part: LOG = CAPS / f'@search-log-{a.part}.json'
    CAPS.mkdir(parents=True, exist_ok=True)
    log = json.loads(LOG.read_text(encoding='utf-8')) if LOG.exists() else {}
    have = {p.stem for p in CAPS.glob('*.json') if not p.stem.startswith('@')}
    meta_f = CAPS / (f'@videos-{a.part}.json' if a.part else '@videos.json')
    meta = json.loads(meta_f.read_text(encoding='utf-8')) if meta_f.exists() else {}
    for item in json.loads(Path(a.queries).read_text(encoding='utf-8')):
        rx = re.compile(item.get('rx') or re.escape(item['word']), re.I)
        for q in item['queries']:
            if q not in log:
                try: log[q] = search(q)
                except Exception as e:
                    print('SEARCH ERR', q, e)
                    if '429' in str(e): LOG.write_text(json.dumps(log, ensure_ascii=False), encoding='utf-8'); meta_f.write_text(json.dumps(meta, ensure_ascii=False, indent=0), encoding='utf-8'); sys.exit(2)
                    continue
                time.sleep(2.5)
            picks = [v for v in log[q] if v['id'] and (v['channel'] == 'BBC' or any(o in v['channel'].lower() for o in OFFICIAL))
                     and not any(b in v['title'].lower() for b in BLOCK) and 0.5 <= v['minutes'] <= a.max_minutes]
            picks.sort(key=lambda v: not rx.search(v['title']))       # titles naming the word first
            for v in picks[:a.per_query]:
                if v['id'] in have or meta.get(v['id'], {}).get('fail'): continue
                try: data, why = fetch_caps(v['id'])
                except Exception as e:
                    if '429' in str(e):           # rate limited: save what we have and stop; re-run later
                        print('RATE LIMITED (HTTP 429) - stopping. Re-run later; finished queries are skipped.', flush=True)
                        LOG.write_text(json.dumps(log, ensure_ascii=False), encoding='utf-8')
                        meta_f.write_text(json.dumps(meta, ensure_ascii=False, indent=0), encoding='utf-8'); sys.exit(2)
                    print(f"{item['n']:5} ERR {v['id']} {e}", flush=True); continue   # not recorded: retried next run
                meta[v['id']] = {'title': v['title'], 'channel': v['channel'], 'minutes': v['minutes'], **({} if data else {'fail': why})}
                if data:
                    (CAPS / (v['id'] + '.json')).write_text(json.dumps(data, ensure_ascii=False), encoding='utf-8'); have.add(v['id'])
                print(f"{item['n']:5} {why:18} {v['id']} {v['channel'][:24]:24} {v['minutes']:6} {v['title'][:60]}", flush=True)
                time.sleep(2.5)
        LOG.write_text(json.dumps(log, ensure_ascii=False), encoding='utf-8')
        meta_f.write_text(json.dumps(meta, ensure_ascii=False, indent=0), encoding='utf-8')

if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    main()

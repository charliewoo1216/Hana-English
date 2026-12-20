"""yt_words.py VIDEO_ID FROM TO : list caption tracks and print word-level timings (json3) in [FROM, TO] seconds."""
import json, re, sys, urllib.request
UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36'
def get(url, data=None, headers=None):
    req = urllib.request.Request(url, data=data, headers={'User-Agent': UA, 'Accept-Language': 'en-US,en;q=0.9', **(headers or {})})
    with urllib.request.urlopen(req, timeout=60) as r: return r.read().decode('utf-8', 'replace')
vid, lo, hi = sys.argv[1], float(sys.argv[2]), float(sys.argv[3])
page = get('https://www.youtube.com/watch?v=' + vid + '&hl=en')
key = re.search(r'"INNERTUBE_API_KEY":"([^"]+)"', page).group(1)
m = re.search(r'"playableInEmbed":(true|false)', page); print('playableInEmbed:', m.group(1) if m else '?')
m = re.search(r'"ownerChannelName":"([^"]+)"', page); print('channel:', m.group(1) if m else '?')
body = json.dumps({'context': {'client': {'clientName': 'ANDROID', 'clientVersion': '20.10.38', 'androidSdkVersion': 30, 'hl': 'en'}}, 'videoId': vid}).encode()
out = json.loads(get('https://www.youtube.com/youtubei/v1/player?key=' + key + '&prettyPrint=false', body, {'Content-Type': 'application/json'}))
tracks = out.get('captions', {}).get('playerCaptionsTracklistRenderer', {}).get('captionTracks', [])
print('tracks:', [(t.get('languageCode'), t.get('kind', 'manual'), t.get('name', {}).get('runs', [{}])[0].get('text', '')) for t in tracks])
for t in tracks:
    if not t.get('languageCode', '').startswith('en'): continue
    raw = get(re.sub(r'&fmt=[^&]*', '', t['baseUrl']) + '&fmt=json3')
    if not raw.lstrip().startswith('{'):
        raw = get(t['baseUrl']); kind = t.get('kind', 'manual')
        print(f'--- {t["languageCode"]} {kind}: xml format, len {len(raw)}, <s t=> word tags: {len(re.findall(r"<s[ >]", raw))}')
        for p in re.finditer(r'<p t="(\d+)"(?: d="(\d+)")?[^>]*>(.*?)</p>', raw, re.S):
            st = int(p.group(1)) / 1000
            if lo <= st <= hi:
                ws = [(round(st + int(a or 0) / 1000, 2), w.strip()) for a, w in re.findall(r'<s(?: t="(\d+)")?[^>]*>([^<]*)</s>', p.group(3))]
                print(f'  {st:8.2f} +{int(p.group(2) or 0) / 1000:.2f}s', ws or re.sub(r'<[^>]+>', '', p.group(3)).strip())
        continue
    ev = json.loads(raw).get('events', [])
    kind = t.get('kind', 'manual'); wordlevel = sum(1 for e in ev for s in e.get('segs', []) or [] if 'tOffsetMs' in s)
    print(f'--- {t["languageCode"]} {kind}: {len(ev)} events, segments with word offsets: {wordlevel}')
    for e in ev:
        st = e.get('tStartMs', 0) / 1000
        if not (lo <= st <= hi) or not e.get('segs'): continue
        words = [(round(st + s.get('tOffsetMs', 0) / 1000, 2), s.get('utf8', '').strip()) for s in e['segs'] if s.get('utf8', '').strip()]
        print(f'  {st:8.2f} +{e.get("dDurationMs", 0) / 1000:.2f}s', words)

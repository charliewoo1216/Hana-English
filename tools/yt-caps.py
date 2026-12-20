"""Fetch English captions of a YouTube video (stdlib only). Usage: yt_caps.py VIDEO_ID OUT.json"""
import json, re, sys, urllib.request, html
UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36'

def get(url, data=None, headers=None):
    req = urllib.request.Request(url, data=data, headers={'User-Agent': UA, 'Accept-Language': 'en-US,en;q=0.9', **(headers or {})})
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read().decode('utf-8', 'replace')

def tracks_from_watch(vid):
    page = get('https://www.youtube.com/watch?v=' + vid + '&hl=en')
    m = re.search(r'"captionTracks":(\[.*?\])', page)
    key = re.search(r'"INNERTUBE_API_KEY":"([^"]+)"', page)
    return (json.loads(m.group(1)) if m else []), (key.group(1) if key else None), page

def tracks_from_player(vid, key, client):
    body = json.dumps({'context': {'client': client}, 'videoId': vid}).encode()
    out = json.loads(get('https://www.youtube.com/youtubei/v1/player?key=' + (key or '') + '&prettyPrint=false', body, {'Content-Type': 'application/json'}))
    return out.get('captions', {}).get('playerCaptionsTracklistRenderer', {}).get('captionTracks', []), out.get('playabilityStatus', {}).get('status')

def parse(text):
    text = text.strip()
    cues = []
    if text.startswith('{'):
        for ev in json.loads(text).get('events', []):
            s = ''.join(x.get('utf8', '') for x in ev.get('segs', []) or []).replace('\n', ' ').strip()
            if s: cues.append([ev.get('tStartMs', 0) / 1000, ev.get('dDurationMs', 0) / 1000, s])
    else:
        for m in re.finditer(r'<(?:text|p)\b([^>]*)>(.*?)</(?:text|p)>', text, re.S):
            a = dict(re.findall(r'(\w+)="([^"]*)"', m.group(1)))
            s = html.unescape(html.unescape(re.sub(r'<[^>]+>', '', m.group(2)))).replace('\n', ' ').strip()
            if 'start' in a: st, du = float(a['start']), float(a.get('dur', 0))
            else: st, du = int(a.get('t', 0)) / 1000, int(a.get('d', 0)) / 1000
            if s: cues.append([st, du, s])
    return cues

def main():
    vid, out = sys.argv[1], sys.argv[2]
    tracks, key, _ = tracks_from_watch(vid)
    print('watch tracks:', [(t.get('languageCode'), t.get('kind')) for t in tracks])
    attempts = [('watch', tracks)]
    for name, client in [('android', {'clientName': 'ANDROID', 'clientVersion': '20.10.38', 'androidSdkVersion': 30, 'hl': 'en'}),
                         ('ios', {'clientName': 'IOS', 'clientVersion': '20.10.4', 'hl': 'en'}),
                         ('tv', {'clientName': 'TVHTML5', 'clientVersion': '7.20250312.16.00', 'hl': 'en'})]:
        try:
            t, status = tracks_from_player(vid, key, client)
            print(name, status, [(x.get('languageCode'), x.get('kind')) for x in t])
            attempts.append((name, t))
        except Exception as e:
            print(name, 'ERR', e)
    for name, ts in attempts:
        en = sorted([t for t in ts if t.get('languageCode', '').startswith('en')], key=lambda t: t.get('kind') == 'asr')
        for t in en:
            for fmt in ('&fmt=json3', ''):
                try:
                    cues = parse(get(t['baseUrl'] + fmt))
                except Exception as e:
                    print(name, 'fetch ERR', e); continue
                if cues:
                    json.dump({'video': vid, 'kind': t.get('kind', 'manual'), 'lang': t['languageCode'], 'cues': cues}, open(out, 'w', encoding='utf-8'), ensure_ascii=False)
                    print('OK', name, t.get('kind', 'manual'), len(cues), 'cues, last at', cues[-1][0]); return
                print(name, t.get('kind', 'manual'), 'empty body', fmt)
    print('FAILED'); sys.exit(1)
main()

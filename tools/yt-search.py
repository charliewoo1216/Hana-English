"""yt_search.py "query" ["query2" ...] -> prints id | length | channel | title (stdlib only)"""
import json, re, sys, time, urllib.request, urllib.parse
UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36'
def walk(o):
    if isinstance(o, dict):
        if 'videoRenderer' in o: yield o['videoRenderer']
        for v in o.values(): yield from walk(v)
    elif isinstance(o, list):
        for v in o: yield from walk(v)
for q in sys.argv[1:]:
    url = 'https://www.youtube.com/results?hl=en&gl=US&search_query=' + urllib.parse.quote(q)
    page = urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': UA, 'Accept-Language': 'en-US,en;q=0.9'}), timeout=60).read().decode('utf-8', 'replace')
    m = re.search(r'var ytInitialData = (\{.*?\});</script>', page, re.S)
    print('### ' + q)
    if not m: print('  no data'); continue
    for v in list(walk(json.loads(m.group(1))))[:14]:
        title = ''.join(r.get('text', '') for r in v.get('title', {}).get('runs', []))
        ch = ''.join(r.get('text', '') for r in v.get('ownerText', {}).get('runs', []))
        ln = v.get('lengthText', {}).get('simpleText', '')
        print(f"  {v.get('videoId')} | {ln:>9} | {ch[:28]:28} | {title[:80]}")
    time.sleep(1.5)

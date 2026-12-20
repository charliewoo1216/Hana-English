"""Check that every video used by middle clips still plays when embedded.

Usage: python tools/check-middle-video-alive.py
  Collects the video ids of middleYoutubeClips in web/index.html, asks YouTube oEmbed for each
  (200 = public and embeddable, 401/403 = embedding off or private, 404 = removed), writes
  tools/middle-video-alive.json and prints the broken videos with the word numbers that use them.
  Non-YouTube clips (PBS) are checked with a plain request to their page.
"""
import json, re, time, urllib.error, urllib.parse, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PAGE = ROOT / 'web' / 'index.html'
OUT = ROOT / 'tools' / 'middle-video-alive.json'
UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36'

def status(url):
    try:
        with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': UA}), timeout=30) as r:
            return r.status, r.read().decode('utf-8', 'replace')
    except urllib.error.HTTPError as e:
        return e.code, ''
    except Exception as e:
        return 0, str(e)

def main():
    html = PAGE.read_text(encoding='utf-8')
    clips = json.loads(re.search(r'const middleYoutubeClips=(\{.*?\});\nconst middleRows=', html, re.S).group(1))
    users = {}
    for n, c in clips.items():
        key = c.get('id') or c.get('officialUrl') or c.get('embedUrl') or ''
        users.setdefault(key, []).append(int(n))
    result, bad = {}, []
    for key, ns in sorted(users.items(), key=lambda kv: -len(kv[1])):
        if re.fullmatch(r'[\w-]{11}', key):
            code, body = status('https://www.youtube.com/oembed?format=json&url=' + urllib.parse.quote('https://www.youtube.com/watch?v=' + key))
            title = json.loads(body).get('title', '') if code == 200 and body.startswith('{') else ''
            if code == 200:   # oEmbed misses age and region blocks: read the watch page's playability too
                _, page = status('https://www.youtube.com/watch?v=' + key + '&hl=en')
                play = re.search(r'"playabilityStatus":\{"status":"(\w+)"', page)
                embed = re.search(r'"playableInEmbed":(true|false)', page)
                if (play and play.group(1) != 'OK') or (embed and embed.group(1) == 'false'):
                    code = 451
                    title = f"playability {play.group(1) if play else '?'} embed {embed.group(1) if embed else '?'} | " + title
        else:
            code, _ = status(key) if key.startswith('http') else (0, '')
            title = ''
        ok = code == 200
        result[key] = {'status': code, 'ok': ok, 'title': title, 'words': sorted(ns)}
        print(f"{'OK ' if ok else 'BAD'} {code:3} {key[:60]:60} {len(ns):4} words  {title[:50]}")
        if not ok: bad.append(key)
        time.sleep(0.3)
    OUT.write_text(json.dumps(result, ensure_ascii=False, indent=1), encoding='utf-8')
    print(f'\n{len(result)} videos, {len(bad)} broken')
    for key in bad:
        print('BROKEN', key, result[key]['status'], 'words', result[key]['words'])

if __name__ == '__main__':
    main()

"""find.py counts | find.py show WORDNUM [max] | find.py ctx VIDEO SECONDS [radius]"""
import json, re, sys, glob, os
D = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'source-data', 'caps')
W = {35:r'overweight',38:r'slim',52:r'attractive',55:r'sideburns?',56:r'middle[- ]aged?',57:r'buil[dt]s?|building',
69:r'annoyed',72:r'regrets?|regretted',73:r'bother(s|ed|ing)?',79:r'anxious',81:r'depressed',83:r'ashamed',84:r'emotions?',88:r'amused',90:r'(feel|felt|feeling) (so |really |very )?sorry for',
91:r'bakers?',92:r'reporters?',93:r'engineers?',95:r'lawyers?',97:r'mechanics?',98:r'architects?',99:r'officers?',100:r'gardeners?',101:r'photographers?',102:r'president',103:r'sales(person|man|woman|people)',104:r'carpenters?',105:r'business(man|men|woman)',107:r'soldiers?',108:r'professors?',109:r'judges?',110:r'announcers?',111:r'hairdressers?',112:r'accountants?',113:r'novelists?',114:r'security guards?',116:r'detectives?',117:r'secretary',118:r'illustrators?',119:r"(is|are|am|was|were|be|'m|'re|'s) (so |really |very |pretty )?good at",120:r'interested in',
122:r'sweaters?',123:r'skirts?',124:r'tie[sd]?|tying',125:r'belts?',128:r'materials?',133:r'jackets?',134:r'shorts',135:r'buttons?',136:r'jeans',137:r'suits?',139:r'bow ?ties?',140:r'heels',141:r'stockings?',142:r'sandals?',143:r'wallets?',144:r'purses?',145:r'vests?',146:r'overalls',147:r'athletic shoes|sneakers',149:r'tr(y|ied|ying) (it |them |this |that |these |those )?on',150:r'(take|took|taking|takes) (it |them |that |your \w+ |my \w+ |his \w+ |her \w+ )?off'}
caps = {os.path.basename(f)[:-5]: json.load(open(f, encoding='utf-8')) for f in glob.glob(os.path.join(D, '*.json')) if not os.path.basename(f).startswith('@')}
def hits(n):
    rx = re.compile(r'(?<![a-z])(' + W[n] + r')(?![a-z])', re.I)
    for v, c in caps.items():
        for i, cue in enumerate(c['cues']):
            if rx.search(cue[2]): yield v, i
def fmt(v, i, r=2):
    cs = caps[v]['cues']
    return '\n'.join(('  >> ' if j == i else '     ') + f'{cs[j][0]:9.2f} {cs[j][2]}' for j in range(max(0, i - r), min(len(cs), i + r + 1)))
mode = sys.argv[1]
if mode == 'counts':
    for n in sorted(W):
        by = {}
        for v, i in hits(n): by[v] = by.get(v, 0) + 1
        print(n, W[n][:28], sum(by.values()), by)
elif mode == 'show':
    for n in map(int, sys.argv[2].split(',')):
        mx = int(sys.argv[3]) if len(sys.argv) > 3 else 8
        hs = list(hits(n)); print(f'##### {n} {W[n]} : {len(hs)} hits')
        step = max(1, len(hs) // mx)
        for v, i in hs[::step][:mx]:
            print(f'--- {v} ({caps[v]["kind"]})'); print(fmt(v, i))
elif mode == 'ctx':
    v, t = sys.argv[2], float(sys.argv[3]); r = int(sys.argv[4]) if len(sys.argv) > 4 else 6
    cs = caps[v]['cues']; i = min(range(len(cs)), key=lambda j: abs(cs[j][0] - t)); print(fmt(v, i, r))

elif mode == 'grep':
    rx = re.compile(sys.argv[2], re.I); mx = int(sys.argv[3]) if len(sys.argv) > 3 else 6
    hs = [(v, i) for v, c in caps.items() for i, cue in enumerate(c['cues']) if rx.search(cue[2] + ' ' + (c['cues'][i + 1][2] if i + 1 < len(c['cues']) else ''))]
    print(f'##### {sys.argv[2]} : {len(hs)} hits'); step = max(1, len(hs) // mx)
    for v, i in hs[::step][:mx]:
        print(f'--- {v} ({caps[v]["kind"]})'); print(fmt(v, i))

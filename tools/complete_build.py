from pathlib import Path
import concurrent.futures, json, re, subprocess, tempfile, sys
p=Path(sys.argv[1])
rows=[(int(n),w.strip(),m.strip()) for n,w,m in re.findall(r'^(\d+)\. ([^\n|]+?)\s*\|\s*([^\n]+)',p.read_text(),re.M)]
assert [r[0] for r in rows]==list(range(1,1201))
def spoken(w):
    variants={
        "(all) of a sudden":"all of a sudden",
        "(few and) far between":"few and far between",
        "at all cost(s)":"at all costs",
        "(be) in one’s shoes":"be in someone’s shoes",
        "rob ~ of …":"rob someone of something",
        "give in (to)":"give in to something",
        "go all out (for)":"go all out for something",
        "sign up (for)":"sign up for something",
        "take ~ into account":"take something into account",
        "cannot help but do":"cannot help but do something",
        "be used to -ing":"be used to doing something",
        "be accustomed to -ing":"be accustomed to doing something"
    }
    w=variants.get(w,w)
    w=re.sub(r'\[([^\[\]]+)\]',lambda m:'',w)
    w=w.replace('(the) chances are (that)','the chances are that').replace("(the)","the")
    w=re.sub(r'~\s+to\b','something to',w)
    w=w.replace("one's","one’s").replace("A from B","one thing from another")
    w=re.sub(r'(?:\.\.\.|…|~)', 'something',w)
    w=re.sub(r'\s*-ing\b',' doing something',w)
    w=re.sub(r'\s*\([^)]*\)','',w)
    w=w.replace('/', ' or ').replace('one’s',"one's").replace('’',"'")
    return ' '.join(w.split()) 
def audio(r):
    i,w,_=r
    dst=Path(f'web/audio/complete/{i}.mp3')
    if dst.exists() and dst.stat().st_size>600: return
    with tempfile.NamedTemporaryFile(mode='w',encoding='utf-8') as f:
        f.write(spoken(w));f.flush()
        subprocess.run(['ffmpeg','-loglevel','error','-threads','1','-y','-f','lavfi','-i',f'flite=textfile={f.name}:voice=slt','-af','apad=pad_dur=0.11','-codec:a','libmp3lame','-q:a','5',str(dst)],check=True,stdout=subprocess.DEVNULL)
if '--audio' in sys.argv:
    with concurrent.futures.ThreadPoolExecutor(max_workers=8) as ex:list(ex.map(audio,rows))
    assert len(list(Path('web/audio/complete').glob('*.mp3')))==1200
    print('Verified 1,200 audio assets')
if '--cards' in sys.argv:
    cues={}
    for raw in Path('tools/complete_cues.txt').read_text().splitlines():
        if not raw.strip() or raw.startswith('#'):continue
        k,_,v=raw.partition(' '); row=v.split(' | '); assert len(row)==10,(k,len(row))
        for j,s in enumerate(row):
            n=int(k)+j
            assert n not in cues and len(s.split())>=2,(n,s)
            cues[n]=s.split()
    missing=[n for n,_,_ in rows if n not in cues]
    assert not missing,missing
    data=[[i,w,m,cues[i]] for i,w,m in rows]
    Path('dist/complete.js').write_text('const completeWords = '+json.dumps(data,ensure_ascii=False,separators=(',',':'))+';\n')
    print('Verified 1,200 cards including 40 lessons')

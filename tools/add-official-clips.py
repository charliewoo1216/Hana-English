from pathlib import Path
p=Path('web/index.html')
s=p.read_text()
assert 'id="clipPanel"' not in s
s=s.replace('</style>',Path('tools/official-clips.css').read_text()+'</style>',1)
s=s.replace('id="quiz" aria-pressed="false">뜻 맞히기</button></div>', 'id="quiz" aria-pressed="false">뜻 맞히기</button><button id="clips" aria-pressed="false">영상 3개</button></div>',1)
s=s.replace('<section class="shell"><div class="bar">','<section class="shell" id="studyShell"><div class="bar">',1)
s=s.replace('<p class="local">','<section class="shell" id="clipPanel" hidden aria-labelledby="clipTitle"><div class="clip-header"><p class="eyebrow">고등 COMPLETE 1과</p><h2 id="clipTitle">영상으로 익히기</h2><p>영어 대사를 듣고 한글 직독직해를 확인하세요.</p></div><div class="clip-choices" id="clipChoices"></div><div id="clipBox"></div></section><p class="local">',1)
s=s.replace("const chapter=w.n?", "const shortcut=[1,25,26].includes(w.n)?'<button class=\"clip-card-shortcut\" type=\"button\" data-clip-word=\"'+w.n+'\">이 단어의 영상 보기</button>':'';\n const chapter=w.n?",1)
s=s.replace("reveal?audio+markButtons:","reveal?audio+markButtons+shortcut:",1)
s=s.replace('</script></body>',Path('tools/official-clips.js').read_text()+'</script></body>',1)
p.write_text(s)
Path('/tmp/hana-clip-inline.js').write_text(s.split('<script>',1)[1].rsplit('</script>',1)[0])
assert all(x in s for x in ['clipPanel','officialClips','clip-card-shortcut','embeddedArt[sheet]'])

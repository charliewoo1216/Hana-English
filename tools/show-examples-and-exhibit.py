from pathlib import Path
p=Path('web/index.html')
s=p.read_text()
a=s.index("  const detail=reveal?")
b=s.index("\n }else{",a)
s=s[:a]+'''  const example=w.example?'<p class="usage"><span lang="en">'+esc(w.example)+'</span><br>'+esc(w.ko)+'</p>':'';
  const detail=word+example+'<p><strong class="complete-meaning">'+esc(w.m)+'</strong></p>'+chapter;
  card.innerHTML=art(w)+'<div class="answer">'+detail+'</div><div class="controls">'+audio+markButtons+'</div>';'''+s[b:]
s=s.replace(" case 'reveal':reveal=true;draw('audio');break;\n","",1)
s=s.replace("draw('reveal')}else draw(btn.dataset.act)","draw('audio')}else draw(btn.dataset.act)",1)
s=s.replace('>영상 3개</button>','>영상 4개</button>',1)
s=s.replace('</style>','''
.clip-choices{grid-template-columns:repeat(4,minmax(0,1fr))}
@media(max-width:500px){.clip-choices{grid-template-columns:repeat(2,minmax(0,1fr))}}
</style>''',1)
a=s.index(" {n:25,word:'come up with'")
s=s[:a]+''' {n:2,word:'exhibit',id:'UDvw9vWSgt4',start:462,end:468,source:'TED · Ariana Curtis',
  title:'Museums should honor the everyday, not just the extraordinary',
  transcript:'https://www.ted.com/talks/ariana_curtis_museums_should_honor_the_everyday_not_just_the_extraordinary?view=transcript',
  en:['And it appeared in an award-winning Smithsonian ','exhibit',' that I curated.'],
  ko:['그리고 그 시는 소개됐어요 / 상을 받은 스미스소니언 ','전시회에',' / 제가 기획한.'],
  tip:'그림 카드에서 exhibit는 동사 ‘전시하다’, 이 TED 대사에서는 명사 ‘전시회’로 쓰였어요.'},
'''+s[a:]
p.write_text(s)
Path('/tmp/hana-exhibit-inline.js').write_text(s.split('<script>',1)[1].rsplit('</script>',1)[0])

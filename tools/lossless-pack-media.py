from pathlib import Path
import gzip, shutil, json, sys
root=Path(sys.argv[1]).resolve()
dst=root/'media-pack'
if dst.exists():shutil.rmtree(dst)
dst.mkdir()
target=420*1024
entries={}; packs={}; serial=0
for category in ('audio/examples','audio/slow-065','audio/basic','audio/middle','audio/complete'):
 group=bytearray(); members=[]
 def close():
  global group,members,serial
  if not members:return
  key=f'{serial:03x}'
  raw=bytes(group)
  zipped=gzip.compress(raw,compresslevel=6,mtime=0)
  data=zipped if len(zipped)+256<len(raw) else raw
  (dst/(key+'.bin')).write_bytes(data)
  packs[key]=1 if data is zipped else 0
  for p,at,size in members:
   entries['/'+p.relative_to(root).as_posix()]=[key,at,size]
   assert raw[at:at+size]==p.read_bytes()
   p.unlink()
  serial+=1;group=bytearray();members=[]
 for p in sorted((root/category).rglob('*')):
  if not p.is_file() or p.suffix not in ('.mp3','.webp'):continue
  raw=p.read_bytes()
  if len(group)+len(raw)>target:close()
  members.append((p,len(group),len(raw)))
  group.extend(raw)
 close()
(dst/'addresses.bin').write_bytes(gzip.compress(json.dumps([packs,entries],separators=(',',':')).encode(),compresslevel=9,mtime=0))
print(len(entries),'exact media originals packed in',serial,'groups')

"""Register individually approved, pre-cropped artwork. Only IDs passed explicitly are imported."""
import argparse,json,re,shutil
from pathlib import Path
from PIL import Image

parser=argparse.ArgumentParser()
parser.add_argument('folder',type=Path)
parser.add_argument('ids',nargs='+',type=int)
args=parser.parse_args()
html=Path('web/index.html')
text=html.read_text()
rows={r[0]:r for r in json.loads(re.search(r'^const middleRows=(.*);$',text,re.M)[1])}
pattern=r'^const middleSingleArt=Object\.freeze\((.*)\);$'
art=json.loads(re.search(pattern,text,re.M)[1].replace('{40:', '{"40":'))
for n in args.ids:
    if n not in range(31,121) or n==40:
        raise ValueError(f'Not an eligible new illustration: {n}')
    asset,=args.folder.glob(f'middle-{n:03d}-*.webp')
    with Image.open(asset) as image:
        assert image.format=='WEBP'
        image.load()
        width,height=image.size
        assert min(width,height)>=215 and width/height<2.6
    dest=Path('web/illustrations')/asset.name
    shutil.copyfile(asset,dest)
    art[str(n)]=[f'/illustrations/{asset.name}',f'{rows[n][1]}: {rows[n][2].split(",")[0]} 뜻을 보여 주는 삽화',width,height]
output,n=re.subn(pattern,lambda _: 'const middleSingleArt=Object.freeze('+json.dumps(art,ensure_ascii=False,separators=(',',':'))+');',text,flags=re.M)
assert n==1

html.write_text(output)

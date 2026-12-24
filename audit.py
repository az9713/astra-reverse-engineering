"""Validate the offline archive, embedded references and all audio clips."""
from pathlib import Path
import json, re, base64, zipfile
from playwright.sync_api import sync_playwright
catalog=json.loads(Path('catalog.json').read_text(encoding='utf8'))
sound=set()
with zipfile.ZipFile('Astra-Studies.zip') as z:
 files={p.relative_to("docs").as_posix() for p in Path('docs').rglob('*') if p.suffix in ['.html','.jpg']}
 assert set(z.namelist())==files and len(files)==111 and 'DEVELOPMENT-JOURNEY.html' in files
 assert len(list(Path('docs/review').glob('*.jpg')))==64
 for name in files:
  content=z.read(name)
  assert content==Path('docs',name).read_bytes()
  if name.endswith('.html'):
   assert not re.search(rb'<(?:script|img)[^>]* src="https?://',content)
with sync_playwright() as p:
 b=p.chromium.launch()
 page=b.new_page()
 page.evaluate('window.ac=new AudioContext();void 0')
 for id,item in catalog.items():
  doc=Path('docs/Studies',item['file']+'.html').read_text(encoding='utf8')
  assert 'three.js authors' in doc
  data=json.loads(doc.split('const DATA=',1)[1].split(';\n',1)[0])
  for j,s in enumerate(data['scenes'][id]['refs']):
   assert base64.b64decode(s.split(',')[1])==Path('guide-source/frames',item['props'][1]+str(j)+'.webp').read_bytes()
  assert data['sound']
  for name,d in data['sound'].items():
   assert base64.b64decode(d.split(',')[1])==Path('sound',name+'.mp3').read_bytes()
   ch,duration,ok=page.evaluate("""async d=>{const s=await ac.decodeAudioData(await (await fetch(d)).arrayBuffer());return [s.numberOfChannels,s.duration,s.getChannelData(0).some(v=>Math.abs(v)>.02)]}""",d)
   assert ch==2 and duration>0 and ok,name
   sound.add(name)
 assert sound=={s.stem for s in Path("sound").glob('*.mp3')}
 b.close()
 print(len(catalog),'studies,',len(sound),'decoded stereo effects,',len(files),'archive files verified.')

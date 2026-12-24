import base64,re,zipfile,json,hashlib
from pathlib import Path
from playwright.sync_api import sync_playwright
with zipfile.ZipFile('Five-Studies.zip') as z:
 assert len(z.namelist())==13
 for n in z.namelist():
  doc=Path('docs',n).read_bytes()
  assert z.read(n)==doc and (not n.startswith('Studies/') or b'three.js authors' in doc)
  assert not re.search(rb'<(?:script|img)[^>]* src="https?://',doc)
  print(n,len(doc),hashlib.sha256(doc).hexdigest()[:16])
with sync_playwright() as p:
 b=p.chromium.launch(args=['--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
 page=b.new_page(viewport={'width':1320,'height':800})
 page.goto(Path('docs/Studies/Compare.html').resolve().as_uri())
 results=page.evaluate("""async()=> {
 let ac=new AudioContext(),r={};
 for(const [id,d] of Object.entries(DATA.sound)){
  let s=await ac.decodeAudioData(await (await fetch(d)).arrayBuffer());
  r[id]=[s.numberOfChannels,s.duration,s.getChannelData(0).some(v=>Math.abs(v)>.02)]
 }
 await ac.close();return r
 }""")
 print(results)
 assert len(results)==8 and all(c==2 and ok for c,d,ok in results.values())
 b.close()

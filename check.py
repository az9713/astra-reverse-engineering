from playwright.sync_api import sync_playwright
from pathlib import Path
import sys,json
Path('qa').mkdir(exist_ok=True)
id=sys.argv[1]
def run():
 with sync_playwright() as p:
  b=p.chromium.launch(args=['--enable-unsafe-swiftshader','--enable-webgl','--ignore-gpu-blocklist','--disable-dev-shm-usage'])
  page=b.new_page(viewport={'width':1440,'height':960})
  page.on('pageerror',lambda e:print('Page error',str(e)[:500]))
  page.on('console',lambda msg:print(msg.text[:1500]) if msg.type=='error' else None)
  page.set_default_timeout(65000)
  f=Path('docs/Studies',json.loads(Path('catalog.json').read_text(encoding='utf8'))[id]['file']+'.html')
  page.goto(f.resolve().as_uri()+'#'+id,timeout=90000)
  page.wait_for_function('window.study!==undefined')
  page.evaluate("async()=>await study.ready")
  page.wait_for_timeout(800)
  page.click('#compare')
  for i in range(2):
   if i: page.select_option('#frame','1')
   page.wait_for_timeout(450)
   page.locator('#stage').screenshot(path='qa/'+id+('pair' if not i else 'pair1')+'.jpg',quality=94,timeout=60000)
   page.locator('#live').screenshot(path='qa/'+id+str(i)+'.jpg',quality=95)
  inventory=page.evaluate("""()=>{let stats={},n=0;study.scene?.traverse(o=>{if(o.isMesh){n++;let s=(o.name||o.geometry.type);stats[s]=(stats[s]||0)+(o.count||1)}});return {n,stats}}""")
  Path('qa/'+id+'.json').write_text(json.dumps(inventory))
  print(str(inventory)[:350])
  page.evaluate("window.clay()")
  page.wait_for_timeout(300)
  page.locator('#live').screenshot(path='qa/'+id+'clay.jpg',quality=92)
  print('Status',page.inner_text('#status'))
  b.close()
if __name__=='__main__':run()

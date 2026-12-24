"""Exercise the built HTML in Chromium, including the actual audio and comparison UI."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import sys,json
catalog=json.loads(Path('catalog.json').read_text(encoding='utf8'))
Path('qa').mkdir(exist_ok=True)
def site(path):
 return (Path("docs")/path).resolve().as_uri()
def test(page,key):
 item=catalog[key]
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)[:240]))
 page.on('console',lambda m:errors.append(m.text[:240]) if m.type=='error' else None)
 page.set_default_timeout(60000)
 page.add_init_script("""window.plays=[];window.resets=0;
 document.addEventListener("webglcontextlost",()=>window.resets++,true)
 const orig=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){this.addEventListener('playing',()=>plays.push(this),{once:true});return orig.apply(this,arguments)}""")
 page.goto(site('Studies/'+item['file']+'.html'))
 page.wait_for_function('window.study!==undefined')
 page.evaluate('async()=>await study.ready')
 page.wait_for_timeout(500)
 page.click('#sound')
 page.wait_for_function('plays.length>0')
 page.click('#sound')
 assert page.evaluate("plays.every(a=>a.paused)")
 page.click('#compare')
 page.wait_for_function("document.querySelector('#ref img').naturalWidth===1920")
 assert page.inner_text('#pause')=='Resume'
 assert page.locator('#guide').get_attribute('href').endswith('#s'+item['props'][1])
 assert page.locator('nav option').count()==21
 for i in range(2):
  if i:page.select_option('#frame','1')
  page.wait_for_timeout(220)
  page.locator('#stage').screenshot(path=f'qa/{key}-final{i}.jpg',quality=92)
  if not i:page.locator('#live').screenshot(path=f'qa/{key}-release.jpg',quality=94)
  assert page.locator('#ref img').evaluate('(im)=>im.naturalWidth')==1920
  assert page.inner_text('#time').startswith(f"{int(float(item['props'][2+i])//60):02}:")
 page.click('#ref img')
 assert page.locator('#zoomRef').is_visible()
 page.keyboard.press('Escape')
 page.click('#compare')
 page.set_viewport_size({'width':390,'height':844})
 page.wait_for_timeout(160)
 width=page.evaluate("document.body.scrollWidth")
 assert width<=392,(key,width)
 assert not page.inner_text('#status'),page.inner_text('#status')
 assert not page.evaluate("!!study.renderer?.getContext().isContextLost()")
 assert not errors,errors
 print(key,'audio and both comparisons OK, mobile width',width,'resets',page.evaluate('resets'),flush=True)
with sync_playwright() as p:
 b=p.chromium.launch(args=['--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl'])
 if not sys.argv[1:] or '--site' in sys.argv:
  page=b.new_page(viewport={'width':1380,'height':880})
  page.goto(site('index.html'))
  assert page.locator('article').count()==21
  page.locator('.filters button').filter(has_text="Data").click()
  assert page.locator("article:visible").count()==2
  page.get_by_role('link',name='Prompt guide',exact=True).click()
  page.wait_for_url('**/opus-5-6-showcases.html')
  page.wait_for_load_state('load')
  print(page.title(),page.locator('article').count(),page.locator('article a[href^="Studies/"]').count())
  assert page.locator('article').count()==21 and page.locator('article a[href^="Studies/"]').count()==21
  page.locator('#q').fill('kyoto')
  assert page.locator('article:visible').count()==1
  page.locator('article:visible a[href^="Studies/"]').click()
  page.wait_for_url('**/13-Kyoto.html*')
  assert page.locator('h1').inner_text()=='Kyoto in bloom'
  page.goto(site('Studies/Compare.html')+'#seating')
  page.wait_for_url("**/11-Seating.html?compare=1*")
  page.wait_for_selector('#reference',state='visible')
  page.select_option('nav select','kyoto')
  page.wait_for_url("**/13-Kyoto.html?compare=1*")
  page.wait_for_selector('#reference',state='visible')
  page.close()
  print('Gallery, prompt links, deep links and scene switching passed.',flush=True)
 failures=[]
 for key in [k for k in sys.argv[1:] if k!='--site'] or catalog:
  page=b.new_page(viewport={'width':1390,'height':860})
  try:test(page,key)
  except Exception as e:
   print(key,'FAIL',str(e)[:500],flush=True)
   failures.append(key)
  finally:page.close()
 b.close()
 assert not failures,failures

from playwright.sync_api import sync_playwright
from pathlib import Path
import sys,json,time
Path('qa').mkdir(exist_ok=True)
files=sorted(Path('docs/Studies').glob('*.html'))
with sync_playwright() as p:
 b=p.chromium.launch(args=['--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl'])
 for f in files:
  if len(sys.argv)>1 and not any(s in f.name for s in sys.argv[1:]):continue
  print(f)
  page=b.new_page(viewport={'width':1280,'height':820})
  page.set_default_timeout(95000)
  errors=[]
  page.on('pageerror',lambda e:errors.append(str(e)[:200]))
  page.on('console',lambda m:errors.append(m.text[:350]) if m.type=='error' else None)
  page.add_init_script("""window.plays=[];const orig=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){this.addEventListener('playing',()=>plays.push([this.duration,this.volume]),{once:true});return orig.apply(this,arguments)}""")
  page.goto(f.resolve().as_uri())
  if errors: print(errors);raise ValueError()
  page.wait_for_function('window.study!==undefined')
  page.evaluate("async()=>await study.ready")
  page.wait_for_timeout(800)
  compare=f.stem=='Compare'
  if compare:
   for i in range(5):
    page.locator('nav button').nth(i).click()
    page.evaluate("async()=>await study.ready")
    page.wait_for_timeout(1300)
    page.select_option('#frame','1')
    page.wait_for_timeout(400)
    assert page.locator('#ref img').evaluate('(img)=>img.naturalWidth')==1920
    assert Path('docs/Studies',page.locator('#openStudy').get_attribute('href')).exists()
    page.screenshot(path='qa/gallery'+str(i)+'.jpg',quality=90)
    assert not page.inner_text('#status') and not page.evaluate('study.renderer.getContext().isContextLost()')
    print(i,page.title(),page.locator('h1').inner_text())
   page.close()
   assert not errors,errors
   continue
  page.click('#sound')
  page.wait_for_function("plays.length>0")
  print('Audio',page.evaluate("plays"))
  page.click('#sound')
  page.screenshot(path='qa/'+f.stem+'-solo.jpg',quality=90)
  page.click('#compare')
  assert page.locator('#pause').inner_text()=='Resume'
  for j in range(2):
   if j:page.select_option('#frame','1')
   page.wait_for_timeout(550)
   page.locator('#stage').screenshot(path='qa/'+f.stem+'-pair'+str(j)+'.jpg',quality=93)
  page.click('#ref img')
  assert page.locator('dialog').is_visible()
  page.keyboard.press('Escape')
  page.click('#compare')
  page.set_viewport_size({'width':390,'height':844})
  page.wait_for_timeout(300)
  page.screenshot(path='qa/'+f.stem+'-mobile.jpg',quality=85,full_page=True)
  print('mobile width',page.evaluate("document.body.scrollWidth"))
  if f.name.startswith('01'):
   page.click('#pause');page.click('[data-p="0"]')
   a=page.locator('canvas').bounding_box()
   page.mouse.move(a['x']+.1*a['width'],a['y']+.5*a['height'])
   page.mouse.down();page.mouse.move(a['x']+.68*a['width'],a['y']+.5*a['height']);page.mouse.up()
   assert int(page.locator('[aria-label=Scan]').input_value())>600
   page.locator('[aria-label=View]').press('End')
   page.click('[data-p="1"]')
   assert page.locator('[aria-label=Scan]').input_value()=='1000'
   page.click('[data-auto]');assert page.inner_text('#pause')=='Pause'
   page.wait_for_function("document.querySelector('[aria-label=Scan]').value<950")
  page.click('#restart');page.wait_for_timeout(500)
  print('errors',errors);assert not errors
  assert not page.inner_text('#status') and not page.evaluate('study.renderer.getContext().isContextLost()')
  page.close()
 b.close()


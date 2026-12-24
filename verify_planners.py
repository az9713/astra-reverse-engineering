from pathlib import Path
from playwright.sync_api import sync_playwright
import json,os
from urllib.parse import urljoin
base=os.environ.get("STUDIES_URL")
Path('qa').mkdir(exist_ok=True)
catalog=json.loads(Path('catalog.json').read_text(encoding='utf8'))
with sync_playwright() as p:
 b=p.chromium.launch()
 page=b.new_page(viewport={'width':1440,'height':980})
 page.set_default_timeout(15000)
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 def shot(id):page.locator('#live').screenshot(path='qa/'+id+'-played.jpg',quality=95)
 def button(name):page.get_by_role('button',name=name,exact=True).click();page.wait_for_timeout(120)
 def new(id):
  path='Studies/'+catalog[id]['file']+'.html'
  page.goto(urljoin(base.rstrip('/')+'/',path) if base else Path('docs',path).resolve().as_uri())
  page.wait_for_function('!!window.study')
  print('Testing',id)
 def click(x,y):
  a=page.locator('canvas').bounding_box()
  page.mouse.click(a['x']+a['width']*x/1920,a['y']+a['height']*y/1080);page.wait_for_timeout(100)
 new('kyoto')
 button('Replay');page.wait_for_function('Number(document.querySelector("#controls output").textContent)>2 && Number(document.querySelector("#controls output").textContent)<81')
 button('Show all')
 assert page.locator('#controls output').inner_text()=='81'
 click(240,318);assert page.locator('#controls select').input_value()=='0'
 button('All 81 dates');assert page.locator('dialog tr').count()==82
 button('Close');shot('kyoto')
 new('asteroids')
 button('Closest pass');assert '26 Jan' in page.locator('#controls output').inner_text()
 button('All encounters');assert page.locator('dialog tr').count()==73
 page.locator('dialog [data-index]').last.click();page.wait_for_timeout(150);print(page.locator('#controls output').inner_text())
 assert '29 Jun' in page.locator('#controls output').inner_text()
 shot('asteroids')
 new('seating')
 click(1299,468)
 button('Suggest arrangements')
 button('Next plan');button('Use this plan')
 button('Undo');button('Redo')
 button('Edit rules');assert page.locator('dialog tr').count()==18
 page.locator('dialog [data-remove]').first.click()
 button('Edit rules');assert page.locator('dialog tr').count()==17;button('Close')
 page.locator('#controls select').select_option('2');page.wait_for_timeout(100);button('Lock seat')
 assert page.locator('[data-lock]').inner_text()=='Unlock seat'
 button('Suggest arrangements');shot('seating')
 new('offsite')
 page.get_by_label('City',exact=True).select_option('3')
 button('Pin');button('Pinned costs')
 assert page.locator('dialog tr').count()==5
 button('Close');button('Day by day')
 click(1775,43);shot('offsite')
 page.get_by_label('Budget',exact=True).fill('70000')
 button('Pinned costs');assert page.locator('dialog[open]').inner_text().count('$')>=12
 button('Close');assert not errors,errors
 print('Data controls passed')
 b.close()

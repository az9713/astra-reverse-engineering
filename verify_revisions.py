"""Check the two visual comparisons for each revision, including the modal viewer."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json, sys
Path('qa').mkdir(exist_ok=True)
folder=Path('docs').resolve()
location=sys.argv[1] if len(sys.argv)>1 else (folder/'index.html').as_uri()
catalog=json.loads(Path('catalog.json').read_text(encoding='utf8'))
with sync_playwright() as p:
    b=p.chromium.launch()
    page=b.new_page(viewport={'width':1420,'height':940})
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(location)
    page.get_by_role('link',name='Before & after').click()
    page.wait_for_url('**/revisions.html*')
    ids=page.locator('select option').evaluate_all('(ls)=>ls.map(o=>o.value)')
    assert len(ids)==16 and set(ids).issubset(catalog)
    for name in ids:
        page.select_option('select',name)
        page.wait_for_function('''document.querySelectorAll('#grid img').length===6 &&
          Array.from(document.querySelectorAll('#grid img')).every(img=>img.complete && img.naturalWidth>1200)''')
        assert page.locator('#live').get_attribute('href')=='Studies/'+catalog[name]['file']+'.html?compare=1'
        assert page.locator('#guide').get_attribute('href').endswith('#s'+catalog[name]['props'][1])
        assert page.locator('#grid img').nth(1).get_attribute('src')=='review/'+name+'-before0.jpg'
        assert page.locator('#grid img').nth(5).get_attribute('src')=='review/'+name+'-after1.jpg'
        if name=='saturn':
            page.screenshot(path='qa/review-wide.jpg',quality=93)
            page.locator('#grid button').nth(1).click()
            page.keyboard.press('ArrowRight')
            assert page.locator('#zoom img').get_attribute('src')=='review/saturn-after0.jpg'
            page.keyboard.press('Escape')
            assert not page.locator('dialog').is_visible()
    for width in [390,768,1152]:
        page.set_viewport_size(dict(width=width,height=850))
        assert page.evaluate('document.documentElement.scrollWidth')<=width
        if width==390:
            page.screenshot(path='qa/review-mobile.jpg',quality=90)
    assert not errors,errors
    print('16 studies, 32 comparisons, 64 paired captures, modal, embedded links and responsive layout passed.')
    b.close()

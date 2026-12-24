"""Exercise the HTML reader from the gallery locally or at a Pages URL."""
import json
from pathlib import Path
import sys
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright, expect

start = sys.argv[1] if len(sys.argv) > 1 else Path('docs/index.html').resolve().as_uri()
catalog = json.loads(Path('catalog.json').read_text(encoding='utf8'))
with sync_playwright() as pw:
    browser = pw.chromium.launch()
    page = browser.new_page(viewport={'width': 1360, 'height': 850})
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto(start)
    page.get_by_role('link', name='Development journey').click()
    page.wait_for_url('**/DEVELOPMENT-JOURNEY.html')
    expect(page.locator('article h2')).to_have_count(8)
    expect(page.locator('.study')).to_have_count(21)
    expect(page.locator('article table')).to_have_count(3)
    page.evaluate("""async()=>Promise.all(Array.from(document.querySelectorAll('main img'), im=>{
        im.loading='eager'
        return im.decode()
    }))""")
    expect(page.locator('main img')).to_have_count(26)
    for key, item in catalog.items():
        num = item['props'][1]
        note = page.locator('#study-' + num)
        links = note.locator('.links a').evaluate_all('(all)=>all.map(a=>a.getAttribute("href"))')
        assert links == ['Studies/'+item['file']+'.html', 'opus-5-6-showcases.html#s'+num,
                         'https://github.com/az9713/astra-reverse-engineering/blob/main/src/'+key+'.js'], links
    for href in page.locator('a').evaluate_all('(all)=>all.map(a=>a.getAttribute("href"))'):
        if href.startswith('#'):
            assert page.locator(href).count() == 1
        elif not href.startswith('https:'):
            path = urlsplit(href).path
            assert Path('docs', path).is_file(), path
    for width in [1360, 1024, 768, 390, 320]:
        page.set_viewport_size({'width': width, 'height': 850})
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'), width
        if width in [1360, 390]:
            page.evaluate('window.scrollTo(0,0)')
            if width == 390:
                page.locator('summary').click()
            page.locator('.toc:visible a[href="#scanner"]').click()
            expect(page.locator('#scanner')).to_be_in_viewport()
            for button in page.locator('.pair button').all():
                button.click()
                expect(page.locator('dialog')).to_be_visible()
                page.locator('dialog img').evaluate('img=>img.decode()')
                assert page.locator('dialog img').get_attribute('src') == button.locator('img').get_attribute('src')
                page.keyboard.press('Escape')
                expect(page.locator('dialog')).to_be_hidden()
    page.locator('#study-12 .links a').first.click()
    page.wait_for_url('**/12-Waltz.html*')
    expect(page.locator('h1')).to_have_text('A waltz in Vienna')
    assert not errors, errors
    browser.close()
print('Journey passed: gallery navigation, 8 chapters, 21 studies, 26 images, 4 zoom views, 5 widths and live Vienna link.')

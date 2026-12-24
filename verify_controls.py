"""Exercise real controls from the paused comparison view. Set STUDIES_URL for Pages."""
import json
import os
from pathlib import Path
import sys
import traceback
from urllib.parse import urljoin

from playwright.sync_api import sync_playwright, expect

catalog = json.loads(Path('catalog.json').read_text(encoding='utf8'))
base = os.environ.get('STUDIES_URL', Path('docs').resolve().as_uri()).rstrip('/') + '/'
expect.set_options(timeout=15000)


def check(page, key):
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda msg: errors.append(msg.text[:300]) if msg.type == 'error' else None)
    page.set_default_timeout(30000)
    page.goto(urljoin(base, 'Studies/' + catalog[key]['file'] + '.html?compare=1'))
    page.wait_for_function('!!window.study')
    page.evaluate('async()=>await study.ready')
    loc = page.locator
    controls = loc('#controls')
    canvas = loc('#live canvas').first
    sliders = controls.locator('input[type=range]')
    wait = page.wait_for_function
    val = page.evaluate

    def live(yes=True):
        expect(loc('#pause')).to_have_text('Pause' if yes else 'Resume')
        if yes:
            expect(loc('#mode')).to_have_text('Live')

    def click(name, area=controls):
        area.get_by_role('button', name=name, exact=True).click()

    def hold(key, condition):
        page.keyboard.down(key)
        try:
            wait(condition, timeout=12000)
        finally:
            page.keyboard.up(key)

    def slide(index, value):
        sliders.nth(index).fill(str(value))
        expect(sliders.nth(index)).to_have_value(str(value))

    def drag():
        box = canvas.bounding_box()
        x, y = box['x'] + box['width']*.5, box['y'] + box['height']*.5
        page.mouse.move(x, y)
        page.mouse.down()
        page.mouse.move(x+52, y+21, steps=3)
        page.mouse.up()

    def advance():
        val('()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())))')

    def download(button, ext):
        with page.expect_download() as event:
            button.click()
        item = event.value
        assert item.suggested_filename.endswith(ext) and item.path().stat().st_size > 75

    live(False)
    if key == 'waltz':
        for area in (controls, loc('#live')):
            if area is not controls:
                loc('#frame').select_option('1')
                live(False)
                loc('#full').click()
                wait('!!document.fullscreenElement')
            click('Fly', area)
            live()
            for letter, axis, sign in [('w','z',-1), ('s','z',1), ('a','x',-1),
                                       ('d','x',1), ('e','y',1), ('q','y',-1)]:
                before = val('study.camera.position.' + axis)
                hold(letter, f'(study.camera.position.{axis} - ({before})) * {sign} > .02')
            drag()
            wait('Math.abs(study.camera.rotation.y)>.01')
            before = val('study.camera.position.z')
            page.mouse.wheel(0, 100)
            wait(f'Math.abs(study.camera.position.z-({before}))>.02')
            if area is not controls:
                val('document.exitFullscreen()')
                wait('!document.fullscreenElement')
        slide(0, 120)
        click('Film')
        wait('study.camera.position.z>20')
        click('Orbit')
        wait('study.camera.position.z<12')
        loc('#compare').click()
        loc('#pause').click()
        live(False)
        click('Fly')
        live()
        hold('w','study.camera.position.z<12.95')
        loc('#pause').click()
        live(False)
        advance()
        pos = val('study.camera.position.toArray()')
        page.keyboard.down('w')
        advance()
        page.keyboard.up('w')
        assert val('study.camera.position.toArray()') == pos
        click('Fly')
        live()
    elif key == 'koi':
        click('Skin')
        expect(sliders.first).to_have_value('0')
        click('X-ray')
        expect(sliders.first).to_have_value('1000')
        slide(0, 351)
        slide(1, 33)
        wait('study.camera.position.x>1')
        drag()
        click('Auto scan')
        live()
        advance()
        a = sliders.first.input_value()
        wait(f'document.querySelector("#controls input").value!="{a}"')
    elif key == 'venice':
        prog = "JSON.parse(document.querySelector('#live canvas').dataset.progress)"
        left = controls.locator('[data-hold]').first
        left.hover()
        page.mouse.down()
        try:
            live()
            wait(prog + '.x<-.05')
        finally:
            page.mouse.up()
        click('Reset')
        wait(prog + '.status==="ready"')
        click('Start race')
        hold('d', prog + '.x>.04')
        for button in controls.locator('[data-hold]').all():
            button.click(delay=100)
        page.keyboard.press('r')
        wait(prog + '.distance===0')
    elif key == 'thread':
        for view in ('Fence', 'Cottage', 'Village', 'Street'):
            click(view)
            expect(loc('#controls button.active').first).to_have_text(view)
        slide(0, 50)
        click('Restitch')
        expect(sliders.first).to_have_value('0')
        click('Auto pull')
        live()
        wait('Number(document.querySelector("#controls input").value)>0')
        click('Stop pull')
    elif key == 'savanna':
        slide(0, 8)
        slide(1, 0.12)
        slide(2, 1.1)
        click('Replay flight')
        live()
        wait('Number(document.querySelector("#controls input").value)<2')
    elif key == 'portrait':
        for select in controls.locator('select').all():
            for opt in select.locator('option:enabled').all():
                select.select_option(value=opt.evaluate('e=>e.value'))
        click('All light controls')
        expect(loc('.exposure-panel')).to_be_visible()
        for slider in sliders.all():
            slider.press('Home')
            slider.press('ArrowRight')
        click('Close light controls')
        expect(loc('.exposure-panel')).to_be_hidden()
        download(loc('#controls [data-save]'), '.png')
    elif key == 'istanbul':
        for name, zoom in [('Bridge detail',1.85),('Old city',2.18),('Harbor view',1)]:
            click(name)
            wait(f'study.stats().zoom==={zoom}')
        slide(0, 1.5)
        drag()
        click('Ferry horn')
        before = val('study.stats().ferry')
        loc('#pause').click()
        advance()
        assert val('study.stats().ferry') != before
    elif key == 'reef':
        slide(0, 0.65)
        slide(1, 1.4)
        click('Feed the shoals')
        live()
        expect(controls).to_contain_text('Feeding frenzy')
        loc('#pause').click()
        canvas.click()
        live()
    elif key == 'phone':
        atoms = loc('.atoms')
        for button in atoms.locator('.objects button').all():
            button.click()
            expect(button).to_have_class('chosen')
            expect(atoms.locator('.title')).to_have_text(button.inner_text())
        click('Reveal', atoms)
        expect(atoms.locator('input')).to_have_value('1000')
        click('Reunite', atoms)
        expect(atoms.locator('input')).to_have_value('0')
        atoms.locator('input').fill('341')
        slide(0, 52)
        slide(1, 65)
        atoms.locator('.turn').click()
        click('Face forward')
        expect(sliders.last).to_have_value('0')
        click('Automatic cut')
        live()
        wait('document.querySelector(".atoms input").value!=="341"')
    elif key == 'keyboard':
        click('Spin')
        live()
        x = val('study.camera.position.x')
        wait(f'Math.abs(study.camera.position.x-({x}))>.01')
        click('Spin')
        loc('#pause').click()
        click('Typing test')
        live()
        page.keyboard.type('Astra')
        expect(loc('.typing input')).to_have_value('Astra')
        page.keyboard.press('Escape')
        expect(loc('.typing')).to_be_hidden()
        loc('#pause').click()
        for area in ('.layouts', '.parts', '.history', '.views'):
            buttons = loc(area+' button')
            for i in range(buttons.count()):
                buttons.nth(i).click()
        click('Done', loc('.typing'))
        slide(0, 25)
        click('Explode')
        wait('Number(document.querySelector("#controls input").value)>95')
        click('Assemble')
        wait('Number(document.querySelector("#controls input").value)<5')
        loc('.sheet').click()
        download(loc('.kb .dialog button').first, '.txt')
        loc('.kb .dialog button').last.click()
        expect(loc('.kb .dialog')).to_be_hidden()
    elif key == 'rooftop':
        run = controls.locator('[data-hold]').nth(2)
        run.hover()
        page.mouse.down()
        try:
            live()
            wait('study.stats().v>7.6')
        finally:
            page.mouse.up()
        click('Reset · R')
        wait('study.stats().state==="ready"')
        click('Run')
        page.keyboard.press('Space')
        wait('study.stats().y>0')
        hold('ArrowRight','study.stats().x>0')
        for button in controls.locator('[data-hold]').all():
            button.click(delay=80)
        page.keyboard.press('r')
        wait('study.stats().d===-5')
    elif key == 'feathers':
        for name in ('Archaeopteryx', 'Peregrine', 'Anchiornis'):
            click(name)
            expect(controls.locator('button.active').first).to_have_text(name)
        for rate in ('1×','10×','20×','5×'):
            click(rate)
            expect(controls.locator('button.active').last).to_have_text(rate)
        slide(0, 31)
        click('Take flight')
        live()
        wait('Number(document.querySelector("#live input").value)>7200')
        loc('.line button').first.click()
        live(False)
        loc('#live input').first.fill('1200')
        expect(controls.locator('button.active').first).to_have_text('Anchiornis')
        loc('.line button').first.click()
        live()
    elif key == 'alpine':
        throttle = controls.locator('[data-hold]').first
        throttle.hover()
        page.mouse.down()
        try:
            live()
            wait('study.stats().power>.724')
        finally:
            page.mouse.up()
        click('Controls · H')
        page.keyboard.press('h')
        hold('ArrowRight', 'study.stats().bank>.01')
        hold('ArrowDown','study.stats().pitch>.005')
        hold('a','study.stats().yaw<-.01')
        click('Level wings')
        wait('study.stats().pitch===0')
        for button in controls.locator('[data-hold]').all():
            button.click(delay=100)
        click('Reset · R')
        wait('study.stats().bank===0 && study.stats().power===.72')
    elif key == 'glacier':
        slide(0, 8)
        expect(controls.locator('output')).to_contain_text('Wave at boat')
        slide(1, 1.4)
        click('Release slab')
        live()
        wait('Number(document.querySelector("#controls input").value)>1.32')
        loc('#pause').click()
        canvas.click()
        live()
    elif key == 'volcano':
        slide(0, 0.5)
        slide(1, 1.25)
        for action in ['Lightning','Erupt',None]:
            before = val('study.renderer.info.render.frame')
            if action:
                click(action)
            else:
                canvas.click()
            live()
            wait(f'study.renderer.info.render.frame>{before+1}')
            loc('#pause').click()
            live(False)
    elif key == 'starry':
        slide(0, 0.53)
        slide(1, 1.5)
        drag()
        click('Fly through')
        live()
        wait('Number(document.querySelector("#controls input").value)>.53')
        click('Return to canvas')
        expect(sliders.first).to_have_value('0')
    elif key == 'saturn':
        hold('ShiftLeft', 'study.stats().speed>108')
        live()
        hold('w','study.stats().throttle>.56')
        hold('d','study.stats().roll>.01')
        click('Reset · R')
        loc('#pause').click()
        page.keyboard.press('c')
        live()
        click('Track · T')
        wait('study.stats().selected>=0')
        for button in controls.locator('[data-hold]').all():
            button.click(delay=120)
        hold('ArrowLeft','study.stats().selected===-1')
        page.keyboard.press('r')
        wait('study.stats().left===384 && study.stats().speed===104')
    else:
        raise ValueError(key)
    advance()
    assert not errors, errors
    assert not loc('#status').inner_text()
    assert not val('!!study.renderer?.getContext().isContextLost()')
    print(key, 'controls passed', flush=True)


if __name__ == '__main__':
    failures = []
    with sync_playwright() as p:
        browser = p.chromium.launch(args=['--enable-gpu', '--enable-unsafe-swiftshader'])
        for key in sys.argv[1:] or [k for k in catalog if k not in ('offsite','seating','kyoto','asteroids')]:
            page = browser.new_page(viewport={'width': 1152, 'height': 800})
            try:
                check(page, key)
            except Exception:
                traceback.print_exc()
                failures.append(key)
            finally:
                page.close()
        browser.close()
    assert not failures, failures

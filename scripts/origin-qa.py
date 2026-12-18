"""Exercise the public, browser-only examples. No accounts, clipboard or paid jobs."""
from pathlib import Path
import argparse
import json
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('--base', default='http://127.0.0.1:4387')
parser.add_argument('--capture', type=Path)
args = parser.parse_args()
errors = []


def check(browser, width, height, reduce):
    page = browser.new_page(viewport=dict(width=width, height=height),
                            reduced_motion='reduce' if reduce else 'no-preference',
                            has_touch=width < 500)
    page.set_default_timeout(14000)
    page.on('pageerror', lambda e: errors.append(e.stack or str(e)))
    page.on('response', lambda r: errors.append([r.status, r.url])
            if r.status >= 400 and not r.url.endswith('/api/me') else None)
    page.on('request', lambda r: errors.append(r.method + ' ' + r.url)
            if r.method not in ('GET', 'HEAD', 'OPTIONS') else None)
    page.goto(args.base.rstrip('/') + '/#pipeline', wait_until='domcontentloaded', timeout=40000)
    q = page.locator
    page.evaluate('document.fonts.ready')
    page.mouse.move(2, 2)

    def move(sel):
        q(sel).evaluate("e=>e.scrollIntoView({behavior:'instant',block:'start'})")
        page.wait_for_timeout(240)
        assert page.evaluate('innerWidth >= document.documentElement.scrollWidth')

    def shot(sel, name):
        if not (reduce and args.capture):
            return
        args.capture.mkdir(parents=True, exist_ok=True)
        page.mouse.move(2, 2)
        page.wait_for_timeout(350)
        q(sel).screenshot(path=args.capture / f'{width}-{name}.png')

    def state(sel, js):
        page.wait_for_function("s=>{const v=document.querySelector(s);return " + js + "}", arg=sel)

    # Let Chrome finish the initial fragment scroll before any scripted scroll.
    page.wait_for_function("Math.abs(document.getElementById('pipeline').getBoundingClientRect().top) < 2", timeout=23000)
    assert page.evaluate('innerWidth >= document.documentElement.scrollWidth')
    movie = '.cut-main video'
    if not reduce:
        state(movie, '!v.paused && v.currentTime>.05')
        state('.cut-footer b', "v.textContent==='吊坠特写'")
        state(movie, 'v.ended')
        assert q('.cut-footer b').inner_text() == '佩戴收尾'
    else:
        assert q(movie).evaluate('v=>v.paused')
        shot('#pipeline', 'pipeline')
    # The film cuts at frames 32, 57, 79 and 106, at 24 fps.
    for frame, scene in ((32,2),(57,3),(79,4),(106,5)):
        for step, expected in ((-1, scene-1),(1, scene)):
            tick=round(frame*100/24)+step
            q('.cut-seek input').fill(str(tick))
            state(movie, f'v.readyState>=2 && !v.seeking && Math.abs(v.currentTime-{tick/100})<.03')
            assert q('.cut-slate span').inner_text() == f'0{expected} / 05'
    q('.cut-seek input').fill('294')
    state(movie, 'v.readyState>=2 && v.paused && Math.abs(v.currentTime-2.94)<.09')
    assert q('.cut-footer b').inner_text() == '日光静物'
    if width > 900:
        frame=q('.cut-frame[data-slot="1"]')
        page.wait_for_timeout(830 if not reduce else 150)
        frame.click()
        assert q('.cut-footer b').inner_text() == '色彩呼应'
    else:
        overlay=q('.cut-overlay').bounding_box()
        x,y=overlay['x']+100,overlay['y']+115
        page.mouse.move(x,y)
        page.mouse.down()
        page.mouse.move(x-54,y,steps=5)
        page.mouse.up()
        assert q('.cut-footer b').inner_text() == '色彩呼应'
    q('.cut-toggle').click()
    state(movie,'!v.paused')
    q('.cut-focus').click()
    state('.cut-dialog video', 'v.readyState>=2 && !v.paused')
    page.keyboard.press('Escape')
    state('.cut-dialog video', 'v.paused')
    print(width, reduce, 'timeline, playback, dialog OK', flush=True)

    move('#replicate')
    if not reduce:
        state('.plan-camera video','!v.paused && v.currentTime>0')
        state('.plan-scale',"v.textContent==='1:1'")
    shot('#replicate', 'replicate')
    for i, ratio in enumerate(('9:16', '1:1', '16:9')):
        q('[data-ratios] button').nth(i).click()
        for j, seconds in enumerate((5, 10, 15)):
            q('[data-seconds] button').nth(j).click()
            spec = json.loads(q('[data-copy]').get_attribute('data-copy'))
            assert spec == json.loads(q('.o-spec code').text_content())
            assert spec['intent']['ratios'] == [ratio] and spec['intent']['targetDurationSec'] == seconds
            assert sum(int(v.split()[0]) for v in q('.plan-strip small').all_text_contents()) == seconds
        state('.plan-camera', 'Math.abs(v.clientWidth/v.clientHeight-' + ratio.replace(':','/') + ')<.02')
    q('.plan-strip button').last.click()
    state('.plan-camera video','v.readyState>=2')
    move('#replicate')
    shot('#replicate', 'wide')
    q('.plan-open').click()
    assert '16:9' in q('.plan-summary').inner_text()
    q('.o-spec summary').click()
    assert q('.o-spec code').is_visible()
    page.keyboard.press('Escape')
    print(width, reduce, '9 plans, crop, input OK', flush=True)

    move('#compliance')
    shot('#compliance', 'compliance')
    state('.plan-camera video','v.paused')
    for i,n in enumerate((2,1,1,2)):
        q('.check-platform button').nth(i%3).click()
        assert q('.check-hits button').count()==n
    q('.check-hits button').last.click()
    assert q('.check-campaign em').text_content()=='最'
    q('.check-fix').click()
    assert q('.check-hits button').count()==0
    field=q('.check-field input')
    field.fill('<img>同款唯一')
    assert q('.check-campaign img').count()==0 and q('.check-hits button').count()==2
    field.fill('')
    assert q('.check-summary').inner_text().strip()=='试写一句文案'
    q('.check-reset').click()
    assert field.input_value()=='全网最低价格'
    q('.check-tabs button').last.click()
    move('#compliance')
    state('.check-film video','v.readyState>=2')
    shot('#compliance', 'frames')
    for i in (0, 1, 2, 3, 4):
        q('.sample-frames button').nth(i).click()
        state('.check-film video', f'v.readyState>=2 && Math.abs(v.currentTime-{.125+i*.65})<.05')
        assert q('.sample-tip').text_content().startswith('0'+str(i+1))
    q('.sample-frames button').first.click()
    q('.check-play').click()
    state('.check-film video', '!v.paused && v.currentTime>.15')
    q('.check-tabs button').first.click()
    state('.check-film video', 'v.paused')
    print(width, reduce, 'copy, platforms, 5 frames OK', errors, flush=True)
    page.close()
    assert not errors,errors


with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome', args=['--enable-unsafe-swiftshader'])
    for wh in [(1440,960,True),(390,844,True),(1280,800,False)]:
        check(browser,*wh)
    browser.close()


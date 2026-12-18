
import asyncio, json
from playwright.async_api import async_playwright

ARGS = ["--enable-unsafe-swiftshader", "--use-gl=angle", "--use-angle=swiftshader"]
BASE = "http://127.0.0.1:4178/"
HOME = BASE + "?csdebug=1"

async def main():
    results = {}
    async with async_playwright() as p:
        b = await p.chromium.launch(headless=True, args=ARGS)
        ctx = await b.new_context(viewport={"width":1440,"height":1000}, device_scale_factor=1)
        page = await ctx.new_page()
        errors=[]; failed=[]
        # /api/me 未登录时返回 401，Chrome 会把这次请求记成一条 console error；
        # 访客本来就没登录，这条是页面主动探测登录态造成的，不算页面错误。
        def on_console(m):
            text = m.text or ""
            if m.type != "error":
                return
            # 浏览器对 401/404 只给一句「Failed to load resource…」，不带 URL；
            # 这类网络噪声由下面的 4xx 清单单独统计，不进 errors。
            if "api/me" in text or text.startswith("Failed to load resource"):
                return
            errors.append(text)
        page.on("console", on_console)
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("requestfailed", lambda r: failed.append(r.url))
        await page.goto(HOME, wait_until="networkidle")
        await page.evaluate("document.querySelectorAll('img').forEach(i=>i.loading='eager')")
        await page.wait_for_timeout(1600)
        info = await page.evaluate("""() => {
          const anchors = [...document.querySelectorAll('a[href^="#"]')].map(a=>({href:a.getAttribute('href'), ok: !!document.querySelector(a.getAttribute('href'))}));
          const imgs = [...document.images].map(i=>({src:i.getAttribute('src'), ok:i.complete&&i.naturalWidth>0, alt: i.getAttribute('alt')}));
          const waves = document.querySelector('[data-waves]');
          const sections = [...document.querySelectorAll('section[id]')].map(s=>s.id);
          return {
            h1: document.querySelectorAll('h1').length,
            h2: document.querySelectorAll('h2').length,
            anchors, imgs,
            title: document.title,
            overflow: document.documentElement.scrollWidth - innerWidth,
            height: document.documentElement.scrollHeight,
            waveW: waves ? waves.width : 0,
            waveH: waves ? waves.height : 0,
            sections
          };
        }""")
        results["info"] = info
        results["errors"] = errors
        results["failed"] = failed

        # nav tone over the white hero
        results["nav_tone_top"] = await page.evaluate("({tone: document.querySelector('.nav').dataset.tone, body: document.body.dataset.navTone, heroBg: getComputedStyle(document.querySelector('.hero')).backgroundColor})")

        cards = await page.evaluate("""() => {
          const list = [...document.querySelectorAll('.hero__card')];
          return {count: list.length, revealed: list.filter(c=>c.classList.contains('is-in')).length};
        }""")
        results["hero_cards"] = cards
        heroBox = await (await page.query_selector(".hero--stage")).bounding_box()
        await page.mouse.move(heroBox["x"] + heroBox["width"] * 0.55, heroBox["y"] + 700)
        await page.wait_for_timeout(700)
        results["hero_tilt"] = await page.evaluate("""() => {
          const t = [...document.querySelectorAll('.hero__card')].map(c=>c.style.transform).filter(Boolean);
          return t.some(v => v && !v.includes('matrix(1, 0, 0, 1') && v !== '');
        }""")
        await page.mouse.move(10, 10)

        # contact sheet (second screen)
        await page.evaluate("document.querySelector('#gallery').scrollIntoView()")
        await page.wait_for_timeout(2600)
        results["gallery"] = await page.evaluate("""() => {
          const sec = document.querySelector('#gallery');
          const host = document.querySelector('[data-contact-sheet]');
          const cv = host ? host.querySelector('canvas') : null;
          const rect = sec.getBoundingClientRect();
          const hr = host.getBoundingClientRect();
          const st = host.querySelector('div');
          return {
            sectionHeight: Math.round(rect.height),
            viewport: innerHeight,
            hostWidth: Math.round(hr.width),
            hostHeight: Math.round(hr.height),
            canvas: cv ? [cv.width, cv.height] : null,
            fallback: host.dataset.fallback || null,
            children: host.children.length,
            overflowX: document.documentElement.scrollWidth - innerWidth,
            label: (sec.querySelector('.eyebrow') || {}).textContent,
            flowing: host.dataset.flowing || null
          };
        }""")
        results["gallery_debug"] = await page.evaluate("() => { const d = window.__csDebug ? window.__csDebug() : null; if (!d) return null; return {alpha1: d.cards.filter(c=>c.alpha>0.05).length, total: d.cards.length, open: d.openId}; }")
        await page.wait_for_timeout(1500)
        results["gallery_frames_advance"] = await page.evaluate("""async () => {
          const a = window.__csDebug().frames;
          await new Promise(r=>setTimeout(r, 800));
          const b = window.__csDebug().frames;
          return b - a;
        }""")

        # 02 工作台：七颗胶囊必须能真的切面板（活的前端示意，不是截图）
        await page.evaluate("document.querySelector('#workbench').scrollIntoView()")
        await page.wait_for_timeout(500)
        # Keep automatic scene changes from interrupting the manual pointer checks.
        play = page.locator(".vs-play")
        if await play.get_attribute("aria-label") == "暂停演示":
            await play.click()
        before = await page.evaluate("document.querySelector('[data-mock-title]').textContent.trim()")
        tabs = await page.query_selector_all("[data-wb-tab]")
        if tabs:
            await tabs[3].click()
            await page.wait_for_timeout(300)
        results["workbench_tabs"] = await page.evaluate("""() => {
          const on = [...document.querySelectorAll('[data-wb-tab]')].filter(t=>t.getAttribute('aria-selected')==='true');
          return {
            tabs: document.querySelectorAll('[data-wb-tab]').length,
            active: on.length,
            label: document.querySelector('[data-wb-label]').textContent.trim(),
            crumbs: document.querySelector('.wb__host').textContent.trim() + ' / ' + document.querySelector('[data-wb-label]').textContent.trim(),
            title: document.querySelector('[data-mock-title]').textContent.trim(),
            blocks: document.querySelector('[data-mock-body]').children.length,
            bg: getComputedStyle(document.querySelector('#workbench')).backgroundColor,
            navTone: document.querySelector('.nav').dataset.tone
          };
        }""")
        results["workbench_tabs"]["before"] = before
        # 标题栏跟随指针倾斜。商品图、按钮和画布等交互区域应当保持静止。
        card = await page.query_selector("[data-wb-tilt]")
        if card:
            await page.evaluate("document.querySelector('#workbench').scrollIntoView({behavior:'instant'})")
            await page.wait_for_timeout(500)
            cb = await page.locator(".wb__bar").bounding_box()
            await page.mouse.move(cb["x"] + cb["width"] * 0.3, cb["y"] + cb["height"] * 0.3)
            await page.mouse.move(cb["x"] + cb["width"] * 0.63, cb["y"] + cb["height"] * 0.5, steps=6)
            await page.wait_for_timeout(400)
            moved = await page.evaluate("getComputedStyle(document.querySelector('[data-wb-tilt]')).transform")
            await page.mouse.move(8, 8)
            await page.wait_for_function("""() => {
                const t = getComputedStyle(document.querySelector('[data-wb-tilt]')).transform;
                return t === 'none' || t === 'matrix(1, 0, 0, 1, 0, 0)';
            }""", timeout=4500)
            after = await page.evaluate("getComputedStyle(document.querySelector('[data-wb-tilt]')).transform")
            results["workbench_tilt"] = {"moved": moved != "none" and "matrix" in moved, "reset": after == "none" or after == "matrix(1, 0, 0, 1, 0, 0)", "value": moved[:60]}

        # 指针压在联系表上滚轮，必须能一路滚到底（旧 bundle 会劫持滚轮）
        await page.evaluate("document.querySelector('#gallery').scrollIntoView()")
        await page.wait_for_timeout(400)
        await page.mouse.move(720, 500)
        for _ in range(40):
            await page.mouse.wheel(0, 400)
            await page.wait_for_timeout(35)
        await page.wait_for_timeout(700)
        results["scroll_bottom"] = await page.evaluate("() => ({y: Math.round(scrollY), max: document.documentElement.scrollHeight - innerHeight})")

        await page.evaluate("document.querySelector('#compliance').scrollIntoView()")
        await page.wait_for_timeout(400)
        results["nav_current"] = await page.evaluate("document.querySelectorAll('[data-nav-link][aria-current=\"true\"]').length")

        await ctx.close()
        ctx = await b.new_context(viewport={"width":390,"height":844}, device_scale_factor=1)
        page = await ctx.new_page()
        await page.goto(BASE, wait_until="networkidle")
        await page.click("[data-menu-toggle]")
        await page.wait_for_timeout(200)
        results["mobile_menu"] = await page.evaluate("({expanded: document.querySelector('[data-menu-toggle]').getAttribute('aria-expanded'), hidden: document.querySelector('[data-mobile-menu]').hidden})")
        await page.keyboard.press("Escape")
        results["mobile_menu_after_esc"] = await page.evaluate("document.querySelector('[data-mobile-menu]').hidden")
        await ctx.close()

        ctx = await b.new_context(viewport={"width":1440,"height":1000}, device_scale_factor=1)
        page = await ctx.new_page()
        errs404=[]
        page.on("pageerror", lambda e: errs404.append(str(e)))
        resp = await page.goto(BASE + "404.html", wait_until="networkidle")
        results["notfound"] = {
          "status": resp.status if resp else None,
          "title": await page.inner_text("h1"),
          "code": await page.inner_text(".notfound__code"),
          "overflow": await page.evaluate("document.documentElement.scrollWidth - innerWidth")
        }
        results["notfound_errors"] = errs404[:5]
        await ctx.close()

        ctx = await b.new_context(viewport={"width":1440,"height":1000}, reduced_motion="reduce")
        page = await ctx.new_page()
        await page.goto(HOME, wait_until="networkidle")
        results["reduced"] = await page.evaluate("getComputedStyle(document.querySelector('[data-reveal]')).opacity")
        await page.evaluate("document.querySelector('#gallery').scrollIntoView()")
        await page.wait_for_timeout(1200)
        results["reduced_gallery"] = await page.evaluate("""async () => {
          const d0 = window.__csDebug();
          await new Promise(r=>setTimeout(r, 900));
          const d1 = window.__csDebug();
          return {frames: d1.frames - d0.frames, visibleCards: d1.cards.filter(c=>c.alpha>0.05).length};
        }""")
        await ctx.close()

        widths={}
        for w in [320,390,768,1024,1440,1920]:
            ctx = await b.new_context(viewport={"width":w,"height":900}, device_scale_factor=1)
            page = await ctx.new_page()
            await page.goto(BASE, wait_until="domcontentloaded")
            await page.wait_for_timeout(400)
            widths[w] = await page.evaluate("document.documentElement.scrollWidth - innerWidth")
            await ctx.close()
        results["widths"] = widths
        await b.close()
    open(r"D:\Projects\visionqa-official\scripts\qa.json","w",encoding="utf-8").write(json.dumps(results, indent=2, ensure_ascii=False))
    print(json.dumps({k: results[k] for k in ("errors","failed","gallery","gallery_debug","gallery_frames_advance","widths","nav_tone_top","scroll_bottom")}, indent=2, ensure_ascii=False))
asyncio.run(main())
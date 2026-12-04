
import asyncio, json
from playwright.async_api import async_playwright

async def main():
    results = {}
    async with async_playwright() as p:
        b = await p.chromium.launch(headless=True)
        ctx = await b.new_context(viewport={"width":1440,"height":1000}, device_scale_factor=1)
        page = await ctx.new_page()
        errors=[]; failed=[]
        page.on("console", lambda m: errors.append(m.text) if m.type in ("error",) else None)
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("requestfailed", lambda r: failed.append(r.url))
        await page.goto("http://127.0.0.1:4178/", wait_until="networkidle")
        await page.evaluate("document.querySelectorAll('img').forEach(i=>i.loading='eager')")
        await page.wait_for_timeout(1200)
        info = await page.evaluate("""() => {
          const anchors = [...document.querySelectorAll('a[href^="#"]')].map(a=>({href:a.getAttribute('href'), ok: !!document.querySelector(a.getAttribute('href'))}));
          const imgs = [...document.images].map(i=>({src:i.getAttribute('src'), ok:i.complete&&i.naturalWidth>0, alt: i.getAttribute('alt')}));
          return {
            h1: document.querySelectorAll('h1').length,
            h2: document.querySelectorAll('h2').length,
            anchors,
            imgs,
            title: document.title,
            desc: document.querySelector('meta[name=description]')?.content,
            overflow: document.documentElement.scrollWidth - innerWidth,
            height: document.documentElement.scrollHeight,
            navHeight: document.querySelector('.nav')?.getBoundingClientRect().height
          };
        }""")
        results["info"] = info
        results["errors"] = errors
        results["failed"] = failed
        # reel
        first = await page.inner_text("[data-reel-title]")
        await page.click("[data-reel-next]")
        await page.wait_for_timeout(650)
        second = await page.inner_text("[data-reel-title]")
        results["reel_next"] = {"first": first, "second": second}
        await page.evaluate("""() => { const el = [...document.querySelectorAll('[data-reel-card]')].find(e => e.dataset.title === '视觉评审'); el && el.click(); }""")
        await page.wait_for_timeout(650)
        results["reel_click"] = await page.inner_text("[data-reel-title]")
        await page.click("[data-reel-play]")
        await page.wait_for_timeout(150)
        results["reel_playing"] = await page.get_attribute("[data-reel-play]", "aria-pressed")
        await page.click("[data-reel-play]")
        results["reel_count"] = await page.inner_text("[data-reel-count]")
        # sheet tilt
        sheet = await page.query_selector("[data-sheet]")
        await sheet.scroll_into_view_if_needed()
        await page.wait_for_timeout(300)
        box = await sheet.bounding_box()
        await page.mouse.move(box["x"] + box["width"] * 0.7, box["y"] + box["height"] * 0.3)
        await page.wait_for_timeout(200)
        results["sheet_transform"] = await page.evaluate("document.querySelector('[data-sheet]').style.transform.length > 0")
        # active nav
        await page.evaluate("document.querySelector('#review').scrollIntoView()")
        await page.wait_for_timeout(400)
        results["nav_current"] = await page.evaluate("document.querySelectorAll('[data-nav-link][aria-current=\"true\"]').length")
        # mobile menu
        await ctx.close()
        ctx = await b.new_context(viewport={"width":390,"height":844}, device_scale_factor=1)
        page = await ctx.new_page()
        await page.goto("http://127.0.0.1:4178/", wait_until="networkidle")
        await page.click("[data-menu-toggle]")
        await page.wait_for_timeout(200)
        results["mobile_menu"] = await page.evaluate("({expanded: document.querySelector('[data-menu-toggle]').getAttribute('aria-expanded'), hidden: document.querySelector('[data-mobile-menu]').hidden})")
        await page.keyboard.press("Escape")
        results["mobile_menu_after_esc"] = await page.evaluate("document.querySelector('[data-mobile-menu]').hidden")
        await ctx.close()
        # 404 page
        ctx = await b.new_context(viewport={"width":1440,"height":1000}, device_scale_factor=1)
        page = await ctx.new_page()
        errs404=[]
        page.on("pageerror", lambda e: errs404.append(str(e)))
        await page.goto("http://127.0.0.1:4178/404.html", wait_until="networkidle")
        await page.wait_for_timeout(2200)
        results["notfound"] = await page.evaluate("""() => ({
          cards: document.querySelectorAll('.notfound__card').length,
          moved: [...document.querySelectorAll('.notfound__card')].filter(e => e.style.transform && !e.style.transform.includes('-9999')).length,
          title: document.querySelector('h1')?.innerText,
          overflow: document.documentElement.scrollWidth - innerWidth
        })""")
        results["notfound_errors"] = errs404[:5]
        await ctx.close()
        # reduced motion
        ctx = await b.new_context(viewport={"width":1440,"height":1000}, reduced_motion="reduce")
        page = await ctx.new_page()
        await page.goto("http://127.0.0.1:4178/", wait_until="networkidle")
        results["reduced"] = await page.evaluate("getComputedStyle(document.querySelector('[data-reveal]')).opacity")
        await ctx.close()
        # widths
        widths={}
        for w in [320,390,768,1024,1440,1920]:
            ctx = await b.new_context(viewport={"width":w,"height":900}, device_scale_factor=1)
            page = await ctx.new_page()
            await page.goto("http://127.0.0.1:4178/", wait_until="domcontentloaded")
            await page.wait_for_timeout(250)
            widths[w] = await page.evaluate("document.documentElement.scrollWidth - innerWidth")
            await ctx.close()
        results["widths"] = widths
        await b.close()
    open(r"D:\Projects\visionqa-official\scripts\qa.json","w",encoding="utf-8").write(json.dumps(results, indent=2, ensure_ascii=False))
    print("done")
asyncio.run(main())

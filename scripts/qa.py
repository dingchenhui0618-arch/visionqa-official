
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
        await page.wait_for_timeout(500)
        await page.evaluate("document.querySelectorAll('img').forEach(i=>i.loading='eager')")
        await page.wait_for_timeout(1000)
        info = await page.evaluate("""() => {
          const anchors = [...document.querySelectorAll('a[href^="#"]')].map(a=>({href:a.getAttribute('href'), ok: !!document.querySelector(a.getAttribute('href'))}));
          const imgs = [...document.images].map(i=>({src:i.getAttribute('src'), ok:i.complete&&i.naturalWidth>0, w:i.naturalWidth, h:i.naturalHeight, alt:i.getAttribute('alt')}));
          return {
            h1: document.querySelectorAll('h1').length,
            h2: document.querySelectorAll('h2').length,
            anchors,
            imgs,
            title: document.title,
            desc: document.querySelector('meta[name=description]')?.content,
            overflow: document.documentElement.scrollWidth - innerWidth,
            height: document.documentElement.scrollHeight
          };
        }""")
        results["info"] = info
        results["errors"] = errors
        results["failed"] = failed
        # workbench: tabs
        await page.click('[data-wb-tab="agent"]')
        await page.wait_for_timeout(200)
        results["wb_agent_visible"] = await page.is_visible('[data-wb-panel="agent"]')
        await page.click('[data-wb-tab="review"]')
        await page.wait_for_timeout(200)
        results["wb_review_visible"] = await page.is_visible('[data-wb-panel="review"]')
        results["wb_canvas_hidden"] = not await page.is_visible('[data-wb-panel="canvas"]')
        await page.click('[data-wb-tab="canvas"]')
        await page.wait_for_timeout(200)
        # board select
        await page.click('.wb__board--player', position={"x": 12, "y": 12})
        results["wb_side_title"] = await page.inner_text('[data-wb-side-title]')
        # zoom
        await page.click('[data-wb-zoom="1"]')
        await page.wait_for_timeout(700)
        results["wb_zoom"] = await page.inner_text('[data-wb-zoom-label]')
        # play
        await page.click('[data-wb-play]')
        await page.wait_for_timeout(200)
        results["wb_playing"] = await page.evaluate("document.querySelector('[data-wb-player]').classList.contains('is-playing')")
        await page.click('[data-wb-play]')
        # run steps
        before = await page.evaluate("document.querySelectorAll('[data-wb-steps] li[data-state=done]').length")
        await page.click('[data-wb-run]')
        await page.wait_for_timeout(1000)
        after = await page.evaluate("document.querySelectorAll('[data-wb-steps] li[data-state=done]').length")
        results["wb_steps"] = {"before": before, "after": after}
        # review notes ↔ marker
        await page.hover('.review-notes .note--block')
        await page.wait_for_timeout(200)
        results["marker_hot"] = await page.evaluate("document.querySelector('[data-marker=\"1\"]').classList.contains('is-hot')")
        # mobile menu
        await ctx.close()
        ctx = await b.new_context(viewport={"width":390,"height":844}, device_scale_factor=1)
        page = await ctx.new_page()
        await page.goto("http://127.0.0.1:4178/", wait_until="networkidle")
        await page.click("[data-menu-toggle]")
        await page.wait_for_timeout(200)
        results["mobile_menu"] = await page.evaluate("({expanded: document.querySelector('[data-menu-toggle]').getAttribute('aria-expanded'), hidden: document.querySelector('[data-mobile-menu]').hidden, open: document.querySelector('[data-mobile-menu]').dataset.open})")
        await page.keyboard.press("Escape")
        results["mobile_menu_after_esc"] = await page.evaluate("document.querySelector('[data-mobile-menu]').hidden")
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
            await page.wait_for_timeout(200)
            widths[w] = await page.evaluate("document.documentElement.scrollWidth - innerWidth")
            await ctx.close()
        results["widths"] = widths
        await b.close()
    open(r"D:\Projects\visionqa-official\scripts\qa.json","w",encoding="utf-8").write(json.dumps(results, indent=2, ensure_ascii=False))
    print("done")
asyncio.run(main())

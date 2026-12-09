
import asyncio, io
from playwright.async_api import async_playwright
from PIL import Image

# 默认 headless 的 ANGLE/SwiftShader 路径最快；显式指定 --use-angle=swiftshader 会慢 4 倍且截图偶发失败
ARGS = []
BASE = "http://127.0.0.1:4178/?csdebug=1"
OUT = r"D:\Projects\visionqa-official\docs"
FIXED = ".nav, .scroll-progress, .skip-link"

async def freeze_gallery(page):
    """把联系表按空格暂停（held），确认 WebGL 停止重绘后再截图。"""
    await page.evaluate("() => { const h=document.querySelector('[data-contact-sheet]'); if (h) h.focus(); }")
    await page.keyboard.press(" ")
    await page.mouse.move(8, 8)
    await page.wait_for_timeout(1200)
    for _ in range(3):
        a = await page.evaluate("() => window.__csDebug ? window.__csDebug().frames : -1")
        await page.wait_for_timeout(500)
        b = await page.evaluate("() => window.__csDebug ? window.__csDebug().frames : -1")
        if a == b or a < 0:
            return True
        await page.evaluate("() => document.querySelector('[data-contact-sheet]').focus()")
        await page.keyboard.press(" ")
        await page.mouse.move(8, 8)
        await page.wait_for_timeout(1000)
    return False

async def shot(page, path=None, timeout=45000, tries=3):
    """swiftshader 下偶发截图失败，重试即可。"""
    for i in range(tries):
        try:
            return await page.screenshot(path=path, timeout=timeout)
        except Exception:
            if i == tries - 1:
                raise
            await page.wait_for_timeout(1500)

async def scroll_through(page):
    await page.evaluate("""async () => {
      const step = Math.round(innerHeight * 0.8);
      for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
        window.scrollTo(0, y);
        await new Promise(r => setTimeout(r, 140));
      }
    }""")

async def full_page(page, path, width):
    """分屏截图后拼接：swiftshader 下整页一次性截图会失败。"""
    H = await page.evaluate("document.documentElement.scrollHeight")
    h = await page.evaluate("innerHeight")
    ys, y = [], 0
    if H <= h:
        ys = [0]
    else:
        while y + h < H:
            ys.append(y); y += h
        ys.append(H - h)
    imgs = []
    for i, y in enumerate(ys):
        await page.evaluate(f"window.scrollTo(0, {y})")
        await page.wait_for_timeout(320)
        if i == len(ys) - 1:
            # 最后一片：滚一下再回来，逼合成层重绘（页尾的 blur+mask 大字在 headless 下会被跳过）
            await page.evaluate(f"window.scrollTo(0, {max(0, y - 6)})")
            await page.wait_for_timeout(180)
            await page.evaluate(f"window.scrollTo(0, {y})")
            await page.wait_for_timeout(320)
        if i > 0:
            await page.evaluate(f"document.querySelectorAll('{FIXED}').forEach(e=>e.style.visibility='hidden')")
        sy = await page.evaluate("() => Math.round(window.scrollY)")
        buf = await shot(page, timeout=60000)
        imgs.append((sy, Image.open(io.BytesIO(buf)).convert("RGB")))
    H2 = await page.evaluate("document.documentElement.scrollHeight")
    out = Image.new("RGB", (width, H2))
    covered = 0
    for y, im in imgs:
        if y >= H2:
            continue
        if y >= covered:
            out.paste(im.crop((0, 0, width, min(h, H2 - y))), (0, y))
            covered = min(y + h, H)
        else:
            skip = covered - y
            out.paste(im.crop((0, skip, width, min(h, H2 - y))), (0, covered))
            covered = min(y + h, H)
    out.save(path)
    await page.evaluate(f"document.querySelectorAll('{FIXED}').forEach(e=>e.style.visibility='')")
    print("full-page", path.split("\\")[-1], out.size)

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(headless=True, args=ARGS)

        for w, h, name in [(1440, 1000, "desktop"), (1024, 900, "tablet"), (390, 844, "mobile")]:
            ctx = await b.new_context(viewport={"width": w, "height": h}, device_scale_factor=1)
            page = await ctx.new_page()
            errors = []
            page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
            page.on("pageerror", lambda e: errors.append(str(e)))
            await page.goto(BASE, wait_until="networkidle")
            await page.evaluate("document.querySelectorAll('img').forEach(i=>{i.loading='eager'})")
            # 工作台会自动轮换，截图时先按住（派发 pointerenter 暂停，不触发倾斜）
            await page.evaluate("document.querySelector('#workbench').dispatchEvent(new PointerEvent('pointerenter'))")
            await page.evaluate("document.querySelectorAll('[data-reveal]').forEach(e=>e.classList.add('is-revealed'))")
            await scroll_through(page)
            await page.wait_for_timeout(2400)
            await freeze_gallery(page)
            await full_page(page, rf"{OUT}\site-{name}.png", w)
            op = await page.evaluate("""() => [...document.querySelectorAll('[data-reveal]')].filter(e=>getComputedStyle(e).opacity!=='1').length""")
            print(name, "unrevealed", op, "errors", errors[:3])
            await ctx.close()

        ctx = await b.new_context(viewport={"width": 1440, "height": 1000}, device_scale_factor=1)
        page = await ctx.new_page()
        await page.goto(BASE, wait_until="networkidle")
        await page.evaluate("document.querySelectorAll('img').forEach(i=>{i.loading='eager'})")
        await page.evaluate("document.querySelector('#workbench').dispatchEvent(new PointerEvent('pointerenter'))")
        await page.wait_for_timeout(2600)
        await shot(page, path=rf"{OUT}\hero-workbench.png")
        await page.mouse.move(860, 820)
        await page.wait_for_timeout(1200)
        print("hero", await page.evaluate("({tone: document.querySelector('.nav').dataset.tone, bg: getComputedStyle(document.querySelector('.hero')).backgroundColor})"))

        await page.evaluate("document.querySelector('#gallery').scrollIntoView()")
        await page.wait_for_timeout(2600)
        await freeze_gallery(page)
        await shot(page, path=rf"{OUT}\gallery.png", timeout=60000)

        # 06 关于：字形变形是 WebGL，等它挂上 canvas 再截，避免截到降级态的第一个词
        await page.evaluate("document.querySelector('#about').scrollIntoView()")
        await page.wait_for_selector("#about canvas", timeout=15000)
        await page.wait_for_timeout(1800)
        await shot(page, path=rf"{OUT}\about.png", timeout=60000)
        print("about canvas", await page.evaluate("!!document.querySelector('#about canvas')"))
        await ctx.close()

        ctx = await b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2)
        page = await ctx.new_page()
        await page.goto(BASE, wait_until="networkidle")
        await page.wait_for_timeout(2400)
        await shot(page, path=rf"{OUT}\mobile-hero.png")
        await ctx.close()
        await b.close()
    print("ok")
asyncio.run(main())
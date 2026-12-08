
import asyncio, io, json
from playwright.async_api import async_playwright
from PIL import Image

BASE = "https://visionqa.dionysusding.cn/?csdebug=1"
OUT = r"D:\Projects\visionqa-official\docs"
FIXED = ".nav, .scroll-progress, .skip-link"

async def freeze_gallery(page):
    """"""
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
            covered = min(y + h, H2)
        else:
            skip = covered - y
            out.paste(im.crop((0, skip, width, min(h, H2 - y))), (0, covered))
            covered = min(y + h, H2)
    out.save(path)
    await page.evaluate(f"document.querySelectorAll('{FIXED}').forEach(e=>e.style.visibility='')")
    print("live-full", path.split("\\")[-1], out.size)

async def main():
    out = {}
    async with async_playwright() as p:
        b = await p.chromium.launch(headless=True)
        for w, h, name in [(1440, 1000, "live-desktop"), (390, 844, "live-mobile")]:
            ctx = await b.new_context(viewport={"width": w, "height": h}, device_scale_factor=1)
            page = await ctx.new_page()
            errors = []; failed = []
            page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.on("requestfailed", lambda r: failed.append(r.url))
            await page.goto(BASE, wait_until="networkidle", timeout=60000)
            await page.evaluate("document.querySelectorAll('img').forEach(i=>{i.loading='eager'})")
            await page.evaluate("document.querySelector('#workbench').dispatchEvent(new PointerEvent('pointerenter'))")
            await page.evaluate("document.querySelectorAll('[data-reveal]').forEach(e=>e.classList.add('is-revealed'))")
            hero = await page.evaluate("({tone: document.querySelector('.nav').dataset.tone, bg: getComputedStyle(document.querySelector('.hero')).backgroundColor})")
            await scroll_through(page)
            await page.wait_for_timeout(2600)
            await freeze_gallery(page)
            gal = await page.evaluate("""() => {
              const s = document.querySelector('#gallery'), host = document.querySelector('[data-contact-sheet]');
              const cv = host.querySelector('canvas');
              return {height: Math.round(s.getBoundingClientRect().height), canvas: cv ? [cv.width, cv.height] : null, fallback: host.dataset.fallback || null};
            }""")
            await full_page(page, rf"{OUT}\{name}.png", w)
            info = await page.evaluate("""() => ({
              title: document.title,
              overflow: document.documentElement.scrollWidth - innerWidth,
              unrevealed: [...document.querySelectorAll('[data-reveal]')].filter(e=>getComputedStyle(e).opacity!=='1').length,
              imgs: [...document.images].map(i=>({src: i.getAttribute('src'), ok: i.complete && i.naturalWidth > 0})),
              font: getComputedStyle(document.body).fontFamily,
              h1: document.querySelector('h1')?.innerText,
              scrollBottom: Math.round(scrollY) === document.documentElement.scrollHeight - innerHeight
            })""")
            out[name] = {"info": info, "hero": hero, "gallery": gal, "errors": errors[:5], "failed": failed[:5]}
            print(name, "overflow", info["overflow"], "unrevealed", info["unrevealed"], "imgs-ok", sum(1 for i in info["imgs"] if i["ok"]), "/", len(info["imgs"]), "errors", errors[:3], "failed", failed[:3])
            await ctx.close()
        await b.close()
    open(r"D:\Projects\visionqa-official\scripts\live-qa.json", "w", encoding="utf-8").write(json.dumps(out, indent=2, ensure_ascii=False))
    print("ok")
asyncio.run(main())
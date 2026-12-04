
import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(headless=True)
        for w,h,name in [(1440,1000,"desktop"),(1024,900,"tablet"),(390,844,"mobile")]:
            ctx = await b.new_context(viewport={"width":w,"height":h}, device_scale_factor=1)
            page = await ctx.new_page()
            errors=[]
            page.on("console", lambda m: errors.append(m.text) if m.type=="error" else None)
            page.on("pageerror", lambda e: errors.append(str(e)))
            await page.goto("http://127.0.0.1:4178/", wait_until="networkidle")
            await page.evaluate("document.querySelectorAll('img').forEach(i=>{i.loading='eager'})")
            await page.wait_for_timeout(600)
            await page.evaluate("document.querySelectorAll('[data-reveal]').forEach(e=>e.classList.add('is-revealed'))")
            # 滚一遍页面，触发 IntersectionObserver 与动效区物理落卡，再回到顶部截整页
            await page.evaluate("""async () => {
              const step = Math.round(innerHeight * 0.8);
              for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
                window.scrollTo(0, y);
                await new Promise(r => setTimeout(r, 120));
              }
            }""")
            await page.wait_for_timeout(2200)
            await page.evaluate("window.scrollTo(0, 0)")
            await page.wait_for_timeout(400)
            await page.screenshot(path=rf"D:\Projects\visionqa-official\docs\site-{name}.png", full_page=True)
            sw = await page.evaluate("document.documentElement.scrollWidth")
            op = await page.evaluate("""() => [...document.querySelectorAll('[data-reveal]')].filter(e=>getComputedStyle(e).opacity!=='1').length""")
            print(name, "overflow", sw-w, "unrevealed", op, "errors", errors[:3])
            await ctx.close()
        await b.close()
asyncio.run(main())

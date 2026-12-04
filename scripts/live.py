
import asyncio, json
from playwright.async_api import async_playwright
async def main():
    out={}
    async with async_playwright() as p:
        b = await p.chromium.launch(headless=True)
        for w,h,name in [(1440,1000,"live-desktop"),(390,844,"live-mobile")]:
            ctx = await b.new_context(viewport={"width":w,"height":h}, device_scale_factor=1)
            page = await ctx.new_page()
            errors=[]; failed=[]
            page.on("console", lambda m: errors.append(m.text) if m.type=="error" else None)
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.on("requestfailed", lambda r: failed.append(r.url))
            await page.goto("https://visionqa.dionysusding.cn/", wait_until="networkidle", timeout=45000)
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
            await page.screenshot(path=rf"D:\Projects\visionqa-official\docs\{name}.png", full_page=True)
            info = await page.evaluate("""() => ({
              title: document.title,
              overflow: document.documentElement.scrollWidth - innerWidth,
              unrevealed: [...document.querySelectorAll('[data-reveal]')].filter(e=>getComputedStyle(e).opacity!=='1').length,
              imgs: [...document.images].map(i=>({src:i.getAttribute('src'), ok:i.complete&&i.naturalWidth>0})),
              font: getComputedStyle(document.body).fontFamily,
              h1: document.querySelector('h1')?.innerText
            })""")
            out[name]={"info":info,"errors":errors[:5],"failed":failed[:5]}
            print(name, "overflow", info["overflow"], "unrevealed", info["unrevealed"], "errors", errors[:3])
            await ctx.close()
        await b.close()
    open(r"D:\Projects\visionqa-official\scripts\live-qa.json","w",encoding="utf-8").write(json.dumps(out,indent=2,ensure_ascii=False))
    print("ok")
asyncio.run(main())

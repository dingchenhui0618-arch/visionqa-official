
import asyncio, os
from playwright.async_api import async_playwright
from PIL import Image
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(headless=True)
        ctx=await b.new_context(viewport={"width":1440,"height":1000}, device_scale_factor=2)
        page=await ctx.new_page()
        await page.goto("http://127.0.0.1:4178/", wait_until="networkidle")
        await page.evaluate("document.querySelectorAll('[data-reveal]').forEach(e=>e.classList.add('is-revealed'))")
        await page.wait_for_timeout(900)
        el = await page.query_selector("[data-wb]")
        png = r"D:\Projects\visionqa-official\assets\img\og-workbench.png"
        await el.screenshot(path=png)
        await ctx.close(); await b.close()
    im=Image.open(png).convert("RGB")
    print("shot", im.size)
    im.save(r"D:\Projects\visionqa-official\assets\img\og-workbench.webp", "WEBP", quality=88, method=6)
    os.remove(png)
asyncio.run(main())

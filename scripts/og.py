
import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(headless=True)
        ctx = await b.new_context(viewport={"width":1200,"height":630}, device_scale_factor=1)
        page = await ctx.new_page()
        resp = await page.goto("http://127.0.0.1:4178/og.html", wait_until="networkidle")
        assert resp is not None and resp.status == 200, f"og.html status {resp.status if resp else 'none'}"
        await page.evaluate("document.fonts.ready")
        await page.wait_for_timeout(600)
        body = await page.evaluate("document.body.innerText")
        assert "not found" not in body.lower(), "served the 404 placeholder"
        await page.screenshot(path=r"D:\Projects\visionqa-official\og.png")
        print("og", await page.evaluate("document.documentElement.scrollWidth"), "x", await page.evaluate("document.documentElement.scrollHeight"))
        await b.close()
asyncio.run(main())

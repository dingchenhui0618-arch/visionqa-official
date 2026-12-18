"""Regression checks for the public workbench. Run against a local build only."""
import argparse
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright, expect


def check(browser, base, width, height, motion):
    page = browser.new_page(viewport={"width": width, "height": height}, reduced_motion=motion)
    page.set_default_timeout(6500)
    page.on("pageerror", lambda e: errors.append(e.stack or str(e)))
    page.on("console", lambda m: errors.append(m.text) if "Missing studio icon" in m.text else None)
    page.on("response", lambda r: errors.append(r.url) if r.status >= 400 and "/api/me" not in r.url else None)
    page.on("request", lambda r: errors.append(r.url) if r.method not in ["HEAD", "GET"] else None)
    page.goto(base + "/#workbench", wait_until="domcontentloaded")
    q = page.locator
    q(".vs-ready").wait_for()
    page.wait_for_timeout(1000)
    expect(q("[data-wb-tab]")).to_have_count(7)
    expect(q(".wb__dots i")).to_have_count(3)
    assert q(".wb__dots i").evaluate_all("ns => ns.map(n=>getComputedStyle(n).backgroundColor)") == [
        "rgb(255, 95, 87)", "rgb(254, 188, 46)", "rgb(40, 200, 64)"]
    if motion == "no-preference":
        q(".vs-play").click()
        expect(q(".vs-play")).to_have_attribute("aria-label", "播放演示")

    def tab(i):
        q(f'[data-tab="{i}"]').click()
        expect(q(f"#vs-page-{i}")).to_be_visible()
        expect(q(".vs-page:visible:not(.vs-leaving)")).to_have_count(1)
        expect(q("[data-wb-tab][aria-selected=true]")).to_have_count(1)
        if motion == "no-preference":
            page.wait_for_timeout(590)

    if width > 1200:
        q('[data-tab="3"]').hover()
        expect(q(".vs-preview")).to_be_visible()
        page.wait_for_function("document.querySelector('.vs-preview img').naturalWidth>0")
        page.mouse.move(50, 50)
        q("[data-wb-next]").click()
        expect(q("[data-wb-label]")).to_have_text("智能体接入")
        q("[data-wb-prev]").click()
        expect(q("[data-wb-label]")).to_have_text("爆款雷达")
        q(".wb__bar").dblclick()
        expect(q(".vs-theater")).to_be_visible()
        q("[data-tab='1']").focus()
        page.keyboard.press("ArrowRight")
        expect(q("[data-wb-label]")).to_have_text("快捷创作")
        page.keyboard.press("Escape")
        expect(q(".vs-theater")).to_be_hidden()

    tab(0)
    if q(".vd-back").is_visible():
        q(".vd-back").click()
    topic = q(".vd-words select")
    topic.select_option(label="精选作品")
    expect(q("[data-card]")).to_have_count(5)
    assert set(q("[data-card]").evaluate_all("cards => cards.map(c => c.dataset.ref)")) == {
        "wear", "skin", "gown", "coffee", "outdoor"}
    topic.select_option(label="珍珠项链")
    q(".vd-run").click()
    q("[data-site='1']").click()
    assert 0 < q("[data-card]").count() < 5
    q("[data-site='0']").click()
    q("[data-sort='3']").click()
    assert q("[data-card]").first.get_attribute("data-card") == "3"
    q("[data-card]").first.click()
    q("[data-shot='2']").click()
    expect(q(".vd-why")).to_contain_text("吊坠")
    q(".vd-room").click()
    expect(q(".vr-ask img")).to_have_attribute("src", "/assets/studio/gift.webp")
    q(".vr-pair").click()
    expect(q(".vr-pop")).to_contain_text("配对码")
    q(".vr-close").click()
    q(".vr-at").click()
    q("[data-mention='1']").click()
    expect(q(".vr-compose")).to_contain_text("@Codex")
    q(".vr-crab").click(click_count=3)
    expect(q(".vr-crab span")).to_be_visible()
    q(".vr-send").click()
    expect(q(".mk-confirm")).to_contain_text("确认生成")
    q(".mk-confirm").click()
    q(".mk-comparison").click()
    q(".mk-origin").click()
    expect(q(".mk-split img").last).to_have_attribute("src", "/assets/studio/gift.webp")
    q(".mk-split input").press("ArrowRight")
    expect(q(".mk-split input")).to_have_value("51")
    page.keyboard.press("Escape")
    expect(q(".mk-viewer:visible")).to_have_count(0)
    q(".mk-compose input").fill("请保留珠链长度")
    q(".mk-compose input").press("Enter")
    expect(q(".mk-request")).to_contain_text("珠链长度")

    wall = "/assets/img/works-wall-v2/"
    movie = q(".mk-movie video")
    video_mode = q(".mk-seg button").last

    def handoff(category, ref, src, keyword, *, video=False):
        tab(0)
        if q(".vd-back").is_visible():
            q(".vd-back").click()
        topic.select_option(label=category)
        card = q(f'[data-card][data-ref="{ref}"]')
        expect(card.locator("img")).to_have_attribute("src", src)
        card.click()
        q("[data-shot='2']").click()
        expect(q(".vd-why")).to_contain_text(keyword)
        q(".vd-room").click()
        expect(q(".vr-ask img")).to_have_attribute("src", src)
        expect(q(".vr-rooms [aria-pressed=true] img")).to_have_attribute("src", src)
        expect(q(".vr-draft small")).to_have_text("生视频" if video else "生图")
        draft = q(".vr-draft p").inner_text()
        assert draft.startswith("参考 @图1")
        q(".vr-send").click()
        expect(q("#vs-page-2")).to_be_visible()
        expect(q(".mk-quick")).to_have_attribute("data-example", ref)
        expect(q(".mk-ref button[aria-pressed=true] img")).to_have_attribute("src", src)
        expect(q(".mk-original img")).to_have_attribute("src", src)
        expect(q(".mk-request")).to_have_text(draft)
        expect(video_mode).to_have_attribute("aria-pressed", "true" if video else "false")

    def check_movie(filename):
        expect(movie).to_be_visible()
        expect(movie).to_have_attribute("src", wall + filename)
        expect(q(".mk-comparison")).to_be_hidden()
        q(".mk-confirm").click()
        page.wait_for_function("document.querySelector('.mk-movie video').currentTime > 0")
        expect(q(".mk-confirm")).to_contain_text("暂停样片")

    def check_pair(first, second):
        expect(q(".mk-confirm")).to_contain_text("确认生成")
        q(".mk-confirm").click()
        expect(q(".mk-foot span")).to_contain_text("作品对比")
        expect(q(".mk-shot:visible")).to_have_count(2)
        expect(q(".mk-shot img").first).to_have_attribute("src", first)
        expect(q(".mk-shot img").last).to_have_attribute("src", second)
        q(".mk-comparison").click()
        expect(q(".mk-split img").first).to_have_attribute("src", second)
        expect(q(".mk-split img").last).to_have_attribute("src", first)
        expect(q(".mk-origin")).to_be_hidden()
        page.keyboard.press("Escape")

    handoff("美妆人像", "skin", "/assets/origin/skin.webp", "肌理", video=True)
    check_movie("v13-skin.mp4")
    q(".mk-seg button").first.click()
    expect(movie).to_have_js_property("paused", True)
    check_pair(wall + "p05-beauty.webp", "/assets/origin/skin.webp")
    q(".mk-ref [data-example='blackdress']").click()
    expect(q(".mk-original img")).to_have_attribute("src", wall + "p07-blackdress.webp")
    check_pair(wall + "p07-blackdress.webp", wall + "p09-gown.webp")
    handoff("时尚穿搭", "gown", wall + "p09-gown.webp", "面料")
    check_pair(wall + "p07-blackdress.webp", wall + "p09-gown.webp")
    video_mode.click()
    check_movie("v15-ecom.mp4")
    for ref, filename, keyword in [("coffee", "p06-3.webp", "面板"), ("outdoor", "p06-4.webp", "车轮")]:
        handoff("家电与户外", ref, wall + filename, keyword)
        expect(movie).to_have_js_property("paused", True)
        assert movie.get_attribute("src") is None
        expect(video_mode).to_be_disabled()
        q(".mk-confirm").click()
        expect(q(".mk-shot:visible")).to_have_count(1)
        expect(q(".mk-shot:visible img")).to_have_attribute("src", wall + filename)
        expect(q(".mk-comparison")).to_be_hidden()
        expect(q(".mk-foot span")).to_contain_text("单图示例")
        q(".mk-shot:visible").click()
        expect(q(".mk-full img")).to_have_attribute("src", wall + filename)
        expect(q(".mk-compare")).to_have_count(0)
        page.keyboard.press("Escape")

    tab(3)
    expect(q(".mk-locks button")).to_have_count(4)
    q(".mk-looks button").nth(2).click()
    q(".mk-locks button").first.click()
    expect(q(".mk-locked small").first).to_have_text("3 / 4")
    q(".mk-preview").click()
    expect(q(".mk-plan")).to_be_visible()
    q(".mk-preview").click()
    expect(q(".mk-suite button")).to_have_count(3)
    q(".mk-suite button").last.click()
    expect(q(".mk-art img").first).to_have_attribute("src", "/assets/studio/macro.webp")
    for i in [2,3,4,1]:
        q(".mk-modes button").nth(i).click()
        expect(q(".mk-modes button").nth(i)).to_have_attribute("aria-pressed","true")
    assert q(".mk-frames").evaluate("n=>n.scrollHeight>n.clientHeight")
    q(".mk-modes button").first.click()
    expect(q(".mk-looks button").last).to_have_attribute("aria-pressed","true")
    tab(4)
    q('[data-cv="plus"]').click()
    expect(q(".cv-scale")).to_contain_text("110%")
    q('[data-cv="reset"]').click()
    q(".cv-n0 .cv-out").click()
    q(".cv-n2 .cv-in").click()
    expect(q(".cv-curve")).to_have_count(3)
    q('[data-cv="reset"]').click()
    expect(q(".cv-curve")).to_have_count(4)
    node=q(".cv-n0 .cv-media")
    node.scroll_into_view_if_needed()
    rect=node.bounding_box()
    x,y=rect['x']+rect['width']/2,rect['y']+rect['height']/2
    page.mouse.move(x,y)
    page.mouse.down()
    page.mouse.move(x+26,y+18,steps=5)
    page.mouse.up()
    page.wait_for_timeout(280)
    assert abs(node.bounding_box()['x']-rect['x']-26)<5
    q(".cv-n4 .cv-media").dblclick()
    expect(q(".cv-focus")).to_be_visible()
    page.wait_for_function("document.querySelector('.cv-focus video').currentTime>0")
    page.keyboard.press("Escape")
    expect(q(".cv-focus")).to_be_hidden()
    tab(5)
    q('[data-market="1"]').click()
    expect(q("[data-hit]")).to_have_count(1)
    q('[data-market="0"]').click()
    expect(q("[data-hit]")).to_have_count(2)
    q(".vsr-next").click()
    expect(q(".vsr-report")).to_contain_text("修改示例")
    q(".vsr-next").click()
    expect(q(".vsr-report")).to_contain_text("命中 0")
    tab(6)
    for i in range(5):
        q(f'[data-signal="{i}"]').click()
        expect(q(f'[data-signal="{i}"]')).to_have_attribute("aria-pressed","true")
    for i,n in enumerate([7,14,30]):
        q(f'[data-period="{i}"]').click()
        expect(q("[data-day]")).to_have_count(n)
    q('[data-signal="0"]').click()
    q("[data-post]").first.hover()
    q('[data-day="5"]').click()
    expect(q("[data-post]")).to_have_count(1)
    q(".vsi-insight").click()
    q(".vsi-make").click()
    expect(q(".mk-brief")).to_contain_text("同系列")
    page.evaluate("for(let n=0;n<21;n++)document.querySelector('[data-tab=\"'+n%7+'\"]').click()")
    page.wait_for_timeout(850)
    expect(q(".vs-page:visible")).to_have_count(1)
    expect(q(".vs-transfer,.vs-leaving,.vs-sheet")).to_have_count(0)
    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
    assert not errors, errors
    print("PASS",width,height,motion,flush=True)
    page.close()


if __name__ == "__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("--base",default="http://127.0.0.1:4178")
    args=parser.parse_args()
    assert urlsplit(args.base).hostname in {"localhost","127.0.0.1"}
    errors=[]
    with sync_playwright() as pw:
        browser=pw.chromium.launch(args=["--enable-unsafe-swiftshader"])
        for dimensions in [(1440,960,"no-preference"),(390,844,"reduce"),(1280,720,"reduce")]:
            check(browser,args.base.rstrip("/"),*dimensions)
        browser.close()

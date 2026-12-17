"""A shared position must never replace a ten-position challenge."""
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright

base = sys.argv[1] if len(sys.argv)>1 else Path("docs/index.html").resolve().as_uri()
with sync_playwright() as w:
    browser = w.chromium.launch(channel="msedge")
    p = browser.new_page(viewport={"width":390,"height":844},device_scale_factor=.55)
    p.set_default_timeout(5000)
    p.goto(base+"#duel-31")
    deck = p.evaluate("run.ids")
    assert len(deck)==10
    p.click("#take")
    p.click("#next")
    p.wait_for_function("run.at === 1")
    p.goto(base+"#p-31")
    p.wait_for_function("run.ids.length === 1")
    assert p.evaluate("run.ids")==[31]
    p.go_back()
    p.wait_for_timeout(250)
    assert p.evaluate("run.ids")==deck, "Single position replaced challenge"
    assert p.evaluate("run.at")==1
    p.go_forward()
    p.wait_for_function("run.ids.length===1")
    p.reload()
    p.goto(base+"#duel-31")
    p.wait_for_function("run.at===1")
    assert p.evaluate("run.ids")==deck
    if "--inspect" in sys.argv:
        for width in [390,1280]:
            p.set_viewport_size({"width":width,"height":844})
            p.wait_for_timeout(450)
            p.screenshot(path=f"../ops/duel{width}.png")
    browser.close()
    print("PASS single position, matching seed, back, forward, reload and challenge progress")

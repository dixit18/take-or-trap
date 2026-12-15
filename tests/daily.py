"""Check that a recipient in another time zone gets the sender's actual daily."""
from pathlib import Path
from playwright.sync_api import sync_playwright

url = Path("docs/index.html").resolve().as_uri()
with sync_playwright() as pw:
    browser = pw.chromium.launch(channel="msedge")
    sender = browser.new_page(timezone_id="Asia/Kolkata")
    recipient = browser.new_page(timezone_id="America/Los_Angeles")
    for tab in (sender, recipient):
        tab.clock.set_fixed_time("2026-12-15T01:00:00Z")
        tab.goto(url + "#daily")
    original = sender.evaluate("run.ids")
    local = recipient.evaluate("run.ids")
    assert original != local
    recipient.click("#take")
    recipient.click("#replay")
    recipient.click("#next")
    sender.evaluate("""async () => {
      data.sound=false
      for (let i=0;i<10;i++) {
        choose(true); $('replay').click(); $('next').click()
      }
      window.share = (_, link) => window.sent = link
      $('share').click()
    }""")
    link = sender.evaluate("window.sent")
    print("Shared route", link)
    recipient.goto(url + "#" + link)
    recipient.wait_for_function("run.ids.join() === " + repr(",".join(map(str, original))), timeout=1800)
    recipient.reload()
    assert recipient.evaluate("run.ids") == original
    recipient.goto(url + "#daily")
    recipient.wait_for_function("run.at === 1", timeout=1800)
    assert recipient.evaluate("run.ids") == local
    print("Matched ten positions and preserved local progress")
    browser.close()

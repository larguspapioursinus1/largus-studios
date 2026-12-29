"""Checks the public Largus' Cohors page: roster, answers, letters, saving, and no private links."""
import functools, http.server, os, threading
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
SOURCE = (ROOT / "cohors" / "index.html").read_text(encoding="utf-8")
assert "claude.ai/artifact" not in SOURCE and "googleapis" not in SOURCE and "@gmail.com" not in SOURCE


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(ROOT)))
threading.Thread(target=server.serve_forever, daemon=True).start()
base = f"http://127.0.0.1:{server.server_port}/"
url = base + "cohors/"

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.environ.get("CHROME") or None, args=["--no-sandbox"])
    for width, height in ((1280, 800), (360, 740)):
        page = browser.new_context(viewport={"width": width, "height": height}).new_page()
        errors, outside = [], []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("request", lambda r: None if r.url.startswith((base, "data:", "blob:")) else outside.append(r.url))
        page.goto(url)

        def ask(text):
            page.evaluate("location.hash = 'talk'")
            page.wait_for_timeout(50)
            page.fill("#tin", text)
            page.press("#tin", "Enter")
            page.wait_for_timeout(80)
            return page.inner_text("#cap")

        assert "one voice for 26 bots in 7 teams" in ask("Who are the bots?")
        assert "bookkeeper" in ask("What does Polder do?")
        assert "30 days" in ask("They never answered my request")
        assert "30 days" in ask("What is the deadline for a request?")
        assert "do not have to say why" in ask("How do I ask for records?")
        assert "closed on 16 November" in ask("Can I still apply for the hurricane grant?")
        assert "not on this website" in ask("Build a website")
        assert "not on this website" in ask("Teach me chess")

        page.evaluate("location.hash = 'help'")
        page.wait_for_timeout(50)
        assert page.locator("#roster li").count() == 26
        assert page.locator("#roster a[target=_blank]").count() == 18

        page.evaluate("location.hash = 'records'")
        page.fill("#name", "Test Person")
        assert page.inner_text("#letter").count("Test Person") == 1
        page.click("#f .main")
        page.reload()
        page.wait_for_timeout(200)
        assert page.locator(".case").count() == 1, "the case was not saved"

        for view in ("talk", "help", "library", "records", "grants"):
            page.evaluate(f"location.hash = '{view}'")
            page.wait_for_timeout(50)
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), view
        assert not errors, errors
        assert not outside, outside
        print("passed at", width)
        page.close()
    browser.close()

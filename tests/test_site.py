"""Checks the public website version: it opens, saves, downloads and explains the missing AI."""
import functools, http.server, os, threading
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(ROOT)))
threading.Thread(target=server.serve_forever, daemon=True).start()
url = f"http://127.0.0.1:{server.server_port}/"
PAGE = b'<!DOCTYPE html><html lang="nl"><head><title>Test</title></head><body><header></header><main><h1>Hallo</h1></main></body></html>'

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.environ.get("CHROME") or None, args=["--no-sandbox"])
    for width, height in ((1280, 800), (360, 740)):
        page = browser.new_page(viewport={"width": width, "height": height})
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.route("**/*", lambda r: r.continue_() if r.request.url.startswith(url) else r.abort())
        page.goto(url)
        assert page.is_visible("#outside")
        page.click("#t-team")
        for name in ("name", "goal", "topic"):
            page.fill(f"#t-f-{name}", "Test")
        page.click("#torders")
        assert "inside Claude" in page.inner_text("#msgt")
        page.wait_for_timeout(300)
        page.reload()
        page.wait_for_timeout(300)
        page.click("#t-team")
        assert page.input_value("#t-f-goal") == "Test", "the brief was not saved"
        page.click("#t-out")
        page.set_input_files("#jin", [{"name": "index.html", "mimeType": "text/html", "buffer": PAGE}])
        page.wait_for_selector("#jbox:not([hidden])")
        with page.expect_download() as download:
            page.click("#jsave")
        assert download.value.suggested_filename == "index.html"
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        assert not errors, errors
        print("passed at", width)
        page.close()
    browser.close()

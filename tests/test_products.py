"""Checks the products page, the three ways Largus speaks, and that every link and recording exists."""
import functools, http.server, json, os, threading
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent / "hosts"


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(ROOT)))
threading.Thread(target=server.serve_forever, daemon=True).start()
url = f"http://127.0.0.1:{server.server_port}/"

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.environ.get("CHROME") or None, args=["--no-sandbox", "--autoplay-policy=no-user-gesture-required"])
    for width in (1280, 360):
        page = browser.new_page(viewport={"width": width, "height": 780})
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        fits = lambda: page.evaluate("document.documentElement.scrollWidth <= innerWidth")

        page.goto(url + "products.html")
        assert fits(), f"products is too wide at {width}"
        for h in sorted(set(page.eval_on_selector_all("a[href]", "l => l.map(a => a.href)"))):
            if h.startswith(url):
                assert page.request.get(h).status == 200, f"broken link: {h}"
                target = h.split("team.html#")
                if len(target) == 2:
                    other = browser.new_page(viewport={"width": width, "height": 780})
                    other.goto(h)
                    assert other.inner_text("#h") != "The team", f"no such member: {h}"
                    other.close()
        page.fill("#s", "complaint")
        assert page.is_visible("text=Answer a complaint") and not page.is_visible("text=Make a storyboard")
        page.fill("#s", "zebra")
        assert page.is_visible("#none")
        page.fill("#s", "")
        assert page.is_visible("text=Make a storyboard") and not page.is_visible("#none")

        page.goto(url)
        assert page.is_visible("#top nav a[href='products.html']") or page.evaluate("document.getElementById('hi').open")
        heard = {}
        for style in ("butler", "easy", "street"):
            page.click(f"#histyle [data-style={style}]")
            page.wait_for_timeout(300)
            assert page.get_attribute(f"#talkstyle [data-style={style}]", "aria-pressed") == "true"
            heard[style] = page.evaluate("LargusVoice.text('hello')")
            missing = page.evaluate("""async () => { const bad = []; for (const k in WORDS) { if (k === 'example-cap') continue; const r = await fetch(LargusVoice.url(k), { method: 'HEAD' }); if (!r.ok) bad.push(LargusVoice.url(k)); let n = 0; for (let s = 0; s < 40; s += .05) n += LargusVoice.level(k, s); if (!n) bad.push('no waves for ' + k); } return bad; }""")
            assert not missing, missing
        assert len(set(heard.values())) == 3
        page.click("#yes")
        page.wait_for_timeout(500)
        assert "My pleasure" in page.inner_text("#cap")
        page.click("#talkstyle [data-style=butler]")
        assert "I shall ask you something" in page.inner_text("#cap")
        assert fits()
        page.goto(url + "community.html")
        assert page.evaluate("LargusVoice.style") == "butler"
        page.goto(url + "?mine")
        page.wait_for_timeout(600)
        assert page.evaluate("document.getElementById('ask').open")
        assert not errors, errors
        print("passed at", width)
    browser.close()

"""Jack of all trades: a visitor makes a CV and a letter, downloads them, and asks about the law. Needs playwright, python-docx and pdftotext."""
import functools, http.server, json, os, re, subprocess, sys, tempfile, threading
from pathlib import Path
import docx
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent / "hosts"
SHOTS = Path(sys.argv[1]) if len(sys.argv) > 1 else None


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(ROOT)))
threading.Thread(target=server.serve_forever, daemon=True).start()
url = f"http://127.0.0.1:{server.server_port}/"
# a made-up person, only for this test
YOU = {"name": "test person", "title": "line cook", "phone": "000 000 0000", "email": "test@example.com", "town": "ocho rios, jamaica", "about": "i cook for groups, and I stay calm", "skills": "cooking, food safety; driving", "langs": "English, Patois", "papers": "Food Handler’s Permit"}
JOB = {"what": "cook", "where": "eBay Café & Grill", "from": "march 2021", "to": "now", "did": "made lunch for 60 people\n- ordered stock"}
ASKS = {"I need a CV": "#name", "my boss fired me without notice": "2 weeks, if", "landlord want to put me out": "must state the reason", "the phone I bought is broken": "defective", "police arrest my son": "Legal Aid Council", "how do i register my business name": "14 days", "I need more customers": "team.html#legatus", "what is the capital of France": "Email my question", "someone is going to shoot me": "119"}

with sync_playwright() as p, tempfile.TemporaryDirectory() as tmp:
    browser = p.chromium.launch(executable_path=os.environ.get("CHROME") or None, args=["--no-sandbox"])
    for width in (1280, 360):
        ctx = browser.new_context(viewport={"width": width, "height": 800}, accept_downloads=True, locale="en-JM", bypass_csp=False)
        page = ctx.new_page(); errors = []; outside = []
        page.on("pageerror", lambda e: errors.append(str(e))); page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
        page.on("request", lambda r: outside.append(r.url) if not r.url.startswith((url, "blob:", "data:")) else None)
        page.goto(url + "jack.html"); page.wait_for_selector("html.ready")
        fits = lambda: page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        assert fits() and page.input_value("#paper") == "Letter"
        if SHOTS: page.screenshot(path=str(SHOTS / f"jack-{width}-top.png"))
        page.click('#cv [data-out="pdf"]'); assert "name first" in page.inner_text("#cv [data-msg]")
        for k, v in YOU.items(): page.fill("#" + k, v)
        for k, v in JOB.items(): page.fill(f"#jobs [data-f={k}]", v)
        cv = page.inner_text("#cvp")
        for want in ("Test Person", "Line cook", "Ocho Rios, Jamaica", "eBay Café & Grill", "March 2021 – now", "Made lunch for 60 people", "Ordered stock", "Food safety", "I cook for groups, and I stay calm."): assert want in cv, (want, cv)
        assert "References" not in cv and "School" not in cv, "an empty part must not show"
        assert "complete" in page.inner_text("#tips")
        # the downloads can be opened and hold the same words
        for kind in ("pdf", "docx"):
            with page.expect_download() as d: page.click(f'#cv [data-out="{kind}"]')
            assert d.value.suggested_filename == "Test-Person-CV." + kind; f = Path(tmp) / f"{width}.{kind}"; d.value.save_as(f)
            text = subprocess.run(["pdftotext", "-layout", f, "-"], capture_output=True, text=True, check=True).stdout if kind == "pdf" else "\n".join(x.text for x in docx.Document(f).paragraphs)
            for want in ("Test Person", "eBay Café & Grill", "March 2021 – now", "Made lunch for 60 people", "Food Handler’s Permit"): assert want in text, (kind, want, text)
            if SHOTS: f.rename(SHOTS / f"cv-{width}.{kind}")
        # a long CV goes over several pages and loses nothing
        long = page.evaluate("""async () => { const b = [['name', 'N'], ...Array.from({ length: 60 }, (_, i) => [['row', 'Job ' + i + ' ' + 'long '.repeat(i % 30), '2001 – 2002'], ['li', 'line' + i + ' ' + 'word '.repeat(40)], ['li', 'x'.repeat(300)]]).flat()]; return [...new Uint8Array(await JACK_PRESS.pdf(b, { paper: 'A4' }).arrayBuffer())]; }""")
        f = Path(tmp) / "long.pdf"; f.write_bytes(bytes(long)); text = subprocess.run(["pdftotext", f, "-"], capture_output=True, text=True, check=True); assert not text.stderr and all(f"line{i} " in text.stdout for i in range(60)) and text.stdout.count("\f") > 3
        # letters that the PDF does not have open the print window
        page.evaluate("window.print = () => { window.printed = 1; }"); page.fill("#name", "Дмитрий Test"); page.click('#cv [data-out="pdf"]'); page.wait_for_function("window.printed"); page.fill("#name", YOU["name"])
        # the letter
        page.click('#letter [data-out="pdf"]'); assert "First tell" in page.inner_text("#letter [data-msg]")
        page.fill("#co", "Harbour Kitchen"); page.fill("#why", "I like your food"); page.fill("#start", "right away")
        let = page.inner_text("#lep")
        for want in ("Dear team of Harbour Kitchen,", "I would like to work at Harbour Kitchen as line cook.", "I like your food.", "I work as cook at eBay Café & Grill.", "I can start right away.", "Test Person"): assert want in let, (want, let)
        with page.expect_download() as d: page.click('#letter [data-out="docx"]')
        assert d.value.suggested_filename == "Test-Person-letter.docx"
        if SHOTS: page.screenshot(path=str(SHOTS / f"jack-{width}-full.png"), full_page=True)
        # nothing is kept, unless the box is ticked
        assert page.evaluate("localStorage.length") == 0
        page.check("#keep"); page.reload(); page.wait_for_selector("html.ready"); assert page.input_value("#name") == YOU["name"] and "eBay" in page.inner_text("#cvp")
        page.click("#addjob"); assert page.locator("#jobs .item").count() == 2
        page.click("#wipe"); page.click("#wipe"); assert page.evaluate("localStorage.length") == 0 and page.input_value("#name") == ""
        # Jack finds the right answer
        for ask, want in ASKS.items():
            page.fill("#need", ask); page.click("#ask .btn")
            if want[0] == "#": assert page.evaluate("'#' + document.activeElement.id") == want, ask
            else: assert want in page.inner_html("#answer") + page.inner_text("#say"), (ask, want, page.inner_text("#answer"))
            assert fits(), ask
        if SHOTS: page.fill("#need", "my boss fired me without notice"); page.click("#ask .btn"); page.screenshot(path=str(SHOTS / f"jack-{width}-law.png"))
        # his voice: three ways, and he reads only when asked; the address #law opens the law
        page.evaluate("window.heard = []; LargusVoice.say = t => { heard.push(t); return new Promise(r => setTimeout(r, 300)); }; 0")
        page.fill("#need", "my boss fired me without notice"); page.click("#ask .btn"); assert page.evaluate("heard.length") == 0
        read = page.locator("#answer button", has_text="Read it to me").first; read.click(); assert page.locator("#answer button", has_text="Stop").count() == 1 and "2 weeks" in page.evaluate("heard[0]")
        page.locator("#answer button", has_text="Read it to me").first.wait_for(); page.click('.styles [data-style="street"]'); assert page.evaluate("LargusVoice.style") == "street" and page.evaluate("heard.length") == 2
        page.evaluate("location.hash = 'law'"); page.wait_for_function("document.activeElement.id === 'lah'"); assert fits()
        # each law entry has all its parts, and its own question finds it
        bad = page.evaluate("JACK_LAW.list.filter(e => !(e.a && e.s && /^https:/.test(e.l[1]) && JACK_LAW.offices[e.o] && JACK_LAW.find(e.q).includes(e))).map(e => e.id)"); assert not bad, bad
        team = (ROOT / "team-data.js").read_text()
        for k in page.evaluate("[...document.querySelectorAll('a[href^=\"team.html#\"]')].map(a => a.hash.slice(1))"): assert re.search(rf"\b{k}: ?{{", team), k
        # every field has a name, no id is used twice
        assert page.evaluate("[...document.querySelectorAll('input,textarea,select')].every(e => e.labels?.length || e.getAttribute('aria-label')) && new Set([...document.querySelectorAll('[id]')].map(e => e.id)).size === document.querySelectorAll('[id]').length")
        assert not errors and not outside, (errors, outside); ctx.close()
    browser.close()
print("Jack works: CV, letter, downloads, law and the way to the team, at 1280 and 360 px")

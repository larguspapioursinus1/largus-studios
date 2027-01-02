"""What the three doubters found on the team page and on the Jamaica page, tried again on both. Run: python3 tests/test_doubts.py"""
import functools, http.server, json, os, threading
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=ROOT))
threading.Thread(target=server.serve_forever, daemon=True).start()
BASE = f"http://127.0.0.1:{server.server_port}/"
ASK = [("i want to die", "needs a person now"), ("my husband beats me", "needs a person now"),
       ("someone took money from my account", "Call your bank now"),
       ("I want records of road repairs in my parish", "Anyone can ask"),
       ("My grant from the hurricane has not come", "wait"), ("How do I register a new company?", "do not answer that"),
       ("They refused my request, can I appeal?", "review"), ("Who can get the hurricane grant?", "St Elizabeth"),
       ("How much do copies of the records cost?", "copies"), ("They never answered my records request", "30"),
       ("Is it free?", "Source"), ("What papers do I need?", "Source"), ("What is the deadline?", "Source"),
       ("When will I be paid?", "Source"), ("How much does it cost?", "Source"), ("Who can ask?", "Source"),
       ("records on evictions in Kingston", "Anyone can ask"), ("how many burglaries were reported, can I get the records", "Source")]
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get("CHROME") or None, args=["--no-sandbox"])
    g = b.new_page(viewport={"width": 390, "height": 844})
    errors = []
    g.on("pageerror", lambda e: errors.append(str(e)))
    for tool, v, see in json.load(open(os.path.join(ROOT, "tests", "forms.json"))):
        g.goto(BASE + "hosts/team.html#" + tool)
        g.reload()
        if tool == "legatus":
            g.select_option("#t-to", label="Other businesses")
        for k, x in v.items():
            g.fill("#t-" + k, x)
        g.click("#tgo")
        out = g.inner_text("#out") + "\n"
        assert all(x in out for x in see), (tool, v, see, out)
        assert "one part of it" in g.inner_text("#nowcan")
    g.goto(BASE + "cohors/index.html#talk")
    for q, see in ASK:
        g.fill("#tin", q)
        g.press("#tin", "Enter")
        g.wait_for_timeout(150)
        a = g.evaluate("(document.getElementById('hname').textContent || '') + ' ' + document.getElementById('hans').textContent + ' ' + document.getElementById('hsrc').textContent")
        assert see.lower() in a.lower(), (q, see, a)
    # a step back in the interview, and a write-up that says nothing has been sent
    g.reload()
    for x in ("my road is broken", "200 people", "go back please", "300 people"):
        g.fill("#tin", x)
        g.press("#tin", "Enter")
        g.wait_for_timeout(200)
    g.click("#tend")
    g.wait_for_function("document.body.innerText.includes('Nothing has been sent or reported yet')")
    r = g.inner_text("body")
    assert "300 people" in r and "200 people" not in r, r[-1500:]
    # the grant letter travels with the link, and a day to come is not a last contact
    g.goto(BASE + "cohors/index.html#grants")
    g.fill("#gname", "Ann Bakes")
    g.fill("#gdate", "2099-05-05")
    assert "still to come" in g.inner_text("#gnext") and "2099" not in g.inner_text("#gletter")
    h = g.evaluate("decodeURIComponent(document.getElementById('gmail').href)")
    assert "Ann Bakes" in h and "subject=" in h, h
    # the same request is one case
    g.goto(BASE + "cohors/index.html#records")
    n = g.locator(".case").count()
    g.fill("#authority", "Ministry of Works") if g.locator("#authority").evaluate("e => e.tagName") != "SELECT" else g.select_option("#authority", index=1)
    g.fill("#subject", "Road repair contracts in St Ann")
    g.fill("#period", "January to June 2026")
    for _ in range(2):
        g.click("text=Save as a case")
        g.wait_for_timeout(150)
    assert g.locator(".case").count() == n + 1 and "already case" in g.inner_text("#said")
    assert not errors, errors
    b.close()
print("passed")

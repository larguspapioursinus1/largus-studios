"""Checks the Team pages: every choice opens a working landing page, and each tool gives the right answer."""
import functools, http.server, os, re, threading
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent / "hosts"


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(ROOT)))
threading.Thread(target=server.serve_forever, daemon=True).start()
url = f"http://127.0.0.1:{server.server_port}/"
BAD_PAGE = "<!DOCTYPE html><html><head><title>x</title></head><body><h1>A</h1><h1>B</h1><img src=a.png><a href='#no'>x</a><p>We are the best</p><script>window.hacked=1</script></body></html>"
# member: (answers, what must be in the result)
CASES = {
    "ceo": ({"t1": "Post on Instagram", "h1": "2", "m1": "20", "t2": "Call three guests.", "h2": "1", "m2": "300"}, ["Do this first: Call three guests.\n", "300 for each hour"]),
    "scout": ({"what": "Guesthouse & bar", "where": "Ocho Rios, Jamaica"}, ["I understood: this is your business", "guesthouse & bar, in Ocho Rios, Jamaica", "Which licence", "TPDCo"]),
    "legatus": ({"them": "Hibiscus", "saw": "I could not find a price", "offer": "A one-page website", "me": "Jawad"}, ["noticed that I could not find a price.", "I offer a one-page website.", "Good: under 120"]),
    "exec": ({"who": "Families", "want": "A car with a child seat", "fear": "hidden costs"}, ["For families: a car with a child seat.", "Proof: missing"]),
    "studio": ({"name": "Coastline", "what": "We rent out cars"}, ["Still missing: the place, a price, a way to reach you, the one action"]),
    "herald": ({"post": "The best cars! Call us or visit us!"}, ["Change: there are 2 actions: call, visit", "take out “The best”"]),
    "service": ({"wrong": "The car was late and I was hurt", "will": "Call you", "when": "today", "me": "Jawad"}, ["I will call you, today.", "Stop first"]),
    "keeper": ({"html": BAD_PAGE}, ["there are 2 main headings", "1 picture has no description", "1 link goes nowhere", "“the best”"]),
    "majordomo": ({"notes": "call the bank tomorrow\nbuy paint\nBuy paint."}, ["With a day or time\n☐ Call the bank tomorrow", "The rest\n☐ Buy paint"]),
    "scouter": ({"what": "Solar", "where": "Groningen"}, ["Tenders"]),
    "appmaker": ({"who": "Taxi drivers", "job": "Write down rides", "keep": "names and rides"}, ["The one job: Write down rides.", "who can see them"]),
    "film": ({"who": "A baker", "want": "sell bread", "block": "it rains", "turn": "steam in the window"}, ["Scene 1, 0 to 3 seconds\nClose by, no words: It rains."]),
    "bpo": ({"notes": "Spoke to Ann Brown, 06 1234 5678, wants internet at home."}, ["Name: Ann Brown", "Phone: 06 1234 5678", "Email: missing", "Wants: Internet at home", "Ask for: email."]),
    "probator": ({"page": "Price", "did": "See the price", "saw": "Nothing"}, ["What happened: Nothing."]),
    "polder": ({"inn": "1210", "out": "121", "vat": "21", "home": "700"}, ["VAT to set aside: 189", "after costs and VAT: 900", "after the household: 200"]),
    "access": ({"got": "2025-01-03"}, ["Friday 31 January 2025", "Friday 14 February 2025"]),
    "consulent": ({"land": "Jamaica", "sent": "2025-11-30"}, ["JAMAICA", "Tuesday 30 December 2025", "Saturday 28 February 2026", "Public Defender"]),
    "bookkeeper": ({"price": "45", "cost": "15,50", "fix": "900", "n": "40"}, ["Each sale leaves 29.50.", "break even at 31 sales", "is 38.", "Quiet month, 24 sales: you are short 192", "Normal month, 40 sales: 280 stays"]),
}

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.environ.get("CHROME") or None, args=["--no-sandbox"])
    for width in (1280, 360):
        page = browser.new_page(viewport={"width": width, "height": 780}, bypass_csp=True)
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.route("**/*", lambda r: r.continue_() if r.request.url.startswith(url) else r.abort())
        fits = lambda: page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        page.goto(url)
        assert fits(), f"home is too wide at {width}"
        page.wait_for_timeout(1500)
        page.keyboard.press("Escape")  # the welcome
        page.locator('footer a[href="team.html"]').click()
        page.wait_for_selector("html.ready")
        assert page.inner_text("#h") == "The team" and fits()
        # each target of a product link exists
        for file, anchor in set(re.findall(r"'(\w+\.html)#([\w-]+)'", (ROOT / "team-data.js").read_text())):
            assert f'id="{anchor}"' in (ROOT / file).read_text(), (file, anchor)
        for team in page.evaluate("TEAMS.map(t => [t.id, t.n, t.who.length])"):
            page.click(f'#teams a[href="#{team[0]}"]')
            page.wait_for_function("n => document.getElementById('h').textContent === n", arg=team[1])
            assert page.locator("#members a").count() == team[2] and fits()
        live = set(page.evaluate("Object.keys(TOOLS).filter(k => TOOLS[k].open)"))
        everyone = page.evaluate("TEAMS.flatMap(t => t.who)")
        assert len(everyone) == len(set(everyone)) == 26 and set(CASES) | live == set(everyone) == set(page.evaluate("Object.keys(CREW)")) == set(page.evaluate("Object.keys(TOOLS)"))
        for key in live:
            page.goto(url + "team.html#" + key); page.reload()
            assert page.is_visible("#tlive") and not page.is_visible("#tgo") and fits()
            assert re.search(r"/cohors/#(help|talk|records|grants|library)$", page.get_attribute("#tlive", "href"))
        page.goto(url + "team.html#bpo"); page.reload()
        page.fill("#t-notes", "Ann, card 4111 1111 1111 1111")
        page.click("#tgo")
        assert "Take it out first" in page.inner_text("#out")
        for key, (answers, expect) in CASES.items():
            page.goto(url + "team.html")
            page.select_option("#need", key)
            page.wait_for_selector("#one:not([hidden])")
            page.click("#tgo")
            assert page.locator("#out .bad").count() == 1, f"{key}: empty answers must be refused"
            for k, v in answers.items():
                page.fill(f"#t-{k}", v)
            page.click("#tgo")
            out = page.inner_text("#out")
            for x in expect:
                assert x in out, f"{key}: {x!r} not in\n{out}"
            assert fits(), f"{key} is too wide at {width}"
            assert not page.evaluate("window.hacked")
        # Scout: a customer is not a seller, and he looks in the directory first
        ASK = [("I want to rent a bike", "Kingston", ["you want to rent a bike in Kingston, Jamaica", "I chose Kingston in Jamaica", "Irie Moto-Tours", "no address for an ordinary bicycle"], "Which licence"),
               ("i need to rent a bike in kingston", "Kingston, Canada", ["you want to rent a bike in Kingston, Canada"], "Irie"),
               ("I want to rent out my car", "Negril", ["this is your business", "car rental", "TPDCo"], "reviews"),
               ("my bike is broken", "Kingston", ["repair my bike", "L.K. Bicycle Centre"], "Which licence"),
               ("looking for a room", "Port Antonio", ["you want to find a room", "9 Queen Street"], "Which licence"),
               ("looking for a plumber", "Groningen", ["you want to find a plumber in Groningen", "What it costs"], "directory")]
        page.goto(url + "team.html#scout"); page.reload()
        for what, where, yes, no in ASK:
            page.fill("#t-what", what); page.fill("#t-where", where); page.click("#tgo")
            out = page.inner_text("#out")
            assert all(x in out for x in yes) and no not in out and fits(), (what, out)
        page.fill("#t-what", "i need customers"); page.click("#tgo")
        assert "ask Legatus" in page.inner_text("#out .bad")
        # the quality loop: no, turn it around, then a report that the visitor sends himself
        page.fill("#t-what", "bikes"); page.fill("#t-where", "Kingston, Jamaica"); page.click("#tgo")
        assert "this is your business" in page.inner_text("#out")
        page.click("#loop button:has-text('No')"); page.click("#loop button:has-text('I am looking for this myself')")
        assert "you want to find bikes" in page.inner_text("#out") and page.is_visible("#loop button:has-text('Yes')")
        page.click("#loop button:has-text('No')"); page.click("#loop button:has-text('Write the report')")
        assert "One line is enough" in page.inner_text("#loop .bad")
        page.fill("#loop textarea", "A shop with <b>bikes</b>"); page.click("#loop button:has-text('Write the report')")
        href = page.get_attribute("#loop a.btn", "href")
        assert "Quality%20report%3A%20Scout" in href and "expected%3A%20A%20shop" in href and "I%20am%20looking%20for%20bikes" in href and fits()
        page.goto(url + "team.html#bpo"); page.reload(); page.fill("#t-notes", "Ann Brown, 06 1234 5678"); page.click("#tgo")
        page.click("#loop button:has-text('No')"); page.fill("#loop textarea", "Something else"); page.click("#loop button:has-text('Write the report')")
        assert "Ann" not in page.get_attribute("#loop a.btn", "href"), "private answers stay out of a report"
        # full sentences and numbers with words around them
        SAID = {"legatus": ({"them": "Hibiscus", "saw": "I saw that they have no website", "offer": "i can make one", "me": "my name is jawad"}, ["My name is Jawad.", "noticed that they have no website.", "I can make one."]),
                "bookkeeper": ({"price": "$45", "cost": "15.50", "fix": "900 per month", "n": "about 40"}, ["Each sale leaves 29.50."]),
                "polder": ({"inn": "€1.210,00", "out": "121", "vat": "21%", "home": "€ 700"}, ["VAT to set aside: 189"])}
        for key, (answers, expect) in SAID.items():
            page.goto(url + "team.html#" + key); page.reload()
            for k, v in answers.items():
                page.fill(f"#t-{k}", v)
            page.click("#tgo")
            assert all(x in page.inner_text("#out") for x in expect), (key, page.inner_text("#out"))
        page.goto(url + "team.html#bookkeeper"); page.reload()
        for k, v in {"price": "10 or 20", "cost": "5", "fix": "9", "n": "4"}.items():
            page.fill(f"#t-{k}", v)
        page.click("#tgo")
        assert page.locator("#out .bad").count() == 1, "two numbers are a question, not a number"
        # the directory
        page.goto(url + "jamaica.html"); page.wait_for_selector("html.ready")
        total = page.evaluate("LARGUS_DIRECTORY.entries.length")
        assert page.locator("#list .pl").count() == total and fits()
        assert page.evaluate("LARGUS_DIRECTORY.entries.every(e => e.n && e.town && e.what && /^https:/.test(e.src) && (!e.tel || /^\\+1 \\d{3}-\\d{3}-\\d{4}$/.test(e.tel)))")
        page.select_option("#kind", "car"); page.select_option("#town", "Port Antonio")
        assert page.inner_text("#count") == "1 address" and "Eastern" in page.inner_text("#list")
        page.click("#af button"); assert "name of the business" in page.inner_text("#bad")
        for k, v in {"biz": "Ann's Bikes", "at": "kingston, jamaica", "what": "we rent out bicycles"}.items():
            page.fill("#" + k, v)
        page.check("#yes"); page.click("#af button")
        assert "where: Kingston, Jamaica" in page.inner_text("#txt") and fits()
        # the order form
        page.goto(url + "team.html#studio")
        page.click("#of button")
        assert page.inner_text("#bad") == "What should he do?"
        for k, v in {"job": "A page for my bar", "biz": "Reggae Bar", "place": "negril, jamaica", "name": "ann"}.items():
            page.fill("#" + k, v)
        page.click("#of button")
        assert "tick the box" in page.inner_text("#bad")
        page.check("#yes")
        page.click("#of button")
        text = page.inner_text("#txt")
        assert "Work for Studio" in text and "place: Negril, Jamaica" in text and "contact person: Ann" in text, text
        assert page.get_attribute("#send", "href").startswith("mailto:larguspapioursinus1@gmail.com?subject=Work%20for%20Studio")
        page.goto(url + "team.html#constructor")
        page.wait_for_selector("html.ready")
        assert page.inner_text("#h") == "The team"
        if os.environ.get("SHOTS"):
            for h in ("all", "checker", "consulent"):
                page.goto(url + "team.html#" + h); page.reload(); page.screenshot(path=f"{os.environ['SHOTS']}/{h}-{width}.png", full_page=True)
            page.goto(url); page.screenshot(path=f"{os.environ['SHOTS']}/home-{width}.png")
        assert not errors, errors
        page.close()
    browser.close()
print("ok")

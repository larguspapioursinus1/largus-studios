"""Checks majordomo mode: by fixed rules on the website, and with a stand-in AI, voice and ear in Cohors."""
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
# speech in the browser: window.hear = what the next Speak hears
VOICE = """window.said=[];window.hears=[];
Object.defineProperty(window,'speechSynthesis',{value:{cancel(){},getVoices:()=>[],speak(u){said.push(u.text);setTimeout(()=>u.onend(),20)}}});
window.SpeechRecognition=class{start(){const t=hears.shift();setTimeout(()=>{if(t)this.onresult?.({results:[[{transcript:t}]]});this.onend?.()},40)}stop(){this.onend?.()}abort(){}};delete window.webkitSpeechRecognition;"""
AI = """window.calls=[];window.replies=[];
const sample=async(m,o)=>{calls.push({m,web:!!o.webSearch});const t=replies.shift();if(t==='WAIT')return new Promise((_,no)=>o.signal.addEventListener('abort',()=>no({code:'aborted'})));for(let i=20;i<t.length;i+=20)o.onText({text:t.slice(0,i)});return{text:t,sources:o.webSearch?[{url:'https://example.org/a',title:'A page'},{url:'javascript:alert(1)',title:'bad'}]:[]}};
sample.limits=async()=>({webSearch:true});sample.json=async()=>({to:'fix'});
window.spoken=[];window.claude={use:async n=>n==='sample'?sample:n==='tts'?{speak:async t=>{spoken.push(t)},stop:async()=>{}, onState(){}}:null};"""

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.environ.get("CHROME") or None, args=["--no-sandbox"])
    for width in (1280, 360):
        def new(script):
            page = browser.new_page(viewport={"width": width, "height": 760})
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.on("console", lambda m: errors.append(m.text) if "Content Security" in m.text else None)
            page.route("**/*", lambda r: r.continue_() if r.request.url.startswith(url) else r.abort())
            page.add_init_script(script)
            return page

        errors = []
        page = new(VOICE)
        def q(t):
            try:
                page.wait_for_function("t => document.querySelector('#mj .q')?.textContent.includes(t)", arg=t, timeout=6000)
            except Exception:
                raise AssertionError(f"waited for {t!r}, saw: " + page.inner_text("body")[-1500:] + str(errors))


        def say(t):
            page.fill("#mj textarea", t)
            page.press("#mj textarea", "Enter")

        page.goto(url + "hosts/")
        page.click("#fix")
        q("What can I fix for you?")
        assert "What can I fix for you?" in page.evaluate("said[0]")
        # by voice: one tap, then he listens again after every question
        page.evaluate("hears.push('I do not know what to charge, am I losing money', '45 dollars', 'fifteen', 'nine hundred', 'about 40')")
        page.click("#mj form button.m")
        q("It is ready")
        assert "Each sale leaves 30." in page.inner_text("#mj .r") and "break even at 30 sales" in page.inner_text("#mj .r")
        assert page.locator("#mj li.d").count() == 4 and page.locator("#mj li").nth(1).bounding_box()["y"] > page.locator("#mj li").nth(0).bounding_box()["y"]
        page.click("#mj >> text=Change: What one costs you")
        say("20")
        q("It is ready")
        assert "Each sale leaves 25." in page.inner_text("#mj .r")
        if os.environ.get("SHOTS"):
            page.screenshot(path=f"{os.environ['SHOTS']}/mj-rule-{width}.png")
        assert page.evaluate("document.querySelector('#mj .g').scrollWidth <= innerWidth")
        # a new problem, with a spoken date
        say("The gemeente refused me, I want to object to the decision")
        q("The date the decision was sent")
        say("some day")
        q("Which day was that?")
        say("the 22nd of August 2025")
        q("It is ready")
        assert "Friday 3 October 2025" in page.inner_text("#mj .r")
        # a government decision: the button names no country, he asks which one first
        page.click("#mj >> text=Something else")
        page.click("#mj >> text=I disagree with a government decision")
        q("Which country decided this?")
        assert "Dutch" not in page.inner_text("#mj .g")
        page.click("#mj >> text=Rwanda")
        q("The date the decision was sent")
        say("1 December 2026")
        q("It is ready")
        assert "Thursday 31 December 2026" in page.inner_text("#mj .r") and "3936" in page.inner_text("#mj .r")
        say("The IRS sent me a decision and I want to appeal")
        q("The date the decision was sent")
        say("12/3/2025")
        q("Which month is that?")
        say("December 3 2025")
        q("It is ready")
        assert "UNITED STATES" in page.inner_text("#mj .r") and "Tuesday 3 March 2026" in page.inner_text("#mj .r")
        # a customer's wish goes to Scout, who does not ask twice, also when Jamaica is in the sentence
        for wish in ("I want to rent a bike in Kingston", "I want to rent a bike in Kingston, Jamaica"):
            page.click("#mj >> text=Something else")
            say(wish)
            q("It is ready")
            assert "Irie Moto-Tours" in page.inner_text("#mj .r"), page.inner_text("#mj .r")
        page.click("#mj >> text=Something else")
        say("I need to rent a car")
        q("Where?")
        say("Port Antonio")
        q("It is ready")
        assert "Eastern Rent A Car" in page.inner_text("#mj .r")
        # is it solved? yes closes the case, and its number was on the screen
        case = page.inner_text("#mj .k p")
        assert "Case LC-" in case and "How serious" in case, case
        page.click("#mj >> text=Yes, it is solved")
        q("is closed")
        # several problems at once: the most serious first, then the next, and nobody says it twice
        say("My notes are a mess. Our website is down and customers can't book. A customer complained about the breakfast")
        q("First stop the damage")
        assert "I hear 3 problems" in page.inner_text("#mj .y") and "Priority 1 of 5, critical" in page.inner_text("#mj .k p") and "without Wi-Fi" in page.inner_text("#mj .t1") and "without Wi-Fi" in page.inner_text("#mj .e")
        for a in ("The page stays white", "Since this morning", "Guests can book again"):
            say(a)
        q("It is written up")
        mail = page.locator("#mj >> text=Email it to Jawad")
        page.evaluate("document.querySelector('#mj a.b').addEventListener('click', e => e.preventDefault())")
        mail.click()
        href = page.evaluate("decodeURIComponent(document.querySelector('#mj a.b').href)")
        assert "priority 1" in href and "The page stays white" in href and "My notes are a mess" in href, href
        page.click("#mj >> text=Next problem")
        page.wait_for_function("!document.querySelector('#mj .q').textContent.includes('written up')")
        assert "complained" in page.inner_text("#mj .w p >> nth=0"), page.inner_text("#mj .w")
        # the person decides how serious it is, and the sum follows
        page.select_option("#mj .k select >> nth=0", "1")
        page.select_option("#mj .k select >> nth=1", "1")
        assert "Priority 1 of 5" in page.inner_text("#mj .k p")
        page.select_option("#mj .k select >> nth=0", "3")
        page.select_option("#mj .k select >> nth=1", "3")
        assert "Priority 5 of 5, can be planned" in page.inner_text("#mj .k p")
        assert page.evaluate("document.querySelector('#mj .g').scrollWidth <= innerWidth")
        if os.environ.get("SHOTS"):
            page.screenshot(path=f"{os.environ['SHOTS']}/mj-case-{width}.png")
        # not solved: one file for a person, with everything in it
        say("something else")
        q("What can I fix for you?")
        say("I do not know what to charge")
        for a in ("45", "15", "900", "40"):
            page.wait_for_timeout(120)
            say(a)
        q("Does this solve it?")
        page.click("#mj >> text=Not yet")
        q("What is still missing?")
        say("I also have a loan")
        q("Everything is in one file")
        f = page.inner_text("#mj .r")
        assert all(x in f for x in ("Case LC-", "Problem: I do not know what to charge", "45", "break even", "Still missing: I also have a loan")), f
        # money gone is never normal
        page.click("#mj >> text=Something else")
        say("I was scammed and my money is gone")
        q("First stop the damage")
        assert "Priority 2 of 5, high" in page.inner_text("#mj .k p") and "Call your bank now" in page.inner_text("#mj .t1")
        # nobody fits: he asks on and writes it up
        page.click("#mj >> text=Something else")
        say("My roof")
        q("Which of these")
        page.click("#mj >> text=None of these")
        for a in ("Rain comes in", "Since May", "Dry"):
            say(a)
        q("It is written up")
        assert "Problem: My roof\nExample: Rain comes in" in page.inner_text("#mj .r")
        # what the three doubters found: tests/doubts.json, each line tried on the real Largus
        import json
        for x in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "doubts.json"))):
            say("something else")
            q("What can I fix")
            for t in x["say"]:
                say(t)
            seen = page.inner_text("#mj .g") + "\n" + page.inner_text("#mj .y")
            assert all(y in seen for y in x.get("see", [])), (x, seen)
            assert not any(y in seen for y in x.get("not", [])), (x, seen)
        say("something else")
        say("I want to end my life")
        q("112 in Europe")
        page.go_back()
        page.wait_for_function("!document.getElementById('mj').open")
        page.goto(url + "hosts/?fix")
        q("What can I fix for you?")
        assert not page.evaluate("document.getElementById('hi').open")
        page.close()

        page = new(AI)
        page.goto(url + "cohors/")
        page.click("text=Fix a problem with me")
        q("What can I fix for you?")
        page.wait_for_function("document.querySelector('#mj .f').textContent.includes('is an AI')")
        page.evaluate("""replies.push('SAY: I can help. How many rooms do you have?\\nCASE: impact=2 urgency=2\\nSTEPS:\\n[>] Understand\\n[ ] Write\\nWORK:\\nNEXT: ask')""")
        say("Nobody finds my guesthouse")
        q("How many rooms")
        page.wait_for_function("spoken.includes('I can help. How many rooms do you have?')")
        assert "Priority 3 of 5, normal" in page.inner_text("#mj .k p") and "CASE" not in page.inner_text("#mj .q")
        page.evaluate("""replies.push('SAY: I start now.\\nSTEPS:\\n[x] Understand\\n[>] Look it up\\n[ ] Write\\nWORK:\\nDraft one\\nNEXT: search','SAY: Found it.\\nSTEPS:\\n[x] Understand\\n[x] Look it up\\n[>] Write\\nWORK:\\nDraft two <b>x</b>\\nNEXT: go','WAIT')""")
        say("Three")
        page.wait_for_function("calls.length === 4")
        assert page.inner_text("#mj .r") == "Draft two <b>x</b>" and page.locator("#mj .w a.l").count() == 1
        assert page.evaluate("calls.map(c => c.web)") == [False, False, True, False]
        # coming between while he works
        page.evaluate("""replies.push('SAY: Done, it is shorter.\\nSTEPS:\\n[x] Understand\\n[x] Write\\nWORK:\\nShort\\nNEXT: done')""")
        say("Make it shorter")
        q("Done, it is shorter")
        assert page.inner_text("#mj .r") == "Short" and page.locator("#mj li.d").count() == 2 and page.is_hidden("#mj .h button >> text=Stop")
        assert "Draft two" in page.evaluate("calls.at(-1).m[0].content")
        if os.environ.get("SHOTS"):
            page.screenshot(path=f"{os.environ['SHOTS']}/mj-ai-{width}.png")
        page.click("#mj >> text=Close")
        assert not errors, errors
        page.close()
        print("passed at", width)
    browser.close()

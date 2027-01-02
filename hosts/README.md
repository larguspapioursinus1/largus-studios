# Largus International, public site

One idea per screen: a picture, a name, a line, two buttons. The walk-through with Largus is one switch in the bar at the bottom.

- `index.html`, `site.js`: the front page and the questions. `words.js`: everything he says.
- `voice/`: his recordings, made with Kokoro (Apache 2.0). One Largus, three ways of speaking: Butler (`voice/`, bm_george, texts in `words.js`), Easy (`voice/easy/`, am_michael) and Street (`voice/street/`, am_fenrir), texts in `styles.js`. Change a text and its recording together. `voices.js` is the switch that any page can load.
- `products.html`, `products.js`: every product and tool with one search. Only what works says “Works now”. Test: `python3 tests/test_products.py`.
- `morning-tide.html`, `plan.html`: the example and its plan.
- No keys, no cookies, no build. Render: Static Site, publish directory `hosts`.
- `team.html`: the in-house team. `team-data.js` holds teams and job descriptions, `team-tools.js` one tool for each member (fixed rules, no AI), `team.js` the page. A choice is an address, such as `team.html#scout`. Test: `python3 tests/test_team.py`.
- `jack.html`: Jack of all trades. `jack.js` is the page, `jack-cv.js` makes the PDF and Word files, `jack-law.js` holds the answers on Jamaican law, each with section, source and the day it was read. Fixed rules, no AI, no network. Test: `python3 tests/test_jack.py`.

## The standard for every page

- WCAG 2.2 AA in the automatic check (axe), no sideways scrolling on 360 px, and room for larger letter spacing.
- Lighthouse: 95 or more for speed, accessibility and good practice.
- Only our own scripts (Content-Security-Policy in every page), no cookies, no counters.
- Pictures as WebP in several sizes; the jpg is for sharing cards.
- `404.html` for wrong addresses, `.well-known/security.txt` for people who find a leak.
- `majordomo.js`: Largus in majordomo mode ("Fix a problem with me", or `./?fix`). He listens, asks and works. Here by fixed rules with `team-tools.js`; inside Claude the same file uses the real AI. Test: `python3 tests/test_majordomo.py`.

## Morning Tide

`morning-tide.html` and `morning-tide/`: the complete website, 26 pages. Its own style, script and fonts (Bodoni Moda and Hanken Grotesk, SIL Open Font License). `data.js` holds the search list, the hours of the day and the gallery. The booking calendar and its bookings are invented; nothing is sent or stored.

## Two addresses

One push to `main` updates both: https://largus-studios.onrender.com/ (Render, folder `hosts`) and https://larguspapioursinus1.github.io/largus-studios/hosts/ (GitHub Pages, whole repository). Use relative links in pages. `404.html` in this folder is for Render, the one at the top of the repository is for GitHub Pages.
- `jamaica-directory.js`: the Jamaica directory, one file that any page can load. `LARGUS_DIRECTORY.find({ act, thing, place })`. Each entry has a source and the file has the day we looked (`checked`). `jamaica.html` and `jamaica.js` are its page. Scout and the majordomo look in it first.
- `feedback.js`: the quality loop under each result (Yes, No, what did you expect, report). Nothing is sent before the visitor sends it.
- `triage.js`: how serious a problem is and what comes first, as plain rules. Priority = impact x urgency (matrix of service desks), lifted to 2 when money, an account or safety is at stake. `majordomo.js` uses it: case number, several problems in order, "Does this solve it?", and one file for a person when it does not.
- Three doubters: Populus (the user), Vox (what Largus says) and Machina (the tools) each looked for 12 reasons why an action fails. Everything they proved is in `tests/doubts.json` and is tried again by `tests/test_majordomo.py` and `tests/test_doubts.py`. Found a new fault? Add a line there first, then repair it.
- `team-tools.js`, Jamaica part: request letters, days and score under the Access to Information Act, hurricane grant papers, problem reports and tax for the self-employed. Each fact has its source beside it and the day it was read. The free amount for income tax changes on 1 April 2027 (`jaFree`). `make()` may also return `mail` ({ to, subject }) and `send` (the part that leaves the page).

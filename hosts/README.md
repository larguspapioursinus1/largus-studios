# Largus International, public site

One idea per screen: a picture, a name, a line, two buttons. The walk-through with Largus is one switch in the bar at the bottom.

- `index.html`, `site.js`: the front page and the questions. `words.js`: everything he says.
- `voice/`: his recordings, made with Kokoro (Apache 2.0), voice am_onyx. Change a text in `words.js` and its recording together.
- `morning-tide.html`, `plan.html`: the example and its plan.
- No keys, no cookies, no build. Render: Static Site, publish directory `hosts`.
- `team.html`: the in-house team. `team-data.js` holds teams and job descriptions, `team-tools.js` one tool for each member (fixed rules, no AI), `team.js` the page. A choice is an address, such as `team.html#scout`. Test: `python3 tests/test_team.py`.

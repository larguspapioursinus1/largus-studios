# Largus Studios

A website builder for local businesses with a content team of 12 AI agents.
Everything is in one file: `index.html`. There is no build step.

`cohors/` is a second page: Largus' Cohors, see below.

## What works where

| Function | This website | Inside Claude |
|---|---|---|
| Fill in and save the briefs | Yes | Yes |
| Read documents (PDF, TXT, HTML) | Yes | Yes |
| Join page files into one website, download | Yes | Yes |
| Plan, write and repair pages with AI | No | Yes |
| Content team of 12 agents | No | Yes |

The agents use Claude through the Claude app. To run them on this website, it
needs a server with an API key and a login. Never put an API key in this
repository or in `index.html`: every visitor can read them.

## Data

Briefs, documents and photos stay in the visitor's own browser. This website has
no server that receives them. Fonts load from Google; the ZIP and PDF tools load
from cdnjs.

## Largus' Cohors (`cohors/index.html`)

Introduces 14 bots and their roles. A test version, hidden from search engines.

| Function | This website | Inside Claude |
|---|---|---|
| Bots and their roles, standard answers with sources | Yes | Yes |
| Request letters, cases, deadlines, grants, book shelf | Yes | Yes |
| Problem interview | Six fixed questions | AI questions |
| Voice, lessons, smart answers, Google Drive | No | Yes |
| The other Largus units | Described | Yes |

What visitors type stays in their own browser. The legal deadlines still need a
check by a Jamaican lawyer. This file is generated from the page in Claude, so
change it there first.

## Test

    pip install playwright && playwright install chromium
    python tests/test_site.py
    python tests/test_cohors.py

## Change it

Edit `index.html`, run the test, and push to `main`. GitHub Pages then updates
the website.

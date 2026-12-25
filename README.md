# Largus Studios

A website builder for local businesses with a content team of 12 AI agents.
Everything is in one file: `index.html`. There is no build step.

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

## Test

    pip install playwright && playwright install chromium
    python tests/test_site.py

## Change it

Edit `index.html`, run the test, and push to `main`. GitHub Pages then updates
the website.

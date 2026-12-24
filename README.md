# Finarkein Brand Playbook

Interactive brand guidelines for Finarkein, built from the 2026 playbook. Copy any colour, logo or icon, download assets, or copy a page as a prompt for an AI agent.

## View it

Open `index.html` in a browser, or serve the folder:

    python3 -m http.server 4178

It is a static site with no install or build step, so any static host works.

## Edit it

- `source/content.json` holds the text, colours, rules and open questions.
- `app.js` lays out the pages and `style.css` styles them.
- `source/build.py` regenerates `assets/`, `data.js`, `llms.txt` and the ZIP. It needs the playbook PDF, which isn't in this repo:

      pip install pymupdf pillow
      python source/build.py "finarkein brand playbook 2026.pdf"

## Fonts

Forma DJR loads from an Adobe Fonts kit. The kit has no Forma DJR Banner, so titles use Deck.

## Credits

`illustration-maker/` is the Finarkein Illustration Maker, made by KrAryan at do/undo. Its own README lists its licences.

`vendor/glimm.js` is a small bundle of [Glimm](https://glimm.dev) 0.5.0 by Noman Ijaz, under the MIT licence in `vendor/glimm-LICENSE.txt`. It draws the sweep on the next-page click and when a prompt is copied.

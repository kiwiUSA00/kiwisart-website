# LineUp family source

Source for three pages: `/lineuprun/`, `/lineupduel/` and `/lineup/levels/`.

- `core.js` is shared; `run.js`, `duel.js` and `levels.js` are the three games.
- `base.css` is a copy of LineUp's stylesheet; `extra.css` holds the additions.
- Rebuild the pages from the repo root: `python3 scripts/lineup-family/build.py .`
- The pages load `/lineup/data.js` (puzzle bank and word list), which `lineup/index.html` loads too.
- `share-images.py` draws the link-preview images in `games/share/`. It needs Playwright with Chrome, Pillow, and `npm i @fontsource/libre-franklin` run in this folder.

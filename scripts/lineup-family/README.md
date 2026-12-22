# LineUp family source

Source for three pages: `/lineuprun/`, `/lineupduel/` and `/lineup/levels/`.

- `core.js` is shared; `run.js`, `duel.js` and `levels.js` are the three games.
- `base.css` is a copy of LineUp's stylesheet; `extra.css` holds the additions.
- Rebuild the pages from the repo root: `python3 scripts/lineup-family/build.py .`
- The pages load `/lineup/data.js` (puzzle bank and word list), which `lineup/index.html` loads too.
- `share-images.py` draws the link-preview images in `games/share/`. It needs Playwright with Chrome, Pillow, and `npm i @fontsource/libre-franklin` run in this folder.

## Levels (50 levels, 5 worlds)
- `lvdefs.js`: the level list (name, word bank, twists) and the five worlds.
- `lvstars.js`: star lines and budgets per level, `[three stars, two stars, budget]`.
- `level-sim.js`: `node level-sim.js > out.json` plays every level with two stand-in solvers and prints suggested numbers.
  The published numbers then apply two floors: three stars never needs fewer than 2 guesses a row plus 1, and two stars sits at least 4 above three stars.
- Score = guesses used minus guesses won back. A row solved within 2 guesses (3 when there are no gold letters or on greens-only levels) is "quick"; each quick row after the first in a streak wins one guess back.

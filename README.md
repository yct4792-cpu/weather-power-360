# 风雨电 360 · Weather & Power 360

20 3D simulations for children (EN / 中文 / both): rain, snow, lightning, monsoon wind, rain to tap,
the grid, storage and 13 ways of making electricity. Look / x-ray / micro views, zoom, timeline,
sliders, facts, quizzes. Built 29 Dec 2026.

- Repository root: the built, installable app (`index.html`, `js/`, `lib/`, manifest, service worker).
- `src/`: the source (engine `js/engine.js`, shapes `js/core.js`, topics `js/t-*.js`).
- Build: `python3 -I tools/build.py` (needs Pillow) -> `app/`; copy `app/*` to the root to release.
- Test: `node test/run.js` and `node test/ui.js` (need playwright + @sparticuz/chromium; paths are set
  at the top of each script).

Not checked: text and numbers from general knowledge, not checked line by line against sources; models
are simplified and not to scale; tried only in a headless browser; read-aloud untested.

The map is from the world-atlas package (Natural Earth data). three.js is MIT licensed.

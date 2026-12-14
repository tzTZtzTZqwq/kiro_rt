# Rosift · Roblox UGC dashboard

A static single-page dashboard for new Roblox UGC items, built with plain HTML, CSS and native
ES modules. No build step and no dependencies.

Live: https://tztztztzqwq.github.io/kiro_rt/

## Run locally

ES modules don't load from `file://`, so serve the folder:

```sh
python3 -m http.server 8000
# open http://localhost:8000/
```

## Type checking

The sources stay plain JavaScript; types live in JSDoc comments and `src/types.d.ts`.
TypeScript only checks them and never produces output, so there is still no build step.

```sh
npx -p typescript tsc -p .   # or just `tsc` if TypeScript is installed
```

`tsconfig.json` turns on `checkJs` and `strict`. The generated `src/data/demo-data.js` is typed as
`DemoData`, so a data file that doesn't match the expected shape fails the check.
The same check runs on every push and pull request (`.github/workflows/typecheck.yml`).

## Layout

```
index.html              App shell (top bar, sidebar, drawer, tooltip, toast)
styles/main.css         Imports the 13 style files in cascade order (later files override earlier ones)
assets/images/          Item thumbnails from the demo pack
src/
  types.d.ts            Shared types for the JSDoc annotations (data pack, items, themes, routes); checked by tsc only
  main.js               Entry: wires the shell, drawer and router
  router.js             Hash router (#/page/tab?param=…), page rendering and entrance animations
  core/                 No app knowledge: DOM helpers, formatting, icons, motion, localStorage store,
                        and app.js (shared runtime state: route, animation flags, refresh())
  data/
    demo-data.js        GENERATED from the demo pack, don't edit by hand
    model.js            Items, creators and themes derived from the data
    state.js            The user's follows, verified creators and read alerts (saved in the browser)
  ui/                   Shared pieces: components (cards, tabs, controls), chart, tooltip/toast, bindControls
  lib/color-match.js    Colour/tone image matching for Visual Search
  drawer/               Right-side drawer: drawer.js (stack, open/back/close) + item/creator/theme views
  shell/                Sidebar nav, top-bar search, theme toggle / sidebar collapse
  pages/                One module per route, registered in pages/index.js
tools/build_demo_data.py  Rebuilds src/data/demo-data.js from a demo pack
```

Dependencies only point one way: `pages → drawer → ui → data → core`. Modules that need to
re-render call `app.refresh()` (set by the router) instead of importing the router.

## Adding a page

1. Create `src/pages/my-page.js` exporting `render(tab, params)` (see `PageModule` in `src/types.d.ts`). Optionally also export
   `after(tab, params)` to bind events once the HTML is in the page, and `init()` for listeners
   that are set up once at start-up.
2. Register it in `src/pages/index.js`. Add it to `NAV` in `src/shell/nav.js` if it belongs in the sidebar.
3. Put its styles in a new file under `styles/` and import it at the end of `styles/main.css`.

## Updating the data

```sh
python3 tools/build_demo_data.py path/to/demo/items.json   # writes src/data/demo-data.js
cp path/to/demo/images/*.png assets/images/
```

Items and images belong to their creators. Favorites are a public interest signal, not sales.

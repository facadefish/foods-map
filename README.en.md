<p align="center"><img src="docs/images/shiwei-seal.svg" width="76" height="84" alt="Shiwei Shanhe seal"></p>

<h1 align="center">Shiwei Shanhe</h1>

<p align="center"><strong>One bite, a thousand years of landscape.</strong></p>

<p align="center">A browsable 3D atlas of Chinese food culture: 150 regional dishes, 34 provinces, and 12 long-form stories,<br>
each claim carrying a source you can open. A static front end with no backend — it runs in the browser.</p>

<p align="center">
  <a href="#quickstart"><strong>Quick start</strong></a> ·
  <a href="https://facadefish.github.io/foods-map/">Live demo</a> ·
  <a href="README.md">中文</a>
</p>

<p align="center">
  <a href="#license"><img alt="License: MIT + CC BY-NC 4.0" src="https://img.shields.io/badge/license-MIT%20%2B%20CC%20BY--NC%204.0-2f6f4e?style=flat-square"></a>
  <a href="https://facadefish.github.io/foods-map/"><img alt="Live demo on GitHub Pages" src="https://img.shields.io/badge/demo-GitHub%20Pages-8a5a2b?style=flat-square"></a>
  <a href="https://github.com/facadefish/foods-map/actions/workflows/ci.yml"><img alt="CI status" src="https://github.com/facadefish/foods-map/actions/workflows/ci.yml/badge.svg"></a>
  <img alt="150 dishes" src="https://img.shields.io/badge/data-150%20dishes-b5651d?style=flat-square">
  <img alt="34 regions" src="https://img.shields.io/badge/regions-34-6b7f6a?style=flat-square">
  <img alt="12 long-form stories" src="https://img.shields.io/badge/chapters-12-3d5a4a?style=flat-square">
  <img alt="MapLibre + Three.js" src="https://img.shields.io/badge/stack-MapLibre%20%2B%20Three.js-2f6f4e?style=flat-square">
  <img alt="No backend" src="https://img.shields.io/badge/backend-none-4c1?style=flat-square">
</p>

<p align="center"><img src="docs/images/readme-home-1440x900.png" alt="Shiwei Shanhe home page: dishes pinned across a 3D terrain of China, with a Dongpo pork card" width="100%"></p>

<p align="center"><sub>Built locally on 2026-09-09 at 1440×900; no personal information in the frame.</sub></p>

<a id="toc"></a>
## Contents

| Start here | How it works | Reference |
| :-- | :-- | :-- |
| [Quick start](#quickstart) | [Why it is worth a look](#why) | [Where the 150 dishes come from](#data) |
| [Run locally](#quickstart) | [Three ways in](#ways) | [FAQ](#faq) |
| [Development](#dev) | [How it is built](#tech) | [Known limits](#limits) |
| [Project layout](#structure) | | [License](#license) |

<a id="intro"></a>
## What this is

An open-source atlas of Chinese food culture. Instead of sorting dishes by cuisine, it puts 150 regional foods back into the landscapes, eras and daily life they came from:

- **Find it on the map.** A 3D terrain is laid out by latitude and longitude. Pick a province and every dish there comes forward with its own image and button.
- **Read one story to the end.** Twelve long-form pieces run from first encounter and origins through people, technique, process and sources — not a single card.
- **Check the claim.** 149 regional dossiers cite sources paragraph by paragraph; with Dongpo pork's existing full story, all 150 permanent IDs are covered.
- **Keep your own collection.** Saved dishes live in your browser, no account needed, and can be exported as a 1200×1600 share image.

<a id="why"></a>
## Why it is worth a look

Most food maps answer "where". This one is more interested in "why here, why then, and who eats it".

| What you usually do | What happens here |
| :-- | :-- |
| Search a dish and get ten rewritten marketing posts | 150 entries built one by one; 149 dossiers cite paragraph-level sources you can open |
| Browse a flat map of pins with a one-line caption | A real 3D terrain; focus a province and every dish gets its own image and page |
| Read a culture essay that never connects back to the map | Stories, map and dossiers share one set of 150 permanent IDs |
| Save links and lose them | "My collection" stays in your browser, no login required |

<a id="ways"></a>
## Three ways in

### The 3D landscape: see the ground first

<p align="center"><img src="docs/images/readme-map-detail-800x700.png" alt="Detail of the 3D terrain map with Lanzhou beef noodles, roujiamo, Peking duck and Dongpo pork pinned" width="100%"></p>

The home page is a 3D world in fixed world coordinates. Rotating, zooming and panning only move the camera; cards and leader lines stay tied to real latitude and longitude instead of drifting apart. Choose a province and the map focuses on its border, with every dish individually drawn and selectable and same-city dishes sharing one explicit anchor. On desktop there are fly-in transitions, steam on hover, a selection halo, a twelve-dish quiz, and optional narration and light sound.

### Twelve stories you can finish

<p align="center"><img src="docs/images/readme-chapters-1440x900.png" alt="The chapters page, titled Twelve Encounters" width="100%"></p>

Each story carries scene illustrations, a historical timeline, people and local life, changes in technique, process steps and sources. Four feature real 3D dishes — Dongpo pork, dumplings, mooncake and zongzi; the eight new ones use scene illustrations in one visual language, and are never presented as models. Stories, dossiers and share cards reuse the same set of images.

### The index of 150 dishes

<p align="center"><img src="docs/images/readme-explore-1440x900.png" alt="The Explore page: 150 dishes across 34 regions, filterable by keyword, region and era" width="100%"></p>

Keyword, region and era filters combine freely. MapLibre is only loaded when you switch to "view on the map"; clusters and same-coordinate dishes expand to the full list. List, map and dossier all lead to the same dish entry.

### On a phone

<p align="center"><img src="docs/images/readme-home-mobile-780x1688.png" alt="Shiwei Shanhe home page on a phone" width="300"></p>

The mobile layout is verified at 390×844 and 834×900 viewports, with reduced motion by default; the 3D scene and map still work. Real-device performance and cross-device sharing are not yet verified — see [Known limits](#limits).

<a id="data"></a>
## Where the 150 dishes come from

All 34 province-level regions are covered one by one. Each dish has a permanent ID, province, era, coordinates, a short description and sources. Beyond the 12 full stories, the rest are dossier pages — dossier pages are never passed off as long-form pieces.

| Asset | Count | Notes |
| :-- | :-- | :-- |
| Dishes | 150 | Permanent IDs; province, era, coordinates and sources |
| Regions | 34 province-level regions | City-scale display points, not restaurant locations |
| Dossiers | 149 + 1 | 149 cite sources paragraph by paragraph; Dongpo pork keeps its existing full story |
| Long-form stories | 12 | 4 with real 3D dishes, 8 with scene illustrations |
| Food images | 150 transparent WebP | One per dish, in one green-and-warm-light style |
| Scene illustrations | 12 | Reused across stories, dossiers and share images |
| Terrain | 1 | `shanhe-relief.glb` plus 578 relief tiles (z3–7) |
| Fonts | 6 | Subset to the site's own copy, about 1.98 MB in total |

Source checking covers the specific sources and scope behind each paragraph. It does not mean every origin date in the list has been confirmed by historians, and legends without support are not written up as fact.

<a id="tech"></a>
## How it is built

- **Fixed world coordinates are the core.** Rotation, zoom and pan only change the camera projection, so map labels and cards never re-flow; the acceptance script requires geo anchors, projected positions and leader lines to agree within 1 px.
- **Vite and plain JavaScript**, with no framework runtime. Three.js runs the story space and MapLibre runs the map; both load per route and are released when no longer needed.
- **Fully static.** The 578 local relief tiles, six subset fonts, 150 food images and scene illustrations all live in the repo. Nothing external is fetched at runtime except the source links.
- **One source of truth.** `data/*.json` is synced into `public/data/` before dev and build; the same permanent ID threads through stories, map, dossier and share image.
- **Quality gates.** `npm run check` / `check:dist` verify the 150 IDs, transparent images, 12 scenes and 12 stories, 149 dossiers and runtime copies; browser acceptance covers 1440×900, 834×900 and 390×844 plus failure paths.
- **Routes:** `/`, `/chapters`, `/story/:id`, `/explore`, `/food/:id`, `/collections`, `/about`; old entry points resolve to Explore filters.

<a id="quickstart"></a>
## Quick start

**Live demo:** <https://facadefish.github.io/foods-map/>

**Run locally** (Node.js 20 or newer recommended; check Vite 8's own requirement for the exact floor):

```bash
git clone https://github.com/facadefish/foods-map.git
cd foods-map
npm ci
npm run dev
```

Open <http://127.0.0.1:5173/foods-map/>.

**Build and preview:**

```bash
npm run check
npm run build
npm run preview -- --host 127.0.0.1 --port 4189 --strictPort
```

Open <http://127.0.0.1:4189/foods-map/>. A passing dev server does not prove the build is correct; run `check:dist` before publishing.

<a id="faq"></a>
## FAQ

### Can it run offline?

The build is fully static, and tiles, fonts and images are in the repo. Serve `dist/` from any static host and it works offline (the first `npm ci` needs a network). Source links need a connection.

### Does it work on a phone?

Yes. The layout is verified at 390×844 and 834×900 viewports, and motion is reduced by default on mobile. Real-device performance and cross-device sharing are not verified.

### Can I use the data and images commercially?

No. The code is MIT; original text, curated data, illustrations and food images are CC BY-NC 4.0, which forbids commercial use. Third-party material stays under its original license. See [License](#license).

### Do all 150 dishes have a long-form story?

No. There are 12 full stories; the rest are dossier pages. A dossier cites its sources but is not padded into a story.

### Are the map pins restaurant locations?

No. Coordinates are city-scale display points that put a dish back into its region, not shop locations, and are not meant for navigation.

### Will there be a standalone app?

The target is the web plus a Xiaohongshu mini program, not a standalone app. The mini program has only been prepared for; host capabilities are not verified.

### Why are some dishes 3D models and others illustrations?

Only Dongpo pork, dumplings, mooncake and zongzi have real GLB dishes; the rest use transparent food images and scene illustrations, and illustrations are never claimed as models.

<a id="limits"></a>
## Known limits

- Province borders use the simplified 2019 boundary. The centre of Siping is the one verified point that falls outside it, recorded in `docs/province-containment.json` and not counted as a border pass.
- Coordinates are city-scale, not shop locations.
- 12 stories is not 150 long reads; the rest are dossier pages.
- Collections live in the current browser's `localStorage`; there is no account or cloud sync.
- First load is still heavy (terrain and fonts), and the build keeps its large-chunk warning; lazy loading and code splitting are in place but have not eliminated it.
- Xiaohongshu mini-program support, real-device performance and cross-device QR codes are unverified.
- Share images are static 1200×1600 PNGs; the long-form layout inside them is not interactive.
- Historical dates and origins follow the listed sources; unconfirmed claims are not written as fact.

<a id="structure"></a>
## Project layout

```text
foods-map/
├─ index.html              # single entry (deployed under /foods-map)
├─ src/                    # pages and interaction
│  ├─ main.js              # routing and bootstrap
│  ├─ shanhe-scene.js      # Three.js story space
│  ├─ map.js               # MapLibre map, province focus, tiles
│  ├─ culture-data.js      # twelve stories, copy and sources
│  ├─ generated-fonts/     # six fonts subset to the site copy
│  └─ …
├─ data/                   # sources: foods / food-culture / food-images / food-stories
├─ public/
│  ├─ images/atlas/        # 150 transparent food images
│  ├─ images/culture/      # 12 scene illustrations
│  ├─ tiles/relief/        # 578 terrain tiles (z3–7)
│  ├─ models/shiwei/       # 4 dish GLBs + 1 terrain
│  └─ data/                # runtime copies synced before build
├─ scripts/                # data checks, build and browser acceptance
└─ docs/                   # design, assets, acceptance records and README images
```

<a id="dev"></a>
## Development

| Command | What it does |
| :-- | :-- |
| `npm run dev` | Sync data, run checks, start Vite |
| `npm run check` | Verify the 150 IDs, assets and stories |
| `npm run build` | Production build, followed by `check:dist` |
| `npm run preview` | Preview the build output |
| `npm run sync:data` | Copy `data/*.json` into `public/data/` |

The data sources live in `data/`; after changing copy, re-run font subsetting (see [3D and font assets](docs/assets/shiwei-models.md)). The build emits `dist/404.html` for GitHub Pages deep links.

More docs: [documentation index](docs/README.md) (current, historical and rebuild inputs), [design rationale](docs/design/shiwei-shanhe.md), and [assets](docs/assets/) (models, fonts, food images and illustrations).

On every pull request and every push to a branch other than `master`, [GitHub Actions CI](.github/workflows/ci.yml) runs `npm ci`, `npm run check` and `npm run build` on a full checkout.

Corrections — a dead source, a wrong date — are welcome as issues with a checkable reference. Changes that would turn the project into an account system or add a backend are out of scope.

<a id="license"></a>
## License

| Scope | License |
| :-- | :-- |
| Code (`src/`, `scripts/`, build config) | [MIT](LICENSE) |
| Original text, curated data, illustrations and food images | [CC BY-NC 4.0](docs/LICENSE-CONTENT.md) |

When republishing, credit "Shiwei Shanhe", keep the source links, and do not use the material commercially. Third-party basemaps, fonts and models keep their own licenses — see [docs/assets/](docs/assets/).

## Star History

<a href="https://star-history.com/#facadefish/foods-map&Date">
  <img src="https://api.star-history.com/svg?repos=facadefish/foods-map&type=Date" alt="Star History Chart" width="600">
</a>

If it helps you find your next meal, a star or an issue is welcome.
# Three.js Virtual Gallery Template (JSON + Draco GLB)

[![Three.js](https://img.shields.io/badge/Three.js-WebGL%203D-000000?style=flat-square&logo=threedotjs)](https://threejs.org/)
[![Draco GLB](https://img.shields.io/badge/Draco-Compressed%20GLB-c44b2f?style=flat-square)](https://google.github.io/draco/)
[![Zero Build](https://img.shields.io/badge/Build-Zero%20Bundler%20%2F%20Pure%20ESM-2e7d32?style=flat-square)](#launch-your-own-gallery-in-5-minutes)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue?style=flat-square)](./LICENSE)

**Drop one `.glb` model + edit one `gallery.config.json` → launch an interactive 3D virtual exhibition on GitHub Pages in 5 minutes.**

No React. No Vite. No npm build step. No external CDNs. Designed for architects, urban artists, curators, Blender artists, and creative developers who want an **Artogo-style 3D virtual gallery** that runs smoothly even on thin-and-light laptops.

<p align="center">
  <img src="./docs/preview/demo_360.gif" alt="Three.js Virtual Gallery Template 360° Demo" width="100%" />
</p>

<p align="center">
  <a href="https://khanhstargreen-design.github.io/disturbance-3d-exhibition/"><b>Live Demo (DISTURBANCE 500 m²)</b></a> ·
  <a href="#launch-your-own-gallery-in-5-minutes">Quick Start</a> ·
  <a href="#galleryconfigjson-reference">Config Guide</a> ·
  <a href="#deploy-to-github-pages">Deploy Free</a>
</p>

---

## Why This Template?

- **100% Config-Driven (`gallery.config.json`)** — Titles, curatorial statements, station dock buttons, 3D artwork pins, camera viewpoints, lighting rigs, Video Art screen, ambient audio, and automated 360° tour paths all live in **one readable JSON file**.
- **Zero Build / Pure ES Modules** — Bundles Three.js, `GLTFLoader`, `DRACOLoader`, and Draco WASM decoders locally in `./lib/`. Works offline and deploys straight to GitHub Pages with zero config.
- **Smooth on Ultrabooks** — Smart adaptive FPS pacing (30 FPS moving / 18 FPS idle), throttled wall-occlusion raycasting (8 Hz), and zero heavy shadow maps keep laptop fans silent.
- **Museum-Grade UX Out of the Box:**
  - Guided **Station Dock** with smooth camera transitions
  - **Projected 3D Artwork Pins** with wall-occlusion hiding + rich curatorial side drawer
  - **Interactive 2D Mini-Map** (click anywhere to teleport)
  - **Click-to-Teleport Floor Ring** + **WASD / Arrow** free-roam walking
  - **Live Video Art Projection** (`<video>` texture) + **Ambient Audio** toggle
  - **Automated 360° Director Mode** (`?tour=director`) for recording showcase reels

---

## Launch Your Own Gallery in 5 Minutes

### 1. Use this template (or clone it)
```bash
git clone https://github.com/khanhstargreen-design/threejs-virtual-gallery-template.git my-gallery
cd my-gallery
```

### 2. Replace 2 files
1. Export your Blender / Rhino / SketchUp space as a Draco-compressed GLB and put it at:  
   `assets/models/your_gallery.glb`
2. Open **`gallery.config.json`** and update:
   - `meta` — exhibition title, quote, curatorial statement, author profile
   - `model.url` — point to `./assets/models/your_gallery.glb`
   - `stations` — camera viewpoints for the bottom dock (`pos`, `lookAt`)
   - `artworks` — pin coordinates (`pinPos`), camera focus (`viewPos`, `lookAt`), title, medium, dimensions, and description
   - `lighting` — warm/cool museum spotlights (`pos`, `target`, `intensity`, `color`)

### 3. Preview locally
Because ES Modules and `fetch()` require HTTP (not `file://`):
```bash
# Python 3
python -m http.server 8080

# Or Node.js
npx serve -p 8080

# Or on Windows: double-click start_local.bat
```
Open **`http://localhost:8080`** (or **`http://localhost:8080/?tour=director`** for the automated 360° camera reel).

---

## Deploy to GitHub Pages

1. Push your fork/repo to GitHub (`main` branch).
2. Go to **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.
3. The included `.github/workflows/deploy.yml` publishes your gallery automatically in ~1 minute.

---

## `gallery.config.json` Reference

| Section | Purpose |
| :--- | :--- |
| `meta` | Page title, welcome curtain text, bottom hint, mini-map header, About modal & author card |
| `brand` | Accent hex color, background/fog color, procedural entrance wall sign & video-room portal sign |
| `model` | `.glb` path, Draco path, room walk bounds, `hiddenMeshPatterns`, `meshPatches`, texture overrides |
| `media` | Optional `<video>` projection screen (`pos`, `width`, `height`) and looping ambient audio |
| `lighting` | Hemisphere fill, key/fill directional lights, per-artwork `spotlights[]`, and `pointLights[]` |
| `stations` | Bottom dock tabs (`num`, `label`, `badge`, `pos`, `lookAt`) |
| `artworks` | Floating 3D pins (`pinPos`), click-to-focus camera (`viewPos`, `lookAt`), metadata, optional thumbnail |
| `directorTour` | Scripted `overview` / `art` / `orbit` camera steps triggered by `?tour=director` |

> **Multiple exhibitions from one codebase:** Pass a custom JSON file via URL query string:  
> `https://your-site.github.io/?config=./exhibitions/second-show.json`

---

## Gallery Screenshots (Included Sample Scene)

| 3D Architectural Overview (Blender Cycles) | Station 02 — Ceramic Sculpture (Web 3D) |
| :---: | :---: |
| ![Overview 3D](./docs/preview/overview_3d.jpg) | ![Ceramics Web 3D](./docs/preview/web_ceramic_station.jpg) |

| Station 03 — Spatial Installation (Web 3D) | Floor Plan (500 m² · 4 Stations) |
| :---: | :---: |
| ![Installation Web 3D](./docs/preview/web_installation_station.jpg) | ![Floor Plan](./docs/preview/cad_floorplan.jpg) |

---

## Project Structure

```text
.
├── gallery.config.json         # ⭐ Single source of truth for your entire 3D exhibition
├── index.html                  # Lightweight HTML shell (hydrated dynamically from JSON)
├── styles.css                  # Minimalist museum glassmorphism UI
├── app.js                      # Config-driven Three.js WebGL engine
├── assets/
│   ├── models/gallery_sample.glb   # Sample Draco-compressed 500 m² gallery
│   ├── textures/               # Artwork thumbnails & portrait
│   └── media/                  # Optional Video Art loop & ambient audio
├── lib/                        # Bundled Three.js ESM + GLTFLoader + DRACOLoader + WASM
├── docs/preview/               # Animated GIF & preview captures
├── start_local.bat             # Windows 1-click local HTTP launcher
└── .github/workflows/deploy.yml # Auto-deploy to GitHub Pages
```

---

## License & Credits

- **License:** [MIT](./LICENSE) — free for personal, academic, portfolio, and commercial exhibitions.
- **Created by:** Nguyen Nam Tung Khanh (Urban Art, Hanoi University of Civil Engineering — HUCE).
- **Sample Exhibition:** *DISTURBANCE* (500 m² academic exhibition design project).
- **Live Example:** [khanhstargreen-design.github.io/disturbance-3d-exhibition](https://khanhstargreen-design.github.io/disturbance-3d-exhibition/)

If this template saves you time building your virtual exhibition or architectural walkthrough, please consider giving it a ⭐!

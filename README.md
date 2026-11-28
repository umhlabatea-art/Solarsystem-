# Milky Way — Interactive Galaxy Explorer

An interactive educational website that recreates the 3D solar-system simulation as a full **Milky Way galaxy explorer** — fly from the supermassive black hole at the galaxy's heart to the Sun's neighbourhood, 26,000 light-years away.

> The Solar System is the gravitationally bound system of the Sun and the masses that orbit it, most prominently its eight planets, of which Earth is one. This project recreates that simulation in 3D — then zooms out to the galaxy that contains it.

## Two experiences in this repo

| File | What it is |
|---|---|
| `index.html` | **Milky Way Explorer** — fly through our galaxy (Sagittarius A*, spiral arms, the Sun's 230M-year orbit) |
| `game.html` | **Solstice Odyssey** — a full edutainment game: choose your **being** (Astronaut / Ethereal / Android) and **transmutation vessel** (Rocket / Saucer / Solar Sailer / Comet Skimmer), explore all 9 worlds, 27 quiz questions, 32 stardust, a 60s asteroid run, and a December Solstice Lab — rendered in up to 4K |

## How to run it (pick one)

**Option A — Just double-click the file** (`index.html` or `game.html`) (works in Chrome/Edge/Firefox; needs internet for the 3D engine CDN).

**Option B — Local server** (recommended):
```bash
npx serve .          # then open http://localhost:3000
# or
python3 -m http.server 8000   # then open http://localhost:8000
```
Keep the terminal open while exploring; press `Ctrl+C` to stop.

**Option C — Publish free:** drag `index.html` onto [Netlify Drop](https://app.netlify.com/drop), or push to GitHub and enable GitHub Pages.

> ⚠️ The 3D engine (Three.js), Tailwind, and fonts load from CDNs, so you need an internet connection on first load. If the page shows "The galaxy couldn't load", check your connection and refresh.

## What you can do

- **Explore a procedural galaxy** — ~130,000 stars generated in real time: 4 spiral arms, a dense central bulge, a dark-matter halo, and brown dust lanes
- **Visit Sagittarius A\*** — the 4.3-million-solar-mass black hole at the centre, with a glowing accretion disk
- **Find the Sun** — a pulsing marker in the Orion Spur, with its 230-million-year galactic orbit explained
- **Recreated Solar System** — toggle *Solar System* to fly into the Sun and watch all 8 planets orbit (click any planet for facts)
- **Guided Tour** — 6 stops with cinematic camera flights and educational panels
- **Click anything glowing** — spiral arms, halo, disk, bulge, black hole, Sun, and planets all open story cards with facts and "Did you know?" notes
- **Camera presets** — Top / Side / Oblique / Centre / Sun views (keys `1`–`5`), plus drag, scroll-zoom and pan
- **Toggles & speed** — rotation, labels, dust lanes, solar system, and animation speed
- **Galaxy Quiz** — 5 questions to test what you learned
- **Live HUD** — camera distance in light-years, FPS, and the Sun's galactic-year progress

## Facts used

- Type: barred spiral (SBbc) · Diameter: ~100,000 ly · Stars: 200–400 billion · Age: ~13.6 billion years
- Sagittarius A*: 4.3M solar masses · Sun: 26,000 ly from centre, 828,000 km/h, ~230M-year orbit

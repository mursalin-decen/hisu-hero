# Hisu Hero! 🎮

A funny Bangladeshi cartoon aim game. Drag to set the angle and power, release, and land the stream in the target — toilet, gramer wall, nodir par boat, bon jongol tree, bazar goli, bridge er nich bucket and more.

**Made by Mr. Stranger**

## Play

- **150 levels** in 3 chapters, with star gates (Chapter 2 unlocks at 145+ stars, Chapter 3 at 290+)
- **BD outdoor worlds** up front: Level 2 BD er Rasta, then Nodir Par, Bon Jongol, Gramer Wall, Bazar Goli
- **Random surprise backgrounds** — every start/retry can land in a new place with a new sky and weather (🎲 tag shows where you are); the same background never repeats back-to-back
- **Two heroes:** Mursalin (Backbencher) and Rifat (Last Night Porua), with outfit unlocks
- Pressure meter, wind, moving targets, a cat, door-knock timers, boss levels every 10
- Best in landscape on a phone; works with mouse or touch

## Run locally

No build step needed to play — it's a static site:

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

Or just open `index.html` in a browser.

## Deploy

Static site, ready for Vercel: import this repository, framework preset **Other**, no build command, output directory = repository root. `vercel.json` is included.

## Project structure

```
index.html            Entry page + instant loading splash
assets/style.css      Page shell styles
assets/game.js        Bundled game (what the browser runs)
assets/src/           TypeScript source (multi-file)
  main.ts             Phaser bootstrap
  scenes/             Boot, Menu, LevelSelect, Game
  game/               Levels, physics, characters, audio, save, surprise backgrounds
  entities/           Hero art/animation, painted scenes, toilet art
  ui/                 Widgets
  three/              3D scene experiments
assets/vendor/        Vendored Phaser 3 (+ Three.js)
vercel.json           Vercel static config
```

The TypeScript source under `assets/src/` is bundled to `assets/game.js`. Level and physics logic is kept framework-light so it can be ported to Java/libGDX for Android later.

## Tech

TypeScript + Phaser 3, hand-drawn part-based skeletal hero animation, painted layered 2D scenes with a glossy 3D-render vibe (beveled brick walls, AO shadows, wet-stain gloss, perspective floors). Chunky game fonts: Baloo 2 + Fredoka + Noto Sans Bengali for the signboards (এখানে প্রস্রাব নিষেধ).

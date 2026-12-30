/**
 * Hisu Hero! — entry point.
 *
 * TypeScript + Phaser 3. Project layout:
 *   src/main.ts              this file: Phaser boot config
 *   src/scenes/              MenuScene, LevelSelectScene, GameScene
 *   src/game/                config, levels, characters, physics, save, audio
 *   src/entities/            hero / toilet / background artwork (vector drawn)
 *   src/ui/                  buttons, stars, speech bubble
 *
 * Bundled with: bun build assets/src/main.ts --outfile assets/game.js
 * The game/ folder is framework-light so levels + physics can later be
 * ported to Java/libGDX for an Android build.
 */

import { STAGE_W, STAGE_H, RENDER_SCALE } from "./game/config";
import { BootScene } from "./scenes/BootScene";
import { MenuScene } from "./scenes/MenuScene";
import { LevelSelectScene } from "./scenes/LevelSelectScene";
import { GameScene } from "./scenes/GameScene";

declare const Phaser: any;

const config = {
  type: Phaser.AUTO,
  parent: "game-container",
  width: STAGE_W * RENDER_SCALE,
  height: STAGE_H * RENDER_SCALE,
  transparent: true,
  scale: {
    // FIT: the 960x540 stage scales uniformly to any display ratio
    // (16:9, 19.5:9, 20:9, foldable, tablet, desktop) — never
    // stretched, never cropped, hero/target/UI always fully visible
    // inside safe margins; the page gradient fills any leftover space.
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  render: {
    antialias: true,
    roundPixels: false,
  },
  scene: [BootScene, MenuScene, LevelSelectScene, GameScene],
};

// Wait for the chunky game fonts before the first text is baked, so
// the menu never renders in a fallback font on phones — but race a
// hard 1.5s timeout so a slow/blocked font CDN can never hang the
// loading screen (the instant HTML splash covers the wait).
const fontsReady = (async () => {
  try {
    await Promise.all([
      document.fonts.load('800 76px "Baloo 2"'),
      document.fonts.load('700 26px "Baloo 2"'),
      document.fonts.load('700 20px "Fredoka"'),
      document.fonts.load('600 20px "Fredoka"'),
      document.fonts.load('800 40px "Noto Sans Bengali"', "এখানে প্রস্রাব নিষেধ"),
      document.fonts.load('700 21px "Noto Sans Bengali"', "ধরা পড়লে জরিমানা"),
    ]);
  } catch {
    /* fallback stacks in config.ts take over */
  }
})();
const fontTimeout = new Promise((resolve) => setTimeout(resolve, 1500));
Promise.race([fontsReady, fontTimeout]).then(() => new Phaser.Game(config));

/**
 * Boot scene — the whole game is drawn in code (painted 2D scenes +
 * hand-drawn anime heroes), so there are no image assets to load and
 * loading can never hang. A brief splash with a progress bar plays
 * while the menu builds, then the menu opens.
 */

import { STAGE_W, STAGE_H, FONT_DISPLAY, FONT_BODY, applyHiDpi } from "../game/config";
import { gradRect } from "../entities/scene2d";

declare const Phaser: any;

export class BootScene extends Phaser.Scene {
  constructor() {
    super("Boot");
  }

  create(): void {
    applyHiDpi(this);
    const bg = this.add.graphics();
    gradRect(bg, -160, -160, STAGE_W + 320, STAGE_H + 320, 0x1d3a5f, 0x081426);
    bg.fillStyle(0xffd166, 0.12);
    bg.fillCircle(STAGE_W / 2, STAGE_H / 2 - 60, 170);

    this.add.text(STAGE_W / 2, STAGE_H / 2 - 92, "HISU HERO!", {
      fontFamily: FONT_DISPLAY, resolution: 2, fontSize: "54px", color: "#ffd166",
      fontStyle: "800", stroke: "#7a3b06", strokeThickness: 8,
    }).setOrigin(0.5);
    this.add.text(STAGE_W / 2, STAGE_H / 2 - 40, "Loading… ektu opekkha koro", {
      fontFamily: FONT_BODY, resolution: 2, fontSize: "19px", color: "#bfe3f5",
    }).setOrigin(0.5);

    const barW = 380;
    const barX = STAGE_W / 2 - barW / 2;
    const barY = STAGE_H / 2 + 6;
    const barG = this.add.graphics();
    const pct = this.add.text(STAGE_W / 2, barY + 40, "0%", {
      fontFamily: FONT_BODY, resolution: 2, fontSize: "17px", color: "#ffffff", fontStyle: "700",
    }).setOrigin(0.5);

    const fillEl = document.getElementById("boot-progress-fill");
    const pctEl = document.getElementById("boot-progress-pct");
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      const splash = document.getElementById("boot-splash");
      if (splash) {
        splash.classList.add("boot-done");
        setTimeout(() => splash.remove(), 450);
      }
      this.scene.start("Menu");
    };

    const start = this.time.now;
    const tick = () => {
      const f = Math.min(1, (this.time.now - start) / 420);
      barG.clear();
      barG.fillStyle(0xffffff, 0.18);
      barG.fillRoundedRect(barX, barY, barW, 20, 10);
      barG.fillStyle(0xffd166, 1);
      barG.fillRoundedRect(barX, barY, Math.max(20, barW * f), 20, 10);
      pct.setText(`${Math.round(f * 100)}%`);
      if (fillEl) fillEl.style.width = `${Math.round(f * 100)}%`;
      if (pctEl) pctEl.textContent = `${Math.round(f * 100)}%`;
      if (f >= 1) finish();
      else this.time.delayedCall(16, tick);
    };
    tick();
    // Absolute cap: the menu opens no matter what.
    this.time.delayedCall(2500, finish);
  }
}

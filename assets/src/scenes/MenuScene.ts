/**
 * Start screen — big title, hero select with the REAL Mursalin & Rifat
 * character sprites (cut out from the approved CGPA Bachao! model image),
 * outfit-style unlocks, PLAY + level map buttons.
 * Also preloads every image asset for the whole game.
 */

import { STAGE_W, STAGE_H, FONT_BODY, FONT_DISPLAY, OUTFITS, applyHiDpi } from "../game/config";
import type { CharacterId, OutfitId } from "../game/config";
import { CHARACTERS } from "../game/characters";
import { LEVELS, chapterOfLevel, chapterUnlocked } from "../game/levels";
import { loadSave, storeSave, totalStars } from "../game/save";
import { sfx } from "../game/audio";
import { makeButton, drawStars, fitText } from "../ui/widgets";
import { paintMenuBackground } from "../entities/scene2d";
import { drawAnimeHero } from "../entities/animeHero";

declare const Phaser: any;

export class MenuScene extends Phaser.Scene {
  private heroGraphics: Record<CharacterId, any> = { mursalin: null, rifat: null };
  private cardGraphics: Record<CharacterId, any> = { mursalin: null, rifat: null };
  private outfitGraphics: any = null;
  private outfitLabels: any[] = [];
  private toiletGraphics: any = null;
  private save = loadSave();

  constructor() {
    super("Menu");
  }

  preload(): void {
    // All images are loaded (with timeouts + fallbacks) by BootScene,
    // so the menu itself never waits on the network.
    applyHiDpi(this);
  }

  create(): void {
    applyHiDpi(this);
    this.save = loadSave();
    sfx.muted = this.save.muted;

    // Painted BD er Rasta backdrop: tea stall, CNG, paddy, wires.
    const bgG = this.add.graphics().setDepth(0);
    paintMenuBackground(bgG);


    // Title with layered shadow for a chunky logo.
    const titleStyle = {
      fontFamily: FONT_DISPLAY, resolution: 2,
      fontSize: "76px",
      color: "#ffd166",
      fontStyle: "800",
      stroke: "#7a3b06",
      strokeThickness: 10,
    };
    this.add.text(STAGE_W / 2 + 4, 64, "HISU HERO!", { ...titleStyle, color: "#00000066", strokeThickness: 0 })
      .setOrigin(0.5).setDepth(9);
    const title = this.add.text(STAGE_W / 2, 58, "HISU HERO!", titleStyle).setOrigin(0.5).setDepth(10);
    this.tweens.add({ targets: title, y: 52, duration: 900, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    fitText(this.add
      .text(STAGE_W / 2, 112, "🛣️ BD Rasta · 🌳 Bon Jongol · 🌊 Nodir Par — 150 level!", {
        fontFamily: FONT_BODY, resolution: 2, fontSize: "23px", color: "#ffffff", fontStyle: "600",
        stroke: "#12303f", strokeThickness: 5,
      })
      .setOrigin(0.5).setDepth(10), STAGE_W - 72);

    // Stars / score badge, top-left (inside the 36px safe margin).
    const stars = totalStars(this.save);
    const badge = this.add.graphics().setDepth(10);
    badge.fillStyle(0x12303f, 0.78);
    badge.fillRoundedRect(36, 16, 222, 46, 23);
    const badgeStars = this.add.graphics().setDepth(11);
    drawStars(badgeStars, 68, 39, 13, 1, 1);
    fitText(this.add.text(92, 39, `${stars}/450  Score ${this.save.totalScore}`, {
      fontFamily: FONT_BODY, resolution: 2, fontSize: "19px", color: "#ffe9a8", fontStyle: "700",
    }).setOrigin(0, 0.5).setDepth(11), 152);

    // Mute + graphics quality toggles, top-right inside safe margin.
    makeButton(this, STAGE_W - 96, 39, 120, 44, this.save.muted ? "SOUND OFF" : "SOUND ON", () => {
      this.save.muted = !this.save.muted;
      sfx.muted = this.save.muted;
      storeSave(this.save);
      this.scene.restart();
    }, { fill: 0x2e7d9b, fillHover: 0x3799bd, textColor: "#ffffff", fontSize: 15 });
    const qualityLabel = `GFX: ${this.save.quality.toUpperCase()}`;
    makeButton(this, STAGE_W - 96, 92, 120, 38, qualityLabel, () => {
      const order = ["auto", "high", "medium", "low"] as const;
      const next = order[(order.indexOf(this.save.quality) + 1) % order.length];
      this.save.quality = next;
      storeSave(this.save);
      sfx.click();
      this.scene.restart();
    }, { fill: 0x5b6b7a, fillHover: 0x6e8091, textColor: "#ffffff", fontSize: 15 });

    // Hero select cards with the real character sprites, large.
    this.buildHeroCard("mursalin", 268);
    this.buildHeroCard("rifat", 692);
    this.refreshCards();

    // Outfit-style selector (unlocks by stars; applied as hero style mat/glow in game).
    this.add.text(196, 446, "STYLE:", {
      fontFamily: FONT_DISPLAY, resolution: 2, fontSize: "19px", color: "#ffffff", fontStyle: "700",
      stroke: "#12303f", strokeThickness: 4,
    }).setOrigin(0.5).setDepth(10);
    this.outfitGraphics = this.add.graphics().setDepth(10);
    this.outfitLabels = OUTFITS.map((outfit, i) => {
      const x = 348 + i * 196;
      const label = this.add.text(x, 446, "", {
        fontFamily: FONT_BODY, resolution: 2, fontSize: "18px", color: "#26303c", fontStyle: "700", align: "center",
      }).setOrigin(0.5).setDepth(11);
      const hit = this.add.zone(x, 446, 182, 42).setInteractive({ useHandCursor: true }).setDepth(12);
      hit.on("pointerup", () => this.chooseOutfit(outfit.id));
      return label;
    });
    this.refreshOutfits();

    // PLAY + LEVELS.
    makeButton(this, 392, 502, 300, 62, "▶  PLAY", () => {
      const playable = (id: number) =>
        id <= this.save.unlocked && chapterUnlocked(chapterOfLevel(id), this.save.stars);
      const next = LEVELS.find((l) => !(this.save.stars[l.id] > 0) && playable(l.id));
      if (next) this.scene.start("Game", { levelId: next.id });
      else this.scene.start("LevelSelect"); // star gate: go improve earlier stars
    }, { fill: 0x37b24d, fillHover: 0x40c057, textColor: "#ffffff", fontSize: 34 });
    makeButton(this, 668, 502, 220, 62, "LEVELS", () => this.scene.start("LevelSelect"),
      { fill: 0xffb703, fillHover: 0xffc93c, fontSize: 28 });

    // Dev/verification hook: ?level=N jumps straight into a level,
    // ?screen=levels&chapter=N opens the map. Normal play never sets these.
    const params = new URLSearchParams(window.location.search);
    const levelParam = parseInt(params.get("level") ?? "", 10);
    if (levelParam >= 1 && levelParam <= LEVELS.length) {
      this.scene.start("Game", { levelId: levelParam });
      return;
    }
    if (params.get("screen") === "levels") {
      this.scene.start("LevelSelect", { chapter: parseInt(params.get("chapter") ?? "1", 10) || 1 });
      return;
    }

    this.add.text(36, STAGE_H - 14, "Made by Mr. Stranger", {
      fontFamily: FONT_BODY, resolution: 2, fontSize: "15px", color: "#ffffff", fontStyle: "600",
      stroke: "#00000088", strokeThickness: 3,
    }).setOrigin(0, 1).setDepth(10);
  }

  private buildHeroCard(id: CharacterId, cx: number): void {
    const def = CHARACTERS[id];
    const cy = 282;
    this.cardGraphics[id] = this.add.graphics().setDepth(5);
    this.heroGraphics[id] = this.add.graphics().setDepth(6);
    fitText(this.add.text(cx, cy + 94, `${def.name} — ${def.title}`, {
      fontFamily: FONT_DISPLAY, resolution: 2, fontSize: "25px", color: "#26303c", fontStyle: "700",
    }).setOrigin(0.5).setDepth(7), 312);
    fitText(this.add.text(cx, cy + 119, def.perkLabel, {
      fontFamily: FONT_BODY, resolution: 2, fontSize: "17px", color: "#5b6b7a", fontStyle: "600",
    }).setOrigin(0.5).setDepth(7), 312);
    const hit = this.add.zone(cx, cy, 336, 264).setInteractive({ useHandCursor: true }).setDepth(8);
    hit.on("pointerup", () => {
      sfx.unlock();
      sfx.click();
      this.save.character = id;
      storeSave(this.save);
      this.refreshCards();
    });
  }

  private refreshCards(): void {
    (Object.keys(this.cardGraphics) as CharacterId[]).forEach((id) => {
      const g = this.cardGraphics[id];
      const cx = id === "mursalin" ? 268 : 692;
      const cy = 282;
      const selected = this.save.character === id;
      g.clear();
      g.fillStyle(0x000000, 0.28);
      g.fillRoundedRect(cx - 168, cy - 124, 336, 264, 24);
      g.fillStyle(selected ? 0xfff6d8 : 0xf2f7fb, 0.94);
      g.fillRoundedRect(cx - 168, cy - 132, 336, 264, 24);
      g.lineStyle(selected ? 7 : 3, selected ? 0xffb703 : 0xb9c9d6, 1);
      g.strokeRoundedRect(cx - 168, cy - 132, 336, 264, 24);
      // Floor shadow under the sprite.
      g.fillStyle(0x000000, 0.16);
      g.fillEllipse(cx, cy + 72, 150, 18);
      if (selected) {
        g.fillStyle(0x37b24d, 1);
        g.fillCircle(cx + 142, cy - 106, 19);
        g.lineStyle(5, 0xffffff, 1);
        g.lineBetween(cx + 133, cy - 106, cx + 140, cy - 98);
        g.lineBetween(cx + 140, cy - 98, cx + 152, cy - 115);
      }
    });
  }

  private chooseOutfit(id: OutfitId): void {
    const outfit = OUTFITS.find((o) => o.id === id)!;
    sfx.unlock();
    if (totalStars(this.save) < outfit.starsNeeded) {
      sfx.miss();
      this.cameras.main.shake(120, 0.003);
      return;
    }
    sfx.click();
    this.save.outfit = id;
    storeSave(this.save);
    this.refreshOutfits();
  }

  private refreshOutfits(): void {
    const stars = totalStars(this.save);
    const g = this.outfitGraphics;
    g.clear();
    OUTFITS.forEach((outfit, i) => {
      const x = 348 + i * 196;
      const unlocked = stars >= outfit.starsNeeded;
      const selected = this.save.outfit === outfit.id;
      g.fillStyle(0x000000, 0.25);
      g.fillRoundedRect(x - 91, 446 - 17, 182, 42, 21);
      g.fillStyle(selected ? 0xffb703 : unlocked ? 0xf2f7fb : 0x8a97a8, 0.97);
      g.fillRoundedRect(x - 91, 446 - 21, 182, 42, 21);
      if (selected) {
        g.lineStyle(4, 0xd98a06, 1);
        g.strokeRoundedRect(x - 91, 446 - 21, 182, 42, 21);
      }
      this.outfitLabels[i].setText(
        unlocked ? outfit.label : `${outfit.label}  ★${outfit.starsNeeded}`
      );
      this.outfitLabels[i].setColor(unlocked ? "#26303c" : "#e8eef4");
    });
  }

  update(time: number): void {
    (Object.keys(this.heroGraphics) as CharacterId[]).forEach((id, i) => {
      const g = this.heroGraphics[id];
      if (!g) return;
      const cx = id === "mursalin" ? 268 : 692;
      const selected = this.save.character === id;
      g.clear();
      // Soft shadow + reflection under the card hero.
      g.fillStyle(0x000000, 0.18);
      g.fillEllipse(cx, 360, 128, 17);
      drawAnimeHero(g, id, cx, 356, {
        lean: Math.sin(time / 900 + i * 2.1) * 0.03,
        bounceY: -Math.abs(Math.sin(time / 480 + i * 2.1)) * (selected ? 7 : 3),
        shake: 0,
        armMode: selected ? "wave" : "idle",
        expression: selected ? "relieved" : "relaxed",
        squashY: 1, timeMs: time + i * 700,
      }, { scale: selected ? 0.66 : 0.62 });
    });
  }
}

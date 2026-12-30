/**
 * Level select map — 50 levels in 5 world sections, scrollable by drag
 * or mouse wheel. Shows earned stars, boss crowns and locks.
 */

import { STAGE_W, STAGE_H, FONT_BODY, FONT_DISPLAY, applyHiDpi } from "../game/config";
import { LEVELS, WORLDS, CHAPTERS, BG_ICONS, chapterUnlocked, gateProgress } from "../game/levels";
import { loadSave, totalStars } from "../game/save";
import { sfx } from "../game/audio";
import { makeButton, drawStars, fitText } from "../ui/widgets";
import { paintMenuBackground } from "../entities/scene2d";

declare const Phaser: any;

const VIEW_TOP = 192;
const VIEW_BOTTOM = 482;
const SECTION_H = 196;
/** Safe margin: nothing on this screen crosses x=36..924 (design px). */
const SAFE = 36;

export class LevelSelectScene extends Phaser.Scene {
  private chapterIndex = 0;
  private scrollContainer: any;
  private scrollY = 0;
  private maxScroll = 0;
  private dragging = false;
  private dragStartY = 0;
  private scrollStartY = 0;
  private dragMoved = 0;

  constructor() {
    super("LevelSelect");
  }

  init(data: { chapter?: number }): void {
    if (data.chapter) this.chapterIndex = Math.max(0, Math.min(2, data.chapter - 1));
  }

  create(): void {
    applyHiDpi(this);
    const save = loadSave();
    sfx.muted = save.muted;
    this.scrollY = 0;

    const bgG = this.add.graphics().setDepth(0);
    paintMenuBackground(bgG);
    const dim = this.add.graphics().setDepth(1);
    dim.fillStyle(0x0a2436, 0.62);
    dim.fillRect(-160, -160, STAGE_W + 320, STAGE_H + 320);

    fitText(this.add.text(STAGE_W / 2, 40, "LEVEL MAP", {
      fontFamily: FONT_DISPLAY, resolution: 2, fontSize: "42px", color: "#ffd166", fontStyle: "800",
      stroke: "#7a3b06", strokeThickness: 7,
    }).setOrigin(0.5).setDepth(20), STAGE_W - SAFE * 2);
    fitText(this.add.text(STAGE_W / 2, 76,
      `⭐ ${totalStars(save)}/450    Score ${save.totalScore}`, {
      fontFamily: FONT_BODY, resolution: 2, fontSize: "19px", color: "#ffe9a8", fontStyle: "700",
    }).setOrigin(0.5).setDepth(20), STAGE_W - SAFE * 2);
    this.add.text(STAGE_W - SAFE, 76, "↕ scroll", {
      fontFamily: FONT_BODY, resolution: 2, fontSize: "14px", color: "#9fc4da", fontStyle: "600",
    }).setOrigin(1, 0.5).setDepth(20);

    // Chapter tabs with star gates (fully inside the safe margins).
    const chapter = CHAPTERS[this.chapterIndex];
    const chapterOpen = chapterUnlocked(chapter, save.stars);
    CHAPTERS.forEach((ch, i) => {
      const open = chapterUnlocked(ch, save.stars);
      const selected = i === this.chapterIndex;
      makeButton(this, 252 + i * 228, 114, 212, 44,
        open ? `CHAPTER ${ch.id}` : `CHAPTER ${ch.id} 🔒`,
        () => this.scene.restart({ chapter: ch.id }),
        {
          fill: selected ? 0xffb703 : open ? 0x2e7d9b : 0x5b6b7a,
          fillHover: selected ? 0xffc93c : 0x3799bd,
          textColor: selected ? "#3a2403" : "#ffffff",
          fontSize: 19, depth: 20,
        });
    });
    if (!chapterOpen) {
      const gate = gateProgress(chapter, save.stars);
      const bannerW = 520;
      const bannerX = STAGE_W / 2 - bannerW / 2;
      const banner = this.add.graphics().setDepth(20);
      banner.fillStyle(0x3a2403, 0.88);
      banner.fillRoundedRect(bannerX, 144, bannerW, 40, 20);
      banner.lineStyle(3, 0xffb703, 1);
      banner.strokeRoundedRect(bannerX, 144, bannerW, 40, 20);
      // Gate progress bar.
      banner.fillStyle(0xffffff, 0.25);
      banner.fillRoundedRect(bannerX + 28, 172, bannerW - 56, 7, 3);
      banner.fillStyle(0xffd166, 1);
      banner.fillRoundedRect(bannerX + 28, 172,
        Math.max(10, (bannerW - 56) * Math.min(1, gate.have / gate.need)), 7, 3);
      fitText(this.add.text(STAGE_W / 2, 158,
        `⭐ ${gate.have}/${gate.need} · Need ${Math.max(0, gate.need - gate.have)} more`, {
          fontFamily: FONT_BODY, resolution: 2, fontSize: "19px", color: "#ffe9a8", fontStyle: "700",
        }).setOrigin(0.5).setDepth(21), bannerW - 48);
    } else {
      fitText(this.add.text(STAGE_W / 2, 162, chapter.name, {
        fontFamily: FONT_DISPLAY, resolution: 2, fontSize: "21px", color: "#ffffff", fontStyle: "700",
        stroke: "#12303f", strokeThickness: 4,
      }).setOrigin(0.5).setDepth(20), STAGE_W - SAFE * 2);
    }

    // Scrollable world sections.
    this.scrollContainer = this.add.container(0, VIEW_TOP).setDepth(5);
    const maskShape = this.make.graphics({ x: 0, y: 0 }, false);
    maskShape.fillStyle(0xffffff, 1);
    maskShape.fillRect(0, VIEW_TOP, STAGE_W, VIEW_BOTTOM - VIEW_TOP);
    this.scrollContainer.setMask(maskShape.createGeometryMask());

    chapter.worlds.forEach((worldId, section) => {
      const sectionY = section * SECTION_H;
      // Full-width header bar inside the safe margins; world name left,
      // level range right, both on the same bar.
      const barX = SAFE;
      const barW = STAGE_W - SAFE * 2 - 22; // leave room for the scrollbar
      const header = this.add.graphics();
      header.fillStyle(0x000000, 0.25);
      header.fillRoundedRect(barX, sectionY + 10, barW, 40, 20);
      header.fillStyle(WORLDS[worldId].accent, 0.94);
      header.fillRoundedRect(barX, sectionY + 6, barW, 40, 20);
      header.fillStyle(0xffffff, 0.22);
      header.fillRoundedRect(barX, sectionY + 6, barW, 18, 9);
      const rangeLabel = `${this.chapterIndex * 50 + section * 10 + 1}–${this.chapterIndex * 50 + section * 10 + 10}`;
      const rangeText = this.add.text(barX + barW - 22, sectionY + 26, rangeLabel, {
        fontFamily: FONT_BODY, resolution: 2, fontSize: "18px", color: "#ffffff", fontStyle: "700",
      }).setOrigin(1, 0.5);
      const headerText = fitText(this.add.text(barX + 24, sectionY + 26,
        `${WORLDS[worldId].icon} ${section + 1}. ${WORLDS[worldId].name}`, {
          fontFamily: FONT_DISPLAY, resolution: 2, fontSize: "22px", color: "#ffffff", fontStyle: "700",
        }).setOrigin(0, 0.5), barW - rangeText.width - 72);
      this.scrollContainer.add([header, headerText, rangeText]);

      LEVELS.filter((l) => l.world === worldId && l.chapter === chapter.id).forEach((level, i) => {
        const col = i % 5;
        const row = Math.floor(i / 5);
        const x = 140 + col * 168;
        const y = sectionY + 86 + row * 76;
        this.buildLevelTile(level.id, x, y, chapterOpen ? save.unlocked : 0, save.stars[level.id] ?? 0, !!level.boss, level.metal, BG_ICONS[level.bg]);
      });
    });

    const contentH = chapter.worlds.length * SECTION_H;
    this.maxScroll = Math.max(0, contentH - (VIEW_BOTTOM - VIEW_TOP));

    // Scrollbar.
    const bar = this.add.graphics().setDepth(20);
    bar.fillStyle(0xffffff, 0.18);
    bar.fillRoundedRect(STAGE_W - 26, VIEW_TOP, 8, VIEW_BOTTOM - VIEW_TOP, 4);
    this.events.on("update", () => {
      bar.clear();
      bar.fillStyle(0xffffff, 0.18);
      bar.fillRoundedRect(STAGE_W - 26, VIEW_TOP, 8, VIEW_BOTTOM - VIEW_TOP, 4);
      const viewH = VIEW_BOTTOM - VIEW_TOP;
      const thumbH = Math.max(46, (viewH / contentH) * viewH);
      const thumbY = VIEW_TOP + (this.maxScroll ? (this.scrollY / this.maxScroll) * (viewH - thumbH) : 0);
      bar.fillStyle(0xffd166, 0.95);
      bar.fillRoundedRect(STAGE_W - 26, thumbY, 8, thumbH, 4);
    });

    // Drag + wheel scrolling.
    this.input.on("pointerdown", (pointer: any) => {
      const py = pointer.worldY ?? pointer.y;
      if (py < VIEW_TOP || py > VIEW_BOTTOM) return;
      this.dragging = true;
      this.dragMoved = 0;
      this.dragStartY = py;
      this.scrollStartY = this.scrollY;
    });
    this.input.on("pointermove", (pointer: any) => {
      if (!this.dragging) return;
      const dy = (pointer.worldY ?? pointer.y) - this.dragStartY;
      this.dragMoved = Math.max(this.dragMoved, Math.abs(dy));
      this.setScroll(this.scrollStartY - dy);
    });
    this.input.on("pointerup", () => {
      this.dragging = false;
    });
    this.input.on("wheel", (_pointer: any, _objs: any, _dx: number, dy: number) => {
      this.setScroll(this.scrollY + dy * 0.6);
    });

    makeButton(this, SAFE + 80, 510, 160, 46, "◀ MENU", () => this.scene.start("Menu"),
      { fill: 0x2e7d9b, fillHover: 0x3799bd, textColor: "#ffffff", fontSize: 21, depth: 20 });
    fitText(this.add.text(STAGE_W - SAFE, 510, "Boss every 10 · 150 Golden Final", {
      fontFamily: FONT_BODY, resolution: 2, fontSize: "16px", color: "#ffe9a8", fontStyle: "700",
      stroke: "#00000066", strokeThickness: 3,
    }).setOrigin(1, 0.5).setDepth(20), 430);
  }

  private setScroll(value: number): void {
    this.scrollY = Math.max(0, Math.min(this.maxScroll, value));
    this.scrollContainer.y = VIEW_TOP - this.scrollY;
  }

  private buildLevelTile(
    levelId: number,
    x: number,
    y: number,
    unlockedUpTo: number,
    stars: number,
    boss: boolean,
    metal?: "silver" | "golden",
    placeIcon = ""
  ): void {
    const unlocked = levelId <= unlockedUpTo;
    const g = this.add.graphics();
    g.fillStyle(0x000000, 0.3);
    g.fillRoundedRect(x - 58, y - 26, 116, 66, 16);
    g.fillStyle(
      !unlocked ? 0x5b6b7a : metal === "golden" ? 0xffd94d : metal === "silver" ? 0xdde6ee : 0xf2f7fb,
      1
    );
    g.fillRoundedRect(x - 58, y - 32, 116, 66, 16);
    g.fillStyle(0xffffff, 0.32);
    g.fillRoundedRect(x - 50, y - 27, 100, 24, 11);
    if (boss && unlocked) {
      g.lineStyle(4, metal === "golden" ? 0xd98a06 : 0x8a97a8, 1);
      g.strokeRoundedRect(x - 58, y - 32, 116, 66, 16);
    }
    this.scrollContainer.add(g);
    // Place icon tag (🛣️ rasta, 🌊 nodir, 🌳 jongol…) on every tile.
    if (placeIcon) {
      const tag = this.add.text(x - 46, y - 21, placeIcon, {
        fontFamily: FONT_BODY, resolution: 2, fontSize: "16px",
      }).setOrigin(0.5);
      this.scrollContainer.add(tag);
    }

    if (unlocked) {
      const num = this.add.text(x, y - 12, `${levelId}`, {
        fontFamily: FONT_DISPLAY, resolution: 2, fontSize: "30px",
        color: metal === "golden" ? "#7a3b06" : "#26303c", fontStyle: "800",
      }).setOrigin(0.5);
      const sg = this.add.graphics();
      drawStars(sg, x, y + 18, 9, stars);
      this.scrollContainer.add([num, sg]);
      if (boss) {
        const bossLabel = this.add.text(x + 40, y - 40, "BOSS", {
          fontFamily: FONT_DISPLAY, resolution: 2, fontSize: "13px", color: "#ffffff", fontStyle: "800",
          backgroundColor: "#d62828", padding: { x: 6, y: 2 },
        }).setOrigin(0.5);
        this.scrollContainer.add(bossLabel);
      }
      const hit = this.add.zone(x, y, 116, 70).setInteractive({ useHandCursor: true });
      hit.on("pointerup", () => {
        if (this.dragMoved > 12) return; // was a scroll drag, not a tap
        sfx.unlock();
        sfx.click();
        this.scene.start("Game", { levelId });
      });
      this.scrollContainer.add(hit);
    } else {
      // Padlock drawn by hand (no emoji icons).
      g.lineStyle(6, 0xd7dee8, 1);
      g.beginPath();
      g.arc(x, y - 6, 12, Math.PI, Math.PI * 2);
      g.strokePath();
      g.fillStyle(0xd7dee8, 1);
      g.fillRoundedRect(x - 16, y - 8, 32, 26, 6);
      g.fillStyle(0x5b6b7a, 1);
      g.fillCircle(x, y + 3, 4.5);
      g.fillRect(x - 2, y + 3, 4, 9);
      const num = this.add.text(x, y + 26, `${levelId}`, {
        fontFamily: FONT_BODY, resolution: 2, fontSize: "14px", color: "#d7dee8", fontStyle: "700",
      }).setOrigin(0.5);
      this.scrollContainer.add(num);
    }
  }
}

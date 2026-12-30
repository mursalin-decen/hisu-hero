/**
 * Gameplay scene — drag to aim (angle + power), release to shoot the
 * stream in a gravity arc into the toilet bowl.
 *
 * Systems in here:
 *  - Pressure meter: rises over time; face/legs/wobble react; maxing out
 *    triggers a funny dance + star penalty instead of game over.
 *  - Stream simulation (physics.ts droplets) with wind, lid timing,
 *    moving toilet, obstacles and the cat.
 *  - Scoring: stars from attempts + pressure, PERFECT centre bonus,
 *    confetti + "YOU DID IT!" overlay.
 */

import {
  STAGE_W, STAGE_H, FLOOR_Y, HERO_X, HERO_FEET_Y, STREAM_ORIGIN, HERO_SPRITE_H,
  AIM_MIN_DEG, AIM_MAX_DEG, SPEED_MIN, SPEED_MAX, FONT_BODY, FONT_DISPLAY, FONT_BANGLA, applyHiDpi,
} from "../game/config";
import { levelById, LEVELS, targetKind } from "../game/levels";
import { pickSurprise } from "../game/surprise";
import type { SurpriseVariant } from "../game/surprise";
import type { LevelDef } from "../game/levels";
import { CHARACTERS, pickLine } from "../game/characters";
import { launchVelocity, stepDroplet, trajectoryPoints, inRect } from "../game/physics";
import type { Droplet } from "../game/physics";
import { loadSave, storeSave } from "../game/save";
import type { SaveData } from "../game/save";
import { sfx } from "../game/audio";
import type { HeroMood } from "../entities/characterArt";
import { RIM_Y, BOWL_HALF_W } from "../entities/toiletArt";
import { paintBackground, drawTarget, drawCat, drawAtmosphere, drawObstacle, gradRect, gradRectH } from "../entities/scene2d";
import { drawAnimeHero, drawHeroSticker } from "../entities/animeHero";
import type { ArmMode, Expression } from "../entities/animeHero";
import { makeButton, drawStars, SpeechBubble, fitText } from "../ui/widgets";

declare const Phaser: any;

interface SplashParticle {
  x: number; y: number; vx: number; vy: number;
  life: number; maxLife: number; color: number; r: number;
}

interface ConfettiPiece {
  x: number; y: number; vx: number; vy: number;
  rot: number; vr: number; color: number; w: number; h: number;
}

const CONFETTI_COLORS = [0xffd166, 0xef476f, 0x06d6a0, 0x118ab2, 0xff9f1c, 0xc77dff];

export class GameScene extends Phaser.Scene {
  private level!: LevelDef;
  /** Random visual variant for this run (place/sky/weather/props). */
  private variant!: SurpriseVariant;
  /** Level def with the variant's bg — visuals only, mechanics untouched. */
  private viewLevel!: LevelDef;
  private save!: SaveData;

  // Graphics layers.
  private heroG: any;
  private heroReflG: any;
  private bgG: any;
  private targetG: any;
  private atmoG: any;
  private missUntil = 0;
  private hitStopUntil = 0;
  private fpsEma = 60;
  private qualityTier: "high" | "medium" | "low" = "high";
  // Suspension springs (toilet bounce/drift, hero lean + landing squash).
  private toiletSpring = { x: 0, y: 0, vx: 0, vy: 0, init: false };
  private heroLean = { a: 0, v: 0 };
  private heroSquash = { s: 0, v: 0, wasAirborne: false };
  private flashUntil = 0;
  private paused = false;
  private pauseOverlay: any = null;
  private splats: Array<{ x: number; y: number; r: number; age: number }> = [];
  private heroFxG: any;
  private aimG: any;
  private streamG: any;
  private fxG: any;
  private hudG: any;
  private fanG: any;
  private bubble!: SpeechBubble;
  private hudText: any;
  private windText: any;
  private hintText: any;

  // Run state.
  private pressure = 12;
  private attempts = 0;
  private penalty = false;
  private mood: HeroMood = "idle";
  private danceUntil = 0;
  private won = false;
  private overlayShown = false;

  // Aiming / shooting.
  private aiming = false;
  private aimAngle = 40;
  private aimSpeed = 620;
  private shooting = false;
  private emitUntil = 0;
  private shootStartedAt = 0;
  private droplets: Droplet[] = [];
  private bowlHits = 0;
  private perfectHits = 0;
  private lidHits = 0;
  private bucketHits = 0;
  private closestApproach = Infinity;
  private lastPlipAt = 0;

  // World dynamics.
  private toiletX = 0;
  private toiletY = FLOOR_Y;
  private lidOpen = 1;
  private flickerG: any;
  private nextKnockAt = 0;
  private nextShakeAt = 0;
  private knockPulseUntil = 0;
  private catRender = { visible: false, x: 0, y: 0, rotation: 0, startled: false };
  private catState: "present" | "jumping" | "gone" = "gone";
  private catJumpAt = 0;
  private splashes: SplashParticle[] = [];
  private puddles: Array<{ x: number; w: number }> = [];
  private confetti: ConfettiPiece[] = [];
  private startedAt = 0;

  constructor() {
    super("Game");
  }

  init(data: { levelId?: number }): void {
    this.level = levelById(data.levelId ?? 1);
  }

  create(): void {
    applyHiDpi(this);
    this.save = loadSave();
    sfx.muted = this.save.muted;
    // 🎲 Surprise roll: fresh background every start/retry. Only the
    // look changes — target kind/position and all mechanics stay as
    // designed (see game/surprise.ts).
    this.variant = pickSurprise(this.level);
    this.viewLevel = { ...this.level, bg: this.variant.bg };
    (window as any).__hisuSurprise = { level: this.level.id, ...this.variant };
    const theme = { accent: this.variant.accent, signText: this.variant.signText };

    // Reset run state (scene instance is reused across levels).
    this.pressure = 12;
    this.attempts = 0;
    this.penalty = false;
    this.mood = "idle";
    this.danceUntil = 0;
    this.won = false;
    this.overlayShown = false;
    this.aiming = false;
    this.shooting = false;
    this.droplets = [];
    this.splashes = [];
    this.puddles = [];
    this.confetti = [];
    this.toiletX = this.level.toiletX;
    this.toiletY = FLOOR_Y;
    this.lidOpen = 1;
    this.nextKnockAt = this.time.now + (this.level.knockSec ?? 999) * 1000;
    this.nextShakeAt = this.time.now + 2600;
    this.catState = this.level.cat ? "present" : "gone";
    this.startedAt = this.time.now;

    // Painted 3D-look scene layers (locked background, no drift).
    this.bgG = this.add.graphics().setDepth(0);
    paintBackground(this.bgG, this.viewLevel, this.variant);
    this.targetG = this.add.graphics().setDepth(4);
    this.atmoG = this.add.graphics().setDepth(11);
    this.qualityTier = this.save.quality === "auto" ? "high" : this.save.quality;
    this.fpsEma = 60;
    this.missUntil = 0;
    this.hitStopUntil = 0;
    // Bangla signboard on the BD er Rasta billboard (painted in scene2d).
    if (this.viewLevel.bg === "rasta") {
      fitText(this.add.text(454, 142, "এখানে প্রস্রাব নিষেধ", {
        fontFamily: FONT_BANGLA, resolution: 2,
        fontSize: "22px", color: "#d62828", fontStyle: "800",
      }).setOrigin(0.5).setDepth(3), 150);
      fitText(this.add.text(454, 174, "মামার চায়ের দোকান পাশেই!", {
        fontFamily: FONT_BANGLA, resolution: 2,
        fontSize: "15px", color: "#1e7a33", fontStyle: "700",
      }).setOrigin(0.5).setDepth(3), 150);
    }
    // Bangla sign + poster headlines on house-wall worlds.
    if (this.viewLevel.bg === "wall" || this.viewLevel.bg === "bazar") {
      fitText(this.add.text(474, 152, "এখানে প্রস্রাব নিষেধ", {
        fontFamily: FONT_BANGLA, resolution: 2,
        fontSize: "40px", color: "#d62828", fontStyle: "800",
      }).setOrigin(0.5).setDepth(3), 424);
      fitText(this.add.text(474, 196, this.viewLevel.bg === "bazar" ? "ধরা পড়লে জরিমানা ৫০০ টাকা!" : "ধরা পড়লে জরিমানা!", {
        fontFamily: FONT_BANGLA, resolution: 2,
        fontSize: "21px", color: "#26303c", fontStyle: "700",
      }).setOrigin(0.5).setDepth(3), 424);
    }
    this.toiletSpring = { x: this.level.toiletX, y: FLOOR_Y, vx: 0, vy: 0, init: true };
    this.heroLean = { a: 0, v: 0 };
    this.heroSquash = { s: 0, v: 0, wasAirborne: false };
    this.flashUntil = 0;
    this.paused = false;
    this.pauseOverlay = null;
    this.splats = [];
    // Per-world colour grade: tint wash + vignette + readability gradients.
    const grade = this.add.graphics().setDepth(12);
    grade.fillStyle(theme.accent, 0.07);
    grade.fillRect(0, 0, STAGE_W, STAGE_H);
    gradRect(grade, 0, 0, STAGE_W, 120, 0x06283d, 0x06283d, 0.3, 0);
    gradRectH(grade, 0, 0, 64, STAGE_H, 0x000000, 0.22, 0);
    gradRectH(grade, STAGE_W - 64, 0, 64, STAGE_H, 0x000000, 0, 0.22);
    gradRect(grade, 0, STAGE_H - 90, STAGE_W, 90, 0x000000, 0x000000, 0, 0.24);

    {
      // World sign plaque (fully inside safe margins, auto-fit text).
      const plaque = this.add.graphics().setDepth(2);
      plaque.fillStyle(0x000000, 0.25);
      plaque.fillRoundedRect(576, 122, 248, 50, 12);
      plaque.fillStyle(theme.accent, 0.95);
      plaque.fillRoundedRect(572, 118, 248, 50, 12);
      plaque.fillStyle(0xffffff, 0.25);
      plaque.fillRoundedRect(572, 118, 248, 22, 12);
      fitText(this.add.text(696, 143, theme.signText, {
        fontFamily: FONT_DISPLAY, resolution: 2, fontSize: "27px", color: "#ffffff", fontStyle: "800",
        stroke: "#00000055", strokeThickness: 3,
      }).setOrigin(0.5).setDepth(2), 224);
    }

    this.flickerG = this.add.graphics().setDepth(15);

    this.fanG = this.add.graphics().setDepth(3); // wind streaks
    // Hand-drawn anime hero (part-based skeletal animation) + his
    // wet-floor reflection drawn flipped under his feet.
    this.heroFxG = this.add.graphics().setDepth(6);
    this.heroReflG = this.add.graphics().setDepth(5);
    this.heroG = this.add.graphics().setDepth(7);
    this.aimG = this.add.graphics().setDepth(8);
    this.streamG = this.add.graphics().setDepth(9);
    this.fxG = this.add.graphics().setDepth(10);
    this.hudG = this.add.graphics().setDepth(20);
    this.bubble = new SpeechBubble(this, 268, 158, 30);

    this.buildHud();
    this.buildInput();

    this.hintText = fitText(this.add.text(STAGE_W / 2, STAGE_H - 24, this.level.hint, {
      fontFamily: FONT_BODY, resolution: 2, fontSize: "20px", color: "#ffffff", fontStyle: "700",
      stroke: "#12303f", strokeThickness: 5,
    }).setOrigin(0.5).setDepth(20), STAGE_W - 72);

    this.showSurpriseTag();
    const def = CHARACTERS[this.save.character];
    this.time.delayedCall(350, () => this.bubble.say(pickLine(def.lines.start), this.time.now));
    const aimParam = new URLSearchParams(window.location.search).get("aim");
    if (aimParam) {
      const [a, v] = aimParam.split(",").map(Number);
      if (a && v) {
        this.aimAngle = a;
        this.aimSpeed = v;
        this.aiming = true;
        this.time.delayedCall(900, () => { this.aiming = false; this.shoot(); });
      }
    }
  }

  /** Tiny "🎲 Nodir Par · Sunset" pill at level start, fades away. */
  private showSurpriseTag(): void {
    const label = this.variant.label;
    const w = Math.min(440, 44 + label.length * 10.2);
    const c = this.add.container(28 + w / 2, 104).setDepth(45).setScale(0.7).setAlpha(0);
    const g = this.add.graphics();
    g.fillStyle(0x000000, 0.3);
    g.fillRoundedRect(-w / 2, -15, w, 36, 18);
    g.fillStyle(0x12303f, 0.88);
    g.fillRoundedRect(-w / 2, -18, w, 36, 18);
    g.lineStyle(2.5, 0xffd166, 0.95);
    g.strokeRoundedRect(-w / 2, -18, w, 36, 18);
    const text = fitText(this.add.text(0, 0, label, {
      fontFamily: FONT_BODY, resolution: 2, fontSize: "19px", color: "#ffffff", fontStyle: "700",
    }).setOrigin(0.5), w - 28);
    c.add([g, text]);
    this.tweens.add({ targets: c, scale: 1, alpha: 1, duration: 320, ease: "Back.easeOut" });
    this.tweens.add({
      targets: c, alpha: 0, y: 92, delay: 2300, duration: 420,
      onComplete: () => c.destroy(),
    });
  }

  // ------------------------------------------------------------------ HUD
  private buildHud(): void {
    this.hudText = this.add.text(36, 26, "", {
      fontFamily: FONT_BODY, resolution: 2, fontSize: "19px", color: "#ffffff", fontStyle: "700",
      stroke: "#12303f", strokeThickness: 4, lineSpacing: 4,
    }).setDepth(21);

    this.add.text(STAGE_W / 2, 24, "PRESSURE", {
      fontFamily: FONT_DISPLAY, resolution: 2, fontSize: "17px", color: "#ffffff", fontStyle: "700",
      stroke: "#12303f", strokeThickness: 4,
    }).setOrigin(0.5, 0).setDepth(21);

    this.windText = this.add.text(0, 0, "", {
      fontFamily: FONT_BODY, resolution: 2, fontSize: "18px", color: "#ffffff", fontStyle: "700",
      stroke: "#12303f", strokeThickness: 4,
    }).setOrigin(0.5).setDepth(21);
    if (this.level.wind) {
      const dir = this.level.wind < 0 ? "◀◀◀" : "▶▶▶";
      this.windText.setText(`BATASH ${dir}`).setPosition(700, 232);
    }

    makeButton(this, STAGE_W - 342, 42, 52, 42, "⏸", () => this.togglePause(true),
      { fill: 0x5b6b7a, fillHover: 0x6e8091, textColor: "#ffffff", fontSize: 19, depth: 22 });
    makeButton(this, STAGE_W - 238, 42, 104, 42, "RESTART", () => this.scene.restart(),
      { fill: 0x2e7d9b, fillHover: 0x3799bd, textColor: "#ffffff", fontSize: 16, depth: 22 });
    makeButton(this, STAGE_W - 96, 42, 116, 42, "MENU", () => this.scene.start("Menu"),
      { fill: 0x2e7d9b, fillHover: 0x3799bd, textColor: "#ffffff", fontSize: 17, depth: 22 });
  }

  private drawHud(): void {
    const g = this.hudG;
    g.clear();
    // Pressure meter.
    const w = 330;
    const x = STAGE_W / 2 - w / 2;
    const y = 48;
    g.fillStyle(0x12303f, 0.72);
    g.fillRoundedRect(x - 6, y - 6, w + 12, 34, 17);
    g.fillStyle(0xffffff, 0.25);
    g.fillRoundedRect(x, y, w, 22, 11);
    const p = Math.max(0, Math.min(1, this.pressure / 100));
    const color = p < 0.45 ? 0x37b24d : p < 0.75 ? 0xffb703 : 0xe03131;
    if (p > 0.01) {
      g.fillStyle(color, 1);
      g.fillRoundedRect(x, y, Math.max(22, w * p), 22, 11);
      g.fillStyle(0xffffff, 0.35);
      g.fillRoundedRect(x + 4, y + 3, Math.max(14, w * p - 8), 8, 4);
    }
    // Danger ticks.
    g.lineStyle(2, 0xffffff, 0.55);
    for (const f of [0.45, 0.75]) g.lineBetween(x + w * f, y + 2, x + w * f, y + 20);

    this.hudText.setText(
      `Level ${this.level.id} · ${this.level.title}\n${this.variant.placeName}   Try: ${this.attempts}`
    );
  }

  /** Cute rounded pause popup with bounce-in spring. */
  private togglePause(on: boolean): void {
    if (on === this.paused) return;
    this.paused = on;
    if (!on) {
      this.pauseOverlay?.destroy();
      this.pauseOverlay = null;
      return;
    }
    const c = this.add.container(STAGE_W / 2, STAGE_H / 2).setDepth(60).setScale(0.6).setAlpha(0);
    const g = this.add.graphics();
    g.fillStyle(0x081c2a, 0.5);
    g.fillRect(-STAGE_W / 2, -STAGE_H / 2, STAGE_W, STAGE_H);
    g.fillStyle(0x000000, 0.28);
    g.fillRoundedRect(-196, -138, 392, 292, 34);
    g.fillStyle(0xfffaf0, 1);
    g.fillRoundedRect(-196, -148, 392, 292, 34);
    g.lineStyle(6, 0x2e7d9b, 1);
    g.strokeRoundedRect(-196, -148, 392, 292, 34);
    g.fillStyle(0x2e7d9b, 1);
    g.fillRoundedRect(-196, -148, 392, 74, 34);
    g.fillRect(-196, -110, 392, 36);
    const title = this.add.text(0, -112, "⏸ PAUSE", {
      fontFamily: FONT_DISPLAY, resolution: 2, fontSize: "36px", color: "#ffffff", fontStyle: "800",
    }).setOrigin(0.5);
    const sticker = this.add.graphics();
    drawHeroSticker(sticker, this.save.character, 132, -104, 0.34, this.time.now);
    c.add([g, title, sticker]);
    this.pauseOverlay = c;
    this.tweens.add({ targets: c, scale: 1, alpha: 1, duration: 380, ease: "Back.easeOut" });
    makeButton(this, STAGE_W / 2, STAGE_H / 2 - 28, 260, 56, "▶ RESUME", () => this.togglePause(false),
      { fill: 0x37b24d, fillHover: 0x40c057, textColor: "#ffffff", fontSize: 25, depth: 61 });
    makeButton(this, STAGE_W / 2, STAGE_H / 2 + 42, 260, 52, "↻ RESTART", () => this.scene.restart(),
      { fill: 0xffb703, fillHover: 0xffc93c, fontSize: 23, depth: 61 });
    makeButton(this, STAGE_W / 2, STAGE_H / 2 + 108, 260, 52, "MENU", () => this.scene.start("Menu"),
      { fill: 0x2e7d9b, fillHover: 0x3799bd, textColor: "#ffffff", fontSize: 23, depth: 61 });
    // Buttons live outside the container; destroy them with it.
    const buttons = this.children.list.slice(-3);
    const origDestroy = c.destroy.bind(c);
    c.destroy = (...args: any[]) => { buttons.forEach((b: any) => b.destroy()); return origDestroy(...args); };
  }

  // ---------------------------------------------------------------- Input
  private buildInput(): void {
    this.input.on("pointerdown", (pointer: any) => {
      sfx.unlock();
      if (this.paused || this.won || this.shooting || this.mood === "dance") return;
      if ((pointer.worldY ?? pointer.y) < 84) return; // HUD strip
      this.aiming = true;
      this.updateAimFromPointer(pointer);
    });
    this.input.on("pointermove", (pointer: any) => {
      if (this.aiming) this.updateAimFromPointer(pointer);
    });
    this.input.on("pointerup", (pointer: any) => {
      if (!this.aiming) return;
      this.aiming = false;
      this.updateAimFromPointer(pointer);
      this.shoot();
    });

    // Desktop keyboard aiming as a bonus.
    this.input.keyboard?.on("keydown", (event: KeyboardEvent) => {
      if (this.won || this.shooting || this.mood === "dance") return;
      if (event.key === "ArrowUp") { this.aimAngle = Math.min(AIM_MAX_DEG, this.aimAngle + 2); this.aiming = true; }
      if (event.key === "ArrowDown") { this.aimAngle = Math.max(AIM_MIN_DEG, this.aimAngle - 2); this.aiming = true; }
      if (event.key === "ArrowRight") { this.aimSpeed = Math.min(SPEED_MAX, this.aimSpeed + 25); this.aiming = true; }
      if (event.key === "ArrowLeft") { this.aimSpeed = Math.max(SPEED_MIN, this.aimSpeed - 25); this.aiming = true; }
      if (event.key === " " && this.aiming) { this.aiming = false; this.shoot(); }
    });
  }

  private updateAimFromPointer(pointer: any): void {
    // World coords = design coords at any display ratio / camera zoom.
    const px = pointer.worldX ?? pointer.x;
    const py = pointer.worldY ?? pointer.y;
    const dx = px - STREAM_ORIGIN.x;
    const dy = STREAM_ORIGIN.y - py;
    const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
    this.aimAngle = Math.max(AIM_MIN_DEG, Math.min(AIM_MAX_DEG, angle));
    const dist = Math.hypot(dx, dy);
    const f = Math.max(0, Math.min(1, (dist - 80) / 480));
    this.aimSpeed = SPEED_MIN + f * (SPEED_MAX - SPEED_MIN);
  }

  /** Aim wobble grows with pressure; Mursalin's perk steadies it. */
  private wobbleDeg(timeMs: number): number {
    const def = CHARACTERS[this.save.character];
    const p = this.pressure / 100;
    return Math.sin(timeMs / 130) * p * p * 4.6 * def.wobbleMul;
  }

  // -------------------------------------------------------------- Shooting
  private shoot(): void {
    if (this.won || this.shooting) return;
    this.shooting = true;
    this.attempts += 1;
    this.bowlHits = 0;
    this.perfectHits = 0;
    this.lidHits = 0;
    this.bucketHits = 0;
    this.closestApproach = Infinity;
    this.shootStartedAt = this.time.now;
    this.emitUntil = this.time.now + 1050;
    sfx.streamStart();
    if (this.hintText) this.hintText.setAlpha(0.35);
  }

  private emitDroplets(dt: number, timeMs: number): void {
    if (timeMs > this.emitUntil) return;
    const count = Math.max(1, Math.round(115 * dt));
    const baseAngle = this.aimAngle + this.wobbleDeg(timeMs);
    for (let i = 0; i < count; i++) {
      const angle = baseAngle + (Math.random() - 0.5) * 1.7;
      const speed = this.aimSpeed * (0.985 + Math.random() * 0.03);
      this.droplets.push({
        pos: { x: STREAM_ORIGIN.x, y: STREAM_ORIGIN.y },
        vel: launchVelocity(angle, speed),
        age: 0,
        alive: true,
        r: 3.4 + Math.random() * 2.2,
      });
    }
  }

  private updateDroplets(dt: number): void {
    const wind = this.level.wind ?? 0;
    const rimY = FLOOR_Y + RIM_Y;
    for (const d of this.droplets) {
      if (!d.alive) continue;
      // Two substeps so fast droplets can't tunnel through the lid/bowl.
      for (let s = 0; s < 2 && d.alive; s++) {
        stepDroplet(d, dt / 2, wind);
        this.collideDroplet(d, rimY);
      }
    }
    this.droplets = this.droplets.filter((d) => d.alive);
  }

  private collideDroplet(d: Droplet, _rimY: number): void {
    const rimY = this.toiletY + RIM_Y;
    const bowlHalfW = BOWL_HALF_W * (this.level.bowlScale ?? 1);
    const { x, y } = d.pos;
    const tx = this.toiletX;

    // Track closest approach for "Close chilo!" feedback.
    const distToBowl = Math.hypot(x - tx, y - rimY);
    if (distToBowl < this.closestApproach) this.closestApproach = distToBowl;

    // Cat startles and jumps away as the stream nears.
    if (this.catState === "present" && Math.hypot(x - tx, y - (rimY - 40)) < 105) {
      this.catState = "jumping";
      this.catJumpAt = this.time.now;
      sfx.catMeow();
      this.bubble.say("Biral palalo! Ekhon sujog!", this.time.now);
    }

    // Bowl opening.
    if (d.vel.y > 0 && y >= rimY - 6 && y <= rimY + 26 && Math.abs(x - tx) < bowlHalfW) {
      if (this.lidOpen < 0.45) {
        this.lidHits += 1;
        this.splash(x, rimY - 8, 0xf7d154, 3);
      } else {
        this.bowlHits += 1;
        if (Math.abs(x - tx) < 17) this.perfectHits += 1;
        this.splash(x, rimY + 2, 0x9fdcf5, 2);
        if (this.time.now - this.lastPlipAt > 140) {
          this.lastPlipAt = this.time.now;
          sfx.plip();
        }
      }
      d.alive = false;
      return;
    }

    const kind = targetKind(this.viewLevel.bg);
    if (kind === "wall" || kind === "tree") {
      // Stream splats on the wall / tree trunk behind the target ring.
      const wallX = kind === "wall" ? tx + 52 : tx + 34;
      if (d.vel.x > 0 && x >= wallX && y > FLOOR_Y - 330 && y < FLOOR_Y + 4) {
        this.splats.push({ x: wallX, y, r: 9 + Math.random() * 13, age: 0 });
        if (this.splats.length > 90) this.splats.shift();
        this.splash(wallX, y, 0xf7d154, 3);
        d.alive = false;
        return;
      }
    } else if (inRect(d.pos, tx + 44, this.toiletY - 194, 76, 122) ||
        (Math.abs(x - tx) < 64 && y > rimY + 18 && y < this.toiletY)) {
      // Tank + bowl/bucket body blocks the stream.
      this.splash(x, y, 0xf7d154, 3);
      d.alive = false;
      return;
    }

    // Obstacles (one or two).
    for (const ob of this.level.obstacles ?? []) {
      if (inRect(d.pos, ob.x - ob.width / 2, FLOOR_Y - ob.height, ob.width, ob.height)) {
        if (ob.kind === "bucket") this.bucketHits += 1;
        this.splash(x, y, ob.kind === "bucket" ? 0x9fdcf5 : 0xf7d154, 3);
        d.alive = false;
        return;
      }
    }

    // Floor.
    if (y >= FLOOR_Y + 8) {
      this.splash(x, FLOOR_Y + 8, 0xf7d154, 4);
      if (Math.random() < 0.24) this.puddles.push({ x, w: 26 + Math.random() * 34 });
      d.alive = false;
      return;
    }

    if (x < -30 || x > STAGE_W + 30 || y > STAGE_H + 30) d.alive = false;
  }

  private splash(x: number, y: number, color: number, count: number): void {
    for (let i = 0; i < count; i++) {
      this.splashes.push({
        x, y,
        vx: (Math.random() - 0.5) * 190,
        vy: -60 - Math.random() * 150,
        life: 0,
        maxLife: 0.4 + Math.random() * 0.3,
        color,
        r: 2 + Math.random() * 2.6,
      });
    }
  }

  private resolveShot(): void {
    this.shooting = false;
    const def = CHARACTERS[this.save.character];
    if (this.bowlHits >= 7) {
      this.winLevel();
      return;
    }
    sfx.miss();
    sfx.splash();
    let line: string;
    if (this.lidHits >= 6) line = pickLine(def.lines.lid);
    else if (this.bucketHits >= 10) line = pickLine(def.lines.bucket);
    else if (this.closestApproach < 95) line = pickLine(def.lines.close);
    else line = pickLine(def.lines.miss);
    this.missUntil = this.time.now + 1100;
    this.bubble.say(line, this.time.now);
    this.showMissToast(line);
  }

  /** Cute bounce-in toast card on a miss (short text, auto-hides). */
  private showMissToast(line: string): void {
    const c = this.add.container(STAGE_W / 2, STAGE_H - 92).setDepth(44).setScale(0.6).setAlpha(0);
    const g = this.add.graphics();
    const w = Math.min(560, 150 + line.length * 11);
    g.fillStyle(0x000000, 0.25);
    g.fillRoundedRect(-w / 2, -26, w, 58, 29);
    g.fillStyle(0xfffaf0, 0.97);
    g.fillRoundedRect(-w / 2, -32, w, 58, 29);
    g.lineStyle(4, 0xff9f1c, 1);
    g.strokeRoundedRect(-w / 2, -32, w, 58, 29);
    const sticker = this.add.graphics();
    drawHeroSticker(sticker, this.save.character, -w / 2 + 40, -4, 0.26, this.time.now);
    const text = fitText(this.add.text(24, -3, line, {
      fontFamily: FONT_BODY, resolution: 2, fontSize: "20px", color: "#26303c", fontStyle: "700",
    }).setOrigin(0.5), w - 110);
    c.add([g, sticker, text]);
    this.tweens.add({ targets: c, scale: 1, alpha: 1, duration: 340, ease: "Back.easeOut" });
    this.tweens.add({
      targets: c, alpha: 0, y: STAGE_H - 72, delay: 1700, duration: 320,
      onComplete: () => c.destroy(),
    });
  }

  // ------------------------------------------------------------------ Win
  private winLevel(): void {
    this.won = true;
    this.mood = "relieved";
    const def = CHARACTERS[this.save.character];
    const perfect = this.perfectHits >= Math.max(5, this.bowlHits * 0.42);

    let stars = this.attempts === 1 ? 3 : this.attempts <= 3 ? 2 : 1;
    if (stars === 3 && this.pressure > 85) stars = 2;
    if (this.penalty) stars = Math.max(1, stars - 1);

    const score = Math.max(
      200,
      1000 + Math.round((100 - this.pressure) * 5) + (perfect ? 500 : 0) - (this.attempts - 1) * 90
    );

    const prevStars = this.save.stars[this.level.id] ?? 0;
    this.save.stars[this.level.id] = Math.max(prevStars, stars);
    this.save.unlocked = Math.max(this.save.unlocked, Math.min(LEVELS.length, this.level.id + 1));
    this.save.totalScore += prevStars === 0 ? score : Math.round(score * 0.25);
    storeSave(this.save);

    sfx.success(perfect);
    this.flashUntil = this.time.now + (perfect ? 900 : 550); // bloom burst
    this.hitStopUntil = this.time.now + (perfect ? 130 : 80);
    if (perfect) this.cameras.main.shake(220, 0.005);
    this.bubble.say(pickLine(perfect ? def.lines.perfect : def.lines.hit), this.time.now, 3200);
    this.burstConfetti(perfect ? 170 : 110);
    this.time.delayedCall(850, () => this.showWinOverlay(stars, score, perfect));
  }

  private burstConfetti(count: number): void {
    for (let i = 0; i < count; i++) {
      this.confetti.push({
        x: this.toiletX + (Math.random() - 0.5) * 240,
        y: this.toiletY + RIM_Y - 30 - Math.random() * 120,
        vx: (Math.random() - 0.5) * 340,
        vy: -260 - Math.random() * 320,
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 14,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        w: 7 + Math.random() * 7,
        h: 4 + Math.random() * 6,
      });
    }
  }

  private showWinOverlay(stars: number, score: number, perfect: boolean): void {
    if (this.overlayShown) return;
    this.overlayShown = true;

    const dim = this.add.graphics().setDepth(40);
    dim.fillStyle(0x081c2a, 0.45);
    dim.fillRect(0, 0, STAGE_W, STAGE_H);

    const panel = this.add.container(STAGE_W / 2, 252).setDepth(41).setScale(0.6).setAlpha(0);
    const pg = this.add.graphics();
    pg.fillStyle(0x000000, 0.3);
    pg.fillRoundedRect(-252, -152, 504, 318, 30);
    pg.fillStyle(0xfffaf0, 1);
    pg.fillRoundedRect(-252, -162, 504, 318, 30);
    pg.lineStyle(6, 0xffb703, 1);
    pg.strokeRoundedRect(-252, -162, 504, 318, 30);

    const headline = this.add.text(0, -112, perfect ? "PERFECT!" : "YOU DID IT!", {
      fontFamily: FONT_DISPLAY, resolution: 2, fontSize: "58px", color: perfect ? "#e8590c" : "#2b8a3e",
      fontStyle: "800", stroke: "#ffffff", strokeThickness: 4,
    }).setOrigin(0.5);
    const sub = this.add.text(0, -62,
      `Level ${this.level.id} clear · Try ${this.attempts} · Score +${score}`, {
      fontFamily: FONT_BODY, resolution: 2, fontSize: "20px", color: "#5b6b7a", fontStyle: "700",
    }).setOrigin(0.5);
    const starG = this.add.graphics();
    // Hero face sticker peeking over the card corner + unlock line.
    const sticker = this.add.graphics();
    drawHeroSticker(sticker, this.save.character, 218, -148, 0.5, this.time.now);
    const unlock = this.add.text(0, 58,
      this.level.id < LEVELS.length ? `🔓 Level ${this.level.id + 1} unlocked!` : "🏆 Sob level clear!", {
        fontFamily: FONT_BODY, resolution: 2, fontSize: "19px", color: "#2b8a3e", fontStyle: "700",
      }).setOrigin(0.5);
    panel.add([pg, headline, sub, starG, sticker, unlock]);
    // Bounce-in spring (overshoot, then settle).
    this.tweens.add({ targets: panel, scale: 1.04, alpha: 1, duration: 300, ease: "Back.easeOut" });
    this.tweens.add({ targets: panel, scale: 1, delay: 300, duration: 220, ease: "Sine.easeInOut" });
    this.tweens.add({ targets: sticker, y: -8, duration: 520, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });

    // Big stars pop in one by one with a scale bounce.
    drawStars(starG, 0, -6, 34, 0);
    for (let i = 1; i <= stars; i++) {
      this.time.delayedCall(320 + i * 300, () => {
        drawStars(starG, 0, -6, 34, i);
        sfx.star(i);
        const pop = this.add.text((i - 2) * 76.5, 246, "⭐", {
          fontFamily: FONT_BODY, resolution: 2, fontSize: "44px",
        }).setOrigin(0.5).setDepth(42).setScale(0.2);
        this.tweens.add({
          targets: pop, scale: 1.25, duration: 200, ease: "Back.easeOut",
          onComplete: () => this.tweens.add({
            targets: pop, scale: 1, alpha: 0, duration: 260,
            onComplete: () => pop.destroy(),
          }),
        });
      });
    }

    const isLast = this.level.id >= LEVELS.length;
    makeButton(this, STAGE_W / 2 - 150, 372, 252, 60, isLast ? "LEVELS" : "NEXT ▶", () => {
      if (isLast) this.scene.start("LevelSelect");
      else this.scene.start("Game", { levelId: this.level.id + 1 });
    }, { fill: 0x37b24d, fillHover: 0x40c057, textColor: "#ffffff", fontSize: 30, depth: 42 });
    makeButton(this, STAGE_W / 2 + 138, 372, 252, 60, "REPLAY", () => this.scene.restart(),
      { fill: 0xffb703, fillHover: 0xffc93c, fontSize: 28, depth: 42 });
    makeButton(this, STAGE_W / 2, 448, 220, 50, "LEVEL MAP", () => this.scene.start("LevelSelect"),
      { fill: 0x2e7d9b, fillHover: 0x3799bd, textColor: "#ffffff", fontSize: 22, depth: 42 });
  }

  // --------------------------------------------------------------- Pressure
  private updatePressure(dt: number, timeMs: number): void {
    if (this.won || this.shooting) return;
    if (this.mood === "dance") {
      if (timeMs >= this.danceUntil) {
        this.mood = "idle";
        this.pressure = 52;
      }
      return;
    }
    const def = CHARACTERS[this.save.character];
    this.pressure += (100 / this.level.pressureSec) * def.pressureMul * dt;
    if (this.pressure >= 100) {
      this.pressure = 100;
      this.penalty = true;
      this.aiming = false;
      this.mood = "dance";
      this.danceUntil = timeMs + 1750;
      sfx.squeak();
      this.bubble.say(pickLine(def.lines.pressureMax), timeMs, 2000);
    }
  }

  // ------------------------------------------------------------ World state
  private updateWorld(timeMs: number, dt: number): void {
    const t = (timeMs - this.startedAt) / 1000;
    let targetX = this.level.toiletX;
    let targetY = FLOOR_Y;
    if (this.level.moving) {
      const { amplitude, periodSec } = this.level.moving;
      targetX = this.level.toiletX + Math.sin((t / periodSec) * Math.PI * 2) * amplitude;
    }
    if (this.level.lift) {
      const { amplitude, periodSec } = this.level.lift;
      targetY = FLOOR_Y - (Math.sin((t / periodSec) * Math.PI * 2) * 0.5 + 0.5) * amplitude * 1.7;
    }
    // Suspension: spring-damper chase gives the moving/lift toilet a
    // bouncy lag + overshoot (drift) instead of rigid sine motion.
    // Hitbox and visuals share the sprung position, so aim stays fair.
    const sp = this.toiletSpring;
    if (!sp.init) { sp.x = targetX; sp.y = targetY; sp.init = true; }
    const k = 85; // stiffness
    const c = 2 * Math.sqrt(k) * 0.38; // damping ratio ~0.38 = springy
    const steps = 2;
    const h = Math.min(dt, 0.033) / steps;
    for (let i = 0; i < steps; i++) {
      sp.vx += (-k * (sp.x - targetX) - c * sp.vx) * h;
      sp.vy += (-k * (sp.y - targetY) - c * sp.vy) * h;
      sp.x += sp.vx * h;
      sp.y += sp.vy * h;
    }
    this.toiletX = sp.x;
    this.toiletY = sp.y;
    if (this.level.lidCycleSec) {
      const phase = (t / this.level.lidCycleSec) % 1;
      // Open ~55% of the cycle, closed ~30%, smooth swings between.
      if (phase < 0.5) this.lidOpen = 1;
      else if (phase < 0.62) this.lidOpen = 1 - (phase - 0.5) / 0.12;
      else if (phase < 0.88) this.lidOpen = 0;
      else this.lidOpen = (phase - 0.88) / 0.12;
    } else {
      this.lidOpen = 1;
    }
  }

  private animateHero(timeMs: number, desperation: number, dt: number): void {
    const t = timeMs / 1000;
    let x = HERO_X;
    let bounceY = 0;
    let targetLean = -0.03 - desperation * 0.1; // lean back under pressure
    let armMode: ArmMode = "idle";
    let expression: Expression = desperation > 0.45 ? "desperate" : "relaxed";
    if (this.mood === "dance") {
      x += Math.sin(t * 11) * 12;
      bounceY = -Math.abs(Math.sin(t * 9)) * 30;
      targetLean = Math.sin(t * 11) * 0.16;
      armMode = "dance";
      expression = "dizzy";
    } else if (this.mood === "relieved") {
      bounceY = -Math.abs(Math.sin(t * 7)) * 34; // win jump
      targetLean = Math.sin(t * 7) * 0.05;
      armMode = "up";
      expression = "relieved";
    } else if (timeMs < this.missUntil) {
      armMode = "miss"; // slip + head-drop
      expression = "dizzy";
      targetLean = 0.14;
      x += Math.sin(t * 22) * 2.5;
    } else if (this.aiming || this.shooting) {
      armMode = "aim";
      targetLean -= 0.09; // lean back while aiming, arms forward
      if (this.shooting) targetLean -= Math.sin(t * 30) * 0.012; // recoil shudder
    }
    // Lean spring: soft overshoot (suspension feel).
    const lean = this.heroLean;
    const lk = 120, lc = 2 * Math.sqrt(lk) * 0.45;
    lean.v += (-lk * (lean.a - targetLean) - lc * lean.v) * dt;
    lean.a += lean.v * dt;
    // Landing squash spring.
    const airborne = bounceY < -7;
    if (this.heroSquash.wasAirborne && !airborne) this.heroSquash.v -= 2.6;
    this.heroSquash.wasAirborne = airborne;
    const sq = this.heroSquash;
    sq.v += (-180 * sq.s - 2 * Math.sqrt(180) * 0.32 * sq.v) * dt;
    sq.s += sq.v * dt;
    const squashY = 1 + Math.max(-0.09, Math.min(0.07, sq.s * 0.05));

    const pose = {
      lean: lean.a, bounceY, shake: desperation, armMode, expression,
      squashY, timeMs,
    };
    // Wet-floor reflection first (flipped, squashed, faded).
    this.heroReflG.clear();
    if (this.qualityTier !== "low") {
      drawAnimeHero(this.heroReflG, this.save.character,
        x + Math.sin(t * 3.1) * 2.2, FLOOR_Y + 10,
        { ...pose, bounceY: bounceY * 0.4 },
        { alpha: this.variant.weather === "rain" || this.level.rain ? 0.3 : 0.19, flipY: -0.52 });
    }
    // The hero himself, feet planted.
    this.heroG.clear();
    drawAnimeHero(this.heroG, this.save.character, x, HERO_FEET_Y, pose);

    // Contact shadow + outfit mat + dance notes.
    const g = this.heroFxG;
    g.clear();
    const lift = -bounceY;
    g.fillStyle(0x000000, Math.max(0.12, 0.32 - lift * 0.004));
    g.fillEllipse(x + 4, FLOOR_Y + 9, 150 - lift * 0.7, 21);
    if (this.save.outfit === "lungi") {
      g.fillStyle(0x2e8b6e, 0.9);
      g.fillEllipse(HERO_X + 4, FLOOR_Y + 11, 190, 29);
      g.lineStyle(3, 0xf2c14e, 0.85);
      for (let i = -3; i <= 3; i++) g.lineBetween(HERO_X + 4 + i * 26, FLOOR_Y - 1, HERO_X + 4 + i * 26, FLOOR_Y + 23);
    } else if (this.save.outfit === "suit") {
      g.fillStyle(0xb81f2d, 0.92);
      g.fillEllipse(HERO_X + 4, FLOOR_Y + 11, 198, 31);
      g.lineStyle(3, 0xffd94d, 0.9);
      g.strokeEllipse(HERO_X + 4, FLOOR_Y + 11, 182, 25);
    }
    if (this.mood === "dance") {
      g.fillStyle(0xffd166, 1);
      for (let i = 0; i < 3; i++) {
        const phase = (t * 0.9 + i * 0.33) % 1;
        const nx = x - 58 + i * 56 + Math.sin(t * 5 + i) * 7;
        const ny = HERO_FEET_Y - HERO_SPRITE_H - 6 - phase * 40;
        g.fillEllipse(nx, ny, 12, 9);
        g.fillRect(nx + 4, ny - 18, 3.5, 18);
        g.fillTriangle(nx + 4, ny - 18, nx + 14, ny - 13, nx + 4, ny - 9);
      }
    }
  }

  private drawFan(timeMs: number): void {
    const g = this.fanG;
    g.clear();
    if (!this.level.wind) return;
    // Wall fan prop (indoor) spinning fast.
    const outdoor = ["rasta", "nodir", "jongol", "wall", "bazar", "bridge"].includes(this.viewLevel.bg);
    if (!outdoor) {
      const fx = 700, fy = 168;
      g.fillStyle(0x000000, 0.18);
      g.fillCircle(fx + 4, fy + 6, 54);
      g.fillStyle(0xd7dee8, 1);
      g.fillCircle(fx, fy, 54);
      const dir0 = this.level.wind < 0 ? -1 : 1;
      for (let i = 0; i < 3; i++) {
        const a = timeMs / 28 * dir0 + (i * Math.PI * 2) / 3;
        g.fillStyle(0x9fb4c4, 1);
        g.fillEllipse(fx + Math.cos(a) * 27, fy + Math.sin(a) * 27, 44, 24);
      }
      g.lineStyle(4, 0x8a97a8, 1);
      g.strokeCircle(fx, fy, 54);
      g.strokeCircle(fx, fy, 38);
      g.fillStyle(0x5b6b7a, 1);
      g.fillCircle(fx, fy, 13);
    }
    const dir = this.level.wind < 0 ? -1 : 1;
    g.lineStyle(3, 0xffffff, 0.45);
    for (let i = 0; i < 6; i++) {
      const speed = 0.14 + i * 0.02;
      const phase = (timeMs * speed + i * 173) % 760;
      const sx = this.level.wind < 0 ? 880 - phase : 120 + phase;
      const sy = 190 + i * 38 + Math.sin(timeMs / 300 + i * 2) * 7;
      g.lineBetween(sx, sy, sx + dir * 34, sy);
    }
  }

  private drawAim(timeMs: number): void {
    const g = this.aimG;
    g.clear();
    if (!this.aiming || this.won || this.mood === "dance") return;
    const angle = this.aimAngle + this.wobbleDeg(timeMs);
    const rad = (angle * Math.PI) / 180;
    const powerF = (this.aimSpeed - SPEED_MIN) / (SPEED_MAX - SPEED_MIN);

    // Dotted trajectory preview (first ~0.6 s of flight).
    const pts = trajectoryPoints(STREAM_ORIGIN, angle, this.aimSpeed, this.level.wind ?? 0, 0.62, 0.055, FLOOR_Y);
    pts.forEach((p, i) => {
      g.fillStyle(0xffffff, 0.75 - i * 0.05);
      g.fillCircle(p.x, p.y, 4.6 - i * 0.22);
    });

    // Big chunky arrow.
    const len = 96 + powerF * 104;
    const tipX = STREAM_ORIGIN.x + Math.cos(rad) * len;
    const tipY = STREAM_ORIGIN.y - Math.sin(rad) * len;
    const baseX = STREAM_ORIGIN.x + Math.cos(rad) * 26;
    const baseY = STREAM_ORIGIN.y - Math.sin(rad) * 26;
    const perpX = Math.sin(rad);
    const perpY = Math.cos(rad);
    const shaftW = 11;
    const headLen = 34;
    const headW = 26;
    const hx = tipX - Math.cos(rad) * headLen;
    const hy = tipY + Math.sin(rad) * headLen;
    g.fillStyle(0x000000, 0.22);
    g.fillPoints([
      { x: baseX + perpX * shaftW, y: baseY + perpY * shaftW + 5 },
      { x: hx + perpX * shaftW, y: hy + perpY * shaftW + 5 },
      { x: hx + perpX * headW, y: hy + perpY * headW + 5 },
      { x: tipX, y: tipY + 5 },
      { x: hx - perpX * headW, y: hy - perpY * headW + 5 },
      { x: hx - perpX * shaftW, y: hy - perpY * shaftW + 5 },
      { x: baseX - perpX * shaftW, y: baseY - perpY * shaftW + 5 },
    ], true);
    g.fillStyle(powerF > 0.8 ? 0xe03131 : powerF > 0.5 ? 0xff9f1c : 0xffd166, 1);
    g.fillPoints([
      { x: baseX + perpX * shaftW, y: baseY + perpY * shaftW },
      { x: hx + perpX * shaftW, y: hy + perpY * shaftW },
      { x: hx + perpX * headW, y: hy + perpY * headW },
      { x: tipX, y: tipY },
      { x: hx - perpX * headW, y: hy - perpY * headW },
      { x: hx - perpX * shaftW, y: hy - perpY * shaftW },
      { x: baseX - perpX * shaftW, y: baseY - perpY * shaftW },
    ], true);
    g.fillStyle(0xffffff, 0.4);
    g.fillCircle(STREAM_ORIGIN.x, STREAM_ORIGIN.y, 13);
    g.fillStyle(0xffd166, 1);
    g.fillCircle(STREAM_ORIGIN.x, STREAM_ORIGIN.y, 8);
  }

  private drawStreamAndFx(dt: number): void {
    const g = this.streamG;
    g.clear();
    // Wet splat decals on wall/tree (fade slowly, drip downward).
    this.splats = this.splats.filter((s) => s.age < 7);
    for (const s of this.splats) {
      s.age += dt;
      const a = Math.max(0, 0.5 * (1 - s.age / 7));
      g.fillStyle(0x8a6a1f, a);
      g.fillEllipse(s.x, s.y, s.r * 1.5, s.r * 2.1);
      g.fillStyle(0xf7d154, a * 0.8);
      g.fillEllipse(s.x - s.r * 0.2, s.y - s.r * 0.3, s.r * 0.9, s.r * 1.3);
      g.fillRect(s.x - 2, s.y, 4, Math.min(46, s.age * 22)); // drip streak
    }
    // Puddles from earlier misses.
    for (const p of this.puddles) {
      g.fillStyle(0xf7d154, 0.5);
      g.fillEllipse(p.x, FLOOR_Y + 10, p.w, 9);
      g.fillStyle(0xffe89a, 0.55);
      g.fillEllipse(p.x - p.w * 0.18, FLOOR_Y + 8, p.w * 0.45, 5);
    }
    // The yellow stream: glossy droplets + subtle motion-blur streaks
    // behind fast droplets (never blurring HUD/text).
    for (const d of this.droplets) {
      g.fillStyle(0xf7c948, 0.95);
      g.fillCircle(d.pos.x, d.pos.y, d.r);
      g.fillStyle(0xffe89a, 0.9);
      g.fillCircle(d.pos.x - d.r * 0.3, d.pos.y - d.r * 0.3, d.r * 0.45);
    }
    if (this.droplets.length > 0) {
      g.lineStyle(3, 0xffd94d, 0.35);
      for (const d of this.droplets) {
        const speed = Math.hypot(d.vel.x, d.vel.y);
        if (speed < 260) continue;
        const trail = Math.min(0.045, speed / 26000);
        g.lineBetween(d.pos.x - d.vel.x * trail, d.pos.y - d.vel.y * trail, d.pos.x, d.pos.y);
      }
    }

    const fx = this.fxG;
    fx.clear();
    // Splash particles (drift with the fan wind).
    this.splashes = this.splashes.filter((s) => s.life < s.maxLife);
    for (const s of this.splashes) {
      s.life += dt;
      s.vy += 900 * dt;
      s.vx += (this.level.wind ?? 0) * 0.4 * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      fx.fillStyle(s.color, 1 - s.life / s.maxLife);
      fx.fillCircle(s.x, s.y, s.r);
    }
    // Confetti.
    this.confetti = this.confetti.filter((c) => c.y < STAGE_H + 30);
    for (const c of this.confetti) {
      c.vy += 620 * dt;
      c.vx *= 0.99;
      c.x += c.vx * dt + Math.sin(c.rot * 3) * 24 * dt;
      c.y += c.vy * dt;
      c.rot += c.vr * dt;
      const squash = Math.abs(Math.cos(c.rot));
      fx.fillStyle(c.color, 1);
      fx.fillRect(c.x - (c.w * squash) / 2, c.y - c.h / 2, Math.max(1.5, c.w * squash), c.h);
    }
  }

  // ----------------------------------------------------------------- Loop
  update(time: number, deltaMs: number): void {
    const dt = Math.min(0.033, deltaMs / 1000);
    if (this.paused) return;
    // Hit-stop: brief freeze on a winning hit for game feel.
    if (time < this.hitStopUntil) return;
    // Quality auto-scaling by fps (manual GFX setting pins the tier).
    if (deltaMs > 0 && deltaMs < 250) {
      this.fpsEma = this.fpsEma * 0.95 + (1000 / deltaMs) * 0.05;
      if (this.save.quality === "auto") {
        this.qualityTier = this.fpsEma < 38 ? "low" : this.fpsEma < 52 ? "medium" : "high";
      }
    }
    this.updateWorld(time, dt);
    this.updatePressure(dt, time);

    if (this.shooting) {
      this.emitDroplets(dt, time);
      this.updateDroplets(dt);
      const done = time > this.emitUntil && this.droplets.length === 0;
      const timedOut = time - this.shootStartedAt > 3400;
      if (done || timedOut) {
        this.droplets = [];
        this.resolveShot();
      }
    }

    // Hero — animate the whole real character sprite: lean back while
    // aiming, shake harder as pressure rises, dance on max pressure,
    // relieved bounce on a hit. Sweat drops overlay near the head.
    const desperation = this.won ? 0 : this.pressure / 100;
    this.animateHero(time, desperation, dt);

    // Door-knock queue: knock, shout, pressure jumps.
    if (this.level.knockSec && !this.won && this.mood !== "dance" && time >= this.nextKnockAt) {
      this.nextKnockAt = time + this.level.knockSec * 1000;
      sfx.knock();
      this.knockPulseUntil = time + 650;
      this.pressure = Math.min(97, this.pressure + 7);
      this.bubble.say("Bhai, taratari! Line ache!", time, 1600);
    }
    // Train shake.
    if (this.level.shake && time >= this.nextShakeAt) {
      this.nextShakeAt = time + 2400 + Math.random() * 1600;
      this.cameras.main.shake(320, 0.004);
    }
    // Light flicker overlay.
    this.flickerG.clear();
    if (this.level.flicker) {
      const n = Math.sin(time / 90) * Math.sin(time / 37) * Math.sin(time / 211);
      const dim = n > 0.55 ? 0.42 : n > 0.2 ? 0.18 : 0.05;
      this.flickerG.fillStyle(0x06121f, dim);
      this.flickerG.fillRect(0, 0, STAGE_W, STAGE_H);
    }

    // Cat state for the dynamic target layer.
    if (this.catState === "present") {
      this.catRender = { visible: true, x: this.toiletX - 4, y: this.toiletY + RIM_Y - 4, rotation: 0, startled: false };
    } else if (this.catState === "jumping") {
      const f = Math.min(1, (time - this.catJumpAt) / 620);
      const cx = this.toiletX - 4 + f * 190;
      const cy = this.toiletY + RIM_Y - 4 - Math.sin(f * Math.PI) * 150 + f * 66;
      this.catRender = { visible: true, x: cx, y: cy, rotation: f * 0.5, startled: true };
      if (f >= 1) {
        this.catState = "gone";
        this.catRender = {
          visible: true,
          x: Math.min(STAGE_W - 70, this.toiletX + 186),
          y: FLOOR_Y + 2, rotation: 0, startled: false,
        };
      }
    }
    // Dynamic 2D layers: target, cat, atmosphere, PERFECT flash bloom.
    this.targetG.clear();
    drawTarget(this.targetG, this.viewLevel, {
      x: this.toiletX, y: this.toiletY, lidOpen: this.lidOpen, timeMs: time,
      bowlScale: this.level.bowlScale ?? 1, metal: this.level.metal,
      lidCycle: !!this.level.lidCycleSec,
    });
    // Obstacles drawn exactly where they collide (any surprise place).
    const outdoorNow = ["rasta", "nodir", "jongol", "wall", "bazar", "bridge"].includes(this.viewLevel.bg);
    for (const ob of this.level.obstacles ?? []) drawObstacle(this.targetG, ob, outdoorNow);
    if (this.level.cat && this.catRender.visible) {
      drawCat(this.targetG, this.catRender.x, this.catRender.y + 74,
        this.catRender.rotation, this.catRender.startled, time);
    }
    const flash = Math.max(0, (this.flashUntil - time) / 900);
    if (flash > 0) {
      this.targetG.fillStyle(0xffe89a, flash * 0.35);
      this.targetG.fillCircle(this.toiletX, this.toiletY - 100, 90 + flash * 70);
      this.targetG.fillStyle(0xffffff, flash * 0.5);
      this.targetG.fillCircle(this.toiletX, this.toiletY - 100, 44 + flash * 34);
    }
    this.atmoG.clear();
    drawAtmosphere(this.atmoG, this.viewLevel, time, this.qualityTier, this.variant);
    // Background is LOCKED: no parallax/gyro drift while moving or
    // aiming — the backdrop never shifts under the player's finger.

    this.drawFan(time);
    this.drawAim(time);
    this.drawStreamAndFx(dt);
    this.drawHud();
    this.bubble.update(time);
  }
}

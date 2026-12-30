/**
 * Hero artwork — Mursalin & Rifat as polished 2.5D cartoon characters,
 * matching the approved CGPA Bachao! model:
 *   Mursalin: curly black hair, light blue shirt, loose navy tie,
 *             grey pants, white sneakers.
 *   Rifat:    curly black hair, black hoodie (orange inner lining),
 *             grey cargo pants, white sneakers.
 *
 * Drawn with Phaser Graphics in local space: origin at the feet,
 * character faces right, total height ≈ 215 units. Exactly one head,
 * two arms, two legs, nothing held in the hands. Facial expression is
 * driven by `desperation` (0 relaxed → 1 about to burst) and `mood`.
 */

import type { CharacterId, OutfitId } from "../game/config";
import { CHARACTERS } from "../game/characters";

export type HeroMood = "idle" | "relieved" | "dance";

export interface HeroDrawOptions {
  character: CharacterId;
  outfit: OutfitId;
  /** 0 = relaxed, 1 = maximum pressure. */
  desperation: number;
  mood: HeroMood;
  /** Milliseconds clock for shake / bounce / sweat animation. */
  timeMs: number;
}

type G = any; // Phaser.GameObjects.Graphics

function limb(g: G, x1: number, y1: number, x2: number, y2: number, width: number, color: number, alpha = 1): void {
  g.lineStyle(width, color, alpha);
  g.lineBetween(x1, y1, x2, y2);
  g.fillStyle(color, alpha);
  g.fillCircle(x1, y1, width / 2);
  g.fillCircle(x2, y2, width / 2);
}

function shoe(g: G, x: number, y: number): void {
  g.fillStyle(0xffffff, 1);
  g.fillRoundedRect(x - 15, y - 11, 34, 13, 6);
  g.fillStyle(0xd7dee8, 1);
  g.fillRoundedRect(x - 15, y - 3, 34, 5, 2);
  g.fillStyle(0x3b6ea5, 1);
  g.fillTriangle(x + 2, y - 10, x + 13, y - 4, x + 1, y - 3);
}

export function drawHero(g: G, opts: HeroDrawOptions): void {
  const def = CHARACTERS[opts.character];
  const d = Math.max(0, Math.min(1, opts.desperation));
  const t = opts.timeMs / 1000;
  const dancing = opts.mood === "dance";
  const relieved = opts.mood === "relieved";

  g.clear();

  // Animation drivers -------------------------------------------------------
  const shakeAmp = dancing ? 3 : d * d * 5.5;
  const shake = Math.sin(t * (10 + d * 26)) * shakeAmp;
  const bounce = dancing ? Math.abs(Math.sin(t * 9)) * 12 : Math.sin(t * 2.2) * 1.6;
  const lean = dancing ? Math.sin(t * 9) * 5 : -d * 5;
  const hipY = -88 - bounce;

  // Ground shadow -----------------------------------------------------------
  g.fillStyle(0x000000, 0.2);
  g.fillEllipse(4, 3, 104, 17);

  // Legs (exactly two) ------------------------------------------------------
  const stepL = dancing ? Math.sin(t * 9) * 14 : shake;
  const stepR = dancing ? -Math.sin(t * 9) * 14 : -shake;
  const footL = { x: -21 + stepL, y: -4 - (dancing ? Math.max(0, Math.sin(t * 9)) * 8 : 0) };
  const footR = { x: 27 + stepR, y: -4 - (dancing ? Math.max(0, -Math.sin(t * 9)) * 8 : 0) };
  const kneeL = { x: -17 + stepL * 0.5 + (dancing ? 0 : d * 6), y: -46 - bounce * 0.5 };
  const kneeR = { x: 21 + stepR * 0.5 - (dancing ? 0 : d * 6), y: -46 - bounce * 0.5 };

  const pants = opts.character === "rifat" ? 0x5b5f6b : 0x6b7280;
  const pantsDark = opts.character === "rifat" ? 0x464a55 : 0x555c69;
  const lungi = opts.outfit === "lungi";

  if (lungi) {
    // Bare lower legs under the lungi wrap.
    limb(g, kneeL.x, kneeL.y, footL.x, footL.y - 4, 15, def.skinShade);
    limb(g, kneeR.x, kneeR.y, footR.x, footR.y - 4, 15, def.skin);
  } else {
    limb(g, -12, hipY, kneeL.x, kneeL.y, 26, pantsDark);
    limb(g, kneeL.x, kneeL.y, footL.x, footL.y - 4, 22, pantsDark);
    limb(g, 14, hipY, kneeR.x, kneeR.y, 26, pants);
    limb(g, kneeR.x, kneeR.y, footR.x, footR.y - 4, 22, pants);
    if (opts.character === "rifat") {
      // Cargo pocket on the front leg.
      g.fillStyle(pantsDark, 1);
      g.fillRoundedRect(kneeR.x + 2, kneeR.y - 16, 15, 17, 3);
    }
  }
  shoe(g, footL.x, footL.y);
  shoe(g, footR.x, footR.y);

  // Lungi wrap --------------------------------------------------------------
  if (lungi) {
    const topY = hipY - 16;
    const botY = -36 - bounce * 0.4;
    g.fillStyle(0x2e8b6e, 1);
    g.fillPoints(
      [
        { x: -34, y: topY },
        { x: 36, y: topY },
        { x: 42 + shake * 0.4, y: botY },
        { x: -38 - shake * 0.4, y: botY },
      ],
      true
    );
    g.lineStyle(3, 0xf2c14e, 0.85);
    for (let i = -2; i <= 2; i++) g.lineBetween(i * 15, topY + 2, i * 17, botY - 2);
    g.lineStyle(3, 0x1f6b52, 0.8);
    g.lineBetween(-36, (topY + botY) / 2, 39, (topY + botY) / 2);
    g.fillStyle(0x256f57, 1);
    g.fillRoundedRect(-35, topY - 4, 72, 11, 5);
  }

  // Torso -------------------------------------------------------------------
  const torsoY = -128 - bounce;
  const suit = opts.outfit === "suit";
  const shirt = suit ? 0x27355e : opts.character === "mursalin" ? 0x7fb2e8 : 0x23232c;
  const shirtDark = suit ? 0x1b2747 : opts.character === "mursalin" ? 0x5d92cf : 0x15151d;

  if (opts.character === "rifat" && !suit) {
    // Hood resting behind the neck, orange inner lining.
    g.fillStyle(0xe8762c, 1);
    g.fillEllipse(-16 + lean, torsoY - 34, 44, 40);
    g.fillStyle(0x2b2b36, 1);
    g.fillEllipse(-20 + lean, torsoY - 38, 36, 32);
  }

  g.fillStyle(shirt, 1);
  g.fillRoundedRect(-43 + lean, torsoY - 38, 88, 86, 29);
  g.fillEllipse(1 + lean, torsoY + 22, 84, 52); // chubby belly
  // Soft 2.5D shading: darker right flank + belly highlight.
  g.fillStyle(shirtDark, 0.55);
  g.fillEllipse(34 + lean, torsoY + 4, 36, 78);
  g.fillStyle(0xffffff, 0.16);
  g.fillEllipse(-16 + lean, torsoY - 8, 36, 58);

  if (suit) {
    // White shirt V + red tie + lapels.
    g.fillStyle(0xf4f6fb, 1);
    g.fillTriangle(-6 + lean, torsoY - 36, 20 + lean, torsoY - 36, 7 + lean, torsoY + 6);
    g.fillStyle(0xc22f3d, 1);
    g.fillPoints(
      [
        { x: 3 + lean, y: torsoY - 34 },
        { x: 11 + lean, y: torsoY - 34 },
        { x: 13 + lean, y: torsoY + 18 },
        { x: 7 + lean, y: torsoY + 27 },
        { x: 1 + lean, y: torsoY + 18 },
      ],
      true
    );
  } else if (opts.character === "mursalin") {
    // Shirt placket + buttons, loose navy tie swinging with the shake.
    g.lineStyle(2, shirtDark, 0.8);
    g.lineBetween(8 + lean, torsoY - 30, 8 + lean, torsoY + 40);
    g.fillStyle(0xeaf2fd, 1);
    for (let i = 0; i < 3; i++) g.fillCircle(8 + lean, torsoY - 14 + i * 18, 2.4);
    const swing = Math.sin(t * (3 + d * 9)) * (3 + d * 7);
    g.fillStyle(0x1d2f5e, 1);
    g.fillPoints(
      [
        { x: 1 + lean, y: torsoY - 36 },
        { x: 13 + lean, y: torsoY - 36 },
        { x: 15 + lean + swing, y: torsoY + 26 },
        { x: 7 + lean + swing, y: torsoY + 38 },
        { x: -1 + lean + swing, y: torsoY + 26 },
      ],
      true
    );
    g.fillStyle(0x2c4480, 1);
    g.fillCircle(7 + lean, torsoY - 35, 5);
  } else {
    // Hoodie: orange inner lining at the neck, pocket, drawstrings.
    g.fillStyle(0xe8762c, 1);
    g.fillTriangle(-8 + lean, torsoY - 38, 24 + lean, torsoY - 38, 8 + lean, torsoY - 12);
    g.fillStyle(0x2e2e3a, 1);
    g.fillPoints(
      [
        { x: -20 + lean, y: torsoY + 16 },
        { x: 30 + lean, y: torsoY + 16 },
        { x: 24 + lean, y: torsoY + 42 },
        { x: -14 + lean, y: torsoY + 42 },
      ],
      true
    );
    g.lineStyle(2.5, 0x4a4a58, 1);
    g.strokePoints(
      [
        { x: -20 + lean, y: torsoY + 16 },
        { x: 30 + lean, y: torsoY + 16 },
        { x: 24 + lean, y: torsoY + 42 },
        { x: -14 + lean, y: torsoY + 42 },
      ],
      true
    );
    g.lineStyle(3.5, 0xe8762c, 1);
    g.lineBetween(0 + lean, torsoY - 26, -4 + lean, torsoY - 2);
    g.lineBetween(15 + lean, torsoY - 26, 19 + lean, torsoY - 2);
    g.fillStyle(0xe8762c, 0.9);
    g.fillRoundedRect(-2 + lean, torsoY - 2, 18, 13, 3);
  }

  // Arms (exactly two, hands empty, in front of the waist) ------------------
  const shoulderL = { x: -38 + lean, y: torsoY - 26 };
  const shoulderR = { x: 40 + lean, y: torsoY - 24 };
  let elbowL: { x: number; y: number };
  let elbowR: { x: number; y: number };
  let handL: { x: number; y: number };
  let handR: { x: number; y: number };
  if (dancing) {
    const wave = Math.sin(t * 9) * 10;
    elbowL = { x: -52, y: torsoY - 52 + wave };
    handL = { x: -44, y: torsoY - 92 + wave };
    elbowR = { x: 56, y: torsoY - 52 - wave };
    handR = { x: 50, y: torsoY - 92 - wave };
  } else if (relieved) {
    elbowL = { x: -50, y: torsoY - 6 };
    handL = { x: -40, y: torsoY - 48 };
    elbowR = { x: 56, y: torsoY - 10 };
    handR = { x: 52, y: torsoY - 54 };
  } else {
    // Two clearly separate arms: elbows out wide, forearms angled in at
    // different heights, hands apart in front of the waist — the stream
    // starts just ahead of them.
    const tremble = Math.sin(t * (14 + d * 30)) * d * 2.4;
    elbowL = { x: -55 + lean, y: torsoY + 34 };
    handL = { x: 4, y: hipY + 4 + tremble };
    elbowR = { x: 57 + lean, y: torsoY + 32 };
    handR = { x: 38, y: hipY - 4 - tremble };
  }
  // Back arm first (darker), then front arm — with a soft outline pass so
  // the two arms never merge into one shape.
  limb(g, shoulderL.x, shoulderL.y, elbowL.x, elbowL.y, 21, shirtDark);
  limb(g, elbowL.x, elbowL.y, handL.x, handL.y, 17, 0x6b4a35, 0.45);
  limb(g, elbowL.x, elbowL.y, handL.x, handL.y, 13.5, def.skinShade);
  g.fillStyle(shirtDark, 1);
  g.fillCircle(elbowL.x, elbowL.y, 11); // rolled sleeve cuff
  limb(g, shoulderR.x, shoulderR.y, elbowR.x, elbowR.y, 21, shirt);
  limb(g, elbowR.x, elbowR.y, handR.x, handR.y, 17, 0x6b4a35, 0.45);
  limb(g, elbowR.x, elbowR.y, handR.x, handR.y, 13.5, def.skin);
  g.fillStyle(shirt, 1);
  g.fillCircle(elbowR.x, elbowR.y, 11);
  g.fillStyle(def.skinShade, 1);
  g.fillCircle(handL.x, handL.y, 9.5);
  g.fillStyle(def.skin, 1);
  g.fillCircle(handR.x, handR.y, 10);

  // Neck + head -------------------------------------------------------------
  const headX = 6 + lean;
  const headY = torsoY - 66;
  g.fillStyle(def.skinShade, 1);
  g.fillRoundedRect(headX - 10, headY + 22, 20, 22, 7);

  g.fillStyle(def.skin, 1);
  g.fillCircle(headX, headY, 36);
  // Cheek shading for the 2.5D look.
  g.fillStyle(def.skinShade, 0.35);
  g.fillEllipse(headX + 24, headY + 12, 26, 44);
  // Light beard along the jaw (as in the reference model).
  g.fillStyle(0x3a2a22, 0.32);
  g.fillEllipse(headX + 4, headY + 27, 46, 24);
  g.fillStyle(def.skin, 1);
  g.fillEllipse(headX + 6, headY + 18, 34, 18);
  // Ear.
  g.fillStyle(def.skinShade, 1);
  g.fillCircle(headX - 34, headY + 2, 8);
  g.fillStyle(def.skin, 1);
  g.fillCircle(headX - 34, headY + 2, 4.5);

  // Curly black hair — a cluster of curls over the top of the head.
  g.fillStyle(def.hair, 1);
  const curls: Array<[number, number, number]> = [
    [-30, -16, 15], [-24, -30, 17], [-8, -38, 18], [9, -39, 18],
    [24, -33, 16], [33, -20, 14], [35, -6, 11], [-34, -2, 11],
    [-14, -26, 15], [4, -28, 16], [19, -24, 14],
  ];
  for (const [cx, cy, r] of curls) g.fillCircle(headX + cx, headY + cy, r);
  g.fillStyle(0xffffff, 0.14);
  g.fillCircle(headX - 12, headY - 38, 7);
  g.fillCircle(headX + 14, headY - 34, 5);

  // Face --------------------------------------------------------------------
  const eyeL = { x: headX - 9, y: headY + 1 };
  const eyeR = { x: headX + 17, y: headY + 1 };
  const browY = headY - 12 - (relieved ? 3 : 0) + d * 3;

  // Brows: relaxed arcs → angled down in desperation.
  g.lineStyle(4, 0x2a2019, 1);
  if (relieved) {
    g.beginPath(); g.arc(eyeL.x, browY + 4, 8, Math.PI * 1.15, Math.PI * 1.85); g.strokePath();
    g.beginPath(); g.arc(eyeR.x, browY + 4, 8, Math.PI * 1.15, Math.PI * 1.85); g.strokePath();
  } else {
    g.lineBetween(eyeL.x - 8, browY - d * 4, eyeL.x + 8, browY + d * 5);
    g.lineBetween(eyeR.x - 8, browY + d * 5, eyeR.x + 8, browY - d * 4);
  }

  // Eyes.
  if (relieved) {
    g.lineStyle(4, 0x241a14, 1);
    g.beginPath(); g.arc(eyeL.x, eyeL.y + 3, 7, Math.PI * 1.1, Math.PI * 1.9); g.strokePath();
    g.beginPath(); g.arc(eyeR.x, eyeR.y + 3, 7, Math.PI * 1.1, Math.PI * 1.9); g.strokePath();
  } else if (d > 0.72 && !dancing) {
    // Squeezed shut: > <
    g.lineStyle(4, 0x241a14, 1);
    g.lineBetween(eyeL.x - 7, eyeL.y - 5, eyeL.x + 6, eyeL.y);
    g.lineBetween(eyeL.x + 6, eyeL.y, eyeL.x - 7, eyeL.y + 5);
    g.lineBetween(eyeR.x + 7, eyeR.y - 5, eyeR.x - 6, eyeR.y);
    g.lineBetween(eyeR.x - 6, eyeR.y, eyeR.x + 7, eyeR.y + 5);
  } else {
    const wide = 1 + d * 0.45;
    g.fillStyle(0xffffff, 1);
    g.fillEllipse(eyeL.x, eyeL.y, 13 * wide, 15 * wide);
    g.fillEllipse(eyeR.x, eyeR.y, 13 * wide, 15 * wide);
    const lookX = dancing ? Math.sin(t * 9) * 2 : 3;
    g.fillStyle(0x241a14, 1);
    g.fillCircle(eyeL.x + lookX, eyeL.y + 1, 3.6);
    g.fillCircle(eyeR.x + lookX, eyeR.y + 1, 3.6);
    g.fillStyle(0xffffff, 1);
    g.fillCircle(eyeL.x + lookX + 1.4, eyeL.y - 0.6, 1.3);
    g.fillCircle(eyeR.x + lookX + 1.4, eyeR.y - 0.6, 1.3);
  }

  // Nose + cheeks.
  g.lineStyle(3, def.skinShade, 1);
  g.beginPath(); g.arc(headX + 6, headY + 9, 5, Math.PI * 0.1, Math.PI * 0.75); g.strokePath();
  g.fillStyle(0xf28b82, relieved ? 0.55 : 0.25 + d * 0.3);
  g.fillEllipse(headX - 20, headY + 13, 15, 9);
  g.fillEllipse(headX + 28, headY + 13, 13, 9);

  // Mouth.
  const mouthX = headX + 5;
  const mouthY = headY + 21;
  if (relieved) {
    g.fillStyle(0x7c2d2d, 1);
    g.fillEllipse(mouthX, mouthY + 2, 26, 17);
    g.fillStyle(0xffffff, 1);
    g.fillRoundedRect(mouthX - 11, mouthY - 5, 22, 7, 3);
    g.fillStyle(0xe56b6b, 1);
    g.fillEllipse(mouthX, mouthY + 7, 15, 7);
  } else if (dancing) {
    g.fillStyle(0x7c2d2d, 1);
    g.fillEllipse(mouthX, mouthY + 1, 18, 20);
    g.fillStyle(0xe56b6b, 1);
    g.fillEllipse(mouthX, mouthY + 6, 11, 8);
  } else if (d > 0.45) {
    // Gritted-teeth grimace.
    g.fillStyle(0xffffff, 1);
    g.fillRoundedRect(mouthX - 13, mouthY - 5, 27, 12, 5);
    g.lineStyle(2, 0x9aa3ad, 1);
    for (let i = -1; i <= 1; i++) g.lineBetween(mouthX + i * 8, mouthY - 5, mouthX + i * 8, mouthY + 7);
    g.lineStyle(2.5, 0x7c4a3a, 1);
    g.strokeRoundedRect(mouthX - 13, mouthY - 5, 27, 12, 5);
  } else if (d > 0.18) {
    // Wavy worried mouth.
    g.lineStyle(3.5, 0x7c4a3a, 1);
    g.beginPath();
    for (let i = 0; i <= 4; i++) {
      const px = mouthX - 12 + i * 6;
      const py = mouthY + (i % 2 === 0 ? 2.5 : -2.5);
      if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
    }
    g.strokePath();
  } else {
    g.lineStyle(4, 0x7c4a3a, 1);
    g.beginPath(); g.arc(mouthX, mouthY - 4, 11, Math.PI * 0.15, Math.PI * 0.85); g.strokePath();
  }

  // Sweat drops when the pressure is on.
  if (d > 0.35 && !relieved) {
    g.fillStyle(0x7fd4f7, 0.95);
    const drops = d > 0.75 ? 4 : 2;
    for (let i = 0; i < drops; i++) {
      const phase = (t * 1.6 + i * 0.37) % 1;
      const dx = headX - 38 + i * 26 + Math.sin(i * 7) * 5;
      const dy = headY - 26 + phase * 46;
      const s = 4.5 * (1 - phase * 0.4);
      g.fillTriangle(dx - s, dy + s, dx + s, dy + s, dx, dy - s * 1.7);
      g.fillCircle(dx, dy + s, s);
    }
  }

  // Dance music notes.
  if (dancing) {
    g.fillStyle(0xffd166, 1);
    for (let i = 0; i < 3; i++) {
      const phase = (t * 0.9 + i * 0.33) % 1;
      const nx = headX - 46 + i * 44 + Math.sin(t * 5 + i) * 6;
      const ny = headY - 52 - phase * 34;
      g.fillEllipse(nx, ny, 11, 8);
      g.fillRect(nx + 4, ny - 17, 3, 17);
      g.fillTriangle(nx + 4, ny - 17, nx + 13, ny - 13, nx + 4, ny - 9);
    }
  }
}

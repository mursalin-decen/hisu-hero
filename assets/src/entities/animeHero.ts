/**
 * Hand-drawn anime heroes — part-based skeletal 2D characters drawn
 * with vector shapes every frame (no photo sprites, no 3D models).
 *
 * Mursalin: curly black hair, light blue shirt, loose navy tie that
 * swings, grey pants, white sneakers, backpack.
 * Rifat: curly black hair, black hoodie with orange lining, pocket +
 * strings, grey cargo pants, white sneakers.
 *
 * Rig: hips/knees/ankles, shoulders/elbows/wrists, neck/head with
 * blinking anime eyes and expression changes (relaxed / desperate /
 * relieved / dizzy). Feet stay planted; pressure shakes the knees.
 */

import type { CharacterId } from "../game/config";

export type Expression = "relaxed" | "desperate" | "relieved" | "dizzy";
export type ArmMode = "idle" | "aim" | "up" | "dance" | "miss" | "wave";

export interface HeroPose {
  /** Lean angle (radians, negative = lean back). */
  lean: number;
  /** Vertical bounce offset px (negative = airborne). */
  bounceY: number;
  /** Knee-shake amplitude 0..1 (pressure). */
  shake: number;
  armMode: ArmMode;
  expression: Expression;
  /** Squash factor around 1. */
  squashY: number;
  timeMs: number;
}

interface Pt { x: number; y: number }

const SKIN = 0xf2b98a;
const SKIN_SHADE = 0xd99a68;
const HAIR = 0x1c1a24;
const HAIR_HI = 0x3a3648;

function limb(g: any, a: Pt, b: Pt, width: number, color: number, outline: number): void {
  g.lineStyle(width + 3.5, outline, 1);
  g.lineBetween(a.x, a.y, b.x, b.y);
  g.lineStyle(width, color, 1);
  g.lineBetween(a.x, a.y, b.x, b.y);
  g.fillStyle(color, 1);
  g.fillCircle(a.x, a.y, width / 2);
  g.fillCircle(b.x, b.y, width / 2);
}

function poly(g: any, pts: Pt[], fill: number, outline: number, alpha = 1): void {
  g.fillStyle(fill, alpha);
  g.fillPoints(pts, true);
  g.lineStyle(3, outline, alpha);
  g.strokePoints(pts, true);
}

/**
 * Draw the hero standing with feet at (x, feetY), ~308px tall.
 * flipY draws the wet-floor reflection (squashed, faded).
 */
export function drawAnimeHero(
  g: any,
  id: CharacterId,
  x: number,
  feetY: number,
  pose: HeroPose,
  opts: { alpha?: number; flipY?: number; scale?: number } = {}
): void {
  const alpha = opts.alpha ?? 1;
  const flip = opts.flipY ?? 1;
  const s = opts.scale ?? 1;
  const t = pose.timeMs / 1000;
  const mursalin = id === "mursalin";
  const shirt = mursalin ? 0x6aa8e8 : 0x23232e;
  const shirtShade = mursalin ? 0x4a84c4 : 0x15151d;
  const pants = mursalin ? 0x6e7683 : 0x5c6068;
  const pantsShade = mursalin ? 0x565e6a : 0x454a52;
  const outline = 0x2a2438;

  const X = (px: number) => x + px * s;
  const Y = (py: number) => feetY + (py + pose.bounceY) * s * flip * pose.squashY;
  const P = (px: number, py: number): Pt => ({ x: X(px), y: Y(py) });

  const breathe = Math.sin(t * 2.1) * 2.2;
  const shakeAmp = pose.shake * pose.shake * 7;
  const kneeShakeF = Math.sin(t * (14 + pose.shake * 26)) * shakeAmp;
  const kneeShakeB = Math.sin(t * (14 + pose.shake * 26) + 2.4) * shakeAmp;
  const dance = pose.armMode === "dance";
  const danceSway = dance ? Math.sin(t * 11) * 10 : 0;

  // --- Legs (feet planted, knees bounce/shake) ---
  const hipF = P(7 + danceSway * 0.4, -148);
  const hipB = P(-9 + danceSway * 0.4, -148);
  const kneeF = P(24 + kneeShakeF, -76 - pose.shake * 4);
  const kneeB = P(-22 + kneeShakeB, -78 - pose.shake * 4);
  const ankleF = P(30, -12);
  const ankleB = P(-36, -12);
  // Back leg first (darker), then front leg.
  limb(g, hipB, kneeB, 25 * s, pantsShade, outline);
  limb(g, kneeB, ankleB, 20 * s, pantsShade, outline);
  limb(g, hipF, kneeF, 26 * s, pants, outline);
  limb(g, kneeF, ankleF, 21 * s, pants, outline);
  if (!mursalin) {
    // Cargo pockets.
    g.fillStyle(pantsShade, alpha);
    g.fillRoundedRect(X(14), Y(-96), 20 * s, 24 * s * flip, 5);
    g.fillRoundedRect(X(-38), Y(-98), 18 * s, 22 * s * flip, 5);
  }
  // Shoes (white sneakers, planted flat).
  for (const [ankle, front] of [[ankleB, false], [ankleF, true]] as Array<[Pt, boolean]>) {
    const toe = front ? 30 : 24;
    poly(g, [
      { x: ankle.x - 13 * s, y: Y(-16) },
      { x: ankle.x + toe * s, y: Y(-15) },
      { x: ankle.x + (toe + 5) * s, y: Y(-4) },
      { x: ankle.x - 14 * s, y: Y(-3) },
    ], 0xf7fafc, outline, alpha);
    g.fillStyle(mursalin ? 0x2e6ac4 : 0xe8590c, alpha);
    g.fillRect(ankle.x - 12 * s, Y(-8), (toe + 14) * s, 4.5 * s * flip);
    g.fillStyle(0xffffff, alpha * 0.75);
    g.fillEllipse(ankle.x + toe * 0.4 * s, Y(-13), 22 * s, 5 * s);
  }

  // --- Torso ---
  const leanX = Math.sin(pose.lean) * 92 + danceSway;
  const hipC = P(danceSway * 0.4, -152);
  const shoulderC = P(leanX, -238 + breathe);
  const shoulderF = P(leanX + 24, -232 + breathe);
  const shoulderB = P(leanX - 22, -232 + breathe);
  // Backpack behind Mursalin's torso.
  if (mursalin) {
    poly(g, [
      P(leanX - 52, -246 + breathe), P(leanX - 14, -252 + breathe),
      P(leanX - 8, -168), P(leanX - 48, -160),
    ], 0x2e3440, outline, alpha);
    g.fillStyle(0x454f5e, alpha);
    g.fillRoundedRect(X(leanX - 46), Y(-228 + breathe), 26 * s, 40 * s * flip, 8);
  }
  // Hood behind Rifat's head/shoulders.
  if (!mursalin) {
    g.fillStyle(0xe8762c, alpha);
    g.fillEllipse(X(leanX - 8), Y(-252 + breathe), 62 * s, 52 * s, );
    g.fillStyle(0x23232e, alpha);
    g.fillEllipse(X(leanX - 12), Y(-254 + breathe), 52 * s, 44 * s);
  }
  // Torso body.
  poly(g, [
    P(-24 + danceSway * 0.4, -156), P(26 + danceSway * 0.4, -156),
    P(leanX + 27, -238 + breathe), P(leanX - 25, -238 + breathe),
  ], shirt, outline, alpha);
  // Shirt shading + buttons / hoodie pocket + strings.
  poly(g, [
    P(8 + danceSway * 0.4, -156), P(26 + danceSway * 0.4, -156),
    P(leanX + 27, -238 + breathe), P(leanX + 12, -238 + breathe),
  ], shirtShade, shirtShade, alpha * 0.55);
  if (mursalin) {
    g.fillStyle(0xffffff, alpha);
    for (let i = 0; i < 4; i++) {
      g.fillCircle(X(leanX * (0.35 + i * 0.16) + 4), Y(-226 + i * 19 + breathe * 0.6), 2.6 * s);
    }
    // Collar.
    poly(g, [P(leanX - 14, -242 + breathe), P(leanX + 3, -224 + breathe), P(leanX + 18, -242 + breathe)],
      0x8fc0f2, outline, alpha);
    // Loose navy tie, swinging with lean/dance.
    const tieSwing = Math.sin(t * 3.2) * 7 + pose.lean * 46 + (dance ? Math.sin(t * 11) * 14 : 0);
    poly(g, [
      P(leanX + 1, -236 + breathe), P(leanX + 11, -236 + breathe),
      P(leanX + 9 + tieSwing, -168), P(leanX + 3 + tieSwing, -152),
      P(leanX - 3 + tieSwing, -168),
    ], 0x1d3468, outline, alpha);
    g.fillStyle(0x2a4a8c, alpha);
    g.fillCircle(X(leanX + 6), Y(-234 + breathe), 5.5 * s);
    // Backpack strap.
    g.lineStyle(9 * s, 0x2e3440, alpha);
    g.lineBetween(X(leanX + 22), Y(-234 + breathe), X(2 + danceSway * 0.4), Y(-168));
  } else {
    // Hoodie pocket + orange strings + zip line.
    poly(g, [P(-16, -196), P(20, -196), P(15, -160), P(-11, -160)], 0x2e2e3a, outline, alpha);
    g.lineStyle(4 * s, 0xe8762c, alpha);
    const strSwing = Math.sin(t * 3.6) * 4;
    g.lineBetween(X(leanX - 6), Y(-238 + breathe), X(leanX - 9 + strSwing), Y(-206));
    g.lineBetween(X(leanX + 12), Y(-238 + breathe), X(leanX + 15 + strSwing), Y(-206));
    g.fillStyle(0xe8762c, alpha);
    g.fillCircle(X(leanX - 9 + strSwing), Y(-204), 3.4 * s);
    g.fillCircle(X(leanX + 15 + strSwing), Y(-204), 3.4 * s);
  }
  void hipC; void shoulderC;
  // Volumetric cloth shading: fold lines, AO under collar/pocket,
  // warm rim light down the window side of the torso.
  g.lineStyle(3 * s, shirtShade, alpha * 0.8);
  for (const fx of [-12, 2, 16]) {
    g.beginPath();
    g.arc(X(leanX + fx), Y(-196 + breathe * 0.5), 34 * s, Math.PI * 0.25, Math.PI * 0.8);
    g.strokePath();
  }
  g.fillStyle(0x000000, alpha * 0.16);
  g.fillEllipse(X(leanX + 2), Y(-234 + breathe), 44 * s, 15 * s);
  g.fillEllipse(X(2 + danceSway * 0.4), Y(-158), 52 * s, 13 * s);
  g.lineStyle(5 * s, 0xffe9b8, alpha * 0.85);
  g.lineBetween(X(leanX + 26), Y(-234 + breathe), X(25 + danceSway * 0.4), Y(-160));
  // Pants creases + rim.
  g.lineStyle(3 * s, pantsShade, alpha * 0.9);
  g.lineBetween(X(14), Y(-140), X(28), Y(-20));
  g.lineBetween(X(-14), Y(-140), X(-32), Y(-20));
  g.lineStyle(4 * s, 0xffe9b8, alpha * 0.55);
  g.lineBetween(X(30), Y(-120), X(38), Y(-24));

  // --- Arms ---
  const armPose = (front: boolean): { elbow: Pt; wrist: Pt } => {
    const sh = front ? shoulderF : shoulderB;
    const sway = Math.sin(t * 2.1 + (front ? 0 : 1.6)) * 3;
    switch (pose.armMode) {
      case "aim": // both arms forward-down, holding steady
        return front
          ? { elbow: P(leanX + 52, -196), wrist: P(leanX + 72, -158) }
          : { elbow: P(leanX + 34, -188), wrist: P(leanX + 58, -150) };
      case "up": // win jump, arms up
        return front
          ? { elbow: P(leanX + 48, -286), wrist: P(leanX + 62, -330 + Math.sin(t * 9) * 6) }
          : { elbow: P(leanX - 46, -286), wrist: P(leanX - 60, -328 + Math.cos(t * 9) * 6) };
      case "dance":
        return front
          ? { elbow: P(leanX + 52, -252 + Math.sin(t * 11) * 16), wrist: P(leanX + 44, -306 + Math.sin(t * 11 + 1) * 14) }
          : { elbow: P(leanX - 50, -210 + Math.cos(t * 11) * 14), wrist: P(leanX - 66, -160) };
      case "miss": // head-drop, arms droop
        return front
          ? { elbow: P(leanX + 34, -182), wrist: P(leanX + 30, -128) }
          : { elbow: P(leanX - 34, -182), wrist: P(leanX - 30, -130) };
      case "wave":
        return front
          ? { elbow: P(leanX + 46, -278), wrist: P(leanX + 58 + Math.sin(t * 7) * 13, -322) }
          : { elbow: P(leanX - 36, -192 + sway), wrist: P(leanX - 30, -146) };
      default: // idle, slight sway; desperate = hands near waist, fidget
        if (pose.expression === "desperate") {
          return front
            ? { elbow: P(leanX + 44, -198), wrist: P(leanX + 30 + Math.sin(t * 17) * 3, -162) }
            : { elbow: P(leanX - 40, -196), wrist: P(leanX - 16 + Math.cos(t * 17) * 3, -160) };
        }
        return front
          ? { elbow: P(leanX + 40, -190 + sway), wrist: P(leanX + 34, -144 + sway) }
          : { elbow: P(leanX - 38, -190 - sway), wrist: P(leanX - 32, -146 - sway) };
    }
    void sh;
  };
  const sleeve = mursalin ? 0x6aa8e8 : 0x23232e;
  const drawArm = (front: boolean) => {
    const sh = front ? shoulderF : shoulderB;
    const { elbow, wrist } = armPose(front);
    const col = front ? sleeve : shirtShade;
    limb(g, sh, elbow, 21 * s, col, outline);
    // Forearm: shirt sleeve rolled (Mursalin) / hoodie sleeve (Rifat).
    limb(g, elbow, wrist, 16 * s, mursalin ? SKIN : col, outline);
    // Hand.
    g.fillStyle(SKIN, alpha);
    g.fillCircle(wrist.x, wrist.y, 10.5 * s);
    g.lineStyle(2.6, outline, alpha);
    g.strokeCircle(wrist.x, wrist.y, 10.5 * s);
  };
  drawArm(false);
  drawArm(true);

  // --- Head ---
  const headDrop = pose.armMode === "miss" ? 14 : 0;
  const headC = P(leanX + 4, -276 + breathe + headDrop);
  const hr = 37 * s;
  // Neck + ears.
  g.fillStyle(SKIN_SHADE, alpha);
  g.fillRect(headC.x - 9 * s, headC.y + hr * 0.55 * flip, 18 * s, 20 * s * flip);
  g.fillStyle(SKIN, alpha);
  g.fillCircle(headC.x - hr * 0.92, headC.y + 4 * s * flip, 9 * s);
  g.fillCircle(headC.x + hr * 0.9, headC.y + 4 * s * flip, 9 * s);
  // Face with volumetric skin shading (light from window side).
  g.fillStyle(SKIN, alpha);
  g.fillEllipse(headC.x, headC.y, hr * 1.78, hr * 2.02);
  g.fillStyle(0xffd9ae, alpha * 0.75);
  g.fillEllipse(headC.x - hr * 0.28, headC.y - hr * 0.3 * flip, hr * 1.15, hr * 1.35);
  g.fillStyle(SKIN_SHADE, alpha * 0.5);
  g.fillEllipse(headC.x + hr * 0.52, headC.y + hr * 0.18 * flip, hr * 0.72, hr * 1.5);
  g.fillStyle(0x000000, alpha * 0.14);
  g.fillEllipse(headC.x, headC.y + hr * 0.92 * flip, hr * 1.2, hr * 0.42);
  g.lineStyle(3, outline, alpha);
  g.strokeEllipse(headC.x, headC.y, hr * 1.78, hr * 2.02);
  // Light beard like theirs (both): jaw crescent, chin patch,
  // moustache hint, textured with short strokes.
  g.fillStyle(0x2e2620, alpha * 0.62);
  g.fillEllipse(headC.x + 2 * s, headC.y + hr * 0.78 * flip, hr * 1.42, hr * 0.78);
  g.fillStyle(SKIN, alpha);
  g.fillEllipse(headC.x + 2 * s, headC.y + hr * 0.52 * flip, hr * 1.3, hr * 0.72);
  g.fillStyle(0x2e2620, alpha * 0.55);
  g.fillEllipse(headC.x + 3 * s, headC.y + hr * 0.9 * flip, hr * 0.72, hr * 0.4);
  g.lineStyle(2 * s, 0x2e2620, alpha * 0.5);
  for (let i = 0; i < 9; i++) {
    const bx = headC.x - hr * 0.55 + i * hr * 0.14;
    const by = headC.y + hr * (0.72 + Math.abs(i - 4) * -0.035) * flip;
    g.lineBetween(bx, by, bx + 2 * s, by + 7 * s * flip);
  }
  // Warm rim light on the window side of the face.
  g.lineStyle(5 * s, 0xffe9b8, alpha * 0.9);
  g.beginPath();
  g.arc(headC.x, headC.y, hr * 0.92, Math.PI * (flip > 0 ? -0.42 : 0.62), Math.PI * (flip > 0 ? 0.34 : 1.38));
  g.strokePath();
  // Curly layered hair: bumps + spikes.
  const hairPts: Pt[] = [];
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI * (0.95 - i * 0.105);
    const r = hr * (1.12 + (i % 2 ? 0.16 : 0.02));
    hairPts.push({ x: headC.x + Math.cos(a) * r * 0.98, y: headC.y - Math.sin(a) * r * flip - 4 * s * flip });
  }
  hairPts.push({ x: headC.x + hr * 0.86, y: headC.y - hr * 0.28 * flip });
  hairPts.push({ x: headC.x + hr * 0.4, y: headC.y - hr * 0.52 * flip });
  hairPts.push({ x: headC.x - hr * 0.1, y: headC.y - hr * 0.4 * flip });
  hairPts.push({ x: headC.x - hr * 0.55, y: headC.y - hr * 0.55 * flip });
  hairPts.push({ x: headC.x - hr * 0.9, y: headC.y - hr * 0.3 * flip });
  poly(g, hairPts, HAIR, outline, alpha);
  g.fillStyle(HAIR_HI, alpha);
  for (let i = 0; i < 5; i++) {
    const a = Math.PI * (0.85 - i * 0.17);
    g.fillCircle(headC.x + Math.cos(a) * hr * 0.78, headC.y - Math.sin(a) * hr * 0.92 * flip, 7.5 * s);
  }
  // Hair gloss + rim light.
  g.fillStyle(0x6a6480, alpha * 0.8);
  g.fillEllipse(headC.x - hr * 0.3, headC.y - hr * 0.98 * flip, hr * 0.85, hr * 0.34);
  g.lineStyle(4.5 * s, 0xffe9b8, alpha * 0.85);
  g.beginPath();
  g.arc(headC.x, headC.y - hr * 0.14 * flip, hr * 1.06, Math.PI * (flip > 0 ? -0.5 : 0.7), Math.PI * (flip > 0 ? 0.05 : 1.25));
  g.strokePath();
  // Face features.
  const blink = (pose.timeMs % 3400) < 130 && pose.expression === "relaxed";
  const eyeY = headC.y + 2 * s * flip;
  const eyeLX = headC.x - 14 * s;
  const eyeRX = headC.x + 15 * s;
  const drawEye = (ex: number) => {
    if (blink || pose.expression === "relieved") {
      g.lineStyle(3.4 * s, outline, alpha);
      g.beginPath();
      g.arc(ex, eyeY, 7.5 * s, Math.PI * 1.08, Math.PI * 1.92);
      g.strokePath();
      return;
    }
    if (pose.expression === "dizzy") {
      g.lineStyle(3.2 * s, outline, alpha);
      g.lineBetween(ex - 6 * s, eyeY - 6 * s * flip, ex + 6 * s, eyeY + 6 * s * flip);
      g.lineBetween(ex + 6 * s, eyeY - 6 * s * flip, ex - 6 * s, eyeY + 6 * s * flip);
      return;
    }
    const wide = pose.expression === "desperate" ? 1.25 : 1;
    g.fillStyle(0xffffff, alpha);
    g.fillEllipse(ex, eyeY, 15 * s * wide, 19 * s * wide);
    g.fillStyle(0x3a2a1e, alpha);
    g.fillEllipse(ex + 1.5 * s, eyeY + 1 * s * flip, 8.5 * s, 12 * s);
    g.fillStyle(0x14100c, alpha);
    g.fillCircle(ex + 1.5 * s, eyeY + 1 * s * flip, 3.6 * s);
    g.fillStyle(0xffffff, alpha);
    g.fillCircle(ex - 1 * s, eyeY - 3.5 * s * flip, 2.6 * s);
    g.lineStyle(3 * s, outline, alpha);
    g.beginPath();
    g.arc(ex, eyeY - 1 * s * flip, 8.2 * s * wide, Math.PI * 1.05, Math.PI * 1.95);
    g.strokePath();
  };
  drawEye(eyeLX);
  drawEye(eyeRX);
  // Brows.
  g.lineStyle(4 * s, HAIR, alpha);
  const browY = eyeY - 15 * s * flip;
  if (pose.expression === "desperate") {
    g.lineBetween(eyeLX - 9 * s, browY + 5 * s * flip, eyeLX + 8 * s, browY - 4 * s * flip);
    g.lineBetween(eyeRX - 8 * s, browY - 4 * s * flip, eyeRX + 9 * s, browY + 5 * s * flip);
  } else if (pose.expression === "dizzy") {
    g.lineBetween(eyeLX - 9 * s, browY, eyeLX + 8 * s, browY + 3 * s * flip);
    g.lineBetween(eyeRX - 8 * s, browY + 3 * s * flip, eyeRX + 9 * s, browY);
  } else {
    g.beginPath(); g.arc(eyeLX, browY + 3 * s * flip, 9 * s, Math.PI * 1.15, Math.PI * 1.85); g.strokePath();
    g.beginPath(); g.arc(eyeRX, browY + 3 * s * flip, 9 * s, Math.PI * 1.15, Math.PI * 1.85); g.strokePath();
  }
  // Nose + blush.
  g.lineStyle(2.6 * s, SKIN_SHADE, alpha);
  g.lineBetween(headC.x + 2 * s, eyeY + 8 * s * flip, headC.x - 1 * s, eyeY + 15 * s * flip);
  g.fillStyle(0xf49a8a, alpha * 0.5);
  g.fillEllipse(headC.x - 24 * s, eyeY + 13 * s * flip, 15 * s, 8 * s);
  g.fillEllipse(headC.x + 26 * s, eyeY + 13 * s * flip, 15 * s, 8 * s);
  // Mouth per expression.
  const mouthY = headC.y + hr * 0.58 * flip;
  if (pose.expression === "relieved") {
    g.fillStyle(0x7a3428, alpha);
    g.fillEllipse(headC.x + 3 * s, mouthY, 26 * s, 17 * s);
    g.fillStyle(0xffffff, alpha);
    g.fillRect(headC.x - 8 * s, mouthY - 7.5 * s * flip, 22 * s, 6 * s * flip);
  } else if (pose.expression === "desperate") {
    g.lineStyle(3.6 * s, 0x7a3428, alpha);
    g.beginPath();
    for (let i = 0; i <= 6; i++) {
      const mx = headC.x - 11 * s + i * 4.2 * s;
      const my = mouthY + (i % 2 ? -3.4 : 3.4) * s * flip;
      if (i === 0) g.moveTo(mx, my); else g.lineTo(mx, my);
    }
    g.strokePath();
  } else if (pose.expression === "dizzy") {
    g.fillStyle(0x7a3428, alpha);
    g.fillCircle(headC.x + 3 * s, mouthY, 6.5 * s);
  } else {
    g.lineStyle(3.6 * s, 0x7a3428, alpha);
    g.beginPath();
    g.arc(headC.x + 3 * s, mouthY - 6 * s * flip, 12 * s, Math.PI * 0.15, Math.PI * 0.85);
    g.strokePath();
  }
  // Sweat drop when desperate.
  if (pose.expression === "desperate" && flip > 0) {
    const phase = (t * 1.6) % 1;
    const sx = headC.x + hr * 1.05;
    const sy = headC.y - hr * 0.5 + phase * 44 * s;
    g.fillStyle(0x7fd4f7, alpha * (1 - phase * 0.5));
    g.fillTriangle(sx - 5 * s, sy + 5 * s, sx + 5 * s, sy + 5 * s, sx, sy - 9 * s);
    g.fillCircle(sx, sy + 5 * s, 5 * s);
  }
}

/** Small hero head sticker for popups/cards. */
export function drawHeroSticker(g: any, id: CharacterId, x: number, y: number, scale: number, timeMs: number): void {
  drawAnimeHero(g, id, x, y + 150 * scale, {
    lean: 0, bounceY: 0, shake: 0, armMode: "wave",
    expression: "relieved", squashY: 1, timeMs,
  }, { scale });
}

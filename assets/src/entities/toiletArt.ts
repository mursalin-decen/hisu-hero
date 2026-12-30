/**
 * Toilet, obstacle and cat artwork — glossy 2.5D cartoon style with
 * layered shading and highlights so the porcelain reads as 3D.
 *
 * Toilet local space: origin at the floor under the bowl centre.
 * Bowl rim centre is at (0, RIM_Y); the opening is BOWL_HALF_W wide.
 * The scene uses these constants for hit detection.
 */

import type { ObstacleDef } from "../game/levels";

type G = any; // Phaser.GameObjects.Graphics

export const RIM_Y = -74;
export const BOWL_HALF_W = 47;
export const SEAT_HALF_W = 66;

interface Palette {
  body: number;
  shade: number;
  deep: number;
  highlight: number;
  seat: number;
  water: number;
  waterDeep: number;
}

const PORCELAIN: Palette = {
  body: 0xf7fafc,
  shade: 0xc9d6e2,
  deep: 0x93a9bd,
  highlight: 0xffffff,
  seat: 0xeef4f9,
  water: 0x5ec8e8,
  waterDeep: 0x2e93c4,
};

const SILVER: Palette = {
  body: 0xe8edf2,
  shade: 0xaebbc9,
  deep: 0x71869c,
  highlight: 0xffffff,
  seat: 0xdde6ee,
  water: 0x5ec8e8,
  waterDeep: 0x2e93c4,
};

const GOLD: Palette = {
  body: 0xffd94d,
  shade: 0xe8a91c,
  deep: 0xb97a0a,
  highlight: 0xfff3b0,
  seat: 0xffe066,
  water: 0x5ec8e8,
  waterDeep: 0x2e93c4,
};

/** Points of a rotated ellipse — Phaser Graphics can't rotate ellipses. */
function ellipsePoints(cx: number, cy: number, rx: number, ry: number, rot: number): Array<{ x: number; y: number }> {
  const pts: Array<{ x: number; y: number }> = [];
  const cos = Math.cos(rot);
  const sin = Math.sin(rot);
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2;
    const ex = Math.cos(a) * rx;
    const ey = Math.sin(a) * ry;
    pts.push({ x: cx + ex * cos - ey * sin, y: cy + ex * sin + ey * cos });
  }
  return pts;
}

/**
 * Draw the toilet. `lidOpen` 0 = fully closed, 1 = fully open.
 * `timeMs` drives the water shimmer and golden sparkles.
 */
export type ToiletMetal = "porcelain" | "silver" | "golden";

export function drawToilet(
  g: G,
  metal: ToiletMetal,
  lidOpen: number,
  timeMs: number,
  bowlScale = 1
): void {
  const golden = metal === "golden";
  const p = golden ? GOLD : metal === "silver" ? SILVER : PORCELAIN;
  const seatHalfW = SEAT_HALF_W * (0.55 + bowlScale * 0.45);
  const bowlHalfW = BOWL_HALF_W * bowlScale;
  const t = timeMs / 1000;
  g.clear();

  // Ground shadow.
  g.fillStyle(0x000000, 0.22);
  g.fillEllipse(14, 4, 196, 24);

  // Tank (behind, on the right) with side shading for depth.
  g.fillStyle(p.shade, 1);
  g.fillRoundedRect(64, -176, 52, 104, 14);
  g.fillStyle(p.body, 1);
  g.fillRoundedRect(50, -182, 58, 108, 15);
  g.fillStyle(p.highlight, 0.85);
  g.fillRoundedRect(57, -174, 13, 84, 6);
  // Tank lid + flush button.
  g.fillStyle(p.seat, 1);
  g.fillRoundedRect(45, -192, 70, 17, 8);
  g.fillStyle(p.deep, 1);
  g.fillEllipse(80, -184, 22, 7);
  g.fillStyle(golden ? 0xfff3b0 : 0xdfe9f2, 1);
  g.fillEllipse(80, -186, 15, 5);
  // Pipe from tank to bowl.
  g.fillStyle(p.shade, 1);
  g.fillRoundedRect(46, -96, 26, 34, 8);

  // Pedestal base.
  g.fillStyle(p.shade, 1);
  g.fillPoints(
    [
      { x: -26, y: -34 }, { x: 44, y: -34 }, { x: 54, y: -2 }, { x: -34, y: -2 },
    ],
    true
  );
  g.fillStyle(p.body, 1);
  g.fillPoints(
    [
      { x: -30, y: -36 }, { x: 34, y: -36 }, { x: 42, y: -4 }, { x: -38, y: -4 },
    ],
    true
  );
  g.fillStyle(p.deep, 0.5);
  g.fillEllipse(2, -5, 86, 11);

  // Bowl body — curved belly from rim down to the pedestal.
  g.fillStyle(p.body, 1);
  g.fillPoints(
    [
      { x: -seatHalfW, y: RIM_Y + 4 },
      { x: -62, y: RIM_Y + 30 },
      { x: -44, y: -26 },
      { x: -18, y: -16 },
      { x: 26, y: -16 },
      { x: 52, y: -28 },
      { x: 64, y: RIM_Y + 28 },
      { x: seatHalfW, y: RIM_Y + 4 },
    ],
    true
  );
  // Bowl shading + glossy highlight.
  g.fillStyle(p.shade, 0.65);
  g.fillEllipse(38, RIM_Y + 34, 52, 52);
  g.fillStyle(p.highlight, 0.75);
  g.fillEllipse(-38, RIM_Y + 30, 26, 40);
  g.fillStyle(p.highlight, 0.5);
  g.fillEllipse(-46, RIM_Y + 18, 12, 20);

  // Seat ring.
  g.fillStyle(p.shade, 1);
  g.fillEllipse(0, RIM_Y + 5, seatHalfW * 2 + 6, 38);
  g.fillStyle(p.seat, 1);
  g.fillEllipse(0, RIM_Y, seatHalfW * 2, 36);
  g.fillStyle(p.highlight, 0.7);
  g.fillEllipse(-30, RIM_Y - 7, 62, 13);

  // Bowl opening + water.
  g.fillStyle(p.deep, 1);
  g.fillEllipse(0, RIM_Y, bowlHalfW * 2 + 8, 27);
  g.fillStyle(p.waterDeep, 1);
  g.fillEllipse(0, RIM_Y + 1, bowlHalfW * 2, 23);
  g.fillStyle(p.water, 1);
  g.fillEllipse(0, RIM_Y - 1, Math.max(18, bowlHalfW * 2 - 12), 18);
  // Shimmering water highlight.
  const shim = Math.sin(t * 3.2) * 9;
  g.fillStyle(0xffffff, 0.55);
  g.fillEllipse(-16 + shim, RIM_Y - 3, 34, 7);

  // Lid, hinged at the back-right of the seat.
  const hinge = { x: 56, y: RIM_Y - 4 };
  const angle = -1.88 * Math.max(0, Math.min(1, lidOpen)); // 0 closed → up
  const lidLen = seatHalfW * 2 - 10;
  const cx = hinge.x - Math.cos(angle) * (lidLen / 2 - 4);
  const cy = hinge.y - Math.sin(angle) * (lidLen / 2 - 4) - 3;
  // Lid underside shadow, then top face.
  g.fillStyle(p.shade, 1);
  g.fillPoints(ellipsePoints(cx, cy + 5, lidLen / 2, 17, angle), true);
  g.fillStyle(p.seat, 1);
  g.fillPoints(ellipsePoints(cx, cy, lidLen / 2, 17, angle), true);
  g.fillStyle(p.highlight, 0.65);
  g.fillPoints(ellipsePoints(cx - Math.cos(angle) * 18, cy - Math.sin(angle) * 18 - 4, 34, 8, angle), true);
  // Hinge caps.
  g.fillStyle(p.deep, 1);
  g.fillCircle(hinge.x, hinge.y, 7);
  g.fillStyle(p.highlight, 1);
  g.fillCircle(hinge.x - 2, hinge.y - 2, 2.6);

  if (golden) {
    // Crown jewel on the tank + sparkles.
    g.fillStyle(0xd62828, 1);
    g.fillCircle(79, -140, 9);
    g.fillStyle(0xffffff, 0.8);
    g.fillCircle(76, -143, 3);
    g.fillStyle(0xfff7cc, 1);
    for (let i = 0; i < 5; i++) {
      const phase = (t * 0.9 + i * 0.23) % 1;
      const sx = -58 + i * 30 + Math.sin(t * 2 + i * 3) * 5;
      const sy = -196 + phase * 60;
      const s = 5 * Math.sin(phase * Math.PI);
      if (s > 0.6) {
        g.fillTriangle(sx - s, sy, sx + s, sy, sx, sy - s * 1.9);
        g.fillTriangle(sx - s, sy, sx + s, sy, sx, sy + s * 1.9);
      }
    }
  }
}

/** Bucket or partition obstacle, drawn in world space. */
export function drawObstacle(g: G, ob: ObstacleDef, floorY: number): void {
  g.clear();
  const top = floorY - ob.height;
  if (ob.kind === "bucket") {
    const w = ob.width;
    g.fillStyle(0x000000, 0.2);
    g.fillEllipse(ob.x, floorY + 3, w + 22, 14);
    // Handle.
    g.lineStyle(5, 0x8a97a8, 1);
    g.beginPath();
    g.arc(ob.x, top + 4, w / 2 - 2, Math.PI, Math.PI * 2);
    g.strokePath();
    // Body — tapered, with shading.
    g.fillStyle(0x2e93c4, 1);
    g.fillPoints(
      [
        { x: ob.x - w / 2, y: top }, { x: ob.x + w / 2, y: top },
        { x: ob.x + w / 2 - 9, y: floorY }, { x: ob.x - w / 2 + 9, y: floorY },
      ],
      true
    );
    g.fillStyle(0x1f6f96, 0.8);
    g.fillPoints(
      [
        { x: ob.x + 8, y: top }, { x: ob.x + w / 2, y: top },
        { x: ob.x + w / 2 - 9, y: floorY }, { x: ob.x + 4, y: floorY },
      ],
      true
    );
    g.fillStyle(0xffffff, 0.28);
    g.fillRoundedRect(ob.x - w / 2 + 7, top + 8, 10, ob.height - 18, 5);
    // Rim + water inside.
    g.fillStyle(0x37a8d8, 1);
    g.fillEllipse(ob.x, top, w + 6, 17);
    g.fillStyle(0x9fdcf5, 1);
    g.fillEllipse(ob.x, top, w - 8, 12);
  } else {
    // Washroom partition / stall divider with a door panel.
    const w = ob.width;
    g.fillStyle(0x000000, 0.2);
    g.fillEllipse(ob.x, floorY + 3, w + 46, 14);
    g.fillStyle(0x7a4a2b, 1);
    g.fillRoundedRect(ob.x - w / 2 - 5, top - 6, w + 10, ob.height + 6, 7);
    g.fillStyle(0xa8663a, 1);
    g.fillRoundedRect(ob.x - w / 2, top, w, ob.height, 5);
    g.fillStyle(0xc47f4a, 1);
    g.fillRoundedRect(ob.x - w / 2 + 4, top + 10, w - 12, ob.height - 26, 4);
    // Plank lines + top cap.
    g.lineStyle(2, 0x7a4a2b, 0.7);
    for (let y = top + 34; y < floorY - 12; y += 30) g.lineBetween(ob.x - w / 2 + 3, y, ob.x + w / 2 - 3, y);
    g.fillStyle(0x8a5633, 1);
    g.fillRoundedRect(ob.x - w / 2 - 8, top - 13, w + 16, 13, 6);
    // Little occupied sign.
    g.fillStyle(0xfff3d6, 1);
    g.fillCircle(ob.x, top + 26, 11);
    g.fillStyle(0xd62828, 1);
    g.fillCircle(ob.x, top + 26, 6);
  }
}

/**
 * The cat that sits on the toilet (level 11). Local origin at the seat
 * surface it sits on. `startled` widens the eyes / puffs the tail.
 */
export function drawCat(g: G, timeMs: number, startled: boolean): void {
  const t = timeMs / 1000;
  const breathe = Math.sin(t * 2.4) * 1.5;
  g.clear();

  g.fillStyle(0x000000, 0.18);
  g.fillEllipse(0, 3, 78, 13);

  // Tail curling around, tip flicking.
  g.lineStyle(startled ? 13 : 10, 0xe8913a, 1);
  g.beginPath();
  g.arc(26, -14, 24, Math.PI * 0.15, Math.PI * 1.25);
  g.strokePath();
  const flick = Math.sin(t * (startled ? 16 : 4)) * 6;
  g.lineStyle(startled ? 12 : 9, 0xe8913a, 1);
  g.lineBetween(44, -30, 54 + flick, -52);

  // Body.
  g.fillStyle(0xf2a54a, 1);
  g.fillEllipse(0, -26 + breathe * 0.3, 62, 56);
  g.fillStyle(0xfbd9a8, 1);
  g.fillEllipse(-4, -18, 34, 36);
  // Stripes.
  g.lineStyle(4, 0xd97e26, 0.9);
  g.lineBetween(-24, -44, -12, -38);
  g.lineBetween(16, -46, 26, -40);
  // Front paws.
  g.fillStyle(0xf2a54a, 1);
  g.fillEllipse(-14, -3, 18, 11);
  g.fillEllipse(12, -3, 18, 11);
  g.lineStyle(2, 0xd97e26, 1);
  g.lineBetween(-14, -7, -14, -1);
  g.lineBetween(12, -7, 12, -1);

  // Head.
  const hy = -68 + breathe;
  g.fillStyle(0xf2a54a, 1);
  // Ears.
  g.fillTriangle(-26, hy - 14, -30, hy - 38, -8, hy - 26);
  g.fillTriangle(24, hy - 16, 30, hy - 38, 8, hy - 27);
  g.fillStyle(0xf7b8c4, 1);
  g.fillTriangle(-23, hy - 19, -25, hy - 32, -13, hy - 25);
  g.fillTriangle(21, hy - 20, 25, hy - 32, 13, hy - 26);
  g.fillStyle(0xf2a54a, 1);
  g.fillCircle(0, hy, 29);
  g.fillStyle(0xfbd9a8, 1);
  g.fillEllipse(0, hy + 12, 32, 22);
  // Forehead stripes.
  g.lineStyle(3.5, 0xd97e26, 1);
  g.lineBetween(-9, hy - 27, -8, hy - 18);
  g.lineBetween(1, hy - 29, 1, hy - 19);
  g.lineBetween(11, hy - 27, 10, hy - 18);

  // Eyes — sleepy slits, or wide when startled.
  if (startled) {
    g.fillStyle(0xffffff, 1);
    g.fillCircle(-11, hy - 2, 8);
    g.fillCircle(12, hy - 2, 8);
    g.fillStyle(0x22301f, 1);
    g.fillCircle(-11, hy - 2, 3.4);
    g.fillCircle(12, hy - 2, 3.4);
  } else {
    g.lineStyle(3.5, 0x5b3a1a, 1);
    g.beginPath(); g.arc(-11, hy - 5, 6.5, Math.PI * 0.15, Math.PI * 0.85); g.strokePath();
    g.beginPath(); g.arc(12, hy - 5, 6.5, Math.PI * 0.15, Math.PI * 0.85); g.strokePath();
  }
  // Nose + mouth + whiskers.
  g.fillStyle(0xe56b8a, 1);
  g.fillTriangle(-4, hy + 7, 5, hy + 7, 0.5, hy + 12);
  g.lineStyle(2.4, 0x8a5a2b, 1);
  g.beginPath(); g.arc(-4, hy + 12, 5, 0, Math.PI * 0.9); g.strokePath();
  g.beginPath(); g.arc(5, hy + 12, 5, Math.PI * 0.1, Math.PI); g.strokePath();
  g.lineStyle(1.8, 0xffffff, 0.85);
  g.lineBetween(-16, hy + 9, -34, hy + 5);
  g.lineBetween(-16, hy + 13, -33, hy + 15);
  g.lineBetween(17, hy + 9, 35, hy + 5);
  g.lineBetween(17, hy + 13, 34, hy + 15);
}

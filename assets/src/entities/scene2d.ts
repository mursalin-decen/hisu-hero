/**
 * Professional 2D painted scenes (Phaser Graphics, layered + parallax):
 * BD er Rasta road (tea stall, CNG, rickshaw, paddy, wires), detailed
 * bathroom, Nodir Par riverbank, Bon Jongol forest,
 * Bangladeshi house walls in varied colours with posters + the
 * 'এখানে প্রস্রাব নিষেধ' sign, Bazar Goli, Bridge er Nich, plus the
 * indoor world variants. HDR skies, volumetric shafts, fog, rain,
 * wet reflections and painted AO/soft shadows — all 2D, no 3D models.
 */

import { STAGE_W, STAGE_H, FLOOR_Y } from "../game/config";
import type { LevelDef, BgId } from "../game/levels";
import { targetKind } from "../game/levels";
import type { SkyId, SurpriseVariant } from "../game/surprise";

interface Pal {
  sky: [number, number, number];
  wallA: number; wallB: number; floorA: number; floorB: number;
  accent: number; light: number;
}

const PALS: Record<string, Pal> = {
  hostel: { sky: [0x2f7fd0, 0xa8dcf7, 0xe8f7ff], wallA: 0x37b6d9, wallB: 0x1f8fb8, floorA: 0x7d94a8, floorB: 0x5b6b7a, accent: 0xffb703, light: 0xfff2d8 },
  biye: { sky: [0x4a5a9c, 0xffb37a, 0xffe3b3], wallA: 0xf6cf9f, wallB: 0xe8a06a, floorA: 0xb08968, floorB: 0x96714f, accent: 0xd62828, light: 0xffe3b3 },
  hotel: { sky: [0x2f7fd0, 0xa8dcf7, 0xfff0c0], wallA: 0xf7ead2, wallB: 0xe3cfa3, floorA: 0xcbb58a, floorB: 0xa98f66, accent: 0xb8860b, light: 0xffe9b8 },
  rooftop: { sky: [0x5a3a8c, 0xff8a5c, 0xffd166], wallA: 0xe8a06a, wallB: 0xc96f4a, floorA: 0x8a6a58, floorB: 0x70543f, accent: 0xe8590c, light: 0xffc98a },
  airport: { sky: [0x2f7fd0, 0x9ec8ff, 0xe8f2ff], wallA: 0xd8e6f5, wallB: 0x7aa8d8, floorA: 0x2c3e55, floorB: 0x1f2d40, accent: 0x1864ab, light: 0xe8f2ff },
  office: { sky: [0x2f7fd0, 0xa8dcf7, 0xe8f7ff], wallA: 0xdfe6ee, wallB: 0xaebbc9, floorA: 0x4a5560, floorB: 0x39424c, accent: 0x1971c2, light: 0xffffff },
  stadium: { sky: [0x14264a, 0x2e5d8c, 0x7fd4a8], wallA: 0x3fbf72, wallB: 0x2b8a3e, floorA: 0x3a4a42, floorB: 0x2c3a34, accent: 0xffd166, light: 0xffffff },
  neon: { sky: [0x0a0a1e, 0x2e1a5e, 0x3d2066], wallA: 0x23232e, wallB: 0x15151d, floorA: 0x1a1a24, floorB: 0x101018, accent: 0xff2e88, light: 0xff8ac2 },
  palace: { sky: [0x4a5a9c, 0xffd166, 0xfff0c0], wallA: 0xf2d492, wallB: 0xd9a94a, floorA: 0xc9a24d, floorB: 0xa8843a, accent: 0xb8860b, light: 0xffedb8 },
  rasta: { sky: [0x2f7fd0, 0xa8dcf7, 0xe8f7ff], wallA: 0x7ec850, wallB: 0x4a9a3a, floorA: 0x4a4f57, floorB: 0x33373e, accent: 0x1e7a33, light: 0xfff2d8 },
  nodir: { sky: [0x3a4a8c, 0xff8a5c, 0xffd166], wallA: 0xffb37a, wallB: 0xe8762c, floorA: 0xd9b98a, floorB: 0xb89a6a, accent: 0xe8590c, light: 0xffc98a },
  jongol: { sky: [0x5d7d8c, 0xa8c4b8, 0xcfe0cc], wallA: 0x2b8a3e, wallB: 0x1e6a2e, floorA: 0x5d8a4a, floorB: 0x446636, accent: 0xffd166, light: 0xe8ffd8 },
  wall: { sky: [0x2f7fd0, 0xa8dcf7, 0xe8f7ff], wallA: 0xe8d8c8, wallB: 0xc9a888, floorA: 0x9a8a76, floorB: 0x7d6f5c, accent: 0xd62828, light: 0xfff2d8 },
  bazar: { sky: [0x4a5a9c, 0xffb37a, 0xffe3b3], wallA: 0xf2d492, wallB: 0xd9a94a, floorA: 0x6a6258, floorB: 0x524c44, accent: 0xc2255c, light: 0xffe3b3 },
  bridge: { sky: [0x3d5a6e, 0x8aa8b4, 0xb8ccd2], wallA: 0x8a97a8, wallB: 0x64707e, floorA: 0x4a5560, floorB: 0x39424c, accent: 0x1864ab, light: 0xd8ecff },
  train: { sky: [0x2f7fd0, 0xa8dcf7, 0xe8f7ff], wallA: 0xb8c9d9, wallB: 0x7d99b5, floorA: 0x54626e, floorB: 0x3e4a54, accent: 0x1971c2, light: 0xe8f2ff },
  varsity: { sky: [0x2f7fd0, 0xa8dcf7, 0xe8f7ff], wallA: 0xa8d9b8, wallB: 0x5da873, floorA: 0x7d94a8, floorB: 0x5b6b7a, accent: 0x2b8a3e, light: 0xfff2d8 },
};

/** Random sky/time palettes (surprise variants). */
const SKY_PALS: Record<SkyId, { sky: [number, number, number]; light: number; tint: number; tintAlpha: number }> = {
  day: { sky: [0x6ec6ff, 0xd8f4ff, 0xffffff], light: 0xfff2d8, tint: 0xffffff, tintAlpha: 0 },
  sunset: { sky: [0x5a3a8c, 0xff8a5c, 0xffd166], light: 0xffc98a, tint: 0xff8a3c, tintAlpha: 0.1 },
  bluehour: { sky: [0x1d2f5e, 0x4a6a9c, 0xffb37a], light: 0xffd9a8, tint: 0x2a4a8c, tintAlpha: 0.14 },
  night: { sky: [0x0a1230, 0x1d2f5e, 0x2e4a7a], light: 0xd8e6ff, tint: 0x0a1a3c, tintAlpha: 0.2 },
  rainy: { sky: [0x3d5a6e, 0x6e8a94, 0xa8c4c4], light: 0xcfe8e8, tint: 0x1d5a5e, tintAlpha: 0.12 },
};

export const HOUSE_THEMES = [
  { wall: 0xf2a8c0, trim: 0xd6336c }, { wall: 0x7fd4d9, trim: 0x0e7c86 },
  { wall: 0xa8e6b8, trim: 0x2b8a3e }, { wall: 0xffe08a, trim: 0xe8590c },
  { wall: 0xd98868, trim: 0x8a3b1f }, { wall: 0xeef4fb, trim: 0x1971c2 },
  { wall: 0xcdbcf2, trim: 0x7048b8 },
];


/**
 * Banded vertical gradient rect. Phaser Graphics fillGradientStyle
 * renders nothing under WebGL in this build (verified by screenshot:
 * gradient rects are invisible, solid fills are exact), so every
 * gradient in the game is painted as lerped solid bands instead.
 */
export function gradRect(
  g: any, x: number, y: number, w: number, h: number,
  top: number, bottom: number, alphaTop = 1, alphaBottom = 1
): void {
  const bands = 14;
  const tr = (top >> 16) & 255, tg = (top >> 8) & 255, tb = top & 255;
  const br = (bottom >> 16) & 255, bgc = (bottom >> 8) & 255, bb = bottom & 255;
  for (let i = 0; i < bands; i++) {
    const f = bands === 1 ? 0 : i / (bands - 1);
    const col = (Math.round(tr + (br - tr) * f) << 16)
      | (Math.round(tg + (bgc - tg) * f) << 8)
      | Math.round(tb + (bb - tb) * f);
    g.fillStyle(col, alphaTop + (alphaBottom - alphaTop) * f);
    g.fillRect(x, y + (h * i) / bands, w, h / bands + 1);
  }
}

/** Banded horizontal alpha gradient (side vignettes). */
export function gradRectH(
  g: any, x: number, y: number, w: number, h: number,
  color: number, alphaLeft: number, alphaRight: number
): void {
  const bands = 10;
  for (let i = 0; i < bands; i++) {
    const f = i / (bands - 1);
    g.fillStyle(color, alphaLeft + (alphaRight - alphaLeft) * f);
    g.fillRect(x + (w * i) / bands, y, w / bands + 1, h);
  }
}

function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ------------------------------------------------- 3D-look shading kit
// The V1 Blender-render vibe, painted in 2D: every wall gets bevelled
// edges (lit top/left, shaded bottom/right), per-brick/per-tile shade
// variation with mortar grooves, AO at bases and corners, a darker
// perspective side return, cast soft shadows and specular sheen —
// nothing reads as flat paper cut-out.

/** Multiply a colour's brightness (f>1 lightens, f<1 darkens). */
function shade(col: number, f: number): number {
  const r = Math.min(255, Math.round(((col >> 16) & 255) * f));
  const gg = Math.min(255, Math.round(((col >> 8) & 255) * f));
  const b = Math.min(255, Math.round((col & 255) * f));
  return (r << 16) | (gg << 8) | b;
}

/** Blend colour a toward b by f (0..1). */
function mixCol(a: number, b: number, f: number): number {
  const r = Math.round(((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * f);
  const gg = Math.round(((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * f);
  const bb = Math.round((a & 255) + ((b & 255) - (a & 255)) * f);
  return (r << 16) | (gg << 8) | bb;
}

/** Bevelled box: glossy top sheen, lit top/left edges, shaded base. */
function bevelBox(g: any, x: number, y: number, w: number, h: number, col: number, edge = 3): void {
  g.fillStyle(col, 1);
  g.fillRect(x, y, w, h);
  g.fillStyle(0xffffff, 0.13);
  g.fillRect(x + edge, y + edge, Math.max(0, w - edge * 2), Math.max(2, h * 0.2));
  g.fillStyle(shade(col, 1.28), 1);
  g.fillRect(x, y, w, edge);
  g.fillRect(x, y, edge, h);
  g.fillStyle(shade(col, 0.66), 1);
  g.fillRect(x, y + h - edge, w, edge);
  g.fillRect(x + w - edge, y, edge, h);
}

/** Layered soft drop shadow under a rect (cast shadow, not a stamp). */
function softShadow(g: any, x: number, y: number, w: number, h: number, r = 10, alpha = 0.24): void {
  for (let i = 3; i >= 1; i--) {
    g.fillStyle(0x10131c, (alpha / i) * 0.6);
    g.fillRoundedRect(x - i * 3, y - i * 1.5, w + i * 6, h + i * 5, r + i * 3);
  }
}

/** One bevelled brick with lit top edge, shadowed base, specular fleck. */
function brick(g: any, x: number, y: number, w: number, h: number, rand: () => number): void {
  const cols = [0xb85438, 0xa84830, 0xc46444, 0x9c4030, 0xbc5a3c];
  const base = cols[Math.floor(rand() * cols.length)];
  const f = 0.86 + rand() * 0.26;
  g.fillStyle(shade(base, f), 1);
  g.fillRect(x, y, w, h);
  g.fillStyle(shade(base, f * 1.3), 1);
  g.fillRect(x, y, w, 2.6);
  g.fillRect(x, y, 2.2, h);
  g.fillStyle(shade(base, f * 0.58), 1);
  g.fillRect(x, y + h - 2.6, w, 2.6);
  g.fillRect(x + w - 2.2, y, 2.2, h);
  g.fillStyle(0xffffff, 0.12);
  g.fillRect(x + 4, y + 3.4, Math.min(15, w - 8), 2);
  if (rand() < 0.15) {
    g.fillStyle(0x3c2a1e, 0.22);
    g.fillRect(x, y, w, h);
  }
}

/**
 * Full brick wall panel: shaded mortar bed, bevelled courses, AO at
 * the base, light falloff at the top, damp wet stain with gloss.
 */
function brickWall(g: any, x: number, y: number, w: number, h: number, rand: () => number): void {
  gradRect(g, x, y, w, h, 0xdcc8ac, 0xa8906e, 1, 1);
  const bw = 52, bh = 17;
  for (let row = 0; row * bh < h; row++) {
    for (let col = -1; col * bw < w + bw; col++) {
      const bx = x + col * bw + (row % 2 ? bw / 2 : 0);
      const cx = Math.max(x, bx + 2);
      const cw = Math.min(bx + bw - 2, x + w) - cx;
      if (cw < 9) continue;
      brick(g, cx, y + row * bh + 2, cw, bh - 4, rand);
    }
  }
  gradRect(g, x, y + h - 52, w, 52, 0x2c2418, 0x20180e, 0, 0.45);
  gradRect(g, x, y, w, 30, 0xffffff, 0xffffff, 0.16, 0);
  wetStain(g, x + w * 0.3, y + h - 16, w * 0.42, 34);
  wetStain(g, x + w * 0.78, y + h - 10, w * 0.3, 24);
}

/** Dark damp blotch with a glossy specular streak (wet wall base). */
function wetStain(g: any, x: number, y: number, w: number, h: number): void {
  g.fillStyle(0x2e3a2c, 0.32);
  g.fillEllipse(x, y, w, h);
  g.fillStyle(0x1c281e, 0.3);
  g.fillEllipse(x, y + h * 0.16, w * 0.72, h * 0.68);
  g.fillStyle(0xffffff, 0.15);
  g.fillEllipse(x - w * 0.16, y - h * 0.22, w * 0.4, h * 0.2);
}

/**
 * Perspective side return at the right edge: the wall turns away,
 * darker, with corner AO and a lit corner edge — instant room depth.
 */
function sideReturn(g: any, cornerX: number, topY: number, bottomY: number, tint = 0x0a1e2e, alpha = 0.3): void {
  g.fillStyle(tint, alpha);
  g.fillRect(cornerX, topY, STAGE_W + 160 - cornerX, bottomY - topY);
  // Perspective grout lines converging toward the vanishing point.
  g.lineStyle(2, 0x000000, 0.1);
  for (let y = topY + 44; y < bottomY; y += 54) {
    g.lineBetween(cornerX, y, STAGE_W + 160, y - 34);
  }
  gradRectH(g, cornerX - 34, topY, 68, bottomY - topY, 0x000000, 0, 0.26);
  gradRectH(g, cornerX, topY, 46, bottomY - topY, 0x000000, 0.3, 0);
  g.fillStyle(0xffffff, 0.2);
  g.fillRect(cornerX - 1.5, topY, 3, bottomY - topY);
}

/** Poster with cast shadow, paper shading, tape and a curled corner. */
function poster(g: any, x: number, y: number, w: number, h: number, col: number, rand: () => number): void {
  softShadow(g, x + 3, y + 5, w, h, 3, 0.3);
  gradRect(g, x, y, w, h, mixCol(col, 0xffffff, 0.22), shade(col, 0.86), 1, 1);
  g.lineStyle(3, 0x5d4630, 0.5);
  g.strokeRect(x + 5, y + 5, w - 10, h - 10);
  g.fillStyle(0xd62828, 0.75);
  g.fillRect(x + 8, y + 12, w - 16, 13);
  g.fillStyle(0x5d4630, 0.42);
  for (let l = 0; l < 4; l++) g.fillRect(x + 13, y + 40 + l * 16, w - 26 - rand() * 24, 6);
  g.fillStyle(0x5d4630, 0.35);
  g.fillCircle(x + w / 2, y + h - 22, 11);
  // Tape strips + curled bottom-right corner.
  g.fillStyle(0xfff2c8, 0.55);
  g.fillRect(x - 4, y - 5, 30, 11);
  g.fillRect(x + w - 26, y - 5, 30, 11);
  g.fillStyle(0x000000, 0.22);
  g.fillTriangle(x + w, y + h - 26, x + w, y + h, x + w - 26, y + h);
  g.fillStyle(mixCol(col, 0xffffff, 0.45), 1);
  g.fillTriangle(x + w - 24, y + h - 2, x + w - 2, y + h - 24, x + w - 24, y + h - 24);
}

function sky(g: any, pal: Pal, bg: BgId, variant?: SurpriseVariant): void {
  gradRect(g, -160, -160, STAGE_W + 320, 430, pal.sky[0], pal.sky[1], 1, 1);
  gradRect(g, -160, 270, STAGE_W + 320, 320, pal.sky[1], pal.sky[2], 1, 1);
  const night = variant ? variant.sky === "night" : bg === "neon" || bg === "stadium";
  const rainy = variant ? variant.weather === "rain" || variant.sky === "rainy"
    : bg === "jongol" || bg === "bridge";
  const seedRand = rng(variant?.seed ?? 4242);
  const sx = bg === "nodir" ? 660 + seedRand() * 170 : 700 + seedRand() * 150;
  const sy = variant?.sky === "sunset" || (!variant && bg === "nodir") ? 296
    : variant?.sky === "bluehour" ? 238 : 104;
  // Sun/moon bloom halo (layered translucent discs).
  for (const [r, a] of [[150, 0.1], [105, 0.14], [70, 0.2], [46, 0.3]] as Array<[number, number]>) {
    g.fillStyle(pal.light, rainy ? a * 0.45 : a);
    g.fillCircle(sx, sy, r);
  }
  g.fillStyle(night ? 0xf2f4ff : 0xfff6c8, rainy ? 0.55 : 1);
  g.fillCircle(sx, sy, night ? 30 : 40);
  if (night) {
    g.fillStyle(pal.sky[0], 1);
    g.fillCircle(sx + 16, sy - 9, 26);
    const rand = rng((variant?.seed ?? 4242) + 7);
    g.fillStyle(0xffffff, 0.9);
    for (let i = 0; i < 130; i++) g.fillRect(rand() * STAGE_W, rand() * 300, 2.2, 2.2);
  }
  // Soft clouds.
  const cloud = (x: number, y: number, s: number, alpha: number) => {
    g.fillStyle(rainy ? 0x5a6e78 : night ? 0x3c326e : 0xffffff, alpha);
    for (const [dx, dy, r] of [[0, 0, 46], [42, 8, 36], [-44, 10, 34], [14, -16, 32]] as Array<[number, number, number]>) {
      g.fillEllipse(x + dx * s, y + dy * s, r * s * 3.4, r * s * 1.05);
    }
    if ((bg === "nodir" || bg === "bazar" || bg === "rooftop" || bg === "rasta") && (!variant || variant.sky === "sunset" || variant.sky === "bluehour")) {
      g.fillStyle(0xffa06e, alpha * 0.55);
      g.fillEllipse(x, y + 16 * s, 156 * s, 26 * s);
    }
  };
  const co = (variant?.seed ?? 0) % 180 - 90; // clouds drift per surprise roll
  cloud(200 + co, 96, 1.1, rainy ? 0.75 : 0.85);
  cloud(540 - co, 64, 0.85, 0.7);
  cloud(880 + co * 0.6, 156, 1, rainy ? 0.8 : 0.75);
  cloud(90 - co * 0.5, 200, 0.8, 0.5);
  if (!night && !rainy) {
    g.lineStyle(3, 0x28283c, 0.75);
    for (const [bx, by, s] of [[300, 140, 1], [360, 118, 0.8], [620, 96, 0.9], [680, 130, 0.7]] as Array<[number, number, number]>) {
      g.beginPath();
      g.arc(bx - 9 * s, by, 10 * s, Math.PI * 1.15, Math.PI * 1.95);
      g.strokePath();
      g.beginPath();
      g.arc(bx + 9 * s, by, 10 * s, Math.PI * 1.05, Math.PI * 1.85);
      g.strokePath();
    }
  }
}

function floorBand(g: any, pal: Pal, kind: "tile" | "sand" | "grass" | "dirt" | "concrete"): void {
  gradRect(g, -160, FLOOR_Y, STAGE_W + 320, STAGE_H - FLOOR_Y + 160, pal.floorA, pal.floorB, 1, 1);
  const rand = rng(777);
  if (kind === "tile" || kind === "concrete") {
    // Perspective floor plane: rows grow toward the viewer, grout
    // lines converge, checker tiles shade alternately, gloss on top —
    // the floor recedes instead of reading as a flat strip.
    const rowEdges = [0, 15, 34, 58, 92];
    const slant = (y: number) => ((y - FLOOR_Y) / 92) * 52;
    for (let i = 0; i < rowEdges.length - 1; i++) {
      const y0 = FLOOR_Y + rowEdges[i];
      const y1 = FLOOR_Y + rowEdges[i + 1];
      for (let k = -2; k < 15; k++) {
        const xTop = k * 92 - slant(y0);
        const xBot = k * 92 - slant(y1);
        const checker = (i + k) % 2 === 0;
        const base = kind === "tile"
          ? mixCol(pal.floorA, checker ? 0xffffff : 0x1c2c3c, checker ? 0.16 : 0.14)
          : mixCol(pal.floorA, checker ? 0xffffff : 0x000000, 0.05);
        g.fillStyle(shade(base, 1 - i * 0.045), 1);
        g.fillPoints([
          { x: xTop + 1.5, y: y0 + 1 }, { x: xTop + 90.5, y: y0 + 1 },
          { x: xBot + 90.5, y: y1 - 1 }, { x: xBot + 1.5, y: y1 - 1 },
        ], true);
        if (kind === "tile" && checker) {
          g.fillStyle(0xffffff, 0.14);
          g.fillPoints([
            { x: xTop + 10, y: y1 - 3 }, { x: xTop + 44, y: y0 + 2 },
            { x: xTop + 64, y: y0 + 2 }, { x: xTop + 34, y: y1 - 3 },
          ], true);
        }
      }
    }
    // Wet gloss reflections of the room light.
    g.fillStyle(0xffffff, 0.15);
    g.fillEllipse(430, FLOOR_Y + 44, 660, 44);
    g.fillStyle(pal.light, 0.13);
    g.fillEllipse(660, FLOOR_Y + 30, 440, 30);
    g.fillStyle(0xffffff, 0.1);
    g.fillEllipse(240, FLOOR_Y + 62, 380, 26);
  } else {
    for (let i = 0; i < 420; i++) {
      const x = rand() * (STAGE_W + 200) - 100;
      const y = FLOOR_Y + rand() * 78;
      g.fillStyle(kind === "grass" ? 0x5d9a4a : 0x8a7250, 0.35 + rand() * 0.4);
      g.fillRect(x, y, 3 + rand() * 7, 2.5 + rand() * 3);
    }
    if (kind === "grass") {
      g.lineStyle(2, 0x6ab85a, 0.7);
      for (let i = 0; i < 130; i++) {
        const x = rand() * (STAGE_W + 160) - 80;
        const y = FLOOR_Y + 6 + rand() * 66;
        g.lineBetween(x, y, x + (rand() - 0.5) * 7, y - 7 - rand() * 9);
      }
    }
  }
  // Painted AO at the wall/floor junction.
  gradRect(g, -160, FLOOR_Y - 4, STAGE_W + 320, 30, 0x000000, 0x000000, 0.34, 0);
}

function bathroom(g: any, level: LevelDef, pal: Pal, variant?: SurpriseVariant): void {
  const house = variant && !level.boss ? HOUSE_THEMES[variant.houseTheme % HOUSE_THEMES.length] : null;
  // Tiled wall: dark grout bed, each tile bevelled (lit top/left,
  // shaded bottom/right) with per-tile shade variation + gloss.
  g.fillStyle(shade(pal.wallB, 0.58), 1);
  g.fillRect(-160, -160, STAGE_W + 320, FLOOR_Y + 160);
  const tw = 96, th = 54;
  for (let row = 0; row * th < FLOOR_Y + 160; row++) {
    for (let col = -2; col * tw < STAGE_W + 200; col++) {
      const x = col * tw + (row % 2 ? tw / 2 : 0);
      const y = row * th - 60;
      const base = (row + col) % 3 === 0 ? pal.wallB : pal.wallA;
      const f = 0.93 + ((row * 7 + col * 13) % 5) * 0.035;
      g.fillStyle(shade(base, f), 1);
      g.fillRect(x + 2, y + 2, tw - 4, th - 4);
      g.fillStyle(0xffffff, 0.3);
      g.fillRect(x + 2, y + 2, tw - 4, 3);
      g.fillRect(x + 2, y + 2, 3, th - 4);
      g.fillStyle(0x000000, 0.22);
      g.fillRect(x + 2, y + th - 5, tw - 4, 3);
      g.fillRect(x + tw - 5, y + 2, 3, th - 4);
      if ((row + col) % 2 === 0) {
        g.fillStyle(0xffffff, 0.13);
        g.fillTriangle(x + 12, y + th - 4, x + 42, y + 4, x + 62, y + 4);
        g.fillTriangle(x + 12, y + th - 4, x + 62, y + 4, x + 34, y + th - 4);
      }
    }
  }
  // Light pool from the window + ceiling AO: the wall has volume.
  g.fillStyle(pal.light, 0.1);
  g.fillEllipse(470, 190, 640, 380);
  g.fillStyle(pal.light, 0.08);
  g.fillEllipse(470, 180, 420, 260);
  gradRect(g, -160, -160, STAGE_W + 320, 210, 0x06121f, 0x06121f, 0.3, 0);
  // Perspective side wall (right): darker, corner AO, converging grout.
  sideReturn(g, 828, -160, FLOOR_Y, 0x0a2436, 0.34);
  // Wainscot band (random house colour on surprise rolls) + skirting,
  // both bevelled with a cast shadow line under the chair rail.
  bevelBox(g, -160, FLOOR_Y - 62, STAGE_W + 320, 62, house ? house.wall : pal.wallB, 4);
  gradRect(g, -160, FLOOR_Y - 58, STAGE_W + 320, 20, 0x000000, 0x000000, 0.22, 0);
  bevelBox(g, -160, FLOOR_Y - 14, STAGE_W + 320, 14, 0xe8eef4, 3);
  // Window: real sky view, frame, sill, latch.
  const wx0 = 330, wy0 = 56, ww = 280, wh = 196;
  softShadow(g, wx0 + 4, wy0 + 6, ww, wh, 10, 0.34);
  // Recessed reveal: dark inner jamb on top/left, lit on bottom/right.
  g.fillStyle(0x2c3e4c, 1);
  g.fillRoundedRect(wx0 - 7, wy0 - 7, ww + 14, wh + 14, 12);
  g.save();
  g.fillStyle(pal.sky[1], 1);
  g.fillRoundedRect(wx0, wy0, ww, wh, 8);
  g.restore();
  // Mini sky scene inside window — follows the random sky/time.
  gradRect(g, wx0 + 4, wy0 + 4, ww - 8, wh - 8, pal.sky[0], pal.sky[2], 1, 1);
  const winNight = variant?.sky === "night";
  const winSunY = variant?.sky === "sunset" ? wy0 + 128 : variant?.sky === "bluehour" ? wy0 + 96 : wy0 + 44;
  g.fillStyle(winNight ? 0xf2f4ff : 0xfff6c8, 0.95);
  g.fillCircle(wx0 + 52, winSunY, winNight ? 17 : 24);
  g.fillStyle(pal.light, 0.35);
  g.fillCircle(wx0 + 52, winSunY, 44);
  if (winNight) {
    const starRand = rng((variant?.seed ?? 5) + 31);
    g.fillStyle(0xffffff, 0.9);
    for (let i = 0; i < 34; i++) g.fillRect(wx0 + 10 + starRand() * (ww - 20), wy0 + 8 + starRand() * 110, 2, 2);
  }
  if (variant?.weather === "rain") {
    const dropRand = rng((variant?.seed ?? 5) + 47);
    g.lineStyle(2, 0xd8ecf7, 0.65);
    for (let i = 0; i < 36; i++) {
      const dx = wx0 + 12 + dropRand() * (ww - 24);
      const dy = wy0 + 10 + dropRand() * (wh - 40);
      g.lineBetween(dx, dy, dx - 3, dy + 15);
    }
  }
  g.fillStyle(0xffffff, 0.9);
  g.fillEllipse(wx0 + 170, wy0 + 52, 110, 30);
  g.fillEllipse(wx0 + 228, wy0 + 84, 84, 24);
  g.fillStyle(0x5d8aa8, 0.85);
  for (const [rx, rw, rh] of [[0, 74, 62], [66, 62, 84], [150, 84, 54], [226, 58, 72]] as Array<[number, number, number]>) {
    g.fillRect(wx0 + rx, wy0 + wh - rh, rw, rh);
    g.fillTriangle(wx0 + rx - 5, wy0 + wh - rh, wx0 + rx + rw / 2, wy0 + wh - rh - 24, wx0 + rx + rw + 5, wy0 + wh - rh);
  }
  g.fillStyle(0x2e7d50, 0.85);
  for (const tx of [30, 128, 238]) {
    g.fillEllipse(wx0 + tx, wy0 + wh - 14, 92, 44);
    g.fillEllipse(wx0 + tx + 26, wy0 + wh - 30, 58, 36);
  }
  g.fillStyle(0x3fae54, 0.7);
  for (const tx of [52, 152, 258]) g.fillEllipse(wx0 + tx, wy0 + wh - 34, 46, 26);
  g.lineStyle(10, 0xf4f8fb, 1);
  g.strokeRoundedRect(wx0, wy0, ww, wh, 8);
  g.lineStyle(6, 0xf4f8fb, 1);
  g.lineBetween(wx0 + ww / 2, wy0, wx0 + ww / 2, wy0 + wh);
  g.lineBetween(wx0, wy0 + wh / 2, wx0 + ww, wy0 + wh / 2);
  // Sill with a lit top face + cast shadow on the tiles below.
  bevelBox(g, wx0 - 12, wy0 + wh, ww + 24, 14, 0xf4f8fb, 3);
  gradRect(g, wx0 - 8, wy0 + wh + 14, ww + 16, 30, 0x000000, 0x000000, 0.26, 0);
  g.lineStyle(5, 0x8a97a8, 1);
  g.lineBetween(wx0 + ww / 2 + 12, wy0 + wh / 2 + 16, wx0 + ww / 2 + 30, wy0 + wh / 2 + 34);
  // Mirror with painted reflection + sink with faucet/handles.
  g.fillStyle(0x000000, 0.24);
  g.fillCircle(136, 176, 66);
  g.fillStyle(0x8a97a8, 1);
  g.fillCircle(128, 168, 67);
  g.fillStyle(0xe8eef4, 1);
  g.fillCircle(126, 166, 64);
  g.fillStyle(0xc0ccd6, 1);
  g.fillCircle(128, 168, 66);
  g.fillStyle(0xa8d4e8, 1);
  g.fillCircle(128, 168, 59);
  g.fillStyle(0xffffff, 0.34);
  g.fillTriangle(98, 208, 134, 120, 152, 120);
  g.fillTriangle(98, 208, 152, 120, 122, 208);
  g.fillStyle(0x37b6d9, 0.22);
  g.fillEllipse(104, 196, 52, 66);
  const porcelain = 0xf7fafc, porcelainShade = 0xc9d6e2;
  g.fillStyle(porcelainShade, 1);
  g.fillEllipse(128, 332, 128, 34);
  g.fillStyle(porcelain, 1);
  g.fillEllipse(128, 324, 132, 38);
  g.fillStyle(0xd8ecf7, 1);
  g.fillEllipse(128, 322, 96, 24);
  g.fillStyle(porcelain, 1);
  g.fillRect(112, 338, 32, 118);
  g.fillEllipse(128, 458, 64, 16);
  g.lineStyle(8, 0xc0ccd6, 1);
  g.beginPath();
  g.arc(128, 292, 26, Math.PI, Math.PI * 2.05);
  g.strokePath();
  g.lineBetween(154, 292, 154, 308);
  for (const side of [-1, 1]) {
    g.lineStyle(5, 0xc0ccd6, 1);
    g.lineBetween(128 + side * 40 - 11, 306, 128 + side * 40 + 11, 306);
    g.lineBetween(128 + side * 40, 306, 128 + side * 40, 322);
  }
  // Towel ring + towel, soap.
  g.lineStyle(5, 0xc0ccd6, 1);
  g.strokeCircle(238, 238, 19);
  g.fillStyle(house ? house.trim : pal.accent, 1);
  g.fillRoundedRect(220, 248, 36, 84, 7);
  g.fillStyle(0xffffff, 0.85);
  g.fillRect(220, 306, 36, 10);
  g.fillStyle(0x7fd4a8, 1);
  g.fillRoundedRect(176, 310, 30, 13, 6);
  // Door in the side wall: frame shadow, bevelled slab + panels.
  softShadow(g, 842, 154, 104, FLOOR_Y - 150, 8, 0.36);
  bevelBox(g, 838, 150, 104, FLOOR_Y - 150, 0x6e4525, 4);
  bevelBox(g, 848, 160, 84, FLOOR_Y - 160, 0x8a5633, 4);
  for (const [py, ph] of [[182, 108], [310, 128]] as Array<[number, number]>) {
    bevelBox(g, 862, py, 56, ph, 0x7d4f2c, 3);
    g.lineStyle(3, 0x5d3a20, 1);
    g.strokeRoundedRect(862, py, 56, ph, 8);
    g.lineStyle(2, 0xb8845a, 0.8);
    g.lineBetween(865, py + ph - 3, 915, py + ph - 3);
  }
  g.fillStyle(0xd9b84a, 1);
  g.fillCircle(862, 330, 8);
  g.lineStyle(7, 0xd9b84a, 1);
  g.lineBetween(862, 330, 888, 338);
  // Plant with detailed leaves.
  g.fillStyle(0xb8542f, 1);
  g.fillTriangle(772, FLOOR_Y, 826, FLOOR_Y, 816, FLOOR_Y - 54);
  g.fillTriangle(772, FLOOR_Y, 816, FLOOR_Y - 54, 782, FLOOR_Y - 54);
  g.fillStyle(0xd96a42, 1);
  g.fillRoundedRect(768, FLOOR_Y - 64, 62, 16, 6);
  const rand = rng(99);
  for (let i = 0; i < 13; i++) {
    const a = -Math.PI / 2 + (i - 6) * 0.24;
    const len = 62 + rand() * 46;
    const tipX = 799 + Math.cos(a) * len;
    const tipY = FLOOR_Y - 60 + Math.sin(a) * len;
    g.lineStyle(4, 0x2b6a35, 1);
    g.lineBetween(799, FLOOR_Y - 58, tipX, tipY);
    g.fillStyle(i % 2 ? 0x2f9e44 : 0x1e7a33, 1);
    g.fillEllipse(tipX, tipY, 34, 15);
  }
  // World dressing.
  if (level.bg === "biye" || level.bg === "palace") {
    const colors = [0xff9f1c, 0xffd166, 0xe8762c];
    for (let sIdx = 0; sIdx < 3; sIdx++) {
      for (let i = 0; i <= 14; i++) {
        const f = i / 14;
        g.fillStyle(colors[i % 3], 1);
        g.fillCircle(40 + sIdx * 320 + f * 300, 34 + Math.sin(f * Math.PI) * 42, 8);
      }
    }
  }
  if (level.bg === "neon") {
    for (const [y, col] of [[36, 0xff2e88], [FLOOR_Y - 26, 0x22d3ee]] as Array<[number, number]>) {
      g.fillStyle(col, 0.22);
      g.fillRect(-40, y - 12, STAGE_W + 80, 30);
      g.fillStyle(col, 1);
      g.fillRect(-40, y, STAGE_W + 80, 6);
    }
  }
  if (level.bg === "hotel" || level.bg === "palace") {
    g.lineStyle(4, 0xd9b84a, 1);
    g.lineBetween(660, 0, 660, 52);
    g.strokeEllipse(660, 66, 110, 30);
    for (let i = 0; i < 7; i++) {
      const bx = 612 + i * 16;
      g.fillStyle(0xffe9a8, 0.35);
      g.fillCircle(bx, 56, 17);
      g.fillStyle(0xfff6c8, 1);
      g.fillCircle(bx, 56, 6);
    }
  }
  floorBand(g, pal, "tile");
  // Surprise props: coloured bath rug + shampoo bottles on the sill,
  // recoloured / reshuffled every roll.
  if (variant) {
    const propRand = rng(variant.seed + 101);
    const rugCols = [0xd6336c, 0x0e7c86, 0x2b8a3e, 0xe8590c, 0x7048b8, 0x1971c2];
    const rugX = 400 + propRand() * 220;
    g.fillStyle(rugCols[Math.floor(propRand() * rugCols.length)], 0.85);
    g.fillEllipse(rugX, FLOOR_Y + 34, 230, 34);
    g.fillStyle(0xffffff, 0.35);
    g.fillEllipse(rugX, FLOOR_Y + 32, 190, 24);
    for (let i = 0; i < 3; i++) {
      const bx = 356 + i * 30 + propRand() * 12;
      g.fillStyle(rugCols[Math.floor(propRand() * rugCols.length)], 1);
      g.fillRoundedRect(bx, 226, 17, 30, 5);
      g.fillStyle(0xffffff, 0.8);
      g.fillRect(bx + 3, 238, 11, 9);
    }
  }
}


/** Rickshaw hood: a proper half-dome, not a floating ellipse. */
function canopyDome(g: any, cx: number, cy: number, rx: number, ry: number, col: number): void {
  const pts: Array<{ x: number; y: number }> = [];
  for (let i = 0; i <= 14; i++) {
    const a = Math.PI + (i / 14) * Math.PI;
    pts.push({ x: cx + Math.cos(a) * rx, y: cy + Math.sin(a) * ry });
  }
  g.fillStyle(col, 1);
  g.fillPoints(pts, true);
  g.fillStyle(0xffffff, 0.28);
  g.fillEllipse(cx - rx * 0.34, cy - ry * 0.62, rx * 0.72, ry * 0.34);
  g.lineStyle(3.5, 0x8a5a1e, 0.75);
  g.beginPath();
  pts.forEach((pt, i) => (i === 0 ? g.moveTo(pt.x, pt.y) : g.lineTo(pt.x, pt.y)));
  g.strokePath();
}

/**
 * BD er Rasta — Bangladeshi village/town road: tea stall, thela van,
 * rickshaw, green CNG, paddy field, tin-roof houses, electric poles
 * with sagging wires, banana/bamboo, and the roadside brick wall the
 * target board hangs on. Bangla signboard text is added by GameScene
 * over the white billboard painted here (x 270–556, y 112–196).
 */
function rasta(g: any, level: LevelDef, pal: Pal, variant?: SurpriseVariant): void {
  sky(g, pal, "rasta", variant);
  const rand = rng(variant ? variant.seed + 23 : level.id * 7919 + 23);
  const theme = HOUSE_THEMES[(variant && !level.boss ? variant.houseTheme : level.id) % HOUSE_THEMES.length];
  const roofCols = [0xd62828, 0x0e7c86, 0xe8590c, 0x2b8a3e, 0xc2255c];
  const roofCol = roofCols[Math.floor(rand() * roofCols.length)];

  // Far tree line on the horizon.
  for (let i = 0; i < 15; i++) {
    const x = i * 72 + rand() * 34 - 50;
    g.fillStyle(0x3d2c1e, 0.85);
    g.fillRect(x, 316, 6, 40);
    g.fillStyle(i % 2 ? 0x2e6a3a : 0x3a7d44, 0.9);
    g.fillCircle(x + 3, 300, 27 + rand() * 15);
    g.fillCircle(x - 17, 316, 20);
    g.fillCircle(x + 23, 316, 20);
  }
  // Palm silhouettes.
  for (const px of [196, 768]) {
    g.lineStyle(7, 0x5d4630, 1);
    g.beginPath(); g.moveTo(px, 356); g.lineTo(px + 14, 252); g.strokePath();
    g.lineStyle(5, 0x2e7a3a, 1);
    for (let i = 0; i < 6; i++) {
      const a = Math.PI * (0.08 + i * 0.17);
      g.beginPath();
      g.moveTo(px + 14, 252);
      g.lineTo(px + 14 + Math.cos(a) * 62, 252 - Math.sin(a) * 40 + 16);
      g.strokePath();
    }
  }
  // Tin-roof houses behind the paddy: shaded side face, two-tone
  // roof slopes, eave shadow, framed door/windows — solid boxes.
  const tinHouse = (x: number, w: number, wall: number) => {
    g.fillStyle(0x000000, 0.18);
    g.fillEllipse(x + w / 2 + 8, 362, w + 36, 16);
    // Side face turning away (darker parallelogram).
    g.fillStyle(shade(wall, 0.68), 1);
    g.fillPoints([
      { x: x + w, y: 306 }, { x: x + w + 26, y: 292 },
      { x: x + w + 26, y: 344 }, { x: x + w, y: 358 },
    ], true);
    gradRect(g, x, 306, w, 52, shade(wall, 1.08), shade(wall, 0.84), 1, 1);
    gradRect(g, x, 306, w, 14, 0x1c1408, 0x1c1408, 0.3, 0);
    // Roof: lit left slope, shaded right slope, ridge highlight.
    g.fillStyle(0xb8ccd8, 1);
    g.fillTriangle(x - 12, 308, x + w / 2, 270, x + w / 2, 308);
    g.fillStyle(0x7d99b5, 1);
    g.fillTriangle(x + w / 2, 270, x + w + 12, 308, x + w / 2, 308);
    g.fillStyle(shade(0x7d99b5, 0.8), 1);
    g.fillPoints([
      { x: x + w + 12, y: 308 }, { x: x + w / 2, y: 270 },
      { x: x + w / 2 + 26, y: 258 }, { x: x + w + 38, y: 296 },
    ], true);
    g.lineStyle(2, 0x5d7d94, 0.8);
    for (let i = 1; i < 6; i++) g.lineBetween(x - 10 + (i * (w + 20)) / 6, 308 - (i < 3 ? i * 12 : (6 - i) * 12), x - 4 + (i * (w + 20)) / 6, 308);
    g.lineStyle(3.5, 0xe8f2f8, 0.9);
    g.lineBetween(x - 12, 308, x + w / 2, 270);
    bevelBox(g, x + w * 0.38, 322, 24, 36, 0x5d4630, 2);
    for (const wx of [x + 14, x + w - 34]) {
      bevelBox(g, wx - 2, 318, 24, 22, 0x5d4630, 2);
      g.fillStyle(0xffe9a8, 0.95);
      g.fillRect(wx, 320, 20, 18);
      g.fillStyle(0xffffff, 0.45);
      g.fillTriangle(wx + 2, 338, wx + 12, 320, wx + 18, 320);
    }
  };
  tinHouse(468, 132, theme.wall);
  tinHouse(706, 148, 0xf2d492);
  tinHouse(-24, 118, 0xa8d9b8);

  // Paddy field band with water sheen + plot divisions.
  gradRect(g, -160, 352, STAGE_W + 320, 92, 0x8ad94e, 0x4a9a3a, 1, 1);
  g.fillStyle(0xd8f7c8, 0.5);
  for (let i = 0; i < 26; i++) g.fillEllipse(rand() * STAGE_W, 360 + rand() * 72, 44 + rand() * 90, 5);
  g.lineStyle(3, 0x2e6a2e, 0.55);
  for (let i = 0; i < 9; i++) g.lineBetween(i * 128 - 40, 444, i * 96 + 60, 354);
  g.lineStyle(2, 0x6ab85a, 0.8);
  for (let i = 0; i < 170; i++) {
    const x = rand() * (STAGE_W + 120) - 60;
    const y = 366 + rand() * 72;
    g.lineBetween(x, y, x + (rand() - 0.5) * 8, y - 10 - rand() * 12);
  }
  // Scarecrow in the paddy.
  g.lineStyle(6, 0x6e5638, 1);
  g.lineBetween(428, 432, 428, 344);
  g.lineBetween(396, 368, 460, 362);
  g.fillStyle(0xe8590c, 1);
  g.fillTriangle(408, 356, 448, 356, 438, 402);
  g.fillTriangle(408, 356, 418, 402, 438, 402);
  g.fillStyle(0xf2d492, 1);
  g.fillCircle(428, 342, 15);
  g.fillStyle(0xd9b84a, 1);
  g.fillEllipse(428, 330, 52, 13);

  // Electric poles + sagging wires across the top.
  const poleXs = [96, 648, 912];
  for (const px of poleXs) {
    g.fillStyle(0x000000, 0.16);
    g.fillEllipse(px + 6, FLOOR_Y + 6, 62, 13);
    gradRect(g, px - 6, 58, 12, FLOOR_Y - 58, 0x8a97a8, 0x5d6a76, 1, 1);
    g.fillStyle(0x5d6a76, 1);
    g.fillRect(px - 44, 74, 88, 9);
    g.fillRect(px - 34, 104, 68, 8);
    for (const ix of [-38, -14, 14, 38]) {
      g.fillStyle(0xf2f7fb, 1);
      g.fillCircle(px + ix, 70, 6);
    }
  }
  // Transformer can on the middle pole.
  g.fillStyle(0x4a6a7a, 1);
  g.fillRoundedRect(618, 126, 58, 74, 9);
  g.lineStyle(3, 0x33454f, 1);
  for (let i = 0; i < 4; i++) g.lineBetween(626 + i * 14, 132, 626 + i * 14, 194);
  g.fillStyle(0xffd166, 1);
  g.fillTriangle(647, 146, 636, 170, 646, 170);
  g.fillTriangle(646, 170, 656, 170, 642, 190);
  for (const wy of [70, 100]) {
    g.lineStyle(2.6, 0x26303c, 0.85);
    for (let s = 0; s < poleXs.length - 1; s++) {
      const x0 = poleXs[s], x1 = poleXs[s + 1];
      g.beginPath();
      g.moveTo(x0, wy);
      for (let i = 1; i <= 12; i++) {
        const f = i / 12;
        g.lineTo(x0 + (x1 - x0) * f, wy + Math.sin(f * Math.PI) * 34);
      }
      g.strokePath();
    }
    g.beginPath(); g.moveTo(-160, wy - 8); g.lineTo(poleXs[0], wy); g.strokePath();
    g.beginPath(); g.moveTo(poleXs[2], wy); g.lineTo(STAGE_W + 160, wy - 10); g.strokePath();
  }
  // Crows sitting on the wire.
  for (const cx of [330, 372, 806]) {
    const cy = 70 + Math.sin(((cx - 96) / 552) * Math.PI) * 34;
    g.fillStyle(0x1d2530, 1);
    g.fillEllipse(cx, cy - 9, 26, 17);
    g.fillCircle(cx + 12, cy - 17, 8);
    g.fillTriangle(cx + 18, cy - 18, cx + 28, cy - 15, cx + 18, cy - 12);
    g.fillTriangle(cx - 12, cy - 12, cx - 28, cy - 2, cx - 10, cy - 2);
  }

  // Roadside billboard (Bangla text added by the scene) on two posts:
  // thick slab with dark side edge, bevelled frame, post shadows.
  g.fillStyle(0x000000, 0.2);
  g.fillEllipse(312, 342, 56, 12);
  g.fillEllipse(514, 342, 56, 12);
  bevelBox(g, 306, 196, 11, 142, 0x6e5638, 2);
  bevelBox(g, 508, 196, 11, 142, 0x6e5638, 2);
  softShadow(g, 274, 116, 286, 84, 10, 0.36);
  g.fillStyle(0x8a7a68, 1);
  g.fillRoundedRect(277, 119, 286, 84, 10);
  gradRect(g, 270, 112, 286, 84, 0xfffdf4, 0xf0e4cc, 1, 1);
  g.lineStyle(6, 0xd62828, 1);
  g.strokeRoundedRect(278, 120, 270, 68, 8);
  g.lineStyle(2, 0xff8a7a, 0.9);
  g.lineBetween(282, 122, 544, 122);
  g.fillStyle(0xffffff, 0.3);
  g.fillTriangle(292, 192, 392, 116, 448, 116);
  g.fillTriangle(292, 192, 448, 116, 352, 192);
  // Prohibition symbol: droplet in a red circle-slash.
  g.lineStyle(6, 0xd62828, 1);
  g.strokeCircle(320, 154, 27);
  g.fillStyle(0x2e93c4, 1);
  g.fillTriangle(320, 134, 308, 156, 332, 156);
  g.fillEllipse(320, 160, 25, 19);
  g.lineStyle(6, 0xd62828, 1);
  g.lineBetween(301, 173, 339, 135);

  // Dirt shoulder + asphalt road in the foreground.
  g.fillStyle(0x9a7d56, 1);
  g.fillRect(-160, 436, STAGE_W + 320, 18);
  gradRect(g, -160, 452, STAGE_W + 320, STAGE_H - 452 + 160, 0x565d66, 0x33373e, 1, 1);
  g.fillStyle(0xffffff, 0.75);
  g.fillRect(-160, 456, STAGE_W + 320, 5);
  for (let x = -60; x < STAGE_W + 80; x += 118) {
    g.fillStyle(0xffd166, 0.9);
    g.fillRoundedRect(x, 504, 62, 9, 4);
  }
  const roadRand = rng((variant?.seed ?? 7) + 71);
  for (let i = 0; i < 240; i++) {
    g.fillStyle(0xffffff, 0.05 + roadRand() * 0.09);
    g.fillRect(roadRand() * (STAGE_W + 160) - 80, 458 + roadRand() * 78, 3 + roadRand() * 6, 2.5);
  }
  // Wet sheen puddles on the road.
  g.fillStyle(pal.light, 0.16);
  g.fillEllipse(420, FLOOR_Y + 40, 300, 22);
  g.fillEllipse(760, FLOOR_Y + 26, 240, 17);
  // Grass tufts along the shoulder.
  g.lineStyle(2.5, 0x4a9a3a, 0.95);
  for (let i = 0; i < 90; i++) {
    const x = rand() * (STAGE_W + 100) - 50;
    g.lineBetween(x, 452, x + (rand() - 0.5) * 10, 452 - 9 - rand() * 13);
  }

  // Roadside brick wall behind the target board: bevelled courses,
  // cap stones with thickness, perspective side return, wet base.
  const wallX = 588, wallW = 228, wallTop = 356;
  g.fillStyle(0x000000, 0.24);
  g.fillEllipse(wallX + wallW / 2 + 10, FLOOR_Y + 9, wallW + 70, 24);
  // Side return turning away to the right (darker brick parallelogram).
  g.fillStyle(0x7a4a34, 1);
  g.fillPoints([
    { x: wallX + wallW, y: wallTop }, { x: wallX + wallW + 34, y: wallTop - 22 },
    { x: wallX + wallW + 34, y: FLOOR_Y - 22 }, { x: wallX + wallW, y: FLOOR_Y },
  ], true);
  g.lineStyle(2.5, 0x5d3626, 0.8);
  for (let y = wallTop + 16; y < FLOOR_Y; y += 17) {
    g.lineBetween(wallX + wallW, y, wallX + wallW + 34, y - 22);
  }
  brickWall(g, wallX, wallTop, wallW, FLOOR_Y - wallTop, rand);
  // Cap: bevelled coping stones + coloured trim, shadow beneath.
  for (let i = 0; i < 4; i++) {
    bevelBox(g, wallX - 6 + i * 60, wallTop - 18, 58, 18, theme.wall, 3);
  }
  bevelBox(g, wallX - 6, wallTop - 24, wallW + 12, 7, theme.trim, 2);
  g.fillStyle(shade(theme.wall, 0.7), 1);
  g.fillPoints([
    { x: wallX + wallW + 6, y: wallTop - 18 }, { x: wallX + wallW + 40, y: wallTop - 40 },
    { x: wallX + wallW + 40, y: wallTop - 22 }, { x: wallX + wallW + 6, y: wallTop },
  ], true);
  gradRect(g, wallX, wallTop, wallW, 22, 0x000000, 0x000000, 0.3, 0);
  // Torn posters on the wall (shadow + curl, not flat paper).
  const posterCols = [0xffd166, 0xa8dcf7, 0xffc9d6, 0xc8f0d0];
  for (let i = 0; i < 3; i++) {
    const px = wallX + 12 + i * 72 + rand() * 12;
    const py = wallTop + 14 + rand() * 20;
    poster(g, px, py, 52, 66, posterCols[i % posterCols.length], rand);
  }

  // Tea stall (cha dokan) on the left: bevelled plank counter,
  // roof thickness with cast shadow, shaded posts.
  g.fillStyle(0x000000, 0.22);
  g.fillEllipse(148, FLOOR_Y + 8, 280, 26);
  bevelBox(g, 30, 386, 236, FLOOR_Y - 386, 0x8a6238, 4);
  g.lineStyle(3, 0x5d3f22, 0.75);
  for (let i = 1; i < 5; i++) g.lineBetween(30 + i * 47, 400, 30 + i * 47, FLOOR_Y);
  g.lineStyle(2, 0xc49a68, 0.7);
  for (let i = 1; i < 5; i++) g.lineBetween(32 + i * 47, 400, 32 + i * 47, FLOOR_Y);
  bevelBox(g, 24, 380, 248, 15, 0x6e4c2a, 3);
  gradRect(g, 30, 395, 236, 26, 0x000000, 0x000000, 0.24, 0);
  bevelBox(g, 38, 306, 9, FLOOR_Y - 306, 0x6e5638, 2);
  bevelBox(g, 250, 306, 9, FLOOR_Y - 306, 0x6e5638, 2);
  // Striped tarpaulin roof with a shaded underside.
  g.fillStyle(0x000000, 0.22);
  g.fillTriangle(14, 322, 282, 322, 252, 348);
  g.fillTriangle(14, 322, 44, 348, 252, 348);
  g.fillStyle(roofCol, 1);
  g.fillTriangle(14, 314, 282, 314, 252, 272);
  g.fillTriangle(14, 314, 44, 272, 252, 272);
  g.fillStyle(0xffffff, 0.85);
  for (let i = 0; i < 6; i++) {
    const fx = 34 + i * 42;
    g.fillTriangle(fx, 312, fx + 20, 312, fx + 26, 276);
  }
  g.fillStyle(0xffffff, 0.22);
  g.fillTriangle(14, 314, 148, 272, 44, 272);
  bevelBox(g, 14, 310, 268, 10, roofCol, 2);
  // Hanging bulbs under the roof.
  for (let i = 0; i < 5; i++) {
    const bx = 66 + i * 42;
    g.lineStyle(2, 0x26303c, 0.8);
    g.lineBetween(bx, 319, bx, 334);
    g.fillStyle(0xffd98a, 0.32);
    g.fillCircle(bx, 342, 15);
    g.fillStyle(0xffe9a8, 1);
    g.fillCircle(bx, 342, 6);
  }
  // Kettle, cups and biscuit jars on the counter.
  g.fillStyle(0xc0ccd6, 1);
  g.fillEllipse(84, 368, 50, 42);
  g.fillTriangle(104, 358, 130, 344, 108, 376);
  g.lineStyle(5, 0x8a97a8, 1);
  g.beginPath(); g.arc(84, 352, 17, Math.PI, Math.PI * 2); g.strokePath();
  g.fillStyle(0xffffff, 0.5);
  g.fillEllipse(74, 360, 16, 24);
  for (let i = 0; i < 4; i++) {
    g.fillStyle(0xf7fafc, 1);
    g.fillRect(140 + i * 22, 374, 16, 12);
    g.fillStyle(0xb8542f, 1);
    g.fillRect(142 + i * 22, 376, 12, 4);
  }
  const jarCols = [0xffd166, 0xff9f1c, 0xe56b8a];
  for (let i = 0; i < 3; i++) {
    g.fillStyle(0xd8ecf7, 0.75);
    g.fillRoundedRect(196 + i * 24, 348, 20, 38, 5);
    g.fillStyle(jarCols[i], 0.95);
    g.fillRect(198 + i * 24, 362, 16, 22);
    g.fillStyle(0xd62828, 1);
    g.fillRect(195 + i * 24, 344, 22, 7);
  }
  // Bench in front of the stall.
  g.fillStyle(0x7a5636, 1);
  g.fillRect(52, 436, 180, 11);
  g.fillRect(64, 447, 10, 25);
  g.fillRect(210, 447, 10, 25);

  // Thela van with sacks, centre.
  const vx = 414;
  g.fillStyle(0x000000, 0.2);
  g.fillEllipse(vx, FLOOR_Y + 7, 212, 22);
  for (const wx of [vx - 58, vx + 58]) {
    g.lineStyle(6, 0x26303c, 1);
    g.strokeCircle(wx, FLOOR_Y - 24, 24);
    g.lineStyle(2.5, 0x9fb4c4, 1);
    for (let s = 0; s < 3; s++) {
      const a = (s * Math.PI) / 3 + 0.4;
      g.lineBetween(wx - Math.cos(a) * 24, FLOOR_Y - 24 - Math.sin(a) * 24, wx + Math.cos(a) * 24, FLOOR_Y - 24 + Math.sin(a) * 24);
    }
  }
  g.fillStyle(0xa8663a, 1);
  g.fillRect(vx - 92, 404, 184, 16);
  g.lineStyle(4, 0x7a4a2a, 1);
  g.lineBetween(vx - 92, 404, vx - 138, 440);
  g.lineBetween(vx + 92, 404, vx + 128, 436);
  const sackCols = [0xd9c9a8, 0xc9b488, 0xe8dcc0];
  for (let i = 0; i < 3; i++) {
    g.fillStyle(sackCols[i], 1);
    g.fillEllipse(vx - 52 + i * 52, 390, 58, 40);
    g.fillStyle(0x8a7250, 0.8);
    g.fillEllipse(vx - 52 + i * 52, 374, 22, 10);
  }

  // Colourful rickshaw parked by the wall.
  const rx = 548, ry = FLOOR_Y;
  g.fillStyle(0x000000, 0.2);
  g.fillEllipse(rx, ry + 7, 150, 20);
  g.lineStyle(5, 0x26303c, 1);
  for (const [cx, cy, r] of [[rx - 40, ry - 25, 25], [rx + 46, ry - 25, 25]] as Array<[number, number, number]>) {
    g.strokeCircle(cx, cy, r);
    g.lineStyle(2, 0x9fb4c4, 1);
    for (let s = 0; s < 3; s++) {
      const a = (s * Math.PI) / 3;
      g.lineBetween(cx - Math.cos(a) * r, cy - Math.sin(a) * r, cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    }
    g.lineStyle(5, 0x26303c, 1);
  }
  g.fillStyle(0xc2255c, 1);
  g.fillRoundedRect(rx - 72, ry - 68, 66, 15, 7);
  g.fillRoundedRect(rx - 76, ry - 106, 15, 48, 7);
  canopyDome(g, rx - 44, ry - 84, 44, 34, 0xffd166);
  canopyDome(g, rx - 44, ry - 88, 30, 24, 0x2b8a3e);
  g.lineStyle(6, 0x2b8a3e, 1);
  g.lineBetween(rx - 20, ry - 56, rx + 44, ry - 32);
  g.lineBetween(rx + 44, ry - 32, rx + 32, ry - 74);
  g.fillStyle(0x5d4630, 1);
  g.fillEllipse(rx + 30, ry - 78, 28, 11);
  g.lineStyle(4, 0x26303c, 1);
  g.lineBetween(rx + 32, ry - 74, rx + 24, ry - 92);
  g.lineBetween(rx + 14, ry - 92, rx + 36, ry - 92);

  // Green CNG auto-rickshaw on the right.
  const cx0 = 798;
  g.fillStyle(0x000000, 0.26);
  g.fillEllipse(cx0 + 78, FLOOR_Y + 8, 204, 24);
  // Body with vertical shading bands: lit crown, shaded skirt.
  g.fillStyle(0x17853e, 1);
  g.fillRoundedRect(cx0, 344, 156, 104, 20);
  g.fillStyle(0x2fbf5e, 0.85);
  g.fillRoundedRect(cx0 + 4, 348, 148, 30, 16);
  g.fillStyle(0x0d5c2a, 0.9);
  g.fillRoundedRect(cx0 + 2, 424, 152, 24, 12);
  g.fillStyle(0xffffff, 0.28);
  g.fillEllipse(cx0 + 52, 360, 110, 20);
  g.fillStyle(0xffd166, 1);
  g.fillRect(cx0, 404, 156, 13);
  g.fillStyle(0xffffff, 0.35);
  g.fillRect(cx0, 404, 156, 3.5);
  // Cabin opening + windshield.
  g.fillStyle(0x12303f, 1);
  g.fillRoundedRect(cx0 + 16, 356, 66, 62, 10);
  g.fillStyle(0x7a4a2a, 1);
  g.fillRect(cx0 + 22, 396, 54, 22);
  g.fillStyle(0x8fc4dd, 1);
  g.fillTriangle(cx0 + 96, 352, cx0 + 140, 368, cx0 + 140, 418);
  g.fillTriangle(cx0 + 96, 352, cx0 + 96, 418, cx0 + 140, 418);
  g.fillStyle(0xffffff, 0.4);
  g.fillTriangle(cx0 + 104, 416, cx0 + 126, 366, cx0 + 136, 366);
  // Roof + sign, headlight, grille, wheels.
  g.fillStyle(0x146a33, 1);
  g.fillRoundedRect(cx0 + 6, 330, 140, 22, 11);
  g.fillStyle(0xfffaf0, 1);
  g.fillRoundedRect(cx0 + 52, 314, 52, 19, 5);
  g.fillStyle(0xd62828, 1);
  g.fillRect(cx0 + 60, 321, 36, 6);
  g.fillStyle(0xffe9a8, 1);
  g.fillCircle(cx0 + 146, 428, 11);
  g.fillStyle(0xffffff, 0.85);
  g.fillCircle(cx0 + 143, 425, 4.5);
  g.fillStyle(0x26303c, 1);
  g.fillRoundedRect(cx0 + 128, 438, 26, 12, 5);
  for (const wx of [cx0 + 34, cx0 + 122]) {
    g.fillStyle(0x1d2530, 1);
    g.fillCircle(wx, FLOOR_Y - 20, 23);
    g.fillStyle(0x9fb4c4, 1);
    g.fillCircle(wx, FLOOR_Y - 20, 10);
    g.fillStyle(0x5d6a76, 1);
    g.fillCircle(wx, FLOOR_Y - 20, 4.5);
  }
  g.fillStyle(0xffffff, 0.9);
  g.fillRoundedRect(cx0 + 58, 426, 44, 15, 3);
  g.fillStyle(0x26303c, 1);
  g.fillRect(cx0 + 64, 431, 32, 5);

  // Banana + bamboo cluster framing the right edge.
  for (const bx of [922, 948]) {
    g.fillStyle(0x5d9a4a, 1);
    g.fillRect(bx, 210, 11, FLOOR_Y - 210);
    g.fillStyle(0x3a7d2e, 1);
    for (let y = 236; y < FLOOR_Y - 20; y += 44) g.fillRect(bx - 2, y, 15, 6);
  }
  g.fillStyle(0x2f9e44, 1);
  for (let i = 0; i < 6; i++) {
    const a = Math.PI * (0.72 + i * 0.14);
    const tx = 934 + Math.cos(a) * 104;
    const ty = 214 - Math.sin(a) * 74;
    g.fillEllipse((934 + tx) / 2, (214 + ty) / 2, 112, 25);
  }
  g.fillStyle(0x94c11f, 0.85);
  g.fillEllipse(872, 168, 120, 26);
  g.fillEllipse(902, 128, 104, 23);
  // Big rain-tree canopy overhanging the top-left corner.
  g.fillStyle(0x1e6a2e, 0.96);
  g.fillCircle(-16, 6, 96);
  g.fillCircle(84, -26, 84);
  g.fillCircle(168, 2, 62);
  g.fillStyle(0x2e7a3a, 0.95);
  g.fillCircle(30, 34, 62);
  g.fillCircle(128, 22, 48);
  g.fillStyle(0x3fae54, 0.8);
  g.fillCircle(58, 12, 36);
  g.fillCircle(150, -6, 30);
}

function nodir(g: any, pal: Pal, variant?: SurpriseVariant): void {
  sky(g, pal, "nodir", variant);
  // Far bank + tree line.
  g.fillStyle(0x4a5d3a, 1);
  g.fillRect(-160, 392, STAGE_W + 320, 34);
  const rand = rng((variant?.seed ?? 31) + 31);
  for (let i = 0; i < 16; i++) {
    const x = i * 72 + rand() * 30 - 60;
    g.fillStyle(0x3d2c1e, 1);
    g.fillRect(x, 356, 7, 42);
    g.fillStyle(i % 2 ? 0x2e5d33 : 0x3a6e3e, 1);
    g.fillCircle(x + 4, 338, 30 + rand() * 16);
    g.fillCircle(x - 18, 356, 22);
    g.fillCircle(x + 26, 356, 22);
  }
  // River with sunset reflection.
  gradRect(g, -160, 420, STAGE_W + 320, STAGE_H - 420 + 80, pal.sky[1], 0x2a6a94, 1, 1);
  g.fillStyle(pal.light, 0.5);
  for (let i = 0; i < 26; i++) {
    const y = 428 + rand() * 96;
    const w = 26 + rand() * 90;
    g.fillEllipse(730 + (rand() - 0.5) * 130, y, w, 5);
  }
  g.fillStyle(0xffffff, 0.22);
  for (let i = 0; i < 30; i++) g.fillEllipse(rand() * STAGE_W, 428 + rand() * 100, 30 + rand() * 70, 4);
  // Sandy near bank where the hero stands.
  g.fillStyle(pal.floorA, 1);
  g.fillEllipse(210, FLOOR_Y + 58, 760, 150);
  g.fillStyle(pal.floorB, 0.55);
  g.fillEllipse(160, FLOOR_Y + 66, 560, 104);
  // Reeds + clay pots + net pole.
  g.lineStyle(3, 0x5d8a3a, 0.9);
  for (let i = 0; i < 60; i++) {
    const x = rand() * 620 - 40;
    g.lineBetween(x, FLOOR_Y + 16, x + (rand() - 0.5) * 16, FLOOR_Y - 22 - rand() * 34);
  }
  for (const px of [66, 104]) {
    g.fillStyle(0xa85a38, 1);
    g.fillEllipse(px, FLOOR_Y - 18, 46, 52);
    g.fillStyle(0x7a3b22, 1);
    g.fillEllipse(px, FLOOR_Y - 42, 26, 12);
  }
  g.lineStyle(6, 0x6e5638, 1);
  g.lineBetween(36, FLOOR_Y, 84, FLOOR_Y - 196);
  g.lineStyle(2, 0xffffff, 0.4);
  for (let i = 0; i < 6; i++) g.lineBetween(84, FLOOR_Y - 196 + i * 8, 150 - i * 6, FLOOR_Y - 120 + i * 16);
}

function jongol(g: any, pal: Pal, variant?: SurpriseVariant): void {
  sky(g, pal, "jongol", variant);
  const rand = rng((variant?.seed ?? 47) + 47);
  // Layered tree lines into fog.
  for (let layer = 0; layer < 3; layer++) {
    const baseY = 430 - layer * 26;
    const alpha = 0.45 + layer * 0.28;
    for (let i = 0; i < 11 - layer; i++) {
      const x = i * (STAGE_W / (10 - layer)) + rand() * 40 - 30;
      const h = 210 - layer * 28 + rand() * 50;
      g.fillStyle(0x4a3826, alpha);
      g.fillRect(x - 7, baseY - h, 14, h);
      g.fillStyle(layer === 2 ? 0x1e6a2e : 0x2e7a3a, alpha);
      g.fillCircle(x, baseY - h - 26, 52 + rand() * 22);
      g.fillCircle(x - 38, baseY - h + 4, 36);
      g.fillCircle(x + 38, baseY - h + 4, 36);
    }
    g.fillStyle(0xcfe0cc, 0.2 - layer * 0.05);
    g.fillRect(-160, baseY - 190, STAGE_W + 320, 190);
  }
  floorBand(g, pal, "grass");
  // Ferns, bushes, mushrooms.
  for (let i = 0; i < 30; i++) {
    const x = rand() * (STAGE_W + 80) - 40;
    g.fillStyle(i % 2 ? 0x2f9e44 : 0x1e7a33, 1);
    g.fillTriangle(x - 22, FLOOR_Y + 14, x + 22, FLOOR_Y + 14, x, FLOOR_Y - 22 - rand() * 18);
  }
  for (const mx of [250, 842, 886]) {
    g.fillStyle(0xf7ead2, 1);
    g.fillRect(mx - 5, FLOOR_Y - 16, 10, 18);
    g.fillStyle(0xd62828, 1);
    g.fillEllipse(mx, FLOOR_Y - 18, 38, 22);
    g.fillStyle(0xffffff, 0.9);
    g.fillCircle(mx - 8, FLOOR_Y - 22, 3.5);
    g.fillCircle(mx + 7, FLOOR_Y - 18, 3);
  }
  // Goat grazing left.
  const gx = 262, gy = FLOOR_Y;
  g.fillStyle(0x000000, 0.22);
  g.fillEllipse(gx, gy + 8, 104, 18);
  g.fillStyle(0xf2ead8, 1);
  g.fillEllipse(gx, gy - 52, 96, 58);
  for (const lx of [-32, -18, 24, 38]) g.fillRect(gx + lx, gy - 34, 9, 36);
  g.fillEllipse(gx + 58, gy - 66, 44, 34);
  g.lineStyle(5, 0x8a7a5c, 1);
  g.beginPath(); g.arc(gx + 46, gy - 84, 13, Math.PI * 0.9, Math.PI * 2.1); g.strokePath();
  g.fillStyle(0xf2ead8, 1);
  g.fillEllipse(gx + 44, gy - 72, 24, 11);
  g.fillStyle(0x26303c, 1);
  g.fillCircle(gx + 66, gy - 70, 3.6);
  g.fillTriangle(gx + 72, gy - 52, gx + 82, gy - 52, gx + 77, gy - 34);
  g.lineStyle(6, 0xf2ead8, 1);
  g.lineBetween(gx - 46, gy - 62, gx - 62, gy - 84);
  // Lush BD jongol framing: bamboo stalks at both edges, banana
  // leaves + hanging vines from the top (target area stays clear).
  for (const bx of [16, 44, 916, 946]) {
    g.fillStyle(0x4a8a3e, 1);
    g.fillRect(bx, 120, 12, FLOOR_Y - 120);
    g.fillStyle(0x2e6a2e, 1);
    for (let y = 150; y < FLOOR_Y - 16; y += 46) g.fillRect(bx - 2, y, 16, 6);
    g.fillStyle(0x6ab85a, 0.9);
    for (let i = 0; i < 4; i++) {
      const ly = 150 + i * 64 + rand() * 22;
      g.fillEllipse(bx + (bx < 480 ? 30 : -30), ly, 58, 14);
    }
  }
  g.fillStyle(0x1e6a2e, 0.97);
  g.fillCircle(-20, -8, 104);
  g.fillCircle(96, -34, 88);
  g.fillCircle(980, -12, 108);
  g.fillCircle(868, -40, 82);
  g.fillStyle(0x2f9e44, 0.95);
  g.fillEllipse(150, 26, 168, 34);
  g.fillEllipse(816, 20, 172, 34);
  g.fillStyle(0x94c11f, 0.8);
  g.fillEllipse(196, 52, 128, 24);
  g.fillEllipse(772, 48, 132, 24);
  // Hanging vines with leaves.
  for (const vx of [118, 252, 706, 838]) {
    const len = 96 + rand() * 70;
    g.lineStyle(3.5, 0x2e6a2e, 0.9);
    g.beginPath();
    g.moveTo(vx, 0);
    g.lineTo(vx + Math.sin(vx) * 16, len);
    g.strokePath();
    g.fillStyle(0x3fae54, 0.95);
    for (let i = 0; i < 5; i++) {
      const f = (i + 1) / 6;
      g.fillEllipse(vx + Math.sin(vx) * 16 * f + (i % 2 ? 13 : -13), len * f, 27, 13);
    }
  }
}

function houseWall(g: any, level: LevelDef, pal: Pal, variant?: SurpriseVariant): void {
  sky(g, pal, level.bg, variant);
  const theme = HOUSE_THEMES[(variant && !level.boss ? variant.houseTheme : level.id) % HOUSE_THEMES.length];
  const bazar = level.bg === "bazar";
  const rand = rng(variant ? variant.seed + 13 : level.id * 7919 + 13);
  // Plaster wall with real volume: vertical light falloff, sun pool,
  // speckle + damp streaks — never a flat paper sheet.
  gradRect(g, -160, 92, STAGE_W + 320, FLOOR_Y - 92, shade(theme.wall, 1.1), shade(theme.wall, 0.8), 1, 1);
  g.fillStyle(pal.light, 0.12);
  g.fillEllipse(430, 210, 760, 420);
  g.fillStyle(pal.light, 0.09);
  g.fillEllipse(430, 200, 480, 280);
  for (let i = 0; i < 46; i++) {
    g.fillStyle(0x5a4632, 0.02 + rand() * 0.035);
    g.fillRect(rand() * STAGE_W, 92 + rand() * 160, 4 + rand() * 16, 140 + rand() * 240);
  }
  for (let i = 0; i < 26; i++) {
    g.fillStyle(rand() < 0.5 ? 0xffffff : 0x5a4632, 0.05);
    g.fillEllipse(rand() * STAGE_W, 130 + rand() * 300, 60 + rand() * 130, 34 + rand() * 60);
  }
  // Exposed brick patches: bevelled bricks breaking through plaster,
  // with a shaded plaster lip around the broken edge.
  const brickPatch = (x: number, y: number, w: number, h: number) => {
    g.fillStyle(shade(theme.wall, 0.72), 1);
    g.fillEllipse(x + w / 2 + 3, y + h / 2 + 4, w + 14, h + 12);
    g.fillStyle(0xc9b8a4, 1);
    g.fillEllipse(x + w / 2, y + h / 2, w, h);
    for (let row = 0; row * 17 < h; row++) {
      for (let col = 0; col * 52 < w; col++) {
        const bx = x + col * 52 + (row % 2 ? 26 : 0);
        const by = y + row * 17;
        const dx = (bx + 26 - (x + w / 2)) / (w / 2);
        const dy = (by + 8 - (y + h / 2)) / (h / 2);
        if (dx * dx + dy * dy > 0.92) continue;
        brick(g, bx + 2, by + 2, 48, 13, rand);
      }
    }
    g.fillStyle(0x000000, 0.14);
    g.fillEllipse(x + w / 2, y + h - 8, w * 0.8, 22);
  };
  brickPatch(30 + rand() * 90, 330 + rand() * 60, 230, 130);
  brickPatch(690 + rand() * 130, 130 + rand() * 60, 200, 110);
  brickPatch(400 + rand() * 100, 396, 170, 84);
  // Roof slab with thickness: lit top face, tiled front, trim band,
  // and the eave's cast shadow falling down the wall.
  g.fillStyle(shade(0x8a4a38, 1.3), 1);
  g.fillPoints([
    { x: -160, y: 66 }, { x: STAGE_W + 160, y: 66 },
    { x: STAGE_W + 160, y: 52 }, { x: -160, y: 52 },
  ], true);
  gradRect(g, -160, 66, STAGE_W + 320, 28, 0x9c5844, 0x6e3828, 1, 1);
  g.lineStyle(3, 0x5d2e20, 0.75);
  for (let x = -140; x < STAGE_W + 160; x += 44) g.lineBetween(x, 66, x + 20, 94);
  g.fillStyle(0xffffff, 0.16);
  g.fillRect(-160, 66, STAGE_W + 320, 4);
  bevelBox(g, -160, 92, STAGE_W + 320, 20, theme.trim, 3);
  gradRect(g, -160, 112, STAGE_W + 320, 58, 0x1c1408, 0x1c1408, 0.34, 0);
  // Plinth at the base + damp AO + wet gloss stains.
  bevelBox(g, -160, FLOOR_Y - 42, STAGE_W + 320, 42, shade(theme.wall, 0.78), 4);
  bevelBox(g, -160, FLOOR_Y - 46, STAGE_W + 320, 8, theme.trim, 2);
  gradRect(g, -160, FLOOR_Y - 96, STAGE_W + 320, 54, 0x3c4632, 0x2c3626, 0, 0.42);
  wetStain(g, 300, FLOOR_Y - 14, 340, 40);
  wetStain(g, 730, FLOOR_Y - 10, 280, 32);
  // Cracks with a lit edge beside the dark line (relief).
  for (let i = 0; i < 6; i++) {
    let x = rand() * STAGE_W, y = 140 + rand() * 110;
    const pts: Array<{ x: number; y: number }> = [{ x, y }];
    for (let s = 0; s < 6; s++) { x += (rand() - 0.5) * 40; y += 24 + rand() * 26; pts.push({ x, y }); }
    for (const [ox, col, alpha] of [[2, 0xffffff, 0.28], [0, 0x463728, 0.55]] as Array<[number, number, number]>) {
      g.lineStyle(2, col, alpha);
      g.beginPath();
      pts.forEach((p, j) => (j === 0 ? g.moveTo(p.x + ox, p.y) : g.lineTo(p.x + ox, p.y)));
      g.strokePath();
    }
  }
  // Poster collage: cast shadows, tape, curled corners (see poster()).
  const posterCols = [0xffd166, 0xa8dcf7, 0xf7ead2, 0xffc9d6, 0xc8f0d0, 0xe3d4ff];
  for (let i = 0; i < 6; i++) {
    const px = 36 + rand() * 800, py = 170 + rand() * 210;
    poster(g, px, py, 92 + rand() * 44, 118 + rand() * 52, posterCols[i % posterCols.length], rand);
  }
  // Sign board: thick slab (dark side edge), bevelled frame, screws.
  // Bangla text added as a Text object by the scene.
  softShadow(g, 244, 126, 468, 104, 10, 0.4);
  g.fillStyle(0x8a7a68, 1);
  g.fillRoundedRect(247, 127, 468, 104, 10);
  gradRect(g, 240, 120, 468, 104, 0xfffdf4, 0xf0e4cc, 1, 1);
  g.lineStyle(7, 0xd62828, 1);
  g.strokeRoundedRect(248, 128, 452, 88, 8);
  g.lineStyle(2.5, 0xff8a7a, 0.9);
  g.lineBetween(252, 130, 696, 130);
  g.fillStyle(0xffffff, 0.35);
  g.fillTriangle(268, 220, 380, 124, 448, 124);
  g.fillTriangle(268, 220, 448, 124, 340, 220);
  for (const [sx, sy] of [[258, 138], [690, 138], [258, 206], [690, 206]] as Array<[number, number]>) {
    g.fillStyle(0x9fb4c4, 1);
    g.fillCircle(sx, sy, 5);
    g.lineStyle(2, 0x5d6a76, 1);
    g.lineBetween(sx - 3, sy, sx + 3, sy);
  }
  // Window recessed into the wall: dark reveal, bevelled frame,
  // glass gradient + reflection, bars casting shadows, lit sill.
  softShadow(g, 100, 202, 108, 138, 8, 0.36);
  g.fillStyle(0x3a2c1e, 1);
  g.fillRoundedRect(92, 192, 116, 146, 9);
  bevelBox(g, 96, 196, 108, 138, 0x5d4630, 4);
  gradRect(g, 104, 204, 92, 122, 0xa8e2ea, 0x4a90a8, 1, 1);
  g.fillStyle(0xffffff, 0.4);
  g.fillTriangle(112, 326, 150, 204, 178, 204);
  g.fillTriangle(112, 326, 178, 204, 140, 326);
  g.lineStyle(5, 0x000000, 0.25);
  for (let i = 0; i < 5; i++) g.lineBetween(122 + i * 19, 208, 122 + i * 19, 326);
  g.lineStyle(5, 0x39424c, 1);
  for (let i = 0; i < 5; i++) g.lineBetween(118 + i * 19, 204, 118 + i * 19, 326);
  g.lineStyle(2, 0x9fb4c4, 0.8);
  for (let i = 0; i < 5; i++) g.lineBetween(116.5 + i * 19, 204, 116.5 + i * 19, 326);
  bevelBox(g, 88, 334, 124, 13, 0xd8c8b0, 3);
  gradRect(g, 92, 347, 116, 26, 0x000000, 0x000000, 0.26, 0);
  // Brick stack with bevelled bricks + contact shadow.
  g.fillStyle(0x000000, 0.24);
  g.fillEllipse(122, FLOOR_Y + 6, 190, 20);
  for (let i = 0; i < 8; i++) {
    brick(g, 56 + (i % 3) * 46, FLOOR_Y - 16 - Math.floor(i / 3) * 17, 42, 15, rand);
  }
  // Perspective side return: the house wall turns away at the right.
  sideReturn(g, 888, 52, FLOOR_Y, 0x241408, 0.26);
  floorBand(g, pal, "dirt");
  if (bazar) {
    // Tea stall left: bevelled counter planks, roof thickness + shadow.
    g.fillStyle(0x000000, 0.22);
    g.fillEllipse(150, FLOOR_Y + 8, 230, 26);
    bevelBox(g, 66, FLOOR_Y - 92, 168, 92, 0x8a6238, 4);
    g.lineStyle(3, 0x5d3f22, 0.75);
    for (let i = 1; i < 5; i++) g.lineBetween(66 + i * 34, FLOOR_Y - 78, 66 + i * 34, FLOOR_Y);
    g.lineStyle(2, 0xc49a68, 0.7);
    for (let i = 1; i < 5; i++) g.lineBetween(68 + i * 34, FLOOR_Y - 78, 68 + i * 34, FLOOR_Y);
    bevelBox(g, 60, FLOOR_Y - 104, 180, 14, 0x6e4c2a, 3);
    g.lineStyle(7, 0x6e5638, 1);
    g.lineBetween(76, FLOOR_Y, 76, FLOOR_Y - 196);
    g.lineBetween(224, FLOOR_Y, 224, FLOOR_Y - 196);
    g.fillStyle(0x000000, 0.2);
    g.fillTriangle(48, FLOOR_Y - 180, 252, FLOOR_Y - 180, 228, FLOOR_Y - 150);
    g.fillTriangle(48, FLOOR_Y - 180, 72, FLOOR_Y - 150, 228, FLOOR_Y - 150);
    g.fillStyle(0xd62828, 1);
    g.fillTriangle(48, FLOOR_Y - 188, 252, FLOOR_Y - 188, 228, FLOOR_Y - 222);
    g.fillTriangle(48, FLOOR_Y - 188, 72, FLOOR_Y - 222, 228, FLOOR_Y - 222);
    g.fillStyle(0xffffff, 0.8);
    for (let i = 0; i < 5; i++) g.fillTriangle(66 + i * 40, FLOOR_Y - 190, 86 + i * 40, FLOOR_Y - 190, 76 + i * 40, FLOOR_Y - 218);
    g.fillStyle(0x8a1f1f, 1);
    g.fillRect(48, FLOOR_Y - 192, 204, 7);
    // Kettle + cups + bench.
    g.fillStyle(0xc0ccd6, 1);
    g.fillEllipse(112, FLOOR_Y - 108, 46, 38);
    g.fillStyle(0xffffff, 0.55);
    g.fillEllipse(102, FLOOR_Y - 116, 15, 22);
    g.fillStyle(0xc0ccd6, 1);
    g.fillTriangle(130, FLOOR_Y - 116, 152, FLOOR_Y - 128, 134, FLOOR_Y - 100);
    for (let i = 0; i < 4; i++) {
      g.fillStyle(0xf7fafc, 1);
      g.fillRect(150 + i * 21, FLOOR_Y - 104, 15, 12);
      g.fillStyle(0xb8542f, 1);
      g.fillRect(152 + i * 21, FLOOR_Y - 102, 11, 4);
    }
    bevelBox(g, 84, FLOOR_Y - 44, 150, 11, 0x7a5636, 2);
    g.fillRect(94, FLOOR_Y - 34, 10, 34);
    g.fillRect(214, FLOOR_Y - 34, 10, 34);
    // Rickshaw right.
    const rx = 848, ry = FLOOR_Y;
    g.fillStyle(0x000000, 0.22);
    g.fillEllipse(rx, ry + 8, 230, 26);
    g.lineStyle(6, 0x26303c, 1);
    for (const [cx, cy, r] of [[rx - 58, ry - 36, 36], [rx + 66, ry - 36, 36]] as Array<[number, number, number]>) {
      g.strokeCircle(cx, cy, r);
      g.lineStyle(2.5, 0x9fb4c4, 1);
      for (let s = 0; s < 3; s++) {
        const a = (s * Math.PI) / 3;
        g.lineBetween(cx - Math.cos(a) * r, cy - Math.sin(a) * r, cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      }
      g.lineStyle(6, 0x26303c, 1);
    }
    bevelBox(g, rx - 104, ry - 96, 92, 20, 0xc2255c, 3);
    bevelBox(g, rx - 108, ry - 150, 20, 66, 0xc2255c, 3);
    canopyDome(g, rx - 62, ry - 118, 60, 44, 0xffd166);
    canopyDome(g, rx - 62, ry - 122, 42, 32, 0x2b8a3e);
    g.lineStyle(7, 0x2b8a3e, 1);
    g.lineBetween(rx - 30, ry - 78, rx + 62, ry - 44);
    g.lineBetween(rx + 62, ry - 44, rx + 44, ry - 104);
    g.fillStyle(0x5d4630, 1);
    g.fillEllipse(rx + 40, ry - 108, 38, 14);
    g.fillStyle(0xffffff, 0.3);
    g.fillEllipse(rx + 34, ry - 112, 18, 6);
    // Wires + bulbs.
    for (let w = 0; w < 3; w++) {
      const y = 58 + w * 30;
      g.lineStyle(2.5, 0x26303c, 0.8);
      g.beginPath();
      g.moveTo(-40, y);
      g.lineTo(STAGE_W / 2, y + 26);
      g.lineTo(STAGE_W + 40, y);
      g.strokePath();
      for (let b = 0; b < 7; b++) {
        const bx = 70 + b * 138;
        const by = y + 22 - Math.abs(b - 3) * 5;
        g.fillStyle(0xffd98a, 0.3);
        g.fillCircle(bx, by + 12, 17);
        g.fillStyle(0xffe9a8, 1);
        g.fillCircle(bx, by + 12, 6);
      }
    }
  }
}

function bridge(g: any, pal: Pal, variant?: SurpriseVariant): void {
  sky(g, pal, "bridge", variant);
  // Distant skyline.
  const rand = rng((variant?.seed ?? 61) + 61);
  g.fillStyle(0x5d7d8c, 0.6);
  for (let i = 0; i < 12; i++) {
    const w = 56 + rand() * 60, h = 90 + rand() * 150;
    g.fillRect(i * 88 - 40, 420 - h, w, h);
  }
  floorBand(g, pal, "concrete");
  // River strip front.
  gradRect(g, -160, FLOOR_Y + 44, STAGE_W + 320, 90, 0x8aa8b4, 0x2a5a74, 1, 1);
  g.fillStyle(0xffffff, 0.25);
  for (let i = 0; i < 22; i++) g.fillEllipse(rand() * STAGE_W, FLOOR_Y + 56 + rand() * 52, 34 + rand() * 70, 4);
  // Pillars + deck + girders + railing.
  for (const px of [96, 452, 820]) {
    g.fillStyle(0x000000, 0.2);
    g.fillEllipse(px + 52, FLOOR_Y + 8, 180, 24);
    // Cylindrical pillar shading: lit left, core, shaded right edge.
    gradRect(g, px, 108, 104, FLOOR_Y - 108, 0xb8c4ce, 0x78848f, 1, 1);
    gradRectH(g, px, 108, 34, FLOOR_Y - 108, 0xffffff, 0.34, 0);
    gradRectH(g, px + 62, 108, 42, FLOOR_Y - 108, 0x10181f, 0, 0.42);
    g.fillStyle(0xffffff, 0.4);
    g.fillRect(px + 3, 108, 4, FLOOR_Y - 108);
    bevelBox(g, px - 16, 96, 136, 30, 0x8a97a8, 4);
    gradRect(g, px - 10, 126, 124, 34, 0x000000, 0x000000, 0.32, 0);
    bevelBox(g, px - 10, FLOOR_Y - 26, 124, 26, 0x78848f, 4);
    g.fillStyle(0x5d6a76, 0.5);
    for (let i = 0; i < 8; i++) g.fillRect(px + rand() * 88, 150 + rand() * 280, 5 + rand() * 12, 40 + rand() * 90);
    wetStain(g, px + 52, FLOOR_Y - 12, 120, 30);
  }
  g.fillStyle(0x15aabf, 0.85);
  g.fillRect(452, 268, 104, 64);
  g.fillStyle(0xffffff, 0.85);
  g.fillRect(466, 288, 76, 9);
  g.fillRect(466, 306, 52, 9);
  gradRect(g, -160, 62, STAGE_W + 320, 44, 0x78848f, 0x46525e, 1, 1);
  for (let x = -120; x < STAGE_W + 140; x += 92) bevelBox(g, x, 62, 34, 44, 0x78848f, 3);
  gradRect(g, -160, 106, STAGE_W + 320, 40, 0x000000, 0x000000, 0.34, 0);
  bevelBox(g, -160, 40, STAGE_W + 320, 24, 0x9aa6b2, 3);
  g.lineStyle(5, 0x39424c, 1);
  g.lineBetween(-160, 16, STAGE_W + 160, 16);
  for (let x = -140; x < STAGE_W + 160; x += 52) g.lineBetween(x, 16, x, 42);
}

/**
 * Paint the static layered background for a level. With a surprise
 * variant the place/sky/weather/props come from the roll; `level.bg`
 * must already be the variant's bg (same target kind, see surprise.ts).
 */
export function paintBackground(g: any, level: LevelDef, variant?: SurpriseVariant): void {
  const base = PALS[level.bg] ?? PALS.hostel;
  const skyPal = variant ? SKY_PALS[variant.sky] : null;
  const pal: Pal = skyPal ? { ...base, sky: skyPal.sky, light: skyPal.light } : base;
  g.clear();
  switch (level.bg) {
    case "rasta": rasta(g, level, pal, variant); break;
    case "nodir": nodir(g, pal, variant); break;
    case "jongol": jongol(g, pal, variant); break;
    case "wall": case "bazar": houseWall(g, level, pal, variant); break;
    case "bridge": bridge(g, pal, variant); break;
    default: bathroom(g, level, pal, variant); break;
  }
  // Time-of-day colour wash over the backdrop only (target/hero are
  // drawn on later layers, so they always stay clearly visible).
  if (skyPal && skyPal.tintAlpha > 0) {
    g.fillStyle(skyPal.tint, skyPal.tintAlpha);
    g.fillRect(-160, -160, STAGE_W + 320, STAGE_H + 320);
  }
  // Decorative cat prop at a random spot (never the mechanic cat).
  if (variant && !level.cat) {
    g.save();
    g.translateCanvas(variant.catX, FLOOR_Y + 8);
    g.scaleCanvas(0.6, 0.6);
    drawCat(g, 0, 0, 0, false, variant.seed % 100000);
    g.restore();
  }
  // Side AO vignette painted in.
  gradRectH(g, -160, -160, 220, STAGE_H + 320, 0x000000, 0.2, 0);
  gradRectH(g, STAGE_W - 60, -160, 220, STAGE_H + 320, 0x000000, 0, 0.2);
}

/**
 * Menu backdrop: the BD er Rasta road (tea stall, CNG, paddy, wires)
 * so the Bangladeshi outdoor world is visible before pressing PLAY.
 */
export function paintMenuBackground(g: any): void {
  const fake = { bg: "rasta", id: 2 } as LevelDef;
  paintBackground(g, fake);
  gradRect(g, -160, -160, STAGE_W + 320, 380, 0x06283d, 0x06283d, 0.42, 0.05);
  gradRect(g, -160, STAGE_H - 150, STAGE_W + 320, 310, 0x06283d, 0x06283d, 0, 0.5);
}

// ------------------------------------------------------------- targets
export interface TargetState {
  x: number; y: number; lidOpen: number; timeMs: number;
  bowlScale: number; metal?: "silver" | "golden"; lidCycle: boolean;
}

/** Draw the dynamic target (toilet / ring / boat bucket / tree / bucket). */
export function drawTarget(g: any, level: LevelDef, st: TargetState): void {
  const kind = targetKind(level.bg);
  const { x, y } = st;
  const rimY = y - 74;
  const bs = st.bowlScale;
  const metalCol = st.metal === "golden" ? 0xffd94d : st.metal === "silver" ? 0xdde6ee : null;
  const t = st.timeMs / 1000;
  // Contact shadow + reflection smear.
  g.fillStyle(0x000000, 0.26);
  g.fillEllipse(x + 14, FLOOR_Y + 10, 210, 26);
  g.fillStyle(0xffffff, 0.1);
  g.fillEllipse(x + 10, FLOOR_Y + 24, 170, 18);
  if (st.metal) {
    g.fillStyle(metalCol!, 0.16 + Math.sin(t * 3) * 0.05);
    g.fillCircle(x, rimY - 30, 104);
  }

  if (kind === "toilet") {
    const body = metalCol ?? 0xf7fafc;
    const shade = st.metal === "golden" ? 0xe8a91c : st.metal === "silver" ? 0xaebbc9 : 0xc9d6e2;
    // Tank (rounded, bevelled) + lid + flush button + handle.
    softShadow(g, x + 38, y - 198, 82, 128, 18, 0.3);
    g.fillStyle(body, 1);
    g.fillRoundedRect(x + 34, y - 202, 82, 128, 18);
    g.fillStyle(0xffffff, 0.5);
    g.fillRoundedRect(x + 40, y - 198, 20, 112, 9);
    g.fillStyle(shade, 0.55);
    g.fillRoundedRect(x + 92, y - 198, 18, 112, 9);
    g.fillStyle(body, 1);
    g.fillRoundedRect(x + 28, y - 216, 94, 24, 11);
    g.fillStyle(0xffffff, 0.55);
    g.fillRoundedRect(x + 34, y - 214, 82, 7, 4);
    g.fillStyle(0xc0ccd6, 1);
    g.fillEllipse(x + 75, y - 216, 34, 11);
    g.lineStyle(3, 0x8a97a8, 1);
    g.lineBetween(x + 75, y - 221, x + 75, y - 211);
    g.lineStyle(7, 0xc0ccd6, 1);
    g.lineBetween(x + 40, y - 168, x + 14, y - 160);
    g.fillStyle(0xc0ccd6, 1);
    g.fillCircle(x + 42, y - 168, 7);
    // Pedestal + bowl with shading.
    g.fillStyle(body, 1);
    g.fillTriangle(x - 34, y - 58, x + 44, y - 58, x + 34, y - 4);
    g.fillTriangle(x - 34, y - 58, x + 34, y - 4, x - 24, y - 4);
    g.fillEllipse(x + 4, y - 6, 96, 18);
    g.fillStyle(body, 1);
    g.fillEllipse(x, rimY + 26, 132 * (0.6 + bs * 0.4), 74);
    g.fillStyle(shade, 0.65);
    g.fillEllipse(x + 18, rimY + 40, 92 * (0.6 + bs * 0.4), 44);
    g.fillStyle(body, 1);
    g.fillEllipse(x - 8, rimY + 18, 104 * (0.6 + bs * 0.4), 54);
    // Seat ring + water with reflection streak + ripple shimmer.
    g.fillStyle(shade, 1);
    g.fillEllipse(x, rimY + 4, 124 * (0.55 + bs * 0.45), 40);
    g.fillStyle(body, 1);
    g.fillEllipse(x, rimY, 124 * (0.55 + bs * 0.45), 40);
    g.fillStyle(0x5b7d94, 1);
    g.fillEllipse(x, rimY, 96 * bs, 30 * bs);
    g.fillStyle(0x2e93c4, 1);
    g.fillEllipse(x, rimY + 1, 88 * bs, 26 * bs);
    g.fillStyle(0xffffff, 0.55 + Math.sin(t * 2.4) * 0.15);
    g.fillEllipse(x - 16 * bs, rimY - 2, 34 * bs, 7);
    // Lid swinging on its hinge.
    const lidA = -1.84 * Math.max(0, Math.min(1, st.lidOpen));
    const lidCx = x + 52 + Math.cos(lidA + Math.PI) * 52;
    const lidCy = rimY - 8 + Math.sin(lidA + Math.PI) * 52;
    g.save();
    g.translateCanvas(lidCx, lidCy);
    g.rotateCanvas(lidA * 0.55);
    g.fillStyle(shade, 1);
    g.fillEllipse(0, 4, 118 * (0.55 + bs * 0.45), 40);
    g.fillStyle(body, 1);
    g.fillEllipse(0, 0, 118 * (0.55 + bs * 0.45), 40);
    g.fillStyle(0xffffff, 0.4);
    g.fillEllipse(-14, -6, 52, 14);
    g.restore();
    g.fillStyle(0x93a9bd, 1);
    g.fillCircle(x + 52, rimY - 8, 8);
  } else if (kind === "boat") {
    const bob = Math.sin(t * 1.9) * 4;
    const rock = Math.sin(t * 1.4) * 0.035;
    g.save();
    g.translateCanvas(x, y + bob);
    g.rotateCanvas(rock);
    // Hull with planks + bow.
    g.fillStyle(0x7a4a2a, 1);
    g.fillTriangle(-118, -34, 118, -34, 74, 16);
    g.fillTriangle(-118, -34, 74, 16, -76, 16);
    g.fillStyle(0x8a5a34, 1);
    g.fillRect(-122, -46, 244, 16);
    g.lineStyle(3, 0x5d3a20, 0.8);
    for (let i = 0; i < 3; i++) g.lineBetween(-104 + i * 16, -24 + i * 13, 104 - i * 16, -24 + i * 13);
    g.fillStyle(0x7a4a2a, 1);
    g.fillTriangle(112, -44, 150, -66, 120, -22);
    // Mast + sail.
    g.lineStyle(7, 0x6e5638, 1);
    g.lineBetween(-72, -40, -72, -238);
    g.fillStyle(0xf7ead2, 1);
    g.fillTriangle(-68, -232, -68, -96, 6, -110);
    g.fillStyle(0xe8d8b8, 1);
    g.fillTriangle(-68, -232, 6, -110, -30, -120);
    g.fillStyle(0xd62828, 1);
    g.fillTriangle(-72, -238, -72, -216, -44, -227);
    // Bucket amidships (rim at rimY).
    drawBucket(g, 0, -74 + 62, bs, metalCol);
    g.restore();
    // Water ripple rings around hull.
    g.lineStyle(3, 0xffffff, 0.35 + Math.sin(t * 2.2) * 0.12);
    g.strokeEllipse(x, FLOOR_Y + 26, 300 + Math.sin(t * 1.9) * 22, 30);
    g.strokeEllipse(x, FLOOR_Y + 40, 380 + Math.cos(t * 1.6) * 26, 36);
  } else if (kind === "tree") {
    // Big tree trunk + roots + canopy (target ring at its base).
    g.fillStyle(0x5d4630, 1);
    g.fillTriangle(x + 26, y, x + 96, y, x + 82, y - 420);
    g.fillTriangle(x + 26, y, x + 82, y - 420, x + 44, y - 420);
    g.fillStyle(0x8a6a48, 0.85);
    g.fillTriangle(x + 34, y, x + 52, y, x + 52, y - 420);
    g.fillTriangle(x + 34, y, x + 52, y - 420, x + 46, y - 420);
    g.fillStyle(0x2e2118, 0.55);
    g.fillTriangle(x + 74, y, x + 96, y, x + 82, y - 420);
    g.fillTriangle(x + 74, y, x + 82, y - 420, x + 72, y - 420);
    g.lineStyle(4, 0x3d2c1e, 0.65);
    for (let i = 0; i < 5; i++) {
      g.beginPath();
      g.moveTo(x + 40 + i * 11, y);
      g.lineTo(x + 48 + i * 9 + Math.sin(i * 2.2) * 7, y - 400);
      g.strokePath();
    }
    for (const [rx, rw] of [[-6, 64], [52, 76], [104, 58]] as Array<[number, number]>) {
      g.fillStyle(0x5d4630, 1);
      g.fillTriangle(x + rx, y + 4, x + rx + rw, y + 4, x + 58, y - 44);
    }
    g.lineStyle(15, 0x5d4630, 1);
    g.lineBetween(x + 62, y - 330, x - 58, y - 420);
    g.lineBetween(x + 66, y - 360, x + 168, y - 448);
    for (let i = 0; i < 9; i++) {
      const cx = x + 62 + Math.cos(i * 2.4) * 112;
      const cy = y - 452 + (i % 3) * 34;
      g.fillStyle(i % 2 ? 0x2e7a3a : 0x1e6a2e, 1);
      g.fillCircle(cx, cy, 66 - (i % 3) * 12);
    }
    g.fillStyle(0x3fae54, 0.7);
    for (let i = 0; i < 7; i++) g.fillCircle(x + 20 + i * 26, y - 478 + (i % 3) * 22, 24);
    drawRing(g, x, rimY, bs, metalCol);
  } else if (kind === "bucket") {
    g.fillStyle(0x8a6238, 1);
    g.fillRect(x - 52, y - 18, 104, 18);
    g.lineStyle(3, 0x6e4c2a, 1);
    g.strokeRect(x - 52, y - 18, 104, 18);
    drawBucket(g, x, y - 12, bs, metalCol);
  } else {
    // Wall target board: thick slab, bevelled frame, glossy rings.
    softShadow(g, x - 58, rimY - 54, 124, 124, 12, 0.38);
    g.fillStyle(0x8a7a68, 1);
    g.fillRoundedRect(x - 55, rimY - 55, 124, 124, 12);
    gradRect(g, x - 62, rimY - 62, 124, 124, 0xfffdf4, 0xeadfc6, 1, 1);
    g.lineStyle(5, 0x8a7a68, 1);
    g.strokeRoundedRect(x - 62, rimY - 62, 124, 124, 12);
    g.lineStyle(2.5, 0xffffff, 0.85);
    g.lineBetween(x - 56, rimY - 60, x + 56, rimY - 60);
    const ringCol = metalCol ?? 0xd62828;
    const rings: Array<[number, number]> = [[50, ringCol], [37, 0xffffff], [25, ringCol], [12, 0xffd166]];
    for (const [r, col] of rings) {
      const rr = r * (0.6 + bs * 0.4);
      g.fillStyle(shade(col, 0.72), 1);
      g.fillCircle(x, rimY + 2.5, rr);
      g.fillStyle(col, 1);
      g.fillCircle(x, rimY, rr);
      g.fillStyle(0xffffff, 0.2);
      g.fillEllipse(x - rr * 0.34, rimY - rr * 0.44, rr * 0.8, rr * 0.34);
    }
    bevelBox(g, x - 7, rimY + 62, 14, y - rimY - 62, 0x6e5638, 2);
  }

  // Cover plank for lid-cycle levels.
  if (st.lidCycle && kind !== "toilet") {
    const open = Math.max(0, Math.min(1, st.lidOpen));
    g.save();
    g.translateCanvas(x, rimY - 68);
    g.rotateCanvas(-open * 1.85);
    g.fillStyle(0xa8663a, 1);
    g.fillRoundedRect(-54, 0, 108, 112, 9);
    g.fillStyle(0x8a5633, 1);
    g.fillRect(-54, 46, 108, 15);
    g.lineStyle(3, 0x6e4525, 0.8);
    for (let i = 1; i < 4; i++) g.lineBetween(-54 + i * 27, 4, -54 + i * 27, 108);
    g.restore();
    g.fillStyle(0x39424c, 1);
    g.fillCircle(x, rimY - 68, 7);
  }
}

function drawRing(g: any, x: number, rimY: number, bs: number, metalCol: number | null): void {
  g.fillStyle(0x2e5d33, 0.55);
  g.fillCircle(x, rimY, 42 * bs);
  g.lineStyle(13, metalCol ?? 0xd62828, 1);
  g.strokeCircle(x, rimY, 42 * bs);
  g.lineStyle(4, 0xffffff, 0.85);
  g.strokeCircle(x, rimY, 30 * bs);
  g.fillStyle(0xffd166, 1);
  g.fillCircle(x, rimY, 10);
}

function drawBucket(g: any, cx: number, bottomY: number, bs: number, metalCol: number | null): void {
  const w = 68 * (0.7 + bs * 0.3);
  const h = 62;
  const col = metalCol ?? 0x2e93c4;
  const shade = metalCol ? 0xb8860b : 0x1f6f96;
  g.fillStyle(col, 1);
  g.fillTriangle(cx - w / 2, bottomY - h, cx + w / 2, bottomY - h, cx + w / 2 - 9, bottomY);
  g.fillTriangle(cx - w / 2, bottomY - h, cx + w / 2 - 9, bottomY, cx - w / 2 + 9, bottomY);
  // Cylindrical shading: lit left band, shaded right band, base AO.
  g.fillStyle(0xffffff, 0.3);
  g.fillTriangle(cx - w / 2 + 3, bottomY - h + 2, cx - w * 0.14, bottomY - h + 2, cx - w * 0.2, bottomY - 3);
  g.fillTriangle(cx - w / 2 + 3, bottomY - h + 2, cx - w * 0.2, bottomY - 3, cx - w / 2 + 11, bottomY - 3);
  g.fillStyle(0x000000, 0.26);
  g.fillTriangle(cx + w * 0.16, bottomY - h + 2, cx + w / 2 - 2, bottomY - h + 2, cx + w / 2 - 10, bottomY - 3);
  g.fillTriangle(cx + w * 0.16, bottomY - h + 2, cx + w / 2 - 10, bottomY - 3, cx + w * 0.1, bottomY - 3);
  g.fillStyle(shade, 1);
  g.fillEllipse(cx, bottomY - h, w, 17);
  g.fillStyle(0x2e93c4, 1);
  g.fillEllipse(cx, bottomY - h, w - 10, 13);
  g.fillStyle(0xffffff, 0.55);
  g.fillEllipse(cx - w * 0.18, bottomY - h - 2, w * 0.34, 5);
  g.lineStyle(4, 0x8a97a8, 1);
  g.beginPath();
  g.arc(cx, bottomY - h, w / 2, Math.PI * 1.05, Math.PI * 1.75);
  g.strokePath();
  g.fillStyle(0xffffff, 0.28);
  g.fillRect(cx - w / 2 + 8, bottomY - h + 8, 9, h - 18);
}

/**
 * Draw a level obstacle exactly where it collides (bucket / partition;
 * outdoors the partition reads as a bamboo fence). Obstacles must
 * never be invisible blockers, whatever surprise place rolled.
 */
export function drawObstacle(
  g: any, ob: { kind: "bucket" | "partition"; x: number; height: number; width: number },
  outdoor: boolean
): void {
  const top = FLOOR_Y - ob.height;
  g.fillStyle(0x000000, 0.24);
  g.fillEllipse(ob.x + 6, FLOOR_Y + 8, ob.width + 34, 17);
  if (ob.kind === "bucket") {
    drawBucket(g, ob.x, FLOOR_Y, 1, null);
    return;
  }
  if (outdoor) {
    // Bamboo fence panel.
    for (let i = 0; i < 3; i++) {
      const px = ob.x - ob.width / 2 + 3 + i * (ob.width / 2 - 2);
      g.fillStyle(0x5da84a, 1);
      g.fillRoundedRect(px, top, 9, ob.height, 4);
      g.fillStyle(0x2e6a2e, 1);
      for (let y = top + 26; y < FLOOR_Y - 12; y += 42) g.fillRect(px - 1.5, y, 12, 5);
    }
    g.fillStyle(0x6e5638, 1);
    g.fillRect(ob.x - ob.width / 2 - 5, top + 16, ob.width + 10, 8);
    g.fillRect(ob.x - ob.width / 2 - 5, FLOOR_Y - 34, ob.width + 10, 8);
    g.fillStyle(0x3fae54, 0.95);
    g.fillEllipse(ob.x - 12, top + 4, 40, 15);
    g.fillEllipse(ob.x + 14, top - 2, 34, 13);
  } else {
    // Indoor partition panel.
    g.fillStyle(0xc9d6e2, 1);
    g.fillRoundedRect(ob.x - ob.width / 2, top, ob.width, ob.height, 7);
    g.lineStyle(3.5, 0x7d99b5, 1);
    g.strokeRoundedRect(ob.x - ob.width / 2, top, ob.width, ob.height, 7);
    g.fillStyle(0x2e93c4, 0.85);
    g.fillRect(ob.x - ob.width / 2 + 4, top + 22, ob.width - 8, 12);
    g.fillStyle(0xffffff, 0.4);
    g.fillRect(ob.x - ob.width / 2 + 4, top + 6, 6, ob.height - 14);
  }
}

/** 2D cat sitting on the target. */
export function drawCat(g: any, x: number, y: number, rotation: number, startled: boolean, timeMs: number): void {
  const t = timeMs / 1000;
  g.save();
  g.translateCanvas(x, y);
  g.rotateCanvas(rotation);
  const orange = 0xf2a54a, cream = 0xfbd9a8, outline = 0x6e4525;
  // Tail wag.
  g.lineStyle(11, orange, 1);
  g.beginPath();
  g.arc(30, -14, 26, Math.PI * 0.4, Math.PI * (1.15 + Math.sin(t * (startled ? 16 : 4)) * 0.22));
  g.strokePath();
  g.fillStyle(orange, 1);
  g.fillEllipse(0, -26, 62, 56);
  g.lineStyle(3, outline, 1);
  g.strokeEllipse(0, -26, 62, 56);
  g.fillStyle(cream, 1);
  g.fillEllipse(-6, -18, 34, 38);
  for (const side of [-1, 1]) {
    g.fillStyle(orange, 1);
    g.fillEllipse(side * 17, -2, 26, 13);
  }
  // Head + ears.
  g.fillStyle(orange, 1);
  g.fillTriangle(-24, -78, -8, -104, -2, -74);
  g.fillTriangle(24, -78, 8, -104, 2, -74);
  g.fillStyle(0xe56b8a, 1);
  g.fillTriangle(-18, -80, -10, -96, -5, -78);
  g.fillTriangle(18, -80, 10, -96, 5, -78);
  g.fillStyle(orange, 1);
  g.fillCircle(0, -66, 29);
  g.lineStyle(3, outline, 1);
  g.strokeCircle(0, -66, 29);
  g.fillStyle(cream, 1);
  g.fillEllipse(0, -54, 34, 24);
  // Stripes.
  g.lineStyle(4, 0xd97f2e, 1);
  for (const dx of [-12, 0, 12]) g.lineBetween(dx, -92, dx, -80);
  // Eyes (wide when startled), nose, whiskers.
  for (const side of [-1, 1]) {
    g.fillStyle(0xffffff, 1);
    g.fillEllipse(side * 12, -68, startled ? 15 : 12, startled ? 17 : 14);
    g.fillStyle(0x22301f, 1);
    g.fillCircle(side * 12, -68, startled ? 4.4 : 3.6);
    g.lineStyle(2, 0x8a7a68, 0.9);
    g.lineBetween(side * 16, -54, side * 38, -58);
    g.lineBetween(side * 16, -50, side * 38, -46);
  }
  g.fillStyle(0xe56b8a, 1);
  g.fillTriangle(-5, -58, 5, -58, 0, -51);
  g.restore();
}

/** Dynamic weather/atmosphere layer: shafts, fog, rain, dust, steam. */
export function drawAtmosphere(
  g: any, level: LevelDef, timeMs: number, quality: "high" | "medium" | "low",
  variant?: SurpriseVariant
): void {
  const t = timeMs / 1000;
  const base = PALS[level.bg] ?? PALS.hostel;
  const pal: Pal = variant ? { ...base, light: SKY_PALS[variant.sky].light } : base;
  const raining = variant ? variant.weather === "rain" : !!level.rain;
  const outdoor = ["rasta", "nodir", "jongol", "wall", "bazar", "bridge"].includes(level.bg);
  // Volumetric light shafts.
  if (quality !== "low") {
    const shaftAlpha = raining ? 0.05 : variant?.sky === "night" || level.bg === "neon" ? 0.03 : 0.11;
    for (let i = 0; i < 4; i++) {
      const x0 = outdoor ? 120 + i * 190 : 350 + i * 78;
      const sway = Math.sin(t * 0.7 + i * 1.7) * 12;
      g.fillStyle(pal.light, shaftAlpha + Math.sin(t * 0.9 + i) * 0.025);
      g.fillTriangle(x0, 40, x0 + 74, 40, x0 + 250 + sway, FLOOR_Y + 30);
      g.fillTriangle(x0, 40, x0 + 250 + sway, FLOOR_Y + 30, x0 + 150 + sway, FLOOR_Y + 30);
    }
    // Dust motes in the light.
    g.fillStyle(0xfff6d8, 0.55);
    const rand = rng(1234);
    const dustN = quality === "high" ? 70 : 36;
    for (let i = 0; i < dustN; i++) {
      const bx = rand() * STAGE_W;
      const by = (rand() * 460 + t * (6 + rand() * 8)) % 500;
      g.fillCircle(bx + Math.sin(t + i) * 7, by, 1.7);
    }
  }
  // Fog / steam banks drifting.
  const fogAmt = variant?.weather === "fog" ? 0.22
    : level.bg === "jongol" || level.bg === "bridge" ? 0.2
    : level.bg === "neon" ? 0.16 : raining ? 0.14 : 0.06;
  if (quality === "high" || fogAmt > 0.12) {
    for (let i = 0; i < 6; i++) {
      const fx = ((i * 230 + t * (9 + i * 2.4)) % (STAGE_W + 360)) - 180;
      const fy = FLOOR_Y - 60 - (i % 3) * 74 + Math.sin(t * 0.6 + i * 2) * 9;
      g.fillStyle(0xeaf4fa, fogAmt);
      g.fillEllipse(fx, fy, 330, 62);
      g.fillEllipse(fx + 70, fy - 18, 220, 48);
    }
  }
  // Rain streaks + splash rings.
  if (raining && quality !== "low") {
    const rand = rng(987);
    const drops = quality === "high" ? 150 : 80;
    g.lineStyle(2.2, 0xd8ecf7, 0.55);
    for (let i = 0; i < drops; i++) {
      const bx = rand() * (STAGE_W + 120) - 60;
      const speed = 620 + rand() * 260;
      const by = (rand() * 700 + t * speed) % 640 - 60;
      g.lineBetween(bx, by, bx - 7, by + 26);
    }
    g.lineStyle(2, 0xffffff, 0.4);
    for (let i = 0; i < 16; i++) {
      const phase = (t * 1.7 + rand()) % 1;
      g.strokeEllipse(rand() * STAGE_W, FLOOR_Y + 12 + rand() * 44, 12 + phase * 42, 4 + phase * 12);
    }
  }
  // Wind-blown leaves (surprise weather, visual only — stream physics
  // still uses the level's designed wind).
  if (variant?.weather === "leaves" && quality !== "low") {
    const rand = rng(555);
    const leafCols = [0x2f9e44, 0x94c11f, 0xe8a91c, 0xd96a42];
    const n = quality === "high" ? 42 : 24;
    for (let i = 0; i < n; i++) {
      const fall = 46 + rand() * 60;
      const lx = ((rand() * (STAGE_W + 240) + t * (70 + rand() * 90)) % (STAGE_W + 240)) - 120;
      const ly = (rand() * 560 + t * fall) % 580 - 30;
      const sway = Math.sin(t * 2.6 + i * 1.9) * 16;
      g.fillStyle(leafCols[i % leafCols.length], 0.9);
      g.fillEllipse(lx + sway, ly, 15, 8);
      g.fillStyle(0xffffff, 0.25);
      g.fillEllipse(lx + sway - 3, ly - 2, 7, 3.5);
    }
  }
}

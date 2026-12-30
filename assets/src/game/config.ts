/**
 * Hisu Hero! — global design constants.
 * The game is designed on a fixed 960x540 stage and Phaser scales it
 * to fit any phone or desktop screen (FIT mode), so gameplay maths
 * below is identical everywhere.
 */

export const STAGE_W = 960;
export const STAGE_H = 540;

/**
 * Render at 2x the design stage (1920x1080 backing store, camera zoom 2)
 * so sprites, backgrounds and text stay crisp on retina / high-DPI phones.
 * All gameplay coordinates remain in 960x540 design units.
 */
export const RENDER_SCALE = 2;

/** Apply the high-DPI camera to a scene. Call first in create()/preload(). */
export function applyHiDpi(scene: any): void {
  scene.cameras.main.setZoom(RENDER_SCALE);
  scene.cameras.main.centerOn(STAGE_W / 2, STAGE_H / 2);
}

/** Y of the bathroom floor surface the character stands on. */
export const FLOOR_Y = 472;

/** Where the hero stands (feet position). */
export const HERO_X = 148;
export const HERO_FEET_Y = FLOOR_Y;

/**
 * Where the stream leaves from — abstractly in front of his hands/waist.
 * Clean silly humour only, no explicit detail.
 */
export const STREAM_ORIGIN = { x: 208, y: 366 };

/** On-stage height of the real character sprite, px (design units). */
export const HERO_SPRITE_H = 308;

/** Aim limits, in degrees above horizontal. */
export const AIM_MIN_DEG = -6;
export const AIM_MAX_DEG = 78;

/** Stream launch speed range, px/s. Medium power ≈ 620. */
export const SPEED_MIN = 340;
export const SPEED_MAX = 905;

export const FONT_DISPLAY = '"Baloo 2", "Fredoka", "Arial Rounded MT Bold", sans-serif';
export const FONT_BODY = '"Fredoka", "Baloo 2", system-ui, sans-serif';
/** Bangla signboard text — loaded in index.html, awaited in main.ts. */
export const FONT_BANGLA = '"Noto Sans Bengali", "Baloo 2", sans-serif';

export type OutfitId = "normal" | "lungi" | "suit";
export type CharacterId = "mursalin" | "rifat";

export interface OutfitDef {
  id: OutfitId;
  label: string;
  /** Total stars needed to unlock. */
  starsNeeded: number;
}

export const OUTFITS: OutfitDef[] = [
  { id: "normal", label: "Normal", starsNeeded: 0 },
  { id: "lungi", label: "Lungi Mode", starsNeeded: 75 },
  { id: "suit", label: "Suit Mode", starsNeeded: 225 },
];

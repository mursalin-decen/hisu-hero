/**
 * Progress save — stars per level, best score, chosen hero/outfit and
 * the mute setting, kept in localStorage so progress survives reloads.
 */

import type { CharacterId, OutfitId } from "./config";

export interface SaveData {
  /** Best stars (0–3) per level id. */
  stars: Record<number, number>;
  /** Highest level unlocked (1-based). */
  unlocked: number;
  totalScore: number;
  character: CharacterId;
  outfit: OutfitId;
  muted: boolean;
  /** Graphics quality: auto scales by fps; manual settings pin a tier. */
  quality: "auto" | "high" | "medium" | "low";
}

const KEY = "hisu-hero-save-v1";

const DEFAULTS: SaveData = {
  stars: {},
  unlocked: 1,
  totalScore: 0,
  character: "mursalin",
  outfit: "normal",
  muted: false,
  quality: "auto",
};

export function loadSave(): SaveData {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...DEFAULTS };
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    return {
      ...DEFAULTS,
      ...parsed,
      stars: parsed.stars ?? {},
      // An unknown hero id would look up a non-existent texture and
      // render nothing — always fall back to a real character.
      character: parsed.character === "rifat" ? "rifat" : "mursalin",
      outfit: parsed.outfit === "lungi" || parsed.outfit === "suit" ? parsed.outfit : "normal",
      quality: ["high", "medium", "low"].includes(parsed.quality ?? "") ? parsed.quality! : "auto",
    };
  } catch {
    return { ...DEFAULTS };
  }
}

export function storeSave(save: SaveData): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(save));
  } catch {
    /* private mode etc. — game still plays, progress just won't persist */
  }
}

export function totalStars(save: SaveData): number {
  return Object.values(save.stars).reduce((a, b) => a + b, 0);
}

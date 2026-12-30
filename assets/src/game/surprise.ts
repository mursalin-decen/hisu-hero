/**
 * Random surprise backgrounds — every level start / retry rolls
 * Math.random for a fresh visual variant, like a real game:
 * place theme, sky/time, weather, house wall colour, prop seed and
 * decorative cat position.
 *
 * BD outdoor first: Levels 1–6 are pinned so the Bangladeshi places
 * are seen immediately, in order — 1 Hostel Washroom (tutorial),
 * 2 BD er Rasta, 3 Nodir Par, 4 Bon Jongol, 5 Gramer Wall,
 * 6 Bazar Goli. After that the Math.random pool is weighted heavily
 * toward outdoor BD places (rasta / nodir par / bon jongol / gramer
 * wall / bazar goli / bridge ≈ 70% of rolls); indoor toilet worlds
 * still appear, just less often.
 *
 * Fairness rules (mechanics never change):
 *  - Target position, obstacles, wind, lid, pressure and stars are
 *    read from the LevelDef exactly as designed — this module only
 *    describes how the scene looks. Every target kind shares the same
 *    bowl geometry (same X, rim height and opening width), and the
 *    scene collides against the *drawn* target kind, so a surprise
 *    place never hides an invisible blocker.
 *  - Boss levels keep their own place (golden/silver identity) and
 *    only randomise sky / weather / props.
 *  - The same variant never repeats twice in a row.
 */

import type { BgId, LevelDef } from "./levels";

export type SkyId = "day" | "sunset" | "bluehour" | "night" | "rainy";
export type WeatherId = "clear" | "rain" | "fog" | "leaves";

export interface SurpriseVariant {
  /** Visual background to paint. */
  bg: BgId;
  sky: SkyId;
  weather: WeatherId;
  /** Index into HOUSE_THEMES (scene2d) — house/bathroom wall colour. */
  houseTheme: number;
  /** Seed for posters / props / clouds placement. */
  seed: number;
  /** X of the decorative cat prop (only when the level has no cat). */
  catX: number;
  placeName: string;
  signText: string;
  accent: number;
  /** True on the pinned Level 1–6 showcase (no dice roll for place). */
  pinned: boolean;
  /** Short tag shown at level start, e.g. "🎲 🌊 Nodir Par · Sunset". */
  label: string;
}

interface PlaceInfo {
  name: string;
  sign: string;
  icon: string;
  accent: number;
  /** First chapter this place can surprise-appear in. */
  chapterMin: number;
  /** Math.random pool weight (outdoor BD places dominate). */
  weight: number;
}

const PLACES: Partial<Record<BgId, PlaceInfo>> = {
  // Outdoor Bangladesh — the stars of the show, heavy weights.
  rasta: { name: "BD er Rasta", sign: "BD RASTA", icon: "🛣️", accent: 0x1e7a33, chapterMin: 1, weight: 22 },
  nodir: { name: "Nodir Par", sign: "NODIR PAR", icon: "🌊", accent: 0xe8590c, chapterMin: 1, weight: 18 },
  jongol: { name: "Bon Jongol", sign: "BON JONGOL", icon: "🌳", accent: 0x1e7a33, chapterMin: 1, weight: 18 },
  wall: { name: "Gramer Wall", sign: "GRAMER WALL", icon: "🧱", accent: 0xb8542f, chapterMin: 1, weight: 16 },
  bazar: { name: "Bazar Goli", sign: "BAZAR GOLI", icon: "🛍️", accent: 0xc2255c, chapterMin: 1, weight: 16 },
  bridge: { name: "Bridge er Nich", sign: "BRIDGE", icon: "🌉", accent: 0x1864ab, chapterMin: 1, weight: 10 },
  // Indoor toilet worlds — still in the mix, just not dominant.
  hostel: { name: "Hostel Washroom", sign: "HOSTEL", icon: "🚽", accent: 0x1f8fb8, chapterMin: 1, weight: 6 },
  biye: { name: "Biye Bari", sign: "BIYE BARI", icon: "🎉", accent: 0xd62828, chapterMin: 1, weight: 6 },
  hotel: { name: "Luxury Hotel", sign: "HOTEL", icon: "🏨", accent: 0xb8860b, chapterMin: 1, weight: 5 },
  varsity: { name: "Varsity Washroom", sign: "VARSITY", icon: "🎓", accent: 0x2b8a3e, chapterMin: 1, weight: 5 },
  train: { name: "Train Washroom", sign: "TRAIN", icon: "🚂", accent: 0x1971c2, chapterMin: 1, weight: 4 },
  rooftop: { name: "Rooftop", sign: "ROOFTOP", icon: "🌇", accent: 0xe8590c, chapterMin: 2, weight: 4 },
  airport: { name: "Airport", sign: "AIRPORT", icon: "✈️", accent: 0x1864ab, chapterMin: 2, weight: 3 },
  office: { name: "Office Washroom", sign: "OFFICE", icon: "🏢", accent: 0x1971c2, chapterMin: 2, weight: 3 },
  stadium: { name: "Stadium Night", sign: "STADIUM", icon: "🏟️", accent: 0x2b8a3e, chapterMin: 3, weight: 3 },
  neon: { name: "Neon Night", sign: "NEON", accent: 0xd6336c, chapterMin: 3, weight: 3 },
  palace: { name: "Golden Palace", sign: "PALACE", icon: "👑", accent: 0xb8860b, chapterMin: 3, weight: 2 },
};

/** Outdoor BD places (also used for sky/weather sense). */
export const OUTDOOR_BD: BgId[] = ["rasta", "nodir", "jongol", "wall", "bazar", "bridge"];
const OUTDOOR: BgId[] = [...OUTDOOR_BD, "rooftop", "stadium"];

/** Levels 1–6 always show their designed place (BD showcase). */
const PINNED_MAX_LEVEL = 6;

const SKY_NAMES: Record<SkyId, string> = {
  day: "Dupur", sunset: "Sunset", bluehour: "Blue Hour", night: "Raat", rainy: "Brishti",
};
const WEATHER_NAMES: Partial<Record<WeatherId, string>> = {
  rain: "Brishti", fog: "Kuasha", leaves: "Pata Jhor",
};

function skyPool(bg: BgId, pinned: boolean): SkyId[] {
  // Showcase levels stay bright so the BD details are clearly visible.
  if (pinned) return ["day", "day", "day", "sunset"];
  if (bg === "neon" || bg === "stadium") return ["night", "bluehour", "sunset"];
  if (bg === "palace") return ["day", "sunset", "bluehour"];
  // Indoors the sky shows through the window; rain is an outdoor roll.
  if (!OUTDOOR.includes(bg)) return ["day", "sunset", "bluehour", "night"];
  return ["day", "sunset", "bluehour", "night", "rainy"];
}

function weatherPool(bg: BgId, pinned: boolean): WeatherId[] {
  if (pinned) return OUTDOOR.includes(bg) ? ["clear", "clear", "clear", "leaves"] : ["clear"];
  // Rain/leaves only make sense outdoors; indoors get steam-fog instead.
  return OUTDOOR.includes(bg)
    ? ["clear", "clear", "rain", "fog", "leaves"]
    : ["clear", "clear", "clear", "fog"];
}

const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

/** Weighted Math.random place roll, chapter-gated. */
function rollPlace(level: LevelDef): BgId {
  const entries = (Object.entries(PLACES) as Array<[BgId, PlaceInfo]>)
    .filter(([bg, info]) => bg === level.bg || info.chapterMin <= level.chapter);
  const total = entries.reduce((sum, [, info]) => sum + info.weight, 0);
  let roll = Math.random() * total;
  for (const [bg, info] of entries) {
    roll -= info.weight;
    if (roll < 0) return bg;
  }
  return entries[entries.length - 1][0];
}

let lastKey = "";

/** Roll a fresh surprise variant for a level start / retry. */
export function pickSurprise(level: LevelDef): SurpriseVariant {
  const pinned = level.id <= PINNED_MAX_LEVEL;

  let variant: SurpriseVariant | null = null;
  for (let attempt = 0; attempt < 24; attempt++) {
    // Pinned showcase + bosses keep their place identity; everyone
    // else rolls the BD-outdoor-heavy weighted pool.
    const bg = pinned || level.boss ? level.bg : rollPlace(level);
    let sky = pick(skyPool(bg, pinned));
    let weather = pick(weatherPool(bg, pinned));
    // Keep sky + weather coherent: rain comes with a rainy sky.
    if (weather === "rain") sky = "rainy";
    if (sky === "rainy" && weather === "clear") weather = pick(["rain", "fog"] as WeatherId[]);
    if (sky === "night" && weather === "leaves") weather = "clear";

    const place = PLACES[bg] ?? { name: "Surprise", sign: "SURPRISE", icon: "🎲", accent: 0x2e7d9b, chapterMin: 1, weight: 1 };
    const houseTheme = Math.floor(Math.random() * 7); // HOUSE_THEMES length
    // Only count wall colour in the no-repeat key where it is painted
    // (house walls + non-boss bathrooms), so boss/boat/tree retries
    // always change sky or weather too. Pinned levels always vary
    // sky/weather/props on retry, just never the place.
    const housePainted = !level.boss && bg !== "nodir" && bg !== "jongol" && bg !== "bridge";
    const key = `${bg}|${sky}|${weather}|${housePainted ? houseTheme : "-"}`;
    const weatherBit = WEATHER_NAMES[weather];
    variant = {
      bg, sky, weather, houseTheme, pinned,
      seed: Math.floor(Math.random() * 1_000_000_000),
      catX: pick([292, 356, 512, 548]),
      placeName: place.name,
      signText: place.sign,
      accent: place.accent,
      label: `${pinned ? "" : "🎲 "}${place.icon} ${place.name} · ${SKY_NAMES[sky]}${weatherBit && weather !== "rain" ? ` · ${weatherBit}` : ""}`,
    };
    if (key !== lastKey) { lastKey = key; break; }
    if (attempt === 23) lastKey = key; // pool of 1: accept after trying
  }
  return variant!;
}

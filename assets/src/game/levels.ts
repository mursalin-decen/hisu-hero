/**
 * Level definitions for Hisu Hero! — 50 levels, 5 worlds x 10.
 *
 * Pure data, no Phaser imports — this file (plus physics.ts) is the part
 * that can be ported 1:1 to Java/libGDX for an Android build later.
 * Adding a level = adding one row to the table below.
 *
 * Worlds:
 *   1–10  BD Tour Shuru (1 bathroom tutorial, then 2 Rasta, 3 Nodir Par,
 *         4 Bon Jongol, 5 Gramer Wall, 6 Bazar Goli — guaranteed)
 *   11–20 Nodir Par
 *   21–30 Biye Bari
 *   31–40 Gramer Wall
 *   41–50 Luxury Hotel (50 = Golden Toilet finale)
 * Every 10th level is a boss: silver toilet, then the golden finale.
 *
 * Mechanics are introduced gradually and combined later: distance,
 * bucket/partition (incl. double), fan wind both ways, auto lid,
 * moving toilet, vertical lift, cat, train shake, door-knock queue,
 * light flicker, smaller bowl.
 */

export type WorldId =
  | "hostel" | "varsity" | "biye" | "trainOffice" | "hotel"
  | "rooftop" | "village" | "examHall" | "airport" | "mall"
  | "stadium" | "neon" | "winter" | "summer" | "palace";
export type BgId =
  | "hostel" | "varsity" | "biye" | "train" | "office" | "hotel"
  | "rooftop" | "village" | "airport" | "neon" | "palace" | "stadium"
  | "rasta" | "nodir" | "jongol" | "wall" | "bazar" | "bridge";

/** What the stream must hit in each world. */
export type TargetKind = "toilet" | "wall" | "tree" | "boat" | "bucket";
export function targetKind(bg: BgId): TargetKind {
  switch (bg) {
    case "nodir": return "boat";       // bucket on a drifting boat
    case "jongol": return "tree";      // ring at the big tree base
    case "rasta": case "wall": case "bazar": return "wall"; // painted wall target
    case "bridge": return "bucket";    // bucket under the bridge
    default: return "toilet";
  }
}

export interface WorldTheme {
  id: WorldId;
  name: string;
  /** Small icon shown on the level map header + tiles. */
  icon: string;
  accent: number;
  signText: string;
}

export const WORLDS: Record<WorldId, WorldTheme> = {
  hostel: { id: "hostel", name: "BD Tour Shuru", icon: "🛣️", accent: 0x1e7a33, signText: "BD RASTA" },
  varsity: { id: "varsity", name: "Nodir Par", icon: "🌊", accent: 0xe8590c, signText: "NODIR PAR" },
  biye: { id: "biye", name: "Biye Bari", icon: "🎉", accent: 0xd62828, signText: "BIYE BARI" },
  trainOffice: { id: "trainOffice", name: "Gramer Wall", icon: "🧱", accent: 0xb8542f, signText: "GRAMER WALL" },
  hotel: { id: "hotel", name: "Luxury Hotel", icon: "🏨", accent: 0xb8860b, signText: "HOTEL" },
  rooftop: { id: "rooftop", name: "Rooftop Sunset", icon: "🌇", accent: 0xe8590c, signText: "ROOFTOP" },
  village: { id: "village", name: "Bon Jongol", icon: "🌳", accent: 0x1e7a33, signText: "BON JONGOL" },
  examHall: { id: "examHall", name: "Bazar Goli", icon: "🛍️", accent: 0xc2255c, signText: "BAZAR GOLI" },
  airport: { id: "airport", name: "Airport", icon: "✈️", accent: 0x1864ab, signText: "AIRPORT" },
  mall: { id: "mall", name: "Shopping Mall", icon: "🏬", accent: 0xc2255c, signText: "MALL" },
  stadium: { id: "stadium", name: "Stadium Night", icon: "🏟️", accent: 0x2b8a3e, signText: "STADIUM" },
  neon: { id: "neon", name: "Neon Night", icon: "🌃", accent: 0xd6336c, signText: "NEON" },
  winter: { id: "winter", name: "Bridge er Nich", icon: "🌉", accent: 0x1864ab, signText: "BRIDGE" },
  summer: { id: "summer", name: "Nodir Dupur", icon: "🌊", accent: 0xf08c00, signText: "NODIR PAR" },
  palace: { id: "palace", name: "Golden Palace", icon: "👑", accent: 0xb8860b, signText: "PALACE" },
};

/** Map-tile icon for a level's home place. */
export const BG_ICONS: Record<BgId, string> = {
  hostel: "🚽", varsity: "🎓", biye: "🎉", train: "🚂", office: "🏢", hotel: "🏨",
  rooftop: "🌇", village: "🏡", airport: "✈️", neon: "🌃", palace: "👑", stadium: "🏟️",
  rasta: "🛣️", nodir: "🌊", jongol: "🌳", wall: "🧱", bazar: "🛍️", bridge: "🌉",
};

export interface ChapterDef {
  id: number; // 1..3
  name: string;
  worlds: WorldId[];
  /** Stars required from previous chapters to unlock (0 = open). */
  gateStars: number;
  /** Level range the gate stars are counted from. */
  gateFrom: [number, number];
}

export const CHAPTERS: ChapterDef[] = [
  { id: 1, name: "Chapter 1: BD Tour Shuru 🛣️🌊🌳", gateStars: 0, gateFrom: [1, 0],
    worlds: ["hostel", "varsity", "biye", "trainOffice", "hotel"] },
  { id: 2, name: "Chapter 2: Boro Jhamela", gateStars: 145, gateFrom: [1, 50],
    worlds: ["rooftop", "village", "examHall", "airport", "mall"] },
  { id: 3, name: "Chapter 3: Legend Mode", gateStars: 290, gateFrom: [1, 100],
    worlds: ["stadium", "neon", "winter", "summer", "palace"] },
];

export function chapterOfLevel(levelId: number): ChapterDef {
  return CHAPTERS[Math.min(2, Math.floor((levelId - 1) / 50))];
}

/** Stars earned within a level range, from a save's star record. */
export function starsInRange(stars: Record<number, number>, from: number, to: number): number {
  let total = 0;
  for (let id = from; id <= to; id++) total += stars[id] ?? 0;
  return total;
}

/** Is a chapter unlocked by the star gate? Replaying to improve stars counts. */
export function chapterUnlocked(chapter: ChapterDef, stars: Record<number, number>): boolean {
  if (chapter.gateStars === 0) return true;
  return starsInRange(stars, chapter.gateFrom[0], chapter.gateFrom[1]) >= chapter.gateStars;
}

/** Gate progress for UI: current stars toward the requirement. */
export function gateProgress(chapter: ChapterDef, stars: Record<number, number>): { have: number; need: number } {
  return {
    have: starsInRange(stars, chapter.gateFrom[0], chapter.gateFrom[1]),
    need: chapter.gateStars,
  };
}

export const WORLD_ORDER: WorldId[] = CHAPTERS[0].worlds;

export interface ObstacleDef {
  kind: "bucket" | "partition";
  x: number;
  /** Height above the floor, px. */
  height: number;
  width: number;
}

export interface LevelDef {
  /** 1-based level number. */
  id: number;
  chapter: number;
  world: WorldId;
  /** Background image key suffix (assets/img/bg-<bg>.webp). */
  bg: BgId;
  title: string;
  /** X of the toilet bowl centre. */
  toiletX: number;
  obstacles?: ObstacleDef[];
  /** Horizontal wind acceleration on the stream, px/s². Negative blows back. */
  wind?: number;
  /** Lid opens/closes on a timer; value = full cycle seconds. */
  lidCycleSec?: number;
  /** Toilet slides side to side; amplitude px + period sec. */
  moving?: { amplitude: number; periodSec: number };
  /** Toilet lifts up/down; amplitude px + period sec. */
  lift?: { amplitude: number; periodSec: number };
  /** A cat sits on the toilet and jumps away when the stream gets close. */
  cat?: boolean;
  /** Train carriage: periodic screen shake. */
  shake?: boolean;
  /** Queue outside knocking: knock every N seconds, pressure jumps. */
  knockSec?: number;
  /** Lights flicker/dim. */
  flicker?: boolean;
  /** Monsoon rain outside the window: glass droplets, wet floor, steam. */
  rain?: boolean;
  /** Bowl target scale (1 = normal, smaller = harder). */
  bowlScale?: number;
  /** Boss toilet finish. */
  metal?: "silver" | "golden";
  boss?: boolean;
  /** Seconds for the pressure meter to fill from empty. */
  pressureSec: number;
  /** One-line hint shown at level start. */
  hint: string;
}

const bucket = (x: number): ObstacleDef => ({ kind: "bucket", x, height: 62, width: 64 });
const partition = (x: number, height: number): ObstacleDef => ({ kind: "partition", x, height, width: 26 });

export const LEVELS: LevelDef[] = [
  // ---- World 1: BD Tour Shuru (1–10) --------------------------------------
  // Level 1 is the bathroom tutorial; Levels 2–6 are the guaranteed BD
  // outdoor showcase, in order (see game/surprise.ts — the place is
  // pinned there, never left to the random roll):
  //   2 BD er Rasta · 3 Nodir Par · 4 Bon Jongol · 5 Gramer Wall · 6 Bazar Goli
  { id: 1, chapter: 1, world: "hostel", bg: "hostel", title: "First Pressure", toiletX: 585, pressureSec: 55,
    hint: "Drag kore angle + power set koro, chere dao!" },
  { id: 2, chapter: 1, world: "hostel", bg: "rasta", title: "BD er Rasta", toiletX: 650, pressureSec: 54,
    hint: "BD er rasta! Cha dokan-CNG er pashe wall target e maro." },
  { id: 3, chapter: 1, world: "hostel", bg: "nodir", title: "Nodir Par", toiletX: 685, pressureSec: 53,
    hint: "Nodir par! Noukar bucket er vitore felo." },
  { id: 4, chapter: 1, world: "hostel", bg: "jongol", title: "Bon Jongol", toiletX: 680, pressureSec: 53,
    hint: "Bon jongol! Boro gacher gorar ring e maro." },
  { id: 5, chapter: 1, world: "hostel", bg: "wall", title: "Gramer Wall", toiletX: 700, pressureSec: 52,
    hint: "'এখানে প্রস্রাব নিষেধ' wall er target e maro!" },
  { id: 6, chapter: 1, world: "hostel", bg: "bazar", title: "Bazar Goli", toiletX: 690, pressureSec: 52,
    hint: "Bazar goli! Rickshaw er pashe wall target." },
  { id: 7, chapter: 1, world: "hostel", bg: "hostel", title: "Lid Er Khela", toiletX: 700, pressureSec: 49,
    lidCycleSec: 3.8, hint: "Lid nije nije bondho hoy. Timing milao!" },
  { id: 8, chapter: 1, world: "hostel", bg: "hostel", title: "Bucket Dure", toiletX: 730, pressureSec: 48,
    obstacles: [bucket(470)], hint: "Bucket par hoye dure toilet!" },
  { id: 9, chapter: 1, world: "hostel", bg: "hostel", title: "Uchu Partition", toiletX: 725, pressureSec: 47,
    obstacles: [partition(465, 168)], hint: "Uchu partition! Boro arc lagbe." },
  { id: 10, chapter: 1, world: "hostel", bg: "hostel", title: "Silver Boss: Hostel", toiletX: 710, pressureSec: 48,
    metal: "silver", boss: true, lidCycleSec: 3.2, wind: -110,
    hint: "BOSS! Silver toilet, lid + batash eksathe!" },

  // ---- World 2: Varsity Washroom (11–20) ----------------------------------
  { id: 11, chapter: 1, world: "varsity", bg: "nodir", title: "Batash Sahajjo", toiletX: 685, pressureSec: 48,
    wind: 145, hint: "Batash samne thelche. Power kom rakho!" },
  { id: 12, chapter: 1, world: "varsity", bg: "nodir", title: "Bhasa Nouka", toiletX: 685, pressureSec: 47,
    moving: { amplitude: 44, periodSec: 3.4 }, hint: "Nouka bhasche! Bucket e aim koro." },
  { id: 13, chapter: 1, world: "varsity", bg: "nodir", title: "Exam Pressure", toiletX: 730, pressureSec: 44,
    wind: -150, obstacles: [partition(460, 130)], hint: "Exam er age pressure! Batash o ulta." },
  { id: 14, chapter: 1, world: "varsity", bg: "nodir", title: "Fast Lid", toiletX: 715, pressureSec: 45,
    lidCycleSec: 2.9, hint: "Lid druto bondho hoy. Chokh rakho!" },
  { id: 15, chapter: 1, world: "varsity", bg: "nodir", title: "Biral Boshe Ache", toiletX: 695, pressureSec: 46,
    cat: true, hint: "Nouka te biral! Kache gelei laf dibe." },
  { id: 16, chapter: 1, world: "varsity", bg: "nodir", title: "Double Bipod", toiletX: 740, pressureSec: 44,
    obstacles: [bucket(400), partition(540, 128)], hint: "Bucket + partition, duitai par hote hobe!" },
  { id: 17, chapter: 1, world: "varsity", bg: "nodir", title: "Nouka Dhakna", toiletX: 700, pressureSec: 43,
    moving: { amplitude: 40, periodSec: 3.2 }, lidCycleSec: 3.4,
    hint: "Toilet norche, lid o bondho hoy!" },
  { id: 18, chapter: 1, world: "varsity", bg: "nodir", title: "Choto Bucket", toiletX: 700, pressureSec: 45,
    bowlScale: 0.8, hint: "Bucket choto! Aim ekdom precise lagbe." },
  { id: 19, chapter: 1, world: "varsity", bg: "nodir", title: "Jhor Batash", toiletX: 745, pressureSec: 42,
    wind: -205, obstacles: [partition(470, 140)], hint: "Prochondo ulta batash + partition!" },
  { id: 20, chapter: 1, world: "varsity", bg: "nodir", title: "Silver Boss: Nodir Par", toiletX: 715, pressureSec: 44,
    metal: "silver", boss: true, moving: { amplitude: 42, periodSec: 3.0 },
    lidCycleSec: 2.8, wind: -120, hint: "BOSS! Nouka norche, dhakna bondho, batash!" },

  // ---- World 3: Biye Bari (21–30) -----------------------------------------
  { id: 21, chapter: 1, world: "biye", bg: "biye", title: "Biral + Bucket", toiletX: 710, pressureSec: 45,
    cat: true, obstacles: [bucket(450)], hint: "Biral o ache, bucket o ache!" },
  { id: 22, chapter: 1, world: "biye", bg: "biye", title: "Biye Barir Line", toiletX: 705, pressureSec: 44,
    knockSec: 7, hint: "Pichone line! 'Bhai, taratari!' knock porbe." },
  { id: 23, chapter: 1, world: "biye", bg: "biye", title: "Porda + Lid", toiletX: 740, pressureSec: 43,
    lidCycleSec: 3.1, obstacles: [partition(470, 146)], hint: "Partition par hoye lid er timing!" },
  { id: 24, chapter: 1, world: "biye", bg: "biye", title: "Pankha Batash", toiletX: 720, pressureSec: 43,
    wind: 185, hint: "Boro pankhar batash samne thelche!" },
  { id: 25, chapter: 1, world: "biye", bg: "biye", title: "Lift Toilet", toiletX: 705, pressureSec: 44,
    lift: { amplitude: 27, periodSec: 3.2 }, hint: "Toilet upore-niche uthche! Timing!" },
  { id: 26, chapter: 1, world: "biye", bg: "biye", title: "Light Jholke", toiletX: 715, pressureSec: 43,
    flicker: true, lidCycleSec: 3.3, hint: "Light flicker korche, lid o ache!" },
  { id: 27, chapter: 1, world: "biye", bg: "biye", title: "Double Saj", toiletX: 755, pressureSec: 42,
    obstacles: [partition(430, 140), bucket(575)], hint: "Duita badha, dure toilet!" },
  { id: 28, chapter: 1, world: "biye", bg: "biye", title: "Biral Batash", toiletX: 725, pressureSec: 42,
    cat: true, wind: -160, hint: "Biral + ulta batash. Sabdhane!" },
  { id: 29, chapter: 1, world: "biye", bg: "biye", title: "Line + Fast Lid", toiletX: 730, pressureSec: 41,
    knockSec: 6, lidCycleSec: 2.8, hint: "Knock er chap, fast lid — taratari!" },
  { id: 30, chapter: 1, world: "biye", bg: "biye", title: "Silver Boss: Biye Bari", toiletX: 720, pressureSec: 43,
    metal: "silver", boss: true, lift: { amplitude: 26, periodSec: 3.0 },
    wind: -140, lidCycleSec: 3.0, hint: "BOSS! Lift, batash, lid — sob eksathe!" },

  // ---- World 4: Train + Office (31–40) ------------------------------------
  { id: 31, chapter: 1, world: "trainOffice", bg: "wall", title: "Wall Er Target", toiletX: 710, pressureSec: 43,
    shake: true, moving: { amplitude: 36, periodSec: 2.8 }, hint: "Sign er niche target! Wall e maro." },
  { id: 32, chapter: 1, world: "trainOffice", bg: "wall", title: "Poster Wall", toiletX: 715, pressureSec: 42,
    knockSec: 6.5, obstacles: [bucket(455)], hint: "Pichone manush knock dicche!" },
  { id: 33, chapter: 1, world: "trainOffice", bg: "wall", title: "Goli Batash", toiletX: 730, pressureSec: 41,
    shake: true, wind: -190, hint: "Goli diye jhor batash asche!" },
  { id: 34, chapter: 1, world: "trainOffice", bg: "wall", title: "Choto Target", toiletX: 710, pressureSec: 42,
    bowlScale: 0.78, lidCycleSec: 3.2, hint: "Target choto, dhakna o bondho hoy!" },
  { id: 35, chapter: 1, world: "trainOffice", bg: "wall", title: "Uchu Target", toiletX: 715, pressureSec: 41,
    shake: true, lift: { amplitude: 28, periodSec: 2.9 }, hint: "Target uthche-namche!" },
  { id: 36, chapter: 1, world: "trainOffice", bg: "wall", title: "Wall Double", toiletX: 750, pressureSec: 40,
    obstacles: [bucket(405), partition(545, 142)], hint: "Wall er age double badha!" },
  { id: 37, chapter: 1, world: "trainOffice", bg: "wall", title: "Wall Biral", toiletX: 720, pressureSec: 41,
    shake: true, cat: true, hint: "Wall er niche biral boshe ache!" },
  { id: 38, chapter: 1, world: "trainOffice", bg: "wall", title: "Load Shedding", toiletX: 725, pressureSec: 40,
    flicker: true, knockSec: 6, hint: "Light jholke, baire knock!" },
  { id: 39, chapter: 1, world: "trainOffice", bg: "wall", title: "Jhor Wall", toiletX: 745, pressureSec: 39,
    shake: true, moving: { amplitude: 44, periodSec: 2.6 }, wind: -215,
    hint: "Jhor batash! Target norche!" },
  { id: 40, chapter: 1, world: "trainOffice", bg: "wall", title: "Silver Boss: Gramer Wall", toiletX: 725, pressureSec: 41,
    metal: "silver", boss: true, lidCycleSec: 2.6,
    moving: { amplitude: 40, periodSec: 2.9 }, wind: -150,
    hint: "BOSS! Fast lid, nora toilet, batash!" },

  // ---- World 5: Luxury Hotel (41–50) --------------------------------------
  { id: 41, chapter: 1, world: "hotel", bg: "hotel", title: "Hotel Entry", toiletX: 725, pressureSec: 42,
    lidCycleSec: 3.0, hint: "Luxury hotel! Lid er timing milao." },
  { id: 42, chapter: 1, world: "hotel", bg: "hotel", title: "Golden Lift", toiletX: 720, pressureSec: 41,
    lift: { amplitude: 30, periodSec: 3.0 }, wind: -150, hint: "Lift toilet + batash!" },
  { id: 43, chapter: 1, world: "hotel", bg: "hotel", title: "Tiny Bowl", toiletX: 715, pressureSec: 42,
    bowlScale: 0.72, hint: "Bowl onek choto! Hero aim lagbe." },
  { id: 44, chapter: 1, world: "hotel", bg: "hotel", title: "Hotel Double", toiletX: 755, pressureSec: 40,
    obstacles: [partition(435, 148), bucket(580)], lidCycleSec: 3.2,
    hint: "Double badha + lid!" },
  { id: 45, chapter: 1, world: "hotel", bg: "hotel", title: "VIP Biral", toiletX: 725, pressureSec: 40,
    cat: true, knockSec: 6, flicker: true, hint: "VIP biral, knock, light flicker!" },
  { id: 46, chapter: 1, world: "hotel", bg: "hotel", title: "Storm Suite", toiletX: 750, pressureSec: 39,
    moving: { amplitude: 46, periodSec: 2.7 }, wind: -235, rain: true,
    hint: "Jhor-brishti baire! Nora toilet + prochondo batash!" },
  { id: 47, chapter: 1, world: "hotel", bg: "hotel", title: "Lift + Tiny", toiletX: 720, pressureSec: 40,
    lift: { amplitude: 27, periodSec: 2.9 }, lidCycleSec: 2.7, bowlScale: 0.8,
    hint: "Lift, fast lid, choto bowl!" },
  { id: 48, chapter: 1, world: "hotel", bg: "hotel", title: "Presidential", toiletX: 760, pressureSec: 38,
    obstacles: [bucket(410), partition(555, 150)], wind: -170, lidCycleSec: 3.0,
    hint: "Presidential suite er kothin challenge!" },
  { id: 49, chapter: 1, world: "hotel", bg: "hotel", title: "Last Line", toiletX: 745, pressureSec: 36,
    knockSec: 5, moving: { amplitude: 42, periodSec: 2.8 },
    hint: "Shesh line! Knock + nora toilet, pressure beshi!" },
  { id: 50, chapter: 1, world: "hotel", bg: "hotel", title: "Golden Toilet Finale", toiletX: 735, pressureSec: 42,
    metal: "golden", boss: true, lidCycleSec: 2.9, wind: -130,
    moving: { amplitude: 30, periodSec: 3.2 }, lift: { amplitude: 18, periodSec: 3.6 },
    bowlScale: 0.88, hint: "FINAL BOSS! Golden toilet — lid, batash, nora, lift!" },
];


// ---------------------------------------------------------------------------
// Chapters 2–3 (levels 51–150): data-driven generator.
// A seeded RNG combines mechanics with gradually rising difficulty, always
// inside the parameter ranges proven solvable by the physics simulation
// (distance ≤ 765, |wind| ≤ 235, bowl ≥ 0.72, partition ≤ 168).
// Boss every 10th level: silver, golden at 100 and the 150 finale.
// ---------------------------------------------------------------------------

const WORLD_BG: Record<WorldId, BgId> = {
  hostel: "hostel", varsity: "nodir", biye: "biye", trainOffice: "wall", hotel: "hotel",
  rooftop: "rooftop", village: "jongol", examHall: "bazar", airport: "airport", mall: "office",
  stadium: "stadium", neon: "neon", winter: "bridge", summer: "nodir", palace: "palace",
};

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const TITLE_BITS: Record<string, string[]> = {
  wind: ["Batash Jhamela", "Pankha Power", "Hawa Khela"],
  lid: ["Lid Timing", "Bondho Lid", "Timing Hero"],
  moving: ["Nora Toilet", "Dourano Toilet", "Lead Shot"],
  lift: ["Lift Khela", "Utha Nama", "Elevator Toilet"],
  cat: ["Biral Rani", "Biral Bipod", "Meow Moment"],
  knock: ["Line Er Chap", "Knock Knock", "Bhai Taratari"],
  flicker: ["Light Jholke", "Andhar Khela", "Flicker Mode"],
  obstacle: ["Badha Par", "Partition Party", "Bucket Bipod"],
  small: ["Choto Bowl", "Tiny Target", "Precision Shot"],
  shake: ["Duluni Mode", "Kapuni Khela", "Shake Shake"],
  plain: ["Pressure Time", "Aim Test", "Hero Shot"],
};

const HINT_BITS: Record<string, string> = {
  wind: "Batash stream ghuriye dibe, hisab kore maro!",
  lid: "Lid er timing miliye chere dao!",
  moving: "Toilet norche, lead diye maro!",
  lift: "Toilet uthche-namche, timing dhoro!",
  cat: "Biral boshe ache, kache gelei laf dibe!",
  knock: "Baire line knock dicche, taratari!",
  flicker: "Light flicker korche, chokh rakho!",
  obstacle: "Badha par kore arc maro!",
  small: "Bowl choto, precise aim lagbe!",
  shake: "Screen kapche, monojog rakho!",
  plain: "Drag kore angle + power set koro, chere dao!",
};

function generateChapterLevels(chapter: ChapterDef): LevelDef[] {
  const levels: LevelDef[] = [];
  const startId = (chapter.id - 1) * 50 + 1;
  for (let i = 0; i < 50; i++) {
    const id = startId + i;
    const world = chapter.worlds[Math.floor(i / 10)];
    const inWorld = i % 10; // 0..9, 9 = boss
    const boss = inWorld === 9;
    const rng = mulberry32(id * 7919 + chapter.id * 104729);
    // Difficulty 0..1 across the chapter, plus a chapter offset.
    const diff = Math.min(1, i / 49 + (chapter.id - 2) * 0.18);

    const level: LevelDef = {
      id,
      chapter: chapter.id,
      world,
      bg: WORLD_BG[world],
      title: "",
      toiletX: Math.round(640 + diff * 105 + rng() * 25),
      pressureSec: Math.round(46 - diff * 9),
      hint: "",
      // Bon Jongol + Bridge worlds are rainy: rain, fog, wet ground,
      // wet reflective floor, steam in the air.
      rain: world === "village" || world === "winter",
    };

    // Mechanic pool grows with position; bosses get a fixed combo.
    const mechanics: string[] = [];
    if (boss) {
      mechanics.push("lid", "wind", id >= 100 ? "lift" : "moving");
      level.metal = id === 100 || id === 150 ? "golden" : "silver";
      level.boss = true;
      level.toiletX = Math.round(715 + diff * 35);
      level.pressureSec = Math.round(44 - diff * 5);
      if (id === 150) level.bowlScale = 0.88;
    } else {
      const pool = ["obstacle", "wind", "lid", "moving", "cat", "knock", "lift", "small", "flicker", "shake"];
      const count = inWorld < 3 ? 1 : inWorld < 7 ? 2 : 3;
      const shuffled = [...pool].sort(() => rng() - 0.5);
      mechanics.push(...shuffled.slice(0, count));
    }

    for (const mech of mechanics) {
      switch (mech) {
        case "wind":
          level.wind = Math.round((rng() < 0.72 ? -1 : 1) * (110 + diff * 120 + rng() * 25));
          break;
        case "lid":
          level.lidCycleSec = Math.max(2.5, 3.6 - diff * 0.9);
          break;
        case "moving":
          level.moving = { amplitude: Math.round(34 + diff * 14), periodSec: Math.max(2.5, 3.4 - diff * 0.7) };
          break;
        case "lift":
          level.lift = { amplitude: Math.round(22 + diff * 9), periodSec: Math.max(2.7, 3.3 - diff * 0.5) };
          break;
        case "cat":
          level.cat = true;
          break;
        case "knock":
          level.knockSec = Math.max(4.5, 7 - diff * 2);
          break;
        case "flicker":
          level.flicker = true;
          break;
        case "shake":
          level.shake = true;
          break;
        case "small":
          level.bowlScale = Math.max(0.72, 0.86 - diff * 0.12);
          break;
        case "obstacle": {
          const double = inWorld >= 6 && rng() < 0.55;
          level.obstacles = double
            ? [bucket(405), partition(548, Math.round(128 + diff * 34))]
            : rng() < 0.5
              ? [bucket(Math.round(440 + rng() * 40))]
              : [partition(Math.round(445 + rng() * 30), Math.round(122 + diff * 44))];
          break;
        }
      }
    }

    const mainMech = mechanics[0] ?? "plain";
    const titles = TITLE_BITS[mainMech] ?? TITLE_BITS.plain;
    level.title = boss
      ? `${level.metal === "golden" ? "Golden" : "Silver"} Boss: ${WORLDS[world].name}`
      : titles[Math.floor(rng() * titles.length)];
    level.hint = boss
      ? "BOSS level! Sob mechanic eksathe, hero time!"
      : HINT_BITS[mainMech] ?? HINT_BITS.plain;
    levels.push(level);
  }
  return levels;
}

LEVELS.push(...generateChapterLevels(CHAPTERS[1]), ...generateChapterLevels(CHAPTERS[2]));

// Nodir Par always has river wind; Bon Jongol/Bridge are rainy + foggy.
// The Level 1–6 showcase stays gentle: no surprise wind/rain mechanics.
for (const level of LEVELS) {
  if (level.id <= 6) continue;
  if (level.bg === "nodir" && !level.wind) level.wind = -95;
  if (level.bg === "jongol" || level.bg === "bridge") level.rain = true;
}

export function levelById(id: number): LevelDef {
  return LEVELS[Math.max(1, Math.min(LEVELS.length, id)) - 1];
}

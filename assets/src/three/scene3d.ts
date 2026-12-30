/**
 * Real 3D bathroom scene (Three.js WebGL) — the "Blender-style" pipeline:
 * the room, toilet, bucket/partition, fan and cat are modeled as 3D
 * geometry with PBR materials (procedural roughness/normal maps + an
 * environment cube), lit with PCF-soft shadows, ACES tone mapping and
 * per-world colour grading. Graphics systems:
 *  - planar reflections: mirrored-geometry "chaya" of toilet/cat/props
 *    in the wet floor (hero reflection is a flipped sprite in Phaser),
 *    shader water in the bowl with splash ripples, wet-floor sheen
 *  - ambient occlusion: baked corner strips + contact shadows
 *  - volumetric window light shafts with dust, steam + depth fog
 *  - emissive glow (window, neon, golden toilet, PERFECT flash)
 *  - monsoon rain outside the window, droplets on glass, indoor drip
 *  - quality auto-scaling by fps (High/Medium/Low, manual override)
 * The camera stays side-on with slight perspective/parallax so 2.5D
 * aiming reads clearly. The real Mursalin/Rifat sprites and the HUD
 * render in Phaser on a transparent canvas above this scene.
 *
 * Design coordinates (960x540) map to world units: x=(px-480)/100,
 * y=(270-py)/100, gameplay plane z=0, back wall z=-1.6.
 */

import type { LevelDef, BgId } from "../game/levels";
import { FLOOR_Y } from "../game/config";

declare const THREE: any;

const wx = (px: number) => (px - 480) / 100;
const wy = (py: number) => (270 - py) / 100;

interface Palette {
  wallA: string; wallB: string; grout: string;
  floorA: string; floorB: string;
  accent: number; light: number; windowGlow: number;
  ambient: number; fog: number; grade: number;
}

const PALETTES: Record<BgId, Palette> = {
  hostel:  { wallA: "#37b6d9", wallB: "#1f8fb8", grout: "#cfeef7", floorA: "#5b6b7a", floorB: "#46545f", accent: 0xffb703, light: 0xfff2d8, windowGlow: 0xbfe9ff, ambient: 0x9fd4e8, fog: 0x1d4e5f, grade: 0x37b6d9 },
  varsity: { wallA: "#7fe0b2", wallB: "#3fbf72", grout: "#eafff3", floorA: "#a8b8a4", floorB: "#8a9c86", accent: 0xff7b54, light: 0xffffff, windowGlow: 0xd8ffd8, ambient: 0xc8f0d0, fog: 0x2e5d3a, grade: 0x51cf66 },
  biye:    { wallA: "#f6cf9f", wallB: "#e8a06a", grout: "#fff3e0", floorA: "#b08968", floorB: "#96714f", accent: 0xd62828, light: 0xffe3b3, windowGlow: 0xffdf9e, ambient: 0xffd8a8, fog: 0x6b3a1f, grade: 0xff9f1c },
  train:   { wallA: "#0e7c86", wallB: "#0a5c66", grout: "#9fd8de", floorA: "#33404c", floorB: "#232e38", accent: 0xd62828, light: 0xffe8c8, windowGlow: 0xbfe9c8, ambient: 0x8fc8cc, fog: 0x12303a, grade: 0x15aabf },
  office:  { wallA: "#dfe6ee", wallB: "#aebbc9", grout: "#ffffff", floorA: "#4a5560", floorB: "#39424c", accent: 0x1971c2, light: 0xffffff, windowGlow: 0xd8ecff, ambient: 0xc8d8e8, fog: 0x2c3a48, grade: 0x74c0fc },
  hotel:   { wallA: "#f7ead2", wallB: "#e3cfa3", grout: "#fffaf0", floorA: "#cbb globalization", floorB: "#a98f66", accent: 0xb8860b, light: 0xffe9b8, windowGlow: 0xfff0c0, ambient: 0xffe8c0, fog: 0x5d4a26, grade: 0xffd94d },
  rooftop: { wallA: "#e8a06a", wallB: "#c96f4a", grout: "#ffe8d8", floorA: "#8a6a58", floorB: "#70543f", accent: 0xe8590c, light: 0xffc98a, windowGlow: 0xffb37a, ambient: 0xffc8a0, fog: 0x5d3423, grade: 0xff922b },
  village: { wallA: "#8fd0f0", wallB: "#5aa8d8", grout: "#e8f7ff", floorA: "#9a8a76", floorB: "#7d6f5c", accent: 0x2f9e44, light: 0xfff6d8, windowGlow: 0xc8f0b8, ambient: 0xb8e0c8, fog: 0x3a5d4a, grade: 0x69db7c },
  airport: { wallA: "#d8e6f5", wallB: "#7aa8d8", grout: "#ffffff", floorA: "#2c3e55", floorB: "#1f2d40", accent: 0x1864ab, light: 0xe8f2ff, windowGlow: 0x9ec8ff, ambient: 0xa8c8e8, fog: 0x1a2c44, grade: 0x4dabf7 },
  neon:    { wallA: "#23232e", wallB: "#15151d", grout: "#3a3a4a", floorA: "#1a1a24", floorB: "#101018", accent: 0xff2e88, light: 0xff8ac2, windowGlow: 0x66e0ff, ambient: 0x8a7aff, fog: 0x0c0c18, grade: 0xd6336c },
  palace:  { wallA: "#f2d492", wallB: "#d9a94a", grout: "#fff6d8", floorA: "#c9a24d", floorB: "#a8843a", accent: 0xb8860b, light: 0xffedb8, windowGlow: 0xffe9a8, ambient: 0xffe0a0, fog: 0x5d451a, grade: 0xffd94d },
  stadium: { wallA: "#3fbf72", wallB: "#2b8a3e", grout: "#eafff3", floorA: "#3a4a42", floorB: "#2c3a34", accent: 0xffd166, light: 0xffffff, windowGlow: 0xb8ffc8, ambient: 0xb8e8c8, fog: 0x1d3a2a, grade: 0x51cf66 },
  nodir:   { wallA: "#ffb37a", wallB: "#e8762c", grout: "#ffe8d8", floorA: "#d9b98a", floorB: "#b89a6a", accent: 0xe8590c, light: 0xffc98a, windowGlow: 0xffdf9e, ambient: 0xffd8a8, fog: 0x8a5a3a, grade: 0xff922b },
  jongol:  { wallA: "#2b8a3e", wallB: "#1e6a2e", grout: "#d8f5d8", floorA: "#4a6a3a", floorB: "#38522c", accent: 0xffd166, light: 0xe8ffd8, windowGlow: 0xc8f0b8, ambient: 0xa8d8a8, fog: 0x2e5d3a, grade: 0x2f9e44 },
  wall:    { wallA: "#e8d8c8", wallB: "#c9a888", grout: "#fff3e0", floorA: "#9a8a76", floorB: "#7d6f5c", accent: 0xd62828, light: 0xfff2d8, windowGlow: 0xbfe9ff, ambient: 0xd8e8f0, fog: 0x6a7d8a, grade: 0xffb703 },
  bazar:   { wallA: "#f2d492", wallB: "#d9a94a", grout: "#fff6d8", floorA: "#6a6258", floorB: "#524c44", accent: 0xc2255c, light: 0xffe3b3, windowGlow: 0xffdf9e, ambient: 0xffd8a8, fog: 0x5d4a3a, grade: 0xe8590c },
  bridge:  { wallA: "#8a97a8", wallB: "#64707e", grout: "#d8e2ea", floorA: "#4a5560", floorB: "#39424c", accent: 0x1864ab, light: 0xd8ecff, windowGlow: 0x9ec8ff, ambient: 0xa8c8e8, fog: 0x3a5a6e, grade: 0x15aabf },
};
// Fix a typo guard (hotel floor colour).
PALETTES.hotel.floorA = "#cbb58a";

/** Per-world colour grade: ACES exposure, fog depth, steam, grade wash. */
interface Grade {
  exposure: number; fogNear: number; fogFar: number;
  steam: number; gradeAlpha: number; sun: number;
}
const GRADES: Record<BgId, Grade> = {
  hostel:  { exposure: 1.10, fogNear: 11, fogFar: 22, steam: 0.35, gradeAlpha: 0.10, sun: 1.28 },
  varsity: { exposure: 1.12, fogNear: 11, fogFar: 22, steam: 0.25, gradeAlpha: 0.08, sun: 1.30 },
  biye:    { exposure: 1.14, fogNear: 10, fogFar: 21, steam: 0.30, gradeAlpha: 0.14, sun: 1.32 }, // warm day
  train:   { exposure: 1.02, fogNear: 9,  fogFar: 19, steam: 0.45, gradeAlpha: 0.12, sun: 1.10 },
  office:  { exposure: 1.08, fogNear: 11, fogFar: 22, steam: 0.20, gradeAlpha: 0.07, sun: 1.22 },
  hotel:   { exposure: 1.15, fogNear: 10, fogFar: 21, steam: 0.35, gradeAlpha: 0.13, sun: 1.30 },
  rooftop: { exposure: 1.16, fogNear: 10, fogFar: 22, steam: 0.15, gradeAlpha: 0.18, sun: 1.38 }, // sunset
  village: { exposure: 1.00, fogNear: 8.5, fogFar: 18, steam: 0.80, gradeAlpha: 0.16, sun: 0.95 }, // rainy teal
  airport: { exposure: 1.10, fogNear: 11, fogFar: 23, steam: 0.20, gradeAlpha: 0.09, sun: 1.24 },
  neon:    { exposure: 1.18, fogNear: 7.5, fogFar: 16, steam: 0.85, gradeAlpha: 0.20, sun: 0.85 }, // neon night
  palace:  { exposure: 1.18, fogNear: 10, fogFar: 21, steam: 0.30, gradeAlpha: 0.15, sun: 1.36 },
  stadium: { exposure: 1.12, fogNear: 9.5, fogFar: 20, steam: 0.40, gradeAlpha: 0.11, sun: 1.30 },
  nodir:   { exposure: 1.18, fogNear: 10, fogFar: 22, steam: 0.45, gradeAlpha: 0.16, sun: 1.36 }, // golden sunset
  jongol:  { exposure: 1.04, fogNear: 7.5, fogFar: 17, steam: 0.95, gradeAlpha: 0.15, sun: 1.05 }, // rainy forest fog
  wall:    { exposure: 1.12, fogNear: 11, fogFar: 22, steam: 0.10, gradeAlpha: 0.09, sun: 1.30 }, // bright day
  bazar:   { exposure: 1.10, fogNear: 9.5, fogFar: 20, steam: 0.35, gradeAlpha: 0.13, sun: 1.22 },
  bridge:  { exposure: 1.00, fogNear: 8, fogFar: 18, steam: 0.85, gradeAlpha: 0.15, sun: 0.92 }, // rainy teal
};

/** Grade wash for the Phaser overlay (vignette + tint) per background. */
export function gradeFor(bg: BgId): { color: number; alpha: number } {
  return { color: PALETTES[bg].grade, alpha: GRADES[bg].gradeAlpha };
}

export type QualitySetting = "auto" | "high" | "medium" | "low";
type QualityTier = "high" | "medium" | "low";
const TIER_ORDER: QualityTier[] = ["low", "medium", "high"];

function tileTexture(a: string, b: string, grout: string, cols: number, rows: number): any {
  const c = document.createElement("canvas");
  c.width = 512; c.height = 512;
  const ctx = c.getContext("2d")!;
  const tw = 512 / cols, th = 512 / rows;
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const offset = y % 2 === 0 ? 0 : tw / 2;
      const grad = ctx.createLinearGradient(x * tw, y * th, x * tw + tw, y * th + th);
      grad.addColorStop(0, (x + y) % 3 === 0 ? b : a);
      grad.addColorStop(0.5, a);
      grad.addColorStop(1, b);
      ctx.fillStyle = grad;
      ctx.fillRect(x * tw - offset, y * th, tw, th);
      ctx.fillRect(x * tw - offset + 512, y * th, tw, th);
      // Gloss streak.
      ctx.fillStyle = "rgba(255,255,255,0.20)";
      ctx.beginPath();
      ctx.moveTo(x * tw - offset + tw * 0.15, y * th + th);
      ctx.lineTo(x * tw - offset + tw * 0.45, y * th);
      ctx.lineTo(x * tw - offset + tw * 0.65, y * th);
      ctx.lineTo(x * tw - offset + tw * 0.35, y * th + th);
      ctx.fill();
    }
  }
  ctx.strokeStyle = grout;
  ctx.lineWidth = 3;
  for (let y = 0; y <= rows; y++) {
    ctx.beginPath(); ctx.moveTo(0, y * th); ctx.lineTo(512, y * th); ctx.stroke();
  }
  for (let y = 0; y < rows; y++) {
    const offset = y % 2 === 0 ? 0 : tw / 2;
    for (let x = 0; x <= cols; x++) {
      ctx.beginPath();
      ctx.moveTo(x * tw - offset, y * th);
      ctx.lineTo(x * tw - offset, (y + 1) * th);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.encoding = THREE.sRGBEncoding;
  tex.anisotropy = 4;
  return tex;
}

function glowTexture(): any {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const ctx = c.getContext("2d")!;
  const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 32);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.35, "rgba(255,255,255,0.55)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

/**
 * Procedural PBR maps for tiles: grout is rough + recessed, tile faces
 * are smooth with slight per-tile variation, so light breaks up
 * realistically instead of a flat glossy plane. Returns roughness +
 * normal maps aligned with tileTexture()'s layout.
 */
function tilePbrMaps(cols: number, rows: number): { roughnessMap: any; normalMap: any } {
  const S = 512;
  const tw = S / cols, th = S / rows;
  // Height field: 1 on tile face, 0 in grout, soft bevel between.
  const height = new Float32Array(S * S);
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const row = Math.floor(y / th);
      const offset = row % 2 === 0 ? 0 : tw / 2;
      const lx = (((x + offset) % tw) + tw) % tw;
      const ly = y % th;
      const d = Math.min(lx, tw - lx, ly, th - ly);
      height[y * S + x] = Math.max(0, Math.min(1, d / 5));
    }
  }
  const roughC = document.createElement("canvas");
  roughC.width = roughC.height = S;
  const rctx = roughC.getContext("2d")!;
  const rimg = rctx.createImageData(S, S);
  const normC = document.createElement("canvas");
  normC.width = normC.height = S;
  const nctx = normC.getContext("2d")!;
  const nimg = nctx.createImageData(S, S);
  // Deterministic per-pixel speckle for roughness variation.
  let seed = 1234567;
  const rand = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const i = y * S + x;
      const h = height[i];
      const rough = 235 - h * 175 + (rand() - 0.5) * 36; // grout ~0.92, face ~0.24
      rimg.data[i * 4] = rimg.data[i * 4 + 1] = rimg.data[i * 4 + 2] = Math.max(0, Math.min(255, rough));
      rimg.data[i * 4 + 3] = 255;
      const hx = height[y * S + ((x + 1) % S)] - height[y * S + ((x + S - 1) % S)];
      const hy = height[((y + 1) % S) * S + x] - height[((y + S - 1) % S) * S + x];
      const inv = 1 / Math.hypot(hx * 2.2, hy * 2.2, 1);
      nimg.data[i * 4] = ((-hx * 2.2) * inv * 0.5 + 0.5) * 255;
      nimg.data[i * 4 + 1] = ((hy * 2.2) * inv * 0.5 + 0.5) * 255;
      nimg.data[i * 4 + 2] = (inv * 0.5 + 0.5) * 255;
      nimg.data[i * 4 + 3] = 255;
    }
  }
  rctx.putImageData(rimg, 0, 0);
  nctx.putImageData(nimg, 0, 0);
  const roughnessMap = new THREE.CanvasTexture(roughC);
  const normalMap = new THREE.CanvasTexture(normC);
  for (const t of [roughnessMap, normalMap]) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 4;
  }
  return { roughnessMap, normalMap };
}

/** Subtle roughness variation for porcelain / metal (brushed speckle). */
function speckleRoughness(base: number, spread: number): any {
  const S = 256;
  const c = document.createElement("canvas");
  c.width = c.height = S;
  const ctx = c.getContext("2d")!;
  const img = ctx.createImageData(S, S);
  let seed = 987654;
  const rand = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const i = (y * S + x) * 4;
      const v = base + (rand() - 0.5) * spread + Math.sin(y * 1.7) * spread * 0.18;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = Math.max(0, Math.min(255, v));
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

/** Soft-edged light-shaft gradient (bright top, fading down + sides). */
function shaftTexture(): any {
  const c = document.createElement("canvas");
  c.width = 128; c.height = 256;
  const ctx = c.getContext("2d")!;
  const img = ctx.createImageData(128, 256);
  for (let y = 0; y < 256; y++) {
    for (let x = 0; x < 128; x++) {
      const fx = Math.sin((x / 127) * Math.PI);
      const fy = 1 - y / 255;
      const a = Math.pow(fx, 1.6) * Math.pow(fy, 1.35);
      const i = (y * 128 + x) * 4;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = 255;
      img.data[i + 3] = a * 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return new THREE.CanvasTexture(c);
}

/** Vertical rain streak sprite. */
function streakTexture(): any {
  const c = document.createElement("canvas");
  c.width = 16; c.height = 64;
  const ctx = c.getContext("2d")!;
  const grad = ctx.createLinearGradient(0, 0, 0, 64);
  grad.addColorStop(0, "rgba(255,255,255,0)");
  grad.addColorStop(0.55, "rgba(255,255,255,0.85)");
  grad.addColorStop(1, "rgba(255,255,255,0.15)");
  ctx.fillStyle = grad;
  ctx.fillRect(6, 0, 4, 64);
  const side = ctx.createLinearGradient(0, 0, 16, 0);
  side.addColorStop(0, "rgba(0,0,0,1)");
  side.addColorStop(0.5, "rgba(0,0,0,0)");
  side.addColorStop(1, "rgba(0,0,0,1)");
  ctx.globalCompositeOperation = "destination-out";
  ctx.fillStyle = side;
  ctx.fillRect(0, 0, 16, 64);
  return new THREE.CanvasTexture(c);
}

/** Window pane: sky gradient + distant rooftops/trees silhouettes. */
function paneTexture(pal: Palette, rainy: boolean): any {
  const c = document.createElement("canvas");
  c.width = 512; c.height = 352;
  const ctx = c.getContext("2d")!;
  const sky = ctx.createLinearGradient(0, 0, 0, 352);
  if (rainy) {
    sky.addColorStop(0, "#5d7d8c"); sky.addColorStop(0.6, "#7d9aa8"); sky.addColorStop(1, "#9db8c0");
  } else {
    sky.addColorStop(0, "#ffffff"); sky.addColorStop(0.45, "#dff4ff"); sky.addColorStop(1, "#bfe6f7");
  }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 512, 352);
  // Sun / glow blob.
  const sun = ctx.createRadialGradient(120, 70, 4, 120, 70, 150);
  sun.addColorStop(0, rainy ? "rgba(255,255,255,0.35)" : "rgba(255,250,220,0.95)");
  sun.addColorStop(1, "rgba(255,250,220,0)");
  ctx.fillStyle = sun;
  ctx.fillRect(0, 0, 512, 352);
  // Distant rooftops + trees.
  ctx.fillStyle = rainy ? "rgba(38,58,66,0.75)" : "rgba(70,120,130,0.55)";
  const roofs: Array<[number, number, number]> = [[0, 268, 130], [110, 238, 110], [205, 282, 150], [340, 248, 120], [445, 276, 90]];
  for (const [x, y, w] of roofs) {
    ctx.fillRect(x, y, w, 352 - y);
    ctx.beginPath();
    ctx.moveTo(x - 8, y); ctx.lineTo(x + w / 2, y - 34); ctx.lineTo(x + w + 8, y);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = rainy ? "rgba(30,64,52,0.8)" : "rgba(46,125,80,0.6)";
  for (const [x, y, r] of [[60, 300, 46], [255, 318, 54], [420, 306, 48]] as Array<[number, number, number]>) {
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.encoding = THREE.sRGBEncoding;
  return tex;
}

/** Tiny gradient environment cube so porcelain/metal pick up reflections. */
function envCube(pal: Palette): any {
  const faces: any[] = [];
  const top = `#${new THREE.Color(pal.windowGlow).getHexString()}`;
  const mid = `#${new THREE.Color(pal.ambient).getHexString()}`;
  for (let i = 0; i < 6; i++) {
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const ctx = c.getContext("2d")!;
    const grad = ctx.createLinearGradient(0, 0, 0, 64);
    grad.addColorStop(0, i === 2 ? top : mid);
    grad.addColorStop(0.55, i === 3 ? "#2c2620" : top);
    grad.addColorStop(1, "#241f1a");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
    if (i === 0 || i === 4) { // bright window card
      ctx.fillStyle = "rgba(255,255,255,0.95)";
      ctx.fillRect(10, 8, 26, 30);
    }
    faces.push(c);
  }
  const tex = new THREE.CubeTexture(faces);
  tex.needsUpdate = true;
  return tex;
}

/**
 * HDR sky backdrop: glowing gradient per world/time with sun or moon
 * bloom, soft clouds, birds and stars where fitting. Original
 * procedural painting — no photos.
 */
function skyTexture(bg: BgId): any {
  const c = document.createElement("canvas");
  c.width = 1024; c.height = 512;
  const ctx = c.getContext("2d")!;
  const stops: Record<string, string[]> = {
    nodir: ["#3a4a8c", "#c94f7c", "#ff8a5c", "#ffd166"],     // golden sunset
    jongol: ["#5d7d8c", "#7d9aa8", "#a8c4b8", "#cfe0cc"],    // rainy teal
    wall: ["#2f7fd0", "#5cb0e8", "#a8dcf7", "#e8f7ff"],      // bright day
    bazar: ["#4a5a9c", "#e8762c", "#ffb37a", "#ffe3b3"],     // blue-hour dusk
    bridge: ["#3d5a6e", "#5d7d8c", "#8aa8b4", "#b8ccd2"],    // rainy grey-teal
    rooftop: ["#5a3a8c", "#c94f7c", "#ff8a5c", "#ffd166"],
    neon: ["#0a0a1e", "#1a1440", "#2e1a5e", "#3d2066"],      // starry night
  };
  const cols = stops[bg] ?? ["#2f7fd0", "#5cb0e8", "#a8dcf7", "#e8f7ff"];
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  cols.forEach((col, i) => grad.addColorStop(i / (cols.length - 1), col));
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 512);
  const night = bg === "neon";
  const rainy = bg === "jongol" || bg === "bridge";
  // Sun / moon with bloom halo.
  const sx = bg === "nodir" ? 700 : 790;
  const sy = bg === "nodir" ? 330 : 120;
  const halo = ctx.createRadialGradient(sx, sy, 4, sx, sy, rainy ? 150 : 260);
  halo.addColorStop(0, night ? "rgba(240,244,255,0.95)" : rainy ? "rgba(255,255,255,0.4)" : "rgba(255,246,200,0.95)");
  halo.addColorStop(0.25, night ? "rgba(200,210,255,0.35)" : "rgba(255,220,150,0.45)");
  halo.addColorStop(1, "rgba(255,220,150,0)");
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, 1024, 512);
  ctx.fillStyle = night ? "#f2f4ff" : rainy ? "rgba(255,255,255,0.55)" : "#fff6c8";
  ctx.beginPath(); ctx.arc(sx, sy, night ? 34 : 46, 0, Math.PI * 2); ctx.fill();
  if (night) {
    ctx.fillStyle = cols[1];
    ctx.beginPath(); ctx.arc(sx + 18, sy - 10, 30, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.9)";
    let seed = 4242;
    const rand = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
    for (let i = 0; i < 160; i++) {
      ctx.globalAlpha = 0.35 + rand() * 0.65;
      ctx.fillRect(rand() * 1024, rand() * 330, 2.2, 2.2);
    }
    ctx.globalAlpha = 1;
  }
  // Soft clouds (layered ellipses, warm-lit undersides at sunset).
  const cloud = (x: number, y: number, s: number, alpha: number) => {
    ctx.fillStyle = rainy ? `rgba(90,110,120,${alpha})` : night ? `rgba(60,50,110,${alpha})` : `rgba(255,255,255,${alpha})`;
    for (const [dx, dy, r] of [[0, 0, 46], [42, 8, 36], [-44, 10, 34], [14, -16, 32]] as Array<[number, number, number]>) {
      ctx.beginPath();
      ctx.ellipse(x + dx * s, y + dy * s, r * s * 1.7, r * s * 0.52, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    if (bg === "nodir" || bg === "bazar" || bg === "rooftop") {
      ctx.fillStyle = `rgba(255,160,110,${alpha * 0.55})`;
      ctx.beginPath();
      ctx.ellipse(x, y + 16 * s, 78 * s, 13 * s, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  };
  cloud(210, 110, 1.15, rainy ? 0.75 : 0.85);
  cloud(560, 74, 0.85, 0.7);
  cloud(880, 170, 1.0, rainy ? 0.8 : 0.75);
  cloud(90, 220, 0.8, 0.55);
  cloud(430, 190, 0.7, 0.5);
  // Birds (riverbank / day skies).
  if (!night && !rainy) {
    ctx.strokeStyle = "rgba(40,40,60,0.75)";
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    for (const [bx, by, s] of [[300, 150, 1], [360, 128, 0.8], [640, 105, 0.9], [700, 140, 0.7], [180, 190, 0.75]] as Array<[number, number, number]>) {
      ctx.beginPath();
      ctx.moveTo(bx - 16 * s, by);
      ctx.quadraticCurveTo(bx - 6 * s, by - 10 * s, bx, by);
      ctx.quadraticCurveTo(bx + 6 * s, by - 10 * s, bx + 16 * s, by);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.encoding = THREE.sRGBEncoding;
  return tex;
}

/** Bangladeshi house colour themes for wall worlds (per level). */
const HOUSE_THEMES = [
  { wall: "#f2a8c0", trim: "#d6336c", name: "pink" },
  { wall: "#7fd4d9", trim: "#0e7c86", name: "turquoise" },
  { wall: "#a8e6b8", trim: "#2b8a3e", name: "mint" },
  { wall: "#ffe08a", trim: "#e8590c", name: "yellow" },
  { wall: "#d98868", trim: "#8a3b1f", name: "brick red" },
  { wall: "#eef4fb", trim: "#1971c2", name: "white-blue" },
  { wall: "#cdbcf2", trim: "#7048b8", name: "lavender" },
];

/**
 * Original Bangladesh-style house wall: painted plaster over brick,
 * cracks, damp stains, faded poster collage with Bangla text, and the
 * painted sign 'এখানে প্রস্রাব নিষেধ'. Procedural — no photos.
 */
function houseWallTexture(levelId: number, bazar: boolean): any {
  const theme = HOUSE_THEMES[levelId % HOUSE_THEMES.length];
  const c = document.createElement("canvas");
  c.width = 1024; c.height = 512;
  const ctx = c.getContext("2d")!;
  let seed = levelId * 7919 + 13;
  const rand = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
  // Painted plaster base with vertical weather streaks.
  ctx.fillStyle = theme.wall;
  ctx.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 90; i++) {
    ctx.fillStyle = `rgba(90,70,50,${0.03 + rand() * 0.07})`;
    const x = rand() * 1024;
    ctx.fillRect(x, rand() * 200, 3 + rand() * 14, 180 + rand() * 330);
  }
  // Exposed brick patches where plaster fell off.
  const brickPatch = (x: number, y: number, w: number, h: number) => {
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = "#c9b8a4";
    ctx.fillRect(x, y, w, h);
    const bh = 17, bw = 52;
    for (let row = 0; row * bh < h; row++) {
      const off = row % 2 ? bw / 2 : 0;
      for (let col = -1; col * bw < w + bw; col++) {
        const tone = 150 + Math.floor(rand() * 55);
        ctx.fillStyle = `rgb(${tone + 40},${Math.floor(tone * 0.52)},${Math.floor(tone * 0.38)})`;
        ctx.fillRect(x + col * bw + off + 2, y + row * bh + 2, bw - 4, bh - 4);
      }
    }
    ctx.restore();
  };
  brickPatch(60 + rand() * 120, 300 + rand() * 90, 240, 150);
  brickPatch(700 + rand() * 160, 60 + rand() * 80, 200, 120);
  brickPatch(430 + rand() * 120, 390 + rand() * 50, 180, 110);
  // Trim band + damp bottom edge.
  ctx.fillStyle = theme.trim;
  ctx.fillRect(0, 0, 1024, 26);
  ctx.fillRect(0, 452, 1024, 12);
  const damp = ctx.createLinearGradient(0, 400, 0, 512);
  damp.addColorStop(0, "rgba(60,70,50,0)");
  damp.addColorStop(1, "rgba(50,62,44,0.55)");
  ctx.fillStyle = damp;
  ctx.fillRect(0, 400, 1024, 112);
  // Cracks.
  ctx.strokeStyle = "rgba(70,55,40,0.5)";
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 7; i++) {
    let x = rand() * 1024, y = rand() * 160;
    ctx.beginPath(); ctx.moveTo(x, y);
    for (let s = 0; s < 7; s++) { x += (rand() - 0.5) * 44; y += 22 + rand() * 30; ctx.lineTo(x, y); }
    ctx.stroke();
  }
  // Faded poster collage with Bangla headlines.
  const posters: Array<[string, string, string]> = [
    ["ভোট দিন", "#ffd166", "#b81f2d"], ["টিউশনি", "#a8dcf7", "#12456e"],
    ["হারানো বিজ্ঞপ্তি", "#f7ead2", "#5d451a"], ["মেলা! মেলা!", "#ffc9d6", "#8c1d40"],
    ["ভর্তি চলছে", "#c8f0d0", "#1e5d2e"], ["সিনেমা হল", "#e3d4ff", "#4a2a8c"],
  ];
  for (let i = 0; i < 6; i++) {
    const [text, bgCol, fgCol] = posters[i % posters.length];
    const px = 40 + rand() * 820, py = 50 + rand() * 300;
    const pw = 120 + rand() * 70, ph = 150 + rand() * 80;
    ctx.save();
    ctx.translate(px + pw / 2, py + ph / 2);
    ctx.rotate((rand() - 0.5) * 0.09);
    ctx.globalAlpha = 0.82;
    ctx.fillStyle = bgCol;
    ctx.fillRect(-pw / 2, -ph / 2, pw, ph);
    ctx.strokeStyle = fgCol;
    ctx.lineWidth = 4;
    ctx.strokeRect(-pw / 2 + 5, -ph / 2 + 5, pw - 10, ph - 10);
    ctx.fillStyle = fgCol;
    ctx.textAlign = "center";
    ctx.font = `700 ${Math.floor(pw * 0.17)}px "Noto Sans Bengali", sans-serif`;
    ctx.fillText(text, 0, -ph / 2 + pw * 0.3, pw - 16);
    ctx.globalAlpha = 0.55;
    for (let l = 0; l < 4; l++) ctx.fillRect(-pw / 2 + 16, -ph / 2 + pw * 0.42 + l * 18, pw - 32 - rand() * 30, 6);
    ctx.restore();
  }
  ctx.globalAlpha = 1;
  // The painted sign (the joke): white board, red border, Bangla text.
  const signW = 470, signH = 118, signX = 512 - signW / 2, signY = 56;
  ctx.fillStyle = "rgba(0,0,0,0.25)";
  ctx.fillRect(signX + 6, signY + 8, signW, signH);
  ctx.fillStyle = "#fffaf0";
  ctx.fillRect(signX, signY, signW, signH);
  ctx.strokeStyle = "#d62828";
  ctx.lineWidth = 8;
  ctx.strokeRect(signX + 6, signY + 6, signW - 12, signH - 12);
  ctx.fillStyle = "#d62828";
  ctx.textAlign = "center";
  ctx.font = `800 54px "Noto Sans Bengali", sans-serif`;
  ctx.fillText(bazar ? "এখানে প্রস্রাব নিষেধ" : "এখানে প্রস্রাব নিষেধ", 512, signY + 62, signW - 40);
  ctx.fillStyle = "#26303c";
  ctx.font = `700 27px "Noto Sans Bengali", sans-serif`;
  ctx.fillText(bazar ? "ধরা পড়লে জরিমানা ৫০০ টাকা!" : "ধরা পড়লে জরিমানা!", 512, signY + 100, signW - 40);
  const tex = new THREE.CanvasTexture(c);
  tex.encoding = THREE.sRGBEncoding;
  tex.anisotropy = 4;
  return tex;
}

/** Ground texture: sand / grass / dirt / concrete with speckle. */
function groundTexture(kind: "sand" | "grass" | "dirt" | "concrete"): any {
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const ctx = c.getContext("2d")!;
  const base = { sand: "#d9b98a", grass: "#4a7a3a", dirt: "#9a7d5c", concrete: "#6a727c" }[kind];
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 512, 512);
  let seed = 13579;
  const rand = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
  for (let i = 0; i < 5200; i++) {
    const v = rand();
    ctx.fillStyle = kind === "grass"
      ? `rgba(${40 + v * 60},${110 + v * 80},${40 + v * 40},0.5)`
      : `rgba(${60 + v * 90},${50 + v * 70},${40 + v * 50},${0.12 + v * 0.2})`;
    ctx.fillRect(rand() * 512, rand() * 512, 2 + rand() * 5, 2 + rand() * 4);
  }
  if (kind === "grass") {
    ctx.strokeStyle = "rgba(70,150,60,0.65)";
    ctx.lineWidth = 2;
    for (let i = 0; i < 700; i++) {
      const x = rand() * 512, y = rand() * 512;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (rand() - 0.5) * 7, y - 6 - rand() * 9); ctx.stroke();
    }
  }
  if (kind === "concrete") {
    ctx.strokeStyle = "rgba(40,46,54,0.55)";
    ctx.lineWidth = 4;
    for (const p of [0, 170, 341, 512]) {
      ctx.beginPath(); ctx.moveTo(p, 0); ctx.lineTo(p, 512); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, p); ctx.lineTo(512, p); ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.encoding = THREE.sRGBEncoding;
  tex.anisotropy = 4;
  return tex;
}

/** Bark texture for the big jongol tree. */
function barkTexture(): any {
  const c = document.createElement("canvas");
  c.width = 256; c.height = 512;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#5d4630";
  ctx.fillRect(0, 0, 256, 512);
  let seed = 24680;
  const rand = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
  for (let i = 0; i < 130; i++) {
    const x = rand() * 256;
    ctx.strokeStyle = `rgba(${30 + rand() * 50},${22 + rand() * 36},${14 + rand() * 22},0.75)`;
    ctx.lineWidth = 3 + rand() * 7;
    ctx.beginPath();
    ctx.moveTo(x, -10);
    ctx.bezierCurveTo(x + (rand() - 0.5) * 30, 170, x + (rand() - 0.5) * 30, 340, x + (rand() - 0.5) * 20, 522);
    ctx.stroke();
  }
  for (let i = 0; i < 26; i++) { // moss
    ctx.fillStyle = `rgba(70,130,60,${0.15 + rand() * 0.3})`;
    ctx.beginPath();
    ctx.ellipse(rand() * 256, rand() * 512, 12 + rand() * 30, 8 + rand() * 20, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.encoding = THREE.sRGBEncoding;
  return tex;
}

/** Radial dark blob for contact shadows / baked AO. */
function shadowTexture(): any {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const ctx = c.getContext("2d")!;
  const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 64);
  grad.addColorStop(0, "rgba(0,0,0,0.85)");
  grad.addColorStop(0.55, "rgba(0,0,0,0.45)");
  grad.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

export interface Scene3DState {
  toiletX: number;
  toiletY: number;
  lidOpen: number;
  cat: { visible: boolean; x: number; y: number; rotation: number; startled: boolean } | null;
  droplets: Array<{ pos: { x: number; y: number } }>;
  splashes: Array<{ x: number; y: number; color: number }>;
  knockPulse: number;
  cameraShift: number;
  /** PERFECT/win flash intensity 0..1 (emissive bloom burst at the bowl). */
  flash: number;
}

class Bathroom3D {
  private renderer: any = null;
  private scene: any = null;
  private camera: any = null;
  private roomGroup: any = null;
  private toiletGroup: any = null;
  private lidPivot: any = null;
  private toiletMats: any[] = [];
  private seatMesh: any = null;
  private waterMesh: any = null;
  private catGroup: any = null;
  private fanBlades: any = null;
  private fanGroup: any = null;
  private doorMesh: any = null;
  private streamPoints: any = null;
  private splashPoints: any = null;
  private dustPoints: any = null;
  private steamPoints: any = null;
  private rainPoints: any = null;
  private glassPoints: any = null;
  private dripMesh: any = null;
  private rayMats: any[] = [];
  private glowTex: any = null;
  private shaftTex: any = null;
  private shadowTex: any = null;
  private envTex: any = null;
  private level: LevelDef | null = null;
  private lastRect = "";
  private frame = 0;
  // Planar reflection (mirrored geometry below the floor plane).
  private reflectionGroup: any = null;
  private toiletReflection: any = null;
  private catReflection: any = null;
  private reflectionMat: any = null;
  private toiletContact: any = null;
  private flashSprite: any = null;
  private sheenMat: any = null;
  private waterMat: any = null;
  private sunLight: any = null;
  private neonMats: any[] = [];
  private targetGroup: any = null;
  private targetCover: any = null;
  private goatHead: any = null;
  private outdoor = false;
  private rainy = false;
  private dripState = { nextAt: 0, falling: false, y: 0, x: 2.9 };
  private lastSplashCount = 0;
  // Quality auto-scaling.
  private qualitySetting: QualitySetting = "auto";
  private qualityTier: QualityTier = "high";
  private fpsEma = 60;
  private lastFrameAt = 0;
  private qualityCheckAt = 0;
  private goodSince = 0;

  private ensureRenderer(): boolean {
    if (this.renderer) return true;
    const container = document.getElementById("game-container");
    if (!container || typeof THREE === "undefined") return false;
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" });
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.outputEncoding = THREE.sRGBEncoding;
    const canvas = this.renderer.domElement;
    canvas.id = "three-canvas";
    container.appendChild(canvas);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(38, 16 / 9, 0.1, 60);
    // Exact design-space mapping at z=0 (visible height 5.4 units),
    // so the 3D bowl sits precisely where the physics hitbox is.
    this.camera.position.set(0, 0, 7.84);
    this.camera.lookAt(0, 0, 0);
    this.glowTex = glowTexture();
    this.shaftTex = shaftTexture();
    this.shadowTex = shadowTexture();
    // Mirrored-geometry planar reflection parent: scale.y=-1 across the
    // floor plane; children keep their normal transforms.
    this.reflectionMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: false,
      uniforms: {
        uColor: { value: new THREE.Color(0xbfd9e8) },
        uOpacity: { value: 0.30 },
        uFloorY: { value: wy(FLOOR_Y) },
      },
      vertexShader: `
        varying float vWorldY;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldY = wp.y;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }`,
      fragmentShader: `
        uniform vec3 uColor; uniform float uOpacity; uniform float uFloorY;
        varying float vWorldY;
        void main() {
          float depth = clamp((uFloorY - vWorldY) / 1.9, 0.0, 1.0);
          float a = uOpacity * pow(1.0 - depth, 1.5);
          gl_FragColor = vec4(uColor, a);
        }`,
    });
    this.reflectionGroup = new THREE.Group();
    this.reflectionGroup.scale.y = -1;
    this.reflectionGroup.position.y = 2 * wy(FLOOR_Y);
    this.reflectionGroup.renderOrder = 3;
    this.scene.add(this.reflectionGroup);
    this.buildToilet();
    this.buildCat();
    this.buildParticles();
    // PERFECT flash bloom sprite at the bowl.
    this.flashSprite = new THREE.Sprite(new THREE.SpriteMaterial({
      map: this.glowTex, color: 0xffe89a, transparent: true, opacity: 0,
      blending: THREE.AdditiveBlending, depthWrite: false,
    }));
    this.flashSprite.scale.set(3.4, 3.4, 1);
    this.scene.add(this.flashSprite);
    this.applyQualityTier(this.qualityTier);
    this.resize(true);
    window.addEventListener("resize", () => this.resize(true));
    return true;
  }

  show(level: LevelDef): void {
    if (!this.ensureRenderer()) return;
    this.level = level;
    this.rainy = !!level.rain;
    this.renderer.domElement.style.display = "block";
    this.renderer.toneMappingExposure = GRADES[level.bg].exposure;
    this.buildRoom(level);
    this.applyToiletStyle(level);
    this.resize(true);
  }

  /** Manual quality override ("auto" = fps-driven tier scaling). */
  setQualitySetting(setting: QualitySetting): void {
    this.qualitySetting = setting;
    if (setting !== "auto") this.applyQualityTier(setting);
    else this.applyQualityTier("high"); // auto starts high, steps down if needed
  }

  private applyQualityTier(tier: QualityTier): void {
    this.qualityTier = tier;
    if (!this.renderer) return;
    const dprCap = tier === "high" ? 1.8 : tier === "medium" ? 1.35 : 1.0;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, dprCap));
    if (this.sunLight) {
      const size = tier === "high" ? 2048 : tier === "medium" ? 1024 : 512;
      if (this.sunLight.shadow.mapSize.x !== size) {
        this.sunLight.shadow.mapSize.set(size, size);
        if (this.sunLight.shadow.map) {
          this.sunLight.shadow.map.dispose();
          this.sunLight.shadow.map = null;
        }
      }
      this.sunLight.castShadow = tier !== "low";
    }
    if (this.reflectionGroup) this.reflectionGroup.visible = tier !== "low";
    if (this.dustPoints) this.dustPoints.visible = tier !== "low";
    if (this.steamPoints) this.steamPoints.visible = tier === "high";
    this.lastRect = ""; // force resize with new pixel ratio
    this.resize(true);
  }

  /** Auto quality: step down fast on low fps, step up only when stable. */
  private autoQuality(nowMs: number): void {
    if (this.lastFrameAt > 0) {
      const dt = nowMs - this.lastFrameAt;
      if (dt > 0 && dt < 250) this.fpsEma = this.fpsEma * 0.92 + (1000 / dt) * 0.08;
    }
    this.lastFrameAt = nowMs;
    if (this.qualitySetting !== "auto" || nowMs < this.qualityCheckAt) return;
    this.qualityCheckAt = nowMs + 2000;
    const idx = TIER_ORDER.indexOf(this.qualityTier);
    if (this.fpsEma < 42 && idx > 0) {
      this.applyQualityTier(TIER_ORDER[idx - 1]);
      this.goodSince = 0;
    } else if (this.fpsEma > 57 && idx < TIER_ORDER.length - 1) {
      if (!this.goodSince) this.goodSince = nowMs;
      else if (nowMs - this.goodSince > 6000) {
        this.applyQualityTier(TIER_ORDER[idx + 1]);
        this.goodSince = 0;
      }
    } else {
      this.goodSince = 0;
    }
  }

  hide(): void {
    if (this.renderer) this.renderer.domElement.style.display = "none";
  }

  /** Align the WebGL canvas exactly under the Phaser canvas. */
  resize(force = false): void {
    if (!this.renderer) return;
    const container = document.getElementById("game-container");
    if (!container) return;
    const phaserCanvas = container.querySelector("canvas:not(#three-canvas)") as HTMLCanvasElement | null;
    const cRect = container.getBoundingClientRect();
    let left = 0, top = 0, width = cRect.width, height = cRect.height;
    if (phaserCanvas) {
      const r = phaserCanvas.getBoundingClientRect();
      left = r.left - cRect.left; top = r.top - cRect.top;
      width = r.width; height = r.height;
    }
    const key = `${Math.round(left)},${Math.round(top)},${Math.round(width)},${Math.round(height)}`;
    if (!force && key === this.lastRect) return;
    this.lastRect = key;
    const canvas = this.renderer.domElement;
    canvas.style.left = `${left}px`;
    canvas.style.top = `${top}px`;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    const dprCap = this.qualityTier === "high" ? 1.8 : this.qualityTier === "medium" ? 1.35 : 1.0;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, dprCap));
    this.renderer.setSize(Math.max(2, width), Math.max(2, height), false);
    this.camera.aspect = width / Math.max(1, height);
    // Match Phaser EXPAND: on taller-than-16:9 screens the visible
    // design height grows, so pull the 3D camera back to keep the
    // design-space mapping (100px = 1 unit) exact at any ratio.
    const visibleDesignH = Math.max(540, 960 / Math.max(0.4, this.camera.aspect));
    this.camera.position.z = visibleDesignH / 100 / 2 / Math.tan((19 * Math.PI) / 180);
    this.camera.updateProjectionMatrix();
  }

  // ------------------------------------------------------------- materials
  private std(color: number, roughness = 0.35, metalness = 0.05): any {
    return new THREE.MeshStandardMaterial({
      color, roughness, metalness,
      envMap: this.envTex, envMapIntensity: metalness > 0.5 ? 0.9 : 0.35,
    });
  }

  /** Baked contact-shadow / AO blob lying on the floor. */
  private contactShadow(x: number, z: number, w: number, d: number, opacity: number): any {
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(w, d),
      new THREE.MeshBasicMaterial({
        map: this.shadowTex, transparent: true, opacity, depthWrite: false,
      })
    );
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x, wy(FLOOR_Y) + 0.008, z);
    mesh.renderOrder = 1;
    return mesh;
  }

  // ------------------------------------------------------------------ room
  /** Wet-surface sheen shader with splash/drip ripple rings. */
  private makeSheenMat(colorHex: number, opacity: number): any {
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uColor: { value: new THREE.Color(colorHex) },
        uOpacity: { value: opacity },
        uRipplePos: { value: new THREE.Vector2(0, 0) },
        uRippleStart: { value: -10 },
      },
      vertexShader: `
        varying vec2 vUv; varying vec3 vWorld;
        void main() {
          vUv = uv;
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorld = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }`,
      fragmentShader: `
        uniform float uTime; uniform vec3 uColor; uniform float uOpacity;
        uniform vec2 uRipplePos; uniform float uRippleStart;
        varying vec2 vUv; varying vec3 vWorld;
        void main() {
          float sheen = smoothstep(0.0, 0.55, vUv.y) * (1.0 - smoothstep(0.75, 1.0, vUv.y));
          float sparkle = 0.75 + 0.25 * sin(vWorld.x * 34.0 + uTime * 1.7) * sin(vWorld.z * 29.0 - uTime * 1.3);
          float d = distance(vWorld.xz, uRipplePos);
          float age = uTime - uRippleStart;
          float ripple = sin(d * 42.0 - age * 20.0) * exp(-d * 1.6) * exp(-age * 2.2) * step(0.0, age);
          float a = uOpacity * sheen * sparkle + max(ripple, 0.0) * 0.35;
          gl_FragColor = vec4(uColor, a);
        }`,
    });
  }

  private buildRoom(level: LevelDef): void {
    if (this.roomGroup) {
      this.scene.remove(this.roomGroup);
      this.roomGroup.traverse((o: any) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m: any) => m.dispose());
      });
    }
    const pal = PALETTES[level.bg];
    const grade = GRADES[level.bg];
    const g = new THREE.Group();
    this.roomGroup = g;
    this.rayMats = [];
    this.neonMats = [];
    if (this.envTex) this.envTex.dispose();
    this.envTex = envCube(pal);
    this.scene.background = new THREE.Color(pal.fog);
    // Volumetric-feel depth fog: stronger in rainy/neon worlds.
    this.scene.fog = new THREE.Fog(pal.fog, grade.fogNear, grade.fogFar);
    if (this.reflectionMat) {
      this.reflectionMat.uniforms.uOpacity.value = this.rainy ? 0.42 : 0.30;
      this.reflectionMat.uniforms.uColor.value.setHex(
        level.metal === "golden" ? 0xffe9a8 : level.metal === "silver" ? 0xdfe9f2 : 0xbfd9e8
      );
    }

    // Lights: hemisphere ambience, window key light with PCF-soft
    // shadows (tuned radius + bias), warm fill.
    g.add(new THREE.HemisphereLight(pal.ambient, 0x3a2e26, 0.85));
    const sun = new THREE.DirectionalLight(pal.light, grade.sun);
    sun.position.set(-2.4, 3.6, 3.2);
    sun.castShadow = this.qualityTier !== "low";
    const shadowSize = this.qualityTier === "high" ? 2048 : this.qualityTier === "medium" ? 1024 : 512;
    sun.shadow.mapSize.set(shadowSize, shadowSize);
    sun.shadow.camera.left = -6; sun.shadow.camera.right = 6;
    sun.shadow.camera.top = 5; sun.shadow.camera.bottom = -4;
    sun.shadow.camera.near = 0.5;
    sun.shadow.camera.far = 16;
    sun.shadow.radius = 6;
    sun.shadow.bias = -0.0004;
    sun.shadow.normalBias = 0.025;
    this.sunLight = sun;
    g.add(sun);
    const fill = new THREE.PointLight(pal.accent, 0.55, 14);
    fill.position.set(3.4, 2.2, 2.6);
    g.add(fill);
    const rim = new THREE.PointLight(0xffffff, 0.4, 10);
    rim.position.set(0, 1.6, 3.4);
    g.add(rim);

    const floorY = wy(FLOOR_Y);

    // Outdoor Bangladeshi worlds get their own scene builders.
    this.outdoor = ["nodir", "jongol", "wall", "bazar", "bridge"].includes(level.bg);
    if (this.toiletGroup) this.toiletGroup.visible = !this.outdoor;
    if (this.toiletReflection) this.toiletReflection.visible = !this.outdoor;
    if (this.outdoor) {
      this.buildOutdoor(g, level, pal);
      this.finishRoom(g, level, pal, floorY);
      return;
    }

    // Back wall — glossy tiles with procedural PBR roughness/normal maps.
    const wallTex = tileTexture(pal.wallA, pal.wallB, pal.grout, 6, 8);
    wallTex.repeat.set(2.4, 1.35);
    const wallPbr = tilePbrMaps(6, 8);
    wallPbr.roughnessMap.repeat.set(2.4, 1.35);
    wallPbr.normalMap.repeat.set(2.4, 1.35);
    const wall = new THREE.Mesh(
      new THREE.PlaneGeometry(11.4, 6.4),
      new THREE.MeshStandardMaterial({
        map: wallTex, roughness: 1, metalness: 0.08,
        roughnessMap: wallPbr.roughnessMap, normalMap: wallPbr.normalMap,
        normalScale: new THREE.Vector2(0.55, 0.55),
        envMap: this.envTex, envMapIntensity: 0.45,
      })
    );
    wall.position.set(0, 0.55, -1.6);
    wall.receiveShadow = true;
    g.add(wall);
    // Baked AO: dark gradient where wall meets floor + side corners.
    const aoStrip = (w: number, h: number, x: number, y: number, z: number, rotZ: number, opacity: number) => {
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(w, h),
        new THREE.MeshBasicMaterial({ map: this.shadowTex, transparent: true, opacity, depthWrite: false })
      );
      m.position.set(x, y, z);
      m.rotation.z = rotZ;
      m.renderOrder = 1;
      g.add(m);
    };
    aoStrip(11.4, 1.1, 0, floorY + 0.28, -1.58, 0, 0.5);
    aoStrip(1.6, 6.4, -5.35, 0.55, -1.58, 0, 0.55);
    aoStrip(1.6, 6.4, 5.35, 0.55, -1.58, 0, 0.55);
    aoStrip(11.4, 1.3, 0, 3.35, -1.58, 0, 0.4);
    // Skirting board along the wall base.
    const skirting = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.16, 0.07), this.std(0xe8eef4, 0.35, 0.1));
    skirting.position.set(0, floorY + 0.08, -1.56);
    g.add(skirting);
    // Exposed water pipe running along the back wall with elbow joints.
    const pipeMat = this.std(0x9fb4c4, 0.28, 0.85);
    pipeMat.roughnessMap = speckleRoughness(90, 60);
    const wallPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 10.8, 12), pipeMat);
    wallPipe.rotation.z = Math.PI / 2;
    wallPipe.position.set(0, floorY + 0.34, -1.5);
    g.add(wallPipe);
    for (const px of [-3.6, -0.6, 2.4, 4.6]) {
      const clamp = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.018, 8, 18), pipeMat);
      clamp.rotation.y = Math.PI / 2;
      clamp.position.set(px, floorY + 0.34, -1.5);
      g.add(clamp);
    }

    // Wainscot band.
    const band = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.62, 0.08), this.std(new THREE.Color(pal.wallB).getHex(), 0.3, 0.15));
    band.position.set(0, floorY + 0.31, -1.56);
    band.receiveShadow = true;
    g.add(band);

    // Floor — polished wet tiles (PBR maps) + shader sheen with
    // splash/drip ripple rings. Mirrored geometry above gives the
    // actual hero/toilet "chaya" reflection in this wet surface.
    const floorTex = tileTexture(pal.floorA, pal.floorB, "rgba(255,255,255,0.35)", 4, 4);
    floorTex.repeat.set(3.2, 1.6);
    const floorPbr = tilePbrMaps(4, 4);
    floorPbr.roughnessMap.repeat.set(3.2, 1.6);
    floorPbr.normalMap.repeat.set(3.2, 1.6);
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(11.4, 4.4),
      new THREE.MeshStandardMaterial({
        map: floorTex, roughness: 1, metalness: 0.22,
        roughnessMap: floorPbr.roughnessMap, normalMap: floorPbr.normalMap,
        normalScale: new THREE.Vector2(0.4, 0.4),
        envMap: this.envTex, envMapIntensity: 0.8,
      })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, floorY, 0.55);
    floor.receiveShadow = true;
    g.add(floor);
    this.sheenMat = this.makeSheenMat(pal.light, this.rainy ? 0.34 : 0.22);
    const sheen = new THREE.Mesh(new THREE.PlaneGeometry(11.4, 4.4), this.sheenMat);
    sheen.rotation.x = -Math.PI / 2;
    sheen.position.set(0, floorY + 0.014, 0.55);
    sheen.renderOrder = 2;
    g.add(sheen);
    // Glossy light pool on the floor.
    const pool = new THREE.Mesh(
      new THREE.PlaneGeometry(7.5, 2.6),
      new THREE.MeshBasicMaterial({ map: this.glowTex, color: pal.light, transparent: true, opacity: 0.28, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    pool.rotation.x = -Math.PI / 2;
    pool.position.set(-0.4, floorY + 0.012, 0.35);
    g.add(pool);
    // Floor drain grate.
    const drain = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.02, 24), this.std(0x8a97a8, 0.3, 0.85));
    drain.position.set(1.9, floorY + 0.012, 0.85);
    g.add(drain);
    for (let i = -2; i <= 2; i++) {
      const slot = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.012, 0.028), this.std(0x39424c, 0.5, 0.4));
      slot.position.set(1.9, floorY + 0.026, 0.85 + i * 0.055);
      g.add(slot);
    }

    // Side walls for depth.
    for (const side of [-1, 1]) {
      const sideWall = new THREE.Mesh(
        new THREE.PlaneGeometry(4.4, 6.4),
        new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.22, metalness: 0.05, color: 0xb8c4cc })
      );
      sideWall.rotation.y = side * -Math.PI / 2.6;
      sideWall.position.set(side * 5.35, 0.55, -0.1);
      sideWall.receiveShadow = true;
      g.add(sideWall);
    }

    // Window with daylight scene + detailed frame + volumetric shafts.
    const winGroup = new THREE.Group();
    winGroup.position.set(-1.35, 1.28, -1.54);
    const pane = new THREE.Mesh(
      new THREE.PlaneGeometry(2.5, 1.72),
      new THREE.MeshBasicMaterial({ map: paneTexture(pal, this.rainy) })
    );
    winGroup.add(pane);
    const frameMat = this.std(0xf4f8fb, 0.25, 0.3);
    const frameParts: Array<[number, number, number, number]> = [
      [0, 0.9, 2.66, 0.1], [0, -0.9, 2.66, 0.1], [-1.3, 0, 0.1, 1.9], [1.3, 0, 0.1, 1.9],
      [0, 0, 0.07, 1.72], [0, 0, 2.5, 0.07],
    ];
    for (const [x, y, w, h] of frameParts) {
      const part = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.09), frameMat);
      part.position.set(x, y, 0.03);
      part.castShadow = true;
      winGroup.add(part);
    }
    // Sill, latch handle, hinge barrels.
    const sill = new THREE.Mesh(new THREE.BoxGeometry(2.86, 0.09, 0.24), frameMat);
    sill.position.set(0, -0.98, 0.08);
    sill.castShadow = true;
    winGroup.add(sill);
    const latchBase = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.2, 0.06), this.std(0x8a97a8, 0.25, 0.85));
    latchBase.position.set(0.09, -0.1, 0.1);
    winGroup.add(latchBase);
    const latchLever = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.3, 10), this.std(0xc0ccd6, 0.2, 0.9));
    latchLever.rotation.z = 0.7;
    latchLever.position.set(0.17, -0.18, 0.12);
    winGroup.add(latchLever);
    for (const hy of [-0.62, 0.62]) {
      const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.2, 10), this.std(0x8a97a8, 0.3, 0.8));
      hinge.position.set(-1.32, hy, 0.06);
      winGroup.add(hinge);
    }
    g.add(winGroup);
    // Rain outside the window + droplets crawling on the glass.
    this.rainPoints = null;
    this.glassPoints = null;
    if (this.rainy) {
      const rainCount = 340;
      const rainGeo = new THREE.BufferGeometry();
      rainGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(rainCount * 3), 3));
      const rainPos = rainGeo.attributes.position;
      for (let i = 0; i < rainCount; i++) {
        rainPos.setXYZ(i, -2.58 + Math.random() * 2.46, 0.42 + Math.random() * 1.72, -1.5);
      }
      this.rainPoints = new THREE.Points(rainGeo, new THREE.PointsMaterial({
        size: 0.16, map: streakTexture(), color: 0xd8ecf7, transparent: true, opacity: 0.75,
        depthWrite: false, sizeAttenuation: true,
      }));
      this.rainPoints.frustumCulled = false;
      g.add(this.rainPoints);
      const glassCount = 90;
      const glassGeo = new THREE.BufferGeometry();
      glassGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(glassCount * 3), 3));
      const glassPos = glassGeo.attributes.position;
      for (let i = 0; i < glassCount; i++) {
        glassPos.setXYZ(i, -2.55 + Math.random() * 2.4, 0.45 + Math.random() * 1.66, -1.47);
      }
      this.glassPoints = new THREE.Points(glassGeo, new THREE.PointsMaterial({
        size: 0.045, map: this.glowTex, color: 0xeaf7ff, transparent: true, opacity: 0.85,
        depthWrite: false, sizeAttenuation: true,
      }));
      this.glassPoints.frustumCulled = false;
      g.add(this.glassPoints);
    }
    // Volumetric light shafts from the window (soft gradient planes,
    // gently pulsing; dust motes drift inside them).
    for (let i = 0; i < 4; i++) {
      const rayMat = new THREE.MeshBasicMaterial({
        map: this.shaftTex, color: pal.light, transparent: true,
        opacity: this.rainy ? 0.07 : 0.17,
        blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
      });
      const ray = new THREE.Mesh(new THREE.PlaneGeometry(0.85 + i * 0.22, 4.9), rayMat);
      ray.position.set(-1.05 + i * 0.62, 0.05, -0.95 + i * 0.2);
      ray.rotation.z = 0.55;
      ray.renderOrder = 4;
      this.rayMats.push(rayMat);
      g.add(ray);
    }
    // Lens flare sprites.
    const flare = new THREE.Sprite(new THREE.SpriteMaterial({
      map: this.glowTex, color: pal.light, transparent: true, opacity: 0.85,
      blending: THREE.AdditiveBlending, depthWrite: false,
    }));
    flare.scale.set(1.7, 1.7, 1);
    flare.position.set(-2.15, 1.95, -1.2);
    g.add(flare);
    const flare2 = flare.clone();
    flare2.material = flare.material.clone();
    flare2.material.opacity = 0.3;
    flare2.scale.set(0.7, 0.7, 1);
    flare2.position.set(-0.6, 0.7, -0.6);
    g.add(flare2);

    // Mirror + sink on the left.
    const mirror = new THREE.Mesh(
      new THREE.CircleGeometry(0.62, 40),
      new THREE.MeshStandardMaterial({ color: 0xcfeaf7, roughness: 0.05, metalness: 0.9 })
    );
    mirror.position.set(-4.05, 0.95, -1.52);
    g.add(mirror);
    const mirrorRing = new THREE.Mesh(new THREE.TorusGeometry(0.63, 0.035, 12, 48), this.std(0xc0ccd6, 0.2, 0.85));
    mirrorRing.position.copy(mirror.position);
    g.add(mirrorRing);
    const porcelain = this.std(0xf7fafc, 0.14, 0.05);
    const basin = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.34, 0.3, 28), porcelain);
    basin.scale.set(1.25, 1, 0.8);
    basin.position.set(-4.05, -0.32, -1.18);
    basin.castShadow = true;
    g.add(basin);
    const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 1.35, 20), porcelain);
    pedestal.position.set(-4.05, -1.15, -1.22);
    pedestal.castShadow = true;
    g.add(pedestal);
    const faucet = new THREE.Mesh(
      new THREE.TorusGeometry(0.17, 0.035, 10, 24, Math.PI * 0.95),
      this.std(0xc0ccd6, 0.15, 0.9)
    );
    faucet.position.set(-4.05, -0.05, -1.34);
    faucet.rotation.z = 0.15;
    g.add(faucet);
    // Faucet cross handles, aerator, basin drain, supply pipes, soap dish.
    const chrome = this.std(0xc0ccd6, 0.15, 0.9);
    chrome.roughnessMap = speckleRoughness(55, 45);
    for (const side of [-1, 1]) {
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.12, 12), chrome);
      stem.position.set(-4.05 + side * 0.34, -0.14, -1.36);
      g.add(stem);
      for (const rot of [0, Math.PI / 2]) {
        const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.2, 8), chrome);
        bar.rotation.z = Math.PI / 2;
        bar.rotation.y = rot;
        bar.position.set(-4.05 + side * 0.34, -0.06, -1.36);
        g.add(bar);
      }
      const supply = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.85, 10), chrome);
      supply.position.set(-4.05 + side * 0.2, -0.85, -1.44);
      g.add(supply);
    }
    const aerator = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.07, 12), chrome);
    aerator.position.set(-3.9, -0.12, -1.3);
    g.add(aerator);
    const basinDrain = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.02, 16), chrome);
    basinDrain.position.set(-4.05, -0.2, -1.18);
    g.add(basinDrain);
    const soapDish = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.05, 0.16), porcelain);
    soapDish.position.set(-3.45, -0.28, -1.3);
    g.add(soapDish);
    const soap = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.06, 0.11), this.std(0x7fd4a8, 0.45, 0));
    soap.position.set(-3.45, -0.22, -1.3);
    soap.rotation.y = 0.4;
    g.add(soap);
    g.add(this.contactShadow(-4.05, -1.15, 1.7, 1.1, 0.55));
    // Towel ring + hanging towel beside the sink.
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.025, 10, 28), chrome);
    ring.position.set(-3.05, 0.55, -1.5);
    g.add(ring);
    const towel = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.78, 0.05), this.std(pal.accent, 0.85, 0));
    towel.position.set(-3.05, 0.08, -1.47);
    towel.castShadow = true;
    g.add(towel);
    const towelStripe = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.09, 0.055), this.std(0xffffff, 0.85, 0));
    towelStripe.position.set(-3.05, -0.22, -1.47);
    g.add(towelStripe);

    // Door on the right (knock levels shake it).
    const doorGroup = new THREE.Group();
    doorGroup.position.set(4.62, floorY, -1.52);
    const door = new THREE.Mesh(new THREE.BoxGeometry(1.02, 2.9, 0.09), this.std(0x8a5633, 0.45, 0.08));
    door.position.y = 1.45;
    door.castShadow = true;
    doorGroup.add(door);
    const doorPanel = new THREE.Mesh(new THREE.BoxGeometry(0.78, 2.55, 0.04), this.std(0xffffff, 0.35, 0.05));
    doorPanel.material.transparent = true;
    doorPanel.material.opacity = 0.22;
    doorPanel.position.set(0, 1.45, 0.06);
    doorGroup.add(doorPanel);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.07, 18, 14), this.std(0xd9b84a, 0.2, 0.9));
    knob.position.set(-0.38, 1.42, 0.1);
    doorGroup.add(knob);
    // Lever handle, keyhole plate, hinges, frame architrave.
    const lever = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.34, 10), this.std(0xd9b84a, 0.2, 0.9));
    lever.rotation.z = Math.PI / 2 - 0.18;
    lever.position.set(-0.24, 1.42, 0.13);
    doorGroup.add(lever);
    const plate = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.3, 0.03), this.std(0xb8860b, 0.3, 0.85));
    plate.position.set(-0.38, 1.42, 0.07);
    doorGroup.add(plate);
    const frameMat2 = this.std(0x6e4525, 0.45, 0.05);
    for (const [fx, fy, fw, fh] of [[-0.58, 1.5, 0.13, 3.05], [0.58, 1.5, 0.13, 3.05], [0, 3.02, 1.3, 0.14]] as Array<[number, number, number, number]>) {
      const arch = new THREE.Mesh(new THREE.BoxGeometry(fw, fh, 0.12), frameMat2);
      arch.position.set(fx, fy, 0.02);
      doorGroup.add(arch);
    }
    for (const hy of [0.55, 1.5, 2.45]) {
      const hinge = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.2, 0.05), this.std(0x8a97a8, 0.3, 0.8));
      hinge.position.set(0.53, hy, 0.07);
      doorGroup.add(hinge);
    }
    this.doorMesh = doorGroup;
    g.add(doorGroup);
    g.add(this.contactShadow(4.62, -1.3, 1.6, 0.9, 0.5));

    // Plant in a pot.
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.22, 0.5, 20), this.std(0xb8542f, 0.5, 0.05));
    pot.position.set(3.55, floorY + 0.25, -1.15);
    pot.castShadow = true;
    g.add(pot);
    const leafMat = this.std(0x1e7a33, 0.55, 0);
    const leafMat2 = this.std(0x2f9e44, 0.5, 0);
    const stemMat = this.std(0x2b6a35, 0.6, 0);
    for (let i = 0; i < 11; i++) {
      const a = (i / 11) * Math.PI * 2;
      const tilt = 0.45 + (i % 3) * 0.22;
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.026, 0.55, 8), stemMat);
      stem.position.set(3.55 + Math.cos(a) * 0.1, floorY + 0.68, -1.15 + Math.sin(a) * 0.08);
      stem.rotation.set(Math.sin(a) * tilt, 0, -Math.cos(a) * tilt);
      g.add(stem);
      // Flattened pointed leaf (scaled cone) at the stem tip.
      const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.52, 10), i % 2 ? leafMat : leafMat2);
      leaf.scale.set(1, 1, 0.32);
      leaf.position.set(
        3.55 + Math.cos(a) * (0.22 + (i % 3) * 0.07),
        floorY + 0.95 + (i % 3) * 0.15,
        -1.15 + Math.sin(a) * 0.18
      );
      leaf.rotation.set(Math.sin(a) * (tilt + 0.35), a, -Math.cos(a) * (tilt + 0.35));
      leaf.castShadow = true;
      g.add(leaf);
    }
    g.add(this.contactShadow(3.55, -1.12, 1.15, 0.85, 0.55));
    // Toilet-paper holder + roll on the wall near the door side.
    const tpArm = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.34, 10), chrome);
    tpArm.rotation.z = Math.PI / 2;
    tpArm.position.set(3.95, floorY + 1.05, -1.46);
    g.add(tpArm);
    const tpRoll = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.26, 22), this.std(0xffffff, 0.8, 0));
    tpRoll.rotation.z = Math.PI / 2;
    tpRoll.position.set(3.95, floorY + 0.98, -1.42);
    tpRoll.castShadow = true;
    g.add(tpRoll);
    const tpSheet = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.34, 0.012), this.std(0xf7fafc, 0.85, 0));
    tpSheet.position.set(3.95, floorY + 0.72, -1.31);
    g.add(tpSheet);

    // Theme dressing.
    if (level.bg === "biye" || level.bg === "palace") this.addGarlands(g);
    if (level.bg === "train") this.addTrainStraps(g);
    if (level.bg === "neon") this.addNeonStrips(g);
    if (level.bg === "hotel" || level.bg === "palace") this.addChandelier(g, pal);

    this.finishRoom(g, level, pal, floorY);
  }

  /** Shared room finishing: obstacles, reflections, fan, scene attach. */
  private finishRoom(g: any, level: LevelDef, pal: Palette, floorY: number): void {
    // Obstacles as 3D props + contact shadows + floor reflections.
    // Clear last room's static reflections (toilet/cat clones persist).
    if (this.reflectionGroup) {
      for (const child of [...this.reflectionGroup.children]) {
        if (child.name === "staticReflection") this.reflectionGroup.remove(child);
      }
    }
    for (const ob of level.obstacles ?? []) {
      const prop = ob.kind === "bucket"
        ? this.buildBucket(wx(ob.x), floorY)
        : this.buildPartition(wx(ob.x), floorY, ob.height / 100, pal.accent);
      g.add(prop);
      g.add(this.contactShadow(wx(ob.x), 0.05, ob.kind === "bucket" ? 1.05 : 0.85, 1.15, 0.55));
      if (this.reflectionGroup) {
        const refl = this.makeReflection(prop);
        refl.name = "staticReflection";
        this.reflectionGroup.add(refl);
      }
    }
    // Target contact shadow (follows the target in update()).
    if (!this.toiletContact) {
      this.toiletContact = this.contactShadow(0, 0.05, 2.5, 1.5, 0.6);
      this.scene.add(this.toiletContact);
    }

    // Fan (wind levels, indoor only — outdoor wind is just weather).
    this.fanGroup = level.wind && !this.outdoor ? this.buildFan() : null;
    if (this.fanGroup) g.add(this.fanGroup);

    this.scene.add(g);
  }

  // ------------------------------------------------------- outdoor worlds
  /**
   * Outdoor Bangladeshi scenes: Nodir Par (riverbank sunset + boat),
   * Bon Jongol (forest + big tree), Gramer Wall / Bazar Goli (house
   * wall with sign + target), Bridge er Nich. Target group origin sits
   * at the same spot the toilet would, ring/bucket rim at local y=0.74
   * so hit detection + PERFECT logic are identical everywhere.
   */
  private buildOutdoor(g: any, level: LevelDef, pal: Palette): void {
    const floorY = wy(FLOOR_Y);
    const bg = level.bg;
    this.goatHead = null;
    this.rainPoints = null;
    this.glassPoints = null;

    // HDR sky backdrop.
    const sky = new THREE.Mesh(
      new THREE.PlaneGeometry(15, 7.5),
      new THREE.MeshBasicMaterial({ map: skyTexture(bg), fog: false })
    );
    sky.position.set(0, 0.9, -3.4);
    g.add(sky);
    // Sun/moon bloom sprite.
    const sunGlow = new THREE.Sprite(new THREE.SpriteMaterial({
      map: this.glowTex, color: pal.light, transparent: true, opacity: 0.75,
      blending: THREE.AdditiveBlending, depthWrite: false, fog: false,
    }));
    sunGlow.scale.set(4.2, 4.2, 1);
    sunGlow.position.set(bg === "nodir" ? 2.6 : 3.4, bg === "nodir" ? 0.35 : 1.9, -3.1);
    g.add(sunGlow);

    // Ground.
    const groundKind = bg === "nodir" ? "sand" : bg === "jongol" ? "grass" : bg === "bridge" ? "concrete" : "dirt";
    const groundTex = groundTexture(groundKind as any);
    groundTex.repeat.set(3.4, 1.7);
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(13, 4.8),
      new THREE.MeshStandardMaterial({
        map: groundTex, roughness: this.rainy ? 0.35 : 0.8, metalness: 0.05,
        envMap: this.envTex, envMapIntensity: this.rainy ? 0.7 : 0.25,
      })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(0, floorY, 0.6);
    ground.receiveShadow = true;
    g.add(ground);
    // Wet sheen / river reflection layer over the ground.
    this.sheenMat = this.makeSheenMat(pal.light, bg === "nodir" ? 0.4 : this.rainy ? 0.34 : 0.14);
    const sheen = new THREE.Mesh(new THREE.PlaneGeometry(13, 4.8), this.sheenMat);
    sheen.rotation.x = -Math.PI / 2;
    sheen.position.set(0, floorY + 0.014, 0.6);
    sheen.renderOrder = 2;
    g.add(sheen);

    if (bg === "nodir") this.buildRiverbank(g, pal, floorY);
    else if (bg === "jongol") this.buildForest(g, pal, floorY);
    else if (bg === "wall" || bg === "bazar") this.buildHouseWall(g, level, pal, floorY);
    else if (bg === "bridge") this.buildBridge(g, pal, floorY);

    // Rain across the whole scene (jongol/bridge monsoon).
    if (this.rainy) {
      const count = 520;
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(count * 3), 3));
      const pos = geo.attributes.position;
      for (let i = 0; i < count; i++) {
        pos.setXYZ(i, -5.6 + Math.random() * 11.2, floorY + Math.random() * 5.2, -1.4 + Math.random() * 2.2);
      }
      this.rainPoints = new THREE.Points(geo, new THREE.PointsMaterial({
        size: 0.17, map: streakTexture(), color: 0xd8ecf7, transparent: true, opacity: 0.7,
        depthWrite: false, sizeAttenuation: true,
      }));
      this.rainPoints.frustumCulled = false;
      g.add(this.rainPoints);
    }

    // The target (ring / boat bucket / tree ring / bucket) + cover plank
    // for lid-cycle levels + its wet-ground reflection.
    this.targetGroup = this.buildTarget(level, pal);
    g.add(this.targetGroup);
    if (this.reflectionGroup) {
      for (const child of [...this.reflectionGroup.children]) {
        if (child.name === "targetReflection") this.reflectionGroup.remove(child);
      }
      const refl = this.makeReflection(this.targetGroup);
      refl.name = "targetReflection";
      this.reflectionGroup.add(refl);
      (this as any).targetReflection = refl;
    }
  }

  private buildRiverbank(g: any, pal: Palette, floorY: number): void {
    // River: reflective water strip in front of the bank, sunset glitter.
    const riverMat = new THREE.MeshStandardMaterial({
      color: 0x2a6a94, roughness: 0.06, metalness: 0.35,
      envMap: this.envTex, envMapIntensity: 1.2, emissive: 0x3a2a1a,
    });
    const river = new THREE.Mesh(new THREE.PlaneGeometry(13, 2.6), riverMat);
    river.rotation.x = -Math.PI / 2;
    river.position.set(0, floorY + 0.02, 1.85);
    river.receiveShadow = true;
    g.add(river);
    // Sun glitter path on the water.
    const glitter = new THREE.Mesh(
      new THREE.PlaneGeometry(1.5, 2.5),
      new THREE.MeshBasicMaterial({ map: this.glowTex, color: 0xffc98a, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    glitter.rotation.x = -Math.PI / 2;
    glitter.position.set(2.6, floorY + 0.035, 1.85);
    g.add(glitter);
    // Far bank silhouette + trees + a distant boat.
    const farBank = new THREE.Mesh(new THREE.BoxGeometry(13, 0.5, 0.4), this.std(0x4a5d3a, 0.9, 0));
    farBank.position.set(0, floorY + 0.55, -2.9);
    g.add(farBank);
    for (let i = 0; i < 9; i++) {
      const x = -5.4 + i * 1.35 + (i % 3) * 0.2;
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 0.7, 8), this.std(0x3d2c1e, 0.9, 0));
      trunk.position.set(x, floorY + 1.05, -2.9);
      g.add(trunk);
      const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.42 + (i % 3) * 0.1, 14, 12), this.std(0x2e5d33, 0.85, 0));
      canopy.scale.y = 0.8;
      canopy.position.set(x, floorY + 1.55, -2.9);
      g.add(canopy);
    }
    // Grass tufts + reeds on the near bank.
    const reedMat = this.std(0x5d8a3a, 0.8, 0);
    for (let i = 0; i < 46; i++) {
      const x = -5.4 + Math.random() * 10.8;
      const z = -0.9 + Math.random() * 1.5;
      const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.42 + Math.random() * 0.3, 7), reedMat);
      tuft.position.set(x, floorY + 0.2, z);
      tuft.rotation.z = (Math.random() - 0.5) * 0.35;
      g.add(tuft);
    }
    // Clay pots + fishing net pole on the bank.
    for (const px of [-3.9, -3.55]) {
      const pot = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 14), this.std(0xa85a38, 0.6, 0));
      pot.scale.y = 0.9;
      pot.position.set(px, floorY + 0.2, -0.7);
      pot.castShadow = true;
      g.add(pot);
      g.add(this.contactShadow(px, -0.68, 0.65, 0.5, 0.5));
    }
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 2.6, 10), this.std(0x6e5638, 0.8, 0));
    pole.position.set(-4.7, floorY + 1.25, -0.9);
    pole.rotation.z = 0.22;
    g.add(pole);
  }

  private buildForest(g: any, pal: Palette, floorY: number): void {
    // Layered background trees fading into fog.
    const trunkMat = new THREE.MeshStandardMaterial({ map: barkTexture(), roughness: 0.9, metalness: 0 });
    for (let layer = 0; layer < 3; layer++) {
      const z = -2.8 + layer * 0.75;
      const n = 7 - layer;
      for (let i = 0; i < n; i++) {
        const x = -5.6 + i * (11.2 / Math.max(1, n - 1)) + (layer % 2) * 0.7;
        if (Math.abs(x) < 1.2 && layer === 2) continue; // keep the clearing
        const h = 3.4 - layer * 0.35;
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.22, h, 10), trunkMat);
        trunk.position.set(x, floorY + h / 2, z);
        trunk.castShadow = layer === 2;
        g.add(trunk);
        for (let c = 0; c < 4; c++) {
          const canopy = new THREE.Mesh(
            new THREE.SphereGeometry(0.75 - c * 0.13, 14, 12),
            this.std(c % 2 ? 0x2e7a3a : 0x1e6a2e, 0.85, 0)
          );
          canopy.scale.y = 0.78;
          canopy.position.set(x + (c - 1.5) * 0.42, floorY + h + 0.35 - Math.abs(c - 1.5) * 0.16, z);
          canopy.castShadow = layer === 2;
          g.add(canopy);
        }
      }
    }
    // Ferns + bushes + mushrooms in the clearing.
    for (let i = 0; i < 34; i++) {
      const x = -5.4 + Math.random() * 10.8;
      const fern = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.4, 8), this.std(0x2f9e44, 0.85, 0));
      fern.scale.y = 0.7;
      fern.position.set(x, floorY + 0.14, -1.1 + Math.random() * 1.7);
      g.add(fern);
    }
    for (const mx of [-2.9, 3.6, 4.15]) {
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.18, 10), this.std(0xf7ead2, 0.7, 0));
      stem.position.set(mx, floorY + 0.09, -0.55);
      g.add(stem);
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), this.std(0xd62828, 0.5, 0));
      cap.position.set(mx, floorY + 0.17, -0.55);
      g.add(cap);
    }
    // Volumetric shafts through the leaves.
    for (let i = 0; i < 4; i++) {
      const rayMat = new THREE.MeshBasicMaterial({
        map: this.shaftTex, color: 0xe8ffd8, transparent: true, opacity: 0.13,
        blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
      });
      const ray = new THREE.Mesh(new THREE.PlaneGeometry(0.8 + i * 0.2, 5.2), rayMat);
      ray.position.set(-2.4 + i * 1.35, 0.35, -1.1 + i * 0.25);
      ray.rotation.z = 0.42;
      ray.renderOrder = 4;
      this.rayMats.push(rayMat);
      g.add(ray);
    }
    // A goat grazing (head bobs in update).
    const goat = new THREE.Group();
    goat.position.set(-3.15, floorY, -0.35);
    const goatMat = this.std(0xf2ead8, 0.8, 0);
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.34, 18, 14), goatMat);
    body.scale.set(1.25, 0.9, 0.8);
    body.position.y = 0.52;
    body.castShadow = true;
    goat.add(body);
    for (const [lx, lz] of [[-0.3, 0.14], [0.3, 0.14], [-0.3, -0.14], [0.3, -0.14]] as Array<[number, number]>) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.5, 8), goatMat);
      leg.position.set(lx, 0.25, lz);
      goat.add(leg);
    }
    this.goatHead = new THREE.Group();
    this.goatHead.position.set(0.42, 0.68, 0);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 12), goatMat);
    head.scale.set(1.25, 0.9, 0.8);
    head.position.x = 0.12;
    this.goatHead.add(head);
    for (const side of [-1, 1]) {
      const horn = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.03, 8, 16, Math.PI * 1.1), this.std(0x8a7a5c, 0.7, 0));
      horn.position.set(0.02, 0.14, side * 0.09);
      horn.rotation.set(0, side * 0.5, 2.4);
      this.goatHead.add(horn);
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), goatMat);
      ear.scale.set(1.3, 0.45, 0.7);
      ear.position.set(0.02, 0.05, side * 0.17);
      this.goatHead.add(ear);
    }
    const beard = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.2, 8), this.std(0xd8cdb4, 0.85, 0));
    beard.position.set(0.26, -0.16, 0);
    beard.rotation.x = Math.PI;
    this.goatHead.add(beard);
    goat.add(this.goatHead);
    const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.025, 0.3, 8), goatMat);
    tail.position.set(-0.44, 0.66, 0);
    tail.rotation.z = 0.8;
    goat.add(tail);
    g.add(goat);
    g.add(this.contactShadow(-3.15, -0.33, 1.25, 0.8, 0.5));
  }

  private buildHouseWall(g: any, level: LevelDef, pal: Palette, floorY: number): void {
    const bazar = level.bg === "bazar";
    // The house wall itself: painted plaster, brick patches, posters, sign.
    const wall = new THREE.Mesh(
      new THREE.PlaneGeometry(12.6, 6.3),
      new THREE.MeshStandardMaterial({
        map: houseWallTexture(level.id, bazar), roughness: 0.72, metalness: 0.02,
        roughnessMap: speckleRoughness(190, 70),
        envMap: this.envTex, envMapIntensity: 0.3,
      })
    );
    wall.position.set(0, floorY + 3.05, -1.62);
    wall.receiveShadow = true;
    g.add(wall);
    // Roof edge / tin shade above the wall.
    const roof = new THREE.Mesh(new THREE.BoxGeometry(12.6, 0.16, 1.1), this.std(0x8a4a38, 0.55, 0.35));
    roof.position.set(0, floorY + 6.05, -1.25);
    roof.rotation.x = 0.16;
    g.add(roof);
    // Window with bars + curtain on the wall.
    const winFrame = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.45, 0.1), this.std(0x5d4630, 0.6, 0.05));
    winFrame.position.set(-3.7, floorY + 3.5, -1.56);
    g.add(winFrame);
    const curtain = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 1.25), this.std(0x7fd4d9, 0.85, 0));
    curtain.position.set(-3.7, floorY + 3.5, -1.5);
    g.add(curtain);
    for (let i = -2; i <= 2; i++) {
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.4, 8), this.std(0x39424c, 0.4, 0.7));
      bar.position.set(-3.7 + i * 0.2, floorY + 3.5, -1.46);
      g.add(bar);
    }
    // Bricks + clay pots stacked by the wall.
    for (let i = 0; i < 8; i++) {
      const brick = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.15, 0.24), this.std(i % 2 ? 0xb85438 : 0xa84830, 0.8, 0));
      brick.position.set(-4.75 + (i % 3) * 0.45, floorY + 0.08 + Math.floor(i / 3) * 0.16, -1.05);
      brick.rotation.y = (i % 3 - 1) * 0.14;
      brick.castShadow = true;
      g.add(brick);
    }
    g.add(this.contactShadow(-4.3, -1.0, 1.7, 0.8, 0.5));
    if (bazar) {
      // Tea stall: counter, awning, kettle, cups, bench.
      const stall = new THREE.Group();
      stall.position.set(-3.55, floorY, -0.75);
      const counter = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.85, 0.75), this.std(0x8a6238, 0.7, 0));
      counter.position.y = 0.43;
      counter.castShadow = true;
      stall.add(counter);
      for (const px of [-0.8, 0.8]) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.1, 10), this.std(0x6e5638, 0.8, 0));
        post.position.set(px, 1.05, 0.3);
        stall.add(post);
      }
      const awning = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.06, 1.15), this.std(0xd62828, 0.8, 0));
      awning.position.set(0, 2.08, 0.1);
      awning.rotation.x = 0.22;
      awning.castShadow = true;
      stall.add(awning);
      const kettle = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 12), this.std(0xc0ccd6, 0.2, 0.9));
      kettle.scale.y = 0.85;
      kettle.position.set(-0.42, 1.02, 0.05);
      stall.add(kettle);
      const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.045, 0.26, 8), this.std(0xc0ccd6, 0.2, 0.9));
      spout.rotation.z = -0.9;
      spout.position.set(-0.22, 1.1, 0.05);
      stall.add(spout);
      for (let i = 0; i < 4; i++) {
        const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.04, 0.09, 12), this.std(0xf7fafc, 0.35, 0));
        cup.position.set(0.08 + i * 0.19, 0.9, 0.18);
        stall.add(cup);
      }
      const bench = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.09, 0.34), this.std(0x7a5636, 0.75, 0));
      bench.position.set(0.1, 0.42, 0.78);
      bench.castShadow = true;
      stall.add(bench);
      g.add(stall);
      g.add(this.contactShadow(-3.55, -0.6, 2.3, 1.3, 0.5));
      // Rickshaw parked at the alley edge.
      const rick = new THREE.Group();
      rick.position.set(4.35, floorY, -0.85);
      rick.rotation.y = -0.28;
      const wheelMat = this.std(0x26303c, 0.5, 0.5);
      for (const [wx2, wz] of [[-0.55, 0.32], [-0.55, -0.32], [0.62, 0]] as Array<[number, number]>) {
        const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.035, 10, 28), wheelMat);
        wheel.position.set(wx2, 0.34, wz);
        rick.add(wheel);
        for (let s = 0; s < 3; s++) {
          const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.64, 6), this.std(0x9fb4c4, 0.35, 0.8));
          spoke.rotation.z = (s * Math.PI) / 3;
          spoke.position.copy(wheel.position);
          rick.add(spoke);
        }
      }
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.14, 0.78), this.std(0xc2255c, 0.7, 0));
      seat.position.set(-0.42, 0.82, 0);
      seat.castShadow = true;
      rick.add(seat);
      const back = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.62, 0.78), this.std(0xd6336c, 0.7, 0));
      back.position.set(-0.85, 1.12, 0);
      rick.add(back);
      const hood = new THREE.Mesh(new THREE.SphereGeometry(0.58, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), this.std(0xffd166, 0.75, 0));
      hood.scale.set(1, 0.85, 0.78);
      hood.position.set(-0.55, 1.28, 0);
      hood.rotation.z = 0.35;
      rick.add(hood);
      const frame = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.25, 8), this.std(0x2b8a3e, 0.4, 0.6));
      frame.rotation.z = Math.PI / 2 - 0.18;
      frame.position.set(0.12, 0.55, 0);
      rick.add(frame);
      const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.09, 0.3), this.std(0x5d4630, 0.7, 0));
      saddle.position.set(0.32, 0.92, 0);
      rick.add(saddle);
      g.add(rick);
      g.add(this.contactShadow(4.35, -0.8, 2.0, 1.1, 0.5));
      // Hanging wires + bulbs across the alley.
      for (let w = 0; w < 3; w++) {
        const y = floorY + 4.3 - w * 0.4;
        const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 12.4, 6), this.std(0x26303c, 0.6, 0.3));
        wire.rotation.z = Math.PI / 2;
        wire.position.set(0, y, -0.7 + w * 0.35);
        g.add(wire);
        for (let b = 0; b < 6; b++) {
          const bulb = new THREE.Sprite(new THREE.SpriteMaterial({
            map: this.glowTex, color: 0xffd98a, transparent: true, opacity: 0.85,
            blending: THREE.AdditiveBlending, depthWrite: false,
          }));
          bulb.scale.set(0.42, 0.42, 1);
          bulb.position.set(-4.6 + b * 1.85, y - 0.16 - Math.sin(b * 1.4) * 0.08, -0.7 + w * 0.35);
          g.add(bulb);
        }
      }
    }
  }

  private buildBridge(g: any, pal: Palette, floorY: number): void {
    // Concrete pillars + deck + girders overhead, river strip in front.
    const concrete = new THREE.MeshStandardMaterial({
      color: 0x9aa6b2, roughness: 0.75, metalness: 0.05,
      roughnessMap: speckleRoughness(200, 60), envMap: this.envTex, envMapIntensity: 0.35,
    });
    for (const px of [-4.3, 0.2, 4.6]) {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(1.05, 5.6, 1.15), concrete);
      pillar.position.set(px, floorY + 2.8, -1.55);
      pillar.castShadow = true;
      pillar.receiveShadow = true;
      g.add(pillar);
      const capital = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.42, 1.45), concrete);
      capital.position.set(px, floorY + 5.35, -1.55);
      g.add(capital);
      g.add(this.contactShadow(px, -1.35, 1.9, 1.4, 0.55));
    }
    const deck = new THREE.Mesh(new THREE.BoxGeometry(13.5, 0.55, 2.6), concrete);
    deck.position.set(0, floorY + 5.85, -1.35);
    deck.castShadow = true;
    g.add(deck);
    for (let i = 0; i < 7; i++) {
      const girder = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.85, 2.3), this.std(0x64707e, 0.5, 0.55));
      girder.position.set(-5.4 + i * 1.8, floorY + 5.25, -1.35);
      g.add(girder);
    }
    // Railing silhouette on the deck + a passing rickshaw shadow shape.
    const rail = new THREE.Mesh(new THREE.BoxGeometry(13.5, 0.1, 0.12), this.std(0x39424c, 0.5, 0.6));
    rail.position.set(0, floorY + 6.65, -0.25);
    g.add(rail);
    for (let i = 0; i < 16; i++) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.55, 0.07), this.std(0x39424c, 0.5, 0.6));
      post.position.set(-6.2 + i * 0.83, floorY + 6.38, -0.25);
      g.add(post);
    }
    // River strip with reflections in front.
    const river = new THREE.Mesh(
      new THREE.PlaneGeometry(13, 2.2),
      new THREE.MeshStandardMaterial({ color: 0x2a5a74, roughness: 0.07, metalness: 0.3, envMap: this.envTex, envMapIntensity: 1.1 })
    );
    river.rotation.x = -Math.PI / 2;
    river.position.set(0, floorY + 0.02, 1.95);
    g.add(river);
    // Graffiti-ish painted band on the middle pillar.
    const band = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.7, 0.04), this.std(0x15aabf, 0.7, 0));
    band.position.set(0.2, floorY + 2.2, -0.96);
    g.add(band);
  }

  /** Ring / boat-bucket / tree-ring / bucket target with cover plank. */
  private buildTarget(level: LevelDef, pal: Palette): any {
    const g = new THREE.Group();
    const kind = level.bg === "nodir" ? "boat" : level.bg === "jongol" ? "tree"
      : level.bg === "bridge" ? "bucket" : "wall";
    const metal = level.metal;
    const ringColor = metal === "golden" ? 0xffd94d : metal === "silver" ? 0xdde6ee : 0xd62828;
    const bs = level.bowlScale ?? 1;

    if (kind === "boat") {
      // Wooden boat hull with planks, mast + sail, bucket amidships.
      const hullMat = this.std(0x7a4a2a, 0.7, 0);
      const hull = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.55, 0.55, 18, 1), hullMat);
      hull.scale.set(1.45, 1, 0.62);
      hull.position.y = 0.28;
      hull.castShadow = true;
      g.add(hull);
      for (let i = 0; i < 3; i++) {
        const plank = new THREE.Mesh(new THREE.TorusGeometry(0.92 - i * 0.13, 0.028, 8, 30), this.std(0x8a5a34, 0.7, 0));
        plank.rotation.x = Math.PI / 2;
        plank.scale.set(1.45, 0.62, 1);
        plank.position.y = 0.18 + i * 0.17;
        g.add(plank);
      }
      const bow = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.85, 12), hullMat);
      bow.rotation.z = -Math.PI / 2 + 0.35;
      bow.position.set(1.42, 0.48, 0);
      g.add(bow);
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 2.5, 10), this.std(0x6e5638, 0.8, 0));
      mast.position.set(-0.72, 1.7, -0.12);
      mast.castShadow = true;
      g.add(mast);
      const sail = new THREE.Mesh(new THREE.ConeGeometry(0.62, 1.7, 4), this.std(0xf7ead2, 0.85, 0));
      sail.scale.set(1, 1, 0.14);
      sail.position.set(-0.38, 1.85, -0.12);
      sail.rotation.z = 0.32;
      g.add(sail);
      const bucket = this.buildBucket(0, 0.12);
      bucket.scale.setScalar(1.02 * (0.7 + bs * 0.3));
      g.add(bucket);
    } else if (kind === "tree") {
      // The big tree: tapered trunk, roots, branches, dense canopy.
      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.34, 0.58, 4.6, 16),
        new THREE.MeshStandardMaterial({ map: barkTexture(), roughness: 0.92, metalness: 0 })
      );
      trunk.position.set(0.62, 2.3, -0.42);
      trunk.castShadow = true;
      g.add(trunk);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        const root = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.95, 9), this.std(0x5d4630, 0.9, 0));
        root.position.set(0.62 + Math.cos(a) * 0.5, 0.22, -0.42 + Math.sin(a) * 0.4);
        root.rotation.set(Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9);
        g.add(root);
      }
      for (let i = 0; i < 4; i++) {
        const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.16, 1.7, 10), this.std(0x5d4630, 0.9, 0));
        const a = i * 1.65;
        branch.position.set(0.62 + Math.cos(a) * 0.75, 4.15, -0.42 + Math.sin(a) * 0.4);
        branch.rotation.set(Math.sin(a) * 0.85, 0, -Math.cos(a) * 0.85);
        branch.castShadow = true;
        g.add(branch);
      }
      for (let i = 0; i < 9; i++) {
        const canopy = new THREE.Mesh(
          new THREE.SphereGeometry(0.85 - (i % 3) * 0.16, 16, 12),
          this.std(i % 2 ? 0x2e7a3a : 0x1e6a2e, 0.85, 0)
        );
        canopy.scale.y = 0.75;
        canopy.position.set(0.62 + Math.cos(i * 2.4) * 1.05, 4.85 + (i % 3) * 0.34, -0.42 + Math.sin(i * 2.4) * 0.55);
        canopy.castShadow = true;
        g.add(canopy);
      }
      // Ring target at the tree base + painted white circle on trunk.
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.42 * bs, 0.075, 14, 40), this.std(ringColor, 0.35, metal ? 0.85 : 0.1));
      ring.position.set(0, 0.74, 0.05);
      ring.castShadow = true;
      g.add(ring);
      const disc = new THREE.Mesh(new THREE.CircleGeometry(0.4 * bs, 32),
        new THREE.MeshStandardMaterial({ color: 0x2e5d33, roughness: 0.9, transparent: true, opacity: 0.55 }));
      disc.position.set(0, 0.74, 0.02);
      g.add(disc);
      const dot = new THREE.Mesh(new THREE.CircleGeometry(0.09, 20), this.std(0xffffff, 0.5, 0));
      dot.position.set(0, 0.74, 0.06);
      g.add(dot);
    } else if (kind === "bucket") {
      const bucket = this.buildBucket(0, 0.12);
      bucket.scale.setScalar(1.02 * (0.7 + bs * 0.3));
      g.add(bucket);
      const crate = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.16, 0.8), this.std(0x8a6238, 0.75, 0));
      crate.position.y = 0.06;
      crate.castShadow = true;
      g.add(crate);
    } else {
      // Wall target: painted rings on a board under the sign.
      const board = new THREE.Mesh(new THREE.BoxGeometry(1.24, 1.24, 0.07), this.std(0xfffaf0, 0.6, 0));
      board.position.set(0, 0.74, -0.34);
      board.castShadow = true;
      g.add(board);
      const rings: Array<[number, number]> = [[0.5, ringColor], [0.37, 0xffffff], [0.25, ringColor], [0.12, 0xffd166]];
      rings.forEach(([r, col], i) => {
        const disc = new THREE.Mesh(new THREE.CircleGeometry(r * (0.6 + bs * 0.4), 36), this.std(col, 0.55, metal ? 0.6 : 0));
        disc.position.set(0, 0.74, -0.29 + i * 0.012);
        g.add(disc);
      });
      const stand = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.5, 0.14), this.std(0x6e5638, 0.8, 0));
      stand.position.set(0, 0.2, -0.34);
      g.add(stand);
    }

    // Cover plank for lid-cycle levels (swings shut over the target).
    this.targetCover = new THREE.Group();
    this.targetCover.position.set(0, 1.42, 0.16);
    const plank = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.05, 0.06), this.std(0xa8663a, 0.65, 0));
    plank.position.y = -0.68;
    plank.castShadow = true;
    this.targetCover.add(plank);
    const plankBar = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.14, 0.08), this.std(0x8a5633, 0.65, 0));
    plankBar.position.y = -0.68;
    this.targetCover.add(plankBar);
    g.add(this.targetCover);

    // Boss glow.
    if (metal) {
      const glow = new THREE.Sprite(new THREE.SpriteMaterial({
        map: this.glowTex, color: metal === "golden" ? 0xffd94d : 0xdfe9f2,
        transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false,
      }));
      glow.scale.set(3, 2.2, 1);
      glow.position.set(0, 0.85, -0.3);
      g.add(glow);
    }
    return g;
  }

  private addGarlands(g: any): void {
    const colors = [0xff9f1c, 0xffd166, 0xe8762c];
    const geo = new THREE.SphereGeometry(0.075, 10, 8);
    for (let s = 0; s < 3; s++) {
      const x0 = -4.4 + s * 3.1;
      for (let i = 0; i <= 14; i++) {
        const f = i / 14;
        const flower = new THREE.Mesh(geo, this.std(colors[i % 3], 0.6, 0));
        flower.position.set(x0 + f * 3.0, 2.62 - Math.sin(f * Math.PI) * 0.42, -1.42);
        g.add(flower);
      }
    }
  }

  private addTrainStraps(g: any): void {
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 10.6, 12), this.std(0x8a97a8, 0.25, 0.85));
    rail.rotation.z = Math.PI / 2;
    rail.position.set(0, 2.55, -0.9);
    g.add(rail);
    for (let i = 0; i < 6; i++) {
      const x = -4 + i * 1.6;
      const strap = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.34, 8), this.std(0x33404c, 0.5, 0.2));
      strap.position.set(x, 2.36, -0.9);
      g.add(strap);
      const handle = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.032, 10, 24), this.std(0xd62828, 0.4, 0.1));
      handle.position.set(x, 2.08, -0.9);
      g.add(handle);
    }
  }

  private addNeonStrips(g: any): void {
    const strips: Array<[number, number, number, number, number]> = [
      [0, 2.7, 10.8, 0.07, 0xff2e88],
      [0, -1.55, 10.8, 0.06, 0x22d3ee],
      [-4.9, 0.6, 0.07, 4.2, 0x22d3ee],
      [4.9, 0.6, 0.07, 4.2, 0xff2e88],
    ];
    for (const [x, y, w, h, color] of strips) {
      const stripMat = new THREE.MeshBasicMaterial({ color });
      this.neonMats.push(stripMat);
      const strip = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.05), stripMat);
      strip.position.set(x, y, -1.5);
      g.add(strip);
      const glow = new THREE.Sprite(new THREE.SpriteMaterial({
        map: this.glowTex, color, transparent: true, opacity: 0.35,
        blending: THREE.AdditiveBlending, depthWrite: false,
      }));
      glow.scale.set(Math.max(w, 1.4), Math.max(h * 6, 1.1), 1);
      glow.position.set(x, y, -1.35);
      g.add(glow);
    }
  }

  private addChandelier(g: any, pal: Palette): void {
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.7, 10), this.std(0xd9b84a, 0.25, 0.9));
    stem.position.set(1.6, 3.05, -0.7);
    g.add(stem);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.045, 12, 40), this.std(0xd9b84a, 0.2, 0.95));
    ring.rotation.x = Math.PI / 2;
    ring.position.set(1.6, 2.68, -0.7);
    g.add(ring);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const bulb = new THREE.Sprite(new THREE.SpriteMaterial({
        map: this.glowTex, color: pal.light, transparent: true, opacity: 0.9,
        blending: THREE.AdditiveBlending, depthWrite: false,
      }));
      bulb.scale.set(0.42, 0.42, 1);
      bulb.position.set(1.6 + Math.cos(a) * 0.52, 2.78, -0.7 + Math.sin(a) * 0.52);
      g.add(bulb);
    }
    const chandLight = new THREE.PointLight(pal.light, 0.7, 9);
    chandLight.position.set(1.6, 2.6, -0.4);
    g.add(chandLight);
  }

  private buildBucket(x: number, floorY: number): any {
    const group = new THREE.Group();
    group.position.set(x, floorY, 0);
    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.34, 0.26, 0.62, 26, 1, true),
      new THREE.MeshStandardMaterial({ color: 0x2e93c4, roughness: 0.3, metalness: 0.15, side: THREE.DoubleSide })
    );
    body.position.y = 0.31;
    body.castShadow = true;
    group.add(body);
    const bottom = new THREE.Mesh(new THREE.CircleGeometry(0.26, 26), this.std(0x1f6f96, 0.4, 0.1));
    bottom.rotation.x = -Math.PI / 2;
    bottom.position.y = 0.012;
    group.add(bottom);
    const water = new THREE.Mesh(
      new THREE.CircleGeometry(0.31, 26),
      new THREE.MeshStandardMaterial({ color: 0x7fd4f7, roughness: 0.08, metalness: 0.1, emissive: 0x1a4a66 })
    );
    water.rotation.x = -Math.PI / 2;
    water.position.y = 0.56;
    group.add(water);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.028, 10, 32), this.std(0x37a8d8, 0.25, 0.2));
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.62;
    group.add(rim);
    const handle = new THREE.Mesh(
      new THREE.TorusGeometry(0.33, 0.022, 8, 28, Math.PI),
      this.std(0x8a97a8, 0.25, 0.85)
    );
    handle.position.y = 0.62;
    handle.rotation.z = 0.5;
    group.add(handle);
    return group;
  }

  private buildPartition(x: number, floorY: number, height: number, accent: number): any {
    const group = new THREE.Group();
    group.position.set(x, floorY, 0);
    const panel = new THREE.Mesh(new THREE.BoxGeometry(0.3, height, 1.05), this.std(0xa8663a, 0.45, 0.05));
    panel.position.y = height / 2;
    panel.castShadow = true;
    panel.receiveShadow = true;
    group.add(panel);
    const inset = new THREE.Mesh(new THREE.BoxGeometry(0.34, height - 0.24, 0.86), this.std(0xc47f4a, 0.4, 0.05));
    inset.position.y = height / 2;
    group.add(inset);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.13, 1.18), this.std(0x8a5633, 0.4, 0.08));
    cap.position.y = height + 0.05;
    cap.castShadow = true;
    group.add(cap);
    const sign = new THREE.Mesh(new THREE.CircleGeometry(0.13, 24), this.std(accent, 0.3, 0.1));
    sign.position.set(0, height - 0.3, 0.545);
    group.add(sign);
    return group;
  }

  private buildFan(): any {
    const group = new THREE.Group();
    group.position.set(wx(700), wy(168), -1.25);
    const mount = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.4, 12), this.std(0x44525f, 0.35, 0.6));
    mount.rotation.x = Math.PI / 2;
    mount.position.z = -0.18;
    group.add(mount);
    const guard = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.028, 10, 44), this.std(0x8a97a8, 0.3, 0.8));
    group.add(guard);
    const guard2 = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.018, 8, 36), this.std(0x8a97a8, 0.3, 0.8));
    group.add(guard2);
    this.fanBlades = new THREE.Group();
    for (let i = 0; i < 3; i++) {
      const blade = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 12), this.std(0xd7dee8, 0.3, 0.35));
      blade.scale.set(1, 0.52, 0.16);
      const holder = new THREE.Group();
      blade.position.x = 0.28;
      blade.rotation.z = 0.5;
      holder.add(blade);
      holder.rotation.z = (i * Math.PI * 2) / 3;
      this.fanBlades.add(holder);
    }
    group.add(this.fanBlades);
    const hub = new THREE.Mesh(new THREE.SphereGeometry(0.13, 18, 14), this.std(0x5b6b7a, 0.3, 0.6));
    hub.position.z = 0.05;
    group.add(hub);
    return group;
  }

  /**
   * Planar-reflection clone: same geometry mirrored by the reflection
   * parent across the floor plane, rendered as a depth-faded tinted
   * silhouette — the wet-floor "chaya".
   */
  private makeReflection(source: any): any {
    const clone = source.clone(true);
    const toRemove: any[] = [];
    clone.traverse((o: any) => {
      if (o.isSprite || o.isPoints || o.isLight) toRemove.push(o);
      else if (o.isMesh) {
        o.material = this.reflectionMat;
        o.castShadow = false;
        o.receiveShadow = false;
        o.renderOrder = 3;
      }
    });
    for (const o of toRemove) o.parent?.remove(o);
    return clone;
  }

  // ---------------------------------------------------------------- toilet
  private buildToilet(): void {
    const g = new THREE.Group();
    this.toiletGroup = g;
    this.toiletMats = [
      this.std(0xf7fafc, 0.13, 0.05), // body
      this.std(0xc9d6e2, 0.2, 0.08),  // shade
      this.std(0xeef4f9, 0.16, 0.05), // seat/lid
    ];
    const [body, shade, seat] = this.toiletMats;

    // Tank.
    const tank = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.08, 0.72), body);
    tank.position.set(0.82, 1.28, 0);
    tank.castShadow = true;
    g.add(tank);
    const tankSide = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.0, 0.76), shade);
    tankSide.position.set(1.12, 1.24, 0);
    g.add(tankSide);
    const tankLid = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.16, 0.84), seat);
    tankLid.position.set(0.82, 1.88, 0);
    tankLid.castShadow = true;
    g.add(tankLid);
    const button = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.05, 20), this.std(0xc0ccd6, 0.15, 0.9));
    button.position.set(0.82, 1.98, 0);
    g.add(button);
    // Dual-flush split button + bevel strip on the tank lid.
    const buttonSplit = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.055, 0.2), shade);
    buttonSplit.position.set(0.82, 1.985, 0);
    g.add(buttonSplit);
    const lidBevel = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.05, 0.76), body);
    lidBevel.position.set(0.82, 1.78, 0);
    g.add(lidBevel);
    // Side flush handle lever.
    const flushBase = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.05, 14), this.std(0xc0ccd6, 0.15, 0.9));
    flushBase.rotation.x = Math.PI / 2;
    flushBase.position.set(0.62, 1.62, 0.38);
    g.add(flushBase);
    const flushLever = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.045, 0.05), this.std(0xc0ccd6, 0.15, 0.9));
    flushLever.position.set(0.5, 1.6, 0.42);
    flushLever.rotation.z = -0.16;
    g.add(flushLever);
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.42, 16), shade);
    pipe.position.set(0.58, 0.72, 0);
    g.add(pipe);
    // Water supply line + shutoff valve behind the tank.
    const supply = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.85, 12), this.std(0x9fb4c4, 0.25, 0.85));
    supply.position.set(1.06, 0.45, -0.28);
    g.add(supply);
    const valve = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.028, 10, 22), this.std(0xd62828, 0.4, 0.3));
    valve.position.set(1.06, 0.32, -0.2);
    valve.rotation.x = 0.5;
    g.add(valve);
    // Base flange + floor bolts.
    const flange = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.56, 0.07, 28), shade);
    flange.scale.set(1.15, 1, 0.85);
    flange.position.set(0.08, 0.035, 0);
    g.add(flange);
    for (const bx of [-0.32, 0.48]) {
      const bolt = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 10), this.std(0x8a97a8, 0.25, 0.85));
      bolt.position.set(bx, 0.08, 0.3);
      g.add(bolt);
    }

    // Pedestal.
    const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.46, 0.52, 24), body);
    pedestal.scale.set(1.15, 1, 0.85);
    pedestal.position.set(0.08, 0.26, 0);
    pedestal.castShadow = true;
    g.add(pedestal);

    // Bowl (lathe profile, glossy).
    const pts: any[] = [];
    const profile: Array<[number, number]> = [
      [0.16, 0.34], [0.4, 0.4], [0.58, 0.52], [0.66, 0.66], [0.64, 0.74],
    ];
    for (const [r, y] of profile) pts.push(new THREE.Vector2(r, y));
    const bowl = new THREE.Mesh(new THREE.LatheGeometry(pts, 36), body);
    bowl.scale.set(1, 1, 0.8);
    bowl.castShadow = true;
    g.add(bowl);

    // Seat ring + water.
    this.seatMesh = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.105, 16, 44), seat);
    this.seatMesh.name = "seat";
    this.seatMesh.rotation.x = Math.PI / 2;
    this.seatMesh.scale.set(1.18, 0.88, 0.55);
    this.seatMesh.position.y = 0.76;
    this.seatMesh.castShadow = true;
    g.add(this.seatMesh);
    const inner = new THREE.Mesh(new THREE.CircleGeometry(0.47, 36), this.std(0x5b7d94, 0.3, 0.05));
    inner.rotation.x = -Math.PI / 2;
    inner.scale.set(1.15, 0.85, 1);
    inner.position.y = 0.735;
    g.add(inner);
    // Bowl water: reflective shader surface — window streak, fresnel
    // edge, and expanding ripple rings when the stream splashes in.
    this.waterMat = new THREE.ShaderMaterial({
      transparent: true,
      uniforms: {
        uTime: { value: 0 },
        uRippleStart: { value: -10 },
        uDeep: { value: new THREE.Color(0x1a6a94) },
        uShallow: { value: new THREE.Color(0x7fd4f7) },
        uGlow: { value: new THREE.Color(0xd8f4ff) },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }`,
      fragmentShader: `
        uniform float uTime; uniform float uRippleStart;
        uniform vec3 uDeep; uniform vec3 uShallow; uniform vec3 uGlow;
        varying vec2 vUv;
        void main() {
          vec2 c = vUv - 0.5;
          float r = length(c) * 2.0;
          vec3 col = mix(uShallow, uDeep, smoothstep(0.15, 1.0, r));
          // Reflected window streak.
          float streak = exp(-pow((c.x + 0.16) * 5.5, 2.0)) * (0.55 + 0.2 * sin(uTime * 2.1 + c.y * 22.0));
          col += uGlow * streak * 0.5;
          // Fresnel-ish bright rim.
          col += uGlow * smoothstep(0.78, 1.0, r) * 0.35;
          // Splash ripple rings.
          float age = uTime - uRippleStart;
          float ripple = sin(r * 34.0 - age * 22.0) * exp(-r * 2.4) * exp(-age * 2.6) * step(0.0, age);
          col += uGlow * max(ripple, 0.0) * 0.55;
          // Gentle idle shimmer.
          col += uGlow * 0.05 * sin(uTime * 1.6 + r * 18.0);
          gl_FragColor = vec4(col, 0.96);
        }`,
    });
    this.waterMesh = new THREE.Mesh(new THREE.CircleGeometry(0.42, 36), this.waterMat);
    this.waterMesh.name = "water";
    this.waterMesh.rotation.x = -Math.PI / 2;
    this.waterMesh.scale.set(1.15, 0.85, 1);
    this.waterMesh.position.y = 0.745;
    g.add(this.waterMesh);

    // Lid on a hinge pivot (opens/closes in 3D).
    this.lidPivot = new THREE.Group();
    this.lidPivot.name = "lidPivot";
    this.lidPivot.position.set(0.56, 0.8, 0);
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.07, 40), seat);
    lid.scale.set(1.12, 1, 0.84);
    lid.position.x = -0.56;
    lid.castShadow = true;
    this.lidPivot.add(lid);
    const lidTop = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.03, 40), body);
    lidTop.scale.set(1.12, 1, 0.84);
    lidTop.position.set(-0.56, 0.05, 0);
    this.lidPivot.add(lidTop);
    g.add(this.lidPivot);
    for (const z of [-0.24, 0.24]) {
      const hinge = new THREE.Mesh(new THREE.SphereGeometry(0.07, 14, 12), this.std(0x93a9bd, 0.2, 0.7));
      hinge.position.set(0.56, 0.8, z);
      g.add(hinge);
    }

    // Soft glow under boss toilets (toggled by style).
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({
      map: this.glowTex, color: 0xffd94d, transparent: true, opacity: 0,
      blending: THREE.AdditiveBlending, depthWrite: false,
    }));
    glow.scale.set(3.2, 2.2, 1);
    glow.position.set(0.2, 0.9, -0.4);
    glow.name = "bossGlow";
    g.add(glow);

    this.scene.add(g);
    // Wet-floor planar reflection of the toilet.
    this.toiletReflection = this.makeReflection(g);
    this.toiletReflection.name = "toiletReflection";
    this.reflectionGroup.add(this.toiletReflection);
  }

  private applyToiletStyle(level: LevelDef): void {
    const metal = level.metal ?? "porcelain";
    const styles = {
      porcelain: { body: 0xf7fafc, shade: 0xc9d6e2, seat: 0xeef4f9, rough: 0.13, metalness: 0.05, glow: 0 },
      silver: { body: 0xe8edf2, shade: 0xaebbc9, seat: 0xdde6ee, rough: 0.18, metalness: 0.85, glow: 0.35 },
      golden: { body: 0xffd94d, shade: 0xe8a91c, seat: 0xffe066, rough: 0.22, metalness: 0.92, glow: 0.65 },
    }[metal];
    const [body, shade, seat] = this.toiletMats;
    body.color.setHex(styles.body); body.roughness = styles.rough; body.metalness = styles.metalness;
    shade.color.setHex(styles.shade); shade.metalness = styles.metalness;
    seat.color.setHex(styles.seat); seat.metalness = styles.metalness;
    const glow = this.toiletGroup.getObjectByName("bossGlow");
    if (glow) glow.material.opacity = styles.glow;
    const bs = level.bowlScale ?? 1;
    this.seatMesh.scale.set(1.18 * (0.55 + bs * 0.45), 0.88, 0.55);
    this.waterMesh.scale.set(1.15 * bs, 0.85 * bs, 1);
  }

  // ------------------------------------------------------------------- cat
  private buildCat(): void {
    const g = new THREE.Group();
    const orange = this.std(0xf2a54a, 0.6, 0);
    const cream = this.std(0xfbd9a8, 0.65, 0);
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.34, 24, 20), orange);
    body.scale.set(1, 0.92, 0.88);
    body.position.y = 0.3;
    body.castShadow = true;
    g.add(body);
    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.24, 20, 16), cream);
    belly.position.set(-0.08, 0.24, 0.16);
    g.add(belly);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.27, 24, 20), orange);
    head.position.set(0, 0.78, 0.04);
    head.castShadow = true;
    g.add(head);
    for (const side of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.22, 4), orange);
      ear.position.set(side * 0.17, 1.04, 0.02);
      ear.rotation.z = side * -0.25;
      g.add(ear);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 10), this.std(0x22301f, 0.3, 0));
      eye.position.set(side * 0.11, 0.82, 0.28);
      g.add(eye);
      const paw = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 12), orange);
      paw.scale.set(1.15, 0.55, 1);
      paw.position.set(side * 0.16, 0.05, 0.24);
      g.add(paw);
    }
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.05, 4), this.std(0xe56b8a, 0.5, 0));
    nose.rotation.x = Math.PI / 2;
    nose.position.set(0, 0.72, 0.3);
    g.add(nose);
    const tail = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.07, 10, 24, Math.PI * 1.15), orange);
    tail.position.set(0.3, 0.22, -0.05);
    tail.rotation.set(0.4, 0.5, 1.9);
    tail.name = "tail";
    g.add(tail);
    g.scale.setScalar(0.78);
    this.catGroup = g;
    this.scene.add(g);
    this.catReflection = this.makeReflection(g);
    this.catReflection.name = "catReflection";
    this.reflectionGroup.add(this.catReflection);
  }

  // -------------------------------------------------------------- particles
  private makePoints(count: number, size: number, color: number, opacity: number): any {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(count * 3), 3));
    const mat = new THREE.PointsMaterial({
      size, map: this.glowTex, color, transparent: true, opacity,
      depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true,
    });
    const points = new THREE.Points(geo, mat);
    points.frustumCulled = false;
    this.scene.add(points);
    return points;
  }

  private buildParticles(): void {
    this.streamPoints = this.makePoints(420, 0.105, 0xffd94d, 0.95);
    this.splashPoints = this.makePoints(320, 0.07, 0xffe89a, 0.9);
    // Dust motes concentrated inside the window light shafts: a diagonal
    // band from the window down to the floor.
    this.dustPoints = this.makePoints(190, 0.038, 0xfff6d8, 0.55);
    const pos = this.dustPoints.geometry.attributes.position;
    for (let i = 0; i < 190; i++) {
      const f = Math.random(); // along the shaft
      const spread = (Math.random() - 0.5) * 1.5;
      pos.setXYZ(
        i,
        -1.9 + f * 2.6 + spread * 0.7,
        1.9 - f * 3.7 + spread * 0.35,
        -1.25 + Math.random() * 1.5
      );
    }
    pos.needsUpdate = true;
    // Steam wisps rising near the sink / shower corner.
    this.steamPoints = this.makePoints(70, 0.55, 0xeaf4fa, 0.10);
    this.steamPoints.material.blending = THREE.NormalBlending;
    const spos = this.steamPoints.geometry.attributes.position;
    for (let i = 0; i < 70; i++) {
      spos.setXYZ(i, -4.5 + Math.random() * 2.4, -1.9 + Math.random() * 4.2, -1.1 + Math.random() * 0.9);
    }
    spos.needsUpdate = true;
    // Occasional indoor drip from the ceiling pipe.
    this.dripMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.035, 12, 10),
      new THREE.MeshStandardMaterial({ color: 0x9fdcf5, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.9 })
    );
    this.dripMesh.scale.y = 1.6;
    this.dripMesh.visible = false;
    this.scene.add(this.dripMesh);
  }

  private fillPoints(points: any, items: Array<{ x: number; y: number }>): void {
    const attr = points.geometry.attributes.position;
    const n = Math.min(items.length, attr.count);
    for (let i = 0; i < n; i++) {
      attr.setXYZ(i, wx(items[i].x), wy(items[i].y), 0.12);
    }
    points.geometry.setDrawRange(0, n);
    attr.needsUpdate = true;
  }

  // ----------------------------------------------------------------- update
  update(timeMs: number, state: Scene3DState): void {
    if (!this.renderer || !this.level) return;
    if ((this.frame++ & 31) === 0) this.resize();
    this.autoQuality(timeMs);
    const t = timeMs / 1000;

    // Toilet position + lid (position already spring-smoothed by the
    // scene: suspension bounce/drift on moving & lift toilets).
    this.toiletGroup.position.set(wx(state.toiletX), wy(state.toiletY), 0);
    this.lidPivot.rotation.z = -1.84 * Math.max(0, Math.min(1, state.lidOpen));
    if (this.waterMesh) {
      const s = 1 + Math.sin(timeMs / 420) * 0.02;
      const bs = this.level.bowlScale ?? 1;
      this.waterMesh.scale.set(1.15 * bs * s, 0.85 * bs * s, 1);
    }
    if (this.waterMat) this.waterMat.uniforms.uTime.value = t;
    if (this.sheenMat) this.sheenMat.uniforms.uTime.value = t;

    // Outdoor target follows the same sprung position; cover plank
    // swings with the lid cycle; boat bobbing comes from the spring.
    if (this.outdoor && this.targetGroup) {
      this.targetGroup.position.set(wx(state.toiletX), wy(state.toiletY), 0);
      if (this.level.bg === "nodir") {
        this.targetGroup.rotation.z = Math.sin(t * 1.4) * 0.035;
        this.targetGroup.position.y += Math.sin(t * 1.9) * 0.03;
      }
      if (this.targetCover) {
        this.targetCover.rotation.x = -Math.max(0, Math.min(1, state.lidOpen)) * 1.85;
        this.targetCover.visible = !!this.level.lidCycleSec;
      }
      const targetRefl = (this as any).targetReflection;
      if (targetRefl) {
        targetRefl.position.copy(this.targetGroup.position);
        targetRefl.rotation.z = this.targetGroup.rotation.z;
      }
    }
    if (this.goatHead) {
      this.goatHead.rotation.z = -0.55 + Math.sin(t * 0.9) * 0.38; // grazing bob
    }

    // Sync planar reflections + contact shadow with the real toilet.
    if (this.toiletReflection) {
      this.toiletReflection.position.copy(this.toiletGroup.position);
      const rLid = this.toiletReflection.getObjectByName("lidPivot");
      if (rLid) rLid.rotation.z = this.lidPivot.rotation.z;
      const rSeat = this.toiletReflection.getObjectByName("seat");
      if (rSeat && this.seatMesh) rSeat.scale.copy(this.seatMesh.scale);
      const rWater = this.toiletReflection.getObjectByName("water");
      if (rWater && this.waterMesh) rWater.scale.copy(this.waterMesh.scale);
    }
    if (this.toiletContact) {
      const lift = Math.max(0, FLOOR_Y - state.toiletY) / 100;
      this.toiletContact.position.x = wx(state.toiletX) + 0.25;
      const cs = 1 + lift * 0.35;
      this.toiletContact.scale.set(cs, cs, 1);
      this.toiletContact.material.opacity = Math.max(0.25, 0.6 - lift * 0.5);
    }

    // Cat (+ its floor reflection).
    if (state.cat && state.cat.visible) {
      this.catGroup.visible = true;
      this.catGroup.position.set(wx(state.cat.x), wy(state.cat.y), 0.15);
      this.catGroup.rotation.z = -state.cat.rotation;
      const tail = this.catGroup.getObjectByName("tail");
      if (tail) tail.rotation.z = 1.9 + Math.sin(timeMs / (state.cat.startled ? 60 : 260)) * 0.35;
      if (this.catReflection) {
        this.catReflection.visible = true;
        this.catReflection.position.copy(this.catGroup.position);
        this.catReflection.rotation.z = this.catGroup.rotation.z;
      }
    } else {
      this.catGroup.visible = false;
      if (this.catReflection) this.catReflection.visible = false;
    }

    // Splash ripples: new splashes near the bowl ripple the water,
    // splashes on the floor ripple the wet sheen.
    if (state.splashes.length > this.lastSplashCount && state.splashes.length > 0) {
      const s = state.splashes[state.splashes.length - 1];
      if (Math.abs(s.x - state.toiletX) < 70 && s.y < FLOOR_Y - 40) {
        if (this.waterMat) this.waterMat.uniforms.uRippleStart.value = t;
      } else if (s.y > FLOOR_Y - 30 && this.sheenMat) {
        this.sheenMat.uniforms.uRipplePos.value.set(wx(s.x), 0.12);
        this.sheenMat.uniforms.uRippleStart.value = t;
      }
    }
    this.lastSplashCount = state.splashes.length;

    // PERFECT flash bloom at the bowl.
    if (this.flashSprite) {
      this.flashSprite.position.set(wx(state.toiletX), wy(state.toiletY) + 1.0, 0.6);
      this.flashSprite.material.opacity = Math.max(0, Math.min(1, state.flash)) * 0.9;
      const fs = 3.0 + state.flash * 1.6;
      this.flashSprite.scale.set(fs, fs, 1);
    }

    // Neon emissive pulse.
    this.neonMats.forEach((m: any, i: number) => {
      const pulse = 0.82 + Math.sin(t * 2.4 + i * 1.9) * 0.18;
      m.color.setHSL(i % 2 ? 0.52 : 0.92, 1, 0.45 + pulse * 0.18);
    });

    // Fan blades + wind streaks are Phaser-side; blades spin here.
    if (this.fanBlades && this.level.wind) {
      this.fanBlades.rotation.z += (this.level.wind < 0 ? -1 : 1) * 0.55;
    }

    // Door knock shake.
    if (this.doorMesh) {
      const jitter = state.knockPulse > 0 ? Math.sin(timeMs / 28) * 0.02 * state.knockPulse : 0;
      this.doorMesh.position.x = 4.62 + jitter;
    }

    // Stream + splash as real 3D particle arcs.
    this.fillPoints(this.streamPoints, state.droplets.map((d) => d.pos));
    this.fillPoints(this.splashPoints, state.splashes);

    // Dust drift inside the shafts + shaft pulse.
    const dust = this.dustPoints.geometry.attributes.position;
    for (let i = 0; i < dust.count; i++) {
      let y = dust.getY(i) - 0.0016;
      let x = dust.getX(i) + 0.0011 + Math.sin(timeMs / 1600 + i) * 0.0009;
      if (y < -1.9 || x > 1.4) { y = 1.9 - Math.random() * 0.6; x = -2.2 + Math.random() * 1.2; }
      dust.setY(i, y);
      dust.setX(i, x);
    }
    dust.needsUpdate = true;
    const rayBase = this.rainy ? 0.06 : 0.16;
    this.rayMats.forEach((m: any, i: number) => {
      m.opacity = rayBase + Math.sin(timeMs / 900 + i * 1.7) * 0.045;
    });

    // Steam: slow rising wisps, denser in rainy/neon worlds.
    if (this.steamPoints && this.steamPoints.visible) {
      this.steamPoints.material.opacity = 0.05 + GRADES[this.level.bg].steam * 0.11;
      const sp = this.steamPoints.geometry.attributes.position;
      for (let i = 0; i < sp.count; i++) {
        let y = sp.getY(i) + 0.0045;
        if (y > 2.7) y = -1.9;
        sp.setY(i, y);
        sp.setX(i, sp.getX(i) + Math.sin(timeMs / 2100 + i * 1.3) * 0.0016);
      }
      sp.needsUpdate = true;
    }

    // Rain streaks (window pane indoors, whole scene outdoors) +
    // glass droplets crawling.
    if (this.rainPoints) {
      const rp = this.rainPoints.geometry.attributes.position;
      const floorY = wy(FLOOR_Y);
      for (let i = 0; i < rp.count; i++) {
        let y = rp.getY(i) - 0.055;
        let x = rp.getX(i) - 0.006;
        if (this.outdoor) {
          if (y < floorY + 0.05) { y = floorY + 5.1; x = -5.6 + Math.random() * 11.2; }
        } else if (y < 0.4) { y = 2.14; x = -2.58 + Math.random() * 2.46; }
        rp.setY(i, y);
        rp.setX(i, x);
      }
      rp.needsUpdate = true;
    }
    if (this.glassPoints) {
      const gp = this.glassPoints.geometry.attributes.position;
      for (let i = 0; i < gp.count; i++) {
        // Most droplets cling; a few slide down in little runs.
        const slide = (i % 7 === 0) ? 0.004 : 0.00035;
        let y = gp.getY(i) - slide;
        if (y < 0.45) y = 2.1;
        gp.setY(i, y);
      }
      gp.needsUpdate = true;
    }

    // Indoor drip: falls from the wall pipe, ripples the wet floor.
    const drip = this.dripState;
    if (!drip.falling && timeMs > drip.nextAt) {
      drip.falling = true;
      drip.y = wy(FLOOR_Y) + 0.3;
      drip.x = 2.4 + Math.random() * 1.6;
      this.dripMesh.visible = true;
    }
    if (drip.falling) {
      drip.y -= 0.045;
      this.dripMesh.position.set(drip.x, drip.y, -1.42);
      if (drip.y <= wy(FLOOR_Y) + 0.03) {
        drip.falling = false;
        drip.nextAt = timeMs + (this.rainy ? 1400 : 4200) + Math.random() * 2600;
        this.dripMesh.visible = false;
        if (this.sheenMat) {
          this.sheenMat.uniforms.uRipplePos.value.set(drip.x, -1.35);
          this.sheenMat.uniforms.uRippleStart.value = t;
        }
      }
    }

    // Gentle camera parallax (aiming shifts the view a touch).
    const sway = Math.sin(timeMs / 4200) * 0.03;
    this.camera.position.x = sway + state.cameraShift;
    this.camera.position.y = Math.sin(timeMs / 5200) * 0.02;
    this.camera.lookAt(0, 0, 0);

    this.renderer.render(this.scene, this.camera);
  }
}

export const bathroom3d = new Bathroom3D();

/**
 * Stream physics — pure maths, no Phaser.
 *
 * The stream is a set of droplets launched from the hero with an initial
 * velocity (angle + power). Each droplet flies under gravity plus an
 * optional horizontal wind acceleration (the fan levels). Collision is
 * resolved by the scene against the toilet bowl, lid, obstacles and floor.
 *
 * Keeping this framework-free means the same simulation can be ported to
 * Java/libGDX for Android without touching the maths.
 *
 * Tuning: gravity 1100 px/s², medium power ≈ 620 px/s at 40° lands in
 * the level-1 bowl (~385 px away, rim slightly below launch height).
 */

export const GRAVITY = 1100; // px/s²

export interface Vec {
  x: number;
  y: number;
}

export interface Droplet {
  pos: Vec;
  vel: Vec;
  /** Seconds since launch. */
  age: number;
  alive: boolean;
  /** Droplet radius, px (slight variation for a dotted-stream look). */
  r: number;
}

/** Launch velocity for an aim angle (degrees above horizontal) + speed. */
export function launchVelocity(angleDeg: number, speed: number): Vec {
  const rad = (angleDeg * Math.PI) / 180;
  return { x: Math.cos(rad) * speed, y: -Math.sin(rad) * speed };
}

/**
 * Advance one droplet by dt seconds.
 * Semi-implicit Euler at 60 fps is plenty for a cartoon stream.
 * On top of gravity + fan wind, droplets DRIFT: a whisper of air drag
 * plus small turbulent wander that grows with age, so the stream
 * breaks up and dances like real water instead of a rigid dotted line.
 * (Kept tiny — aim preview and level solvability are unaffected.)
 */
export function stepDroplet(d: Droplet, dt: number, windAccel: number): void {
  const drag = Math.max(0, 1 - 0.055 * dt);
  d.vel.x *= drag;
  d.vel.y *= Math.max(0, 1 - 0.02 * dt);
  const wander = Math.min(1, d.age * 2.2);
  const driftX = Math.sin(d.age * 16.7 + d.pos.y * 0.045) * 30 * wander;
  const driftY = Math.cos(d.age * 13.1 + d.pos.x * 0.04) * 14 * wander;
  d.vel.x += (windAccel + driftX) * dt;
  d.vel.y += (GRAVITY + driftY) * dt;
  d.pos.x += d.vel.x * dt;
  d.pos.y += d.vel.y * dt;
  d.age += dt;
}

/**
 * Analytic trajectory points (used for the dotted aim preview).
 * Returns points every `stepSec` up to `durationSec`, stopping early
 * if a point drops below `floorY`.
 */
export function trajectoryPoints(
  origin: Vec,
  angleDeg: number,
  speed: number,
  windAccel: number,
  durationSec: number,
  stepSec: number,
  floorY: number
): Vec[] {
  const v = launchVelocity(angleDeg, speed);
  const pts: Vec[] = [];
  for (let t = stepSec; t <= durationSec; t += stepSec) {
    const x = origin.x + v.x * t + 0.5 * windAccel * t * t;
    const y = origin.y + v.y * t + 0.5 * GRAVITY * t * t;
    if (y > floorY) break;
    pts.push({ x, y });
  }
  return pts;
}

/** Is a point inside an axis-aligned rect? */
export function inRect(p: Vec, rx: number, ry: number, rw: number, rh: number): boolean {
  return p.x >= rx && p.x <= rx + rw && p.y >= ry && p.y <= ry + rh;
}

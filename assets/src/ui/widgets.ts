/**
 * Shared UI widgets — chunky cartoon buttons, star ratings and the
 * speech bubble the hero reacts in.
 */

import { FONT_BODY, FONT_DISPLAY } from "../game/config";
import { sfx } from "../game/audio";

type Scene = any;
type G = any;

/**
 * Shrink a text object's font until it fits maxWidth (design px).
 * Guarantees no label ever overflows its bar/button/screen edge,
 * whatever font actually loaded on the device.
 */
export function fitText(text: any, maxWidth: number, minSize = 12): any {
  let size = parseInt(text.style.fontSize, 10) || 16;
  while (text.width > maxWidth && size > minSize) {
    size -= 1;
    text.setFontSize(size);
  }
  return text;
}

export interface ButtonOptions {
  fill?: number;
  fillHover?: number;
  textColor?: string;
  fontSize?: number;
  depth?: number;
}

/** A rounded, glossy, pressable button. Returns its container. */
export function makeButton(
  scene: Scene,
  x: number,
  y: number,
  w: number,
  h: number,
  label: string,
  onClick: () => void,
  opts: ButtonOptions = {}
): any {
  const fill = opts.fill ?? 0xffb703;
  const fillHover = opts.fillHover ?? 0xffc93c;
  const container = scene.add.container(x, y).setDepth(opts.depth ?? 50);
  const g = scene.add.graphics();
  const text = scene.add
    .text(0, 0, label, {
      fontFamily: FONT_DISPLAY, resolution: 2,
      fontSize: `${opts.fontSize ?? 26}px`,
      color: opts.textColor ?? "#3a2403",
      fontStyle: "800",
      shadow: { offsetX: 0, offsetY: 2, color: "rgba(0,0,0,0.28)", blur: 0, fill: true },
    })
    .setOrigin(0.5);
  fitText(text, w - 26, 12);

  const draw = (color: number, pressed: boolean) => {
    g.clear();
    g.fillStyle(0x000000, 0.25);
    g.fillRoundedRect(-w / 2, -h / 2 + (pressed ? 2 : 6), w, h, h / 2);
    g.fillStyle(color, 1);
    g.fillRoundedRect(-w / 2, -h / 2 + (pressed ? 3 : 0), w, h, h / 2);
    g.fillStyle(0xffffff, 0.35);
    g.fillRoundedRect(-w / 2 + 8, -h / 2 + (pressed ? 7 : 4), w - 16, h / 2 - 6, h / 4);
    text.y = pressed ? 3 : 0;
  };
  draw(fill, false);

  const hit = scene.add.zone(0, 0, w, h).setInteractive({ useHandCursor: true });
  hit.on("pointerover", () => draw(fillHover, false));
  hit.on("pointerout", () => draw(fill, false));
  hit.on("pointerdown", () => {
    sfx.unlock();
    draw(fillHover, true);
  });
  hit.on("pointerup", () => {
    draw(fillHover, false);
    sfx.click();
    onClick();
  });

  container.add([g, text, hit]);
  return container;
}

/** Draw `count` stars centred on (x, y); `filled` of them are gold. */
export function drawStars(g: G, x: number, y: number, size: number, filled: number, count = 3): void {
  const gap = size * 2.25;
  for (let i = 0; i < count; i++) {
    const cx = x + (i - (count - 1) / 2) * gap;
    starPath(g, cx, y, size, i < filled ? 0xffc93c : 0x9fb4c6, i < filled ? 0xd98a06 : 0x71869c);
  }
}

export function starPath(g: G, cx: number, cy: number, r: number, fill: number, edge: number): void {
  const pts: Array<{ x: number; y: number }> = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rad = i % 2 === 0 ? r : r * 0.48;
    pts.push({ x: cx + Math.cos(a) * rad, y: cy + Math.sin(a) * rad });
  }
  g.fillStyle(edge, 1);
  g.fillPoints(pts.map((p) => ({ x: p.x, y: p.y + r * 0.14 })), true);
  g.fillStyle(fill, 1);
  g.fillPoints(pts, true);
  g.fillStyle(0xffffff, 0.45);
  g.fillCircle(cx - r * 0.28, cy - r * 0.34, r * 0.2);
}

/** White rounded speech bubble with a tail pointing down-left. */
export class SpeechBubble {
  private container: any;
  private text: any;
  private g: G;
  private hideAt = 0;

  constructor(scene: Scene, x: number, y: number, depth = 60) {
    this.container = scene.add.container(x, y).setDepth(depth).setAlpha(0);
    this.g = scene.add.graphics();
    this.text = scene.add
      .text(0, 0, "", {
        fontFamily: FONT_BODY, resolution: 2,
        fontSize: "21px",
        color: "#26303c",
        fontStyle: "600",
        align: "center",
        wordWrap: { width: 250 },
      })
      .setOrigin(0.5);
    this.container.add([this.g, this.text]);
  }

  say(message: string, nowMs: number, holdMs = 2400): void {
    this.text.setText(message);
    const w = Math.min(292, this.text.width + 36);
    const h = this.text.height + 26;
    this.g.clear();
    this.g.fillStyle(0x000000, 0.18);
    this.g.fillRoundedRect(-w / 2, -h / 2 + 5, w, h, 18);
    this.g.fillStyle(0xffffff, 0.97);
    this.g.fillRoundedRect(-w / 2, -h / 2, w, h, 18);
    this.g.fillTriangle(-w / 2 + 26, h / 2 - 4, -w / 2 + 58, h / 2 - 4, -w / 2 + 18, h / 2 + 24);
    this.hideAt = nowMs + holdMs;
    this.container.setAlpha(1).setScale(0.7);
    // Pop-in via the scene tween manager.
    const scene = this.container.scene;
    scene.tweens.add({ targets: this.container, scale: 1, duration: 180, ease: "Back.easeOut" });
  }

  update(nowMs: number): void {
    if (this.container.alpha > 0 && nowMs > this.hideAt) {
      this.container.setAlpha(Math.max(0, this.container.alpha - 0.06));
    }
  }
}

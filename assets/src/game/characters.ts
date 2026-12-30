/**
 * The two playable heroes, based on the approved CGPA Bachao! character
 * model. Exactly two characters — no others.
 *
 *   Mursalin — Backbencher: curly black hair, light blue shirt, loose navy
 *              tie, grey pants, white sneakers. Perk: steadier aim.
 *   Rifat    — Last Night Porua: curly black hair, black hoodie with
 *              orange inner lining, grey cargo pants, white sneakers.
 *              Perk: pressure meter rises slower.
 */

import type { CharacterId } from "./config";

export interface CharacterDef {
  id: CharacterId;
  name: string;
  title: string;
  perkLabel: string;
  /** Multiplier on aim wobble (lower = steadier). */
  wobbleMul: number;
  /** Multiplier on pressure rise rate (lower = calmer). */
  pressureMul: number;
  skin: number;
  skinShade: number;
  hair: number;
  lines: {
    start: string[];
    miss: string[];
    close: string[];
    hit: string[];
    perfect: string[];
    pressureMax: string[];
    bucket: string[];
    lid: string[];
  };
}

export const CHARACTERS: Record<CharacterId, CharacterDef> = {
  mursalin: {
    id: "mursalin",
    name: "Mursalin",
    title: "Backbencher",
    perkLabel: "Steady aim — kom wobble",
    wobbleMul: 0.45,
    pressureMul: 1.0,
    skin: 0xe8a87c,
    skinShade: 0xc97f52,
    hair: 0x1c1a24,
    lines: {
      start: ["Backbench theke soja washroom!", "Ami ready. Aim lock koro!"],
      miss: [
        "Arey bhai, floor ta ki dosh korlo!",
        "Ektu beshi power!",
        "Haire, aim ta ghure gelo!",
        "Floor e porlo... hostel er floor!",
      ],
      close: ["Close chilo!", "Uff, ek inch er jonno!", "Pray hoye gesilo!"],
      hit: ["Alhamdulillah, bacha gelo!", "Hoise hoise! Backbencher power!"],
      perfect: ["PERFECT! Center e ekdom!", "A+ aim! Sir dekhle khushi hoto!"],
      pressureMax: ["Arey arey arey! Thakte parchi na!", "Pa kapche, nach shuru!"],
      bucket: ["Bucket e porlo! Oita to pani r bucket chilo!"],
      lid: ["Lid bondho chilo bhai!", "Lid ta dhoka dilo!"],
    },
  },
  rifat: {
    id: "rifat",
    name: "Rifat",
    title: "Last Night Porua",
    perkLabel: "Cool head — pressure dhire bare",
    wobbleMul: 1.0,
    pressureMul: 0.78,
    skin: 0xdda075,
    skinShade: 0xbd7a4e,
    hair: 0x14121c,
    lines: {
      start: ["Sara raat porechi, ekhon pressure!", "Last night porua, last moment hero!"],
      miss: [
        "Arey bhai, floor ta ki dosh korlo!",
        "Syllabus er baire chole gelo!",
        "Ektu kom power hoise!",
        "Revision dorkar chilo aim e!",
      ],
      close: ["Close chilo!", "Grace marks pabo naki?", "Ek number er jonno miss!"],
      hit: ["Alhamdulillah, bacha gelo!", "Pass kore gelam!"],
      perfect: ["PERFECT! Full marks!", "Topper der moto aim!"],
      pressureMax: ["Exam hall er moto pressure!", "Nach chara upay nai!"],
      bucket: ["Bucket full marks pelo, ami pelam na!"],
      lid: ["Lid ta question out of syllabus!"],
    },
  },
};

export function pickLine(lines: string[]): string {
  return lines[Math.floor(Math.random() * lines.length)];
}

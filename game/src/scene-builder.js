// scene-builder.js — seeded stall layout + the twin's sneaky changes.
// Same seed, same stall, every load: screenshots and autopilot stay stable.
// Differences are semantic (missing / added / recoloured / flipped /
// resized / swapped) and spread across the panel, hidden among lookalikes.

import { SCENES } from './palette-night-market.js';

export const PANEL_W = 596;
export const PANEL_H = 512;

function mulberry(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const ROWS = [
  { y: 96, n: 10, s: 40, hang: true },
  { y: 192, n: 12, s: 44 },
  { y: 284, n: 12, s: 44 },
  { y: 376, n: 12, s: 44 },
  { y: 466, n: 11, s: 50, ground: true },
];

const FLIP_OK = new Set(['cat', 'bird', 'fish', 'teapot', 'kite', 'key', 'fan']);
const KIND_LABEL = {
  missing: 'something vanished', added: 'something extra appeared',
  recolour: 'a colour changed', flip: 'it turned around',
  resize: 'it grew or shrank', swap: 'it swapped places with a cousin',
};

export function buildScene(sceneIdx) {
  const meta = SCENES[sceneIdx];
  const rnd = mulberry(meta.seed);
  const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
  const left = [];
  let id = 0;
  // One shelf slot stays empty on the left twin; the right twin fills it
  // (the "added" difference). A fair, readable gap among crowded shelves.
  const reserve = { row: 1 + Math.floor(rnd() * 3), i: 2 + Math.floor(rnd() * 8) };
  let gap = null;
  ROWS.forEach((row, ri) => {
    for (let i = 0; i < row.n; i++) {
      const x = 36 + (i * (PANEL_W - 72)) / (row.n - 1) + (rnd() - 0.5) * 10;
      if (ri === reserve.row && i === reserve.i) { gap = { x, y: row.y }; continue; }
      left.push({
        id: id++, type: pick(meta.types), x, y: row.y + (rnd() - 0.5) * 8,
        s: row.s * (0.9 + rnd() * 0.22), color: pick(meta.colors),
        variant: Math.floor(rnd() * 6), rot: (rnd() - 0.5) * 0.07, flip: false,
        hang: !!row.hang,
      });
    }
  });

  // Choose difference slots spread out: greedy farthest-point sampling.
  const pool = left.filter((e) => e.x > 44 && e.x < PANEL_W - 44);
  const chosen = [];
  let cursor = pool[Math.floor(rnd() * pool.length)];
  while (chosen.length < meta.diffs - 1) {
    chosen.push(cursor);
    let best = null, bestD = -1;
    for (const e of pool) {
      if (chosen.includes(e)) continue;
      const d = Math.min(...chosen.map((c) => Math.hypot(c.x - e.x, c.y - e.y))) + rnd() * 26;
      if (d > bestD) { bestD = d; best = e; }
    }
    cursor = best;
  }

  const kinds = ['missing', 'recolour', 'flip', 'resize', 'swap', 'recolour',
    'missing', 'flip', 'swap', 'resize', 'recolour', 'missing'];
  const right = left.map((e) => ({ ...e }));
  const diffs = [];
  chosen.forEach((el, i) => {
    let kind = kinds[i % kinds.length];
    if (kind === 'flip' && !FLIP_OK.has(el.type)) kind = 'recolour';
    const r = right.find((e) => e.id === el.id);
    if (kind === 'missing') r.hidden = true;
    else if (kind === 'recolour') {
      const others = meta.colors.filter((c) => c !== el.color);
      r.color = others[Math.floor(rnd() * others.length)];
    } else if (kind === 'flip') { r.flip = true; r.rot = -el.rot; }
    else if (kind === 'resize') r.s = el.s * (i % 2 ? 0.68 : 1.38);
    else if (kind === 'swap') {
      const others = meta.types.filter((t) => t !== el.type);
      r.type = others[Math.floor(rnd() * others.length)];
    }
    diffs.push({ id: diffs.length, x: el.x, y: el.y, kind, label: KIND_LABEL[kind], found: false });
  });

  // One "added" difference fills the reserved empty shelf slot.
  const added = {
    id: 900 + sceneIdx, type: pick(meta.types), x: gap.x, y: gap.y, s: 46,
    color: pick(meta.colors), variant: Math.floor(rnd() * 6), rot: 0, flip: false,
  };
  right.push(added);
  diffs.push({ id: diffs.length, x: gap.x, y: gap.y, kind: 'added', label: KIND_LABEL.added, found: false });

  // Background dressing counts as drawn elements too (bulbs + stars).
  const bulbs = [];
  for (let i = 0; i < 18; i++) bulbs.push({ x: 20 + i * ((PANEL_W - 40) / 17), y: 34 + Math.sin(i * 1.15) * 9 });
  const stars = [];
  for (let i = 0; i < 26; i++) stars.push({ x: rnd() * PANEL_W, y: rnd() * 120, r: 1 + rnd() * 1.8 });

  return {
    meta, left, right, diffs, bulbs, stars,
    elementCount: left.length + bulbs.length + stars.length,
  };
}

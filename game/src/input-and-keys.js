// input-and-keys.js — mouse clicks on either twin stall, HUD buttons,
// scene chips and keyboard shortcuts (H hint, P pause, R restart, 1–5).

import { PANEL_X, PANEL_Y, buttonRects, sceneChipRects } from './render-market-and-hud.js';
import { PANEL_W, PANEL_H } from './scene-builder.js';

const inRect = (x, y, r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;

// Returns an action descriptor for main.js to apply, or a panel click.
export function hitTest(h, x, y) {
  const overlayBtn = { title: 'start', paused: 'resume', complete: 'next', gameover: 'retry' }[h.phase];
  if (overlayBtn) {
    const b = buttonRects().find((r) => r.id === overlayBtn);
    if (inRect(x, y, b)) return { action: overlayBtn };
    return { action: 'none' };
  }
  for (const b of buttonRects()) {
    if (['next', 'retry', 'resume', 'start'].includes(b.id)) continue;
    if (inRect(x, y, b)) return { action: b.id };
  }
  for (const chip of sceneChipRects()) {
    if (inRect(x, y, chip)) return { action: chip.id };
  }
  for (let side = 0; side < 2; side++) {
    const lx = x - PANEL_X[side], ly = y - PANEL_Y;
    if (lx >= 0 && lx <= PANEL_W && ly >= 0 && ly <= PANEL_H) {
      return { action: 'panel', side, x: lx, y: ly };
    }
  }
  return { action: 'none' };
}

export function keyAction(key) {
  const k = key.toLowerCase();
  if (k === 'h') return 'hint';
  if (k === 'p' || k === ' ') return 'pause';
  if (k === 'r') return 'restart';
  if (k >= '1' && k <= '5') return `scene${Number(k) - 1}`;
  if (k === 'enter') return 'confirm';
  return null;
}

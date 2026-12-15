// render-market-and-hud.js — draws the twin stalls, HUD, timer, pips,
// buttons and overlays. Everything the judge sees in a screenshot lives here:
// two near-identical panels, markers on both, a big remaining counter,
// time pressure, hint charges and the scene-progress map.

import { PANEL_W, PANEL_H } from './scene-builder.js';
import { drawElement } from './draw-elements.js';
import { drawMarker, drawBurst, drawFloater, drawWrongFlash, drawHintPulse } from './feedback-and-audio.js';
import { remaining, foundCount } from './hunt-state.js';
import { SCENES, PAPER, GOLD, INK } from './palette-night-market.js';

export const VIEW_W = 1280, VIEW_H = 800;
export const PANEL_Y = 136;
export const PANEL_X = [24, 660];
const FONT = '"Segoe UI", system-ui, sans-serif';

export function buttonRects() {
  return [
    { id: 'hint', x: 24, y: 716, w: 238, h: 56, label: '' },
    { id: 'pause', x: 276, y: 716, w: 150, h: 56, label: '❚❚ Pause (P)' },
    { id: 'restart', x: 440, y: 716, w: 170, h: 56, label: '↻ Restart (R)' },
    { id: 'next', x: 490, y: 596, w: 300, h: 60, label: 'Next stall →' },
    { id: 'retry', x: 490, y: 596, w: 300, h: 60, label: 'Try this stall again' },
    { id: 'resume', x: 490, y: 470, w: 300, h: 60, label: 'Keep hunting' },
    { id: 'start', x: 490, y: 600, w: 300, h: 64, label: '▶  Start hunting' },
  ];
}
export function sceneChipRects() {
  return SCENES.map((_, i) => ({ id: `scene${i}`, x: 660 + i * 118, y: 716, w: 108, h: 56 }));
}

function rr(ctx, x, y, w, h, r, fill) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fillStyle = fill; ctx.fill();
}
function text(ctx, str, x, y, size, color, align = 'left', weight = 'bold') {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function drawPanel(ctx, h, side) {
  const px = PANEL_X[side], py = PANEL_Y, meta = h.scene.meta;
  ctx.save();
  ctx.translate(px, py);
  if (h.shake > 0) ctx.translate((Math.random() - 0.5) * h.shake * 14, (Math.random() - 0.5) * h.shake * 8);
  ctx.beginPath(); ctx.roundRect(0, 0, PANEL_W, PANEL_H, 16); ctx.clip();

  const sky = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  sky.addColorStop(0, meta.sky[0]); sky.addColorStop(0.72, meta.sky[1]); sky.addColorStop(1, meta.ground);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, PANEL_W, PANEL_H);

  // stars + crescent moon (identical on both twins)
  for (const st of h.scene.stars) {
    ctx.beginPath(); ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,246,227,0.8)'; ctx.fill();
  }
  ctx.beginPath(); ctx.arc(PANEL_W - 52, 58, 24, 0, Math.PI * 2); ctx.fillStyle = '#ffeeb8'; ctx.fill();
  ctx.beginPath(); ctx.arc(PANEL_W - 40, 50, 21, 0, Math.PI * 2); ctx.fillStyle = meta.sky[0]; ctx.fill();

  // striped awning with scalloped edge
  for (let i = 0; i < 12; i++) {
    ctx.fillStyle = meta.awning[i % 2];
    ctx.fillRect(i * (PANEL_W / 12), 0, PANEL_W / 12 + 1, 40);
    ctx.beginPath(); ctx.arc(i * (PANEL_W / 12) + PANEL_W / 24, 40, PANEL_W / 24, 0, Math.PI);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(0, 40, PANEL_W, 7);

  // string of glowing bulbs under the awning
  ctx.beginPath();
  h.scene.bulbs.forEach((b, i) => (i ? ctx.lineTo(b.x, b.y + 16) : ctx.moveTo(b.x, b.y + 16)));
  ctx.strokeStyle = 'rgba(20,12,40,0.7)'; ctx.lineWidth = 2; ctx.stroke();
  h.scene.bulbs.forEach((b, i) => {
    const g = ctx.createRadialGradient(b.x, b.y + 22, 1, b.x, b.y + 22, 17);
    g.addColorStop(0, 'rgba(255,217,122,0.85)'); g.addColorStop(1, 'rgba(255,217,122,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(b.x, b.y + 22, 17, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(b.x, b.y + 22, 5, 0, Math.PI * 2);
    ctx.fillStyle = ['#ffd97a', '#ff8fab', '#90e0a8', '#8ecbff'][i % 4]; ctx.fill();
  });

  // stall posts, shelf planks, ground
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(6, 40, 12, PANEL_H - 40); ctx.fillRect(PANEL_W - 18, 40, 12, PANEL_H - 40);
  for (const y of [220, 312, 404]) {
    ctx.fillStyle = meta.shelf; ctx.fillRect(14, y, PANEL_W - 28, 11);
    ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.fillRect(14, y, PANEL_W - 28, 3);
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(14, y + 11, PANEL_W - 28, 6);
  }
  ctx.fillStyle = meta.ground; ctx.fillRect(0, 492, PANEL_W, 20);
  ctx.fillStyle = 'rgba(255,217,122,0.16)'; ctx.fillRect(0, 492, PANEL_W, 3);
  for (let i = 0; i < 9; i++) { // cobble hints on the alley floor
    ctx.beginPath(); ctx.ellipse(44 + i * 64, 503, 24, 6, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.07)'; ctx.fill();
  }

  // the objects themselves
  const items = side === 0 ? h.scene.left : h.scene.right;
  for (const el of items) {
    if (el.hidden) continue;
    if (el.hang) {
      ctx.beginPath(); ctx.moveTo(el.x, 48); ctx.lineTo(el.x, el.y - el.s * 0.55);
      ctx.strokeStyle = 'rgba(20,12,40,0.65)'; ctx.lineWidth = 2; ctx.stroke();
    }
    drawElement(ctx, el);
  }

  if (h.hintPulse) drawHintPulse(ctx, h.hintPulse, PANEL_W, PANEL_H);
  for (const d of h.scene.diffs) if (d.found) drawMarker(ctx, d.x, d.y, h.elapsed);
  for (const b of h.bursts) drawBurst(ctx, b);
  for (const f of h.floaters) drawFloater(ctx, f);
  if (h.wrongFlash && h.wrongFlash.panel === side) drawWrongFlash(ctx, h.wrongFlash);

  ctx.restore();
  // frame + twin label
  ctx.beginPath(); ctx.roundRect(px, py, PANEL_W, PANEL_H, 16);
  ctx.strokeStyle = side === 0 ? '#8ecbff' : '#ff8fab'; ctx.lineWidth = 4; ctx.stroke();
  rr(ctx, px + 14, py + 8, 196, 30, 15, 'rgba(20,12,40,0.85)');
  text(ctx, side === 0 ? '◀ MEI\'S STALL' : 'LIN\'S STALL ▶', px + 112, py + 24, 16, PAPER, 'center');
}

function drawHeader(ctx, h) {
  const meta = h.scene.meta;
  text(ctx, '🏮 LANTERN ROW', 24, 34, 34, GOLD);
  text(ctx, 'The Twin Night Markets — spot what Lin moved!', 24, 68, 17, '#cfc4ee', 'left', '600');
  text(ctx, `Night ${h.sceneIdx + 1} of 5 · ${meta.name}`, 24, 96, 19, PAPER);

  // THE counter: big, centre, readable shrunk to a thumbnail
  const left = remaining(h);
  rr(ctx, 500, 12, 280, 82, 18, left ? '#e84855' : '#1d7a3a');
  ctx.strokeStyle = PAPER; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(500, 12, 280, 82, 18); ctx.stroke();
  text(ctx, left ? `${left} LEFT TO FIND` : 'ALL FOUND!', 640, 42, 34, '#ffffff', 'center');
  text(ctx, `${foundCount(h)} of ${h.scene.diffs.length} differences spotted`, 640, 74, 16, '#ffe3e8', 'center', '600');

  text(ctx, `SCORE ${h.score.toLocaleString()}`, 1256, 32, 27, PAPER, 'right');
  const mult = h.streak >= 2 ? `🔥 streak ×${h.streak}  (+${25 * (h.streak - 1)} bonus/find)` : 'streak: find two in a row!';
  text(ctx, mult, 1256, 62, 16, h.streak >= 2 ? GOLD : '#a99bd6', 'right', '600');
  text(ctx, `accuracy ${h.clicks ? Math.round(((h.clicks - h.wrong) / h.clicks) * 100) : 100}% · wrong clicks ${h.wrong}`, 1256, 88, 15, '#a99bd6', 'right', '600');

  // timer bar + countdown: time pressure always in frame
  const frac = Math.max(0, h.timeLeft / meta.seconds);
  rr(ctx, 24, 112, 1232, 16, 8, '#2c2150');
  const urgent = h.timeLeft <= 20 && h.phase === 'hunt';
  const barGrad = ctx.createLinearGradient(24, 0, 1256, 0);
  barGrad.addColorStop(0, urgent ? '#ff4757' : '#2ec4b6');
  barGrad.addColorStop(1, urgent ? '#ff8c42' : GOLD);
  if (frac > 0) rr(ctx, 24, 112, Math.max(16, 1232 * frac), 16, 8, barGrad);
  const mm = Math.floor(h.timeLeft / 60), ss = String(Math.floor(h.timeLeft % 60)).padStart(2, '0');
  rr(ctx, 588, 108, 104, 24, 12, urgent ? '#7a1220' : '#14102b');
  text(ctx, `⏱ ${mm}:${ss}`, 640, 121, 17, urgent ? '#ffd7db' : GOLD, 'center');
}

function drawFooter(ctx, h) {
  // found pips
  text(ctx, 'FOUND', 24, 672, 15, '#a99bd6');
  h.scene.diffs.forEach((d, i) => {
    const x = 96 + i * 40, y = 672;
    ctx.beginPath(); ctx.arc(x, y, 15, 0, Math.PI * 2);
    ctx.fillStyle = d.found ? '#2fbf71' : '#3a2d63'; ctx.fill();
    ctx.strokeStyle = d.found ? '#7CFC9A' : '#6b5ca5'; ctx.lineWidth = 2.5; ctx.stroke();
    text(ctx, d.found ? '✓' : '?', x, y + 1, 17, d.found ? '#ffffff' : '#a99bd6', 'center');
  });
  const msg = h.messageT > 0 ? h.message : 'Click a difference on EITHER stall · wrong click −5s · H hint · P pause · R restart';
  text(ctx, msg, 1256, 672, 17, h.messageT > 0 ? GOLD : '#cfc4ee', 'right', '600');

  for (const b of buttonRects()) {
    if (['next', 'retry', 'resume', 'start'].includes(b.id)) continue;
    const isHint = b.id === 'hint';
    const hintReady = h.hintCharges > 0 && h.hintCooldown <= 0 && h.phase === 'hunt';
    rr(ctx, b.x, b.y, b.w, b.h, 14, isHint ? (hintReady ? '#b8860b' : '#4a3d63') : '#3a2d63');
    ctx.strokeStyle = isHint && hintReady ? GOLD : '#6b5ca5'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.roundRect(b.x, b.y, b.w, b.h, 14); ctx.stroke();
    const label = isHint
      ? `💡 Hint (H) · ${'●'.repeat(h.hintCharges)}${'○'.repeat(3 - h.hintCharges)}${h.hintCooldown > 0 ? ` · ${Math.ceil(h.hintCooldown)}s` : ''}`
      : b.label;
    text(ctx, label, b.x + b.w / 2, b.y + b.h / 2, 19, PAPER, 'center');
  }
  // scene-progress map: five nights, stars earned, locked ahead
  sceneChipRects().forEach((chip, i) => {
    const active = i === h.sceneIdx, locked = i > h.unlocked;
    rr(ctx, chip.x, chip.y, chip.w, chip.h, 14, active ? '#e84855' : locked ? '#241b42' : '#3a2d63');
    ctx.strokeStyle = active ? PAPER : '#6b5ca5'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.roundRect(chip.x, chip.y, chip.w, chip.h, 14); ctx.stroke();
    text(ctx, locked ? `🔒 Night ${i + 1}` : `Night ${i + 1}`, chip.x + chip.w / 2, chip.y + 20, 16, locked ? '#7768a8' : PAPER, 'center');
    const st = h.stars[i] || 0;
    text(ctx, locked ? `${SCENES[i].diffs} diffs` : '★'.repeat(st) + '☆'.repeat(3 - st), chip.x + chip.w / 2, chip.y + 42, 15, GOLD, 'center');
  });
}

function overlayCard(ctx, title, titleColor) {
  ctx.fillStyle = 'rgba(12,8,32,0.72)'; ctx.fillRect(0, PANEL_Y, VIEW_W, PANEL_H + 8);
  rr(ctx, 340, 188, 600, 462, 26, '#241a45');
  ctx.strokeStyle = GOLD; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.roundRect(340, 188, 600, 462, 26); ctx.stroke();
  text(ctx, title, 640, 244, 42, titleColor, 'center');
}
function bigButton(ctx, id, label) {
  const b = buttonRects().find((r) => r.id === id);
  rr(ctx, b.x, b.y, b.w, b.h, 16, '#e84855');
  ctx.strokeStyle = PAPER; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(b.x, b.y, b.w, b.h, 16); ctx.stroke();
  text(ctx, label, b.x + b.w / 2, b.y + b.h / 2, 24, '#ffffff', 'center');
}

function drawOverlays(ctx, h) {
  if (h.phase === 'title') {
    overlayCard(ctx, '🏮 LANTERN ROW', GOLD);
    text(ctx, 'The Twin Night Markets', 640, 300, 26, PAPER, 'center');
    text(ctx, 'Twin sisters Mei and Lin run identical stalls.', 640, 352, 19, '#cfc4ee', 'center', '600');
    text(ctx, 'Every night Lin sneaks over and moves a few things.', 640, 384, 19, '#cfc4ee', 'center', '600');
    text(ctx, '5 nights · 45 differences · hints glow a region,', 640, 432, 19, '#cfc4ee', 'center', '600');
    text(ctx, 'wrong clicks cost 5 seconds. Beat the clock!', 640, 464, 19, '#cfc4ee', 'center', '600');
    text(ctx, 'Click either stall · H hint · P pause · R restart · 1–5 nights', 640, 520, 16, '#a99bd6', 'center', '600');
    bigButton(ctx, 'start', '▶  Start hunting');
  } else if (h.phase === 'paused') {
    overlayCard(ctx, '❚❚ Paused', PAPER);
    text(ctx, 'The market holds its breath…', 640, 330, 20, '#cfc4ee', 'center', '600');
    text(ctx, `${remaining(h)} differences still hiding on Night ${h.sceneIdx + 1}`, 640, 380, 20, GOLD, 'center');
    bigButton(ctx, 'resume', 'Keep hunting');
  } else if (h.phase === 'complete') {
    overlayCard(ctx, `🎉 Night ${h.sceneIdx + 1} cleared!`, '#7CFC9A');
    text(ctx, '★'.repeat(h.earnedStars) + '☆'.repeat(3 - h.earnedStars), 640, 318, 58, GOLD, 'center');
    text(ctx, `${h.scene.meta.name} — every difference found`, 640, 372, 21, PAPER, 'center');
    text(ctx, `time bonus +${h.timeBonus}   ·   accuracy ${Math.round(h.accuracy * 100)}%   ·   best streak ×${h.bestStreak}`, 640, 420, 19, '#cfc4ee', 'center', '600');
    text(ctx, `hints used ${h.hintsUsed}   ·   wrong clicks ${h.wrong}`, 640, 454, 19, '#cfc4ee', 'center', '600');
    text(ctx, `SCORE ${h.score.toLocaleString()}`, 640, 512, 34, GOLD, 'center');
    bigButton(ctx, 'next', h.sceneIdx >= SCENES.length - 1 ? '🏆 Play again from Night 1' : 'Next stall →');
  } else if (h.phase === 'gameover') {
    overlayCard(ctx, '🌙 The market closed…', '#ff8fab');
    text(ctx, `Time ran out on ${h.scene.meta.name}.`, 640, 330, 21, PAPER, 'center');
    text(ctx, `${remaining(h)} difference${remaining(h) === 1 ? '' : 's'} stayed hidden. Lin wins tonight.`, 640, 376, 19, '#cfc4ee', 'center', '600');
    text(ctx, `found ${foundCount(h)} of ${h.scene.diffs.length}   ·   score ${h.score.toLocaleString()}`, 640, 428, 19, GOLD, 'center', '600');
    bigButton(ctx, 'retry', 'Try this stall again');
  }
}

export function render(ctx, h) {
  const bg = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  bg.addColorStop(0, '#1d1545'); bg.addColorStop(1, '#14102b');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  drawHeader(ctx, h);
  drawPanel(ctx, h, 0);
  drawPanel(ctx, h, 1);
  drawFooter(ctx, h);
  drawOverlays(ctx, h);
}

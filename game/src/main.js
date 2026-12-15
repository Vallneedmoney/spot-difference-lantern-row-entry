// main.js — boots Lantern Row, runs the frame loop, wires input to state,
// and supports deterministic staging (?shot=cover etc.) for screenshots
// plus a harmless window.__game hook the autopilot uses to verify wins.

import { newHunt, clickPanel, useHint, tick, remaining, finishScene } from './hunt-state.js';
import { render, VIEW_W, VIEW_H } from './render-market-and-hud.js';
import { hitTest, keyAction } from './input-and-keys.js';
import { chimeFind, buzzWrong, chimeHint, fanfareComplete, stingGameOver } from './feedback-and-audio.js';
import { SCENES } from './palette-night-market.js';

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);

let hunt = newHunt(0);
hunt.phase = 'title';

function carry() {
  return { score: hunt.score, stars: hunt.stars, unlocked: hunt.unlocked };
}
function startScene(i, keepScore = true) {
  const c = keepScore ? carry() : { score: 0, stars: hunt.stars, unlocked: hunt.unlocked };
  hunt = newHunt(i, c);
}
function applyAction(action, ev) {
  if (action === 'start') startScene(0, false);
  else if (action === 'next') startScene(hunt.sceneIdx >= SCENES.length - 1 ? 0 : hunt.sceneIdx + 1);
  else if (action === 'retry' || action === 'restart') startScene(hunt.sceneIdx);
  else if (action === 'resume') hunt.phase = 'hunt';
  else if (action === 'pause') {
    if (hunt.phase === 'hunt') hunt.phase = 'paused';
    else if (hunt.phase === 'paused') hunt.phase = 'hunt';
  } else if (action === 'hint') { if (useHint(hunt)) chimeHint(); }
  else if (action === 'confirm') {
    if (hunt.phase === 'title') applyAction('start');
    else if (hunt.phase === 'complete') applyAction('next');
    else if (hunt.phase === 'gameover') applyAction('retry');
    else if (hunt.phase === 'paused') applyAction('resume');
  } else if (action && action.startsWith('scene')) {
    const i = Number(action.slice(5));
    if (i <= hunt.unlocked) startScene(i);
  } else if (action === 'panel' && ev) {
    const before = hunt.phase;
    const result = clickPanel(hunt, ev.x, ev.y);
    if (result === 'found') {
      chimeFind(hunt.streak);
      if (before === 'hunt' && hunt.phase === 'complete') fanfareComplete();
    } else if (result === 'wrong') {
      if (hunt.wrongFlash) hunt.wrongFlash.panel = ev.side;
      buzzWrong();
      if (hunt.phase === 'gameover') stingGameOver();
    }
  }
}

canvas.addEventListener('pointerdown', (e) => {
  const r = canvas.getBoundingClientRect();
  const x = ((e.clientX - r.left) / r.width) * VIEW_W;
  const y = ((e.clientY - r.top) / r.height) * VIEW_H;
  const hit = hitTest(hunt, x, y);
  applyAction(hit.action, hit);
});
window.addEventListener('keydown', (e) => {
  const a = keyAction(e.key);
  if (a) { e.preventDefault(); applyAction(a); }
});

// --- deterministic staging for screenshots / autopilot (real game state) ---
function stage() {
  const shot = params.get('shot');
  if (!shot) return;
  const scene = Number(params.get('scene') || 0);
  hunt = newHunt(scene, { score: Number(params.get('score') || 0), unlocked: 4, stars: { 0: 3, 1: 2 } });
  const found = Number(params.get('found') || 0);
  // Mark a spread of differences found, with honest score/streak bookkeeping.
  const order = hunt.scene.diffs.map((d, i) => i).sort((a, b) => (a % 2) - (b % 2) || a - b);
  for (let k = 0; k < Math.min(found, hunt.scene.diffs.length); k++) {
    const d = hunt.scene.diffs[order[k]];
    d.found = true;
    hunt.clicks++; hunt.streak++;
    hunt.score += 100 + (hunt.streak - 1) * 25;
  }
  hunt.bestStreak = hunt.streak;
  if (params.get('time')) hunt.timeLeft = Number(params.get('time'));
  if (params.get('hint')) {
    hunt.hintCharges = 2; hunt.hintsUsed = 1; hunt.hintCooldown = 9;
    const open = hunt.scene.diffs.find((d) => !d.found);
    if (open) hunt.hintPulse = { x: open.x, y: open.y, t: 0.9, dur: 99 };
    hunt.message = 'Hint: look in the glowing quarter (−150)';
    hunt.messageT = 99;
  }
  if (shot === 'complete') {
    hunt.scene.diffs.forEach((d) => { d.found = true; });
    hunt.clicks = hunt.scene.diffs.length + 1; hunt.wrong = 1;
    hunt.timeLeft = Number(params.get('time') || 41);
    hunt.hintsUsed = 0; hunt.bestStreak = 6;
    // run the real finish path
    hunt.phase = 'hunt';
    finishScene(hunt);
  }
  if (shot === 'title') hunt.phase = 'title';
  hunt.message = hunt.message || (found ? 'Found: a colour changed!' : '');
  hunt.messageT = hunt.message ? 99 : 0;
  hunt.frozen = true; // screenshots: hold the staged frame still
}
stage();

// Autopilot / verification hook (no visible UI).
window.__game = {
  get hunt() { return hunt; },
  remaining: () => remaining(hunt),
  clickDiff: (i, side = 0) => {
    const d = hunt.scene.diffs[i];
    applyAction('panel', { side, x: d.x, y: d.y });
    return hunt.phase;
  },
  clickAt: (x, y, side = 0) => { applyAction('panel', { side, x, y }); return hunt.phase; },
  hint: () => applyAction('hint'),
  start: (i = 0) => startScene(i, false),
  summary: () => ({
    scene: hunt.sceneIdx, phase: hunt.phase, score: hunt.score,
    remaining: remaining(hunt), timeLeft: Math.round(hunt.timeLeft),
    diffs: hunt.scene.diffs.length, elements: hunt.scene.elementCount,
    kinds: hunt.scene.diffs.map((d) => d.kind),
  }),
};

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!hunt.frozen) tick(hunt, dt);
  else hunt.elapsed += dt; // markers still breathe in staged shots
  render(ctx, hunt);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

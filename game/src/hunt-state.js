// hunt-state.js — score, streak, timer, hints and scene flow for one hunt.
// Pure state transitions; rendering and input live in their own files.

import { buildScene } from './scene-builder.js';
import { SCENES } from './palette-night-market.js';

export const WRONG_TIME_PENALTY = 5;   // seconds
export const WRONG_SCORE_PENALTY = 60;
export const HINT_COST = 150;
export const HINT_COOLDOWN = 12;       // seconds
export const CLICK_RADIUS = 36;        // panel pixels

export function newHunt(sceneIdx, carry = {}) {
  const scene = buildScene(sceneIdx);
  return {
    sceneIdx, scene,
    phase: 'hunt',               // hunt | paused | complete | gameover | title
    timeLeft: scene.meta.seconds,
    score: carry.score || 0,
    streak: 0, bestStreak: 0,
    clicks: 0, wrong: 0, hintsUsed: 0,
    hintCharges: 3, hintCooldown: 0, hintPulse: null, // {x,y,t}
    bursts: [], floaters: [], wrongFlash: null, shake: 0,
    stars: carry.stars || {}, unlocked: carry.unlocked || 0,
    message: '', messageT: 0,
    elapsed: 0,
  };
}

export const remaining = (h) => h.scene.diffs.filter((d) => !d.found).length;
export const foundCount = (h) => h.scene.diffs.filter((d) => d.found).length;

// Try a click in panel coordinates. Returns 'found' | 'wrong' | 'already'.
export function clickPanel(h, x, y) {
  if (h.phase !== 'hunt') return 'ignored';
  h.clicks++;
  let nearest = null, nd = 1e9;
  for (const d of h.scene.diffs) {
    const dist = Math.hypot(d.x - x, d.y - y);
    if (dist < nd) { nd = dist; nearest = d; }
  }
  if (nearest && nd <= CLICK_RADIUS) {
    if (nearest.found) { h.clicks--; return 'already'; }
    nearest.found = true;
    h.streak++; h.bestStreak = Math.max(h.bestStreak, h.streak);
    const pts = 100 + (h.streak - 1) * 25;
    h.score += pts;
    h.bursts.push({ x: nearest.x, y: nearest.y, t: 0 });
    h.floaters.push({ x: nearest.x, y: nearest.y - 30, t: 0, text: `+${pts}` });
    h.message = `Found: ${nearest.label}!`;
    h.messageT = 2.2;
    if (remaining(h) === 0) finishScene(h);
    return 'found';
  }
  h.wrong++; h.streak = 0;
  h.timeLeft = Math.max(0, h.timeLeft - WRONG_TIME_PENALTY);
  h.score = Math.max(0, h.score - WRONG_SCORE_PENALTY);
  h.wrongFlash = { x, y, t: 0 };
  h.shake = 0.35;
  h.message = `Not there — −${WRONG_TIME_PENALTY}s`;
  h.messageT = 1.6;
  if (h.timeLeft <= 0) h.phase = 'gameover';
  return 'wrong';
}

export function useHint(h) {
  if (h.phase !== 'hunt' || h.hintCharges <= 0 || h.hintCooldown > 0) return false;
  const open = h.scene.diffs.filter((d) => !d.found);
  if (!open.length) return false;
  const d = open[Math.floor(Math.random() * open.length)];
  h.hintCharges--; h.hintsUsed++;
  h.hintCooldown = HINT_COOLDOWN;
  h.score = Math.max(0, h.score - HINT_COST);
  // Pulse a quadrant-sized region, never the exact spot.
  h.hintPulse = { x: d.x, y: d.y, t: 0, dur: 2.6 };
  h.message = `Hint: look ${d.y < 256 ? 'high' : 'low'} on the ${d.x < 298 ? 'left' : 'right'} side (−${HINT_COST})`;
  h.messageT = 2.6;
  return true;
}

export function finishScene(h) {
  const timeBonus = Math.round(h.timeLeft) * 10;
  h.timeBonus = timeBonus;
  h.score += timeBonus;
  const acc = h.clicks ? (h.clicks - h.wrong) / h.clicks : 1;
  h.accuracy = acc;
  h.earnedStars = 1 + (acc >= 0.75 ? 1 : 0) + (h.hintsUsed === 0 && acc >= 0.6 ? 1 : 0);
  h.stars[h.sceneIdx] = Math.max(h.stars[h.sceneIdx] || 0, h.earnedStars);
  h.unlocked = Math.max(h.unlocked, Math.min(SCENES.length - 1, h.sceneIdx + 1));
  h.phase = 'complete';
}

export function tick(h, dt) {
  h.elapsed += dt;
  if (h.messageT > 0) h.messageT -= dt;
  if (h.shake > 0) h.shake -= dt;
  h.bursts = h.bursts.filter((b) => (b.t += dt) < 0.7);
  h.floaters = h.floaters.filter((f) => (f.t += dt) < 1.1);
  if (h.wrongFlash && (h.wrongFlash.t += dt) > 0.55) h.wrongFlash = null;
  if (h.hintPulse && (h.hintPulse.t += dt) > h.hintPulse.dur) h.hintPulse = null;
  if (h.hintCooldown > 0) h.hintCooldown -= dt;
  if (h.phase === 'hunt') {
    h.timeLeft -= dt;
    if (h.timeLeft <= 0) { h.timeLeft = 0; h.phase = 'gameover'; }
  }
}

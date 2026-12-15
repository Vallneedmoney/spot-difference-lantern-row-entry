// feedback-and-audio.js — ring bursts, floating points, marker rings and
// WebAudio chimes (oscillators only, no audio files, works offline).

let actx = null;
function audio() {
  if (!actx) { try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch { actx = null; } }
  if (actx && actx.state === 'suspended') actx.resume();
  return actx;
}
function tone(freq, t0, dur, type = 'sine', gain = 0.16) {
  const ctx = audio(); if (!ctx) return;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.value = freq;
  const start = ctx.currentTime + t0;
  g.gain.setValueAtTime(0, start);
  g.gain.linearRampToValueAtTime(gain, start + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  o.connect(g).connect(ctx.destination);
  o.start(start); o.stop(start + dur + 0.05);
}
export const chimeFind = (streak) => { const base = 660 + Math.min(streak, 8) * 55; tone(base, 0, 0.35); tone(base * 1.5, 0.07, 0.4); };
export const buzzWrong = () => tone(150, 0, 0.28, 'sawtooth', 0.07);
export const chimeHint = () => { tone(880, 0, 0.3); tone(1174, 0.12, 0.35); };
export const fanfareComplete = () => [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.13, 0.5));
export const stingGameOver = () => [392, 330, 262].forEach((f, i) => tone(f, i * 0.18, 0.45, 'triangle', 0.14));

// Persistent marker ring on a found difference (drawn on BOTH panels).
export function drawMarker(ctx, x, y, pulse = 0) {
  const r = 30 + Math.sin(pulse * 6) * 1.5;
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(20,12,40,0.85)'; ctx.lineWidth = 7; ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.strokeStyle = '#7CFC9A'; ctx.lineWidth = 4; ctx.stroke();
  ctx.beginPath(); ctx.arc(x + r * 0.72, y - r * 0.72, 10, 0, Math.PI * 2);
  ctx.fillStyle = '#1d7a3a'; ctx.fill();
  ctx.strokeStyle = '#fff6e3'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + r * 0.72 - 5, y - r * 0.72);
  ctx.lineTo(x + r * 0.72 - 1.5, y - r * 0.72 + 4);
  ctx.lineTo(x + r * 0.72 + 5, y - r * 0.72 - 4);
  ctx.stroke();
  ctx.restore();
}

// Expanding ring burst + sparks at the moment of a find.
export function drawBurst(ctx, b) {
  const k = b.t / 0.7;
  ctx.save();
  ctx.globalAlpha = 1 - k;
  ctx.beginPath(); ctx.arc(b.x, b.y, 14 + k * 52, 0, Math.PI * 2);
  ctx.strokeStyle = '#ffc94d'; ctx.lineWidth = 5 - k * 3; ctx.stroke();
  ctx.beginPath(); ctx.arc(b.x, b.y, 8 + k * 34, 0, Math.PI * 2);
  ctx.strokeStyle = '#7CFC9A'; ctx.lineWidth = 3; ctx.stroke();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + 0.4;
    const d = 20 + k * 58;
    ctx.beginPath(); ctx.arc(b.x + Math.cos(a) * d, b.y + Math.sin(a) * d, 3.2 - k * 2, 0, Math.PI * 2);
    ctx.fillStyle = i % 2 ? '#ffc94d' : '#fff6e3'; ctx.fill();
  }
  ctx.restore();
}

export function drawFloater(ctx, f) {
  const k = f.t / 1.1;
  ctx.save();
  ctx.globalAlpha = 1 - k * k;
  ctx.font = 'bold 26px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const y = f.y - k * 44;
  ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(20,12,40,0.9)';
  ctx.strokeText(f.text, f.x, y);
  ctx.fillStyle = '#ffc94d'; ctx.fillText(f.text, f.x, y);
  ctx.restore();
}

export function drawWrongFlash(ctx, w) {
  const k = w.t / 0.55;
  ctx.save();
  ctx.globalAlpha = 1 - k;
  ctx.strokeStyle = '#ff4757'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  const r = 16 + k * 8;
  ctx.beginPath();
  ctx.moveTo(w.x - r, w.y - r); ctx.lineTo(w.x + r, w.y + r);
  ctx.moveTo(w.x + r, w.y - r); ctx.lineTo(w.x - r, w.y + r);
  ctx.stroke();
  ctx.restore();
}

// Hint: a soft quadrant-sized glow that pulses — region, not the exact spot.
export function drawHintPulse(ctx, hp, panelW, panelH) {
  const k = hp.t / hp.dur;
  const alpha = Math.sin(Math.min(1, k) * Math.PI) * (0.42 + 0.2 * Math.sin(hp.t * 9));
  const qw = panelW / 2, qh = panelH / 2;
  const qx = hp.x < qw ? 0 : qw, qy = hp.y < qh ? 0 : qh;
  ctx.save();
  ctx.fillStyle = `rgba(255,201,77,${Math.max(0, alpha)})`;
  ctx.fillRect(qx, qy, qw, qh);
  ctx.strokeStyle = `rgba(255,201,77,${Math.max(0, alpha + 0.35)})`;
  ctx.lineWidth = 5; ctx.setLineDash([16, 10]); ctx.lineDashOffset = -hp.t * 60;
  ctx.strokeRect(qx + 4, qy + 4, qw - 8, qh - 8);
  ctx.restore();
}

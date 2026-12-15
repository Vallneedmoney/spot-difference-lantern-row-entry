// draw-elements.js — every market object, drawn procedurally on canvas.
// One painter per object type; each takes (ctx, size, colour, variant) and
// draws centred on the origin so panels can place, rotate and resize freely.

const TAU = Math.PI * 2;
function circ(ctx, x, y, r, fill) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = fill; ctx.fill(); }
function ell(ctx, x, y, rx, ry, fill) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); ctx.fillStyle = fill; ctx.fill(); }
function rect(ctx, x, y, w, h, fill) { ctx.fillStyle = fill; ctx.fillRect(x, y, w, h); }
function tri(ctx, x1, y1, x2, y2, x3, y3, fill) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3);
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
}
function line(ctx, x1, y1, x2, y2, stroke, w) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.stroke();
}
function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.max(0, Math.round(((n >> 16) & 255) * f)));
  const g = Math.min(255, Math.max(0, Math.round(((n >> 8) & 255) * f)));
  const b = Math.min(255, Math.max(0, Math.round((n & 255) * f)));
  return `rgb(${r},${g},${b})`;
}
const CREAM = '#fff6e3', INK = '#241a3d', GOLD = '#ffc94d';

export const PAINTERS = {
  lantern(ctx, s, c, v) {
    const r = s * 0.42;
    line(ctx, 0, -s * 0.62, 0, -r * 0.9, INK, 2);
    ell(ctx, 0, 0, r, r * 1.12, c);
    ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, r, r * 1.12, 0, 0, TAU); ctx.clip();
    for (const k of [-0.62, -0.3, 0, 0.3, 0.62]) ell(ctx, k * r, 0, r * 0.16, r * 1.12, shade(c, 0.82));
    ell(ctx, -r * 0.35, -r * 0.4, r * 0.3, r * 0.45, 'rgba(255,255,255,0.35)');
    ctx.restore();
    rect(ctx, -r * 0.42, -r * 1.28, r * 0.84, r * 0.24, GOLD);
    rect(ctx, -r * 0.42, r * 1.04, r * 0.84, r * 0.24, GOLD);
    line(ctx, 0, r * 1.28, 0, r * 1.62, GOLD, 3);
    circ(ctx, 0, r * 1.7, r * 0.14, c);
    if (v % 2) { ctx.fillStyle = INK; ctx.font = `bold ${s * 0.42}px Georgia,serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('福', 0, 1); }
  },
  jar(ctx, s, c, v) {
    const w = s * 0.36, h = s * 0.44;
    ctx.beginPath();
    ctx.moveTo(-w * 0.55, -h); ctx.quadraticCurveTo(-w * 1.15, -h * 0.2, -w, h * 0.75);
    ctx.quadraticCurveTo(-w * 0.9, h, 0, h); ctx.quadraticCurveTo(w * 0.9, h, w, h * 0.75);
    ctx.quadraticCurveTo(w * 1.15, -h * 0.2, w * 0.55, -h); ctx.closePath();
    ctx.fillStyle = c; ctx.fill();
    ell(ctx, 0, -h, w * 0.58, h * 0.16, shade(c, 0.7));
    ell(ctx, 0, -h * 1.02, w * 0.44, h * 0.12, v % 2 ? GOLD : CREAM);
    rect(ctx, -w * 0.72, -h * 0.05, w * 1.44, h * 0.5, CREAM);
    circ(ctx, 0, h * 0.2, s * 0.11, shade(c, 0.85));
    circ(ctx, -w * 0.38, h * 0.2, s * 0.06, GOLD); circ(ctx, w * 0.38, h * 0.2, s * 0.06, GOLD);
    ell(ctx, -w * 0.5, -h * 0.35, w * 0.2, h * 0.4, 'rgba(255,255,255,0.3)');
  },
  fan(ctx, s, c, v) {
    ctx.save(); ctx.rotate(-0.5);
    for (let i = 0; i < 7; i++) {
      const a = -0.85 + i * 0.28;
      tri(ctx, 0, s * 0.34, Math.sin(a) * s * 0.55, s * 0.34 - Math.cos(a) * s * 0.78,
        Math.sin(a + 0.26) * s * 0.55, s * 0.34 - Math.cos(a + 0.26) * s * 0.78,
        i % 2 ? shade(c, 0.85) : c);
    }
    ctx.restore();
    circ(ctx, 0, s * 0.34, s * 0.09, GOLD);
    line(ctx, 0, s * 0.34, s * 0.1, s * 0.58, INK, 3);
    circ(ctx, s * 0.12, s * 0.62, s * 0.07, v % 2 ? c : GOLD);
  },
  teapot(ctx, s, c, v) {
    ell(ctx, 0, s * 0.12, s * 0.4, s * 0.32, c);
    ell(ctx, 0, -s * 0.18, s * 0.2, s * 0.1, shade(c, 0.8));
    circ(ctx, 0, -s * 0.28, s * 0.08, GOLD);
    tri(ctx, -s * 0.36, s * 0.02, -s * 0.62, -s * 0.22, -s * 0.3, s * 0.22, shade(c, 0.9));
    ctx.beginPath(); ctx.arc(s * 0.44, s * 0.1, s * 0.2, -1.2, 1.2);
    ctx.strokeStyle = shade(c, 0.75); ctx.lineWidth = s * 0.09; ctx.stroke();
    ell(ctx, -s * 0.15, 0, s * 0.16, s * 0.2, 'rgba(255,255,255,0.3)');
    if (v % 2) { circ(ctx, s * 0.12, s * 0.18, s * 0.07, CREAM); circ(ctx, -s * 0.05, s * 0.3, s * 0.05, GOLD); }
    rect(ctx, -s * 0.3, s * 0.42, s * 0.6, s * 0.06, shade(c, 0.7));
  },
  bowl(ctx, s, c, v) {
    ctx.beginPath(); ctx.arc(0, -s * 0.05, s * 0.42, 0.15, Math.PI - 0.15);
    ctx.quadraticCurveTo(0, s * 0.5, -s * 0.42, -s * 0.05); ctx.closePath();
    ctx.fillStyle = c; ctx.fill();
    ell(ctx, 0, -s * 0.08, s * 0.42, s * 0.13, CREAM);
    ell(ctx, 0, -s * 0.1, s * 0.34, s * 0.1, v % 2 ? '#f2c14e' : '#e8875a');
    circ(ctx, -s * 0.14, -s * 0.12, s * 0.06, '#3bb273'); circ(ctx, s * 0.12, -s * 0.14, s * 0.06, '#e84855');
    circ(ctx, s * 0.02, -s * 0.06, s * 0.05, '#3bb273');
    line(ctx, s * 0.1, -s * 0.16, s * 0.52, -s * 0.5, '#8a5a33', 3);
    line(ctx, s * 0.2, -s * 0.12, s * 0.6, -s * 0.38, '#8a5a33', 3);
    rect(ctx, -s * 0.18, s * 0.36, s * 0.36, s * 0.08, shade(c, 0.7));
    for (const k of [-0.24, 0, 0.24]) circ(ctx, k * s, s * 0.16, s * 0.045, CREAM);
  },
  sign(ctx, s, c, v) {
    rect(ctx, -s * 0.44, -s * 0.34, s * 0.88, s * 0.68, '#5d3a2a');
    rect(ctx, -s * 0.38, -s * 0.28, s * 0.76, s * 0.56, c);
    ctx.fillStyle = CREAM; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = `bold ${s * 0.34}px Georgia,serif`;
    ctx.fillText(['茶', '麺', '灯', '市', '福', '夜'][v % 6], 0, 1);
    circ(ctx, -s * 0.38, -s * 0.28, 3, GOLD); circ(ctx, s * 0.38, -s * 0.28, 3, GOLD);
    line(ctx, -s * 0.3, -s * 0.34, -s * 0.3, -s * 0.52, INK, 2);
    line(ctx, s * 0.3, -s * 0.34, s * 0.3, -s * 0.52, INK, 2);
  },
  flower(ctx, s, c, v) {
    tri(ctx, -s * 0.26, s * 0.05, s * 0.26, s * 0.05, s * 0.18, s * 0.48, '#b56545');
    rect(ctx, -s * 0.3, -s * 0.02, s * 0.6, s * 0.12, '#96502f');
    line(ctx, 0, 0, 0, -s * 0.3, '#2f7d4f', 3);
    ell(ctx, -s * 0.16, -s * 0.14, s * 0.14, s * 0.07, '#3bb273');
    ell(ctx, s * 0.16, -s * 0.2, s * 0.14, s * 0.07, '#2f9d63');
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + v;
      ell(ctx, Math.cos(a) * s * 0.17, -s * 0.38 + Math.sin(a) * s * 0.17, s * 0.13, s * 0.09, c);
    }
    circ(ctx, 0, -s * 0.38, s * 0.11, GOLD);
  },
  cat(ctx, s, c, v) {
    ell(ctx, 0, s * 0.22, s * 0.3, s * 0.28, c);
    circ(ctx, 0, -s * 0.18, s * 0.26, c);
    tri(ctx, -s * 0.24, -s * 0.32, -s * 0.1, -s * 0.52, -s * 0.02, -s * 0.34, c);
    tri(ctx, s * 0.24, -s * 0.32, s * 0.1, -s * 0.52, s * 0.02, -s * 0.34, c);
    tri(ctx, -s * 0.17, -s * 0.36, -s * 0.11, -s * 0.46, -s * 0.05, -s * 0.36, '#ff8fab');
    tri(ctx, s * 0.17, -s * 0.36, s * 0.11, -s * 0.46, s * 0.05, -s * 0.36, '#ff8fab');
    const pawUp = v % 2 === 0;
    ell(ctx, pawUp ? s * 0.34 : -s * 0.34, pawUp ? -s * 0.3 : s * 0.3, s * 0.11, s * 0.2, shade(c, 0.92));
    circ(ctx, pawUp ? s * 0.36 : -s * 0.36, pawUp ? -s * 0.48 : s * 0.12, s * 0.1, shade(c, 0.92));
    ell(ctx, -s * 0.1, -s * 0.2, s * 0.05, s * 0.025, INK);
    ell(ctx, s * 0.1, -s * 0.2, s * 0.05, s * 0.025, INK);
    tri(ctx, -s * 0.04, -s * 0.1, s * 0.04, -s * 0.1, 0, -s * 0.04, '#e84855');
    ell(ctx, 0, s * 0.28, s * 0.17, s * 0.2, CREAM);
    circ(ctx, 0, s * 0.02, s * 0.08, GOLD);
    ell(ctx, -s * 0.2, s * 0.48, s * 0.13, s * 0.07, shade(c, 0.9));
    ell(ctx, s * 0.2, s * 0.48, s * 0.13, s * 0.07, shade(c, 0.9));
  },
  umbrella(ctx, s, c, v) {
    ctx.beginPath(); ctx.arc(0, s * 0.05, s * 0.52, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = c; ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.arc(0, s * 0.05, s * 0.52, Math.PI, 0); ctx.closePath(); ctx.clip();
    for (const k of [-0.36, -0.12, 0.12, 0.36]) tri(ctx, 0, s * 0.05, k * s - s * 0.1, s * 0.06, k * s + s * 0.1, s * 0.06, shade(c, 0.8));
    if (v % 2) for (const [x, y] of [[-0.3, -0.2], [0.05, -0.34], [0.32, -0.16]]) circ(ctx, x * s, y * s, s * 0.06, CREAM);
    ctx.restore();
    for (const k of [-0.52, -0.26, 0, 0.26, 0.52]) circ(ctx, k * s, s * 0.05, s * 0.045, shade(c, 0.75));
    line(ctx, 0, -s * 0.47, 0, s * 0.42, '#5d3a2a', 3);
    ctx.beginPath(); ctx.arc(s * 0.09, s * 0.42, s * 0.09, 0, Math.PI);
    ctx.strokeStyle = '#5d3a2a'; ctx.lineWidth = 3; ctx.stroke();
    circ(ctx, 0, -s * 0.52, s * 0.05, GOLD);
  },
  basket(ctx, s, c, v) {
    tri(ctx, -s * 0.42, -s * 0.05, s * 0.42, -s * 0.05, s * 0.3, s * 0.42, '#c08a4e');
    tri(ctx, -s * 0.42, -s * 0.05, -s * 0.3, s * 0.42, s * 0.3, s * 0.42, '#a8743c');
    for (const y of [0.08, 0.22, 0.34]) line(ctx, -s * (0.42 - y * 0.3), s * y, s * (0.42 - y * 0.3), s * y, '#8a5a33', 2);
    rect(ctx, -s * 0.46, -s * 0.14, s * 0.92, s * 0.11, '#8a5a33');
    const fruits = [[-0.26, -0.24], [0, -0.32], [0.26, -0.24], [-0.13, -0.16], [0.13, -0.16]];
    fruits.forEach(([x, y], i) => {
      circ(ctx, x * s, y * s, s * 0.14, i % 2 ? shade(c, 0.85) : c);
      ell(ctx, x * s + 4, y * s - s * 0.13, s * 0.07, s * 0.035, '#3bb273');
    });
    if (v % 2) circ(ctx, 0, -s * 0.44, s * 0.13, shade(c, 1.1));
  },
  fruit(ctx, s, c, v) {
    circ(ctx, -s * 0.18, s * 0.18, s * 0.24, c);
    circ(ctx, s * 0.2, s * 0.2, s * 0.22, shade(c, 0.88));
    circ(ctx, 0, -s * 0.12, s * 0.25, shade(c, 1.05));
    for (const [x, y] of [[-0.18, -0.02], [0.2, 0], [0, -0.32]]) {
      line(ctx, x * s, y * s, x * s + 3, y * s - s * 0.12, '#5d3a2a', 3);
      ell(ctx, x * s + s * 0.1, y * s - s * 0.1, s * 0.1, s * 0.05, '#3bb273');
    }
    ell(ctx, -s * 0.08, -s * 0.2, s * 0.08, s * 0.12, 'rgba(255,255,255,0.35)');
    if (v % 2) circ(ctx, s * 0.34, -s * 0.18, s * 0.16, shade(c, 0.8));
  },
  bottle(ctx, s, c, v) {
    rect(ctx, -s * 0.1, -s * 0.52, s * 0.2, s * 0.3, shade(c, 0.85));
    ctx.beginPath();
    ctx.moveTo(-s * 0.1, -s * 0.24); ctx.quadraticCurveTo(-s * 0.34, -s * 0.1, -s * 0.32, s * 0.1);
    ctx.lineTo(-s * 0.32, s * 0.44); ctx.quadraticCurveTo(-s * 0.32, s * 0.5, -s * 0.24, s * 0.5);
    ctx.lineTo(s * 0.24, s * 0.5); ctx.quadraticCurveTo(s * 0.32, s * 0.5, s * 0.32, s * 0.44);
    ctx.lineTo(s * 0.32, s * 0.1); ctx.quadraticCurveTo(s * 0.34, -s * 0.1, s * 0.1, -s * 0.24);
    ctx.closePath(); ctx.fillStyle = c; ctx.fill();
    rect(ctx, -s * 0.13, -s * 0.6, s * 0.26, s * 0.1, v % 2 ? GOLD : '#b56545');
    rect(ctx, -s * 0.24, s * 0.05, s * 0.48, s * 0.3, CREAM);
    circ(ctx, 0, s * 0.2, s * 0.09, shade(c, 0.8));
    rect(ctx, -s * 0.24, s * 0.05, s * 0.48, s * 0.05, GOLD);
    ell(ctx, -s * 0.18, s * 0.05, s * 0.06, s * 0.3, 'rgba(255,255,255,0.3)');
  },
  hat(ctx, s, c, v) {
    ell(ctx, 0, s * 0.16, s * 0.52, s * 0.14, shade(c, 0.9));
    ctx.beginPath(); ctx.arc(0, s * 0.14, s * 0.3, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = c; ctx.fill();
    rect(ctx, -s * 0.3, s * 0.02, s * 0.6, s * 0.13, v % 2 ? GOLD : INK);
    circ(ctx, s * 0.3, s * 0.08, s * 0.08, GOLD);
    ell(ctx, -s * 0.12, -s * 0.08, s * 0.1, s * 0.14, 'rgba(255,255,255,0.3)');
    line(ctx, -s * 0.52, s * 0.16, s * 0.52, s * 0.16, shade(c, 0.7), 2);
  },
  steamer(ctx, s, c, v) {
    const tiers = v % 2 ? 3 : 2;
    for (let i = 0; i < tiers; i++) {
      const y = s * 0.34 - i * s * 0.26;
      rect(ctx, -s * 0.44, y - s * 0.2, s * 0.88, s * 0.22, i % 2 ? '#d9b078' : '#e8c88f');
      rect(ctx, -s * 0.44, y - s * 0.2, s * 0.88, s * 0.05, '#b98d54');
      for (const k of [-0.3, -0.1, 0.1, 0.3]) line(ctx, k * s, y - s * 0.15, k * s, y, '#c49a5e', 2);
    }
    const topY = s * 0.34 - tiers * s * 0.26;
    ell(ctx, 0, topY + s * 0.02, s * 0.46, s * 0.13, '#e8c88f');
    ell(ctx, 0, topY - s * 0.04, s * 0.34, s * 0.1, '#d9b078');
    circ(ctx, 0, topY - s * 0.12, s * 0.07, c);
    for (const k of [-0.2, 0.05, 0.26]) {
      ctx.beginPath(); ctx.arc(k * s, topY - s * 0.3, s * 0.09, Math.PI * 0.9, Math.PI * 1.9);
      ctx.strokeStyle = 'rgba(255,246,227,0.75)'; ctx.lineWidth = 3; ctx.stroke();
    }
    rect(ctx, -s * 0.44, s * 0.36, s * 0.88, s * 0.07, '#8a5a33');
  },
  fish(ctx, s, c, v) {
    ell(ctx, -s * 0.05, 0, s * 0.42, s * 0.24, c);
    tri(ctx, s * 0.32, 0, s * 0.6, -s * 0.26, s * 0.6, s * 0.26, shade(c, 0.85));
    tri(ctx, -s * 0.05, -s * 0.2, s * 0.12, -s * 0.4, s * 0.22, -s * 0.16, shade(c, 0.8));
    ell(ctx, -s * 0.02, s * 0.12, s * 0.16, s * 0.09, shade(c, 0.85));
    circ(ctx, -s * 0.3, -s * 0.05, s * 0.06, CREAM);
    circ(ctx, -s * 0.3, -s * 0.05, s * 0.032, INK);
    for (const k of [-0.12, 0.06, 0.22]) {
      ctx.beginPath(); ctx.arc(k * s, 0, s * 0.16, -1.1, 1.1);
      ctx.strokeStyle = 'rgba(255,246,227,0.55)'; ctx.lineWidth = 2.5; ctx.stroke();
    }
    if (v % 2) { circ(ctx, -s * 0.48, -s * 0.3, s * 0.06, 'rgba(190,235,255,0.9)'); circ(ctx, -s * 0.58, -s * 0.46, s * 0.045, 'rgba(190,235,255,0.9)'); }
    line(ctx, -s * 0.44, s * 0.06, -s * 0.36, s * 0.06, shade(c, 0.7), 2.5);
  },
  drum(ctx, s, c, v) {
    ell(ctx, 0, -s * 0.3, s * 0.42, s * 0.14, CREAM);
    rect(ctx, -s * 0.42, -s * 0.3, s * 0.84, s * 0.58, c);
    ell(ctx, 0, s * 0.28, s * 0.42, s * 0.14, shade(c, 0.8));
    ell(ctx, 0, -s * 0.3, s * 0.3, s * 0.09, shade(c, 1.05));
    for (const k of [-0.32, -0.16, 0, 0.16, 0.32]) {
      circ(ctx, k * s, -s * 0.16, 3, GOLD); circ(ctx, k * s, s * 0.16, 3, GOLD);
      line(ctx, k * s, -s * 0.16, (k + 0.08) * s, s * 0.16, 'rgba(255,246,227,0.6)', 2);
    }
    line(ctx, -s * 0.5, -s * 0.58, -s * 0.12, -s * 0.34, '#8a5a33', 4);
    line(ctx, s * 0.52, -s * 0.52, s * 0.14, -s * 0.34, '#8a5a33', 4);
    circ(ctx, -s * 0.52, -s * 0.6, s * 0.06, v % 2 ? GOLD : c);
    circ(ctx, s * 0.54, -s * 0.54, s * 0.06, GOLD);
  },
  kite(ctx, s, c, v) {
    tri(ctx, 0, -s * 0.58, s * 0.4, -s * 0.05, 0, s * 0.42, c);
    tri(ctx, 0, -s * 0.58, -s * 0.4, -s * 0.05, 0, s * 0.42, shade(c, 0.82));
    tri(ctx, 0, -s * 0.58, s * 0.4, -s * 0.05, -s * 0.4, -s * 0.05, shade(c, 1.08));
    circ(ctx, 0, -s * 0.18, s * 0.1, CREAM);
    circ(ctx, 0, -s * 0.18, s * 0.05, INK);
    line(ctx, 0, -s * 0.58, 0, s * 0.42, 'rgba(36,26,61,0.5)', 2);
    line(ctx, -s * 0.4, -s * 0.05, s * 0.4, -s * 0.05, 'rgba(36,26,61,0.5)', 2);
    ctx.beginPath(); ctx.moveTo(0, s * 0.42);
    ctx.quadraticCurveTo(s * 0.24, s * 0.62, -s * 0.05, s * 0.82);
    ctx.strokeStyle = CREAM; ctx.lineWidth = 2; ctx.stroke();
    const bows = v % 2 ? 3 : 2;
    for (let i = 0; i < bows; i++) {
      const x = [0.14, 0.02, -0.05][i] * s, y = (0.56 + i * 0.15) * s;
      tri(ctx, x, y, x - s * 0.13, y - s * 0.07, x - s * 0.13, y + s * 0.07, GOLD);
      tri(ctx, x, y, x + s * 0.13, y - s * 0.07, x + s * 0.13, y + s * 0.07, shade(c, 0.9));
    }
  },
  mask(ctx, s, c, v) {
    ctx.beginPath();
    ctx.moveTo(-s * 0.36, -s * 0.4);
    ctx.quadraticCurveTo(0, -s * 0.56, s * 0.36, -s * 0.4);
    ctx.quadraticCurveTo(s * 0.42, s * 0.15, 0, s * 0.5);
    ctx.quadraticCurveTo(-s * 0.42, s * 0.15, -s * 0.36, -s * 0.4);
    ctx.closePath(); ctx.fillStyle = c; ctx.fill();
    ell(ctx, -s * 0.16, -s * 0.12, s * 0.1, s * 0.06, CREAM);
    ell(ctx, s * 0.16, -s * 0.12, s * 0.1, s * 0.06, CREAM);
    circ(ctx, -s * 0.16, -s * 0.12, s * 0.035, INK);
    circ(ctx, s * 0.16, -s * 0.12, s * 0.035, INK);
    ctx.beginPath(); ctx.arc(-s * 0.16, -s * 0.24, s * 0.12, Math.PI * 1.15, Math.PI * 1.85);
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath(); ctx.arc(s * 0.16, -s * 0.24, s * 0.12, Math.PI * 1.15, Math.PI * 1.85);
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, s * 0.14, s * 0.16, 0.25, Math.PI - 0.25);
    ctx.strokeStyle = v % 2 ? GOLD : CREAM; ctx.lineWidth = 4; ctx.stroke();
    circ(ctx, 0, -s * 0.36, s * 0.07, GOLD);
    circ(ctx, -s * 0.28, s * 0.08, s * 0.06, 'rgba(255,141,171,0.8)');
    circ(ctx, s * 0.28, s * 0.08, s * 0.06, 'rgba(255,141,171,0.8)');
    tri(ctx, -s * 0.36, -s * 0.4, -s * 0.52, -s * 0.58, -s * 0.2, -s * 0.48, shade(c, 0.85));
    tri(ctx, s * 0.36, -s * 0.4, s * 0.52, -s * 0.58, s * 0.2, -s * 0.48, shade(c, 0.85));
  },
  bird(ctx, s, c, v) {
    ell(ctx, 0, s * 0.08, s * 0.34, s * 0.26, c);
    circ(ctx, -s * 0.3, -s * 0.14, s * 0.19, shade(c, 1.05));
    tri(ctx, -s * 0.46, -s * 0.16, -s * 0.64, -s * 0.08, -s * 0.45, -s * 0.02, GOLD);
    circ(ctx, -s * 0.34, -s * 0.18, s * 0.04, INK);
    ell(ctx, s * 0.04, s * 0.04, s * 0.22, s * 0.14, shade(c, 0.8));
    tri(ctx, s * 0.3, s * 0.02, s * 0.62, -s * 0.2, s * 0.58, s * 0.18, shade(c, 0.85));
    ell(ctx, -s * 0.08, s * 0.22, s * 0.2, s * 0.13, CREAM);
    line(ctx, -s * 0.08, s * 0.32, -s * 0.08, s * 0.48, GOLD, 3);
    line(ctx, s * 0.1, s * 0.32, s * 0.1, s * 0.48, GOLD, 3);
    if (v % 2) { circ(ctx, -s * 0.3, -s * 0.36, s * 0.08, GOLD); line(ctx, -s * 0.3, -s * 0.3, -s * 0.3, -s * 0.44, GOLD, 3); }
    else tri(ctx, -s * 0.38, -s * 0.3, -s * 0.2, -s * 0.3, -s * 0.3, -s * 0.46, shade(c, 0.8));
  },
  key(ctx, s, c, v) {
    ctx.beginPath(); ctx.arc(-s * 0.22, -s * 0.22, s * 0.24, 0, TAU);
    ctx.strokeStyle = GOLD; ctx.lineWidth = s * 0.13; ctx.stroke();
    line(ctx, -s * 0.06, -s * 0.06, s * 0.42, s * 0.42, GOLD, s * 0.13);
    line(ctx, s * 0.3, s * 0.3, s * 0.48, s * 0.18, GOLD, s * 0.11);
    line(ctx, s * 0.42, s * 0.42, s * 0.6, s * 0.3, GOLD, s * 0.11);
    circ(ctx, -s * 0.22, -s * 0.22, s * 0.09, c);
    if (v % 2) { line(ctx, -s * 0.22, -s * 0.46, -s * 0.22, -s * 0.62, c, 3); circ(ctx, -s * 0.22, -s * 0.66, s * 0.07, c); }
  },
};

export const TYPE_NAMES = Object.keys(PAINTERS);

export function drawElement(ctx, el) {
  ctx.save();
  ctx.translate(el.x, el.y);
  ctx.rotate(el.rot || 0);
  if (el.flip) ctx.scale(-1, 1);
  // soft shadow so objects sit on their shelf
  ell(ctx, 2, el.s * 0.52, el.s * 0.36, el.s * 0.09, 'rgba(0,0,0,0.28)');
  PAINTERS[el.type](ctx, el.s, el.color, el.variant);
  ctx.restore();
}

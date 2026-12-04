// render.js — the shared canvas kit: panels, chips, starfields, nebulae, and the
// painters that draw each class of body as a place rather than a circle.
//
// Every painter seeds its detail from the body's id (rngFor), so a body looks the
// same on every frame and every machine; only the explicitly animated parts take
// the caller's clock `t`, which the screenshot scenes hold fixed.

import { rngFor, rngRange, rngInt } from './rng.js';

export const INK = '#d9f4ff';
export const DIM = '#7fa8bd';
export const PANEL = 'rgba(7, 22, 34, 0.88)';
export const PANEL_EDGE = 'rgba(110, 200, 235, 0.45)';
export const GOLD = '#ffcf6e';
export const RED = '#ff7a6b';
export const GREEN = '#8df0a4';

/** A rounded panel with a translucent deep-space fill and a fine edge. */
export function panel(ctx, x, y, w, h, edge = PANEL_EDGE) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 8);
  ctx.fillStyle = PANEL;
  ctx.fill();
  ctx.strokeStyle = edge;
  ctx.lineWidth = 1.2;
  ctx.stroke();
}

/** A small pill of text; returns its width so callers can lay pills in a row. */
export function chip(ctx, x, y, text, fg, bg) {
  ctx.font = '700 11px "Segoe UI", system-ui, sans-serif';
  const w = ctx.measureText(text).width + 18;
  ctx.beginPath();
  ctx.roundRect(x, y, w, 20, 10);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + w / 2, y + 10.5);
  ctx.textAlign = 'left';
  return w;
}

/** The deep background: near-black blue, a few soft nebulae, two star densities. */
export function drawSpace(ctx, w, h, seedLabel) {
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#04101e');
  bg.addColorStop(0.55, '#030a16');
  bg.addColorStop(1, '#02060f');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const neb = rngFor(`nebula:${seedLabel}`);
  const nebulae = [
    ['rgba(64, 42, 140, 0.30)', 0.22, 0.28],
    ['rgba(10, 92, 110, 0.26)', 0.78, 0.62],
    ['rgba(120, 62, 18, 0.16)', 0.55, 0.12],
    ['rgba(24, 60, 130, 0.22)', 0.34, 0.85],
  ];
  for (const [colour, fx, fy] of nebulae) {
    const nx = fx * w + rngRange(neb, -40, 40);
    const ny = fy * h + rngRange(neb, -30, 30);
    const nr = rngRange(neb, 210, 340);
    const g = ctx.createRadialGradient(nx, ny, 0, nx, ny, nr);
    g.addColorStop(0, colour);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(nx - nr, ny - nr, nr * 2, nr * 2);
  }

  const stars = rngFor(`stars:${seedLabel}`);
  for (let i = 0; i < 340; i++) {
    const sx = stars() * w;
    const sy = stars() * h;
    const s = stars();
    ctx.fillStyle = s > 0.94 ? '#ffe9b8' : s > 0.8 ? '#bfe6ff' : 'rgba(210, 235, 255, 0.75)';
    ctx.globalAlpha = 0.25 + stars() * 0.75;
    const r = s > 0.97 ? 1.9 : s > 0.8 ? 1.3 : 0.8;
    ctx.fillRect(sx, sy, r, r);
  }
  ctx.globalAlpha = 1;
}

/** A shaded sphere base: lit from the upper left, dark limb at the lower right. */
function sphere(ctx, x, y, r, light, dark) {
  const g = ctx.createRadialGradient(x - r * 0.4, y - r * 0.45, r * 0.15, x, y, r * 1.05);
  g.addColorStop(0, light);
  g.addColorStop(0.55, dark);
  g.addColorStop(1, 'rgba(0,0,0,0.55)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

/** Clip to a body's disc so surface detail never spills off the world. */
function clipped(ctx, x, y, r, fn) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.clip();
  fn();
  ctx.restore();
}

function paintGasGiant(ctx, b) {
  sphere(ctx, b.x, b.y, b.r, '#f7c877', '#8a4d16');
  const rng = rngFor(b.id);
  clipped(ctx, b.x, b.y, b.r, () => {
    const bands = ['rgba(255,236,190,0.5)', 'rgba(214,138,44,0.55)', 'rgba(247,200,119,0.45)', 'rgba(166,94,28,0.5)', 'rgba(255,214,150,0.4)'];
    for (let i = 0; i < 9; i++) {
      const by = b.y - b.r + (i / 9) * b.r * 2 + rngRange(rng, -2, 2);
      ctx.fillStyle = bands[i % bands.length];
    ctx.beginPath();
      ctx.ellipse(b.x, by, b.r * 1.02, b.r * (0.09 + rng() * 0.07), 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // the storm: a pale eye that has been turning for a century
    ctx.fillStyle = 'rgba(255, 244, 214, 0.75)';
    ctx.beginPath();
    ctx.ellipse(b.x + b.r * 0.3, b.y + b.r * 0.28, b.r * 0.2, b.r * 0.11, -0.2, 0, Math.PI * 2);
    ctx.fill();
  });
}

function paintIceWorld(ctx, b) {
  sphere(ctx, b.x, b.y, b.r, '#eafcff', '#5d94b8');
  const rng = rngFor(b.id);
  clipped(ctx, b.x, b.y, b.r, () => {
    ctx.strokeStyle = 'rgba(70, 130, 170, 0.5)';
    ctx.lineWidth = 1.1;
    for (let i = 0; i < 7; i++) {
      let cx = b.x + rngRange(rng, -b.r, b.r) * 0.8;
      let cy = b.y + rngRange(rng, -b.r, b.r) * 0.8;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      for (let s = 0; s < 3; s++) {
        cx += rngRange(rng, -9, 9);
        cy += rngRange(rng, 2, 9);
        ctx.lineTo(cx, cy);
      }
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath();
    ctx.ellipse(b.x, b.y - b.r * 0.82, b.r * 0.5, b.r * 0.2, 0, 0, Math.PI * 2);
    ctx.fill();
  });
}

function paintOceanWorld(ctx, b) {
  sphere(ctx, b.x, b.y, b.r, '#5db9e8', '#0d3f77');
  const rng = rngFor(b.id);
  clipped(ctx, b.x, b.y, b.r, () => {
    ctx.strokeStyle = 'rgba(190, 235, 255, 0.4)';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 6; i++) {
      const sy = b.y + rngRange(rng, -b.r, b.r) * 0.85;
      ctx.beginPath();
      ctx.arc(b.x + rngRange(rng, -8, 8), sy, rngRange(rng, 8, 20), 0.15, Math.PI - 0.4);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath();
    ctx.ellipse(b.x - b.r * 0.34, b.y - b.r * 0.4, b.r * 0.16, b.r * 0.08, -0.6, 0, Math.PI * 2);
    ctx.fill();
  });
}

function paintDesertWorld(ctx, b) {
  sphere(ctx, b.x, b.y, b.r, '#f0b96a', '#8a5a1d');
  const rng = rngFor(b.id);
  clipped(ctx, b.x, b.y, b.r, () => {
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = `rgba(120, 72, 20, ${0.14 + rng() * 0.16})`;
      ctx.beginPath();
      ctx.ellipse(b.x + rngRange(rng, -b.r, b.r) * 0.6, b.y + rngRange(rng, -b.r, b.r) * 0.7, rngRange(rng, 6, 15), rngRange(rng, 3, 6), rngRange(rng, 0, 3), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(255, 230, 170, 0.5)';
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 4; i++) {
      const dy = b.y - b.r * 0.4 + i * b.r * 0.28;
      ctx.beginPath();
      ctx.arc(b.x, dy, b.r * 0.9, 0.3, Math.PI - 0.5);
      ctx.stroke();
    }
  });
}

function paintMoon(ctx, b) {
  sphere(ctx, b.x, b.y, b.r, '#dfe6ea', '#5d6a72');
  const rng = rngFor(b.id);
  clipped(ctx, b.x, b.y, b.r, () => {
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = 'rgba(70, 84, 94, 0.4)';
      ctx.beginPath();
      ctx.arc(b.x + rngRange(rng, -b.r, b.r) * 0.7, b.y + rngRange(rng, -b.r, b.r) * 0.7, rngRange(rng, 1.6, 4.2), 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

function paintStation(ctx, b, t) {
  ctx.save();
  ctx.translate(b.x, b.y);
  // rotating habitat ring
  ctx.save();
  ctx.rotate(t * 0.12);
  ctx.strokeStyle = '#c8d6de';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.arc(0, 0, b.r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#ffd98a';
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    ctx.fillRect(Math.cos(a) * b.r - 1.6, Math.sin(a) * b.r - 1.6, 3.2, 3.2);
  }
  ctx.restore();
  // spokes and hub
  ctx.strokeStyle = '#8fa5b0';
  ctx.lineWidth = 2.2;
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * b.r, Math.sin(a) * b.r);
    ctx.stroke();
  }
  ctx.fillStyle = '#e8f2f6';
  ctx.beginPath();
  ctx.arc(0, 0, 5.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#57c7dd';
  ctx.beginPath();
  ctx.arc(0, 0, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function paintDerelict(ctx, b, t) {
  ctx.save();
  ctx.translate(b.x, b.y);
  ctx.rotate(Math.sin(t * 0.1) * 0.16 - 0.5);
  const rng = rngFor(b.id);
  // torn keel: two hull shards with a gap where the spine broke
  ctx.fillStyle = '#77828c';
  ctx.beginPath();
  ctx.moveTo(-b.r * 1.5, -4);
  ctx.lineTo(-b.r * 0.25, -7);
  ctx.lineTo(-b.r * 0.45, 0);
  ctx.lineTo(-b.r * 0.2, 6);
  ctx.lineTo(-b.r * 1.4, 5);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#98a4ae';
  ctx.beginPath();
  ctx.moveTo(b.r * 0.35, -6);
  ctx.lineTo(b.r * 1.5, -3);
  ctx.lineTo(b.r * 1.35, 4);
  ctx.lineTo(b.r * 0.3, 6);
  ctx.lineTo(b.r * 0.5, 0);
  ctx.closePath();
  ctx.fill();
  // ribs showing through the tear
  ctx.strokeStyle = '#454f58';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(-b.r * 1.2 + i * 7, -4.4);
    ctx.lineTo(-b.r * 1.15 + i * 7, 4.6);
    ctx.stroke();
  }
  ctx.restore();
  // drifting debris
  ctx.fillStyle = 'rgba(170, 182, 192, 0.8)';
  const deb = rngFor(`${b.id}:debris`);
  for (let i = 0; i < 9; i++) {
    const dx = rngRange(deb, -b.r * 2.1, b.r * 2.1);
    const dy = rngRange(deb, -b.r * 1.1, b.r * 1.1);
    ctx.fillRect(b.x + dx, b.y + dy, rngRange(deb, 1.5, 3.4), rngRange(deb, 1.5, 3));
  }
}

function paintAnomaly(ctx, b, t) {
  const pulse = 1 + Math.sin(t * 1.4) * 0.06;
  const glow = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r * 2.3 * pulse);
  glow.addColorStop(0, 'rgba(216, 160, 255, 0.5)');
  glow.addColorStop(0.5, 'rgba(128, 70, 220, 0.22)');
  glow.addColorStop(1, 'rgba(80, 30, 160, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(b.x - b.r * 2.4, b.y - b.r * 2.4, b.r * 4.8, b.r * 4.8);
  for (let i = 0; i < 3; i++) {
    ctx.strokeStyle = `rgba(226, 190, 255, ${0.75 - i * 0.2})`;
    ctx.lineWidth = 2 - i * 0.4;
    ctx.beginPath();
    ctx.arc(b.x, b.y, (b.r * (0.45 + i * 0.3)) * pulse, t * (0.25 + i * 0.12) + i * 2.1, t * (0.25 + i * 0.12) + i * 2.1 + 4.4);
    ctx.stroke();
  }
  ctx.fillStyle = '#f4e8ff';
  ctx.beginPath();
  ctx.arc(b.x, b.y, 3, 0, Math.PI * 2);
  ctx.fill();
}

function paintBelt(ctx, b) {
  const rng = rngFor(b.id);
  for (let i = 0; i < 30; i++) {
    const a = rng() * Math.PI * 2;
    const d = Math.sqrt(rng()) * b.r * 1.5;
    const ax = b.x + Math.cos(a) * d * 1.25;
    const ay = b.y + Math.sin(a) * d * 0.72;
    const s = rngRange(rng, 2.2, 6.4);
    ctx.fillStyle = rng() > 0.24 ? '#8b93a0' : '#c9a45c';
    ctx.beginPath();
    ctx.ellipse(ax, ay, s, s * rngRange(rng, 0.55, 0.9), rngRange(rng, 0, 3), 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(ax - s * 0.4, ay - s * 0.4, s * 0.5, s * 0.3);
  }
}

const PAINTERS = {
  gas: paintGasGiant,
  ice: paintIceWorld,
  ocean: paintOceanWorld,
  desert: paintDesertWorld,
  moon: paintMoon,
  station: paintStation,
  derelict: paintDerelict,
  anomaly: paintAnomaly,
  belt: paintBelt,
};

/** Draw one body at its map position, with a soft rim light so it lifts off the dark. */
export function paintBody(ctx, body, t) {
  if (body.cls !== 'belt' && body.cls !== 'anomaly') {
    ctx.strokeStyle = 'rgba(160, 220, 250, 0.20)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(body.x, body.y, body.r + 2.5, 0, Math.PI * 2);
    ctx.stroke();
  }
  PAINTERS[body.cls](ctx, body, t);
}

/**
 * A big hero portrait of one body for the orbit and surface scenes: the same
 * painters, re-centred and re-scaled by temporarily moving the body's anchor.
 */
export function paintBodyAt(ctx, body, x, y, r, t) {
  const moved = { ...body, x, y, r };
  PAINTERS[body.cls](ctx, moved, t);
}

/** A body's name in capitals with a small class line under it. */
export function drawBodyLabel(ctx, body, sub) {
  ctx.textAlign = 'center';
  ctx.font = '700 13px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = INK;
  ctx.shadowColor = 'rgba(0,0,0,0.9)';
  ctx.shadowBlur = 5;
  ctx.fillText(body.name, body.x, body.y - body.r - 12);
  if (sub) {
    ctx.font = '10px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = DIM;
    ctx.fillText(sub, body.x, body.y - body.r - 1);
  }
  ctx.shadowBlur = 0;
  ctx.textAlign = 'left';
}

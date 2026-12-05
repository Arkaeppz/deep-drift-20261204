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
    ['rgba(150, 40, 90, 0.13)', 0.88, 0.16],
  ];
  for (const [colour, fx, fy] of nebulae) {
    const nx = fx * w + rngRange(neb, -40, 40);
    const ny = fy * h + rngRange(neb, -30, 30);
    const nr = rngRange(neb, 210, 340);
    // two passes per cloud: a broad wash, then a denser knotted core off-centre
    for (const [scale, cx, cy] of [[1, nx, ny], [0.55, nx + rngRange(neb, -50, 50), ny + rngRange(neb, -36, 36)]]) {
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, nr * scale);
      g.addColorStop(0, colour);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(cx - nr * scale, cy - nr * scale, nr * scale * 2, nr * scale * 2);
    }
  }

  // the galactic band: a diagonal river of faint stars running corner to corner
  const band = rngFor(`band:${seedLabel}`);
  ctx.fillStyle = 'rgba(190, 215, 255, 0.5)';
  for (let i = 0; i < 420; i++) {
    const bx = band() * w;
    const by = bx * 0.42 - 90 + (band() + band() + band() - 1.5) * 95;
    if (by < 0 || by > h) continue;
    ctx.globalAlpha = 0.05 + band() * 0.22;
    ctx.fillRect(bx, by, 1.1, 1.1);
  }

  const stars = rngFor(`stars:${seedLabel}`);
  for (let i = 0; i < 560; i++) {
    const sx = stars() * w;
    const sy = stars() * h;
    const s = stars();
    ctx.fillStyle = s > 0.94 ? '#ffe9b8' : s > 0.8 ? '#bfe6ff' : 'rgba(210, 235, 255, 0.75)';
    ctx.globalAlpha = 0.25 + stars() * 0.75;
    const r = s > 0.97 ? 1.9 : s > 0.8 ? 1.3 : 0.8;
    ctx.fillRect(sx, sy, r, r);
    if (s > 0.985) {
      // the brightest few carry a cross sparkle
      ctx.globalAlpha *= 0.55;
      ctx.fillRect(sx - 3.4, sy + r / 2 - 0.5, r + 6.8, 1);
      ctx.fillRect(sx + r / 2 - 0.5, sy - 3.4, 1, r + 6.8);
    }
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

/** One half of a ring system: the far arc before the sphere, the near arc after. */
function paintRingHalf(ctx, b, front) {
  ctx.save();
  ctx.translate(b.x, b.y);
  ctx.rotate(-0.28);
  for (const [rx, lw, style] of [[1.95, 3.2, 'rgba(226, 232, 238, 0.55)'], [1.72, 5.5, 'rgba(188, 200, 214, 0.4)'], [1.5, 2.2, 'rgba(240, 246, 250, 0.5)']]) {
    ctx.strokeStyle = style;
    ctx.lineWidth = lw * Math.max(0.55, b.r / 34);
    ctx.beginPath();
    ctx.ellipse(0, 0, b.r * rx, b.r * rx * 0.30, 0, front ? 0.12 : Math.PI + 0.12, front ? Math.PI - 0.12 : Math.PI * 2 - 0.12);
    ctx.stroke();
  }
  ctx.restore();
}

function paintGasGiant(ctx, b) {
  if (b.rings) paintRingHalf(ctx, b, false);
  sphere(ctx, b.x, b.y, b.r, '#f7c877', '#8a4d16');
  const rng = rngFor(b.id);
  clipped(ctx, b.x, b.y, b.r, () => {
    const bands = ['rgba(255,236,190,0.5)', 'rgba(214,138,44,0.55)', 'rgba(247,200,119,0.45)', 'rgba(166,94,28,0.5)', 'rgba(255,214,150,0.4)'];
    for (let i = 0; i < 13; i++) {
      const by = b.y - b.r + (i / 13) * b.r * 2 + rngRange(rng, -2, 2);
      ctx.fillStyle = bands[i % bands.length];
      ctx.beginPath();
      // each band edge wanders a little, so the weather reads as flow, not stripes
      for (let px = -b.r; px <= b.r; px += b.r / 6) {
        const py = by + Math.sin(px * 0.05 + i * 1.7) * b.r * 0.016;
        if (px === -b.r) ctx.moveTo(b.x + px, py);
        else ctx.lineTo(b.x + px, py);
      }
      ctx.lineTo(b.x + b.r, by + b.r * 0.16);
      ctx.lineTo(b.x - b.r, by + b.r * 0.16);
      ctx.closePath();
      ctx.fill();
    }
    // turbulence: small chevron eddies riding the band boundaries
    ctx.strokeStyle = 'rgba(120, 62, 16, 0.35)';
    ctx.lineWidth = Math.max(1, b.r * 0.03);
    for (let i = 0; i < 7; i++) {
      const ex = b.x + rngRange(rng, -0.8, 0.8) * b.r;
      const ey = b.y + rngRange(rng, -0.75, 0.75) * b.r;
      const s = b.r * (0.08 + rng() * 0.07);
      ctx.beginPath();
      ctx.arc(ex, ey, s, 0.4, Math.PI - 0.6);
      ctx.stroke();
    }
    // two storms: a pale eye that has been turning for a century, and its younger rival
    ctx.fillStyle = 'rgba(255, 244, 214, 0.75)';
    ctx.beginPath();
    ctx.ellipse(b.x + b.r * 0.3, b.y + b.r * 0.28, b.r * 0.2, b.r * 0.11, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(166, 94, 28, 0.6)';
    ctx.lineWidth = Math.max(1, b.r * 0.025);
    ctx.beginPath();
    ctx.ellipse(b.x + b.r * 0.3, b.y + b.r * 0.28, b.r * 0.24, b.r * 0.14, -0.2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 226, 170, 0.55)';
    ctx.beginPath();
    ctx.ellipse(b.x - b.r * 0.42, b.y - b.r * 0.3, b.r * 0.12, b.r * 0.065, 0.3, 0, Math.PI * 2);
    ctx.fill();
  });
  if (b.rings) paintRingHalf(ctx, b, true);
}

function paintIceWorld(ctx, b) {
  sphere(ctx, b.x, b.y, b.r, '#eafcff', '#5d94b8');
  const rng = rngFor(b.id);
  const u = Math.max(0.5, b.r / 30);
  clipped(ctx, b.x, b.y, b.r, () => {
    // crevasses: broad blue-shadow fractures under the cracks
    ctx.fillStyle = 'rgba(50, 105, 150, 0.28)';
    for (let i = 0; i < 4; i++) {
      const cx = b.x + rngRange(rng, -b.r, b.r) * 0.66;
      const cy = b.y + rngRange(rng, -b.r, b.r) * 0.66;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rngRange(rng, 8, 18) * u, rngRange(rng, 3, 6) * u, rngRange(rng, 0, 3), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(70, 130, 170, 0.55)';
    ctx.lineWidth = 1.1;
    for (let i = 0; i < 12; i++) {
      let cx = b.x + rngRange(rng, -b.r, b.r) * 0.8;
      let cy = b.y + rngRange(rng, -b.r, b.r) * 0.8;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      for (let s = 0; s < 4; s++) {
        cx += rngRange(rng, -9, 9) * u;
        cy += rngRange(rng, 2, 9) * u;
        ctx.lineTo(cx, cy);
      }
      ctx.stroke();
    }
    // sun glints on the ice
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    for (let i = 0; i < 6; i++) {
      ctx.fillRect(b.x + rngRange(rng, -b.r, b.r) * 0.7, b.y + rngRange(rng, -b.r, b.r) * 0.7, 1.8 * u, 1.8 * u);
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
    // current spirals: two slow gyres turning against each other
    for (const [gx, gy, dir] of [[-0.3, -0.18, 1], [0.34, 0.3, -1]]) {
      ctx.strokeStyle = 'rgba(160, 225, 255, 0.4)';
      ctx.lineWidth = Math.max(1.1, b.r * 0.035);
      ctx.beginPath();
      for (let a = 0; a < Math.PI * 3.4; a += 0.3) {
        const rr = (a / (Math.PI * 3.4)) * b.r * 0.34;
        const px = b.x + gx * b.r + Math.cos(a * dir) * rr;
        const py = b.y + gy * b.r + Math.sin(a * dir) * rr * 0.62;
        if (a === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(190, 235, 255, 0.4)';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 9; i++) {
      const sy = b.y + rngRange(rng, -b.r, b.r) * 0.85;
      ctx.beginPath();
      ctx.arc(b.x + rngRange(rng, -8, 8), sy, rngRange(rng, 8, 20), 0.15, Math.PI - 0.4);
      ctx.stroke();
    }
    // whitecaps and the sun's glitter path
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    for (let i = 0; i < 7; i++) {
      ctx.fillRect(b.x + rngRange(rng, -b.r, b.r) * 0.75, b.y + rngRange(rng, -b.r, b.r) * 0.8, rngRange(rng, 2, 5), 1.4);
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
  const u = Math.max(0.5, b.r / 30);
  clipped(ctx, b.x, b.y, b.r, () => {
    for (let i = 0; i < 9; i++) {
      ctx.fillStyle = `rgba(120, 72, 20, ${0.14 + rng() * 0.16})`;
      ctx.beginPath();
      ctx.ellipse(b.x + rngRange(rng, -b.r, b.r) * 0.6, b.y + rngRange(rng, -b.r, b.r) * 0.7, rngRange(rng, 6, 15) * u, rngRange(rng, 3, 6) * u, rngRange(rng, 0, 3), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(255, 230, 170, 0.5)';
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 6; i++) {
      const dy = b.y - b.r * 0.55 + i * b.r * 0.22;
      ctx.beginPath();
      ctx.arc(b.x, dy, b.r * 0.9, 0.3, Math.PI - 0.5);
      ctx.stroke();
    }
    // the glass: bright facets where the dunes have melted and set
    ctx.fillStyle = 'rgba(230, 250, 255, 0.75)';
    for (let i = 0; i < 5; i++) {
      const gx = b.x + rngRange(rng, -b.r, b.r) * 0.65;
      const gy = b.y + rngRange(rng, -b.r, b.r) * 0.65;
      const s = rngRange(rng, 2, 4.4) * u;
      ctx.beginPath();
      ctx.moveTo(gx, gy - s);
      ctx.lineTo(gx + s, gy + s * 0.6);
      ctx.lineTo(gx - s, gy + s * 0.6);
      ctx.closePath();
      ctx.fill();
    }
  });
}

function paintMoon(ctx, b) {
  sphere(ctx, b.x, b.y, b.r, '#dfe6ea', '#5d6a72');
  const rng = rngFor(b.id);
  const u = Math.max(0.5, b.r / 26);
  clipped(ctx, b.x, b.y, b.r, () => {
    // maria: broad dark plains first, then the crater field over them
    ctx.fillStyle = 'rgba(90, 104, 116, 0.35)';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.ellipse(b.x + rngRange(rng, -b.r, b.r) * 0.45, b.y + rngRange(rng, -b.r, b.r) * 0.45, rngRange(rng, 6, 11) * u, rngRange(rng, 4, 8) * u, rngRange(rng, 0, 3), 0, Math.PI * 2);
      ctx.fill();
    }
    for (let i = 0; i < 13; i++) {
      const cx = b.x + rngRange(rng, -b.r, b.r) * 0.74;
      const cy = b.y + rngRange(rng, -b.r, b.r) * 0.74;
      const cr = rngRange(rng, 1.6, 4.6) * u;
      ctx.fillStyle = 'rgba(70, 84, 94, 0.45)';
      ctx.beginPath();
      ctx.arc(cx, cy, cr, 0, Math.PI * 2);
      ctx.fill();
      // the lit rim: a pale crescent on the crater's upper-left edge
      ctx.strokeStyle = 'rgba(245, 250, 252, 0.65)';
      ctx.lineWidth = Math.max(0.8, u * 0.8);
      ctx.beginPath();
      ctx.arc(cx, cy, cr, Math.PI * 0.85, Math.PI * 1.55);
      ctx.stroke();
    }
  });
}

function paintStation(ctx, b, t) {
  ctx.save();
  ctx.translate(b.x, b.y);
  // solar wings: two panel arrays reaching off the ring, tilted to the light
  ctx.save();
  ctx.rotate(0.5);
  for (const side of [-1, 1]) {
    ctx.fillStyle = '#274b8f';
    ctx.fillRect(side * b.r * 1.06, -b.r * 0.30, side * b.r * 0.85, b.r * 0.6);
    ctx.strokeStyle = 'rgba(150, 200, 255, 0.65)';
    ctx.lineWidth = 1;
    for (let i = 1; i < 4; i++) {
      const gx = side * b.r * 1.06 + side * i * b.r * 0.21;
      ctx.beginPath();
      ctx.moveTo(gx, -b.r * 0.30);
      ctx.lineTo(gx, b.r * 0.30);
      ctx.stroke();
    }
  }
  ctx.restore();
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
  // the docking beacon, blinking on the hub's mast
  const blink = 0.45 + 0.55 * Math.abs(Math.sin(t * 2.2));
  ctx.strokeStyle = '#8fa5b0';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(0, -4);
  ctx.lineTo(0, -b.r * 0.52);
  ctx.stroke();
  ctx.fillStyle = `rgba(255, 96, 80, ${blink})`;
  ctx.beginPath();
  ctx.arc(0, -b.r * 0.55, 2.2, 0, Math.PI * 2);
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
  for (let i = 0; i < 52; i++) {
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

function paintLavaWorld(ctx, b) {
  sphere(ctx, b.x, b.y, b.r, '#5a3a30', '#170b08');
  const rng = rngFor(b.id);
  const u = Math.max(0.5, b.r / 30);
  clipped(ctx, b.x, b.y, b.r, () => {
    // ash clouds: soft dark drifts across the face
    ctx.fillStyle = 'rgba(20, 12, 10, 0.5)';
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.ellipse(b.x + rngRange(rng, -b.r, b.r) * 0.6, b.y + rngRange(rng, -b.r, b.r) * 0.7, rngRange(rng, 8, 16) * u, rngRange(rng, 3, 6) * u, rngRange(rng, 0, 3), 0, Math.PI * 2);
      ctx.fill();
    }
    // the crack network: glowing fractures wandering down the crust
    for (let i = 0; i < 6; i++) {
      let cx = b.x + rngRange(rng, -b.r, b.r) * 0.7;
      let cy = b.y - b.r * rngRange(rng, 0.2, 0.8);
      const pts = [[cx, cy]];
      const segs = 3 + Math.floor(rng() * 3);
      for (let s = 0; s < segs; s++) {
        cx += rngRange(rng, -7, 7) * u;
        cy += rngRange(rng, 5, 11) * u;
        pts.push([cx, cy]);
      }
      for (const [w, style] of [[3.4 * u, 'rgba(255, 90, 20, 0.35)'], [1.5 * u, '#ffb03a'], [0.8 * u, '#ffe9a8']]) {
        ctx.strokeStyle = style;
        ctx.lineWidth = w;
        ctx.beginPath();
        pts.forEach(([px, py], j) => (j === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
        ctx.stroke();
      }
    }
    // ember lakes: pools where the crust has given up entirely
    for (let i = 0; i < 3; i++) {
      const ex = b.x + rngRange(rng, -b.r, b.r) * 0.55;
      const ey = b.y + rngRange(rng, -b.r, b.r) * 0.55;
      const er = rngRange(rng, 4, 8) * u;
      const g = ctx.createRadialGradient(ex, ey, 0, ex, ey, er);
      g.addColorStop(0, '#ffd23c');
      g.addColorStop(0.6, '#ff7a1a');
      g.addColorStop(1, 'rgba(200, 50, 0, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(ex, ey, er, er * 0.6, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  // heat shimmer at the limb: a faint orange halo
  ctx.strokeStyle = 'rgba(255, 110, 40, 0.30)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(b.x, b.y, b.r + 2, Math.PI * 0.9, Math.PI * 1.7);
  ctx.stroke();
}

function paintJungleWorld(ctx, b) {
  sphere(ctx, b.x, b.y, b.r, '#3f9e58', '#0d3a1e');
  const rng = rngFor(b.id);
  const u = Math.max(0.5, b.r / 30);
  clipped(ctx, b.x, b.y, b.r, () => {
    // canopy patchwork: dark and bright green crowns packed over the face
    for (let i = 0; i < 16; i++) {
      ctx.fillStyle = rng() > 0.5 ? 'rgba(16, 84, 38, 0.55)' : 'rgba(96, 190, 96, 0.4)';
      ctx.beginPath();
      ctx.arc(b.x + rngRange(rng, -b.r, b.r) * 0.78, b.y + rngRange(rng, -b.r, b.r) * 0.78, rngRange(rng, 3.5, 8) * u, 0, Math.PI * 2);
      ctx.fill();
    }
    // cloud swirls: white weather dragged across the green
    ctx.strokeStyle = 'rgba(240, 250, 240, 0.5)';
    ctx.lineWidth = Math.max(1.2, 1.8 * u);
    for (let i = 0; i < 5; i++) {
      const sy = b.y + rngRange(rng, -b.r, b.r) * 0.8;
      ctx.beginPath();
      ctx.arc(b.x + rngRange(rng, -8, 8), sy, rngRange(rng, 9, 20) * u, 0.2, Math.PI - 0.5);
      ctx.stroke();
    }
    // a river's glint, catching the light on its way down
    ctx.strokeStyle = 'rgba(140, 230, 255, 0.65)';
    ctx.lineWidth = Math.max(1, 1.3 * u);
    ctx.beginPath();
    let rx = b.x - b.r * 0.5;
    let ry = b.y - b.r * 0.55;
    ctx.moveTo(rx, ry);
    for (let s = 0; s < 4; s++) {
      rx += rngRange(rng, 4, 9) * u;
      ry += rngRange(rng, 5, 9) * u;
      ctx.lineTo(rx, ry);
    }
    ctx.stroke();
  });
}

function paintComet(ctx, b) {
  // the tail streams up-left, away from the sun the comet is falling toward
  const tailLen = Math.min(b.r * 4.2, 300);
  const tx = -0.78;
  const ty = -0.62;
  const px = -ty;
  const py = tx;
  for (const [half, style] of [[0.16, 'rgba(150, 210, 255, 0.30)'], [0.07, 'rgba(215, 240, 255, 0.5)']]) {
    const grad = ctx.createLinearGradient(b.x, b.y, b.x + tx * tailLen, b.y + ty * tailLen);
    grad.addColorStop(0, style);
    grad.addColorStop(1, 'rgba(150, 210, 255, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(b.x + px * b.r * half, b.y + py * b.r * half);
    ctx.lineTo(b.x + tx * tailLen, b.y + ty * tailLen);
    ctx.lineTo(b.x - px * b.r * half, b.y - py * b.r * half);
    ctx.closePath();
    ctx.fill();
  }
  // the coma: a bright haze around a dirty-snowball nucleus
  const coma = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r * 1.25);
  coma.addColorStop(0, 'rgba(235, 250, 255, 0.95)');
  coma.addColorStop(0.45, 'rgba(170, 220, 250, 0.45)');
  coma.addColorStop(1, 'rgba(140, 200, 250, 0)');
  ctx.fillStyle = coma;
  ctx.beginPath();
  ctx.arc(b.x, b.y, b.r * 1.25, 0, Math.PI * 2);
  ctx.fill();
  sphere(ctx, b.x, b.y, Math.max(3.5, b.r * 0.42), '#f4fbff', '#7d94a4');
  const rng = rngFor(b.id);
  ctx.fillStyle = 'rgba(90, 110, 122, 0.6)';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(b.x + rngRange(rng, -0.25, 0.25) * b.r, b.y + rngRange(rng, -0.25, 0.25) * b.r, Math.max(0.8, b.r * 0.09), 0, Math.PI * 2);
    ctx.fill();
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
  lava: paintLavaWorld,
  jungle: paintJungleWorld,
  comet: paintComet,
};

/** Draw one body at its map position, with a soft rim light so it lifts off the dark. */
export function paintBody(ctx, body, t) {
  if (body.cls !== 'belt' && body.cls !== 'anomaly' && body.cls !== 'comet') {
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

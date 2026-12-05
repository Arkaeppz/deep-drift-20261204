// landing.js — the surface scene: FIREFLY down on a world, walking its survey
// sites. Each landable body grows its own ground from its seed — Sable's glass
// dunes, Tess's bright ice under Korvath's huge sky, Nimbus-9's white vault plain —
// and lays out three survey sites, well separated, one of which holds the find.
//
// The player walks the probe with A / D and surveys with E. A surveyed site pays
// data and a day; the find site pays the codex entry the body was holding.

import { rngFor, rngRange, rngInt } from './rng.js';
import { panel, INK, DIM, GOLD, GREEN } from './render.js';
import { drawFirefly } from './craft.js';
import { drawLogPanel, drawBanner } from './hud.js';
import { paintBodyAt } from './render.js';
import { BODY_BY_ID } from './bodies.js';

// Per-class surface dressing: sky, ground, and the features that stud the horizon.
const SURFACES = {
  desert: {
    sky: ['#2b1608', '#6e3c14', '#a86a28'], ground: '#7a4d1c', groundDark: '#54330f',
    feature: 'dune', accent: '#ffd98a',
  },
  ice: {
    sky: ['#0a2036', '#2c5a80', '#7fb2d9'], ground: '#cfe9f7', groundDark: '#8fb8d4',
    feature: 'spire', accent: '#ffffff',
  },
  moon: {
    sky: ['#01030a', '#04101e', '#0a2036'], ground: '#9aa6ae', groundDark: '#5d6a72',
    feature: 'crater', accent: '#ffe9b8',
  },
  lava: {
    sky: ['#120303', '#380b06', '#6e2410'], ground: '#33231c', groundDark: '#150d0a',
    feature: 'spire', accent: '#ff9a3c',
  },
  jungle: {
    sky: ['#03130a', '#0c3520', '#1d6a3e'], ground: '#1e5a34', groundDark: '#0d2f1a',
    feature: 'tree', accent: '#b6ff9e',
  },
  ocean: {
    sky: ['#062a33', '#0d5a66', '#2e8b8b'], ground: '#14666b', groundDark: '#083f45',
    feature: 'reef', accent: '#bdf3e4',
  },
};

/** The three survey-site x positions for a body, seeded and well separated. */
export function siteLayout(body) {
  const rng = rngFor(`sites:${body.id}`);
  const first = 300 + rngInt(rng, 0, 60);
  const second = first + 320 + rngInt(rng, 0, 60);
  const third = second + 320 + rngInt(rng, 0, 60);
  return [first, second, third];
}

/** Which site holds the find (0-based), seeded per body. */
export function findSiteIndex(body) {
  return rngInt(rngFor(`findsite:${body.id}`), 0, 2);
}

/** The ground line's height at x: a smooth seeded roll, shared by draw and walk. */
export function groundY(body, x) {
  const rng = rngFor(`ground:${body.id}`);
  const a = rngRange(rng, 6, 14);
  const b = rngRange(rng, 3, 8);
  const p = rngRange(rng, 0, 6);
  return 502 + Math.sin(x * 0.006 + p) * a + Math.sin(x * 0.017 + p * 2) * b;
}

/**
 * Two silhouette ridge lines behind the ground, so the middle of the frame has
 * depth: a far crest and a near crest, each a seeded rolling path in a darker
 * shade of the ground's own colour.
 */
function drawRidges(ctx, body, surf) {
  const layers = [
    { base: 388, amp: 20, alpha: 0.22, seed: 'farfar' },
    { base: 428, amp: 16, alpha: 0.4, seed: 'far' },
    { base: 472, amp: 12, alpha: 0.65, seed: 'near' },
  ];
  for (const layer of layers) {
    const rng = rngFor(`ridge:${layer.seed}:${body.id}`);
    const p1 = rngRange(rng, 0, 6);
    const p2 = rngRange(rng, 0, 6);
    ctx.globalAlpha = layer.alpha;
    ctx.fillStyle = surf.groundDark;
    ctx.beginPath();
    ctx.moveTo(0, 720);
    for (let x = 0; x <= 1280; x += 20) {
      const y = layer.base + Math.sin(x * 0.004 + p1) * layer.amp + Math.sin(x * 0.011 + p2) * layer.amp * 0.5;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(1280, 720);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  // a lit crest along the near ridge, so the dune/ridge line catches the light
  // instead of reading as a flat band — strongest on Sable, a whisper elsewhere
  const rng = rngFor(`ridge:near:${body.id}`);
  const p1 = rngRange(rng, 0, 6);
  const p2 = rngRange(rng, 0, 6);
  ctx.strokeStyle = body.cls === 'desert' ? surf.accent : '#ffffff';
  ctx.globalAlpha = body.cls === 'desert' ? 0.4 : 0.13;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  for (let x = 0; x <= 1280; x += 20) {
    const y = 472 + Math.sin(x * 0.004 + p1) * 12 + Math.sin(x * 0.011 + p2) * 6;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.globalAlpha = 1;
}

/** Small stones and shards scattered over the ground band, glinting once or twice. */
function drawScatter(ctx, body, surf) {
  const rng = rngFor(`scatter:${body.id}`);
  for (let i = 0; i < 30; i++) {
    const sx = rng() * 1280;
    const sy = groundY(body, sx) + 14 + rng() * 120;
    const s = rngRange(rng, 3, 9);
    ctx.fillStyle = rng() > 0.22 ? surf.groundDark : surf.accent;
    ctx.beginPath();
    ctx.moveTo(sx - s, sy);
    ctx.lineTo(sx, sy - s * 0.8);
    ctx.lineTo(sx + s, sy);
    ctx.closePath();
    ctx.fill();
  }
  // foreground tufts along the bottom edge, so the near ground has texture too
  ctx.strokeStyle = surf.groundDark;
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 26; i++) {
    const sx = rng() * 1280;
    const sy = 668 + rng() * 44;
    const s = rngRange(rng, 5, 11);
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx - s * 0.4, sy - s);
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + s * 0.3, sy - s * 1.25);
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + s * 0.7, sy - s * 0.7);
    ctx.stroke();
  }
  // on Cinder the ground itself is lit: pools of melt glowing between the rocks
  if (body.cls === 'lava') {
    for (let i = 0; i < 4; i++) {
      const sx = rng() * 1280;
      const sy = groundY(body, sx) + 26 + rng() * 90;
      const s = rngRange(rng, 22, 46);
      const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, s);
      g.addColorStop(0, 'rgba(255, 190, 60, 0.95)');
      g.addColorStop(0.55, 'rgba(255, 110, 25, 0.75)');
      g.addColorStop(1, 'rgba(200, 50, 0, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(sx, sy, s, s * 0.3, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

/**
 * Strata: sediment bands that follow the ground's own roll below the surface
 * line, so the ground band reads as cut earth, not a flat colour wash.
 */
function drawStrata(ctx, body, surf) {
  const bands = [
    { off: 20, alpha: 0.35, w: 2.2 },
    { off: 44, alpha: 0.28, w: 3 },
    { off: 74, alpha: 0.22, w: 2.4 },
    { off: 112, alpha: 0.16, w: 3.4 },
    { off: 158, alpha: 0.12, w: 2.6 },
  ];
  ctx.strokeStyle = surf.groundDark;
  for (const band of bands) {
    ctx.globalAlpha = band.alpha;
    ctx.lineWidth = band.w;
    ctx.beginPath();
    for (let x = 0; x <= 1280; x += 24) {
      const y = groundY(body, x) + band.off + Math.sin(x * 0.02 + band.off) * 3;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // short pale flecks in the top band — exposed mineral seams catching light
  const rng = rngFor(`strata:${body.id}`);
  ctx.strokeStyle = surf.accent;
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 22; i++) {
    const sx = rng() * 1280;
    const sy = groundY(body, sx) + 12 + rng() * 42;
    const len = rngRange(rng, 10, 34);
    ctx.globalAlpha = rngRange(rng, 0.12, 0.3);
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + len, sy + rngRange(rng, -2, 2));
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

/**
 * Mid-distance silhouettes behind the ground line, per class: Solace's layered
 * canopy wall, Sable's far glass spires on the horizon. Fills the band between
 * the ridges and the horizon so the mid-frame is never bare gradient.
 */
function drawThemeBackdrop(ctx, body, surf) {
  const rng = rngFor(`backdrop:${body.id}`);
  if (body.cls === 'jungle') {
    for (const layer of [{ base: 452, dark: 0.5, h: 130 }, { base: 478, dark: 0.75, h: 96 }]) {
      ctx.fillStyle = surf.groundDark;
      ctx.globalAlpha = layer.dark;
      for (let i = 0; i < 9; i++) {
        const fx = rng() * 1280;
        const fw = rngRange(rng, 90, 190);
        const fh = layer.h * rngRange(rng, 0.7, 1.15);
        ctx.fillRect(fx - 3, layer.base - fh * 0.4, 6, fh * 0.4);
        for (let c = 0; c < 4; c++) {
          ctx.beginPath();
          ctx.arc(fx + rngRange(rng, -fw * 0.3, fw * 0.3), layer.base - fh * (0.4 + rng() * 0.4), fw * rngRange(rng, 0.18, 0.3), 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    }
  } else if (body.cls === 'desert') {
    // far glass spires: pale shard silhouettes standing on the horizon line,
    // tall enough to break up the whole band between sky and ground
    ctx.fillStyle = surf.accent;
    for (let i = 0; i < 12; i++) {
      const fx = rng() * 1280;
      const fh = rngRange(rng, 48, 148);
      const fw = rngRange(rng, 8, 19);
      const gy = 452 + Math.sin(fx * 0.004) * 14;
      ctx.globalAlpha = rngRange(rng, 0.15, 0.32);
      ctx.beginPath();
      ctx.moveTo(fx - fw, gy);
      ctx.lineTo(fx, gy - fh);
      ctx.lineTo(fx + fw * 0.6, gy);
      ctx.closePath();
      ctx.fill();
      // a companion splinter beside the tall ones
      if (fh > 95) {
        ctx.beginPath();
        ctx.moveTo(fx + fw * 0.8, gy);
        ctx.lineTo(fx + fw * 1.5, gy - fh * 0.55);
        ctx.lineTo(fx + fw * 1.9, gy);
        ctx.closePath();
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }
}

/**
 * Ground-level theme detail, per class — the texture that makes each world's
 * surface its own: glass-shard clusters on Sable, glowing cracks on Cinder,
 * undergrowth on Solace, foam and reef shadow on Brine, crevasses on the ice.
 */
function drawThemeGround(ctx, body, surf) {
  const rng = rngFor(`theme:${body.id}`);
  if (body.cls === 'desert') {
    // glass-shard clusters: fans of tall translucent shards, tips glinting
    for (let i = 0; i < 9; i++) {
      const cx = rng() * 1280;
      const cy = groundY(body, cx) + rngRange(rng, 2, 26);
      const n = rngInt(rng, 3, 5);
      for (let sIdx = 0; sIdx < n; sIdx++) {
        const h = rngRange(rng, 18, 46);
        const lean = (sIdx - (n - 1) / 2) * 5;
        ctx.fillStyle = 'rgba(255, 224, 160, 0.34)';
        ctx.beginPath();
        ctx.moveTo(cx + lean - 3.4, cy);
        ctx.lineTo(cx + lean, cy - h);
        ctx.lineTo(cx + lean + 3.4, cy);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = 'rgba(255, 248, 225, 0.9)';
        ctx.fillRect(cx + lean - 0.8, cy - h - 1, 1.6, 1.6);
      }
    }
    // wind-scoured ripple lines running with the dunes
    ctx.strokeStyle = surf.groundDark;
    ctx.lineWidth = 1.3;
    for (let i = 0; i < 16; i++) {
      const sx = rng() * 1280;
      const sy = groundY(body, sx) + 18 + rng() * 110;
      ctx.globalAlpha = rngRange(rng, 0.25, 0.5);
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(sx + 26, sy - 4, sx + rngRange(rng, 44, 78), sy);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  } else if (body.cls === 'lava') {
    // cracked ground: jagged fissures with a molten seam glowing inside
    for (let i = 0; i < 11; i++) {
      let px = rng() * 1280;
      let py = groundY(body, px) + 16 + rng() * 96;
      const segs = rngInt(rng, 3, 5);
      const pts = [[px, py]];
      for (let sIdx = 0; sIdx < segs; sIdx++) {
        px += rngRange(rng, 14, 44) * (rng() > 0.4 ? 1 : -1);
        py += rngRange(rng, -5, 9);
        pts.push([px, py]);
      }
      ctx.strokeStyle = 'rgba(255, 110, 25, 0.55)';
      ctx.lineWidth = 3.6;
      ctx.beginPath();
      pts.forEach(([x, y], j) => (j === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
      ctx.stroke();
      ctx.strokeStyle = '#0a0503';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      pts.forEach(([x, y], j) => (j === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 200, 90, 0.85)';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      pts.forEach(([x, y], j) => (j === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
      ctx.stroke();
    }
    // embers drifting just above the ground, not only in the sky
    for (let i = 0; i < 20; i++) {
      const ex = rng() * 1280;
      ctx.fillStyle = `rgba(255, ${150 + Math.floor(rng() * 80)}, 60, ${0.3 + rng() * 0.5})`;
      ctx.fillRect(ex, groundY(body, ex) - rngRange(rng, 4, 60), 2, 2);
    }
  } else if (body.cls === 'jungle') {
    // undergrowth: bush mounds and fern fans packed along the ground line
    for (let i = 0; i < 16; i++) {
      const bx = rng() * 1280;
      const by = groundY(body, bx) + rngRange(rng, 0, 20);
      const bw = rngRange(rng, 22, 52);
      ctx.fillStyle = surf.groundDark;
      for (let c = 0; c < 3; c++) {
        ctx.beginPath();
        ctx.arc(bx + rngRange(rng, -bw * 0.3, bw * 0.3), by, bw * rngRange(rng, 0.2, 0.34), Math.PI, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = surf.groundDark;
      ctx.lineWidth = 1.6;
      for (let f = 0; f < 4; f++) {
        const a = -Math.PI * (0.2 + rng() * 0.6);
        ctx.beginPath();
        ctx.moveTo(bx, by + 2);
        ctx.lineTo(bx + Math.cos(a) * bw * 0.5, by + 2 + Math.sin(a) * bw * 0.42);
        ctx.stroke();
      }
    }
  } else if (body.cls === 'ocean') {
    // shoreline foam: bright wavy lines riding the ground's roll
    ctx.strokeStyle = 'rgba(230, 255, 248, 0.75)';
    for (const [off, wdt, alpha] of [[6, 2, 0.65], [22, 1.4, 0.4], [46, 1.2, 0.26]]) {
      ctx.globalAlpha = alpha;
      ctx.lineWidth = wdt;
      ctx.beginPath();
      for (let x = 0; x <= 1280; x += 16) {
        const y = groundY(body, x) + off + Math.sin(x * 0.05 + off) * 2.2;
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    // foam flecks scattered where the water breaks
    ctx.fillStyle = 'rgba(230, 255, 248, 0.5)';
    for (let i = 0; i < 26; i++) {
      const sx = rng() * 1280;
      ctx.fillRect(sx, groundY(body, sx) + 4 + rng() * 30, rngRange(rng, 3, 9), 1.4);
    }
  } else if (body.cls === 'ice') {
    // crevasses: dark jagged slits in the ice sheet, edges glinting
    for (let i = 0; i < 8; i++) {
      let px = rng() * 1280;
      let py = groundY(body, px) + 14 + rng() * 70;
      ctx.fillStyle = 'rgba(16, 52, 84, 0.65)';
      ctx.beginPath();
      ctx.moveTo(px, py);
      const segs = rngInt(rng, 3, 5);
      const pts = [];
      for (let sIdx = 0; sIdx < segs; sIdx++) {
        px += rngRange(rng, 16, 40);
        py += rngRange(rng, -3, 6);
        pts.push([px, py]);
      }
      pts.forEach(([x, y]) => ctx.lineTo(x, y));
      for (let j = pts.length - 1; j >= 0; j--) ctx.lineTo(pts[j][0], pts[j][1] + rngRange(rng, 3, 6));
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
      pts.forEach(([x, y]) => ctx.fillRect(x - 1, y - 1, 2, 2));
    }
    // wind-polished glint points across the sheet
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    for (let i = 0; i < 18; i++) {
      const sx = rng() * 1280;
      ctx.fillRect(sx, groundY(body, sx) + 8 + rng() * 90, 1.8, 1.8);
    }
  } else if (body.cls === 'moon') {
    // crater rims on the ground itself: lit arcs with shadowed bowls
    for (let i = 0; i < 7; i++) {
      const cx = rng() * 1280;
      const cy = groundY(body, cx) + 20 + rng() * 90;
      const cr = rngRange(rng, 16, 42);
      ctx.fillStyle = 'rgba(40, 48, 54, 0.4)';
      ctx.beginPath();
      ctx.ellipse(cx, cy, cr, cr * 0.26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 240, 210, 0.5)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(cx, cy, cr, cr * 0.26, 0, Math.PI * 1.05, Math.PI * 1.75);
      ctx.stroke();
    }
  }
}

/**
 * Rock outcrops and boulders with lit rims, plus scattered debris — the
 * mid-ground furniture every world shares, whatever its theme.
 */
function drawOutcrops(ctx, body, surf) {
  const rng = rngFor(`outcrop:${body.id}`);
  for (let i = 0; i < 13; i++) {
    const bx = rng() * 1280;
    const depth = rngRange(rng, 4, 66);
    const by = groundY(body, bx) + depth;
    const bw = rngRange(rng, 16, 46);
    const bh = rngRange(rng, 9, 26) * (1 - depth / 160);
    const pts = [];
    const n = rngInt(rng, 5, 7);
    for (let p = 0; p < n; p++) {
      const a = (p / n) * Math.PI;
      pts.push([bx + Math.cos(a) * bw * 0.5 * rngRange(rng, 0.8, 1.05), by - Math.sin(a) * bh]);
    }
    ctx.fillStyle = surf.groundDark;
    ctx.beginPath();
    ctx.moveTo(bx - bw * 0.55, by);
    pts.forEach(([x, y]) => ctx.lineTo(x, y));
    ctx.lineTo(bx + bw * 0.55, by);
    ctx.closePath();
    ctx.fill();
    // the lit rim: the top edges catch the sky's light
    ctx.strokeStyle = surf.accent;
    ctx.globalAlpha = 0.5;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    pts.forEach(([x, y], j) => (j === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  // debris: small dark fragments and shards strewn between the rocks
  ctx.fillStyle = surf.groundDark;
  for (let i = 0; i < 22; i++) {
    const dx = rng() * 1280;
    const dy = groundY(body, dx) + 10 + rng() * 130;
    const s = rngRange(rng, 2.5, 7);
    ctx.globalAlpha = rngRange(rng, 0.5, 0.95);
    ctx.beginPath();
    ctx.moveTo(dx - s, dy);
    ctx.lineTo(dx + rngRange(rng, -1, 1), dy - s * 0.7);
    ctx.lineTo(dx + s, dy);
    ctx.closePath();
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

/**
 * Foreground silhouettes along the bottom edge — near-camera rocks, shards,
 * fronds or ice, darker and larger than anything behind them. Slots keep
 * clear of the survey sites so the progression art stays readable.
 */
function drawForeground(ctx, body, surf, siteXs) {
  const rng = rngFor(`fg:${body.id}`);
  const slots = [36, 168, 612, 836, 1172, 1246];
  ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
  for (const slot of slots) {
    const fx = slot + rngRange(rng, -18, 18);
    if (siteXs.some((sx) => Math.abs(sx - fx) < 78)) continue;
    const h = rngRange(rng, 42, 108);
    const w = rngRange(rng, 26, 58);
    if (body.cls === 'jungle') {
      // broad leaves on stems, leaning into frame
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.4)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(fx, 720);
      ctx.quadraticCurveTo(fx + w * 0.2, 720 - h * 0.6, fx + w * 0.36, 720 - h);
      ctx.stroke();
      for (let l = 0; l < 3; l++) {
        const ly = 720 - h * (0.55 + l * 0.18);
        ctx.beginPath();
        ctx.ellipse(fx + w * 0.3, ly, w * rngRange(rng, 0.34, 0.5), w * 0.14, -0.5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (body.cls === 'desert' || body.cls === 'ice') {
      // a near shard: one tall splinter with a smaller companion
      ctx.beginPath();
      ctx.moveTo(fx - w * 0.5, 720);
      ctx.lineTo(fx, 720 - h);
      ctx.lineTo(fx + w * 0.34, 720);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(fx + w * 0.3, 720);
      ctx.lineTo(fx + w * 0.62, 720 - h * 0.55);
      ctx.lineTo(fx + w * 0.8, 720);
      ctx.closePath();
      ctx.fill();
    } else if (body.cls === 'ocean') {
      // kelp/reef silhouette rising from the bottom edge
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.38)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(fx, 720);
      ctx.quadraticCurveTo(fx - w * 0.3, 720 - h * 0.55, fx + w * 0.16, 720 - h);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(fx - w * 0.3, 720, w * 0.55, h * 0.16, 0, Math.PI, Math.PI * 2);
      ctx.fill();
    } else {
      // a near rock: a broad dark polygon with one lit top edge
      ctx.beginPath();
      ctx.moveTo(fx - w * 0.6, 720);
      ctx.lineTo(fx - w * 0.2, 720 - h * 0.8);
      ctx.lineTo(fx + w * 0.24, 720 - h);
      ctx.lineTo(fx + w * 0.62, 720 - h * 0.5);
      ctx.lineTo(fx + w * 0.66, 720);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = surf.accent;
      ctx.globalAlpha = 0.22;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(fx - w * 0.2, 720 - h * 0.8);
      ctx.lineTo(fx + w * 0.24, 720 - h);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }
}

function drawSkyBodies(ctx, body, t) {
  if (body.cls === 'moon') {
    // Tess walks in Korvath's light: the giant fills a third of the sky
    paintBodyAt(ctx, BODY_BY_ID.korvath, 1050, 170, 120, t);
    ctx.font = '700 11px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = DIM;
    ctx.fillText('KORVATH, FROM THE SURFACE OF TESS', 876, 316);
  } else if (body.cls === 'desert') {
    const sun = ctx.createRadialGradient(1080, 150, 0, 1080, 150, 190);
    sun.addColorStop(0, 'rgba(255, 214, 140, 0.9)');
    sun.addColorStop(0.18, 'rgba(255, 170, 80, 0.45)');
    sun.addColorStop(1, 'rgba(255, 150, 60, 0)');
    ctx.fillStyle = sun;
    ctx.fillRect(860, 0, 420, 380);
    ctx.fillStyle = '#ffe2ae';
    ctx.beginPath();
    ctx.arc(1080, 150, 26, 0, Math.PI * 2);
    ctx.fill();
    // Sable's one moon, pale in the heat haze, and the haze bands themselves
    ctx.fillStyle = 'rgba(255, 238, 205, 0.75)';
    ctx.beginPath();
    ctx.arc(300, 232, 21, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(168, 106, 40, 0.55)';
    ctx.beginPath();
    ctx.arc(310, 226, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 205, 140, 0.13)';
    for (const [hy, hw] of [[318, 620], [356, 840], [392, 520]]) {
      ctx.beginPath();
      ctx.ellipse(430 + hw / 4, hy, hw / 2, 9, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (body.cls === 'lava') {
    // Cinder's sky is lit from below: ember glow on the horizon, sparks rising
    const glow = ctx.createRadialGradient(640, 560, 0, 640, 560, 620);
    glow.addColorStop(0, 'rgba(255, 110, 30, 0.4)');
    glow.addColorStop(0.6, 'rgba(200, 60, 10, 0.16)');
    glow.addColorStop(1, 'rgba(200, 60, 10, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 1280, 620);
    const rng = rngFor(`embers:${body.id}`);
    for (let i = 0; i < 26; i++) {
      ctx.fillStyle = `rgba(255, ${150 + Math.floor(rng() * 80)}, 60, ${0.35 + rng() * 0.5})`;
      ctx.fillRect(rng() * 1280, 180 + rng() * 320, 2.2, 2.2);
    }
  } else if (body.cls === 'jungle') {
    // Solace: a large pale moon through the canopy haze, and fireflies below it
    const moon = ctx.createRadialGradient(1050, 150, 0, 1050, 150, 130);
    moon.addColorStop(0, 'rgba(220, 255, 220, 0.5)');
    moon.addColorStop(1, 'rgba(220, 255, 220, 0)');
    ctx.fillStyle = moon;
    ctx.fillRect(900, 0, 300, 300);
    ctx.fillStyle = '#e6f5da';
    ctx.beginPath();
    ctx.arc(1050, 150, 30, 0, Math.PI * 2);
    ctx.fill();
    const rng = rngFor(`fireflies:${body.id}`);
    for (let i = 0; i < 22; i++) {
      ctx.fillStyle = `rgba(190, 255, 150, ${0.3 + rng() * 0.55})`;
      ctx.fillRect(rng() * 1280, 240 + rng() * 240, 2, 2);
    }
  } else {
    // ice sky: a pale sun and high cirrus streaks
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 3;
    const rng = rngFor(`cirrus:${body.id}`);
    for (let i = 0; i < 5; i++) {
      const y = 90 + rng() * 150;
      ctx.beginPath();
      ctx.moveTo(rng() * 300, y);
      ctx.lineTo(500 + rng() * 700, y + rngRange(rng, -8, 8));
      ctx.stroke();
    }
  }
}

function drawFeatures(ctx, body, surf) {
  const rng = rngFor(`feat:${body.id}`);
  ctx.fillStyle = surf.groundDark;
  for (let i = 0; i < 13; i++) {
    const fx = rng() * 1280;
    const fw = rngRange(rng, 40, 130);
    const fh = rngRange(rng, 14, 54);
    const gy = groundY(body, fx);
    if (surf.feature === 'spire') {
      ctx.beginPath();
      ctx.moveTo(fx - fw / 3, gy + 4);
      ctx.lineTo(fx, gy - fh * 2.2);
      ctx.lineTo(fx + fw / 3, gy + 4);
      ctx.closePath();
      ctx.fill();
    } else if (surf.feature === 'dune') {
      ctx.beginPath();
      ctx.ellipse(fx, gy + 6, fw, fh * 0.5, 0, Math.PI, Math.PI * 2);
      ctx.fill();
    } else if (surf.feature === 'tree') {
      // a canopy tree: a short trunk and a crown of overlapping crowns
      ctx.fillRect(fx - 2.5, gy - fh * 0.9, 5, fh * 0.9);
      for (let c = 0; c < 3; c++) {
        ctx.beginPath();
        ctx.arc(fx + rngRange(rng, -fw * 0.22, fw * 0.22), gy - fh * (0.95 + rng() * 0.45), fw * rngRange(rng, 0.2, 0.34), 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (surf.feature === 'reef') {
      // a reef head: a knobbly mound with two or three branching coral arms
      ctx.beginPath();
      ctx.ellipse(fx, gy + 3, fw * 0.34, fh * 0.3, 0, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = surf.groundDark;
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      for (let b = 0; b < 3; b++) {
        const bx = fx + rngRange(rng, -fw * 0.2, fw * 0.2);
        ctx.beginPath();
        ctx.moveTo(bx, gy);
        ctx.lineTo(bx + rngRange(rng, -8, 8), gy - fh * rngRange(rng, 0.5, 0.9));
        ctx.lineTo(bx + rngRange(rng, -16, 16), gy - fh * rngRange(rng, 0.8, 1.15));
        ctx.stroke();
      }
      ctx.lineCap = 'butt';
    } else {
      ctx.beginPath();
      ctx.ellipse(fx, gy + 2, fw * 0.4, fh * 0.22, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

/** A survey site: a beacon tripod, a flag, and its number. */
function drawSite(ctx, x, y, index, siteState, accent) {
  // a soft pool of light at the beacon's feet, so the site reads on dark ground
  ctx.fillStyle = siteState === 'done' ? 'rgba(141, 240, 164, 0.22)' : 'rgba(255, 220, 150, 0.16)';
  ctx.beginPath();
  ctx.ellipse(x, y + 3, 26, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2c2c34';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(x, y - 34);
  ctx.lineTo(x - 9, y);
  ctx.moveTo(x, y - 34);
  ctx.lineTo(x + 9, y);
  ctx.moveTo(x, y - 34);
  ctx.lineTo(x, y);
  ctx.stroke();
  ctx.fillStyle = siteState === 'done' ? GREEN : accent;
  ctx.beginPath();
  ctx.moveTo(x, y - 34);
  ctx.lineTo(x + 15, y - 29);
  ctx.lineTo(x, y - 24);
  ctx.closePath();
  ctx.fill();
  if (siteState === 'done') {
    // the work, left in the world: a SAMPLED plaque planted beside the beacon
    // and the sealed sample canister the probe filled there
    ctx.strokeStyle = '#2c2c34';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - 30, y);
    ctx.lineTo(x - 30, y - 17);
    ctx.stroke();
    ctx.fillStyle = '#10161d';
    ctx.beginPath();
    ctx.roundRect(x - 56, y - 30, 52, 14, 3);
    ctx.fill();
    ctx.strokeStyle = GREEN;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.font = '700 8.5px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = GREEN;
    ctx.textAlign = 'center';
    ctx.fillText('SAMPLED ✓', x - 30, y - 19.5);
    // the canister: dark body, gold band, a green charge glow, two vials beside it
    ctx.fillStyle = '#1c2733';
    ctx.beginPath();
    ctx.roundRect(x + 17, y - 14, 11, 14, 2.5);
    ctx.fill();
    ctx.fillStyle = GOLD;
    ctx.fillRect(x + 17, y - 10, 11, 2.4);
    ctx.fillStyle = GREEN;
    ctx.beginPath();
    ctx.arc(x + 22.5, y - 4.5, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(220, 240, 255, 0.75)';
    ctx.fillRect(x + 31, y - 8, 3, 8);
    ctx.fillRect(x + 36, y - 6, 3, 6);
  } else if (siteState === 'open') {
    // the work, in progress in the world: a drill rig biting beside the beacon
    // (offset clear of the probe standing on the site), a progress ring around
    // the rig's head, and the survey bar staked into the ground at its feet
    const dx = x + 40;
    ctx.strokeStyle = '#2c2c34';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(dx - 11, y);
    ctx.lineTo(dx, y - 32);
    ctx.lineTo(dx + 11, y);
    ctx.moveTo(dx, y - 32);
    ctx.lineTo(dx, y - 5);
    ctx.stroke();
    ctx.strokeStyle = '#c8d4dd';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(dx, y - 7);
    ctx.lineTo(dx, y + 2);
    ctx.stroke();
    // dust kicked up where the bit bites
    ctx.fillStyle = 'rgba(255, 230, 170, 0.35)';
    ctx.beginPath();
    ctx.ellipse(dx, y - 1, 9, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 230, 170, 0.85)';
    ctx.fillRect(dx - 6, y - 3, 2, 2);
    ctx.fillRect(dx + 5, y - 4, 2, 2);
    ctx.fillRect(dx + 1, y - 2, 2, 2);
    // progress ring around the rig head: 65% of the sweep, in gold
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(dx, y - 32, 12, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = GOLD;
    ctx.beginPath();
    ctx.arc(dx, y - 32, 12, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * 0.65);
    ctx.stroke();
    // the survey bar staked into the ground beside the rig
    ctx.fillStyle = '#10161d';
    ctx.beginPath();
    ctx.roundRect(dx - 22, y + 5, 44, 6.5, 3);
    ctx.fill();
    ctx.fillStyle = GOLD;
    ctx.beginPath();
    ctx.roundRect(dx - 20.5, y + 6.4, 41 * 0.65, 3.7, 1.8);
    ctx.fill();
  }
  ctx.font = '700 11px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = INK;
  ctx.textAlign = 'center';
  ctx.fillText(siteState === 'done' ? `SITE ${index + 1} ✓` : `SITE ${index + 1}`, x, y + 18);
  ctx.textAlign = 'left';
}

/**
 * The surface scene. `view` = { t, probeX, sites: ['done'|'open'|'todo', ...],
 * banner: {title, sub} | null, siteFound: bool }.
 */
export function drawSurfaceScene(ctx, state, body, view) {
  const surf = SURFACES[body.cls] ?? SURFACES.ice;
  const sky = ctx.createLinearGradient(0, 0, 0, 620);
  sky.addColorStop(0, surf.sky[0]);
  sky.addColorStop(0.6, surf.sky[1]);
  sky.addColorStop(1, surf.sky[2]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1280, 720);
  if (body.cls === 'moon') {
    const stars = rngFor('surface:stars');
    ctx.fillStyle = 'rgba(220, 240, 255, 0.8)';
    for (let i = 0; i < 130; i++) ctx.fillRect(stars() * 1280, stars() * 330, 1.3, 1.3);
  }
  drawSkyBodies(ctx, body, view.t);
  drawRidges(ctx, body, surf);
  drawThemeBackdrop(ctx, body, surf);

  // the ground, as one rolling filled path
  ctx.beginPath();
  ctx.moveTo(0, 720);
  for (let x = 0; x <= 1280; x += 16) ctx.lineTo(x, groundY(body, x));
  ctx.lineTo(1280, 720);
  ctx.closePath();
  const gg = ctx.createLinearGradient(0, 480, 0, 720);
  gg.addColorStop(0, surf.ground);
  gg.addColorStop(1, surf.groundDark);
  ctx.fillStyle = gg;
  ctx.fill();
  drawStrata(ctx, body, surf);
  drawFeatures(ctx, body, surf);
  drawThemeGround(ctx, body, surf);
  drawScatter(ctx, body, surf);
  drawOutcrops(ctx, body, surf);

  const xs = siteLayout(body);
  drawForeground(ctx, body, surf, xs);
  xs.forEach((sx, i) => drawSite(ctx, sx, groundY(body, sx), i, view.sites[i], surf.accent));

  // FIREFLY at work, legs stepping with the clock
  const gy = groundY(body, view.probeX);
  drawFirefly(ctx, view.probeX, gy - 16, 1.5, view.t * 5);
  ctx.font = '700 11px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = INK;
  ctx.fillText('FIREFLY · PROBE LANDER', view.probeX - 52, gy - 52);

  // scene title card, top-left under the HUD and objective strip, with the
  // three survey sites as progress segments: green done, gold open, dim waiting
  const sitesDone = view.sites.filter((s) => s === 'done').length;
  panel(ctx, 16, 92, 470, 80);
  ctx.font = '800 16px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = INK;
  ctx.fillText(`SURFACE — ${body.name}`, 30, 118);
  ctx.font = '11px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = DIM;
  ctx.fillText(`${body.temp} · GRAVITY ${body.grav} · FIREFLY IS DOWN`, 30, 138);
  view.sites.forEach((siteState, i) => {
    const sx = 30 + i * 118;
    ctx.beginPath();
    ctx.roundRect(sx, 148, 108, 10, 5);
    if (siteState === 'done') {
      ctx.fillStyle = GREEN;
      ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(255,255,255,0.13)';
      ctx.fill();
      ctx.strokeStyle = siteState === 'open' ? GOLD : 'rgba(127, 168, 189, 0.5)';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
  });
  ctx.font = '800 16px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = GOLD;
  ctx.fillText(`SITES ${sitesDone}/3`, 392, 160);

  if (view.banner) drawBanner(ctx, 640, 196, view.banner.title, view.banner.sub);

  drawLogPanel(ctx, 16, 566, 560, 138, state.log, 'CAPTAIN’S LOG — LATEST', 2);

  // the away-team card, bottom right: what the surface is for, and its tallies
  panel(ctx, 884, 566, 380, 138);
  ctx.font = '700 12px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = GOLD;
  ctx.fillText('AWAY TEAM — FIREFLY', 898, 590);
  ctx.font = '800 15px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = INK;
  ctx.fillText(`SITES SURVEYED ${sitesDone}/3 · DATA BANKED ${state.data}`, 898, 614);
  ctx.font = '11.5px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('Walk A / D · survey a site with E (+25 DATA, +1 day).', 898, 638);
  ctx.fillText('One site on every world is holding something older.', 898, 658);
  ctx.fillText('ESC lifts off, back to orbit.', 898, 678);
}

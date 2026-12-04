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
}

/** Small stones and shards scattered over the ground band, glinting once or twice. */
function drawScatter(ctx, body, surf) {
  const rng = rngFor(`scatter:${body.id}`);
  for (let i = 0; i < 16; i++) {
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
  for (let i = 0; i < 9; i++) {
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
    } else {
      ctx.beginPath();
      ctx.ellipse(fx, gy + 2, fw * 0.4, fh * 0.22, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

/** A survey site: a beacon tripod, a flag, and its number. */
function drawSite(ctx, x, y, index, siteState, accent) {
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
  drawFeatures(ctx, body, surf);
  drawScatter(ctx, body, surf);

  const xs = siteLayout(body);
  xs.forEach((sx, i) => drawSite(ctx, sx, groundY(body, sx), i, view.sites[i], surf.accent));

  // FIREFLY at work, legs stepping with the clock
  const gy = groundY(body, view.probeX);
  drawFirefly(ctx, view.probeX, gy - 16, 1.5, view.t * 5);
  ctx.font = '700 11px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = INK;
  ctx.fillText('FIREFLY · PROBE LANDER', view.probeX - 52, gy - 52);

  // scene title card, top-left under the HUD
  panel(ctx, 16, 72, 430, 64);
  ctx.font = '800 16px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = INK;
  ctx.fillText(`SURFACE — ${body.name}`, 30, 98);
  ctx.font = '11px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = DIM;
  ctx.fillText(`${body.temp} · GRAVITY ${body.grav} · ${view.sites.filter((s) => s === 'done').length}/3 SITES SURVEYED`, 30, 120);

  if (view.banner) drawBanner(ctx, 640, 168, view.banner.title, view.banner.sub);

  drawLogPanel(ctx, 16, 566, 560, 138, state.log, 'CAPTAIN’S LOG — LATEST', 2);

  // the away-team card, bottom right: what the surface is for
  panel(ctx, 884, 566, 380, 138);
  ctx.font = '700 12px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = GOLD;
  ctx.fillText('AWAY TEAM — FIREFLY', 898, 590);
  ctx.font = '11.5px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = INK;
  ctx.fillText('Walk A / D · survey a site with E (+25 DATA, +1 day).', 898, 614);
  ctx.fillText('One site on every world is holding something older.', 898, 634);
  ctx.fillText('ESC lifts off, back to orbit.', 898, 654);
}

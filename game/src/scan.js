// scan.js — the orbit scene: a body fills the frame, Kestrel holds station above
// it, and the scan answers — pulse rings going out, a sweep line coming back, and a
// readout panel that says what the place is, what it is made of, and what it holds.
//
// Arriving at any body lands the player here. E runs the scan (the find, once per
// body), L lands where landing is possible, and at a station the same panel sells
// the dock's services instead: fuel for credits, credits for data.

import { BODY_CLASSES, BODIES } from './bodies.js';
import { CODEX, CODEX_BY_ID } from './codex.js';
import { drawSpace, paintBodyAt, panel, INK, DIM, GOLD, GREEN } from './render.js';
import { rngFor, rngRange } from './rng.js';
import { drawKestrel } from './craft.js';
import { drawLogPanel, surveyOf } from './hud.js';

// What each class of body is made of, as the readout's three composition bars.
const COMPOSITIONS = {
  gas: [['Hydrogen', 71], ['Helium', 24], ['Methane', 5]],
  ice: [['Water ice', 64], ['Silicates', 24], ['Ammonia', 12]],
  ocean: [['Water', 88], ['Salts', 7], ['Organics', 5]],
  desert: [['Silica glass', 58], ['Iron oxide', 27], ['Salts', 15]],
  moon: [['Regolith', 47], ['Water ice', 41], ['Iron', 12]],
  belt: [['Nickel-iron', 52], ['Silicates', 31], ['Carbon', 17]],
  derelict: [['Hull alloy', 63], ['Ceramics', 22], ['Stores ice', 15]],
  station: [['Crew berths', 62], ['Ice in dock', 24], ['Ore in hold', 14]],
  anomaly: [['Signal', 100], ['Echo', 62], ['Silence', 8]],
  lava: [['Basalt', 58], ['Sulfur', 23], ['Iron', 19]],
  jungle: [['Canopy biomass', 46], ['Water', 34], ['Limestone', 20]],
  comet: [['Water ice', 55], ['Dust', 31], ['Organics', 14]],
};

/** The scan's reward in data for a body of this class, before any find. */
export function scanDataReward(body) {
  return body.cls === 'anomaly' ? 40 : body.rim ? 35 : 25;
}

/** Draw one composition bar: a label, a track, a fill, a percentage. */
function compositionBar(ctx, x, y, w, label, pct) {
  ctx.font = '11px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = DIM;
  ctx.fillText(label.toUpperCase(), x, y);
  ctx.fillStyle = 'rgba(255,255,255,0.13)';
  ctx.fillRect(x + 96, y - 8, w, 9);
  ctx.fillStyle = '#57c7dd';
  ctx.fillRect(x + 96, y - 8, (w * Math.min(100, pct)) / 100, 9);
  ctx.fillStyle = INK;
  ctx.fillText(`${pct}%`, x + 104 + w, y);
}

/**
 * The orbit scene for `body`. `view` = { t, pulse (0..1, the scan mid-answer),
 * scanned (whether the readout shows the find or an invitation to scan) }.
 */
export function drawScanScene(ctx, state, body, view) {
  drawSpace(ctx, 1280, 720, `orbit:${body.id}`);

  const cx = 402;
  const cy = 402;
  const R = body.cls === 'station' ? 120 : 184;

  // the orbit path and the scan's rings, frozen mid-pulse
  ctx.strokeStyle = 'rgba(140, 200, 235, 0.28)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.ellipse(cx, cy, R + 64, (R + 64) * 0.36, -0.32, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 3; i++) {
    const phase = (view.pulse + i / 3) % 1;
    ctx.strokeStyle = `rgba(120, 230, 255, ${0.55 * (1 - phase)})`;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(cx, cy, R + 12 + phase * 120, 0, Math.PI * 2);
    ctx.stroke();
  }

  paintBodyAt(ctx, body, cx, cy, R, view.t);

  // the body's own moons, riding their ring at seeded angles
  if (body.moons > 0) {
    const mrng = rngFor(`moons:${body.id}`);
    for (let i = 0; i < body.moons; i++) {
      const ma = mrng() * Math.PI * 2;
      const md = R + 34 + mrng() * 26;
      const mx = cx + Math.cos(ma) * md;
      const my = cy + Math.sin(ma) * md * 0.36;
      const mr = 5 + mrng() * 6;
      const mg = ctx.createRadialGradient(mx - mr * 0.4, my - mr * 0.4, mr * 0.2, mx, my, mr);
      mg.addColorStop(0, '#e8eef2');
      mg.addColorStop(1, '#5d6a72');
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.arc(mx, my, mr, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(70, 84, 94, 0.5)';
      ctx.beginPath();
      ctx.arc(mx + rngRange(mrng, -2, 2), my + rngRange(mrng, -2, 2), mr * 0.32, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Kestrel on her orbit, nose along the path, the sweep line tying her to the world
  const oa = -0.9 + Math.sin(view.t * 0.14) * 0.05;
  const ox = cx + Math.cos(oa) * (R + 64);
  const oy = cy + Math.sin(oa) * (R + 64) * 0.36;
  ctx.strokeStyle = 'rgba(120, 230, 255, 0.5)';
  ctx.setLineDash([4, 5]);
  ctx.beginPath();
  ctx.moveTo(ox, oy);
  ctx.lineTo(cx, cy);
  ctx.stroke();
  ctx.setLineDash([]);
  drawKestrel(ctx, ox, oy, oa + Math.PI / 2 + 0.5, 1.15, 0.35, view.t);
  ctx.font = '700 10px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = INK;
  ctx.fillText('KESTREL · ORBIT', ox - 34, oy - 20);

  // the readout panel
  const px = 806;
  panel(ctx, px, 94, 458, 460);
  ctx.font = '800 17px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = INK;
  ctx.fillText(body.cls === 'station' ? `DOCKED — ${body.name}` : `ORBIT SCAN — ${body.name}`, px + 18, 128);
  ctx.font = '11px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = DIM;
  ctx.fillText(`${BODY_CLASSES[body.cls].toUpperCase()} · TEMP ${body.temp} · GRAVITY ${body.grav} · MOONS ${body.moons}`, px + 18, 150);
  ctx.fillStyle = 'rgba(110, 200, 235, 0.35)';
  ctx.fillRect(px + 18, 162, 422, 1);

  ctx.font = '11.5px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = INK;
  const blurbLines = body.blurb.match(/.{1,58}(\s|$)/g) ?? [body.blurb];
  blurbLines.slice(0, 2).forEach((ln, i) => ctx.fillText(ln.trim(), px + 18, 186 + i * 16));

  ctx.font = '700 11px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = GOLD;
  ctx.fillText(body.cls === 'anomaly' ? 'SIGNAL SHAPE' : 'COMPOSITION', px + 18, 236);
  const bars = COMPOSITIONS[body.cls];
  bars.forEach(([label, pct], i) => compositionBar(ctx, px + 18, 262 + i * 26, 218, label, pct));

  if (body.cls === 'anomaly') {
    // the anomaly answers in a waveform, not bars
    const rng = rngFor('whisper:wave');
    ctx.strokeStyle = '#d8a0ff';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    for (let x = 0; x <= 400; x += 5) {
      const y = 336 + Math.sin(x * 0.05 + view.t * 0.7) * 11 * Math.sin(x * 0.008) + (rng() - 0.5) * 3;
      if (x === 0) ctx.moveTo(px + 18 + x, y);
      else ctx.lineTo(px + 18 + x, y);
    }
    ctx.stroke();
  }

  // the find box: what the scan holds, or the dock's price list at a station
  const fy = 354;
  if (body.cls === 'station') {
    panel(ctx, px + 18, fy, 422, 112, 'rgba(141, 240, 164, 0.5)');
    ctx.font = '700 12px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = GREEN;
    ctx.fillText('DOCK SERVICES', px + 34, fy + 24);
    ctx.font = '11.5px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = INK;
    ctx.fillText('R — Refuel: 1 CREDIT per 1 FUEL, tank to 100', px + 34, fy + 48);
    ctx.fillText('T — Sell survey data: 1 DATA buys 2 CREDITS', px + 34, fy + 68);
    ctx.fillText('The MULE-9 hauls what you sell. The dock keeps the lights on.', px + 34, fy + 92);
  } else if (view.scanned && body.scanFind) {
    const find = CODEX_BY_ID[body.scanFind];
    panel(ctx, px + 18, fy, 422, 112, 'rgba(255, 207, 110, 0.65)');
    ctx.font = '700 12px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = GOLD;
    ctx.fillText(find.artifact ? `◆ ARTIFACT SIGNATURE — ${find.name}` : `FIND — ${find.name}`, px + 34, fy + 24);
    ctx.font = '11.5px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = INK;
    ctx.fillText(find.how + '.', px + 34, fy + 48);
    ctx.fillText(`Effect: ${find.effect}`, px + 34, fy + 68);
    ctx.fillText(`Survey data banked: +${scanDataReward(body)} DATA.`, px + 34, fy + 92);
  } else if (view.scanned) {
    panel(ctx, px + 18, fy, 422, 112, 'rgba(141, 240, 164, 0.5)');
    ctx.font = '700 12px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = GREEN;
    ctx.fillText('SCAN COMPLETE — CHART DATA BANKED', px + 34, fy + 24);
    ctx.font = '11.5px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = INK;
    ctx.fillText(`+${scanDataReward(body)} DATA. Nothing here changes the ship —`, px + 34, fy + 48);
    ctx.fillText('but the chart is worth credits at any dock.', px + 34, fy + 68);
  } else {
    panel(ctx, px + 18, fy, 422, 112);
    ctx.font = '700 12px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = INK;
    ctx.fillText('SCAN NOT RUN', px + 34, fy + 24);
    ctx.font = '11.5px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = DIM;
    ctx.fillText('Press E to run the pulse. A scan answers once per body:', px + 34, fy + 48);
    ctx.fillText('composition, data, and whatever the place is holding.', px + 34, fy + 68);
    if (body.landable) ctx.fillText('Press L to put FIREFLY down on the surface.', px + 34, fy + 92);
  }

  // the voyage's tallies, as figures inside the readout: where this world leaves the chart
  const survey = surveyOf(state);
  ctx.fillStyle = 'rgba(110, 200, 235, 0.35)';
  ctx.fillRect(px + 18, 478, 422, 1);
  const tally = [
    ['WORLDS CHARTED', `${survey.scanned} / ${BODIES.length}`],
    ['SECTOR SURVEY', `${survey.pct}%`],
    ['FINDS ABOARD', `${state.foundIds.length} / ${CODEX.length}`],
  ];
  tally.forEach(([label, value], i) => {
    const tx = px + 18 + i * 148;
    ctx.font = '700 9.5px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = DIM;
    ctx.fillText(label, tx, 496);
    ctx.font = '800 17px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = i === 1 ? '#b48cff' : INK;
    ctx.fillText(value, tx, 518);
  });

  ctx.font = '11px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = DIM;
  ctx.fillText(body.landable ? 'LANDABLE — FIREFLY can work this surface' : 'NO LANDING — orbit work only', px + 18, 540);

  drawLogPanel(ctx, 16, 566, 560, 138, state.log, 'CAPTAIN’S LOG — LATEST', 2);
}

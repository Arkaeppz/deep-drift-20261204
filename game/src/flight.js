// flight.js — the star map and the flying between bodies.
//
// The map is the game's home screen and its cover: sixteen bodies, nineteen lanes
// with their fuel costs printed beside the lines, the rim drawn as a dashed red boundary
// with two locked lanes beyond it, the captain's log in the corner, and Kestrel
// herself mid-burn on whatever course is laid. Flight itself is two modes: burn by
// hand (thrust and drift, fuel by the second) or hand the lane to the autopilot,
// which charges exactly the price printed on the map.

import { BODIES, LANES, BODY_BY_ID, laneDays, laneBetween } from './bodies.js';
import { CODEX_BY_ID } from './codex.js';
import { drawSpace, paintBody, drawBodyLabel, panel, chip, INK, DIM, GOLD, RED, GREEN } from './render.js';
import { drawKestrel, drawMule, drawFirefly } from './craft.js';
import { drawLogPanel, wrapText } from './hud.js';

/** What a lane costs this ship, after the Sunstone's discount on short lanes. */
export function laneCost(state, lane) {
  let cost = lane.fuel;
  if (state.foundIds.includes('sable-sunstone') && lane.fuel <= 15) cost -= 3;
  return Math.max(1, cost);
}

/** Rim lanes stay shut until all three artifacts are aboard. */
export function rimOpen(state) {
  return ['starforge-plate', 'korvath-heart', 'sable-sunstone'].every((id) => state.foundIds.includes(id));
}

export function laneLocked(state, lane) {
  return Boolean(lane.rim) && !rimOpen(state);
}

/** Put the ship in a parking orbit beside a body (start of a voyage, or on arrival). */
export function placeShipAtBody(state, bodyId) {
  const b = BODY_BY_ID[bodyId];
  state.ship.x = b.x - b.r - 34;
  state.ship.y = b.y + b.r * 0.4;
  state.ship.vx = 0;
  state.ship.vy = 0;
  state.ship.angle = 0;
  state.atBody = bodyId;
}

/**
 * Begin an autopilot flight along a lane. The printed price is charged up front;
 * arrival applies the lane's days, the supplies they eat, and the Belt's toll.
 */
export function beginAutoFlight(state, lane) {
  const from = state.atBody;
  const to = lane.a === from ? lane.b : lane.a;
  state.fuel -= laneCost(state, lane);
  state.flight = { mode: 'auto', lane, from, to, arrived: false };
  state.selectedId = null;
  return to;
}

/** Advance the flight by dt seconds. Returns an event string on arrival, else null. */
export function updateFlight(state, input, dt) {
  const s = state.ship;
  const flight = state.flight;
  if (flight && flight.mode === 'auto') {
    const target = BODY_BY_ID[flight.to];
    const dx = target.x - s.x;
    const dy = target.y - s.y;
    const dist = Math.hypot(dx, dy);
    const arriveAt = target.r + 30;
    if (dist < arriveAt) {
      flight.arrived = true;
      state.flight = null;
      placeShipAtBody(state, flight.to);
      arriveOnLane(state, flight);
      return 'arrived';
    }
    const speed = Math.min(150, 40 + dist * 0.55);
    const vx = (dx / dist) * speed;
    const vy = (dy / dist) * speed;
    s.angle = Math.atan2(vy, vx);
    s.x += vx * dt;
    s.y += vy * dt;
    s.flame = 0.85;
    return null;
  }
  // free burn: thrust with the keys, drift when they are lifted
  let ax = 0;
  let ay = 0;
  if (input.left) ax -= 1;
  if (input.right) ax += 1;
  if (input.up) ay -= 1;
  if (input.down) ay += 1;
  const thrusting = ax !== 0 || ay !== 0;
  if (thrusting && state.fuel > 0) {
    const len = Math.hypot(ax, ay);
    s.vx += (ax / len) * 150 * dt;
    s.vy += (ay / len) * 150 * dt;
    state.fuel = Math.max(0, state.fuel - 2.4 * dt);
    s.flame = 1;
  } else {
    s.flame = Math.max(0, s.flame - dt * 3);
  }
  s.vx *= Math.exp(-0.1 * dt);
  s.vy *= Math.exp(-0.1 * dt);
  s.x += s.vx * dt;
  s.y += s.vy * dt;
  if (Math.abs(s.vx) + Math.abs(s.vy) > 4) s.angle = Math.atan2(s.vy, s.vx);
  s.x = Math.max(24, Math.min(1256, s.x));
  s.y = Math.max(84, Math.min(696, s.y));
  // brushing a body's orbit ring docks the ship there
  for (const b of BODIES) {
    if (b.id !== state.atBody && Math.hypot(b.x - s.x, b.y - s.y) < b.r + 16) {
      placeShipAtBody(state, b.id);
      state.day += 1;
      burnSupplies(state, 1);
      pushLog(state, b.id === 'belt' ? 'THE SHATTERBELT — drifted in on fumes and nerve.' : `${b.name} — made orbit under hand burn.`);
      return 'arrived';
    }
  }
  return null;
}

/** The bookkeeping of an autopilot arrival: days, supplies, and the Belt's toll. */
function arriveOnLane(state, flight) {
  const days = laneDays(flight.lane);
  state.day += days;
  burnSupplies(state, days);
  const touchesBelt = flight.lane.a === 'belt' || flight.lane.b === 'belt';
  if (touchesBelt && !state.foundIds.includes('starforge-plate')) {
    state.supplies = Math.max(0, state.supplies - 6);
    pushLog(state, 'THE SHATTERBELT — the crossing shook the stores loose: −6 SUPPLIES.');
  }
  const dest = BODY_BY_ID[flight.to];
  pushLog(state, `${dest.name} — made orbit on day ${state.day}. The lane cost exactly what the chart said.`);
}

/** Supplies drain as days pass; the Tess Icecore's cryo tanks halve the drain. */
export function burnSupplies(state, days) {
  const rate = state.foundIds.includes('tess-icecore') ? 1 : 2;
  state.supplies = Math.max(0, state.supplies - days * rate);
}

/** Append a line to the captain's log, stamped with the current day. */
export function pushLog(state, text) {
  state.log.push({ day: state.day, text });
  if (state.log.length > 40) state.log.splice(0, state.log.length - 40);
}

/** The dashed red boundary the rim lanes cross, centred on Meridian's sky. */
function drawRimBoundary(ctx) {
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 110, 90, 0.4)';
  ctx.lineWidth = 1.6;
  ctx.setLineDash([10, 8]);
  ctx.beginPath();
  ctx.arc(300, 330, 668, -0.62, 0.72);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.font = '700 11px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = 'rgba(255, 130, 110, 0.85)';
  ctx.fillText('— — THE OUTER RIM — —', 806, 96);
  ctx.restore();
}

/** One lane: its line, and the fuel price printed at its midpoint on a dark chip. */
function drawLane(ctx, state, lane, view) {
  const A = BODY_BY_ID[lane.a];
  const B = BODY_BY_ID[lane.b];
  const locked = laneLocked(state, lane);
  const isRoute = view.route && view.route.lane === lane;
  ctx.save();
  if (locked) {
    ctx.strokeStyle = 'rgba(255, 110, 90, 0.5)';
    ctx.setLineDash([5, 6]);
    ctx.lineWidth = 1.4;
  } else if (isRoute) {
    ctx.strokeStyle = 'rgba(255, 207, 110, 0.95)';
    ctx.lineWidth = 2.6;
  } else {
    ctx.strokeStyle = 'rgba(120, 200, 235, 0.34)';
    ctx.lineWidth = 1.4;
  }
  ctx.beginPath();
  ctx.moveTo(A.x, A.y);
  ctx.lineTo(B.x, B.y);
  ctx.stroke();
  ctx.restore();

  // price chip along the lane (at its labelAt point), nudged off the line itself
  const at = lane.labelAt ?? 0.5;
  const mx = A.x + (B.x - A.x) * at;
  const my = A.y + (B.y - A.y) * at;
  const dx = B.x - A.x;
  const dy = B.y - A.y;
  const len = Math.hypot(dx, dy) || 1;
  const off = lane.labelOff ?? 15;
  const lx = mx + (-dy / len) * off;
  const ly = my + (dx / len) * off;
  const cost = laneCost(state, lane);
  const label = locked ? `${cost} FUEL · LOCKED` : `${cost} FUEL`;
  ctx.font = '700 11px "Segoe UI", system-ui, sans-serif';
  const tw = ctx.measureText(label).width;
  ctx.beginPath();
  ctx.roundRect(lx - tw / 2 - 6, ly - 9, tw + 12, 18, 9);
  ctx.fillStyle = isRoute ? 'rgba(70, 50, 8, 0.92)' : 'rgba(4, 14, 24, 0.88)';
  ctx.fill();
  ctx.strokeStyle = locked ? 'rgba(255, 110, 90, 0.7)' : isRoute ? GOLD : 'rgba(120, 200, 235, 0.4)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = locked ? '#ff9a8a' : isRoute ? GOLD : INK;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, lx, ly + 0.5);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
}

/** The chart grid under the map: faint graticule lines with lettered columns. */
function drawChartGrid(ctx) {
  ctx.save();
  ctx.strokeStyle = 'rgba(110, 180, 220, 0.055)';
  ctx.lineWidth = 1;
  for (let gx = 160; gx < 1280; gx += 160) {
    ctx.beginPath();
    ctx.moveTo(gx, 86);
    ctx.lineTo(gx, 720);
    ctx.stroke();
  }
  for (let gy = 240; gy < 720; gy += 160) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(1280, gy);
    ctx.stroke();
  }
  ctx.font = '700 9px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = 'rgba(127, 168, 189, 0.5)';
  'ABCDEFGH'.split('').forEach((ch, i) => ctx.fillText(ch, 76 + i * 160, 100));
  ctx.restore();
}

/**
 * The star map scene. `view` describes the composed moment:
 * { t, shipX, shipY, shipAngle, shipFlame, route, fireflyAt, muleAt }.
 */
export function drawStarMap(ctx, state, view) {
  drawSpace(ctx, 1280, 720, 'map');
  drawChartGrid(ctx);
  drawRimBoundary(ctx);
  for (const lane of LANES) drawLane(ctx, state, lane, view);

  for (const b of BODIES) {
    paintBody(ctx, b, view.t);
    const known = state.scannedIds.includes(b.id) || state.foundIds.includes('glass-eel-song');
    drawBodyLabel(ctx, b, b.cls === 'station' ? 'FUEL · TRADE · CHARTS' : known ? b.sub : '');
    if (state.selectedId === b.id) {
      ctx.strokeStyle = GOLD;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r + 9, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (state.scannedIds.includes(b.id)) {
      ctx.fillStyle = GREEN;
      ctx.font = '700 11px "Segoe UI", system-ui, sans-serif';
      ctx.fillText('✓ CHARTED', b.x - 26, b.y + b.r + (b.cls === 'belt' ? 34 : 16));
    }
  }

  // the hauler, docked and lit, with her name on her
  const muleBody = BODY_BY_ID[view.muleAt ?? 'meridian'];
  drawMule(ctx, muleBody.x + muleBody.r + 34, muleBody.y - 26, -0.35, 0.62, 0, view.t);
  ctx.font = '700 10px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = DIM;
  ctx.fillText('MULE-9 · HAULER', muleBody.x + muleBody.r + 6, muleBody.y - 52);

  // the probe, down on whichever world the away team is working
  if (view.fireflyAt) {
    const fb = BODY_BY_ID[view.fireflyAt];
    drawFirefly(ctx, fb.x + fb.r * 0.4, fb.y + fb.r + 8, 0.5, view.t * 2);
    ctx.font = '700 10px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = DIM;
    ctx.fillText('FIREFLY · SURVEYING', fb.x + 26, fb.y + fb.r + 36);
  }

  // the route being flown: a fading drift trail behind the ship, then the ship
  if (view.route) {
    const A = BODY_BY_ID[view.route.lane.a];
    const B = BODY_BY_ID[view.route.lane.b];
    const p = view.route.progress;
    ctx.strokeStyle = 'rgba(140, 225, 255, 0.4)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i <= 12; i++) {
      const q = Math.max(0, p - i * 0.022);
      const tx = A.x + (B.x - A.x) * q;
      const ty = A.y + (B.y - A.y) * q;
      if (i === 0) ctx.moveTo(tx, ty);
      else ctx.lineTo(tx, ty);
    }
    ctx.stroke();
  }
  drawKestrel(ctx, view.shipX, view.shipY, view.shipAngle, 1.05, view.shipFlame, view.t);
  ctx.font = '700 10px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = INK;
  ctx.fillText('KESTREL', view.shipX - 20, view.shipY - 18);

  drawLogPanel(ctx, 16, 500, 430, 204, state.log, 'CAPTAIN’S LOG — KESTREL', 4);

  // the course card: what is selected, what it costs, what it opens
  if (view.courseCard) {
    const { title, lines } = view.courseCard;
    panel(ctx, 884, 560, 380, 144);
    ctx.font = '700 12px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = GOLD;
    ctx.fillText(title, 898, 584);
    ctx.font = '11.5px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = INK;
    let ly = 606;
    for (const ln of lines) {
      for (const wrapped of wrapText(ctx, ln, 352, 2)) {
        ctx.fillText(wrapped, 898, ly);
        ly += 17;
        if (ly > 694) break;
      }
      if (ly > 694) break;
    }
  }
}

/** The course card for the cover: the route on the map, priced and dated. */
export function coverCourseCard(state, lane, toId) {
  const to = BODY_BY_ID[toId];
  const findId = to.scanFind ?? to.surfaceFind;
  const find = findId ? CODEX_BY_ID[findId] : null;
  return {
    title: `COURSE LAID — KEPLER DOCK → ${to.name}`,
    lines: [
      `Lane price ${laneCost(state, lane)} FUEL · ${laneDays(lane)} days · supplies hold`,
      `${to.name}: ${to.blurb.split('.')[0]}.`,
      find ? `Unscanned. Charts promise: ${find.name}.` : 'Unscanned. The dock sells charts and fuel.',
      'ARTIFACTS 1/3 — the rim stays shut until all three are aboard.',
    ],
  };
}

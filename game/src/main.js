// main.js — DEEP DRIFT: the game. State, input, and the scene machine that ties
// the star map (flight.js), the orbit scan (scan.js), the surface (landing.js) and
// the codex together into one voyage:
//
//   title → star map → orbit (scan / dock / land) → surface → codex → …
//
// The voyage is a chain of priced decisions: lanes cost the fuel printed on the
// map, days eat supplies, scans and digs pay data, docks turn data into credits and
// credits into fuel. Three artifacts open the rim; the two rim finds end the story.
//
// Scenes are also how the maker's screenshots are taken: ?shot=map|scan|surface|
// codex renders one composed, deterministic frame of that scene (see shots.json).

import { BODY_BY_ID, BODY_CLASSES, LANES, laneBetween } from './bodies.js';
import { CODEX, CODEX_BY_ID, OPENING_LOG, CANON_LOG, HINTS } from './codex.js';
import { CRAFT, drawKestrel, drawMule, drawFirefly } from './craft.js';
import { drawSpace, panel, INK, DIM, GOLD, RED, GREEN } from './render.js';
import { drawHud, drawObjectiveBar, drawLogPanel, drawBanner, drawHint, wrapText } from './hud.js';
import {
  drawStarMap, beginAutoFlight, updateFlight, placeShipAtBody,
  laneCost, laneLocked, pushLog, burnSupplies, coverCourseCard,
} from './flight.js';
import { drawScanScene, scanDataReward } from './scan.js';
import { drawSurfaceScene, siteLayout, findSiteIndex } from './landing.js';

const W = 1280;
const H = 720;
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

// ---------------------------------------------------------------- state

function freshVoyage() {
  return {
    day: 1, fuel: 100, credits: 120, data: 0, supplies: 100,
    foundIds: [], foundDay: {}, scannedIds: [], surveyed: {},
    log: [...OPENING_LOG],
    atBody: 'meridian', scene: 'title', returnScene: 'map',
    ship: { x: 0, y: 0, vx: 0, vy: 0, angle: 0, flame: 0 },
    flight: null, selectedId: null,
    orbitBody: null, scanning: false, scanClock: 0,
    surface: null, banner: null, over: null, t: 0,
  };
}

/** The canonical day-14 moment the screenshots show (see codex.js CANON_LOG). */
function canonState() {
  const s = freshVoyage();
  s.day = 14;
  s.fuel = 64;
  s.credits = 380;
  s.data = 145;
  s.supplies = 62;
  s.foundIds = ['belt-tithe', 'starforge-plate', 'glass-eel-song'];
  s.foundDay = { 'belt-tithe': 6, 'starforge-plate': 9, 'glass-eel-song': 11 };
  s.scannedIds = ['belt', 'hollow', 'pelagos', 'sable', 'brine'];
  s.surveyed = { sable: [true, false, false] };
  s.log = [...CANON_LOG];
  s.atBody = 'kepler';
  s.scene = 'map';
  return s;
}

const params = new URLSearchParams(location.search);
const SHOT = params.get('shot');
let state = SHOT ? canonState() : freshVoyage();
if (!SHOT) placeShipAtBody(state, 'meridian');
window.__deepDrift = state;

// ---------------------------------------------------------------- finds

function grantFind(id) {
  if (state.foundIds.includes(id)) return;
  const entry = CODEX_BY_ID[id];
  state.foundIds.push(id);
  state.foundDay[id] = state.day;
  if (id === 'whisper-signal') state.data += 80; // the signal resolves: +120 DATA in all
  if (id === 'nimbus-vault') state.credits += 400;
  state.banner = { title: `◆ ${entry.name} RECOVERED`, sub: entry.effect, until: state.t + 3.4 };
  pushLog(state, `${entry.name} — recovered. ${entry.effect}`);
  if (state.foundIds.includes('whisper-signal') && state.foundIds.includes('nimbus-vault')) {
    state.over = 'charted';
    state.scene = 'over';
  }
}

function applyScan(body) {
  state.scannedIds.push(body.id);
  let gained = scanDataReward(body);
  state.data += gained;
  if (body.id === 'belt') {
    state.credits += 55;
    pushLog(state, `THE SHATTERBELT — survey sold as ore: +55 CREDITS, +${gained} DATA.`);
  } else {
    pushLog(state, `${body.name} — scan answered: +${gained} DATA banked.`);
  }
  if (body.scanFind) grantFind(body.scanFind);
  if (state.foundIds.includes('korvath-heart')) {
    state.fuel = Math.min(100, state.fuel + 4);
    pushLog(state, 'KORVATH HEART — the scoop drinks as the core sings: +4 FUEL.');
  }
}

function checkVoyageEnd() {
  if (state.over) return;
  if (state.supplies <= 0) {
    state.over = 'starved';
    state.scene = 'over';
  } else if (state.fuel <= 0 && !state.flight) {
    const here = BODY_BY_ID[state.atBody];
    if (here.cls !== 'station' || (state.credits <= 0 && state.data <= 0)) {
      state.over = 'adrift';
      state.scene = 'over';
    }
  }
}

// ---------------------------------------------------------------- input

const keys = new Set();
addEventListener('keydown', (e) => {
  keys.add(e.code);
  onKey(e.code);
});
addEventListener('keyup', (e) => keys.delete(e.code));

function inputAxes() {
  return {
    left: keys.has('KeyA') || keys.has('ArrowLeft'),
    right: keys.has('KeyD') || keys.has('ArrowRight'),
    up: keys.has('KeyW') || keys.has('ArrowUp'),
    down: keys.has('KeyS') || keys.has('ArrowDown'),
  };
}

function startVoyage() {
  state.scene = 'map';
  pushLog(state, 'MERIDIAN STATION — Kestrel clears the dock. The Reach is open.');
}

function flySelected() {
  if (!state.selectedId || state.flight) return;
  const lane = laneBetween(state.atBody, state.selectedId);
  if (!lane || laneLocked(state, lane)) return;
  if (state.fuel < laneCost(state, lane)) {
    pushLog(state, 'COURSE REFUSED — the tank will not cover the printed price.');
    return;
  }
  beginAutoFlight(state, lane);
}

function onKey(code) {
  const s = state;
  if (s.scene === 'title' && (code === 'Enter' || code === 'Space')) startVoyage();
  else if (s.scene === 'over' && code === 'KeyR') {
    state = freshVoyage();
    window.__deepDrift = state;
    placeShipAtBody(state, 'meridian');
    state.scene = 'map';
  } else if (code === 'KeyC' || code === 'Tab') {
    if (s.scene !== 'codex' && s.scene !== 'title' && s.scene !== 'over') {
      s.returnScene = s.scene;
      s.scene = 'codex';
    } else if (s.scene === 'codex') {
      s.scene = s.returnScene;
    }
  } else if (s.scene === 'codex' && code === 'Escape') {
    s.scene = s.returnScene;
  } else if (s.scene === 'map' && code === 'KeyF') {
    flySelected();
  } else if (s.scene === 'orbit') {
    const body = BODY_BY_ID[s.orbitBody];
    if (code === 'KeyE' && body.cls !== 'station' && !s.scannedIds.includes(body.id) && !s.scanning) {
      s.scanning = true;
      s.scanClock = 0;
    } else if (code === 'KeyL' && body.landable) {
      if (!s.surveyed[body.id]) s.surveyed[body.id] = [false, false, false];
      s.surface = { bodyId: body.id, probeX: 90 };
      s.scene = 'surface';
      pushLog(state, `${body.name} — FIREFLY is away. The surface takes over.`);
    } else if (code === 'KeyR' && body.cls === 'station') {
      const buy = Math.min(100 - Math.floor(s.fuel), s.credits);
      if (buy > 0) {
        s.fuel += buy;
        s.credits -= buy;
        pushLog(state, `${body.name} — took on ${buy} FUEL at a credit a unit.`);
      }
    } else if (code === 'KeyT' && body.cls === 'station' && s.data > 0) {
      s.credits += s.data * 2;
      pushLog(state, `${body.name} — sold the survey data for ${s.data * 2} CREDITS.`);
      s.data = 0;
    } else if (code === 'Escape') {
      s.scene = 'map';
    }
  } else if (s.scene === 'surface' && code === 'Escape') {
    s.scene = 'orbit';
  } else if (s.scene === 'surface' && code === 'KeyE') {
    surveySite();
  }
}

function surveySite() {
  const s = state;
  const body = BODY_BY_ID[s.surface.bodyId];
  const xs = siteLayout(body);
  const done = s.surveyed[body.id];
  const i = xs.findIndex((x, idx) => !done[idx] && Math.abs(x - s.surface.probeX) < 52);
  if (i === -1) return;
  done[i] = true;
  s.day += 1;
  burnSupplies(s, 1);
  s.data += 25;
  if (i === findSiteIndex(body) && body.surfaceFind) {
    grantFind(body.surfaceFind);
  } else {
    s.banner = { title: `SURVEY SITE ${i + 1} — LOGGED`, sub: '+25 DATA · one day spent under an alien sky', until: s.t + 2.6 };
    pushLog(state, `${body.name} — site ${i + 1} surveyed: +25 DATA.`);
  }
  checkVoyageEnd();
}

canvas.addEventListener('click', (e) => {
  const rect = canvas.getBoundingClientRect();
  const mx = ((e.clientX - rect.left) / rect.width) * W;
  const my = ((e.clientY - rect.top) / rect.height) * H;
  const s = state;
  if (s.scene === 'title') {
    startVoyage();
    return;
  }
  if (s.scene === 'codex') {
    s.scene = s.returnScene;
    return;
  }
  if (s.scene !== 'map' || s.flight) return;
  for (const b of Object.values(BODY_BY_ID)) {
    if (Math.hypot(b.x - mx, b.y - my) < b.r + 16) {
      if (b.id === s.atBody) {
        s.orbitBody = b.id;
        s.scene = 'orbit';
      } else if (s.selectedId === b.id) {
        flySelected();
      } else {
        s.selectedId = b.id;
      }
      return;
    }
  }
  s.selectedId = null;
});

// ---------------------------------------------------------------- scenes

function drawTitle(t) {
  drawSpace(ctx, W, H, 'title');
  drawKestrel(ctx, 640, 300, -0.32, 3.1, 0.55, t);
  ctx.textAlign = 'center';
  ctx.font = '800 74px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = INK;
  ctx.fillText('DEEP DRIFT', 640, 168);
  ctx.font = '600 17px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = GOLD;
  ctx.fillText('A SECTOR VOYAGE IN THE PALE REACH', 640, 200);
  ctx.font = '13px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = DIM;
  ctx.fillText('Sixteen named worlds · nineteen priced lanes · three artifacts · one locked rim', 640, 452);
  drawMule(ctx, 300, 540, 0.1, 1.15, 0.3, t);
  drawFirefly(ctx, 980, 528, 2.0, t * 4);
  ctx.font = '700 12px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = INK;
  ctx.fillText('MULE-9 · HAULER', 300, 592);
  ctx.fillText('FIREFLY · LANDER', 980, 592);
  ctx.fillText('KESTREL · SURVEYOR', 640, 420);
  ctx.textAlign = 'left';
  drawHint(ctx, HINTS.title);
}

function mapView() {
  const s = state;
  const v = { t: s.t, shipX: s.ship.x, shipY: s.ship.y, shipAngle: s.ship.angle, shipFlame: s.ship.flame, route: null, fireflyAt: null, muleAt: s.day % 2 ? 'kepler' : 'meridian', courseCard: null };
  if (s.flight && s.flight.mode === 'auto') {
    const A = BODY_BY_ID[s.flight.from];
    const B = BODY_BY_ID[s.flight.to];
    const total = Math.hypot(B.x - A.x, B.y - A.y);
    const left = Math.hypot(B.x - s.ship.x, B.y - s.ship.y);
    v.route = { lane: s.flight.lane, progress: Math.max(0, Math.min(1, 1 - left / total)) };
  }
  if (s.selectedId && !s.flight) {
    const to = BODY_BY_ID[s.selectedId];
    const lane = laneBetween(s.atBody, to.id);
    if (!lane) {
      v.courseCard = { title: `NO LANE — ${to.name}`, lines: ['The Reach is flown lane by lane; no printed route joins', 'your berth to that world. Route through a neighbour.'] };
    } else if (laneLocked(s, lane)) {
      v.courseCard = { title: `RIM LANE — ${to.name}`, lines: [`Price ${laneCost(s, lane)} FUEL · ${'LOCKED'}: the rim opens when all three`, 'artifacts are aboard. The Reach keeps its best for last.'] };
    } else {
      const findId = to.scanFind ?? to.surfaceFind;
      const find = findId ? CODEX_BY_ID[findId] : null;
      v.courseCard = {
        title: `COURSE — ${BODY_BY_ID[s.atBody].name} → ${to.name}`,
        lines: [
          `Lane price ${laneCost(s, lane)} FUEL · arrives day ${s.day + Math.max(1, Math.round(lane.fuel / 6))}`,
          `${to.blurb.split('.')[0]}.`,
          find && !s.scannedIds.includes(to.id) ? `Unscanned. Charts promise: ${find.name}.` : 'Click again, or press F, to fly it.',
        ],
      };
    }
  }
  return v;
}

function shotMapView() {
  const s = state;
  const lane = LANES.find((l) => l.a === 'kepler' && l.b === 'tess');
  const A = BODY_BY_ID.kepler;
  const B = BODY_BY_ID.tess;
  const p = 0.55;
  const x = A.x + (B.x - A.x) * p;
  const y = A.y + (B.y - A.y) * p;
  s.selectedId = 'tess';
  return {
    t: 2.4, shipX: x, shipY: y,
    shipAngle: Math.atan2(B.y - A.y, B.x - A.x), shipFlame: 0.9,
    route: { lane, progress: p }, fireflyAt: 'sable', muleAt: 'meridian',
    courseCard: coverCourseCard(s, lane, 'tess'),
  };
}

function drawCodex() {
  const s = state;
  drawSpace(ctx, W, H, 'codex');
  ctx.font = '800 22px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = INK;
  ctx.fillText('THE CODEX — WHAT THE REACH HAS GIVEN UP', 24, 122);
  ctx.font = '11.5px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = DIM;
  ctx.fillText('Eight finds. Three are artifacts; with all three aboard, the OUTER RIM lanes open. Every effect below is in force, not flavour.', 24, 144);

  CODEX.forEach((entry, i) => {
    const col = i % 4;
    const row = Math.floor(i / 4);
    const x = 24 + col * 312;
    const y = 158 + row * 194;
    const found = s.foundIds.includes(entry.id);
    panel(ctx, x, y, 296, 182, found ? 'rgba(255, 207, 110, 0.7)' : undefined);
    ctx.font = '700 13px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = found ? GOLD : DIM;
    ctx.fillText(`${entry.artifact ? '◆ ' : ''}${entry.name}`, x + 12, y + 24);
    ctx.font = '10.5px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = DIM;
    ctx.fillText(entry.how.toUpperCase(), x + 12, y + 42);
    ctx.font = '11px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = found ? INK : DIM;
    wrapText(ctx, `Effect: ${entry.effect}`, 272, 3).forEach((ln, j) => ctx.fillText(ln, x + 12, y + 62 + j * 14));
    if (found) {
      ctx.fillStyle = GREEN;
      ctx.font = '700 10.5px "Segoe UI", system-ui, sans-serif';
      ctx.fillText(`RECOVERED — DAY ${String(s.foundDay[entry.id] ?? s.day).padStart(2, '0')}`, x + 12, y + 116);
      ctx.font = '10.5px "Segoe UI", system-ui, sans-serif';
      ctx.fillStyle = DIM;
      wrapText(ctx, entry.story, 272, 3).forEach((ln, j) => ctx.fillText(ln, x + 12, y + 134 + j * 13));
    } else {
      ctx.fillStyle = DIM;
      ctx.font = '700 10.5px "Segoe UI", system-ui, sans-serif';
      ctx.fillText('— NOT RECOVERED —', x + 12, y + 116);
      const home = BODY_BY_ID[entry.where];
      ctx.font = '10.5px "Segoe UI", system-ui, sans-serif';
      ctx.fillText(`${home.name} · ${BODY_CLASSES[home.cls].toUpperCase()} · ${home.temp}`, x + 12, y + 138);
      ctx.fillText(s.scannedIds.includes(entry.where)
        ? 'World charted — the find is still down there, waiting.'
        : 'World uncharted — fly there and look.', x + 12, y + 154);
    }
  });

  // the fleet row: the three craft, drawn and captioned
  const fy = 546;
  CRAFT.forEach((craft, i) => {
    const x = 24 + i * 416;
    panel(ctx, x, fy, 400, 156);
    if (craft.id === 'kestrel') drawKestrel(ctx, x + 84, fy + 66, -0.15, 1.5, 0.4, state.t);
    if (craft.id === 'mule') drawMule(ctx, x + 84, fy + 66, 0, 1.25, 0.3, state.t);
    if (craft.id === 'firefly') drawFirefly(ctx, x + 84, fy + 62, 2.1, state.t * 4);
    ctx.font = '700 14px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = INK;
    ctx.fillText(craft.name, x + 168, fy + 34);
    ctx.font = '11px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = GOLD;
    ctx.fillText(craft.role, x + 168, fy + 54);
    ctx.fillStyle = DIM;
    ctx.fillText(craft.stats, x + 168, fy + 74);
    ctx.fillStyle = INK;
    wrapText(ctx, craft.note, 216, 4).forEach((ln, j) => ctx.fillText(ln, x + 168, fy + 96 + j * 14));
  });
}

function drawOver() {
  const s = state;
  drawSpace(ctx, W, H, 'over');
  const titles = {
    charted: 'THE DRIFT IS CHARTED',
    adrift: 'ADRIFT — THE TANK IS DRY',
    starved: 'THE STORES ARE EMPTY',
  };
  panel(ctx, 340, 210, 600, 300);
  ctx.textAlign = 'center';
  ctx.font = '800 30px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = s.over === 'charted' ? GOLD : RED;
  ctx.fillText(titles[s.over], 640, 268);
  ctx.font = '13px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = INK;
  const lines = [
    `Voyage ended on DAY ${s.day} · ${s.foundIds.length} of 8 finds recovered`,
    `CREDITS ${s.credits} · DATA ${s.data} · FUEL ${Math.round(s.fuel)} · SUPPLIES ${Math.round(s.supplies)}%`,
    s.over === 'charted' ? 'Both rim finds are aboard. The Reach is yours.' : 'The Reach keeps what it took. Fly it again, leaner.',
  ];
  lines.forEach((ln, i) => ctx.fillText(ln, 640, 312 + i * 24));
  ctx.textAlign = 'left';
  drawLogPanel(ctx, 340, 530, 600, 160, s.log, 'CAPTAIN’S LOG — FINAL ENTRIES', 3);
  drawHint(ctx, HINTS.over);
}

// ---------------------------------------------------------------- loop

function render() {
  const s = state;
  ctx.clearRect(0, 0, W, H);
  if (SHOT) {
    renderShot();
    return;
  }
  switch (s.scene) {
    case 'title':
      drawTitle(s.t);
      return;
    case 'map':
      drawStarMap(ctx, s, mapView());
      break;
    case 'orbit':
      drawScanScene(ctx, s, BODY_BY_ID[s.orbitBody], {
        t: s.t,
        pulse: s.scanning ? s.scanClock / 1.6 : 0.35,
        scanned: s.scannedIds.includes(s.orbitBody),
      });
      break;
    case 'surface': {
      const body = BODY_BY_ID[s.surface.bodyId];
      const done = s.surveyed[body.id];
      drawSurfaceScene(ctx, s, body, {
        t: s.t,
        probeX: s.surface.probeX,
        sites: done.map((d, i) => (d ? 'done' : i === findSiteIndex(body) ? 'open' : 'todo')),
        banner: null,
      });
      break;
    }
    case 'codex':
      drawCodex();
      break;
    case 'over':
      drawOver();
      return;
  }
  drawHud(ctx, s);
  drawObjectiveBar(ctx, s);
  if (s.banner && s.t < s.banner.until && s.scene !== 'codex') {
    drawBanner(ctx, 640, 150, s.banner.title, s.banner.sub);
  }
  drawHint(ctx, HINTS[s.scene] ?? '');
}

function renderShot() {
  const s = state;
  const T = 2.4;
  s.t = T;
  if (SHOT === 'map') {
    drawStarMap(ctx, s, shotMapView());
  } else if (SHOT === 'scan') {
    drawScanScene(ctx, s, BODY_BY_ID.korvath, { t: T, pulse: 0.62, scanned: true });
  } else if (SHOT === 'surface') {
    const body = BODY_BY_ID.sable;
    const xs = siteLayout(body);
    drawSurfaceScene(ctx, s, body, {
      t: T,
      probeX: xs[1],
      sites: ['done', 'open', 'todo'],
      banner: { title: 'SURVEY SITE 2 — THE SINGING GLASS', sub: '+25 DATA · the dunes answer the drill, note for note' },
    });
  } else if (SHOT === 'codex') {
    drawCodex();
  }
  drawHud(ctx, s);
  drawObjectiveBar(ctx, s);
  window.__shotReady = true;
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const s = state;
  if (!SHOT) {
    s.t += dt;
    if (s.scene === 'map') {
      const ev = updateFlight(s, inputAxes(), dt);
      if (ev === 'arrived') {
        s.orbitBody = s.atBody;
        s.scene = 'orbit';
      }
      checkVoyageEnd();
    } else if (s.scene === 'orbit' && s.scanning) {
      s.scanClock += dt;
      if (s.scanClock >= 1.6) {
        s.scanning = false;
        applyScan(BODY_BY_ID[s.orbitBody]);
        checkVoyageEnd();
      }
    } else if (s.scene === 'surface') {
      const ax = inputAxes();
      if (ax.left) s.surface.probeX = Math.max(60, s.surface.probeX - 175 * dt);
      if (ax.right) s.surface.probeX = Math.min(1220, s.surface.probeX + 175 * dt);
    }
  }
  render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
